// words.mjs - The text controls: long dashes and \uXXXX escapes, and the text
// without its code (a skill may quote anything in backticks).

/** The text without fenced code blocks and without inline code. */
export function stripCode(text) {
  const lines = String(text).split("\n");
  const kept = [];
  let fence = null;
  for (const line of lines) {
    const m = /^\s*(```+|~~~+)/.exec(line);
    if (m) {
      if (!fence) fence = m[1][0];
      else if (m[1][0] === fence) fence = null;
      kept.push("");
      continue;
    }
    kept.push(fence ? "" : line.replace(/`[^`\n]*`/g, " "));
  }
  return kept.join("\n");
}

const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

/** Line numbers holding an em dash or an en dash. */
export function findLongDashes(text) {
  const out = [];
  String(text)
    .split("\n")
    .forEach((line, i) => {
      if (line.includes(EM) || line.includes(EN)) out.push(i + 1);
    });
  return out;
}

const UNICODE_ESCAPE = new RegExp(`${String.fromCharCode(92, 92)}u[0-9a-fA-F]{4}`);

/** Line numbers holding a \\uXXXX escape instead of the real character. */
export function findUnicodeEscapes(text) {
  const out = [];
  String(text)
    .split("\n")
    .forEach((line, i) => {
      if (UNICODE_ESCAPE.test(line)) out.push(i + 1);
    });
  return out;
}
