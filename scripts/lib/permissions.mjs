// permissions.mjs - What a harness asks the person before, said in the words of an assistant
// that has its own confirmation and cannot be asked to open one by a guard.
//
// OpenCode opens a real confirmation for a shell command when one of its permission rules
// says "ask" for it. Its rules are patterns with wildcards ("git* push *"); the forbidden
// rows of a manifest are regular expressions, finer. This module translates what can be
// translated, and says what cannot: there, the guard keeps its own way of asking (refused
// once, then the same action passes), as on the assistants that have no confirmation.
//
// How OpenCode reads a pattern was measured on OpenCode 1.18.34: "*" is any run of
// characters, anywhere; a pattern ending in " *" also matches the command without
// arguments; a compound command is matched one simple command at a time, from its first
// word. A pattern must therefore start with the name of a command.
//
// The translation is cautious by design: a regular expression it does not fully understand
// gives nothing, never a guess.

const MAX_PATTERNS = 24;
const LITERAL = /[A-Za-z0-9_-]/;
const ESCAPED_LITERAL = /[.\-/_:=@+]/;

/** The alternatives of a regular expression at its top level (outside groups and classes). */
function alternatives(source) {
  const out = [];
  let depth = 0;
  let inClass = false;
  let cur = "";
  for (let i = 0; i < source.length; i += 1) {
    const c = source[i];
    if (c === "\\") {
      cur += c + (source[i + 1] ?? "");
      i += 1;
      continue;
    }
    if (inClass) {
      if (c === "]") inClass = false;
      cur += c;
      continue;
    }
    if (c === "[") inClass = true;
    else if (c === "(") depth += 1;
    else if (c === ")") depth -= 1;
    else if (c === "|" && depth === 0) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += c;
  }
  out.push(cur);
  return out;
}

/** The index of the parenthesis that closes the group opened at `open`, or -1. */
function closing(source, open) {
  let depth = 0;
  let inClass = false;
  for (let i = open; i < source.length; i += 1) {
    const c = source[i];
    if (c === "\\") {
      i += 1;
      continue;
    }
    if (inClass) {
      if (c === "]") inClass = false;
      continue;
    }
    if (c === "[") inClass = true;
    else if (c === "(") depth += 1;
    else if (c === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

const QUANTIFIER = /[?*+{]/;

/** One alternative, as wildcard patterns (a group of words gives one pattern per word), or null. */
function patternsOf(source) {
  let seqs = [""];
  const add = (piece) => {
    seqs = seqs.map((s) => s + piece);
  };
  for (let i = 0; i < source.length; ) {
    const rest = source.slice(i);
    let m;
    if (rest.startsWith("\\b")) {
      i += 2;
    } else if ((m = /^(?:\\s\+|\\s(?![*?{])| \+| (?![*?{]))/.exec(rest))) {
      add(" ");
      i += m[0].length;
    } else if ((m = /^(?:\.[*+]|\\S[*+]|\[\^(?:\\.|[^\]\\])*\][*+])/.exec(rest))) {
      add("*");
      i += m[0].length;
    } else if (rest[0] === "(") {
      const end = closing(source, i);
      if (end < 0 || QUANTIFIER.test(source[end + 1] ?? "")) return null;
      let inner = source.slice(i + 1, end);
      if (inner.startsWith("?:")) inner = inner.slice(2);
      else if (inner.startsWith("?")) return null;
      const options = [];
      for (const alt of alternatives(inner)) {
        const p = patternsOf(alt);
        if (p === null) return null;
        options.push(...p);
      }
      seqs = seqs.flatMap((s) => options.map((o) => s + o));
      if (seqs.length > MAX_PATTERNS) return null;
      i = end + 1;
    } else if (rest[0] === "\\" && ESCAPED_LITERAL.test(rest[1] ?? "")) {
      if (QUANTIFIER.test(rest[2] ?? "")) return null;
      add(rest[1]);
      i += 2;
    } else if (LITERAL.test(rest[0])) {
      if (QUANTIFIER.test(rest[1] ?? "")) return null;
      add(rest[0]);
      i += 1;
    } else return null;
  }
  return seqs;
}

/**
 * The wildcard patterns of a regular expression that names shell commands:
 * { patterns: [...], whole } where `whole` says every alternative was translated.
 * A pattern is kept only when it starts with the name of a command.
 */
export function wildcardsOf(source) {
  const patterns = [];
  let whole = true;
  for (const alt of alternatives(String(source ?? ""))) {
    const found = patternsOf(alt);
    const kept = (found ?? []).map((p) => p.replace(/\*+/g, "*").replace(/ +/g, " ").trim()).filter((p) => /^[A-Za-z0-9_][A-Za-z0-9_.-]+/.test(p));
    if (found === null || kept.length !== found.length) whole = false;
    for (const p of kept) patterns.push(p.endsWith("*") ? p : `${p} *`);
  }
  const unique = [...new Set(patterns)];
  return unique.length > MAX_PATTERNS ? { patterns: [], whole: false } : { patterns: unique, whole: whole && unique.length > 0 };
}

/**
 * What OpenCode can ask itself, out of a manifest: the forbidden rows that ask the person
 * before a command. Returns { rules: { "<pattern>": "ask" }, native, partial, soft }:
 * the texts of the rows wholly translated, translated in part, and not at all.
 */
export function opencodeAsks(manifest) {
  const rules = {};
  const native = [];
  const partial = [];
  const soft = [];
  for (const row of manifest?.forbidden ?? []) {
    if (row.hook !== "guard-forbidden" || row.response !== "demander" || !row.pattern) continue;
    const { patterns, whole } = row.target === "commande" ? wildcardsOf(row.pattern) : { patterns: [], whole: false };
    for (const p of patterns) rules[p] = "ask";
    (patterns.length === 0 ? soft : whole ? native : partial).push(row.text);
  }
  return { rules, native, partial, soft };
}
