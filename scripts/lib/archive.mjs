// archive.mjs - What an archive of a harness holds: read by the archiver, and by
// the benches that check what a harness ships.

import { listFiles, readIgnore } from "./fs.mjs";

// The rules files of the assistants, at the root of a harness. Written as one pattern: a
// converter porting the Creator to another assistant rewrites the first name wherever it reads it.
const ROOT_RULES_FILE = /^(?:CLAUDE|AGENTS|GEMINI)\.md$/;

/** The files an archive holds. */
export function archiveFiles(root) {
  const ignored = readIgnore(root);
  return listFiles(root).filter((f) => {
    const name = f.split("/").pop();
    if (name.startsWith(".env")) return false;
    if (f === ".harnessignore") return false;
    // The list of the common skills a harness keeps as its own (an adopted plugin) is its author's too.
    if (f === ".harnesskeep") return false;
    // In a neighbouring working copy of git (a worktree), .git is a file, not a folder: it says
    // where the history lives on the author's computer, and a copy that carries it would take
    // itself for a working copy.
    if (f === ".git") return false;
    // The publication sheet is the author's: where the archives go, what is done after each
    // publication. It lives in the repository and never in what the users receive.
    if (f === "PUBLICATION.md") return false;
    // A harness holds no rules file of an assistant at its root: a plugin's is not loaded
    // for the people who install it.
    if (ROOT_RULES_FILE.test(f)) return false;
    if (/\.tmp-\d+$/.test(name)) return false;
    return !ignored(f);
  });
}
