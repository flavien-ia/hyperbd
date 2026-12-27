// shell.mjs - A command line read as the shell reads it, for the guards (hooks.mjs).
//
// WHY (14 December 2026, an audit of the guards). The guards tested the pattern of a
// forbidden row on the text of a command, as typed and without its quotes. Written another
// way, the same command went through: a backslash in a word (g\it), bash's $'...', a
// separator between quotes before the verb ("a;b"), a variable set earlier on the line, a
// launcher (env, xargs, eval, sh -c), a `cd` and then a bare name, PowerShell's backtick.
// So the line is now read the way the shell reads it:
//   - cut into simple commands ("pieces") on ; && || | & newline and parentheses, never on
//     one that stands between quotes; a heredoc is the data of its command, not commands;
//   - each piece cut into words, quotes and escapes taken off (bash: '...', "...", $'...'
//     with \x, \u, \U, \c and octal, the backslash, the line continuation; PowerShell: '...',
//     "...", the backtick); an expansion outside quotes split into fields as bash splits it
//     (${IFS} included); bash's braces expanded ({git,push}, within a bound);
//   - the variables the line sets put back where it reads them (G=git; $G push), the
//     output of a plain `echo`, `echo -e` or `printf` put back where a substitution reads it
//     (their escapes worked out), and in PowerShell a string glued together from literals
//     ('gi'+'t'), in a group or in a variable;
//   - the launchers that only hand over set aside (env, command, nohup, time, sudo, xargs,
//     busybox, PowerShell's &), and the code they hand over read as commands in its turn
//     (sh -c, bash -c, su -c, script -c, ssh host '...', parallel ::: '...', eval, cmd /c,
//     powershell -Command, -EncodedCommand, Invoke-Expression, a literal piped, here-stringed
//     or process-substituted into a shell or `source`, git's own aliases set on the line);
//   - the folder each piece runs in followed from one `cd` (pushd, Set-Location, sl,
//     chdir) to the next, and the folders a command points at (-C, --dir, --git-dir,
//     --work-tree, --cwd, GIT_DIR=, GIT_WORK_TREE=).
// Nothing is run. What the line does not show (the output of another program, a variable
// it never sets, a script written beside it, an encoded text piped into a shell) is marked
// hidden, never guessed: hooks.mjs decides what a hidden word may stand for.
//
// NO READING OPENS A GUARD (second pass, 14 December 2026). A decision has a budget of work
// (time, pieces, depth, braces, file patterns). When the reading gives up, for whatever cause,
// it says so (`unread` on the line or on a piece) and never pretends it read nothing: the
// guard that has something to guard there asks the person.
//
// A DECISION IS STOPPED AT ITS DEADLINE (fourth pass, 14 December 2026). A regular expression
// that backtracks on a long line cannot check the clock: each decision runs inside node:vm with
// a timeout taken from what is left of the budget, which stops it even in the middle of a test,
// and the guard then gives up the reading as above (about 0.2 ms per decision).
//
// It imports nothing of the plugin. It reads the disk to expand a file pattern (MAN*.md), as
// the shell does, and to resolve a short 8.3 name or a final dot of a file that exists.

import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join, resolve } from "node:path";
import vm from "node:vm";

const WINDOWS = process.platform === "win32";
const CASELESS = WINDOWS || process.platform === "darwin";
const HOME = homedir();
const MAX_DEPTH = 8;
const MAX_PIECES = 20000;
const MAX_BRACES = 64;
const MAX_GLOB_ENTRIES = 20000;
// 1.2 s of computing time (the process's own, not the clock: on a loaded computer a short decision
// may wait long without working, and a refusal must not turn into a question for that). node:vm
// stops a decision past what is left of it, plus a margin of the clock (WALL_MARGIN_MS), even in
// the middle of a test; with the start of Node, a hostile hook stays within about 2.5 s.
export const BUDGET_MS = 1200;
const WALL_MARGIN_MS = 600;

// ── The budget of a decision ─────────────────────────────────────────

/** Raised when the reading gives up: `why` says on what (time, depth, braces, file patterns...). */
export class Unread extends Error {
  constructor(why) {
    super(`lecture abandonnée (${why})`);
    this.why = why;
  }
}

let deadline = 0;
let ticks = 0;
let globEntries = 0;
let budgetMs = 0;
let cpuStart = null;
let wallStart = 0;

/** The computing time this process has spent since the budget started, in milliseconds (never more than the clock: it is only asked once the clock has passed the budget). */
const spentMs = () => {
  if (Date.now() - wallStart <= budgetMs) return 0;
  const u = process.cpuUsage(cpuStart ?? undefined);
  return (u.user + u.system) / 1000;
};

/** Starts the budget of the decision of a whole process (a hook): every reading after it shares it. */
export function setBudget(ms = BUDGET_MS) {
  deadline = 1;
  budgetMs = ms;
  cpuStart = process.cpuUsage();
  wallStart = Date.now();
  globEntries = 0;
}

/** Runs one decision within a budget; a decision already running keeps its own. */
export function within(fn, ms = BUDGET_MS) {
  if (deadline) return bounded(fn);
  setBudget(ms);
  try {
    return bounded(fn);
  } finally {
    deadline = 0;
  }
}

const GUARD = vm.createContext({ run: null, out: undefined });
const GUARD_RUN = new vm.Script("out = run()");
let guarded = false;

/** Runs fn stopped at the deadline, even in the middle of a regular expression; a call already stopped this way runs as is. */
function bounded(fn) {
  if (guarded) return fn();
  const left = Math.ceil(budgetMs - spentMs());
  if (left <= 0) throw new Unread("temps");
  guarded = true;
  GUARD.run = fn;
  try {
    GUARD_RUN.runInContext(GUARD, { timeout: left + WALL_MARGIN_MS });
    return GUARD.out;
  } catch (e) {
    if (e?.code === "ERR_SCRIPT_EXECUTION_TIMEOUT") throw new Unread("temps");
    throw e;
  } finally {
    guarded = false;
    GUARD.run = null;
    GUARD.out = undefined;
  }
}

// ── The disk, never on another computer ──────────────────────────────
// Fifth pass (14 December 2026): node:vm stops a decision, not a system call, and Windows waits
// about 21 s for a share that does not answer. A path on another computer (//host/..., \\host\...,
// \\?\UNC\...) is never looked at on the disk: it is compared as text, and where the decision
// needed the disk for it, the reading gives up for that path (`defer`), so the guard asks when it
// has something to guard there. Whatever else blocks (a link to a silent share, a lost network
// drive, a slow disk) is caught by the watchdog of hooks.mjs.

/** True for a path on another computer: //host/share, \\host\share, \\?\UNC\host\share. */
export function isNetworkPath(p) {
  const s = String(p ?? "").split("\\").join("/");
  if (/^\/\/[?.]\/UNC\//i.test(s)) return true;
  if (/^\/\/[?.]\//.test(s)) return false;
  return /^\/\/[^/]/.test(s);
}

let deferred = null;

/** Notes that the reading gave up on a part (a network path): the decision then asks if nothing else answered. */
export function defer(why) {
  deferred ??= why;
}

/** What was given up since the last call, and forgets it. */
export function takeDeferred() {
  const why = deferred;
  deferred = null;
  return why;
}

/** The disk as the guard reads it: a network path is never touched (absent, or an error the callers already catch). */
export const disk = {
  exists: (p) => (isNetworkPath(p) ? (defer("réseau"), false) : existsSync(p)),
  readdir: (p, options) => {
    if (isNetworkPath(p)) {
      defer("réseau");
      throw new Error("chemin réseau");
    }
    return readdirSync(p, options);
  },
  stat: (p) => {
    if (isNetworkPath(p)) {
      defer("réseau");
      throw new Error("chemin réseau");
    }
    return statSync(p);
  },
  read: (p, encoding) => {
    if (isNetworkPath(p)) {
      defer("réseau");
      throw new Error("chemin réseau");
    }
    return readFileSync(p, encoding);
  },
};

/** One step of work: past the deadline, the reading gives up. */
export function spend(n = 1) {
  ticks += n;
  if (ticks < 512) return;
  ticks = 0;
  if (deadline && spentMs() > budgetMs) throw new Unread("temps");
}

// ── Reading a line ───────────────────────────────────────────────────

/** The grammar of a tool: Bash reads bash, PowerShell reads PowerShell, the others (a terminal, Monitor) both. */
export function grammarsOf(toolName) {
  if (toolName === "Bash") return ["bash"];
  if (toolName === "PowerShell") return ["ps"];
  return ["bash", "ps"];
}

let cache = null;

/**
 * A command line, read: { pieces, folders, unread }. Each piece is one simple command:
 *   raw        its text as written;
 *   words      its words, read (see below), redirections apart;
 *   run        the words of the program it runs: assignments and launchers taken off;
 *   redirects  [{ op, target (a word, or null), body (a heredoc, or null) }];
 *   at         the folder it runs in; atKnown false once a `cd` before it was hidden;
 *   prog, verb the place in `run` of the program and of its first plain argument (-1: none);
 *   alt        other readings of the whole piece (git's alias put in place, vc read as vercel);
 *   unread     set when part of the piece could not be read (braces past the bound).
 * A word: { text (as the shell reads it, a hidden part left as written), bare (a hidden
 * part taken off), written (quotes taken off, backslashes kept), hidden, glob, shape (its
 * visible parts, `.*` where a part is hidden) }.
 * `folders`: every folder the line moves into or points at, resolved.
 * `unread`: why the reading of the line gave up (time, depth, pieces...), or null.
 */
export function readCommand(command, { cwd = process.cwd(), grammars = ["bash", "ps"] } = {}) {
  const key = `${cwd}\n${grammars.join()}\n${command}`;
  if (cache?.key === key) return cache.value;
  const out = { pieces: [], folders: [], unread: null };
  const once = (g, into, pick) => {
    const loops = { found: [], seen: 0, pick };
    const state = { vars: new Map(), at: resolvePath(cwd, cwd), atKnown: true, out: into, prev: null, loops };
    try {
      readList(String(command), g, state, 0);
    } catch (e) {
      into.unread ??= e instanceof Unread ? e.why : "erreur";
    }
    return loops.found;
  };
  for (const g of grammars) {
    // A loop over words written in clear (`for f in a.md b.md; do ...`) is read once per word,
    // its variable set to that word: what the loop runs is then read as it runs. The first
    // reading notes the loops; past the bounds (LOOP_*), it stays the reading, the variable hidden.
    const first = { pieces: [], folders: [], unread: null };
    const found = once(g, first, null);
    const picks = first.unread === null ? loopPicks(found, first.pieces.length) : null;
    if (!picks) {
      out.pieces.push(...first.pieces);
      out.folders.push(...first.folders);
      out.unread ??= first.unread;
      continue;
    }
    for (const pick of picks) once(g, out, pick);
  }
  keepMessagesUnlessSafe(String(command), out);
  cache = { key, value: out };
  return out;
}

// The bounds of reading a line once per word of its loops: words of one loop, readings, pieces.
const LOOP_WORDS = 16;
const LOOP_READINGS = 32;
const LOOP_PIECES = 4000;

/**
 * The readings a line's loops ask for: one list of choices per reading (the index of the word
 * each loop takes, in the order the loops come), or null when there is no loop over plain words
 * or the readings would pass the bounds.
 */
function loopPicks(found, pieces) {
  if (!found.length) return null;
  let picks = [[]];
  for (const words of found) {
    picks = picks.flatMap((p) => words.map((_, k) => [...p, k]));
    if (picks.length > LOOP_READINGS) return null;
  }
  return picks.length * Math.max(pieces, 1) > LOOP_PIECES ? null : picks;
}

/**
 * A piece that gives a variable its value from somewhere the line does not show, or from a loop.
 * `for NAME in w1 w2`, the words written in clear (no hidden part, no file pattern): the first
 * reading notes the loop and leaves NAME hidden; the readings that follow set NAME to the word
 * their choice names. Any other loop (`for f in $(ls)`, `for f in *.md`, `for f; do`, `select`),
 * and read, mapfile, readarray or getopts, make the variable hidden again: its value comes from
 * outside the line, whatever the line set it to before.
 */
function bindLoop(run, state) {
  const verb = run[0].text;
  if (verb === "for" || verb === "select") {
    const name = run[1] && !run[1].hidden && /^[A-Za-z_]\w*$/.test(run[1].text) ? run[1].text : null;
    if (!name) return;
    const values = run[2] && !run[2].hidden && run[2].text === "in" ? run.slice(3) : [];
    const plain = verb === "for" && values.length > 0 && values.length <= LOOP_WORDS && values.every((w) => !w.hidden && !w.glob);
    const loops = state.loops;
    if (!plain || !loops) {
      state.vars.delete(name);
      return;
    }
    const at = loops.seen;
    loops.seen += 1;
    if (!loops.pick) {
      loops.found.push(values.map((w) => w.text));
      state.vars.delete(name);
    } else if (at < loops.pick.length && values[loops.pick[at]]) state.vars.set(name, { text: values[loops.pick[at]].text, hidden: false });
    else state.vars.delete(name);
    return;
  }
  for (const w of run.slice(1)) if (!w.hidden && /^[A-Za-z_]\w*$/.test(w.text)) state.vars.delete(w.text);
}

/** Reads a list of commands in one grammar, adding its pieces to the state's output. */
function readList(text, g, state, depth) {
  if (depth > MAX_DEPTH) {
    state.out.unread ??= "imbriquée";
    return;
  }
  let cur = [];
  let sep = null;
  const flush = (next) => {
    if (cur.length) {
      if (state.out.pieces.length >= MAX_PIECES) {
        state.out.unread ??= "longue";
        throw new Unread("longue");
      }
      // (What follows the piece: a pipe makes what echo prints go somewhere.)
      readPiece(text, cur, g, state, depth, sep).sepAfter = next;
    }
    cur = [];
    sep = next;
  };
  for (const t of lex(text, g)) {
    if (t.t === "op") {
      flush(t.op);
      // A group ( ... ) or { ... }: what its pieces print may go on with it into a pipe.
      if (t.op === "(" || t.op === "{") state.group = (state.group ?? 0) + 1;
      if (t.op === ")" || t.op === "}") state.group = Math.max(0, (state.group ?? 0) - 1);
    } else cur.push(t);
  }
  flush(null);
}

// ── Cutting a line into tokens ───────────────────────────────────────

const isSpace = (c) => c === " " || c === "\t" || c === "\r" || c === "\f" || c === "\v";

/** The index of the character that closes a group opened just before `i` (a parenthesis, a brace, a backtick), or -1. */
function closeOf(s, i, open, close, g) {
  let depth = 1;
  let heredoc = null;
  for (let j = i; j < s.length; j += 1) {
    spend();
    const c = s[j];
    if (heredoc && c === "\n") {
      // Skip the body of a heredoc opened in the group: its quotes are data.
      let k = j + 1;
      for (;;) {
        spend();
        const end = s.indexOf("\n", k);
        const line = (end === -1 ? s.slice(k) : s.slice(k, end)).replace(/\r$/, "");
        if (line.replace(/^\t+/, "") === heredoc || end === -1) {
          j = end === -1 ? s.length - 1 : end;
          break;
        }
        k = end + 1;
      }
      heredoc = null;
      continue;
    }
    if ((g === "bash" && c === "\\") || (g === "ps" && c === "`" && open !== "`")) {
      j += 1;
      continue;
    }
    if (open === "`") {
      if (c === "`") return j;
      continue;
    }
    if (c === "'") {
      const e = s.indexOf("'", j + 1);
      if (e === -1) return -1;
      j = e;
      continue;
    }
    if (c === '"') {
      for (j += 1; j < s.length && s[j] !== '"'; j += 1) if ((g === "bash" && s[j] === "\\") || (g === "ps" && s[j] === "`")) j += 1;
      continue;
    }
    if (g === "bash" && c === "<" && s[j + 1] === "<" && s[j + 2] !== "<") {
      const m = /^<<-?\s*(?:'([^']*)'|"([^"]*)"|\\?([A-Za-z_][\w-]*))/.exec(s.slice(j, j + 300));
      if (m) heredoc = m[1] ?? m[2] ?? m[3];
      continue;
    }
    if (c === open) depth += 1;
    else if (c === close && (depth -= 1) === 0) return j;
  }
  return -1;
}

/** The C-like escapes of bash's $'...', of `echo -e` and of printf (\n, \xHH, \uHHHH, \UHHHHHHHH, \cX, octal). */
function cEscapes(body, { octal = "plain" } = {}) {
  const re = octal === "zero" ? /\\(x[0-9A-Fa-f]{1,2}|u[0-9A-Fa-f]{1,4}|U[0-9A-Fa-f]{1,8}|c.|0[0-7]{0,3}|.)/g : /\\(x[0-9A-Fa-f]{1,2}|u[0-9A-Fa-f]{1,4}|U[0-9A-Fa-f]{1,8}|c.|[0-7]{1,3}|.)/g;
  return String(body).replace(re, (all, e) => {
    const code = (n) => {
      try {
        return String.fromCodePoint(n);
      } catch {
        return "";
      }
    };
    if (e[0] === "x" && e.length > 1) return code(parseInt(e.slice(1), 16));
    if ((e[0] === "u" || e[0] === "U") && e.length > 1) return code(parseInt(e.slice(1), 16));
    if (e[0] === "c" && e.length === 2) return code(e.charCodeAt(1) & 31);
    if (/^[0-7]+$/.test(e)) return code(parseInt(e, 8));
    return { n: "\n", t: "\t", r: "\r", a: "", b: "", e: "", E: "", f: "", v: "", "\\": "\\", "'": "'", '"': '"', "?": "?" }[e] ?? `\\${e}`;
  });
}

/**
 * The tokens of a line: words { t: "w", segs, start, end }, operators { t: "op", op },
 * redirections { t: "r", op, start, end } (the word after one is its target; a heredoc's
 * body is attached to it). A segment: { k: "lit", v, q (quoted) } | { k: "var", name, src, q }
 * | { k: "sub", text, g, src, q, proc } (a command or process substitution, or a PowerShell
 * group) | { k: "hidden", src, q } | { k: "home" }.
 */
function lex(s, g) {
  const tokens = [];
  const heredocs = [];
  let w = null;
  let i = 0;
  const begin = () => {
    w ??= { t: "w", segs: [], start: i, end: i };
    return w;
  };
  const lit = (v, q) => {
    begin().segs.push({ k: "lit", v, q });
  };
  const end = () => {
    if (w) {
      w.end = i;
      tokens.push(w);
    }
    w = null;
  };
  const op = (o) => {
    end();
    tokens.push({ t: "op", op: o });
  };
  const group = (from, open, close, extra) => {
    // A group read as a command, from the character after its opening.
    const e = closeOf(s, from, open, close, g);
    const stop = e === -1 ? s.length : e;
    begin().segs.push({ k: "sub", text: s.slice(from, stop), g, src: s.slice(i, stop + 1), ...extra });
    i = stop + 1;
  };
  const bodies = () => {
    // At a newline: the bodies of the heredocs opened on the line just read.
    for (const h of heredocs.splice(0)) {
      const lines = [];
      for (;;) {
        spend();
        const e = s.indexOf("\n", i);
        const line = (e === -1 ? s.slice(i) : s.slice(i, e)).replace(/\r$/, "");
        i = e === -1 ? s.length : e + 1;
        if ((h.strip ? line.replace(/^\t+/, "") : line) === h.word) break;
        lines.push(line);
        if (e === -1) break;
      }
      h.redir.body = lines.join("\n");
    }
  };
  const dollar = (inQuotes) => {
    // A `$` read at i: a variable, a substitution, or a plain dollar.
    const rest = s.slice(i, i + 300);
    if (g === "bash" && rest.startsWith("$((")) {
      const e = closeOf(s, i + 3, "(", ")", g);
      const stop = e === -1 ? s.length : Math.min(s.length, e + 2);
      begin().segs.push({ k: "hidden", src: s.slice(i, stop), q: inQuotes });
      i = stop;
      return;
    }
    if (rest.startsWith("$(")) {
      group(i + 2, "(", ")", { q: inQuotes });
      return;
    }
    if (rest.startsWith("${")) {
      const e = s.indexOf("}", i + 2);
      const stop = e === -1 ? s.length : e;
      const name = s.slice(i + 2, stop);
      const simple = g === "ps" ? /^[\w:]+$/.test(name) : /^[A-Za-z_]\w*$/.test(name);
      begin().segs.push(simple ? { k: "var", name, src: s.slice(i, stop + 1), q: inQuotes } : { k: "hidden", src: s.slice(i, stop + 1), q: inQuotes });
      i = stop + 1;
      return;
    }
    const m = (g === "ps" ? /^\$((?:env:|global:|script:|local:)?[A-Za-z_]\w*)/ : /^\$([A-Za-z_]\w*)/).exec(rest);
    if (m) {
      begin().segs.push({ k: "var", name: m[1], src: m[0], q: inQuotes });
      i += m[0].length;
      return;
    }
    if (g === "bash" && /^\$[0-9@*#?$!-]/.test(rest)) {
      begin().segs.push({ k: "hidden", src: rest.slice(0, 2), q: inQuotes });
      i += 2;
      return;
    }
    lit("$", inQuotes);
    i += 1;
  };
  while (i < s.length) {
    spend();
    const c = s[i];
    // A line continued: the backslash (bash) or the backtick (PowerShell) and the newline say nothing.
    if ((g === "bash" && c === "\\") || (g === "ps" && c === "`")) {
      if (s[i + 1] === "\n") {
        i += 2;
        continue;
      }
      if (s[i + 1] === "\r" && s[i + 2] === "\n") {
        i += 3;
        continue;
      }
    }
    if (!w && c === "#") {
      while (i < s.length && s[i] !== "\n") i += 1;
      continue;
    }
    if (g === "ps" && !w && s.startsWith("<#", i)) {
      const e = s.indexOf("#>", i + 2);
      i = e === -1 ? s.length : e + 2;
      continue;
    }
    if (isSpace(c)) {
      end();
      i += 1;
      continue;
    }
    if (c === "\n") {
      op("\n");
      i += 1;
      bodies();
      continue;
    }
    if (c === ";") {
      op(";");
      i += s[i + 1] === ";" ? 2 : 1;
      continue;
    }
    if (c === "|") {
      if (s[i + 1] === "|") {
        op("||");
        i += 2;
      } else {
        op("|");
        i += s[i + 1] === "&" ? 2 : 1;
      }
      continue;
    }
    if (c === "&") {
      if (s[i + 1] === "&") {
        op("&&");
        i += 2;
        continue;
      }
      if (g === "bash" && s[i + 1] === ">") {
        end();
        const o = s[i + 2] === ">" ? "&>>" : "&>";
        tokens.push({ t: "r", op: o, start: i, end: i + o.length });
        i += o.length;
        continue;
      }
      const atStart = !w && (!tokens.length || tokens[tokens.length - 1].t === "op");
      if (g === "ps" && atStart && /^&[ \t]*[^\s;|&)]/.test(s.slice(i, i + 40))) {
        // PowerShell's call operator, where a command starts: `& "git"`, `&('gi'+'t')`.
        tokens.push({ t: "w", segs: [{ k: "lit", v: "&", q: false }], start: i, end: i + 1, call: true });
        i += 1;
        continue;
      }
      op("&");
      i += 1;
      continue;
    }
    if (c === "<" || c === ">") {
      if (g === "bash" && s[i + 1] === "(") {
        // A process substitution: a command, read as one; the word it gives is a file.
        group(i + 2, "(", ")", { q: false, proc: true });
        continue;
      }
      // A number (or PowerShell's *) right before a redirection is its stream, not a word.
      let fd = "";
      if (w && w.segs.length === 1 && w.segs[0].k === "lit" && !w.segs[0].q && /^(\d|\*)$/.test(w.segs[0].v)) {
        fd = w.segs[0].v;
        w = null;
      }
      end();
      let o = c;
      let j = i + 1;
      if (c === ">") {
        if (s[j] === ">") o += s[j++];
        if (s[j] === "|" || s[j] === "&") o += s[j++];
      } else if (s[j] === "<") {
        o += s[j++];
        if (s[j] === "<" || s[j] === "-") o += s[j++];
      } else if (s[j] === ">" || s[j] === "&") o += s[j++];
      const r = { t: "r", op: fd + o, start: i - fd.length, end: j };
      tokens.push(r);
      i = j;
      if (o === "<<" || o === "<<-") {
        // The word after it ends the heredoc that starts on the next line.
        while (isSpace(s[i])) i += 1;
        const m = /^(?:'([^']*)'|"([^"]*)"|\\?([^\s;&|<>()]+))/.exec(s.slice(i, i + 300));
        if (m) {
          heredocs.push({ word: m[1] ?? m[2] ?? m[3], strip: o === "<<-", redir: r });
          i += m[0].length;
          r.end = i;
        }
      }
      continue;
    }
    if (g === "ps" && c === "@" && s[i + 1] === "(") {
      group(i + 2, "(", ")", { q: false });
      continue;
    }
    if (c === "(" || c === ")" || c === "{" || c === "}") {
      if (g === "ps" && (c === "(" || c === "{")) {
        // A PowerShell group: an expression, a subexpression or a script block, read as a command.
        group(i + 1, c, c === "(" ? ")" : "}", { q: false });
        continue;
      }
      if ((c === "{" || c === "}") && (w || !(i + 1 >= s.length || isSpace(s[i + 1]) || "\n;".includes(s[i + 1])))) {
        lit(c, false);
        i += 1;
        continue;
      }
      op(c);
      i += 1;
      continue;
    }
    if (c === "'") {
      if (g === "ps") {
        let v = "";
        let j = i + 1;
        for (; j < s.length; j += 1) {
          if (s[j] === "'" && s[j + 1] === "'") {
            v += "'";
            j += 1;
          } else if (s[j] === "'") break;
          else v += s[j];
        }
        lit(v, true);
        i = j + 1;
        continue;
      }
      const e = s.indexOf("'", i + 1);
      const stop = e === -1 ? s.length : e;
      lit(s.slice(i + 1, stop), true);
      i = stop + 1;
      continue;
    }
    if (g === "bash" && c === "$" && s[i + 1] === "'") {
      let j = i + 2;
      for (; j < s.length && s[j] !== "'"; j += 1) if (s[j] === "\\") j += 1;
      lit(cEscapes(s.slice(i + 2, j)), true);
      i = j + 1;
      continue;
    }
    if (c === '"' || (g === "bash" && c === "$" && s[i + 1] === '"')) {
      begin();
      i += c === "$" ? 2 : 1;
      while (i < s.length) {
        spend();
        const d = s[i];
        if (d === '"') {
          if (g === "ps" && s[i + 1] === '"') {
            lit('"', true);
            i += 2;
            continue;
          }
          i += 1;
          break;
        }
        if (g === "bash" && d === "\\") {
          const n = s[i + 1];
          if (n === "\n") i += 2;
          else if (n !== undefined && '$`"\\'.includes(n)) {
            lit(n, true);
            i += 2;
          } else {
            lit("\\", true);
            i += 1;
          }
          continue;
        }
        if (g === "ps" && d === "`") {
          const n = s[i + 1] ?? "";
          lit({ n: "\n", t: "\t", r: "\r", 0: "", a: "", b: "", f: "", v: "" }[n] ?? n, true);
          i += 2;
          continue;
        }
        if (d === "$") {
          dollar(true);
          continue;
        }
        if (g === "bash" && d === "`") {
          const e = closeOf(s, i + 1, "`", "`", g);
          const stop = e === -1 ? s.length : e;
          w.segs.push({ k: "sub", text: s.slice(i + 1, stop).replace(/\\`/g, "`"), g, src: s.slice(i, stop + 1), q: true });
          i = stop + 1;
          continue;
        }
        lit(d, true);
        i += 1;
      }
      continue;
    }
    if (g === "bash" && c === "`") {
      const e = closeOf(s, i + 1, "`", "`", g);
      const stop = e === -1 ? s.length : e;
      begin().segs.push({ k: "sub", text: s.slice(i + 1, stop).replace(/\\`/g, "`"), g, src: s.slice(i, stop + 1), q: false });
      i = stop + 1;
      continue;
    }
    if (c === "$") {
      dollar(false);
      continue;
    }
    if ((g === "bash" && c === "\\") || (g === "ps" && c === "`")) {
      // An escaped character is that character, and never part of a file pattern.
      if (i + 1 < s.length) lit(s[i + 1], true);
      i += 2;
      continue;
    }
    if (g === "ps" && c === ",") {
      // An array in PowerShell: 'push','origin' are two words.
      end();
      i += 1;
      continue;
    }
    if (c === "~" && !w && (i + 1 >= s.length || /[\s/\\;|&)]/.test(s[i + 1]))) {
      begin().segs.push({ k: "home" });
      i += 1;
      continue;
    }
    lit(c, false);
    i += 1;
  }
  end();
  return tokens;
}

// ── Reading one piece ────────────────────────────────────────────────

const KNOWN = new Map([...["HOME", "USERPROFILE", "env:USERPROFILE", "env:HOME"].map((k) => [k, { text: HOME, hidden: false }]), ["IFS", { text: " ", hidden: false }]]);

/** The value of a variable the line set (or a known one): { text, hidden }, or undefined. PowerShell does not tell case apart. */
function varOf(state, name, g) {
  if (state.vars.has(name)) return state.vars.get(name);
  if (g === "ps") {
    const low = name.toLowerCase();
    for (const [k, v] of state.vars) if (k.toLowerCase() === low) return v;
    for (const [k, v] of KNOWN) if (k !== "IFS" && k.toLowerCase() === low) return v;
    return undefined;
  }
  return KNOWN.get(name);
}

const PS_LITERALS = /^\s*(?:'(?:[^']|'')*'|"[^"$`]*")(?:\s*\+\s*(?:'(?:[^']|'')*'|"[^"$`]*"))*\s*$/;
const psLiterals = (text) => [...text.matchAll(/'((?:[^']|'')*)'|"([^"$`]*)"/g)].map((x) => (x[1] !== undefined ? x[1].replace(/''/g, "'") : x[2])).join("");

/** What a group prints when the line shows it (a plain echo or printf of literals, PowerShell literals glued with +), or null. Its pieces are read as commands too. */
function literalOutput(text, g, state, depth) {
  if (g === "ps" && text.length < 4000 && PS_LITERALS.test(text)) return psLiterals(text);
  const sub = { vars: new Map(state.vars), at: state.at, atKnown: state.atKnown, out: { pieces: [], folders: [], unread: null }, prev: null };
  try {
    readList(text, g, sub, depth);
  } finally {
    state.out.pieces.push(...sub.out.pieces);
    state.out.folders.push(...sub.out.folders);
    if (sub.out.unread) state.out.unread ??= sub.out.unread;
  }
  const pieces = sub.out.pieces.filter((p) => p.depth === depth);
  return pieces.length === 1 ? printed(pieces[0]) : null;
}

/** printf's format with its %s, %b and %% filled, or null when it holds another conversion (its output is not read). */
function printf(format, args) {
  if (/%(?![sb%])/.test(format)) return null;
  let k = 0;
  return cEscapes(format, { octal: "plain" }).replace(/%%|%s|%b/g, (x) => {
    if (x === "%%") return "%";
    const a = args[k++] ?? "";
    return x === "%b" ? cEscapes(a, { octal: "zero" }) : a;
  });
}

/** The literal text a piece prints (echo, echo -e, printf, Write-Output, a PowerShell string alone), or null. */
function printed(piece) {
  if (!piece) return null;
  const run = piece.run;
  if (!run.length || run.some((x) => x.hidden)) return null;
  const name = programName(run[0].text);
  if (name === "echo" || name === "write-output" || name === "write-host" || name === "write") {
    let args = run.slice(1).map((x) => x.text);
    let escapes = false;
    if (name === "echo") {
      while (args.length && /^-[neE]+$/.test(args[0])) {
        if (/e/.test(args[0])) escapes = true;
        if (/E/.test(args[0])) escapes = false;
        args = args.slice(1);
      }
    }
    const text = args.join(" ");
    return escapes ? cEscapes(text, { octal: "zero" }) : text;
  }
  if (name === "printf" && run.length >= 2) {
    const j = run[1].text === "--" ? 2 : 1;
    return run[j] ? printf(run[j].text, run.slice(j + 1).map((x) => x.text)) : null;
  }
  if (piece.g === "ps" && run.length === 1 && /^['"]/.test(piece.raw.trim())) return run[0].text;
  // cat of a heredoc or a here-string, with no file of its own: it prints that text (cat <<'EOF' | sh).
  if (name === "cat" && run.length === 1) for (const r of piece.redirects) if (typeof r.body === "string" || (r.op.endsWith("<<<") && r.target && !r.target.hidden)) return typeof r.body === "string" ? r.body : r.target.text;
  return null;
}

const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const anyShape = (shape) => (shape.endsWith(".*") ? shape : `${shape}.*`);

/** Expands bash's braces on the unquoted characters of a text (`mask`: "u" where unquoted): at most MAX_BRACES words. */
function expandBraces(text, mask) {
  const out = [];
  const visit = (t, m) => {
    spend();
    for (let i = 0; i < t.length; i += 1) {
      if (t[i] !== "{" || m[i] !== "u" || (i > 0 && t[i - 1] === "$" && m[i - 1] === "u")) continue;
      let depth = 0;
      let close = -1;
      const commas = [];
      for (let j = i; j < t.length; j += 1) {
        if (m[j] !== "u") continue;
        if (t[j] === "{") depth += 1;
        else if (t[j] === "}") {
          depth -= 1;
          if (depth === 0) {
            close = j;
            break;
          }
        } else if (t[j] === "," && depth === 1) commas.push(j);
      }
      if (close < 0) break;
      if (!commas.length) continue;
      const cuts = [i, ...commas, close];
      for (let k = 0; k < cuts.length - 1; k += 1) {
        visit(t.slice(0, i) + t.slice(cuts[k] + 1, cuts[k + 1]) + t.slice(close + 1), m.slice(0, i) + m.slice(cuts[k] + 1, cuts[k + 1]) + m.slice(close + 1));
      }
      return;
    }
    out.push([t, m]);
    if (out.length > MAX_BRACES) throw new Unread("accolades");
  };
  visit(text, mask);
  return out;
}

/**
 * A word token, read in the state of the line: one or more words (an expansion outside quotes
 * is split into fields, bash's braces give several words), each with its text, its bare text,
 * its written text, hidden or not, and its shape.
 */
function wordOf(tok, src, g, state, depth) {
  const fields = [];
  let cur = null;
  const fresh = () => {
    cur = { text: "", bare: "", shape: "", mask: "", hidden: false, glob: false, proc: false, quoted: false };
  };
  fresh();
  const put = (t, { mask = "q", hidden = false } = {}) => {
    cur.text += t;
    if (hidden) {
      cur.hidden = true;
      cur.shape = anyShape(cur.shape);
    } else {
      cur.bare += t;
      cur.shape += escapeRe(t);
    }
    cur.mask += mask.repeat(t.length);
  };
  const expansion = (value, { hidden, unquoted }) => {
    // Outside quotes, bash splits what an expansion gives on spaces, tabs and newlines.
    if (!unquoted || g !== "bash") {
      put(value, { hidden });
      return;
    }
    const parts = value.split(/[ \t\n]/);
    parts.forEach((p, n) => {
      if (n > 0) {
        fields.push(cur);
        fresh();
      }
      put(p, { hidden: hidden && /[$`]/.test(p) });
    });
  };
  for (const seg of tok.segs) {
    spend();
    if (seg.k === "lit") {
      if (seg.q) cur.quoted = true;
      put(seg.v, { mask: seg.q ? "q" : "u" });
      if (!seg.q && /[*?[]/.test(seg.v)) cur.glob = true;
    } else if (seg.k === "home") put(HOME);
    else if (seg.k === "var") {
      if (seg.q) cur.quoted = true;
      const v = varOf(state, seg.name, g);
      if (v === undefined) put(seg.src, { hidden: true });
      else expansion(v.text, { hidden: v.hidden, unquoted: !seg.q });
    } else if (seg.k === "sub") {
      if (seg.q) cur.quoted = true;
      const v = literalOutput(seg.text, seg.g, state, depth + 1);
      if (seg.proc) cur.proc = true;
      if (v === null) put(seg.src, { hidden: true });
      else expansion(v.replace(/\n+$/, ""), { hidden: false, unquoted: !seg.q && !seg.proc });
    } else {
      if (seg.q) cur.quoted = true;
      put(seg.src, { hidden: true });
    }
  }
  fields.push(cur);
  const written = src.slice(tok.start, tok.end).replace(/["']/g, "");
  const words = [];
  let unread = false;
  for (const f of fields) {
    // An empty field that no quote made is no word (bash drops it).
    if (!f.text && !f.quoted && fields.length > 1) continue;
    let variants = [[f.text, f.mask]];
    if (g === "bash" && f.mask.includes("u") && /\{[^{}]*,[^{}]*\}/.test(f.text)) {
      try {
        variants = expandBraces(f.text, f.mask);
      } catch (e) {
        if (!(e instanceof Unread) || e.why !== "accolades") throw e;
        unread = true;
      }
    }
    for (const [t] of variants) {
      const same = t === f.text;
      words.push({
        text: t,
        bare: same ? f.bare : f.hidden ? "" : t,
        written: fields.length === 1 && variants.length === 1 ? written : t,
        hidden: f.hidden,
        glob: f.glob,
        shape: same ? f.shape : f.hidden ? ".*" : escapeRe(t),
        proc: f.proc,
        call: Boolean(tok.call),
        start: tok.start,
        end: tok.end,
      });
    }
  }
  if (unread) words.unread = true;
  if (!words.length) words.push({ text: "", bare: "", written, hidden: false, glob: false, shape: "", proc: false, call: false });
  return words;
}

const ASSIGN = /^([A-Za-z_]\w*)\+?=/;
const CD = /^(cd|chdir|pushd|set-location|sl|push-location)$/i;
const FOLDER_OPTION = /^(-C|--dir|--git-dir|--work-tree|--cwd|--chdir)$/;
const FOLDER_OPTION_EQ = /^(--dir|--git-dir|--work-tree|--cwd|--chdir)=(.+)$/;
const SHELLS = /^(sh|bash|zsh|dash|ksh|ash|fish)$/;
export const INTERPRETERS = /^(node|nodejs|python|python3|py|deno|bun|tsx|ts-node|perl|ruby|php)$/;
/** Programs that are another name of one a pattern names. */
const ALIASES = { vc: "vercel" };

/** The name of a program, as the shell finds it: no folder, no .exe, small letters. */
export const programName = (word) =>
  String(word ?? "")
    .split(/[\\/]/)
    .pop()
    .replace(/\.(exe|cmd|bat)$/i, "")
    .toLowerCase();

/** Sets a variable the line assigns: its text, and whether part of it is hidden. */
function assign(state, name, w) {
  state.vars.set(name, { text: w.text.slice(w.text.indexOf("=") + 1), hidden: w.hidden });
}

/** What a piece receives on its standard input when the line shows it: a here-string, a heredoc, what the stage before prints. */
function stdinText(piece) {
  for (const r of piece.redirects) {
    if (r.op.endsWith("<<<") && r.target && !r.target.hidden) return r.target.text;
    if (typeof r.body === "string") return r.body;
  }
  return printed(piece.stdinOf);
}

function readPiece(src, toks, g, state, depth, sep) {
  const first = toks[0];
  const last = toks[toks.length - 1];
  const raw = src.slice(first.start ?? 0, last.end ?? src.length);
  const piece = { g, raw, sep, words: [], run: [], redirects: [], at: state.at, atKnown: state.atKnown, depth, prog: -1, verb: -1, stdinOf: sep === "|" ? state.prev : null, alt: [], unread: null, inGroup: (state.group ?? 0) > 0 };
  const nested = [];
  // Words and redirections, in order.
  let pending = null;
  for (const t of toks) {
    if (t.t === "r") {
      pending = { op: t.op, target: null, body: typeof t.body === "string" ? t.body : null };
      piece.redirects.push(pending);
      if (/^\d?<<-?$/.test(t.op)) pending = null;
      continue;
    }
    const ws = wordOf(t, src, g, state, depth);
    if (ws.unread) piece.unread = "accolades";
    if (pending) {
      pending.target = ws[0];
      pending = null;
      ws.shift();
    }
    piece.words.push(...ws);
  }
  // Leading assignments set a variable for what follows on the line (NAME=value; in PowerShell `$NAME = value`).
  let k = 0;
  if (g === "ps") {
    const m = /^\s*\$((?:env:)?[A-Za-z_]\w*)\s*=(?!=)\s*([\s\S]*)$/.exec(raw.slice(0, 10000));
    if (m) {
      if (m[2].length < 4000 && PS_LITERALS.test(m[2])) state.vars.set(m[1], { text: psLiterals(m[2]), hidden: false });
      else {
        const rhs = lex(m[2], "ps").filter((t) => t.t === "w");
        const one = rhs.length === 1 ? wordOf(rhs[0], m[2], "ps", state, depth)[0] : null;
        if (one) state.vars.set(m[1], { text: one.text, hidden: one.hidden });
        else state.vars.delete(m[1]);
      }
      k = piece.words.length;
    }
  } else {
    for (; k < piece.words.length; k += 1) {
      const w = piece.words[k];
      const m = ASSIGN.exec(w.written);
      if (!m) break;
      assign(state, m[1], w);
      if (/^GIT_(DIR|WORK_TREE)$/.test(m[1]) && !w.hidden) state.out.folders.push(resolvePath(w.text.slice(w.text.indexOf("=") + 1), state.at));
    }
  }
  let run = piece.words.slice(k);
  // Launchers: what only hands over to the next word is set aside.
  for (let guard = 0; guard < 8 && run.length; guard += 1) {
    const next = launcher(programName(run[0].text), run, g, state, piece, nested);
    if (next === null) break;
    run = next;
  }
  // export / declare / local / readonly / typeset NAME=value set a variable too.
  if (g === "bash" && run.length && /^(export|declare|local|readonly|typeset)$/.test(run[0].text)) {
    for (const w of run.slice(1)) {
      const m = ASSIGN.exec(w.written);
      if (m) assign(state, m[1], w);
    }
  }
  piece.run = run;
  // A loop, or a command that reads a variable from its input (bindLoop).
  if (run.length && !run[0].hidden && /^(for|select|read|mapfile|readarray|getopts)$/.test(run[0].text)) bindLoop(run, state);
  // The folder the next pieces run in, and the folders this one points at.
  if (run.length && CD.test(run[0].text)) {
    const to = run.slice(1).find((x) => !/^-(Path|LiteralPath|L|P|e|@)$/i.test(x.text));
    if (!to) {
      if (run.length === 1 && g === "bash") state.at = resolvePath(HOME);
    } else if (to.hidden || to.text === "-") state.atKnown = false;
    else {
      state.at = resolvePath(to.text, state.at);
      state.out.folders.push(state.at);
    }
  } else if (run.length && /^(popd|pop-location)$/i.test(run[0].text)) state.atKnown = false;
  for (let i = 0; i < piece.words.length; i += 1) {
    const w = piece.words[i];
    const eq = FOLDER_OPTION_EQ.exec(w.text);
    if (eq) state.out.folders.push(resolvePath(eq[2], piece.at));
    else if (FOLDER_OPTION.test(w.text) && piece.words[i + 1] && !piece.words[i + 1].hidden) state.out.folders.push(resolvePath(piece.words[i + 1].text, piece.at));
  }
  // Where its program stands, and its first plain argument (its verb; for a script, the script's).
  if (run.length) {
    let p = 0;
    if (INTERPRETERS.test(programName(run[0].text)) && !run[0].hidden) {
      let j = 1;
      for (; j < run.length; j += 1) {
        const t = run[j].text;
        if (/^(-e|-p|--eval|--print|-c)$/.test(t)) {
          j = run.length;
          break;
        }
        if (/^(-r|--require|--import|--loader|--input-type|-m)$/.test(t)) {
          j += 1;
          continue;
        }
        if (!t.startsWith("-")) break;
      }
      p = j < run.length ? j : -1;
    }
    piece.prog = p;
    if (p >= 0) {
      let afterOption = false;
      for (let j = p + 1; j < run.length; j += 1) {
        const t = run[j].text;
        if (t.startsWith("-")) {
          afterOption = !t.includes("=");
          continue;
        }
        if (afterOption) {
          afterOption = false;
          continue;
        }
        piece.verb = j;
        break;
      }
    }
  }
  // Other readings: a program known under another name (vc is vercel), a git alias the line sets itself.
  if (run.length && ALIASES[programName(run[0].text)]) piece.alt.push([ALIASES[programName(run[0].text)], ...run.slice(1).map((w) => w.text)].join(" "));
  if (run.length && programName(run[0].text) === "git") gitAliases(run, piece, nested);
  state.out.pieces.push(piece);
  state.prev = piece;
  for (const n of nested) readList(n.text, n.g, n.shared ? state : { ...state, vars: new Map(state.vars), prev: null }, depth + 1);
  return piece;
}

/** `git -c alias.x=push x`: the alias read in place of its name; a `!` alias is a command, read as one. */
function gitAliases(run, piece, nested) {
  const aliases = new Map();
  let j = 1;
  for (; j < run.length && run[j].text.startsWith("-"); j += 1) {
    const t = run[j].text;
    const value = t === "-c" ? run[j + 1]?.text : t.startsWith("-c") ? t.slice(2) : null;
    if (t === "-c" || t === "-C" || t === "--git-dir" || t === "--work-tree" || t === "--namespace") j += 1;
    const m = /^alias\.([^=]+)=([\s\S]*)$/i.exec(value ?? "");
    if (m) aliases.set(m[1].toLowerCase(), m[2]);
  }
  const verb = run[j]?.text?.toLowerCase();
  if (!aliases.size || !aliases.has(verb)) return;
  const value = aliases.get(verb);
  const rest = run.slice(j + 1).map((w) => w.text).join(" ");
  if (value.startsWith("!")) nested.push({ text: `${value.slice(1)} ${rest}`, g: "bash" });
  else piece.alt.push(["git", ...run.slice(1, j).map((w) => w.text), value, rest].join(" "));
}

const word = (text) => ({ text, bare: text, written: text, hidden: false, glob: false, shape: escapeRe(text) });

/**
 * When the first word of `run` only hands over to what follows, the words that remain
 * (the code it hands over goes to `nested`, to be read as commands); otherwise null.
 */
function launcher(name, run, g, state, piece, nested) {
  const skipOptions = (from, withValue = /^$/) => {
    let j = from;
    while (j < run.length && run[j].text.startsWith("-") && run[j].text !== "-" && !run[j].hidden) {
      j += withValue.test(run[j].text) ? 2 : 1;
    }
    return j;
  };
  if (run[0].call) return run.slice(1);
  switch (name) {
    case "command":
    case "builtin":
    case "exec":
    case "nohup":
    case "time":
    case "!":
    case "if":
    case "then":
    case "elif":
    case "else":
    case "do":
    case "while":
    case "until":
    case "winpty":
    case "unbuffer":
    case "busybox":
      return run.slice(skipOptions(1, /^-a$/));
    case "sudo":
    case "doas":
      return run.slice(skipOptions(1, /^-[ugCDhprtUT]$/));
    case "nice":
    case "ionice":
    case "watch":
    case "stdbuf":
      return run.slice(skipOptions(1, /^-[nNcpdx]$/));
    case "timeout":
      return run.slice(skipOptions(1, /^-[sk]$/) + 1);
    case "npx":
    case "pnpx":
    case "bunx":
      return run.slice(skipOptions(1, /^(-p|--package)$/));
    case "env": {
      let j = 1;
      while (j < run.length) {
        const t = run[j].text;
        if (/^(-S|--split-string)$/.test(t) && run[j + 1]) {
          nested.push({ text: run[j + 1].text, g: "bash" });
          return [];
        }
        if (/^(-C|--chdir|-u|--unset)$/.test(t)) {
          j += 2;
          continue;
        }
        if (t.startsWith("-")) {
          j += 1;
          continue;
        }
        const m = ASSIGN.exec(run[j].written);
        if (!m) break;
        assign(state, m[1], run[j]);
        j += 1;
      }
      return run.slice(j);
    }
    case "xargs": {
      let replace = null;
      let j = 1;
      while (j < run.length && run[j].text.startsWith("-") && !run[j].hidden) {
        const t = run[j].text;
        if (t === "-I" || t === "--replace") {
          replace = run[j + 1]?.text ?? "{}";
          j += 2;
        } else if (/^-I./.test(t)) {
          replace = t.slice(2);
          j += 1;
        } else if (t === "-i" || /^--replace=/.test(t)) {
          replace = t.includes("=") ? t.slice(t.indexOf("=") + 1) : "{}";
          j += 1;
        } else j += /^(-[nLdPsaE]|--max-args|--max-lines|--delimiter|--max-procs|--max-chars|--arg-file|--eof)$/.test(t) ? 2 : 1;
      }
      const rest = run.slice(j);
      if (!rest.length) rest.push(word("echo"));
      // What xargs adds: what the stage before prints, when the line shows it; else a hidden word.
      const shown = stdinText(piece);
      if (replace) {
        const value = shown === null ? null : (shown.split("\n")[0] ?? "");
        return rest.map((w) => {
          if (!w.text.includes(replace)) return w;
          if (value === null) return { ...w, text: w.text.split(replace).join("$INPUT"), bare: "", hidden: true, shape: ".*" };
          const t = w.text.split(replace).join(value);
          return { ...w, text: t, bare: t, written: t, shape: escapeRe(t) };
        });
      }
      if (shown !== null) for (const x of shown.split(/\s+/).filter(Boolean)) rest.push(word(x));
      else rest.push({ ...word(""), hidden: true, shape: ".*" });
      return rest;
    }
    case "eval":
      nested.push({ text: run.slice(1).map((x) => x.text).join(" "), g: "bash", shared: true });
      return [];
    case "source":
    case ".": {
      // `source <(echo ...)`: the file a process substitution gives is the code it prints.
      const file = run[1];
      if (file?.proc && !file.hidden) nested.push({ text: file.text, g: "bash", shared: true });
      return null;
    }
    case "iex":
    case "invoke-expression": {
      const args = run.slice(1).filter((x) => !/^-Command$/i.test(x.text));
      const text = args.length ? args.map((x) => x.text).join(" ") : stdinText(piece);
      if (text !== null) nested.push({ text, g: "ps", shared: true });
      return [];
    }
    case "cmd": {
      const j = run.findIndex((x) => /^\/[ck]$/i.test(x.text));
      if (j === -1) return null;
      nested.push({ text: run.slice(j + 1).map((x) => x.text).join(" ").replace(/\^(.)/g, "$1"), g: "bash" });
      return [];
    }
    case "su": {
      for (let j = 1; j < run.length; j += 1) {
        if (/^(-c|--command)$/.test(run[j].text) && run[j + 1]) {
          nested.push({ text: run[j + 1].text, g: "bash" });
          return [];
        }
        if (/^--command=/.test(run[j].text)) {
          nested.push({ text: run[j].text.slice(10), g: "bash" });
          return [];
        }
      }
      return null;
    }
    case "script": {
      for (let j = 1; j < run.length; j += 1) {
        if (/^(-c|--command)$/.test(run[j].text) && run[j + 1]) {
          nested.push({ text: run[j + 1].text, g: "bash" });
          return [];
        }
      }
      return null;
    }
    case "ssh": {
      // ssh [options] host command...: the command runs on the other side, read as a command all the same.
      let j = 1;
      while (j < run.length && run[j].text.startsWith("-")) j += /^-[bcDEeFIiJLlmOoPpQRSWw]$/.test(run[j].text) ? 2 : 1;
      const command = run.slice(j + 1).map((x) => x.text).join(" ");
      if (command) nested.push({ text: command, g: "bash" });
      return null;
    }
    case "parallel": {
      const sepAt = run.findIndex((x) => x.text === ":::");
      if (sepAt === -1) return null;
      const template = run.slice(skipOptions(1, /^-[jSI]$/), sepAt).map((x) => x.text).join(" ");
      for (const a of run.slice(sepAt + 1, sepAt + 17)) nested.push({ text: template ? `${template} ${a.text}` : a.text, g: "bash" });
      return [];
    }
    case "powershell":
    case "pwsh": {
      for (let j = 1; j < run.length; j += 1) {
        const t = run[j].text;
        if (/^-(c|co|com|comm|comma|comman|command)$/i.test(t)) {
          const rest = run.slice(j + 1);
          const text = rest.length === 1 && rest[0].text === "-" ? stdinText(piece) : rest.map((x) => x.text).join(" ");
          if (text !== null) nested.push({ text, g: "ps" });
          return [];
        }
        if (/^-(e|ec|en|enc|enco|encod|encode|encoded|encodedc|encodedco|encodedcom|encodedcomm|encodedcomma|encodedcomman|encodedcommand)$/i.test(t) && run[j + 1]) {
          nested.push({ text: Buffer.from(run[j + 1].text, "base64").toString("utf16le"), g: "ps" });
          return [];
        }
        if (/^-(f|file)$/i.test(t)) return null;
        if (/^-(ExecutionPolicy|ep|ex|WindowStyle|w|OutputFormat|of|InputFormat|if|WorkingDirectory|wd|ConfigurationName|Version|v)$/i.test(t)) j += 1;
        else if (!t.startsWith("-")) {
          nested.push({ text: run.slice(j).map((x) => x.text).join(" "), g: "ps" });
          return [];
        }
      }
      const shown = stdinText(piece);
      if (shown !== null) nested.push({ text: shown, g: "ps" });
      return null;
    }
    case "start-process":
    case "saps": {
      let file = null;
      const args = [];
      for (let j = 1; j < run.length; j += 1) {
        const t = run[j].text;
        if (/^-(FilePath|f)$/i.test(t)) file = run[++j]?.text ?? null;
        else if (/^-(ArgumentList|args|a)$/i.test(t)) {
          for (j += 1; j < run.length && !run[j].text.startsWith("-"); j += 1) args.push(run[j].text);
          j -= 1;
        } else if (t.startsWith("-")) {
          if (!/^-(Wait|NoNewWindow|PassThru|UseNewEnvironment)$/i.test(t)) j += 1;
        } else if (file === null) file = t;
        else args.push(t);
      }
      if (file !== null) nested.push({ text: [file, ...args].join(" "), g: "bash" });
      return [];
    }
    default:
      break;
  }
  if (SHELLS.test(name)) {
    for (let j = 1; j < run.length; j += 1) {
      const t = run[j].text;
      if (/^-[a-zA-Z]*c[a-zA-Z]*$/.test(t)) {
        if (run[j + 1]) nested.push({ text: run[j + 1].text, g: "bash" });
        return [];
      }
      if (/^(-o|-O|\+O|--rcfile|--init-file)$/.test(t)) {
        j += 1;
        continue;
      }
      if (!t.startsWith("-") && !t.startsWith("+")) {
        // A script given as a process substitution is the code it prints.
        if (run[j].proc && !run[j].hidden) nested.push({ text: run[j].text, g: "bash" });
        return null;
      }
    }
    // A shell with no script reads its standard input: a here-string, a heredoc, or what the stage before prints.
    const body = stdinText(piece);
    if (typeof body === "string") nested.push({ text: body, g: "bash" });
    return null;
  }
  return null;
}

// ── Paths ────────────────────────────────────────────────────────────

/**
 * A path as the system opens it: `~`, a Git Bash disk (/c/...), backslashes, the prefixes
 * \\?\ and \\.\, an administrative share of this computer (\\localhost\C$\...), the segments
 * that say nothing (. and ..), and an NTFS stream (`:$DATA`) worked out, from `at`.
 */
export function resolvePath(p, at = process.cwd()) {
  let s = String(p ?? "");
  if (s.length > 4000) s = s.slice(0, 4000);
  if (s === "~" || s.startsWith("~/") || s.startsWith("~\\")) s = HOME + s.slice(1);
  if (WINDOWS) {
    s = s.replace(/^[\\/]{2}[?.][\\/](?=[a-zA-Z]:)/, "");
    const share = /^[\\/]{2}(?:localhost|127\.0\.0\.1|\?[\\/]UNC[\\/]localhost)[\\/]([a-zA-Z])\$(?=[\\/]|$)/i.exec(s);
    if (share) s = `${share[1].toUpperCase()}:${s.slice(share[0].length) || "/"}`;
    const m = /^\/([a-zA-Z])(\/|$)/.exec(s);
    if (m) s = `${m[1].toUpperCase()}:/${s.slice(3)}`;
    s = s.replace(/\\/g, "/");
    // A stream of a file or a folder (name:stream, name::$DATA) opens that file or folder.
    const drive = /^[a-zA-Z]:/.exec(s)?.[0] ?? "";
    s = drive + s.slice(drive.length).replace(/:[^/]*/g, "");
  }
  const full = isAbsolute(s) ? resolve(s) : resolve(at, s);
  return full.split("\\").join("/");
}

/**
 * The same path as the disk names it, when it exists and is written in a way the system
 * rewrites: a short 8.3 name (HYPERB~1), a final dot or space (Windows takes them off). Else itself.
 */
export function onDisk(p) {
  if (isNetworkPath(p)) return p;
  if (!WINDOWS || !/~\d|[. ](?=\/|$)/.test(p)) return p;
  // Windows takes off the final dots and spaces of each name, and opens a short name through the folder that holds it.
  const segs = p.split("/").map((x, i) => (i === 0 ? x : x.replace(/[. ]+$/, "") || x));
  for (let k = segs.length; k > 1; k -= 1) {
    const head = segs.slice(0, k).join("/");
    try {
      if (existsSync(head)) return [realpathSync.native(head).split("\\").join("/"), ...segs.slice(k)].join("/");
    } catch {}
  }
  return segs.join("/");
}

/** A file pattern of one segment as a regular expression: * and ? (a [class] is read as its letters, never as a broken expression). */
const globRe = (seg) => {
  const one = String(seg).replace(/\*+/g, "*");
  if (one.length > 1000) return /(?!)/;
  return new RegExp(
    `^${one
      .replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*")
      .replace(/\?/g, ".")}$`,
    CASELESS ? "i" : "",
  );
};

/** The files a file pattern names on the disk, as the shell expands it (at most `max`); [] when none. */
export function expandGlob(pattern, at = process.cwd(), max = 200) {
  const full = resolvePath(pattern, at);
  if (isNetworkPath(full)) {
    defer("réseau");
    return [];
  }
  const parts = full.split("/");
  let found = [parts[0] === "" ? "/" : `${parts[0]}/`];
  for (const part of parts.slice(1)) {
    if (!part) continue;
    const next = [];
    for (const base of found) {
      spend();
      if (!/[*?[]/.test(part)) {
        const p = join(base, part).split("\\").join("/");
        if (existsSync(p)) next.push(p);
        continue;
      }
      let entries = [];
      try {
        entries = readdirSync(base);
      } catch {
        continue;
      }
      globEntries += entries.length;
      if (globEntries > MAX_GLOB_ENTRIES) throw new Unread("motifs");
      spend(entries.length);
      const re = globRe(part);
      for (const e of entries) if (re.test(e) && (part.startsWith(".") || !e.startsWith("."))) next.push(join(base, e).split("\\").join("/"));
    }
    found = next.slice(0, max);
    if (!found.length) return [];
  }
  return found;
}

/** True when a segment of a file pattern can name a file of that name, as the shell matches it (`*` does not name a dot file). */
export const couldName = (pattern, name) => {
  const seg = String(pattern).split(/[\\/]/).pop();
  if (String(name).startsWith(".") && !seg.startsWith(".")) return false;
  return globRe(seg).test(name);
};

// ── Messages: the one thing read as data ─────────────────────────────
// Third pass (14 December 2026). The raw line is a floor: what the old guard asked or refused on
// the line as typed, it still does (hooks.mjs tests the line as typed as well as each piece). The
// one thing taken out of the line before it is tested is a message, from a closed list of
// (program, argument) pairs, written here and nowhere else:
//   - git commit -m, -F, --message (and --message=, -mTEXT); git tag -m, --message; git notes ...
//     -m, --message; git stash ... -m, --message; git merge -m, --message;
//   - gh pr|issue|release ... --title, -t, --body, -b, --notes, -n (`gh release create` is still
//     caught by its own pattern: only the text of the title and of the notes is masked);
//   - the pattern searched by grep, egrep, fgrep, rg (its first plain argument, or the value of
//     -e, --regexp), by git grep, and by git log --grep[=], -S, -G;
//   - every argument of echo and printf, ONLY when what they print goes nowhere: no output
//     redirection, no pipe after them, not inside a substitution nor a group ( ... ).
// Every other program, known or not, has its arguments read whole.

const GIT_MESSAGE = {
  commit: /^(-m|-F|--message|--file)$/,
  tag: /^(-m|--message)$/,
  notes: /^(-m|--message)$/,
  stash: /^(-m|--message)$/,
  merge: /^(-m|--message)$/,
};
const GIT_MESSAGE_EQ = /^(--message|--file)=/;
const GH_MESSAGE = /^(--title|-t|--body|-b|--notes|-n)$/;
const GH_MESSAGE_EQ = /^(--title|--body|--notes)=/;
const SEARCHERS = /^(grep|egrep|fgrep|rg)$/;

// A message is taken out only of a line of a known safe shape (sixth pass, 14 December 2026):
// a list of dangers is always one step late, so the rule is written the other way round. In any
// other line nothing is taken out, and the old reading of the line as typed decides. The shape,
// in every grammar the line is read in:
//   - each piece is either a piece that carries a message of the closed list above, or a
//     companion that reads and runs nothing else: cd, pushd, popd, Set-Location, git add,
//     git status, git diff, git branch, git rev-parse, git restore --staged;
//   - every program accepts only options of a closed list (OPTIONS below, seventh pass): an
//     option not in it, wherever it stands and however the message is given, and the line is
//     not of the safe shape;
//   - git, in both, has no option before its subcommand but -C and a written folder;
//   - each piece is its own program, written on the line (no launcher, no hidden word, no file
//     pattern as program), with no redirection, and not in a group;
//   - the pieces are joined by &&, ; or a new line only; a pipe only from a search (grep, egrep,
//     fgrep, rg, git grep, git log --grep/-S/-G), or from a filter after it, to a pure filter:
//     head, tail, wc, cut, tr, nl, sort, cat with no argument, grep, egrep, fgrep or rg; no &,
//     no ||;
//   - outside its messages, the line holds no expansion ($, a backquote, <( ), >( ), %VAR%,
//     braces, parentheses), but $HOME and ~ in a path;
//   - each message is a text written on the line: in double quotes with no $ nor backquote, in
//     single quotes, a plain word, or the usual "$(cat <<'EOF' ... EOF)" with its delimiter in
//     single quotes (a here-document that is not expanded).
const COMPANIONS = /^(cd|pushd|popd|set-location)$/i;
const GIT_COMPANIONS = /^(add|status|diff|branch|rev-parse|restore)$/;
const FILTERS = /^(head|tail|wc|cut|tr|nl|sort|cat|grep|egrep|fgrep|rg)$/;
const SEARCH_PIECES = /^(grep|egrep|fgrep|rg)$/;
const HEREDOC_MESSAGE = /^"\$\(cat <<-?'([A-Za-z_][\w.-]*)'\r?\n[\s\S]*\r?\n\1\s*\)"$/;

// The options each program of the safe shape accepts, written here and nowhere else (seventh pass,
// 15 December 2026). `flags`: short letters with no value (joined as in -rn); `values`: short
// letters that take a value (next word, or joined as in -A3); `long` and `longValues` likewise
// (a value after = or as the next word); `numeric`: -5 as a count. None of them runs a program
// or writes a file: rg --pre, --pre-glob, --hostname-bin, -z; git grep -O, --open-files-in-pager;
// git log -p, --ext-diff, --output; sort -o, --output, --compress-program, --files0-from, -T;
// wc --files0-from; tail -f, --pid; git commit -e, -t, -c, -C, -F, --fixup, --squash, -p; gh
// --body-file, --notes-file, --web, --editor, --template, --fill; git diff --ext-diff, --output,
// --no-index; git branch, everything that changes a branch; git add -p, -i, -e: all left out.
const words = (s) => s.split(" ").filter(Boolean);
const OPTIONS = {
  grep: {
    flags: "EFGPiyvwxclLoqsbHhnTZzaIrRU",
    values: "emABCdD",
    long: words("--extended-regexp --fixed-strings --basic-regexp --perl-regexp --ignore-case --no-ignore-case --invert-match --word-regexp --line-regexp --count --files-with-matches --files-without-match --only-matching --quiet --silent --no-messages --byte-offset --with-filename --no-filename --line-number --initial-tab --null --null-data --text --recursive --dereference-recursive --color --colour"),
    longValues: words("--regexp --max-count --after-context --before-context --context --include --exclude --exclude-dir --label --binary-files --devices --directories --color --colour"),
  },
  rg: {
    flags: "iSsFwxvnNlcoLuUHqbIpP0.",
    values: "emABCgtTjMdrE",
    long: words("--ignore-case --smart-case --case-sensitive --fixed-strings --word-regexp --line-regexp --invert-match --line-number --no-line-number --files-with-matches --files-without-match --count --count-matches --only-matching --follow --hidden --no-ignore --no-ignore-vcs --no-ignore-parent --multiline --heading --no-heading --vimgrep --json --column --trim --pretty --with-filename --no-filename --null --quiet --unrestricted --pcre2 --byte-offset --no-messages --stats --sort-files --color"),
    longValues: words("--regexp --glob --iglob --type --type-not --max-count --after-context --before-context --context --max-depth --max-columns --threads --sort --sortr --encoding --replace --color --colors --max-filesize --context-separator --field-match-separator"),
  },
  "git-grep": {
    flags: "iIvwnlLcEFGPhHozWp",
    values: "emABC",
    numeric: true,
    long: words("--cached --untracked --ignore-case --invert-match --word-regexp --line-number --column --files-with-matches --name-only --files-without-match --count --extended-regexp --fixed-strings --basic-regexp --perl-regexp --only-matching --null --all-match --and --or --not --full-name --break --heading --show-function --function-context --text --no-color --color"),
    longValues: words("--regexp --max-depth --max-count --after-context --before-context --context --threads --color"),
  },
  "git-log": {
    flags: "iEFP",
    values: "nSG",
    numeric: true,
    long: words("--oneline --all --regexp-ignore-case --all-match --invert-grep --extended-regexp --fixed-strings --perl-regexp --stat --shortstat --name-only --name-status --reverse --no-merges --merges --first-parent --decorate --no-decorate --graph --abbrev-commit --no-color --color --pickaxe-regex --pickaxe-all --date-order --topo-order --source --follow"),
    longValues: words("--grep --max-count --skip --since --until --after --before --author --committer --format --pretty --date --decorate --color"),
  },
  "git-commit": {
    flags: "asnqv",
    values: "m",
    long: words("--all --signoff --amend --no-verify --allow-empty --allow-empty-message --quiet --verbose --no-edit --dry-run"),
    longValues: words("--message --author --date"),
  },
  "git-tag": { flags: "af", values: "m", long: words("--annotate --force"), longValues: words("--message") },
  "git-notes": { flags: "f", values: "m", long: words("--force"), longValues: words("--message") },
  "git-stash": { flags: "ukqa", values: "m", long: words("--include-untracked --keep-index --quiet --all --staged"), longValues: words("--message") },
  "git-merge": { flags: "q", values: "m", long: words("--no-ff --ff --ff-only --no-edit --no-verify --quiet --squash --no-commit --commit --stat --no-stat --log --no-log"), longValues: words("--message") },
  gh: { flags: "d", values: "tbnBHlarRm", long: words("--draft"), longValues: words("--title --body --notes --base --head --label --assignee --reviewer --repo --milestone") },
  echo: { flags: "neE" },
  printf: {},
  cd: { flags: "PL" },
  pushd: { flags: "n" },
  popd: { flags: "n" },
  "set-location": { ps: words("-path -literalpath -stackname") },
  "git-add": { flags: "uvnfNA", long: words("--update --verbose --dry-run --force --intent-to-add --all --no-all --ignore-removal --no-ignore-removal --ignore-errors --renormalize"), longValues: words("--chmod") },
  "git-status": { flags: "sbvzu", long: words("--short --branch --porcelain --long --verbose --ignored --show-stash --ahead-behind --no-ahead-behind --renames --no-renames"), longValues: words("--untracked-files --porcelain --column --ignore-submodules") },
  "git-diff": { flags: "wbRp", values: "U", long: words("--stat --cached --staged --name-only --name-status --shortstat --numstat --check --color --no-color --word-diff --ignore-all-space --ignore-space-change --patch --minimal --histogram --patience --summary --exit-code --quiet"), longValues: words("--unified --stat --word-diff --color --diff-filter") },
  "git-branch": { flags: "arvl", long: words("--all --remotes --verbose --list --show-current --no-color --color"), longValues: words("--contains --no-contains --merged --no-merged --sort --format --points-at --color") },
  "git-rev-parse": { flags: "q", long: words("--show-toplevel --show-prefix --show-cdup --abbrev-ref --short --verify --quiet --git-dir --is-inside-work-tree --is-bare-repository --symbolic-full-name --absolute-git-dir --git-common-dir"), longValues: words("--short") },
  "git-restore": { flags: "Sq", long: words("--staged --quiet"), longValues: words("--source") },
  head: { flags: "qvz", values: "nc", numeric: true, long: words("--quiet --silent --verbose"), longValues: words("--lines --bytes") },
  tail: { flags: "qvz", values: "nc", numeric: true, long: words("--quiet --silent --verbose"), longValues: words("--lines --bytes") },
  wc: { flags: "lwcmL", long: words("--lines --words --bytes --chars --max-line-length") },
  cut: { flags: "sz", values: "dfcb", long: words("--complement --only-delimited"), longValues: words("--delimiter --fields --characters --bytes --output-delimiter") },
  tr: { flags: "dsctC", long: words("--delete --squeeze-repeats --complement --truncate-set1") },
  nl: { flags: "p", values: "bnwsvi" },
  sort: { flags: "nrufhVbdgiMRscCz", values: "ktS", long: words("--numeric-sort --reverse --unique --ignore-case --human-numeric-sort --version-sort --stable --general-numeric-sort --month-sort --random-sort --check --zero-terminated --ignore-leading-blanks --dictionary-order"), longValues: words("--key --field-separator --buffer-size --parallel") },
  cat: {},
};
OPTIONS.egrep = OPTIONS.grep;
OPTIONS.fgrep = OPTIONS.grep;

/** The number of words an option takes under a list of OPTIONS (1 or 2), or 0 when it is not in the list. */
function optionWords(t, next, spec) {
  if (spec.numeric && /^-\d+$/.test(t)) return 1;
  if (spec.ps) {
    if (!t.startsWith("-") || t.startsWith("--")) return 0;
    return spec.ps.includes(t.toLowerCase()) && next ? 2 : 0;
  }
  if (t.startsWith("--")) {
    const eq = t.indexOf("=");
    const name = eq < 0 ? t : t.slice(0, eq);
    if (eq >= 0) return (spec.longValues ?? []).includes(name) || (spec.long ?? []).includes(name) ? 1 : 0;
    if ((spec.long ?? []).includes(name)) return 1;
    return (spec.longValues ?? []).includes(name) && next ? 2 : 0;
  }
  const letters = t.slice(1).split("");
  if (!letters.length) return 0;
  for (let i = 0; i < letters.length; i += 1) {
    if ((spec.values ?? "").includes(letters[i])) return i < letters.length - 1 ? 1 : next ? 2 : 0;
    if (!(spec.flags ?? "").includes(letters[i])) return 0;
  }
  return 1;
}

/** True when every option of a piece, from the word `from` on, is in the list of its program; a word after -- is never an option. */
function knownOptions(run, from, spec) {
  if (!spec) return false;
  for (let k = from; k < run.length; k += 1) {
    const t = run[k].text;
    if (t === "--") return true;
    if (!t.startsWith("-") || t === "-") continue;
    const n = optionWords(t, run[k + 1], spec);
    if (!n) return false;
    k += n - 1;
  }
  return true;
}

/** The list of options of a piece of the safe shape and the word its options start at, or null. */
function optionsOf(piece) {
  const run = piece.run;
  const name = programName(run[0].text).toLowerCase();
  if (name === "git") {
    const g = gitSub(run);
    return g ? { spec: OPTIONS[`git-${g.sub}`], from: g.at + 1 } : null;
  }
  if (name === "gh") return /^(pr|issue|release)$/.test(run[1]?.text ?? "") ? { spec: OPTIONS.gh, from: 2 } : null;
  return { spec: OPTIONS[name], from: 1 };
}

/** The subcommand of a git piece and where it stands, past -C and its folder only; null when another option comes first. */
function gitSub(run) {
  let j = 1;
  while (run[j]?.text === "-C" && run[j + 1] && !run[j + 1].hidden) j += 2;
  return run[j] && !run[j].text.startsWith("-") ? { sub: run[j].text, at: j } : null;
}

/** True when a piece is a pure filter (what a search may be piped into). */
function isFilter(piece) {
  const run = piece.run;
  const name = programName(run[0].text);
  if (!FILTERS.test(name)) return false;
  return name === "cat" ? run.length === 1 : true;
}

/** True when a piece is a search (its output may be piped into a pure filter). */
function isSearch(piece) {
  const name = programName(piece.run[0].text);
  if (SEARCH_PIECES.test(name)) return true;
  if (name !== "git") return false;
  const g = gitSub(piece.run);
  return g?.sub === "grep" || (g?.sub === "log" && messageWords(piece).size > 0);
}

/** True when a piece is a companion of a message: it reads and runs nothing else. */
function isCompanion(piece) {
  const run = piece.run;
  const name = programName(run[0].text);
  if (COMPANIONS.test(name)) return true;
  if (name !== "git") return false;
  const g = gitSub(run);
  if (!g || !GIT_COMPANIONS.test(g.sub)) return false;
  return g.sub !== "restore" || run.slice(g.at + 1).some((w) => /^(--staged|-S)$/.test(w.text));
}

/** True when a message is a text written on the line (see above). */
function writtenMessage(raw) {
  if (!/[$`]/.test(raw)) return true;
  const body = raw.replace(/^[^"']*/, "");
  return /^'[^']*'$/.test(body) || HEREDOC_MESSAGE.test(body);
}

/** True when the pieces of one grammar make a line of the safe shape above. */
function safeShape(command, pieces) {
  const top = pieces.filter((p) => p.depth === 0);
  if (!top.length) return false;
  let carriers = 0;
  let heredocs = 0;
  const chars = command.split("");
  for (let i = 0; i < top.length; i += 1) {
    const p = top[i];
    const run = p.run;
    if (!run.length || p.words.length !== run.length || run.some((w) => w.hidden) || /[*?[]/.test(run[0].text)) return false;
    if (p.redirects.length || p.inGroup || p.unread) return false;
    if (![null, undefined, ";", "&&", "\n", "|"].includes(p.sep) || ![null, undefined, ";", "&&", "\n", "|"].includes(p.sepAfter)) return false;
    if (programName(run[0].text) === "git" && !gitSub(run)) return false;
    const messages = messageWords(p);
    if (p.sep === "|") {
      if (!isFilter(p) || !(isSearch(top[i - 1]) || isFilter(top[i - 1]))) return false;
    } else if (messages.size) carriers += 1;
    else if (!isCompanion(p)) return false;
    // Every option of every program, in its closed list (the messages are the values of theirs).
    const o = optionsOf(p);
    if (!o || !knownOptions(run, o.from, o.spec)) return false;
    for (const w of messages) {
      if (!Number.isInteger(w.start) || !(w.end > w.start)) return false;
      const raw = command.slice(w.start, w.end);
      if (!writtenMessage(raw)) return false;
      if (/[$`]/.test(raw)) heredocs += 1;
      for (let k = w.start; k < w.end && k < chars.length; k += 1) chars[k] = " ";
    }
  }
  if (!carriers) return false;
  // What a here-document message reads again is its own cat, and nothing more.
  const nested = pieces.filter((p) => p.depth > 0);
  if (nested.length > heredocs || nested.some((p) => programName(p.run[0]?.text ?? "") !== "cat" || p.run.length !== 1)) return false;
  const outside = chars.join("").replace(/\$\{HOME\}|\$HOME\b/g, "");
  return !/[$`{}()<>%]|&(?!&)|\|\|/.test(outside.replace(/&&/g, ""));
}

/** Marks every piece of a line not of the safe shape: its messages then stay in the line. */
function keepMessagesUnlessSafe(command, reading) {
  const grammars = new Set(reading.pieces.map((p) => p.g));
  const safe = grammars.size > 0 && [...grammars].every((g) => safeShape(command, reading.pieces.filter((p) => p.g === g)));
  if (safe) return;
  reading.replays = true;
  for (const piece of reading.pieces) piece.keepMessages = true;
}

/** The words of a piece that are messages, from the closed list above. */
export function messageWords(piece) {
  const out = new Set();
  const run = piece.run;
  if (!run.length || run[0].hidden || piece.keepMessages) return out;
  const name = programName(run[0].text);
  const valueOf = (j, re, reEq) => {
    const t = run[j].text;
    if (reEq && reEq.test(t)) {
      out.add(run[j]);
      return j;
    }
    if (re.test(t) && run[j + 1]) {
      out.add(run[j + 1]);
      return j + 1;
    }
    return j;
  };
  if (name === "git") {
    let j = 1;
    while (j < run.length && run[j].text.startsWith("-")) j += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(run[j].text) ? 2 : 1;
    const sub = run[j]?.text;
    if (GIT_MESSAGE[sub]) {
      for (let k = j + 1; k < run.length; k += 1) {
        if (/^-m./.test(run[k].text) && sub !== "notes") out.add(run[k]);
        // Short flags joined before -m (git commit -am "..."): the next word is the message.
        else if (/^-[a-zA-Z]+m$/.test(run[k].text) && run[k + 1] && sub !== "notes") {
          out.add(run[k + 1]);
          k += 1;
        } else k = valueOf(k, GIT_MESSAGE[sub], GIT_MESSAGE_EQ);
      }
    } else if (sub === "log") {
      for (let k = j + 1; k < run.length; k += 1) {
        if (/^--grep=|^-[SG]./.test(run[k].text)) out.add(run[k]);
        else k = valueOf(k, /^(--grep|-S|-G)$/);
      }
    } else if (sub === "grep") searchPattern(run, j + 1, out, "git-grep");
  } else if (name === "gh" && /^(pr|issue|release)$/.test(run[1]?.text ?? "")) {
    for (let k = 2; k < run.length; k += 1) k = valueOf(k, GH_MESSAGE, GH_MESSAGE_EQ);
  } else if (SEARCHERS.test(name)) searchPattern(run, 1, out, name === "rg" ? "rg" : "grep");
  else if ((name === "echo" || name === "printf") && piece.depth === 0 && !piece.inGroup && piece.sepAfter !== "|" && !piece.redirects.some((r) => !r.op.startsWith("<") && r.target)) {
    for (const w of run.slice(1)) out.add(w);
  }
  return out;
}

// The options a search may carry before its pattern are those of OPTIONS (grep, rg, git grep):
// an option not in them before the pattern (rg --pre, git grep -O...), and nothing is taken out.
// A pattern read from a file (-f, --file) takes nothing out either.

/** The number of words a search option takes under the list of its program (OPTIONS), or 0 when unknown. */
const searchOption = (t, next, kind = "grep") => optionWords(t, next, OPTIONS[kind]);

/** The pattern a search is handed: the values of -e and --regexp, or its first plain argument behind known options only. */
function searchPattern(run, from, out, kind = "grep") {
  let given = false;
  for (let k = from; k < run.length; k += 1) {
    const t = run[k].text;
    if (/^(-f|--file)$|^--file=|^-f./.test(t)) return;
    if (/^(-e|--regexp)$/.test(t) && run[k + 1]) {
      out.add(run[k + 1]);
      given = true;
      k += 1;
    } else if (/^--regexp=/.test(t)) {
      out.add(run[k]);
      given = true;
    }
  }
  if (given) return;
  for (let k = from; k < run.length; k += 1) {
    const t = run[k].text;
    if (run[k].hidden) return;
    if (t === "--") {
      if (run[k + 1]) out.add(run[k + 1]);
      return;
    }
    if (t.startsWith("-") && t.length > 1) {
      const n = searchOption(t, run[k + 1], kind);
      if (!n) return;
      k += n - 1;
      continue;
    }
    out.add(run[k]);
    return;
  }
}

/** The texts a forbidden row is tested on for one piece: its words as the shell reads them, a message of the list above read as "…". */
export function maskedTexts(piece) {
  const messages = messageWords(piece);
  const mask = (ws, k) => ws.map((w) => (messages.has(w) ? "…" : w[k].replace(/[;&|\r\n]+/g, " "))).join(" ");
  const texts = new Set([mask(piece.words, "text"), mask(piece.run, "text"), ...piece.alt]);
  if (piece.words.some((w) => w.hidden) || piece.run.some((w) => w.hidden)) {
    texts.add(mask(piece.words, "bare"));
    texts.add(mask(piece.run, "bare"));
  }
  return [...texts].filter((t) => t.trim());
}

/** The whole line, each of its pieces masked as above, joined with the operators between them: for a row that spans pieces (curl ... | sh). */
export function lineText(reading) {
  return reading.pieces
    .filter((p) => p.depth === 0)
    .map((p, i) => `${i ? ` ${p.sep ?? ";"} ` : ""}${maskedTexts(p)[1] ?? maskedTexts(p)[0] ?? ""}`)
    .join("");
}

/**
 * The line as typed, with only the messages of the list above taken out ("…"): the floor every
 * guard tests, as the old guard did. A message is taken out only where every grammar the line is
 * read in finds it.
 */
export function rawWithoutMessages(command, reading) {
  const s = String(command);
  const byGrammar = new Map();
  for (const piece of reading.pieces) {
    if (piece.depth !== 0) continue;
    if (!byGrammar.has(piece.g)) byGrammar.set(piece.g, new Set());
    for (const w of messageWords(piece)) if (Number.isInteger(w.start) && w.end > w.start) byGrammar.get(piece.g).add(`${w.start}:${w.end}`);
  }
  const sets = [...byGrammar.values()];
  if (!sets.length) return s;
  const ranges = [...sets[0]].filter((r) => sets.every((x) => x.has(r))).map((r) => r.split(":").map(Number)).sort((a, b) => b[0] - a[0]);
  let out = s;
  for (const [a, b] of ranges) out = `${out.slice(0, a)}…${out.slice(b)}`;
  return out;
}

/** The texts a pattern is tested on for one piece: as written, its words as the shell reads them, without its launchers, a hidden part taken off, its other readings. */
export function pieceTexts(piece) {
  const joined = (ws, k) => ws.map((w) => w[k].replace(/[;&|\r\n]+/g, " ")).join(" ");
  const texts = new Set([piece.raw, joined(piece.words, "text"), joined(piece.run, "text"), ...piece.alt]);
  if (piece.words.some((w) => w.hidden) || piece.run.some((w) => w.hidden)) {
    texts.add(joined(piece.words, "bare"));
    texts.add(joined(piece.run, "bare"));
  }
  return [...texts].filter((t) => t.trim());
}

/**
 * The texts of a piece whose program is written in clear and whose verb (its first plain
 * argument; for a script, the script's) is hidden, with that verb put back as each of
 * `literals` in turn (the words a pattern names) that its visible part allows:
 * `git $V origin` read as `git push origin`, `node studio.mjs $A 3` as `... drop-planche 3`.
 * A hidden word anywhere else (a message, the value of an option) stays what it is, and so does
 * a word whose visible part no literal fits (`KEY=$VALUE`). A hidden program is not guessed.
 */
export function filledTexts(piece, literals) {
  const w = piece.run[piece.verb];
  if (piece.prog < 0 || piece.verb < 0 || !w?.hidden || piece.run[piece.prog]?.hidden) return [];
  const shape = (w.shape ?? ".*").replace(/(?:\.\*)+/g, ".*");
  let fits = () => true;
  if (shape.length <= 4000) {
    try {
      const re = new RegExp(`^(?:${shape})$`, "i");
      re.test("");
      fits = (lit) => re.test(lit);
    } catch {
      fits = () => true;
    }
  }
  return literals.filter((lit) => fits(lit)).map((lit) => piece.run.map((x, j) => (j === piece.verb ? lit : x.text)).join(" "));
}

/** Every path a piece names (its words, what follows a `=` in one, its redirections), resolved, file patterns expanded, odd names as the disk has them. */
export function piecePaths(piece) {
  const out = new Set();
  const add = (text, glob) => {
    if (!text || text.length > 1000 || /^-{1,2}[\w-]+$/.test(text)) return;
    const p = resolvePath(text, piece.at);
    out.add(p);
    out.add(onDisk(p));
    if (glob) for (const x of expandGlob(text, piece.at)) out.add(x);
  };
  for (const w of [...piece.words, ...piece.run, ...piece.redirects.map((r) => r.target).filter(Boolean)]) {
    for (const t of new Set([w.text, w.written])) {
      add(t, w.glob);
      const eq = t.indexOf("=");
      if (eq > 0) add(t.slice(eq + 1), w.glob);
    }
  }
  return [...out];
}
