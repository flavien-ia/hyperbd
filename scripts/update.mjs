#!/usr/bin/env node
// update.mjs - The update of a plugin, the same on every assistant it runs in: Claude Code,
// and the assistants it was ported to (Codex, OpenCode, Antigravity, Mistral Vibe). Shipped in
// the Harness Creator and in the harnesses it builds.
//
// It reads its own folder (the copy that runs), never a place it would guess: the plugin's
// name and version (.claude-plugin/plugin.json), the assistant this copy was made for (the
// mark of a port, or Claude Code without one), where its versions are published (the
// `repository` of plugin.json: the releases page of a GitHub repository), and whether its
// author signs them (scripts/allowed_signers: then a signature is required).
//
//   node scripts/update.mjs status
//       The installed version, the assistant, where this copy lives, where versions come from.
//   node scripts/update.mjs check [--from <folder>]
//       Asks the source for the latest version made for this assistant. --from: a folder that
//       holds the archives (a shared folder), for a plugin that has no releases page.
//   node scripts/update.mjs download [--from <folder>]
//       Gets the archive made for this assistant and checks it before keeping it: its
//       fingerprint, the signature of the author when the installed copy carries their key,
//       that it holds this plugin, for this assistant, at the announced version.
//   node scripts/update.mjs verify --zip <archive.zip>
//       The same checks on an archive brought by hand, with its .sha256 (and .sig) next to it.
//   node scripts/update.mjs install --zip <archive.zip>
//       A ported copy only: checks again, unpacks apart, runs the installer the archive carries
//       (the installed copy is kept aside and comes back if a step fails). In Claude Code a
//       plugin is installed by Claude itself: the skill says how.
//   node scripts/update.mjs notice
//       For the opening of a conversation: at most once a day, in silence when anything fails,
//       one line when a newer version is published. It installs nothing.
//   node scripts/update.mjs notices on|off
//       Turns that daily look on or off on this computer.
//
// A version is announced by a small file with a fixed name, latest.json, published with each
// version: { "id", "version", "archives": { "<assistant>": { "file", "sha256" } } }.
//
// Output: one JSON object (one line of text for `notice`). Exit codes: 0 good, 1 refused or
// failed, 2 usage, 3 no network.

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readZip, unpackZip } from "./lib/unzip.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MARK = ".claude-plugin-to-codex.json";
const INSTALLER = ".claude-plugin-to-codex.install.mjs";
const LATEST = "latest.json";
const DAY_MS = 24 * 60 * 60 * 1000;
// Where a copy lives on each assistant, and how its archive is laid out. Claude Code installs
// plugins itself: its archive holds the plugin at its root.
const HOSTS = {
  claude: { name: "Claude Code", prefix: () => "", home: () => null },
  codex: { name: "Codex", prefix: (id) => `plugins/${id}/`, home: (id) => `plugins/${id}` },
  opencode: { name: "OpenCode", prefix: (id) => `skills/${id}/`, home: (id) => `.config/opencode/skills/${id}` },
  antigravity: { name: "Antigravity", prefix: (id) => `plugins/${id}/`, home: (id) => `.gemini/config/plugins/${id}` },
  vibe: { name: "Mistral Vibe", prefix: (id) => `plugins/${id}/`, home: (id) => `.vibe/plugins/${id}` },
};

const argv = process.argv.slice(2);
const command = argv[0];
const opt = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] !== undefined && !argv[i + 1].startsWith("--") ? argv[i + 1] : null;
};
// Never process.exit() right after an HTTPS answer on Windows: set the code and let the loop drain.
const say = (o, code = 0) => {
  process.stdout.write(`${JSON.stringify(o, null, 2)}\n`);
  process.exitCode = code;
};
const readJson = (p) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return null;
  }
};
const cmpVersion = (a, b) => {
  const x = String(a).split("+")[0].split(".").map(Number);
  const y = String(b).split("+")[0].split(".").map(Number);
  for (let i = 0; i < 3; i += 1) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
};
const samePath = (a, b) => (process.platform === "win32" ? resolve(a).toLowerCase() === resolve(b).toLowerCase() : resolve(a) === resolve(b));
const sha256Of = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** "account/name" out of the `repository` of plugin.json (a GitHub address, or { url }). */
function repositoryOf(plugin) {
  const r = typeof plugin?.repository === "string" ? plugin.repository : plugin?.repository?.url;
  const m = /github\.com[/:]([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/.exec(String(r ?? ""));
  return m ? `${m[1]}/${m[2]}` : null;
}

/** What is installed here: read in this very folder. */
function installed() {
  const plugin = readJson(join(ROOT, ".claude-plugin", "plugin.json"));
  const mark = readJson(join(ROOT, MARK));
  const host = mark?.target && HOSTS[mark.target] && mark.target !== "claude" ? mark.target : "claude";
  // HARNESS_UPDATE_HOME: for the benches, which must not write in the real home folder.
  const home = resolve(opt("home") ?? process.env.HARNESS_UPDATE_HOME ?? homedir());
  const id = plugin?.name ?? null;
  const rel = id ? HOSTS[host].home(id) : null;
  return {
    id,
    version: plugin?.version ?? null,
    host,
    hostName: HOSTS[host].name,
    dir: ROOT,
    expectedDir: rel ? join(home, ...rel.split("/")) : null,
    workingCopy: existsSync(join(ROOT, ".git")),
    repository: repositoryOf(plugin),
    signed: existsSync(join(ROOT, "scripts", "allowed_signers")) && existsSync(join(ROOT, "scripts", "signature.mjs")),
    home,
    state: join(home, ".harness-updates", id ?? "plugin"),
  };
}

// HARNESS_UPDATE_BASE: for the benches, which stand in for the releases pages on this very
// computer. Only an address of this computer is taken; anything else is ignored, so that
// nobody (and no assistant, in front of its own command) can point the update elsewhere.
const GITHUB = "https://github.com";
const LOOPBACK = /^http:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/;
const askedBase = String(process.env.HARNESS_UPDATE_BASE ?? "").replace(/\/+$/, "");
const BASE = LOOPBACK.test(askedBase) ? askedBase : GITHUB;
const latestUrl = (here) => `${BASE}/${here.repository}/releases/latest/download/${LATEST}`;
const assetUrl = (here, version, file) => `${BASE}/${here.repository}/releases/download/v${version}/${file}`;

async function get(url, { timeout = 20000, text = false } = {}) {
  const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(timeout) });
  if (!r.ok) {
    const e = new Error(`HTTP ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return text ? r.text() : Buffer.from(await r.arrayBuffer());
}

/** The file name of an archive of this plugin for an assistant. */
const archiveName = (here, version, host = here.host) => `${here.id}-v${version}${host === "claude" ? "" : `-${host}`}.zip`;

/**
 * The latest version the source announces for this assistant:
 * { version, file, sha256, from } where `from` is a folder or null (the releases page).
 */
async function latest(here, from) {
  if (from) {
    const dir = resolve(from);
    if (!existsSync(dir)) return { ok: false, reason: "dossier-absent", message: `Dossier introuvable : ${dir}` };
    const announced = readJson(join(dir, LATEST));
    if (announced?.id === here.id && announced.archives?.[here.host]) {
      return { ok: true, version: String(announced.version), file: announced.archives[here.host].file, sha256: announced.archives[here.host].sha256 ?? null, from: dir };
    }
    // A folder of archives without the announcing file: the highest version found for this assistant.
    const suffix = here.host === "claude" ? "" : `-${here.host}`;
    const re = new RegExp(`^${here.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-v(\\d+\\.\\d+\\.\\d+)${suffix}\\.zip$`);
    const found = readdirSync(dir)
      .map((f) => ({ f, m: re.exec(f) }))
      .filter((x) => x.m)
      .sort((a, b) => cmpVersion(b.m[1], a.m[1]));
    if (!found.length) return { ok: false, reason: "aucune-archive", message: `Aucune archive de ce plugin pour ${here.hostName} dans ${dir}.` };
    return { ok: true, version: found[0].m[1], file: found[0].f, sha256: null, from: dir };
  }
  if (!here.repository) return { ok: false, reason: "sans-source", message: "Ce plugin ne dit pas où ses versions sont publiées : donner le dossier qui contient ses archives (--from)." };
  let announced;
  try {
    announced = JSON.parse(await get(latestUrl(here), { text: true }));
  } catch (e) {
    if (e.status === 404) return { ok: false, reason: "aucune-version", message: "Aucune version n'est publiée à cette adresse pour l'instant." };
    return { ok: false, offline: true, reason: "hors-ligne", message: "La page des versions ne répond pas : réessayer plus tard." };
  }
  const a = announced?.archives?.[here.host];
  if (announced?.id !== here.id || !a?.file) return { ok: false, reason: "pas-pour-cet-assistant", message: `La dernière version publiée n'a pas d'archive pour ${here.hostName}.` };
  return { ok: true, version: String(announced.version), file: a.file, sha256: a.sha256 ?? null, from: null };
}

/**
 * Checks an archive against what is installed, and touches nothing: fingerprint, signature
 * when this copy carries its author's key, content. `expected`: { sha256, version } announced.
 */
async function verify(bytes, { sha256, sig, version }, here) {
  if (!sha256) return { ok: false, reason: "empreinte-absente", message: "Pas d'empreinte pour cette archive : rien ne prouve qu'elle est celle qui a été publiée. Rien n'est installé." };
  const actual = sha256Of(bytes);
  if (actual !== sha256) return { ok: false, reason: "empreinte-differente", message: "L'archive ne correspond pas à son empreinte : elle a été changée ou abîmée. Rien n'est installé." };
  let signer = null;
  if (here.signed) {
    const { verifySignature } = await import(pathToFileURL(join(ROOT, "scripts", "signature.mjs")).href);
    const s = verifySignature(bytes, sig);
    if (!s.ok) return { ok: false, reason: s.reason, message: `${s.message} Rien n'est installé.` };
    signer = s.signer;
  }
  let files;
  try {
    files = readZip(bytes);
  } catch (e) {
    return { ok: false, reason: "archive-illisible", message: `${e.message} Rien n'est installé.` };
  }
  const prefix = HOSTS[here.host].prefix(here.id);
  const json = (name) => {
    const f = files.find((x) => x.name === name);
    try {
      return f ? JSON.parse(f.content.toString("utf8")) : null;
    } catch {
      return null;
    }
  };
  const plugin = json(`${prefix}.claude-plugin/plugin.json`);
  const mark = json(`${prefix}${MARK}`);
  const wrong = `Cette archive n'est pas celle de ce plugin pour ${here.hostName} (une archive faite pour un autre assistant n'est pas rangée de la même façon et casserait cette installation). Rien n'est installé.`;
  if (!plugin || plugin.name !== here.id) return { ok: false, reason: "autre-archive", message: wrong };
  if (here.host === "claude" ? mark !== null : mark?.target !== here.host) return { ok: false, reason: mark?.target ? "autre-assistant" : "autre-archive", message: wrong };
  if (here.host !== "claude" && !files.some((f) => f.name === `${prefix}${INSTALLER}`)) return { ok: false, reason: "archive-incomplete", message: "L'archive ne porte pas son installeur. Rien n'est installé." };
  if (version && String(plugin.version) !== String(version)) {
    return { ok: false, reason: "version-differente", message: `L'archive contient la version ${plugin.version}, pas la ${version} annoncée. Rien n'est installé.` };
  }
  return { ok: true, sha256: actual, signed: here.signed, signer, version: plugin.version, installed: here.version, updateAvailable: cmpVersion(plugin.version, here.version ?? "0.0.0") > 0, files: files.length };
}

/** What sits next to an archive brought by hand, or kept by `download`. */
function companions(zip) {
  const read = (p) => {
    try {
      return readFileSync(p, "utf8");
    } catch {
      return null;
    }
  };
  return { sha256: read(`${zip}.sha256`)?.trim().split(/\s+/)[0] || null, sig: read(`${zip}.sig`) };
}

const stateFile = (here) => join(here.state, "check.json");
const readState = (here) => readJson(stateFile(here)) ?? {};
function writeState(here, state) {
  try {
    mkdirSync(here.state, { recursive: true });
    writeFileSync(stateFile(here), `${JSON.stringify(state, null, 2)}\n`);
  } catch {}
}

const here = installed();
const COMMANDS = ["status", "check", "download", "verify", "install", "notice", "notices"];

if (command === "notice") {
  // The opening of a conversation: never an error, never a wait, never more than one line.
  try {
    const state = readState(here);
    const due = !state.checkedAt || Date.now() - Date.parse(state.checkedAt) > DAY_MS;
    if (here.id && here.repository && !here.workingCopy && state.notices !== "off" && due) {
      const announced = JSON.parse(await get(latestUrl(here), { timeout: 4000, text: true }));
      writeState(here, { ...state, checkedAt: new Date().toISOString(), latest: announced?.version ?? null });
      if (announced?.id === here.id && announced.archives?.[here.host] && cmpVersion(announced.version, here.version ?? "0.0.0") > 0) {
        process.stdout.write(
          `A newer version of the plugin ${here.id} is published: ${announced.version} (this copy is ${here.version}). Tell the person in one sentence, in their language, and offer to update it with its update skill. Install nothing without their yes. They can turn this daily look off by asking for it.\n`,
        );
      }
    }
  } catch {
    try {
      writeState(here, { ...readState(here), checkedAt: new Date().toISOString() });
    } catch {}
  }
  process.exitCode = 0;
} else if (!COMMANDS.includes(command)) {
  say({ ok: false, message: "Usage : node scripts/update.mjs status | check [--from <dossier>] | download [--from <dossier>] | verify --zip <archive> | install --zip <archive> | notice | notices on|off" }, 2);
} else if (!here.id) {
  say({ ok: false, reason: "plugin-illisible", message: "Le plugin.json de ce plugin ne se lit pas." }, 1);
} else if (command === "notices") {
  const value = argv[1];
  if (!["on", "off"].includes(value)) say({ ok: false, message: "notices on|off" }, 2);
  else {
    writeState(here, { ...readState(here), notices: value });
    say({ ok: true, notices: value });
  }
} else if (command === "status") {
  const state = readState(here);
  say({
    ok: true,
    id: here.id,
    version: here.version,
    host: here.host,
    hostName: here.hostName,
    dir: here.dir,
    workingCopy: here.workingCopy,
    inPlace: here.host === "claude" ? null : samePath(here.dir, here.expectedDir),
    expectedDir: here.expectedDir,
    source: here.repository ? `https://github.com/${here.repository}/releases` : null,
    signed: here.signed,
    notices: state.notices === "off" ? "off" : here.repository ? "on" : "sans-source",
    // Said when the versions are asked to a stand-in on this computer instead of the releases pages.
    ...(BASE !== GITHUB ? { testBase: BASE } : {}),
  });
} else if (command === "check") {
  const l = await latest(here, opt("from"));
  if (!l.ok) say(l, l.offline ? 3 : 1);
  else say({ ok: true, installed: here.version, latest: l.version, updateAvailable: cmpVersion(l.version, here.version ?? "0.0.0") > 0, host: here.host, hostName: here.hostName, file: l.file });
} else if (command === "download") {
  const l = await latest(here, opt("from"));
  if (!l.ok) say(l, l.offline ? 3 : 1);
  else {
    try {
      let bytes;
      let sha256 = l.sha256;
      let sig = null;
      if (l.from) {
        const src = join(l.from, l.file);
        bytes = readFileSync(src);
        const c = companions(src);
        sha256 ??= c.sha256;
        sig = c.sig;
      } else {
        bytes = await get(assetUrl(here, l.version, l.file), { timeout: 120000 });
        if (here.signed) {
          try {
            sig = await get(assetUrl(here, l.version, `${l.file}.sig`), { text: true });
          } catch {
            sig = null;
          }
        }
      }
      const v = await verify(bytes, { sha256, sig, version: l.version }, here);
      if (!v.ok) say(v, 1);
      else {
        mkdirSync(here.state, { recursive: true });
        const file = join(here.state, l.file);
        writeFileSync(file, bytes);
        writeFileSync(`${file}.sha256`, `${v.sha256}  ${l.file}\n`);
        if (sig) writeFileSync(`${file}.sig`, sig);
        say({ ...v, file: file.replace(/\\/g, "/"), host: here.host, hostName: here.hostName });
      }
    } catch (e) {
      say({ ok: false, offline: true, reason: "hors-ligne", message: `Le téléchargement n'a pas abouti (${e.message}) : réessayer plus tard.` }, 3);
    }
  }
} else {
  const zip = opt("zip") ? resolve(opt("zip")) : null;
  if (!zip || !existsSync(zip)) say({ ok: false, message: "--zip : l'archive de la nouvelle version, avec son fichier .sha256 (et .sig) dans le même dossier." }, 2);
  else {
    const v = await verify(readFileSync(zip), { ...companions(zip), version: null }, here);
    if (!v.ok || command === "verify") say(v.ok ? { ...v, file: zip.replace(/\\/g, "/") } : v, v.ok ? 0 : 1);
    else if (here.host === "claude") {
      say({ ok: false, reason: "installe-par-claude", message: "Dans Claude Code, un plugin s'installe par Claude lui-même : l'archive est vérifiée, la skill dit comment l'installer.", file: zip.replace(/\\/g, "/") }, 1);
    } else if (!samePath(here.dir, here.expectedDir)) {
      say({ ok: false, reason: "pas-en-place", message: `Cette copie n'est pas là où l'archive s'installe (${here.expectedDir}) : la remplacer d'ici poserait une seconde copie à côté de celle qui tourne. Rien n'est installé.` }, 1);
    } else {
      const box = mkdtempSync(join(tmpdir(), `${here.id}-update-`));
      try {
        unpackZip(zip, box);
        const installer = join(box, ...HOSTS[here.host].prefix(here.id).split("/").filter(Boolean), INSTALLER);
        const r = spawnSync(process.execPath, [installer, "--from", box, "--home", here.home], { encoding: "utf8", windowsHide: true });
        let result = null;
        try {
          result = JSON.parse((r.stdout ?? "").trim().split("\n").pop());
        } catch {}
        if (r.status === 0 && result?.ok !== false) say({ ok: true, version: v.version, oldVersion: here.version, host: here.host, backup: result?.backup ?? null, refresh: result?.refresh ?? null, next: result?.next ?? null });
        else say({ ok: false, reason: "installation-echouee", message: "L'installation a échoué : la version précédente est restée, ou a été remise.", installer: result, detail: (r.stderr ?? "").slice(0, 300) }, 1);
      } catch (e) {
        say({ ok: false, reason: "installation-echouee", message: `L'installation a échoué (${e.message}) : rien n'a été remplacé.` }, 1);
      } finally {
        rmSync(box, { recursive: true, force: true });
      }
    }
  }
}
