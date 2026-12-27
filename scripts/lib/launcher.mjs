// launcher.mjs - The guards of a harness started together, in one Node process per event.
//
// WHY (19 December 2026). Each hook of each plugin is a process of its own, and the hooks of one
// event all start at once: before one command, a computer that had the Creator, four harnesses and
// guards of its own started a dozen Node processes. On Windows, where a security scan holds each new
// process, they start nearly one after the other (about a third of a second each, measured on
// Flavien's computer, at rest): a dozen of them take four seconds, and four conversations that run a
// command at the same moment pass the ten seconds the hooks had. A hook that does not answer in time
// lets the action through unchecked. So the guards of the template are no longer one process each:
// one launcher (hooks/guards.mjs) loads them in a single process and gives the stricter answer of all
// (a refusal before a question, a question before nothing). Never across harnesses: each harness is
// published apart, and carries its own launcher.
//
// A command of the launcher names its guards by their file, as a direct command would:
//   node "${CLAUDE_PLUGIN_ROOT}/hooks/guards.mjs" hooks/guard-ceiling.mjs hooks/guard-forbidden.mjs; exit 0
// so that whatever looks for "hooks/guard-forbidden.mjs" in a command still finds it.
//
// The time a host gives these hooks goes from 10 to 60 seconds: a guard that has started answers
// within four (its watchdog, lib/hooks.mjs), so the longer limit only waits for a process that is slow
// to start, instead of letting the action through unchecked. onFailure "block" is not laid: it would
// also refuse every command on a Windows computer without Git Bash, the one that installs Node
// included, which the ending "; exit 0" was laid to prevent.
//
// It imports nothing of the plugin.

/** The launcher's file, as a harness holds it. */
export const LAUNCHER = "hooks/guards.mjs";
/** How long a host waits for a guard of the template, in seconds. */
export const GUARD_TIMEOUT = 60;
/** The events whose hooks guard an action, and get the longer limit. */
const GUARD_EVENTS = new Set(["PreToolUse", "PostToolUse"]);

const ROOT = "${CLAUDE_PLUGIN_ROOT}";
const NAME = /^[a-z0-9][a-z0-9-]*$/;
// `node "<root>/hooks/<name>.mjs"`, then the launcher's list, then the ending: the forms the Creator writes.
const FORM = /^node\s+"\$\{CLAUDE_PLUGIN_ROOT\}\/hooks\/([a-z0-9][a-z0-9-]*)\.mjs"((?:\s+hooks\/[a-z0-9][a-z0-9-]*\.mjs)*)\s*(;\s*exit\s+0\s*)?$/;

/** The command that runs one guard of the template. */
export const guardCommand = (name) => `node "${ROOT}/hooks/${name}.mjs"; exit 0`;
/** The command that runs these guards: the launcher for two or more, the guard itself for one. */
export const guardsCommand = (names) => (names.length === 1 ? guardCommand(names[0]) : `node "${ROOT}/${LAUNCHER}" ${names.map((n) => `hooks/${n}.mjs`).join(" ")}; exit 0`);

/**
 * The guards a command of the Creator's form runs, in order ([] for any other command): one for a
 * guard started alone, the launcher's list for the launcher. `ended`: it carries "; exit 0".
 */
export function guardsOf(command) {
  const m = FORM.exec(String(command ?? "").trim());
  if (!m) return { names: [], ended: false, launcher: false };
  const listed = m[2].trim() ? m[2].trim().split(/\s+/).map((p) => p.slice("hooks/".length, -".mjs".length)) : [];
  const launcher = `hooks/${m[1]}.mjs` === LAUNCHER;
  if (launcher) return { names: listed, ended: Boolean(m[3]), launcher };
  return listed.length ? { names: [], ended: false, launcher: false } : { names: [m[1]], ended: Boolean(m[3]), launcher };
}

/** True when this command runs this guard and nothing else. */
export const runsOnly = (command, name) => {
  const g = guardsOf(command);
  return g.names.length === 1 && g.names[0] === name;
};

const copy = (v) => JSON.parse(JSON.stringify(v ?? {}));
const groupsOf = (json) => Object.entries(json?.hooks ?? {}).filter(([, groups]) => Array.isArray(groups));

/**
 * The same hooks.json with, in each group, the guards of `names` (the template's, or the Creator's own)
 * that run as processes of their own gathered in one launcher, at the place of the first; and each of
 * them given the longer limit. Only commands of the Creator's form ending with "; exit 0" are
 * gathered: a guard of the harness's own, or one written another way, is left as it is.
 * Returns { json, gathered (launchers laid), longer (limits raised), changed }.
 */
export function gatherGuards(hooksJson, names) {
  const json = copy(hooksJson);
  const ours = new Set(names);
  let gathered = 0;
  let longer = 0;
  for (const [event, groups] of groupsOf(json)) {
    if (!GUARD_EVENTS.has(event)) continue;
    for (const g of groups) {
      if (!Array.isArray(g?.hooks)) continue;
      const mine = g.hooks.map((h, i) => ({ h, i, of: guardsOf(h?.type === "command" ? h.command : "") })).filter((x) => x.of.ended && x.of.names.length && x.of.names.every((n) => ours.has(n)));
      if (mine.length >= 2) {
        const all = [...new Set(mine.flatMap((x) => x.of.names))];
        const timeout = Math.max(GUARD_TIMEOUT, ...mine.map((x) => (typeof x.h.timeout === "number" ? x.h.timeout : 0)));
        const laid = { ...mine[0].h, command: guardsCommand(all), timeout };
        const drop = new Set(mine.slice(1).map((x) => x.i));
        g.hooks = g.hooks.map((h, i) => (i === mine[0].i ? laid : h)).filter((_, i) => !drop.has(i));
        gathered += 1;
        continue;
      }
      for (const x of mine) {
        if (typeof x.h.timeout === "number" && x.h.timeout < GUARD_TIMEOUT) {
          x.h.timeout = GUARD_TIMEOUT;
          longer += 1;
        }
      }
    }
  }
  return { json, gathered, longer, changed: gathered + longer > 0 };
}

/**
 * The same hooks.json without the guards of `absent`: taken off the launcher's list (a launcher left
 * with one guard runs it alone), a command left with none taken away, a group left empty dropped.
 */
export function withoutGuards(hooksJson, absent) {
  const json = copy(hooksJson);
  const gone = new Set(absent);
  for (const [event, groups] of groupsOf(json)) {
    const kept = [];
    for (const g of groups) {
      if (!Array.isArray(g?.hooks)) {
        kept.push(g);
        continue;
      }
      const hooks = [];
      for (const h of g.hooks) {
        const of = guardsOf(h?.command);
        if (!of.names.length || !of.names.some((n) => gone.has(n))) {
          hooks.push(h);
          continue;
        }
        const left = of.names.filter((n) => !gone.has(n));
        if (left.length) hooks.push({ ...h, command: guardsCommand(left) });
      }
      if (hooks.length) kept.push({ ...g, hooks });
    }
    if (kept.length) json.hooks[event] = kept;
    else delete json.hooks[event];
  }
  return json;
}

/** True when a guard name may be handed to the launcher. */
export const isGuardName = (name) => NAME.test(String(name)) && `hooks/${name}.mjs` !== LAUNCHER;
