// hooks.mjs - What the hooks of a harness decide, as pure functions, and
// the plumbing to talk to Claude Code.
//
// The same hooks run on the other assistants a plugin is ported to, fed the
// event Claude Code would feed them. Three things differ there and are read
// here: a file may be changed by a patch naming several files (one event is
// then read as one write per file), the text written may come under another
// argument name, and an assistant may have no way to ask the person (the
// action is then refused, and passes once the person has written since).
//
// A hook reads one JSON event on its standard input and answers with one
// JSON line. It is fast, has no dependency, and lets the action through when
// it breaks in a way nobody foresaw, saying so: a broken guard must never lock the person out
// of their work. A command it cannot read to the end (too long, too nested) is no such
// break: the person is asked, whenever there is something to guard (decide, below). The real barrier is the access (a read-only key); the hook
// is the second line.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import { isManifestText, parse } from "./manifest.mjs";
import { findSecrets } from "./scan.mjs";
import { couldName, expandGlob, filledTexts, grammarsOf, INTERPRETERS, lineText, maskedTexts, onDisk, rawWithoutMessages, disk, isNetworkPath, takeDeferred, defer, pieceTexts, piecePaths, programName, readCommand, resolvePath, setBudget, spend, Unread, within } from "./shell.mjs";

// ── Plumbing ─────────────────────────────────────────────────────────

/** Reads the hook event from standard input. */
export async function readEvent() {
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  const t = Buffer.concat(chunks).toString("utf8").trim();
  return t ? JSON.parse(t) : {};
}

/** True once the hook has answered: one event gets one answer. */
let answered = false;
/** Who answers: 0 nobody yet, 1 the hook, 2 its watchdog. */
const CLAIM = new Int32Array(new SharedArrayBuffer(4));
/** The event as the host sent it (a patch is read file by file, the ask is about the whole call). */
let received = {};
/** While the launcher runs several guards: the answers of the one that runs, kept for the end (null otherwise). */
let collected = null;
const print = (o) => {
  answered = true;
  if (collected) return void collected.push(o);
  // The watchdog may have answered already (claim 2): then nothing more is written.
  if (Atomics.compareExchange(CLAIM, 0, 0, 1) === 2) return;
  process.stdout.write(`${JSON.stringify(o)}\n`);
};

export const deny = (reason) => print({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } });
export const remind = (event, text) => print({ hookSpecificOutput: { hookEventName: event, additionalContext: text } });
export const tell = (text) => print({ systemMessage: text });

// ── Asking the person, where the assistant cannot ────────────────────
// Claude Code opens a confirmation on "ask". A plugin ported to another assistant carries
// the mark of its port at its root; one assistant is known to ignore "ask" and run the action
// (Codex: an unsupported decision fails open). There the action is refused, with the reason and
// what to do; the very same action passes once, within the hour, in a LATER turn of the conversation:
// a new turn begins when somebody writes, so the assistant cannot answer its own question by trying
// again. What this does not do: read the answer. The person who writes "no" also opens a new turn,
// and the assistant is trusted to have read it. A subagent talks to nobody: its action is refused
// each time, for the main conversation to run.

const PORT_MARK = ".claude-plugin-to-codex.json";
const HOSTS_WITHOUT_ASK = new Set(["codex"]);
const ASK_WINDOW_MS = 60 * 60 * 1000;
const ASK_AGAIN =
  "This assistant cannot open a confirmation, so the action is refused this time. Ask the person, in the conversation, whether they agree, and end your turn there: trying again before they have answered is refused too. If they agree, run the very same action again within the hour: it passes once.";
const ASK_FROM_SUBAGENT = "A subagent cannot ask the person: hand this action back to the main conversation, which asks them and runs it.";

/** The assistant this plugin was ported to ("codex", "opencode"...), or null in Claude Code. */
export function portedTo(root = join(dirname(fileURLToPath(import.meta.url)), "..", "..")) {
  try {
    const t = JSON.parse(readFileSync(join(root, PORT_MARK), "utf8")).target;
    return typeof t === "string" ? t : null;
  } catch {
    return null;
  }
}

/**
 * True when the same action was put to the person within the window and somebody has written since:
 * it comes back in another turn (`turn`, the host's turn_id). Otherwise notes the question. Without a
 * turn to compare, nothing shows that somebody answered: it stays a question.
 */
export function answeredSince(key, turn, { file = join(tmpdir(), "harness-asked.json"), now = Date.now() } = {}) {
  let kept = {};
  try {
    kept = JSON.parse(readFileSync(file, "utf8"));
  } catch {}
  const asked = Object.fromEntries(Object.entries(kept && typeof kept === "object" ? kept : {}).filter(([, q]) => typeof q?.at === "number" && now - q.at >= 0 && now - q.at <= ASK_WINDOW_MS));
  const before = asked[key];
  const known = (t) => typeof t === "string" && t !== "";
  const answered = Boolean(before) && known(turn) && known(before.turn) && before.turn !== turn;
  if (answered) delete asked[key];
  else asked[key] = { at: now, turn: turn ?? null };
  try {
    writeFileSync(file, JSON.stringify(asked));
  } catch {
    // The question could not be kept, or the answer not used up: nothing passes on that.
    return false;
  }
  return answered;
}

/** Asks the person before the action; where the assistant cannot ask, refuses until they have written (see above). */
export function ask(reason, { host = portedTo(), stateFile } = {}) {
  // Under the launcher, the question is put once, at the end, for all the guards together.
  if (collected) {
    answered = true;
    return void collected.push({ ask: reason });
  }
  if (!HOSTS_WITHOUT_ASK.has(host)) return print({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: reason } });
  if (received.agent_id) return deny(`${reason} ${ASK_FROM_SUBAGENT}`);
  const key = createHash("sha256").update(JSON.stringify([received.session_id ?? null, received.tool_name ?? null, received.cwd ?? null, received.tool_input ?? null])).digest("hex");
  if (answeredSince(key, received.turn_id, stateFile ? { file: stateFile } : {})) return undefined;
  return deny(`${reason} ${ASK_AGAIN}`);
}

/**
 * Runs a hook body and lets the action through on an internal error,
 * with a message saying the guard did not run. A patch that names several
 * files is read as one write per file, until one of them gets an answer.
 */
// ── The watchdog ─────────────────────────────────────────────────────
// Fifth pass (14 December 2026). A hook killed by its host (10 s in Claude Code) lets the action
// through, and node:vm stops a decision, not a system call: a disk that does not answer would hold
// the hook past that limit. Before the first look at the disk, a thread is armed that, at a fixed
// deadline, writes the answer "ask" itself (never "deny": the guard could not judge) and ends the
// whole process, even when its main thread is blocked in a system call. The hooks are started as
// `node ...; exit 0`: the host reads that answer with an exit code 0. A hook that answers in time
// claims the answer first, and the thread then writes nothing.

const WATCH_MS = 4000;
const WATCH_REASON =
  "Le garde-fou n'a pas pu juger cette action à temps (un disque ou un dossier réseau qui ne répond pas) : il vous la soumet au lieu de la laisser passer. Confirmez seulement si vous savez ce qu'elle fait et l'avez décidé ; sinon refusez et dites-le à Claude. / " +
  "The guard could not judge this action in time (a disk or a network folder that does not answer): it puts it to you instead of letting it through. Confirm only if you know what it does and decided it; otherwise refuse and tell Claude.";
const WATCH_CODE = `const { workerData } = require("node:worker_threads");
const fs = require("node:fs");
const claim = new Int32Array(workerData.claim);
let decision = "ask";
try { if (workerData.without.includes(JSON.parse(fs.readFileSync(workerData.mark, "utf8")).target)) decision = "deny"; } catch {}
setTimeout(() => {
  if (Atomics.compareExchange(claim, 0, 0, 2) !== 0) return;
  try { fs.writeSync(1, workerData.answers[decision] + "\\n"); } catch {}
  process.kill(workerData.pid, "SIGKILL");
}, workerData.ms);`;

/** Arms the watchdog of a PreToolUse hook (once). On a host that cannot ask, it refuses, saying why. */
function armWatchdog(ms = WATCH_MS) {
  if (armWatchdog.done || (received.hook_event_name && received.hook_event_name !== "PreToolUse")) return;
  armWatchdog.done = true;
  try {
    // Armed first; the port mark (a file of the plugin) is read by the thread itself.
    const answers = Object.fromEntries(
      ["ask", "deny"].map((decision) => [decision, JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision, permissionDecisionReason: WATCH_REASON } })]),
    );
    const mark = join(dirname(fileURLToPath(import.meta.url)), "..", "..", PORT_MARK);
    new Worker(WATCH_CODE, { eval: true, workerData: { claim: CLAIM.buffer, answers, mark, without: [...HOSTS_WITHOUT_ASK], pid: process.pid, ms } }).unref();
  } catch {}
}

export async function runHook(name, body) {
  // Loaded by the launcher: the guard is noted, and runs with the others (runGuards).
  if (gathering) return void gathering.push({ name, body });
  try {
    received = await readEvent();
    armWatchdog();
    for (const event of eventsOf(received)) {
      setBudget();
      await body(event);
      if (answered) break;
    }
  } catch (e) {
    tell(`Le garde-fou « ${name} » n'a pas pu s'exécuter (${String(e?.message ?? e).slice(0, 160)}) : il laisse passer cette action.`);
  }
  process.exit(0);
}

// ── Several guards in one process (hooks/guards.mjs, lib/launcher.mjs) ──
// Each process a host starts costs, on a Windows computer, about a third of a second that the
// others wait for: the guards of one harness run in one. The launcher calls gatherGuards, then
// loads each guard: its runHook notes it instead of running it. runGuards then reads the event once,
// arms one watchdog, and runs each guard as runHook would (a patch read file by file, a guard that
// breaks lets the action through, saying so, and the others still judge). The answer is the stricter
// of all, as the host does with separate hooks: a refusal, else one question for all the reasons,
// else what was to be said. A refusal ends the round: the guards after it have nothing to add.

/** The guards the launcher gathers (null when a guard runs alone). */
let gathering = null;

/** From now on, a guard loaded in this process is noted and not run: returns the list it goes to. */
export function gatherGuards() {
  gathering = [];
  return gathering;
}

/**
 * Runs the gathered guards on one event and answers once. `notes`: what the launcher has to say of a
 * guard it could not load (it lets the action through for that guard, saying so).
 */
export async function runGuards(guards, { notes: before = [] } = {}) {
  gathering = null;
  const notes = [...before];
  const denies = [];
  const asks = [];
  const contexts = [];
  try {
    received = await readEvent();
  } catch (e) {
    tell(`Les garde-fous de ce harnais n'ont pas pu lire l'action (${String(e?.message ?? e).slice(0, 160)}) : ils la laissent passer.`);
    process.exit(0);
  }
  armWatchdog();
  for (const { name, body } of guards) {
    collected = [];
    answered = false;
    try {
      for (const event of eventsOf(received)) {
        setBudget();
        await body(event);
        if (answered) break;
      }
    } catch (e) {
      notes.push(`Le garde-fou « ${name} » n'a pas pu s'exécuter (${String(e?.message ?? e).slice(0, 160)}) : il laisse passer cette action.`);
    }
    for (const o of collected) {
      const out = o.hookSpecificOutput;
      if (typeof o.ask === "string") asks.push(o.ask);
      else if (out?.permissionDecision === "deny") denies.push(String(out.permissionDecisionReason ?? ""));
      else if (typeof out?.additionalContext === "string") contexts.push(out);
      else if (typeof o.systemMessage === "string") notes.push(o.systemMessage);
    }
    collected = null;
    if (denies.length) break;
  }
  answered = false;
  const joined = (list) => [...new Set(list.filter(Boolean))].join("\n\n");
  // What a broken guard had to say goes with the decision, when there is one (one answer, one object).
  const said = notes.length ? `\n\n${joined(notes)}` : "";
  if (denies.length) deny(`${joined(denies)}${said}`);
  else if (asks.length) ask(`${joined(asks)}${said}`);
  else if (contexts.length) remind(contexts[0].hookEventName, joined(contexts.map((c) => c.additionalContext)));
  else if (notes.length) tell(joined(notes));
  process.exit(0);
}

// ── Reading an event ─────────────────────────────────────────────────

const SHELLS = new Set(["Bash", "PowerShell", "Monitor", "mcp__terminal__run_in_terminal"]);
const WRITERS = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);
/** The tools that read a file or a folder by its path: a forbidden row on a path holds for them too. */
const READERS = new Set(["Read", "Grep", "Glob"]);

/** The command line of a shell tool call, or null. */
export function commandOf(event) {
  const i = event.tool_input ?? {};
  return SHELLS.has(event.tool_name) && typeof i.command === "string" ? i.command : null;
}

/** The file a write tool targets, absolute, as the system opens it (`~`, /c/..., \\?\, . and .., a stream :$DATA, a short 8.3 name or a final dot worked out), or null. */
export function fileOf(event) {
  const i = event.tool_input ?? {};
  const p = i.file_path ?? i.notebook_path ?? i.path ?? null;
  if (typeof p !== "string" || !p) return null;
  return onDisk(resolvePath(p, event.cwd ?? process.cwd()));
}

/** The command line of a shell tool call, read as its shell reads it (shell.mjs), or null. */
export function readingOf(event) {
  const command = commandOf(event);
  if (command === null) return null;
  return readCommand(command, { cwd: event.cwd ?? process.cwd(), grammars: grammarsOf(event.tool_name) });
}

export const isReader = (event) => READERS.has(event.tool_name);

/** Why the reading of a command gave up, on the line or on one of its pieces, or null. */
const unreadOf = (reading) => reading?.unread ?? reading?.pieces.find((p) => p.unread)?.unread ?? null;

/**
 * Every path a tool call names directly, resolved: the file a tool writes or reads, each path
 * a connector is handed, and for a command every word of it read as a path from the folder it
 * runs in. Both spellings are kept: as written, and as the system opens it. (The folders a
 * search goes through are read apart: searchedFolders.)
 */
export function pathsOf(event) {
  const out = new Set();
  const cwd = event.cwd ?? process.cwd();
  const add = (p) => {
    if (typeof p !== "string" || !p || p.length > 1000) return;
    out.add(p.split("\\").join("/"));
    const r = resolvePath(p, cwd);
    out.add(r);
    out.add(onDisk(r));
  };
  const reading = readingOf(event);
  if (reading) {
    for (const piece of reading.pieces) for (const p of piecePaths(piece)) out.add(p);
    return [...out];
  }
  const i = event.tool_input ?? {};
  for (const k of ["file_path", "notebook_path", "path"]) add(i[k]);
  if (String(event.tool_name ?? "").startsWith("mcp__")) for (const v of stringsOf(i)) if (/^~|[\\/]/.test(v) && v.length <= 1000 && !/\s/.test(v.trim())) add(v.trim());
  return [...out];
}

// The text a write tool brings: Claude Code's argument names, and those of the assistants
// whose arguments reach a hook under their own names (newString, ReplacementContent...).
const NEW_TEXT_KEY = /^(?:content|new_?string|new_?source|new_?text|replacement_?content|code_?content)$/i;

/** The text a write tool is about to put in a file. */
export function writtenTextOf(event) {
  const parts = [];
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) {
        if (typeof x === "string") {
          if (NEW_TEXT_KEY.test(k)) parts.push(x);
        } else walk(x);
      }
    }
  };
  walk(event.tool_input ?? {});
  return [...new Set(parts)].join("\n");
}

export const isWriter = (event) => WRITERS.has(event.tool_name);

// ── A patch, read file by file ───────────────────────────────────────
// Some assistants change files with one patch tool instead of Write and Edit:
//   *** Begin Patch / *** Add File: a / +text / *** Update File: b / -old / +new / *** End Patch
// The patch comes as the one string of the tool input, under a name that varies.

const PATCH_START = "*** Begin Patch";
const PATCH_FILE = /^\*\*\* (Add|Update|Delete) File: (.+?)\s*$/;
const PATCH_MOVE = /^\*\*\* Move to: (.+?)\s*$/;

/** The patch text of a tool call, or null. */
export function patchOf(event) {
  if (event.tool_name !== "apply_patch" && !isWriter(event)) return null;
  const i = event.tool_input ?? {};
  if (isWriter(event) && typeof (i.file_path ?? i.notebook_path ?? i.path) === "string") return null;
  for (const v of Object.values(i)) if (typeof v === "string" && v.includes(PATCH_START)) return v;
  return null;
}

/** The files a patch touches: [{ path, added (the text it brings), kind }]. */
export function patchFiles(patch) {
  const files = [];
  let cur = null;
  for (const line of String(patch).split(/\r?\n/)) {
    const f = PATCH_FILE.exec(line);
    if (f) {
      cur = { path: f[2], kind: f[1], lines: [] };
      files.push(cur);
      continue;
    }
    const mv = PATCH_MOVE.exec(line);
    if (mv && cur) {
      cur = { path: mv[1], kind: "Add", lines: cur.lines };
      files.push(cur);
      continue;
    }
    if (cur && line.startsWith("+")) cur.lines.push(line.slice(1));
  }
  return files.map((f) => ({ path: f.path, kind: f.kind, added: f.lines.join("\n") }));
}

/** One event per file a call writes: the event itself, or one write per file of its patch. */
export function eventsOf(event) {
  const patch = patchOf(event);
  if (patch === null) return [event];
  const files = patchFiles(patch);
  if (!files.length) return [event];
  return files.map((f) => ({
    ...event,
    tool_name: f.kind === "Add" ? "Write" : "Edit",
    tool_input: f.kind === "Add" ? { file_path: f.path, content: f.added } : { file_path: f.path, new_string: f.added },
  }));
}

/** Every string value of an object (for MCP tool inputs), read within bounds: past 64 levels, or past the time of a decision, the reading gives up. A big document is read whole. */
function stringsOf(v, acc = [], depth = 0) {
  if (depth > 64 || acc.length > 5000000) throw new Unread("entrée");
  spend();
  if (typeof v === "string") acc.push(v);
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, acc, depth + 1);
  else if (v && typeof v === "object") for (const x of Object.values(v)) stringsOf(x, acc, depth + 1);
  return acc;
}

// ── The harness around a file ────────────────────────────────────────

/** The folder of the nearest harness above a path (a MANIFEST.md kept by the AI), or null. */
export function harnessRootOf(path) {
  if (!path) return null;
  let d = disk.exists(path) && !path.endsWith(".md") ? path : dirname(path);
  for (let i = 0; i < 40; i += 1) {
    const m = join(d, "MANIFEST.md");
    if (disk.exists(m)) {
      try {
        if (isManifestText(disk.read(m, "utf8"))) return d;
      } catch {}
    }
    const up = dirname(d);
    if (up === d) return null;
    d = up;
  }
  return null;
}

/** The manifest of the plugin a hook belongs to (MANIFEST.md next to hooks/). */
export function pluginManifest(hookFileUrlDir) {
  const p = join(hookFileUrlDir, "..", "MANIFEST.md");
  if (!existsSync(p)) return null;
  return parse(readFileSync(p, "utf8"));
}

/**
 * The same, for a guard that must tell a manifest that is gone from one that is there and
 * cannot be read: { manifest, unreadable }. Gone: the guard has nothing to apply and lets
 * the action through, as before. There and unreadable: the guard asks the person, instead
 * of letting everything through (a manifest emptied or broken must not open the harness).
 */
export function pluginManifestState(hookFileUrlDir) {
  try {
    return { manifest: pluginManifest(hookFileUrlDir), unreadable: false };
  } catch {
    return { manifest: null, unreadable: true };
  }
}

/** The text of a command without its quotes: `git p"u"sh` reads `git push`, `DEL""ETE` reads `DELETE`. */
export const unquoted = (command) => String(command).replace(/["']/g, "");

// ── Messages ─────────────────────────────────────────────────────────

const MSG = {
  fr: {
    ceiling: (tool, why) =>
      `Bloqué par le garde-fou du plafond : l'outil « ${tool} » est ouvert en lecture seule dans ce harnais, et cette action écrit (${why}). ` +
      "Écrire sur cet outil se décide exprès : son auteur le rebranche en écriture avec le Harness Creator (skill add-connection). En attendant, faites seulement des lectures.",
    forbiddenDeny: (text) => `Bloqué : c'est un interdit de ce harnais (« ${text} »). Si cette règle ne convient plus, l'auteur du harnais la change avec le Harness Creator.`,
    forbiddenAsk: (text) =>
      `Ce harnais demande votre accord écrit avant cette action (« ${text} »). Confirmez seulement si vous l'avez décidé ; sinon refusez et dites-le à Claude.`,
    forbiddenHidden: (text) =>
      `Cette commande cache une partie de ce qu'elle lance (une variable, ou la sortie d'un autre programme), et elle pourrait être ce que ce harnais garde (« ${text} »). Confirmez seulement si vous savez ce qu'elle fait et l'avez décidé ; sinon refusez et dites-le à Claude.`,
    forbiddenUnread: (text) =>
      `Le garde-fou n'a pas pu lire cette commande jusqu'au bout (trop longue ou trop imbriquée, ou un dossier réseau qu'il ne lit pas), et ce harnais garde des actions qu'elle pourrait contenir (« ${text} »). Confirmez seulement si vous savez ce qu'elle fait et l'avez décidé ; sinon refusez et dites-le à Claude.`,
    ceilingUnread: (tool) =>
      `Le garde-fou n'a pas pu lire cette commande jusqu'au bout (trop longue ou trop imbriquée, ou un dossier réseau qu'il ne lit pas) pour savoir si elle écrit sur l'outil « ${tool} », ouvert en lecture seule dans ce harnais. Confirmez seulement si vous savez qu'elle ne fait que lire ; sinon refusez et dites-le à Claude.`,
    secretUnread: (kind) =>
      `Cette commande porte ce qui ressemble à un secret (${kind}), et le garde-fou n'a pas pu la lire jusqu'au bout (trop longue ou trop imbriquée, ou un dossier réseau qu'il ne lit pas) pour savoir où elle l'écrit. Confirmez seulement si elle ne l'écrit dans aucun fichier ; sinon refusez : un secret se range dans le coffre.`,
    manifestUnread:
      "Le garde-fou n'a pas pu lire cette commande jusqu'au bout (trop longue ou trop imbriquée, ou un dossier réseau qu'il ne lit pas) pour savoir si elle écrit MANIFEST.md. Confirmez seulement si vous savez qu'elle ne le touche pas ; sinon refusez : le manifest se modifie par son script (node scripts/manifest.mjs).",
    secret: (kind) =>
      `Bloqué : ce texte contient ce qui ressemble à un secret (${kind}). Aucun mot de passe, clé ou jeton ne s'écrit dans un fichier : il se range dans le coffre, et le harnais y renvoie par le nom de son item.`,
    manifest:
      "Bloqué : MANIFEST.md ne se modifie pas directement. Il est tenu par un script : node scripts/manifest.mjs (commandes set, add-tool, add-forbidden, remove-tool, remove-forbidden), ou la skill qui tient le manifest. Le script vérifie le changement et réécrit le fichier dans sa forme canonique.",
    skillChanged:
      "Une skill du harnais vient de changer. Si elle touche maintenant un outil qui n'est pas encore au manifest, branchez-le (skill add-connection, ou le script du manifest, commande add-tool), puis lancez le contrôle du harnais.",
    whileBuilding: "(Garde-fou du harnais, appliqué par le Harness Creator pendant sa construction.)",
    lowering: {
      forbidden: (name) => `Cette commande retire un interdit de ce harnais (« ${name} »).`,
      tool: (name) => `Cette commande retire l'outil « ${name} », ouvert en lecture seule : plus rien ne le garderait.`,
      right: (name) => `Cette commande ouvre l'outil « ${name} » en écriture, alors qu'il est en lecture seule.`,
      response: (name) => `Cette commande change un refus en simple demande d'accord (« ${name} »).`,
      pattern: (name) => `Cette commande remplace le motif, la cible ou le garde-fou d'un interdit de ce harnais (« ${name} ») : il pourrait ne plus rien attraper.`,
      hosts: (name) => `Cette commande retire des adresses ou des commandes que le garde-fou surveille pour l'outil « ${name} », ouvert en lecture seule.`,
      hidden: (name) => `Cette commande appelle le script du manifest avec une partie cachée (une variable, ou la sortie d'un autre programme) : elle pourrait abaisser une protection (« ${name} »).`,
      unread: () => "Cette commande appelle le script du manifest, et elle est trop longue ou trop imbriquée pour que le garde-fou sache si elle abaisse une protection.",
      init: (name) => `Cette commande réécrit de zéro le manifest de ce harnais (« ${name} ») : ses outils et ses interdits seraient perdus.`,
      ask: "C'est une protection qui s'abaisse : confirmez seulement si vous l'avez décidé ; sinon refusez et dites-le à Claude.",
    },
    unreadable:
      "Le manifest de ce harnais ne se lit plus : ses garde-fous ne peuvent pas juger cette action. Confirmez seulement si vous l'avez décidé ; sinon refusez, et faites réparer MANIFEST.md (son auteur le rétablit avec le Harness Creator, ou depuis son histoire git).",
  },
  en: {
    ceiling: (tool, why) =>
      `Blocked by the ceiling guard: the tool "${tool}" is open read-only in this harness, and this action writes (${why}). ` +
      "Writing on this tool is decided on purpose: its author connects it again for writing with the Harness Creator (add-connection skill). Until then, only read.",
    forbiddenDeny: (text) => `Blocked: this is forbidden in this harness ("${text}"). If the rule no longer fits, the author of the harness changes it with the Harness Creator.`,
    forbiddenAsk: (text) => `This harness asks for your written approval before this action ("${text}"). Confirm only if you decided it; otherwise refuse and tell Claude.`,
    forbiddenHidden: (text) =>
      `This command hides part of what it runs (a variable, or the output of another program), and it could be what this harness guards ("${text}"). Confirm only if you know what it does and decided it; otherwise refuse and tell Claude.`,
    forbiddenUnread: (text) =>
      `The guard could not read this command to the end (too long or too nested, or a network folder it does not read), and this harness guards actions it might hold ("${text}"). Confirm only if you know what it does and decided it; otherwise refuse and tell Claude.`,
    ceilingUnread: (tool) =>
      `The guard could not read this command to the end (too long or too nested, or a network folder it does not read) to know whether it writes on the tool "${tool}", open read-only in this harness. Confirm only if you know it only reads; otherwise refuse and tell Claude.`,
    secretUnread: (kind) =>
      `This command holds what looks like a secret (${kind}), and the guard could not read it to the end (too long or too nested, or a network folder it does not read) to know where it writes it. Confirm only if it writes it in no file; otherwise refuse: a secret goes in the vault.`,
    manifestUnread:
      "The guard could not read this command to the end (too long or too nested, or a network folder it does not read) to know whether it writes MANIFEST.md. Confirm only if you know it does not touch it; otherwise refuse: the manifest is changed by its script (node scripts/manifest.mjs).",
    secret: (kind) =>
      `Blocked: this text holds what looks like a secret (${kind}). No password, key or token is written in a file: it goes in the vault, and the harness refers to it by the name of its item.`,
    manifest:
      "Blocked: MANIFEST.md is never edited directly. A script keeps it: node scripts/manifest.mjs (set, add-tool, add-forbidden, remove-tool, remove-forbidden), or the skill that keeps the manifest. The script checks the change and rewrites the file in its canonical form.",
    skillChanged:
      "A skill of the harness just changed. If it now touches a tool that is not in the manifest yet, connect it (add-connection skill, or the manifest script, add-tool command), then run the harness check.",
    whileBuilding: "(A guard of the harness, applied by the Harness Creator while it is being built.)",
    lowering: {
      forbidden: (name) => `This command removes a forbidden rule of this harness ("${name}").`,
      tool: (name) => `This command removes the tool "${name}", open read-only: nothing would guard it any more.`,
      right: (name) => `This command opens the tool "${name}" for writing, while it is read-only.`,
      response: (name) => `This command turns a refusal into a mere request for approval ("${name}").`,
      pattern: (name) => `This command replaces the pattern, the target or the guard of a forbidden rule of this harness ("${name}"): it might catch nothing any more.`,
      hosts: (name) => `This command takes away addresses or commands the guard watches for the tool "${name}", open read-only.`,
      hidden: (name) => `This command calls the manifest script with a hidden part (a variable, or the output of another program): it could lower a protection ("${name}").`,
      unread: () => "This command calls the manifest script, and it is too long or too nested for the guard to know whether it lowers a protection.",
      init: (name) => `This command starts the manifest of this harness again from nothing ("${name}"): its tools and its forbidden rules would be lost.`,
      ask: "A protection is being lowered: confirm only if you decided it; otherwise refuse and tell Claude.",
    },
    unreadable:
      "The manifest of this harness can no longer be read: its guards cannot judge this action. Confirm only if you decided it; otherwise refuse, and have MANIFEST.md repaired (its author restores it with the Harness Creator, or from its git history).",
  },
};
export const messages = (lang) => MSG[lang] ?? MSG.fr;
/** What is said when a manifest cannot be read: its language is not known, so both. */
export const UNREADABLE = `${MSG.fr.unreadable} / ${MSG.en.unreadable}`;
/** A folder of the command on another computer: the guard does not read it, and cannot tell whether a harness is there. */
export const UNSEEN =
  "Cette action vise un dossier sur un autre ordinateur (un partage réseau), que le garde-fou ne lit pas : il ne peut pas savoir si un harnais s'y trouve. Confirmez seulement si vous savez ce qu'elle fait et l'avez décidé ; sinon refusez et dites-le à Claude. / " +
  "This action points at a folder on another computer (a network share), which the guard does not read: it cannot tell whether a harness is there. Confirm only if you know what it does and decided it; otherwise refuse and tell Claude.";

// ── A decision that never opens a guard ──────────────────────────────
// A decision runs within a budget of work (shell.mjs). When the reading gives up (time,
// depth, pieces, braces, file patterns) or breaks on an input nobody foresaw, the verdict is
// never "nothing to say": the guard that has something to guard there asks the person, and
// says the command was too long or too nested to be read. The one that has nothing to guard
// stays silent, as before.

/** Runs a decision within its budget; when the reading gives up or breaks, `onUnread(why)` gives the answer. */
function decide(body, onUnread) {
  const outer = takeDeferred();
  try {
    const r = within(body);
    const why = takeDeferred();
    return !r && why ? onUnread(why) : r;
  } catch (e) {
    takeDeferred();
    return onUnread(e instanceof Unread ? e.why : "erreur");
  } finally {
    if (outer) defer(outer);
  }
}

/** A regular expression of a manifest, and its first test, protected: null when it cannot be built. */
function patternOf(source) {
  try {
    const re = new RegExp(source, "i");
    re.test("");
    return re;
  } catch {
    return null;
  }
}

/** A test of an expression that cannot throw past the guard: an expression too big for a text gives up the reading. */
function hits(re, text) {
  try {
    return re.test(text);
  } catch {
    throw new Unread("expression");
  }
}

// ── The ceiling guard ────────────────────────────────────────────────
// A second line: the real barrier is a read-only access. It reads the command as typed,
// without its quotes, and as the shell reads it (shell.mjs), against a list of the ways a
// command writes; what the list does not know passes.

const SQL_OBJECT = "(?:TABLE|SCHEMA|DATABASE|INDEX|VIEW|COLUMN|FUNCTION|PROCEDURE|TRIGGER|SEQUENCE|TYPE|EXTENSION|ROLE|USER|POLICY|RULE|DOMAIN|MATERIALIZED\\s+VIEW)";
const SQL_WRITE = new RegExp(
  "\\b(?:INSERT\\s+INTO|UPDATE\\s+[\\w.\"`\\[\\]]+\\s+SET|DELETE\\s+FROM|" +
    `DROP\\s+${SQL_OBJECT}|ALTER\\s+${SQL_OBJECT}|` +
    "TRUNCATE(?:\\s+TABLE)?\\s+[\\w.\"`]|MERGE\\s+INTO|" +
    `CREATE\\s+(?:OR\\s+REPLACE\\s+)?(?:(?:UNIQUE|TEMP|TEMPORARY|UNLOGGED)\\s+)*${SQL_OBJECT}|` +
    "GRANT\\s+\\w|REVOKE\\s+\\w|COPY\\s+[\\w.\"`]+(?:\\s*\\([^)]*\\))?\\s+FROM|" +
    "SELECT\\b[^;]*?\\bINTO\\s+(?!OUTFILE\\b|DUMPFILE\\b)[\\w.\"`]+[^;]*?\\bFROM|REFRESH\\s+MATERIALIZED\\s+VIEW|" +
    "CALL\\s+[\\w.\"`]+\\s*\\(|DO\\s+(?:\\$\\w*\\$|')|EXECUTE\\s+[\\w.\"`]+)",
  "i",
);
/** A text without its SQL comments: a block comment in the middle of a keyword (DELETE, comment, FROM) is a space. */
const withoutSqlComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/--[^\n]*\n/g, " ");

// The short options of curl that take no value, which may be grouped before -X or -d (-sX POST).
const CURL_FLAGS = "[sSfLkivNqjZ]{0,5}";
const HTTP_WRITE = [
  [new RegExp(`(?:^|\\s)(?:-${CURL_FLAGS}X|--request)[\\s=]*["']?(POST|PUT|PATCH|DELETE)\\b`, "i"), (m) => `requête ${m[1].toUpperCase()}`],
  [
    new RegExp(`(?:^|\\s)(?:-d\\S|-${CURL_FLAGS}[dFT](?=[\\s=@"'{[]|$)|--data(?:-[a-z]+)?(?=[\\s=]|$)|--json(?=[\\s=]|$)|--form(?:-string)?(?=[\\s=]|$)|--upload-file(?=[\\s=]|$))`),
    () => "envoi de données",
  ],
  [/--post-(?:data|file)\b|--method[\s=]+["']?(?:POST|PUT|PATCH|DELETE)\b/i, () => "envoi de données"],
  [/(?:^|\s)-(?:Me|Met|Meth|Metho|Method|CustomMethod)(?:\s+|:)["']?(Post|Put|Patch|Delete)\b/i, (m) => `requête ${m[1].toUpperCase()}`],
  [/\bhttps?\s+(POST|PUT|PATCH|DELETE)\b/, (m) => `requête ${m[1]}`],
  [/method["'`]?\s*[:=]\s*["'`](POST|PUT|PATCH|DELETE)["'`]/i, (m) => `requête ${m[1].toUpperCase()}`],
  [/\b(?:requests|axios|httpx|session)\.(post|put|patch|delete)\s*\(/i, (m) => `requête ${m[1].toUpperCase()}`],
];
const CLI_WRITE = /^(?:create|update|delete|remove|rm|insert|upsert|write|put|post|patch|upload|import|set|drop|truncate|send|publish|push|edit|modify|add|apply|deploy)$/i;
const MCP_WRITE = /(?:^|[_-])(?:create|update|delete|remove|insert|upsert|write|put|post|patch|upload|import|set|drop|truncate|send|publish|edit|modify|add|apply|execute_write|mutate|mutation)(?:$|[_-])/i;

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A guarded host as a regular expression: a leading *. stands for any number of labels, none included (*.x covers x); any other * for any letters. */
const hostRe = (h) => new RegExp(escapeRe(h).replace(/^\\\*\\\./, "(?:[a-z0-9-]+\\.)*").replace(/\\\*/g, "[a-z0-9.-]*"), "i");

/** Why a text writes (SQL or HTTP), or null. */
export function writeReason(text) {
  const s = SQL_WRITE.exec(text) ?? SQL_WRITE.exec(withoutSqlComments(text));
  if (s) return `écriture SQL « ${s[0].split(/\s+/).slice(0, 2).join(" ").toUpperCase()} »`;
  for (const [re, label] of HTTP_WRITE) {
    const m = re.exec(text);
    if (m) return label(m);
  }
  return null;
}

/**
 * The texts a command is judged on: as typed, without its quotes, and each of its pieces as the
 * shell reads it. `masked` (the forbidden rows): the same, the messages of a closed list taken out
 * (shell.mjs, messageWords: git commit -m, gh pr --body, the pattern of grep, echo whose output
 * goes nowhere). The line as typed stays a floor: what the old guard caught on it, it still catches.
 */
function commandTexts(event, { masked = false } = {}) {
  const command = commandOf(event);
  if (command === null) return null;
  const reading = readingOf(event);
  if (masked) {
    const floor = rawWithoutMessages(command, reading);
    return [...new Set([floor, unquoted(floor), lineText(reading), ...reading.pieces.flatMap(maskedTexts)])].filter((t) => t.trim());
  }
  return [...new Set([command, unquoted(command), ...reading.pieces.flatMap(pieceTexts)])];
}

/**
 * The ceiling verdict for one tool call: null to let it through, or { tool, why } when it
 * writes on a tool the manifest opens read-only, or { tool, unread } when it could not be read
 * to the end and the manifest opens a tool read-only (the guard then asks).
 */
export function ceilingVerdict(manifest, event) {
  if (!manifest) return null;
  const readOnly = manifest.tools.filter((t) => t.right === "lecture");
  if (!readOnly.length) return null;
  return decide(
    () => {
      const found = ceilingBody(readOnly, event);
      if (found) return found;
      const why = unreadOf(readingOf(event));
      return why ? { tool: readOnly[0].id, why, unread: why } : null;
    },
    (why) => ({ tool: readOnly[0].id, why, unread: why }),
  );
}

function ceilingBody(readOnly, event) {
  const name = String(event.tool_name ?? "");
  const texts = commandTexts(event);
  if (texts !== null) {
    const either = (re) => texts.some((t) => hits(re, t));
    for (const t of readOnly) {
      const byHost = t.hosts.some((h) => either(hostRe(h)));
      const byCommand = t.commands.filter((c) => !c.startsWith("mcp__")).find((c) => either(new RegExp(`(?:^|[\\s;&|("'/\\\\])${escapeRe(c)}(?:$|[\\s;&|)"'.])`, "i")));
      if (!byHost && !byCommand) continue;
      for (const text of texts) {
        spend();
        const why = writeReason(text);
        if (why) return { tool: t.id, why };
      }
      if (byCommand) {
        // Every reading, the line as typed included: the texts are deduplicated, so none of them may be skipped by its place.
        for (const text of texts) {
          const after = new RegExp(`${escapeRe(byCommand)}(?:\\.(?:exe|cmd|bat|ps1|com))?((?:\\s+[^\\s|;&]+){0,3})`, "i").exec(text);
          const tokens = (after?.[1] ?? "").trim().split(/\s+/).filter(Boolean);
          const verb = tokens.find((x) => CLI_WRITE.test(x.replace(/^["']|["']$/g, "")));
          if (verb) return { tool: t.id, why: `sous-commande « ${verb} »` };
        }
      }
    }
    return null;
  }
  if (name.startsWith("mcp__")) {
    const short = name.split("__").pop();
    const input = stringsOf(event.tool_input ?? {}).join("\n");
    for (const t of readOnly) {
      const byPrefix = t.commands.some((c) => name.toLowerCase().startsWith(c.toLowerCase()));
      const byHost = t.hosts.some((h) => hostRe(h).test(input));
      if (!byPrefix && !byHost) continue;
      if (byPrefix && (MCP_WRITE.test(short) || MCP_WRITE.test(short.replace(/([a-z0-9])([A-Z])/g, "$1_$2")))) return { tool: t.id, why: `outil « ${short} »` };
      const why = writeReason(input);
      if (why) return { tool: t.id, why };
    }
  }
  return null;
}

// ── The forbidden guard ──────────────────────────────────────────────
// A pattern is tested on every reading of every piece of a command (shell.mjs): as written,
// and as the shell reads it (quotes and escapes off, variables of the line put back,
// launchers set aside, the code handed to sh -c, eval or Invoke-Expression read too), so that
// a row written for the ordinary form of a command catches its other spellings. A row on a
// path is tested on every path the call names, resolved: the file a tool writes or reads,
// each word of a command read from the folder it runs in, a file pattern expanded as the
// shell expands it or that can name the file. A search, a copy or an archive of a folder asks
// only when the folder really holds the file the row names (the disk is looked at within a
// tight budget; past it, the search passes, a limit written in PLAN.md).
//
// What the line does not show (the output of another program, a variable it never sets): when
// the program is written in clear and only its verb is hidden, and the piece fits a row with a
// word of that row in its place (`git $V origin main`, `xargs git` fed by a program), the
// person is asked, never refused. A hidden word elsewhere stays what it is.

// That guess is made only where the program could be the harness's own. A script written in
// clear, run by an interpreter (node, python...), that is neither in the harness's folder nor
// named like one of its files, cannot do what the harness guards: `node voice-lint.mjs $f` is
// never `node studio.mjs drop-planche`, so its hidden word is not guessed (27 December 2026,
// a guard of HyperBD asked before a loop over Markdown files in another project).

// The budget of the look at the names of the harness's files.
const OWN_ENTRIES = 5000;
const OWN_DEPTH = 6;
const ownNames = new Map();

/** The names of the files of a harness's folder, in small letters, or null past the budget. */
function ownFileNames(root) {
  if (ownNames.has(root)) return ownNames.get(root);
  const names = new Set();
  let seen = 0;
  let level = [root];
  let over = false;
  for (let depth = 0; depth < OWN_DEPTH && level.length && !over; depth += 1) {
    const next = [];
    for (const d of level) {
      let entries = [];
      try {
        entries = disk.readdir(d, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const e of entries) {
        seen += 1;
        if (seen > OWN_ENTRIES) {
          over = true;
          break;
        }
        if (e.isDirectory()) {
          if (!SKIP_IN_SEARCH.has(e.name)) next.push(`${d}/${e.name}`);
        } else names.add(e.name.toLowerCase());
      }
      if (over) break;
    }
    level = next;
  }
  const out = over ? null : names;
  ownNames.set(root, out);
  return out;
}

/**
 * Whether the hidden verb of a piece may stand for a word of a row of the harness whose folder
 * is `root`: true, unless the piece runs, through an interpreter, a script written in clear that
 * is outside that folder and named like none of its files. No root (a hook of an older harness),
 * another program (`git $V`), a hidden script: true, the guess stays.
 */
export function mayRunOwn(piece, root) {
  if (!root) return true;
  const run = piece.run;
  if (piece.prog <= 0 || !run[0] || run[0].hidden || !INTERPRETERS.test(programName(run[0].text))) return true;
  const script = run[piece.prog];
  if (!script || script.hidden || !script.text) return true;
  const norm = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
  const base = norm(resolvePath(root, root)).replace(/\/+$/, "");
  const path = norm(resolvePath(script.text, piece.at));
  if (path === base || path.startsWith(`${base}/`)) return true;
  const names = ownFileNames(resolvePath(root, root).replace(/\/+$/, ""));
  return names === null || names.has(path.split("/").pop().toLowerCase());
}

/** The words a pattern names (git, push, --prod, drop-planche): what a hidden verb is tried as. */
export function patternWords(pattern) {
  const words =
    String(pattern)
      .replace(/\\[bBsSdDwWnrtfv]/g, " ")
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/\\(.)/g, "$1")
      .match(/-{0,2}[A-Za-z][\w.-]*\w/g) ?? [];
  return [...new Set(words)].slice(0, 40);
}

/** A row on a path written as a plain path (`\.hyperbd[\\/]+acces\.json`): that path, or null. */
function patternPath(pattern) {
  const p = String(pattern)
    .replace(/^\^/, "")
    .replace(/\\b/g, "")
    .replace(/\[(?:\\\\\/|\/\\\\)\]\+?/g, "/")
    .replace(/\\\//g, "/")
    .replace(/\\([.\-_ ])/g, "$1");
  return /[\\[\](){}*+?|^$]/.test(p) ? null : p.replace(/^\/+/, "");
}

/**
 * True when a file pattern can name the file of a row on a path, whether that file is there
 * now or not: its last segments fit the row's path (`~/.hyperbd/acc*.json` can be
 * `.hyperbd/acces.json`; `*` names no dot file, as in the shell). Its last segment must carry a
 * letter of its own: `ls *` names nothing.
 */
function globCouldBe(globPath, path) {
  const g = globPath.split("/");
  const p = path.split("/").filter(Boolean);
  if (!p.length || p.length > g.length || !/[^*?]/.test(g[g.length - 1]) || (p.length < 2 && !p[0].includes("."))) return false;
  if (g.slice(g.length - p.length).some((seg) => seg.includes("**"))) return false;
  return p.every((seg, i) => couldName(g[g.length - p.length + i], seg));
}

/** The file patterns a call names that do not go down a tree: words of a command the shell would expand, the pattern of Glob without **, the glob of Grep without **. */
function globsOf(event, reading) {
  const out = [];
  for (const piece of reading?.pieces ?? []) for (const w of piece.words) if (w.glob) out.push(resolvePath(w.text, piece.at));
  const i = event.tool_input ?? {};
  const cwd = event.cwd ?? process.cwd();
  const base = typeof i.path === "string" && i.path ? i.path : cwd;
  if (event.tool_name === "Glob" && typeof i.pattern === "string" && !i.pattern.includes("**")) out.push(resolvePath(join(base, i.pattern), cwd));
  return out;
}

// The budget of a look into a folder a search goes through: levels, entries, milliseconds.
const HOLD_DEPTH = 5;
const HOLD_ENTRIES = 4000;
const HOLD_MS = 40;
const SKIP_IN_SEARCH = new Set(["node_modules", ".git"]);

/**
 * A file of a folder a search, a copy or an archive goes through, that a row on a path names:
 * its path, or null. The disk is looked at within a tight budget (levels, entries, time); past
 * it, nothing is found. `name`: a file pattern its name must fit (the glob of Grep, of Glob).
 */
function folderHolds(dir, re, path, name = null) {
  const started = Date.now();
  let seen = 0;
  const fits = (p) => (!name || couldName(name, p.split("/").pop())) && hits(re, p);
  // First where the row's own path would stand: in the folder, or the folder being one of its parents' tail.
  if (path) {
    const segs = path.split("/").filter(Boolean);
    const base = dir.replace(/\/+$/, "").split("/");
    for (let k = 0; k < segs.length; k += 1) {
      if (k && base.slice(base.length - k).join("/").toLowerCase() !== segs.slice(0, k).join("/").toLowerCase()) continue;
      const p = [...base, ...segs.slice(k)].join("/");
      if (disk.exists(p) && fits(p)) return p;
    }
  }
  let level = [dir.replace(/\/+$/, "")];
  for (let depth = 0; depth < HOLD_DEPTH && level.length; depth += 1) {
    const next = [];
    for (const d of level) {
      let entries = [];
      try {
        entries = disk.readdir(d, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const e of entries) {
        seen += 1;
        if (seen > HOLD_ENTRIES || Date.now() - started > HOLD_MS) return null;
        const p = `${d}/${e.name}`;
        if (e.isDirectory()) {
          if (!SKIP_IN_SEARCH.has(e.name)) next.push(p);
          if (path && disk.exists(`${p}/${path}`) && fits(`${p}/${path}`)) return `${p}/${path}`;
        } else if (fits(p)) return p;
      }
    }
    level = next;
  }
  return null;
}

const isFolder = (p) => {
  try {
    return disk.stat(p).isDirectory();
  } catch {
    return false;
  }
};

// The commands that read a whole tree: searches (recursive), copies and archives of a folder.
const SEARCHES = /^(grep|egrep|fgrep|rgrep|rg|ag|ack|findstr|select-string|sls)$/;
const TREE_COPIES = /^(cp|copy|xcopy|robocopy|scp|rsync|tar|zip|7z|7za|copy-item|cpi|compress-archive)$/;
const SEARCH_VALUE_OPTIONS = /^(-e|-f|-m|-A|-B|-C|-g|--glob|-t|--type|-T|--type-not|--max-count|--regexp|--file|--include|--exclude|-d|--directories|-D|--devices)$/;

/**
 * The folders a call goes through whole, and the file pattern their files must fit:
 * [{ dir, name }]. Grep (its folder, or the folder of the session), Glob with **, a recursive
 * grep or rg (their folders, or the folder they run in), a copy or an archive of a folder.
 */
function searchedFolders(event, reading) {
  const cwd = event.cwd ?? process.cwd();
  const i = event.tool_input ?? {};
  const out = [];
  if (event.tool_name === "Grep") {
    const p = resolvePath(typeof i.path === "string" && i.path ? i.path : cwd, cwd);
    if (isFolder(p)) out.push({ dir: p, name: typeof i.glob === "string" ? i.glob.split("/").pop() : null });
  }
  if (event.tool_name === "Glob" && typeof i.pattern === "string" && i.pattern.includes("**")) {
    const fixed = i.pattern.split("/");
    const at = fixed.findIndex((s) => /[*?[{]/.test(s));
    const base = resolvePath(join(typeof i.path === "string" && i.path ? i.path : cwd, ...fixed.slice(0, Math.max(at, 0))), cwd);
    if (isFolder(base)) out.push({ dir: base, name: fixed[fixed.length - 1] });
  }
  for (const piece of reading?.pieces ?? []) {
    const run = piece.run;
    const prog = programName(run[0]?.text);
    const args = run.slice(1);
    if (SEARCHES.test(prog)) {
      const recursive = /^(rg|ag|ack|rgrep)$/.test(prog) || args.some((w) => /^(-[a-zA-Z]*[rR][a-zA-Z]*|--recursive|--dereference-recursive|\/s)$/i.test(w.text));
      if (!recursive) continue;
      let patternGiven = args.some((w) => /^(-e|-f|--regexp|--file)$/.test(w.text) || /^(-e|--regexp=|--file=)/.test(w.text));
      const paths = [];
      for (let j = 0; j < args.length; j += 1) {
        const t = args[j].text;
        if (t.startsWith("-")) {
          if (SEARCH_VALUE_OPTIONS.test(t)) j += 1;
          continue;
        }
        if (!patternGiven) {
          patternGiven = true;
          continue;
        }
        paths.push(resolvePath(t, piece.at));
      }
      for (const p of paths.length ? paths : [piece.at]) if (isFolder(p)) out.push({ dir: p, name: null });
    } else if (TREE_COPIES.test(prog)) {
      for (const w of args) {
        if (w.text.startsWith("-") || w.hidden) continue;
        const p = resolvePath(w.text, piece.at);
        if (isFolder(p)) out.push({ dir: p, name: null });
      }
    }
  }
  return out;
}

/**
 * The forbidden verdict: null, or { response: "bloquer" | "demander", text, hidden, unread }.
 * Only the rows whose hook is guard-forbidden are applied here. `unread`: the call could not be
 * read to the end, and the manifest has rows to apply: the guard asks. `root`: the folder of the
 * harness whose manifest it is, which keeps a hidden verb from being guessed where the program
 * cannot be the harness's own (mayRunOwn).
 */
export function forbiddenVerdict(manifest, event, { root = null } = {}) {
  if (!manifest) return null;
  const rows = manifest.forbidden.filter((x) => x.hook === "guard-forbidden" && x.pattern);
  if (!rows.length) return null;
  const pathRows = rows.filter((x) => x.target === "chemin");
  const command = commandOf(event);
  const onPaths = command !== null || isWriter(event) || isReader(event) || String(event.tool_name ?? "").startsWith("mcp__");
  // A call that names no command and whose tool reads or writes no path has nothing a row could name.
  if (command === null && (!onPaths || !pathRows.length)) return null;
  const unread = (why, row = command !== null ? rows[0] : pathRows[0]) => (row ? { response: "demander", text: row.text, hidden: false, unread: why } : null);
  return decide(() => forbiddenBody(rows, event, root), (why) => unread(why));
}

function forbiddenBody(rows, event, root = null) {
  const command = commandOf(event);
  const reading = readingOf(event);
  const onPaths = command !== null || isWriter(event) || isReader(event) || String(event.tool_name ?? "").startsWith("mcp__");
  let texts = null;
  let paths = null;
  let folders = null;
  let globs = null;
  let gaveUp = unreadOf(reading);
  let ask = null;
  for (const x of rows) {
    const re = patternOf(x.pattern);
    if (!re) continue;
    let hit = false;
    if (command !== null) {
      texts ??= commandTexts(event, { masked: true });
      hit = texts.some((t) => hits(re, t));
    }
    if (!hit && x.target === "chemin" && onPaths) {
      try {
        paths ??= pathsOf(event);
        hit = paths.some((p) => hits(re, p));
        if (!hit && String(event.tool_name ?? "").startsWith("mcp__")) hit = stringsOf(event.tool_input ?? {}).some((v) => hits(re, v.split("\\").join("/")));
        const path = hit ? null : patternPath(x.pattern);
        if (!hit) {
          folders ??= searchedFolders(event, reading);
          hit = folders.some((f) => folderHolds(f.dir, re, path, f.name) !== null);
        }
        if (!hit && path) {
          globs ??= globsOf(event, reading);
          hit = globs.some((g) => globCouldBe(g, path));
        }
      } catch (e) {
        if (!(e instanceof Unread)) throw e;
        gaveUp ??= e.why;
      }
    }
    let hidden = false;
    if (!hit && reading && x.target !== "chemin") {
      const words = patternWords(x.pattern);
      hidden = hit = words.length > 0 && reading.pieces.some((p) => mayRunOwn(p, root) && filledTexts(p, words).some((t) => hits(re, t)));
    }
    if (!hit) continue;
    if (x.response === "bloquer" && !hidden) return { response: "bloquer", text: x.text, hidden: false };
    ask ??= { response: "demander", text: x.text, hidden };
  }
  if (ask) return ask;
  if (gaveUp) {
    const row = command !== null ? rows[0] : rows.find((x) => x.target === "chemin");
    return row ? { response: "demander", text: row.text, hidden: false, unread: gaveUp } : null;
  }
  return null;
}

// ── The secrets guard ────────────────────────────────────────────────
// A second line too: a command that writes a file and carries a secret. It writes when it
// redirects (>, >>, >|), or names a known writer: tee, dd of=, cp, install, Set-Content (sc),
// Add-Content (ac), Out-File, New-Item -Value (ni), writeFileSync, .write(.

const SHELL_WRITE =
  /(?:>|\btee\b|Set-Content|Add-Content|Out-File|(?:write|append)FileSync|\.write\(|\bdd\b[^;&|\n]*\bof=|(?:^|[\s;&|(])(?:sc|ac|cp|install)\s|New-Item\b[^;&|\n]*\s-Va|(?:^|[\s;&|(])ni\s[^;&|\n]*\s-Va)/i;

/**
 * The secrets verdict: null, or { kind, unread }. `scope` is "everywhere" (a born harness: any
 * file, except a .env file outside a harness) or "harness" (the Harness Creator: only a file
 * inside a harness folder, whether the session is opened there or the command names a file
 * there). `unread`: where the command writes could not be read to the end (the guard asks).
 */
export function secretsVerdict(event, { scope = "everywhere" } = {}) {
  if (isWriter(event)) {
    const file = fileOf(event);
    const inHarness = harnessRootOf(file) !== null;
    if (scope === "harness" && !inHarness) return null;
    if (scope === "everywhere" && !inHarness && file && basename(file).startsWith(".env")) return null;
    const found = findSecrets(writtenTextOf(event));
    return found.length ? { kind: found[0].kind } : null;
  }
  const command = commandOf(event);
  if (command === null || !SHELL_WRITE.test(command)) return null;
  const found = findSecrets(command);
  if (!found.length) return null;
  const kind = found[0].kind;
  if (scope !== "harness" || harnessRootOf(event.cwd ?? process.cwd()) !== null) return { kind };
  return decide(
    () => {
      if (pathsOf(event).some((p) => harnessRootOf(p) !== null)) return { kind };
      const why = unreadOf(readingOf(event));
      return why ? { kind, unread: why } : null;
    },
    (why) => ({ kind, unread: why }),
  );
}

// ── The manifest guard ───────────────────────────────────────────────
// A piece of a command that names the manifest of a harness is refused when it writes it: a
// redirection into it, a program that writes, moves, copies or deletes files (rm, mv, cp,
// install, rsync, tee, dd, truncate, sed -i, git checkout and the other git commands that
// change the working tree, Set-Content and its kin), a copy of another file named MANIFEST.md
// over it, code handed to node, python or PowerShell that writes it (writeFile, open(..., "w"),
// WriteAllText...), an option that makes any program write (--write, --fix, -i, -o), an item
// piped into Remove-Item or Set-Content. A known reading (cat, head, grep, sed -n, git diff, git
// add, git commit, Get-Content...) passes, a call of the script that keeps it passes, and so
// does a program that only reads it or quotes its name (an editor, a checker, a message, a
// string, the text of a heredoc). A name is the manifest's when it opens a manifest on the disk
// (under any case, a short 8.3 name or a final dot, where the system does not tell them apart),
// or when it is written MANIFEST.md and no other file stands there; a file pattern (MAN*.md),
// braces (MANIFEST.{md,bak}) or a variable of the line name what they give.

const NAMES_MANIFEST = /[^\s"'`;&|<>()=,]*manifest\.md(?![\w.-]*[\w-])/gi;
const READING = new Set(
  "cat type gc get-content head tail less more wc grep egrep fgrep rg findstr select-string sls diff cmp ls dir gci get-childitem gi get-item test-path stat file sha256sum sha1sum md5sum get-filehash echo printf write-output write-host cut nl od strings realpath readlink basename dirname tree resolve-path rvpa split-path measure-object select-object format-list format-table out-string".split(" "),
);
const GIT_READS = new Set("diff log show status add commit blame ls-files ls-tree grep cat-file rev-parse shortlog describe check-ignore check-attr whatchanged".split(" "));
// A git setting that runs a program (a pager, an editor, an external diff, an alias, a hook...) makes any git command a writer.
const GIT_SAFE_SETTING = /^(core\.quotepath|color\.[\w.]+|i18n\.[\w.]+|log\.[\w.]+|core\.autocrlf|core\.safecrlf|diff\.(?:renames|algorithm|context|noprefix|mnemonicprefix))=/i;
// The programs that write, move, copy or delete what they name.
const WRITING =
  /^(rm|del|erase|rmdir|rd|mv|move|ren|rename|cp|copy|xcopy|robocopy|install|rsync|scp|ln|mklink|dd|truncate|tee|shred|unlink|patch|apply_patch|dos2unix|unix2dos|sponge|ex|ed|sd|set-content|sc|add-content|ac|clear-content|clc|out-file|remove-item|ri|move-item|mi|copy-item|cpi|rename-item|rni|new-item|ni|set-item|si|tee-object|expand-archive)$/;
const COPIERS = /^(cp|copy|xcopy|robocopy|install|rsync|scp|mv|move|ln|copy-item|cpi|move-item|mi)$/;
// PowerShell: what lists items, and what changes the items piped into it.
const ITEMS = /^(get-item|gi|get-childitem|gci|ls|dir|resolve-path|rvpa)$/;
const ITEM_WRITERS = /^(remove-item|ri|rm|del|erase|rd|rmdir|clear-content|clc|set-content|sc|add-content|ac|move-item|mi|move|rename-item|rni|ren|set-itemproperty|sp)$/;
// An option that makes a program write what it is handed.
const WRITE_FLAGS = /^(--write|-w|--fix|-i|--in-place|--inplace|--overwrite|-o|--output|--out|--save|-[a-zA-Z]*i)(=|$)/;
// Code handed to node, python, perl, ruby, PowerShell or .NET writes the manifest when it calls a
// writer, or runs a command, with its name among the arguments. A name that says what it does is
// enough (writeFileSync, WriteAllText, rmtree); a common one counts only with its module
// (fs.rename, os.replace, shutil.move, File.Delete): `text.replace("MANIFEST.md", ...)` is no write.
const CODE_CALLS = new RegExp(
  "(?:\\b(?:writeFile|writeFileSync|appendFile|appendFileSync|copyFile|copyFileSync|cpSync|renameSync|rmSync|unlinkSync|truncateSync|createWriteStream|WriteAllText|WriteAllLines|WriteAllBytes|AppendAllText|AppendAllLines|rmtree|copyfile|copy2|copytree|file_put_contents|execSync|execFileSync|spawnSync|check_call|check_output|Popen)" +
    "|(?:\\.|::)\\s*(?:remove|unlink|removeSync|Delete)|\\bBun\\.write" +
    "|\\b(?:fs|fsp|promises|File|Directory|shutil|os|subprocess|child_process|Path|pathlib)\\s*\\.\\s*(?:writeFile|appendFile|copyFile|cp|rename|rm|unlink|truncate|copy|move|remove|replace|unlink|exec|execFile|spawn|system|popen|run|call|Copy|Move|Delete|Replace|WriteAllText))" +
    "\\s*\\(((?:[^()]|\\([^()]*\\)){0,400})",
  "g",
);
const CODE_OPEN = /\b(?:f?open)\s*\(\s*[^,()]*manifest\.md[^,()]*,\s*['"][^'"]*[wax+]|\bPath\s*\([^)]*manifest\.md[^)]*\)\s*\.\s*(?:write_text|write_bytes|unlink|rename|replace|touch|open\s*\([^)]*['"][wax+])|(?<![=\-])>>?\s*["']?[^\s"'()]*manifest\.md/i;

/** True when code calls a writer (or runs a command) with the manifest's name among its arguments. */
function codeWrites(code) {
  if (CODE_OPEN.test(code)) return true;
  for (const m of code.matchAll(CODE_CALLS)) {
    spend();
    if (/manifest\.md/i.test(m[1])) return true;
  }
  return false;
}

/** True when a name opens the manifest of a harness, read from the folder `at`. */
function opensManifest(token, at) {
  const p = onDisk(resolvePath(token, at));
  if (!/manifest\.md$/i.test(p)) return false;
  if (isNetworkPath(p)) return basename(p) === "MANIFEST.md";
  if (!disk.exists(p)) return basename(p) === "MANIFEST.md";
  try {
    return isManifestText(disk.read(p, "utf8"));
  } catch {
    return false;
  }
}

/** The names in a text that open a manifest: `MANIFEST.md`, `../x/manifest.md`, `MAN*.md`, a short 8.3 name. */
function namesManifest(text, glob, at) {
  const t = String(text);
  if (t.length > 4000) return false;
  if (glob && /[*?[]/.test(t)) return couldName(t, "MANIFEST.md") && expandGlob(t, at).some((p) => /manifest\.md$/i.test(p) && opensManifest(p, at));
  if (/manifest\.md$/i.test(t) && opensManifest(t, at)) return true;
  if (/~\d/.test(t) && /manifest\.md$/i.test(onDisk(resolvePath(t, at))) && opensManifest(t, at)) return true;
  for (const m of t.matchAll(NAMES_MANIFEST)) if (opensManifest(m[0], at)) return true;
  return false;
}

/** The words of a piece without the options and their values, for the programs that read or copy. */
const plainArgs = (run) => run.slice(1).filter((w) => !w.text.startsWith("-"));

/** A script of sed that only prints, or substitutes into what it prints (no w, no e, no file). */
const SED_READS = /^(?:(?:\d+|\$|\/[^/]*\/)(?:,(?:\d+|\$|\/[^/]*\/))?)?\s*!?\s*[pdqlnNgGhHx=]?$|^s(.)(?:(?!\1).)*\1(?:(?!\1).)*\1[gip0-9I]*$/;

/** True when a piece only reads what it names. */
function readsOnly(piece) {
  const run = piece.run;
  if (!run.length || run[0].hidden) return false;
  const name = programName(run[0].text);
  const args = run.slice(1).map((w) => w.text);
  if (name === "git") {
    let j = 1;
    while (j < run.length && run[j].text.startsWith("-")) {
      const t = run[j].text;
      const setting = t === "-c" ? run[j + 1]?.text : t.startsWith("-c") ? t.slice(2) : null;
      if (setting !== null && !GIT_SAFE_SETTING.test(setting ?? "")) return false;
      j += /^(-C|-c|--git-dir|--work-tree|--namespace)$/.test(t) ? 2 : 1;
    }
    return GIT_READS.has(run[j]?.text) && !args.some((a) => /^(--output|--ext-diff|--open-files-in-pager|-O|--exec|--upload-pack|--receive-pack)/.test(a));
  }
  if (name === "sed") {
    if (args.some((a) => /^(-[a-zA-Z]*i|--in-place|-f|--file)/.test(a))) return false;
    const scripts = [];
    for (let j = 0; j < args.length; j += 1) if (/^(-e|--expression)$/.test(args[j])) scripts.push(args[j + 1] ?? "");
    if (!scripts.length) scripts.push(plainArgs(run)[0]?.text ?? "");
    return scripts.every((s) => s.split(/\s*[;\n]\s*/).every((part) => SED_READS.test(part.trim())));
  }
  if (name === "find") return !args.some((a) => /^-(delete|exec|execdir|ok|okdir|fprint0?|fprintf|fls)$/.test(a));
  if (name === "sort") return !args.some((a) => /^(-o|--output)/.test(a));
  if (name === "uniq") return plainArgs(run).length < 2;
  if (name === "xxd") return !args.some((a) => /^-[a-z]*r/.test(a)) && plainArgs(run).length < 2;
  if (name === "tree") return !args.some((a) => /^-o/.test(a));
  if (name === "rg") return !args.some((a) => /^--pre/.test(a));
  return READING.has(name);
}

/** True when a piece IS a call of the script that keeps the manifest: `node <...>/scripts/manifest.mjs ...`. */
function keeperCall(piece) {
  const run = piece.run;
  if (run.length < 2 || programName(run[0].text) !== "node") return false;
  const script = run[1].text;
  const resolved = onDisk(resolvePath(script, piece.at));
  return /(?:^|[\\/])scripts[\\/]manifest\.mjs$/i.test(script) || /\/scripts\/manifest\.mjs$/i.test(resolved);
}

/** True when a copy puts a file named MANIFEST.md over the manifest of a harness: its last word is a harness folder, or the manifest itself. */
function copiesOverManifest(piece) {
  const args = plainArgs(piece.run);
  if (args.length < 2 || !args.slice(0, -1).some((w) => /(^|[\\/])manifest\.md$/i.test(w.text))) return false;
  const dest = onDisk(resolvePath(args[args.length - 1].text, piece.at));
  if (isFolder(dest)) return opensManifest(`${dest}/MANIFEST.md`, piece.at) && disk.exists(`${dest}/MANIFEST.md`);
  return opensManifest(dest, piece.at);
}

/** True when a PowerShell piece has a path of its own (a positional word, -Path or -LiteralPath): else it works on the items piped into it. */
function psHasPath(piece) {
  const args = piece.run.slice(1);
  for (let j = 0; j < args.length; j += 1) {
    const t = args[j].text;
    if (/^-(Path|LiteralPath|PSPath|LP)$/i.test(t)) return true;
    if (t.startsWith("-")) {
      if (!/^-(Force|Recurse|WhatIf|Confirm|NoNewline|PassThru)$/i.test(t)) j += 1;
      continue;
    }
    return true;
  }
  return false;
}

// ── The floor of the manifest guard: the line as typed ───────────────
// Third pass (14 December 2026): whatever the reading by pieces decides, the line as typed is
// read as the guard read it before, and what it refused stays refused. Only the messages of
// shell.mjs (git commit -m, echo whose output goes nowhere...) are taken out first, and only a
// name that is the manifest of a harness counts (docs/manifest.md, MANIFEST.md.bak are not). The
// writers it knows are the old ones, and those that slipped through both: dos2unix, sponge, ex,
// ed, sd, wget -O, tar x, 7z x, unzip, a .remove(), .Delete() or ::Delete(), removeSync, Bun.write, unlink().

const FLOOR_TOUCH =
  /(?:\bapply_patch\b|\btee\b|\bsed\s+-i|\bperl\s+-[a-z]*i|Set-Content|Add-Content|Clear-Content|Out-File|\bcp\b|\bmv\b|\bdd\b|Copy-Item|Move-Item|Rename-Item|\brm\b|\bdel\b|\bunlink\b|Remove-Item|\btruncate\b|\bgit\s+(?:checkout|restore|rm|mv|apply)\b|(?:write|append)FileSync|(?:unlink|rm|rename|copyFile|truncate)Sync|(?:Write|Append)All(?:Text|Lines|Bytes)|\.write\(|\bdos2unix\b|\bunix2dos\b|\bsponge\b|(?:^|[\s;&|(])(?:ex|ed|sd)\s|\bwget\b[^;&|\n]*\s-O|\b(?:tar|bsdtar)\s+-?[a-zA-Z]*x|\b7za?\s+[ex]\b|\bunzip\b|(?:\.|::)(?:remove|unlink|removeSync|Delete)\s*\(|\bBun\.write\b)/i;
const FLOOR_REDIRECT = />>?\|?\s*["']?[^\s;&|"']*manifest\.md/i;
const FLOOR_KEEPER = /^\s*(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*node(?:\.exe)?\s+["']?[^\s"';&|]*scripts[\\/]manifest\.mjs["']?(?:\s|$)/;

/** The line with the plain variables it sets itself put back (`M="node .../manifest.mjs"; $M ...`), as the old guard read it. */
function withLineVariables(command) {
  const text = String(command);
  const vars = new Map();
  const put = (s) => s.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)/g, (all, a, b) => (vars.has(a ?? b) ? vars.get(a ?? b) : all));
  for (const piece of text.split(/&&|[;\n]/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)=(?:"([^"]*)"|'([^']*)'|(\S*))\s*$/.exec(piece);
    if (!m || vars.size >= 20) continue;
    vars.set(m[1], m[3] !== undefined ? m[3] : put(m[2] ?? m[4] ?? ""));
  }
  return vars.size ? put(text) : text;
}

/** True when the line as typed (its messages taken out) writes the manifest of a harness, as the old guard read it. */
function manifestFloor(line, cwd) {
  const text = withLineVariables(line);
  if (!/manifest\.md/i.test(text)) return false;
  return text
    .split(/&&|\|\||[;\n|]/)
    .some((seg) => {
      spend();
      if (![...seg.matchAll(NAMES_MANIFEST)].some((m) => opensManifest(m[0], cwd))) return false;
      return FLOOR_REDIRECT.test(seg) || (!FLOOR_KEEPER.test(seg) && FLOOR_TOUCH.test(seg));
    });
}

/**
 * True when a tool call writes MANIFEST.md of a harness directly; { unread } when the command
 * could not be read to the end and a manifest is in view (the guard asks); false otherwise.
 */
export function manifestWriteVerdict(event) {
  if (isWriter(event)) {
    // fileOf takes off an NTFS stream, \\?\, a short 8.3 name and a final dot (MANIFEST.md::$DATA is MANIFEST.md).
    const file = fileOf(event);
    if (!file || basename(file).toLowerCase() !== "manifest.md") return false;
    let current = null;
    try {
      current = disk.exists(file) ? disk.read(file, "utf8") : null;
    } catch {}
    // Under another case, it is the manifest only where the file system says so (the file
    // read under that name is the manifest) or when what is written is one.
    if (basename(file) !== "MANIFEST.md") return isManifestText(current) || isManifestText(writtenTextOf(event));
    return isManifestText(current) || isManifestText(writtenTextOf(event)) || harnessRootOf(dirname(file)) !== null;
  }
  const command = commandOf(event);
  if (command === null || !/manifest|[*?[{$\\`'"~]|\b(cp|copy|install|rsync|mv|move)\b/i.test(command)) return false;
  // In view: the session opened in a harness, a folder the command names in one, or the name written.
  const inView = () => /manifest/i.test(command) || harnessRootOf(event.cwd ?? process.cwd()) !== null || (readingOf(event)?.folders ?? []).some((d) => harnessRootOf(d) !== null);
  return decide(
    () => {
      const reading = readingOf(event);
      // The floor: the line as typed, its messages taken out, read as the old guard read it.
      if (manifestFloor(rawWithoutMessages(command, reading), event.cwd ?? process.cwd())) return true;
      const named = new Map();
      let gaveUp = unreadOf(reading);
      reading.pieces.forEach((piece, n) => {
        piece.callArgs = reading.pieces[n + 1]?.sep === "(" ? reading.pieces[n + 1].raw : null;
      });
      for (const piece of reading.pieces) {
        try {
          if (manifestPiece(piece, named)) return true;
        } catch (e) {
          if (!(e instanceof Unread)) throw e;
          gaveUp ??= e.why;
        }
      }
      return gaveUp && inView() ? { unread: gaveUp } : false;
    },
    (why) => (inView() ? { unread: why } : false),
  );
}

/** True when one piece writes the manifest. `named`: the pieces already read that name it (for a PowerShell pipe). */
function manifestPiece(piece, named) {
  const at = piece.at;
  for (const r of piece.redirects) {
    if (!r.target || /^\d?<(?!>)/.test(r.op)) continue;
    if (namesManifest(r.target.text, r.target.glob, at) || namesManifest(r.target.written, false, at)) return true;
  }
  let names = false;
  for (const w of [...piece.words, ...piece.run]) {
    if (names) break;
    if (namesManifest(w.text, w.glob, at) || namesManifest(w.written, false, at)) names = true;
  }
  named.set(piece, names);
  const run = piece.run;
  const prog = programName(run[0]?.text);
  // An item listed and piped into a PowerShell command that changes it (Get-Item MANIFEST.md | Remove-Item).
  if (piece.g === "ps" && ITEM_WRITERS.test(prog) && piece.stdinOf && named.get(piece.stdinOf) && ITEMS.test(programName(piece.stdinOf.run[0]?.text)) && !psHasPath(piece)) return true;
  if (!run.length || keeperCall(piece) || readsOnly(piece)) return false;
  if (COPIERS.test(prog) && copiesOverManifest(piece)) return true;
  // Code handed to a program (node -e, python -c, a heredoc, .NET): writes it when it calls a writer on its name.
  // (A call cut by the shell at its parenthesis, `[IO.File]::WriteAllText(...)` read by bash, is read whole.)
  const code = [piece.callArgs === null || piece.callArgs === undefined ? piece.raw : `${piece.raw}(${piece.callArgs})`, ...piece.redirects.map((r) => r.body).filter((b) => typeof b === "string")].join("\n");
  if (/manifest\.md/i.test(code) && codeWrites(code)) {
    for (const m of code.matchAll(NAMES_MANIFEST)) if (opensManifest(m[0], at)) return true;
  }
  if (!names) return false;
  // A program that writes, and a reading program used in a way that writes (git with a setting that runs a program, sed -i, uniq or xxd with an output file, sort -o).
  if (WRITING.test(prog) || /^(git|sed|perl|ruby|awk|uniq|xxd|sort|tree|find|rg)$/.test(prog)) return true;
  return run.slice(1).some((w) => WRITE_FLAGS.test(w.text));
}

// ── What lowers a protection, through the script that keeps the manifest ──
// The script is the right way to change a manifest, and it asks nothing: removing a
// forbidden row, removing a read-only tool, opening it for writing, changing the hosts or
// commands it is guarded by, replacing the pattern, the target or the hook of a forbidden
// row, turning a refusal into a question or starting the manifest again are decisions of
// the person. While a harness is built, such a call asks for their approval first.
// The call is read as the script reads its own arguments (lib/args.mjs): options before or
// after the subcommand, `--name value` or `--name=value`, quotes, a redirection anywhere, a
// variable of the line. The script is recognised by its name as the disk opens it (a stream
// `::$DATA`, a short 8.3 name, a final dot). A subcommand or a value the line hides asks when
// what it could be would lower something there.

const LOWERING = new Set(["init", "remove-tool", "remove-forbidden", "add-tool", "add-forbidden"]);
const KEEPER_FLAGS = new Set(["json", "force"]);
const listOf = (v) =>
  String(v)
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

/** True when a word names the manifest script, as written or as the disk opens it. */
const namesKeeper = (w, at) => /(?:^|[\\/])manifest\.mjs$/i.test(w.text) || /\/manifest\.mjs$/i.test(onDisk(resolvePath(w.text, at)));

/** The words handed to the manifest script in a piece, or null when it does not call it. */
function keeperWords(piece) {
  const run = piece.run;
  const i = run.findIndex((w) => w.text.length < 1000 && namesKeeper(w, piece.at));
  if (i >= 0) return run.slice(i + 1);
  // The script behind a variable the line does not set: its subcommand still says what it does.
  const j = run[0]?.hidden ? 1 : programName(run[0]?.text) === "node" && run[1]?.hidden ? 2 : -1;
  return j > 0 && run[j] && LOWERING.has(run[j].text) ? run.slice(j) : null;
}

/** The arguments of the manifest script as it reads them itself: { _: [words], opts: { name: word } }. */
function keeperArgs(words) {
  const out = { _: [], opts: {} };
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    if (!w.text.startsWith("--")) {
      out._.push(w);
      continue;
    }
    const eq = w.text.indexOf("=");
    const name = eq >= 0 ? w.text.slice(2, eq) : w.text.slice(2);
    if (eq >= 0) out.opts[name] = { text: w.text.slice(eq + 1), hidden: w.hidden };
    else if (KEEPER_FLAGS.has(name) || i + 1 >= words.length) out.opts[name] = { text: true, hidden: w.hidden };
    else {
      out.opts[name] = words[i + 1];
      i += 1;
    }
  }
  return out;
}

/** What a call of the manifest script lowers in this manifest: { kind, name }, or null. */
function loweringOf(manifest, args) {
  const [sub, subject] = args._;
  const name = subject?.text ?? "";
  const opt = (k) => args.opts[k];
  const readOnly = manifest.tools.filter((t) => t.right === "lecture");
  if (sub.hidden) {
    const could = !subject || subject.hidden || opt("force") || readOnly.some((t) => t.id === name) || manifest.forbidden.some((x) => x.text === name);
    return could ? { kind: "hidden", name: name || "?" } : null;
  }
  switch (sub.text) {
    case "init":
      return opt("force") ? { kind: "init", name: manifest.identity.name } : null;
    case "remove-forbidden":
      return { kind: "forbidden", name };
    case "remove-tool":
      if (subject?.hidden) return readOnly.length ? { kind: "hidden", name } : null;
      return readOnly.some((t) => t.id === name) ? { kind: "tool", name } : null;
    case "add-tool": {
      for (const t of subject?.hidden ? readOnly : readOnly.filter((x) => x.id === name)) {
        const right = opt("right");
        if (right && (right.hidden || right.text !== "lecture")) return { kind: right.hidden ? "hidden" : "right", name: t.id };
        for (const field of ["hosts", "commands"]) {
          const o = opt(field);
          if (!o) continue;
          if (o.hidden) return { kind: "hidden", name: t.id };
          const next = o.text === true ? [] : listOf(o.text);
          if (t[field].some((x) => !next.includes(x))) return { kind: "hosts", name: t.id };
        }
      }
      return null;
    }
    case "add-forbidden": {
      for (const row of subject?.hidden ? manifest.forbidden : manifest.forbidden.filter((x) => x.text === name)) {
        if (["hook", "target", "pattern", "response"].some((k) => opt(k)?.hidden)) return { kind: "hidden", name: row.text };
        // The row as the script would write it again: an option left out takes its default.
        const hook = opt("hook")?.text ?? "guard-forbidden";
        const target = opt("target")?.text ?? (hook === "guard-forbidden" ? "commande" : "");
        const pattern = opt("pattern")?.text ?? "";
        const response = opt("response")?.text ?? (hook === "guard-forbidden" ? "bloquer" : "");
        // A row unplugged (another guard) is said as such; a refusal turned into a question before a new pattern.
        if (hook !== row.hook) return { kind: "pattern", name: row.text };
        if (row.response === "bloquer" && response !== "bloquer") return { kind: "response", name: row.text };
        if (target !== row.target || pattern !== row.pattern) return { kind: "pattern", name: row.text };
        if (row.response === "demander" && response !== "demander" && response !== "bloquer") return { kind: "pattern", name: row.text };
      }
      return null;
    }
    default:
      return null;
  }
}

// ── The floor of the other verdicts: the line as typed ───────────────
// Eighth pass (15 December 2026). The floor of the third pass holds for every verdict, not only
// the forbidden rows and the manifest: the ceiling, the secrets and the stop on a protection
// lowered are tested on the line as typed (and without its quotes) besides the reading by pieces,
// and the folders a command points at are read as the old guard read them too. The functions
// below are the old guard's reading, kept word for word as a floor: what it asked, the new guard
// still asks.

const FLOOR_KEEPER_COMMAND = /(?:^|[\s"'\\/])manifest\.mjs["']?\s+(init|remove-tool|remove-forbidden|add-tool|add-forbidden)\b([^;&|\n]*)/gi;
const FLOOR_FLAGS = new Set(["--force", "--json"]);

/** The words of a command line, quotes removed (the old reading). */
function floorWords(text) {
  return [...String(text).matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
}

/** The value of an option among words (`--right ecriture` or `--right=ecriture`), or null (the old reading). */
function floorOption(words, name) {
  for (let i = 0; i < words.length; i += 1) {
    if (words[i] === `--${name}`) return words[i + 1] ?? null;
    if (words[i].startsWith(`--${name}=`)) return words[i].slice(name.length + 3);
  }
  return null;
}

/** The first word that is neither an option nor the value of one (the old reading). */
function floorSubject(words) {
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    if (!w.startsWith("--")) return w;
    if (!FLOOR_FLAGS.has(w) && !w.includes("=")) i += 1;
  }
  return "";
}

/** The folders a command names by cd, pushd, Set-Location, -C, --dir, --git-dir, --work-tree (the old reading). */
function floorFolders(command, cwd) {
  const out = [];
  const re = /(?:\bcd|\bpushd|\bSet-Location|(?:^|\s)-C|--dir|--git-dir|--work-tree)(?:\s+|=)(?:"([^"]+)"|'([^']+)'|([^\s;&|]+))/gi;
  for (const m of String(command).matchAll(re)) {
    const p = m[1] ?? m[2] ?? m[3];
    if (p) out.push(isAbsolute(p) ? p : resolve(cwd, p));
  }
  return out;
}

/** What the old guard read as a lowering on the line as typed, or null. */
function loweringFloor(event) {
  const raw = commandOf(event);
  if (raw === null) return null;
  const command = withLineVariables(raw);
  if (!/manifest\.mjs/i.test(command)) return null;
  const cwd = event.cwd ?? process.cwd();
  for (const m of command.matchAll(FLOOR_KEEPER_COMMAND)) {
    const sub = m[1].toLowerCase();
    const words = floorWords(m[2]);
    const dir = floorOption(words, "dir");
    const root = harnessRootOf(dir ? (isAbsolute(dir) ? dir : resolve(cwd, dir)) : cwd) ?? floorFolders(command, cwd).map(harnessRootOf).find(Boolean) ?? null;
    if (!root) continue;
    let manifest;
    try {
      manifest = parse(readFileSync(join(root, "MANIFEST.md"), "utf8"));
    } catch {
      continue;
    }
    const first = floorSubject(words);
    const found = (kind, name) => ({ kind, name, language: manifest.identity.language, root });
    if (sub === "remove-forbidden") return found("forbidden", first);
    if (sub === "init") {
      if (words.includes("--force")) return found("init", manifest.identity.name);
      continue;
    }
    // (Here add-tool has no --force: nothing to skip.)
    const tool = manifest.tools.find((t) => t.id === first);
    if (sub === "remove-tool" && tool?.right === "lecture") return found("tool", first);
    if (sub === "add-tool" && tool?.right === "lecture" && floorOption(words, "right") === "ecriture") return found("right", first);
    const row = manifest.forbidden.find((x) => x.text === first);
    if (sub === "add-forbidden" && row?.response === "bloquer" && floorOption(words, "response") === "demander") return found("response", first);
  }
  return null;
}

/**
 * What a call of the manifest script would lower in a harness, or null:
 * { kind: "forbidden" | "tool" | "right" | "hosts" | "pattern" | "response" | "init" | "hidden" | "unread", name, language, root }.
 * The folder the call runs in stands for the harness when it names no --dir. `unread`: a command
 * that names the script could not be read to the end, in view of a harness.
 */
export function loweringVerdict(event) {
  return loweringRead(event) ?? loweringFloor(event);
}

/** The lowering as the new reading finds it (see loweringVerdict). */
function loweringRead(event) {
  const command = commandOf(event);
  if (command === null || !/manifest\.mjs|manife~|[$`\\]|\b(init|remove-tool|remove-forbidden|add-tool|add-forbidden)\b/i.test(command)) return null;
  const cwd = event.cwd ?? process.cwd();
  const inView = (why) => {
    if (!/manifest\.mjs|manife~|\b(remove-tool|remove-forbidden|add-tool|add-forbidden)\b/i.test(command)) return null;
    const root = harnessRootOf(cwd) ?? (readingOf(event)?.folders ?? []).map(harnessRootOf).find(Boolean) ?? null;
    if (!root) return null;
    let language = "fr";
    try {
      language = parse(readFileSync(join(root, "MANIFEST.md"), "utf8")).identity.language;
    } catch {}
    return { kind: "unread", name: why, language, root };
  };
  return decide(() => {
    const reading = readingOf(event);
    for (const piece of reading.pieces) {
      const words = keeperWords(piece);
      if (!words) continue;
      const args = keeperArgs(words);
      const sub = args._[0];
      if (!sub || (!sub.hidden && !LOWERING.has(sub.text))) continue;
      const dir = args.opts.dir;
      const there = dir && dir.text !== true && !dir.hidden ? resolvePath(dir.text, piece.at) : piece.at;
      const root = harnessRootOf(there) ?? (dir && !dir.hidden && dir.text !== true ? null : harnessRootOf(cwd)) ?? reading.folders.map(harnessRootOf).find(Boolean) ?? null;
      if (!root) continue;
      let manifest;
      try {
        manifest = parse(readFileSync(join(root, "MANIFEST.md"), "utf8"));
      } catch {
        continue;
      }
      const found = loweringOf(manifest, args);
      if (found) return { ...found, language: manifest.identity.language, root };
    }
    const why = unreadOf(reading);
    return why ? inView(why) : null;
  }, inView);
}

/** True when two paths name the same folder (Windows does not tell the case of letters apart). */
export function sameFolder(a, b) {
  const norm = (p) => (process.platform === "win32" ? resolve(p).toLowerCase() : resolve(p));
  return Boolean(a && b) && norm(a) === norm(b);
}

// ── The harness guards, while the harness is being built ─────────────

/**
 * The manifest of the harness a tool call works in (the file it writes, or
 * the folder of the session), with its folder; null outside a harness.
 * Used by the Harness Creator: the guards of a harness only load once it is
 * installed, so the Creator applies them while the harness is being built.
 */
export function harnessAround(event) {
  const root = harnessRootOf(fileOf(event)) ?? harnessRootOf(event.cwd ?? process.cwd());
  if (!root) return null;
  try {
    return { root, manifest: parse(readFileSync(join(root, "MANIFEST.md"), "utf8")) };
  } catch {
    return null;
  }
}

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", ".next", "AppData"]);

/** Harness folders at most `depth` levels below a folder (the session opened above its harness). */
export function harnessesBelow(dir, depth = 2) {
  const found = [];
  const walk = (d, left) => {
    let entries = [];
    try {
      entries = disk.readdir(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (!e.isDirectory() || SKIP_DIRS.has(e.name) || e.name.startsWith(".")) continue;
      const sub = join(d, e.name);
      const m = join(sub, "MANIFEST.md");
      if (disk.exists(m)) {
        try {
          if (isManifestText(disk.read(m, "utf8"))) {
            found.push(sub);
            continue;
          }
        } catch {}
      }
      if (left > 1) walk(sub, left - 1);
    }
  };
  if (dir && disk.exists(dir)) walk(dir, depth);
  return found;
}

/**
 * The folders a shell command moves into or points at, read as the shell reads it (shell.mjs):
 * cd, pushd, chdir, Set-Location, sl, Push-Location, one after the other; git -C, --dir,
 * --git-dir, --work-tree, --cwd; GIT_DIR= and GIT_WORK_TREE=; /c/... and C:\... alike.
 */
export function foldersNamedBy(command, cwd, grammars = ["bash", "ps"]) {
  return readCommand(command, { cwd, grammars }).folders;
}

/**
 * The harnesses whose guards apply to a tool call while they are being built.
 * `anchored`: the harness the call works in (the file it writes, the folder of
 * the session, a folder the command moves into); all their guards apply.
 * `below`: harnesses under the folder of the session (a session opened above
 * its harness); only their ceiling applies, since it names its own tools.
 */
export function harnessesFor(event) {
  const cwd = event.cwd ?? process.cwd();
  // A manifest of this Creator that cannot be read (broken, emptied of its tables) is named in
  // `unreadable`; the manifest of another Creator is not this guard's business and is left out.
  const unreadable = [];
  const read = (root) => {
    try {
      return { root, manifest: parse(readFileSync(join(root, "MANIFEST.md"), "utf8")) };
    } catch (e) {
      if (!e?.foreign) unreadable.push(root);
      return null;
    }
  };
  takeDeferred();
  const roots = new Set();
  const add = (r) => r && roots.add(r);
  add(harnessRootOf(fileOf(event)));
  add(harnessRootOf(cwd));
  const reading = readingOf(event);
  if (reading !== null) for (const d of reading.folders) add(harnessRootOf(d));
  // The floor: the folders the old guard read on the line as typed.
  if (reading !== null) for (const d of floorFolders(commandOf(event), cwd)) add(harnessRootOf(d));
  const anchored = [...roots].map(read).filter(Boolean);
  const anchoredUnreadable = [...unreadable];
  // Below: only their ceiling applies, which reading a file never crosses.
  const below = roots.size || isReader(event) ? [] : harnessesBelow(cwd).map(read).filter(Boolean);
  const unseen = takeDeferred() !== null;
  return { anchored, below, unreadable: anchoredUnreadable, unseen };
}

// ── On a folder of another computer ──────────────────────────────────
// Sixth pass (14 December 2026). A harness on a network share cannot be found nor read (the disk
// is never looked at there): its own forbidden rows are not applied while it is built. What the
// Creator guards whatever the harness is asked there: a release by the default pattern, the
// manifest or its script named, a secret written, a write through a connector. A reading, ls,
// git status, the writing of an ordinary file stay silent.

/** The default pattern of a release, the one a new harness gets (scaffold.mjs takes it from here). */
export const PRODUCTION_PATTERN =
  "\\bgit\\b[^;&|\\n]*\\s(push|send-pack)\\b|\\bvercel\\b[^;&|\\n]*\\s(--prod|deploy|promote|rollback|redeploy)\\b|\\bvercel\\b[^;&|\\n]*\\s--target(\\s+|\\=)production\\b|\\b(npm|pnpm|yarn|bun)\\b[^;&|\\n]*\\spublish\\b|\\bgh\\b[^;&|\\n]*\\srelease\\s+create\\b|\\bgh\\s+api\\b[^;&|\\n]*\\/releases\\b[^;&|\\n]*\\s(-f|-F|-X|--field|--raw-field|--method)|\\bgh\\s+api\\b[^;&|\\n]*\\s(-f|-F|-X)[^;&|\\n]*\\/releases\\b";
const PRODUCTION_RE = new RegExp(PRODUCTION_PATTERN, "i");
/** The last word of a connector's name that says it only reads. */
const CONNECTOR_READS = /^(get|list|read|search|fetch|query|find|view|show|describe|count|lookup)/i;

/** True when an action on a folder of another computer is of a kind the Creator guards whatever the harness; when the reading gives up, true. */
export function guardedAnywhere(event) {
  return decide(
    () => {
      const name = String(event.tool_name ?? "");
      const command = commandOf(event);
      if (command !== null) {
        const reading = readingOf(event);
        const texts = [command, ...reading.pieces.flatMap(pieceTexts)];
        if (texts.some((t) => hits(PRODUCTION_RE, t) || /manifest\.(md|mjs)/i.test(t))) return true;
        if (findSecrets(command).length) return true;
      }
      if (isWriter(event)) {
        const file = fileOf(event);
        if (file && /manifest\.md$/i.test(file)) return true;
        if (findSecrets(writtenTextOf(event) ?? "").length) return true;
      }
      if (name.startsWith("mcp__") && !SHELLS.has(name) && !CONNECTOR_READS.test(name.split("__").pop())) return true;
      return false;
    },
    () => true,
  );
}

/** True when a write touched a skill of a harness (for the reminder). */
export function skillChanged(event) {
  if (!isWriter(event)) return false;
  const file = fileOf(event);
  if (!file) return false;
  const norm = file.split("\\").join("/");
  if (!/\/skills\/[^/]+\//.test(norm)) return false;
  // Only a harness of this Creator: a harness whose manifest it cannot read is another Creator's.
  const root = harnessRootOf(file);
  if (root === null) return false;
  try {
    parse(readFileSync(join(root, "MANIFEST.md"), "utf8"));
    return true;
  } catch {
    return false;
  }
}

/** The language of the harness around a path, or of a manifest. */
export function languageOf(manifest, path) {
  if (manifest?.identity?.language) return manifest.identity.language;
  const root = harnessRootOf(path);
  if (!root) return "fr";
  try {
    return parse(readFileSync(join(root, "MANIFEST.md"), "utf8")).identity.language;
  } catch {
    return "fr";
  }
}
