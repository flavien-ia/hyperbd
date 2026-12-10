#!/usr/bin/env node
// pack.mjs - Builds and finds the archives of a harness.
//
//   node scripts/pack.mjs zip [--dir <harness>] [--out <folder>]
//       The archive <id>-v<version>.zip (default folder: dist/ of the
//       harness), without .git, dist/, node_modules/, .env files, the
//       publication sheet, a root CLAUDE.md or AGENTS.md, and the paths listed
//       in .harnessignore; with a SHA-256 fingerprint next to it
//       (<archive>.sha256). A published version is never made again. Refused for a
//       harness whose publication sheet names its own build script.
//   node scripts/pack.mjs fingerprint <archive.zip> [--dir <harness>]
//       For an archive built by the harness's own script (the one its publication sheet
//       names) in place of `zip`: checks that it holds one plugin, the harness of --dir at
//       its version when that folder has a manifest, then writes its fingerprint next to it.
//       A fingerprint that is already there and differs is refused: a published version is
//       never made again.
//   node scripts/pack.mjs verify <archive.zip>
//       Compares the archive with its fingerprint. Without fingerprint, refused.
//   node scripts/pack.mjs latest --from <folder> [--id <id>] [--installed <x.y.z>] [--dir <harness>]
//       The most recent archive of a harness in a shared folder, checked
//       against its fingerprint. An archive without fingerprint is refused.
//
// Exit codes: 0 good, 1 a gap, 2 usage.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { parseArgs, usage } from "./lib/args.mjs";
import { archiveFiles } from "./lib/archive.mjs";
import { readJson, readText, writeText } from "./lib/fs.mjs";
import { loadManifest } from "./lib/manifest.mjs";
import { loadSheet } from "./lib/publication.mjs";
import { readZip } from "./lib/unzip.mjs";
import { zipFiles } from "./lib/zip.mjs";

const args = parseArgs(process.argv.slice(2), { flags: ["json"] });
const [command, ...rest] = args._;
const dir = resolve(args.dir ?? process.cwd());
const say = (o) => process.stdout.write(`${typeof o === "string" ? o : JSON.stringify(o, null, 2)}\n`);
const fail = (m, code = 1) => {
  process.stderr.write(`${m}\n`);
  process.exit(code);
};
const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const cmpVersion = (a, b) => {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};
/** The fingerprint written next to an archive, or null. */
const fingerprintOf = (zip) => readText(`${zip}.sha256`)?.trim().split(/\s+/)[0] ?? null;

switch (command) {
  case "zip": {
    let m;
    try {
      m = loadManifest(dir);
    } catch (e) {
      fail(`Le manifest ne se lit pas : ${e.message}`);
    }
    if (!m) fail("Aucun MANIFEST.md : ce dossier n'est pas un harnais.");
    // A harness that names its own build script in its publication sheet is never packed here:
    // its installed copies expect the archive that script builds.
    let ownBuild = "";
    try {
      ownBuild = loadSheet(dir)?.build ?? "";
    } catch {
      ownBuild = "";
    }
    if (ownBuild) fail(`Ce harnais construit son archive avec son propre script, nommé dans sa fiche de publication (${ownBuild}) : ses copies installées attendent cette forme d'archive. Rien n'est construit ici.`);
    const out = resolve(args.out ?? join(dir, "dist"));
    mkdirSync(out, { recursive: true });
    const name = `${m.identity.id}-v${m.identity.version}.zip`;
    const zipPath = join(out, name);
    if (existsSync(zipPath)) fail(`L'archive ${name} existe déjà : une version publiée ne se refait pas. Montez la version.`);
    const files = archiveFiles(dir);
    if (!files.includes(".claude-plugin/plugin.json")) fail("plugin.json manquant : l'archive ne serait pas un plugin.");
    const manifests = files.filter((f) => f.split("/").pop() === "plugin.json");
    if (manifests.length > 1) fail(`L'archive contiendrait ${manifests.length} fichiers plugin.json (${manifests.join(", ")}) : Claude Desktop n'en accepte qu'un.`);
    const info = await zipFiles(dir, files, zipPath);
    const hash = sha256(zipPath);
    writeText(`${zipPath}.sha256`, `${hash}  ${name}\n`);
    say({ ok: true, archive: zipPath, empreinte: `${zipPath}.sha256`, sha256: hash, fichiers: info.entries, octets: info.bytes });
    break;
  }
  case "fingerprint": {
    const zip = rest[0] ? resolve(rest[0]) : null;
    if (!zip || !existsSync(zip)) usage("fingerprint <archive.zip> [--dir <harnais>]");
    const refuse = (reason, message) => fail(JSON.stringify({ ok: false, reason, message }));
    let entries;
    try {
      entries = readZip(zip);
    } catch (e) {
      refuse("archive-illisible", `L'archive ne se lit pas : ${e.message}`);
    }
    // The plugin is at the root of the archive, or in its one top folder.
    const manifests = entries.filter((e) => /^(?:[^/]+\/)?\.claude-plugin\/plugin\.json$/.test(e.name));
    if (manifests.length !== 1) refuse("pas-un-plugin", `L'archive contient ${manifests.length} fichier(s) plugin.json à sa racine ou dans son dossier de tête : il en faut un seul.`);
    let plugin;
    try {
      plugin = JSON.parse(manifests[0].content.toString("utf8"));
    } catch {
      refuse("pas-un-plugin", "Le plugin.json de l'archive n'est pas du JSON.");
    }
    let m = null;
    try {
      m = loadManifest(dir);
    } catch (e) {
      fail(`Le manifest ne se lit pas : ${e.message}`);
    }
    if (m && plugin.name !== m.identity.id) refuse("autre-archive", `L'archive est celle de « ${plugin.name} », pas du harnais « ${m.identity.id} ».`);
    if (m && plugin.version !== m.identity.version) refuse("version-differente", `L'archive est en version ${plugin.version}, le harnais en ${m.identity.version} : elle n'a pas été construite depuis cet état du harnais.`);
    const hash = sha256(zip);
    const known = fingerprintOf(zip);
    if (known && known !== hash) refuse("empreinte-differente", "Une empreinte est déjà écrite à côté de cette archive, et ce n'est pas la sienne : une version publiée ne se refait pas. Montez la version.");
    if (!known) writeText(`${zip}.sha256`, `${hash}  ${basename(zip)}\n`);
    const root = manifests[0].name.slice(0, manifests[0].name.length - ".claude-plugin/plugin.json".length);
    say({ ok: true, archive: zip, empreinte: `${zip}.sha256`, sha256: hash, harnais: plugin.name, version: plugin.version, dossier_de_tete: root.replace(/\/$/, "") || null, fichiers: entries.length, deja_la: !!known });
    break;
  }
  case "verify": {
    const zip = rest[0] ? resolve(rest[0]) : null;
    if (!zip || !existsSync(zip)) usage("verify <archive.zip>");
    const expected = fingerprintOf(zip);
    if (!expected) fail(JSON.stringify({ ok: false, reason: "empreinte-absente", message: "Pas d'empreinte à côté de l'archive : impossible de la vérifier, ne pas l'installer." }));
    const actual = sha256(zip);
    if (actual !== expected) fail(JSON.stringify({ ok: false, reason: "empreinte-differente", message: "L'archive ne correspond pas à son empreinte : ne pas l'installer." }));
    say({ ok: true, sha256: actual });
    break;
  }
  case "latest": {
    if (!args.from) usage("latest --from <dossier> [--id <id>] [--installed <x.y.z>]");
    const from = resolve(args.from);
    if (!existsSync(from)) fail(JSON.stringify({ ok: false, reason: "dossier-absent", message: `Dossier introuvable : ${from}` }));
    let id = args.id;
    let installed = args.installed ?? null;
    if (!id || !installed) {
      const plugin = readJson(join(dir, ".claude-plugin", "plugin.json"));
      id ??= plugin?.name;
      installed ??= plugin?.version ?? null;
    }
    if (!id) usage("latest : --id <identifiant du harnais> (ou --dir vers le harnais installé).");
    const re = new RegExp(`^${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-v(\\d+\\.\\d+\\.\\d+)\\.zip$`);
    const found = readdirSync(from)
      .map((f) => ({ f, m: re.exec(f) }))
      .filter((x) => x.m)
      .sort((a, b) => cmpVersion(b.m[1], a.m[1]));
    if (!found.length) fail(JSON.stringify({ ok: false, reason: "aucune-archive", message: `Aucune archive ${id}-v*.zip dans ${from}.` }));
    const file = join(from, found[0].f);
    const expected = fingerprintOf(file);
    if (!expected) fail(JSON.stringify({ ok: false, reason: "empreinte-absente", file, message: "La dernière archive n'a pas son empreinte à côté d'elle : ne pas l'installer." }));
    if (sha256(file) !== expected) fail(JSON.stringify({ ok: false, reason: "empreinte-differente", file, message: "La dernière archive ne correspond pas à son empreinte : ne pas l'installer." }));
    const latest = found[0].m[1];
    say({ ok: true, id, latest, file, sha256Verified: true, installed, updateAvailable: installed ? cmpVersion(latest, installed) > 0 : true });
    break;
  }
  default:
    usage("Usage : node scripts/pack.mjs <zip|fingerprint|verify|latest> [--dir <dossier>]");
}
