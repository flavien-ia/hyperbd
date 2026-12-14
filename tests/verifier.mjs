// Vérification STATIQUE du plugin : tout ce qui se contrôle sans serveur.
// À lancer avant chaque version : node tests/verifier.mjs Chaque contrôle dit ce qu'il vérifie et échoue en nommant le
// fichier fautif, pas en comptant des erreurs anonymes.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
let echecs = 0;
const ok = (b, quoi, detail = "") => {
  if (!b) echecs++;
  console.log(`${b ? "  ok  " : " ÉCHEC"} ${quoi}${detail ? ` : ${detail}` : ""}`);
};

// ── 1. Le numéro de version, dans plugin.json seul ───────────────────────────
// Depuis le Harness Creator du 14/12/2026, le numéro vit dans .claude-plugin/plugin.json et
// nulle part ailleurs : ni dans l'entrée du catalogue (marketplace.json), ni dans le manifest,
// ni dans le README. Le journal garde son entrée datée par version.
const plugin = JSON.parse(readFileSync(join(RACINE, ".claude-plugin/plugin.json"), "utf8"));
const marche = JSON.parse(readFileSync(join(RACINE, ".claude-plugin/marketplace.json"), "utf8"));
ok(plugin.name === "hyperbd", "nom du plugin", plugin.name);
ok(/^\d+\.\d+\.\d+$/.test(String(plugin.version ?? "")), "plugin.json porte le numéro de version", String(plugin.version ?? "absent"));
const entreesNumerotees = (marche.plugins ?? []).filter((p) => p && Object.prototype.hasOwnProperty.call(p, "version"));
ok(entreesNumerotees.length === 0, "le catalogue (marketplace.json) ne porte pas de numéro de version", entreesNumerotees.map((p) => `${p.name} ${p.version}`).join(", "));
const manifestHarnais = readFileSync(join(RACINE, "MANIFEST.md"), "utf8");
ok(!/^\|\s*Version\s*\|/m.test(manifestHarnais), "le manifest ne porte pas de ligne « Version »");
const readme = readFileSync(join(RACINE, "README.md"), "utf8");
// Une ligne « Version x.y.z », ou le numéro du moment cité comme version. Une phrase qui parle
// d'une ancienne version (« depuis la version 0.16.0 ») reste permise.
const readmeNu = readme.replace(/[*_]/g, "");
const versionDansReadme = /\bVersion\s*:?\s*v?\d+\.\d+\.\d+/.exec(readmeNu) ?? new RegExp(`\\bversion\\s*:?\\s*v?${String(plugin.version).replace(/\./g, "\\.")}\\b`, "i").exec(readmeNu);
ok(versionDansReadme === null, "le README ne dit pas le numéro de version", versionDansReadme?.[0] ?? "");
const changelog = readFileSync(join(RACINE, "CHANGELOG.md"), "utf8");
// Le titre d'une entrée est celui que l'export écrit : « ## 0.18.0 (2026-12-10) ». Une section
// « À venir » peut la précéder : elle n'a pas de numéro, l'export la remplace par la version.
const derniereEntree = /^## (\d+\.\d+\.\d+)(?:\s|$)/m.exec(changelog)?.[1];
ok(derniereEntree === plugin.version, "la dernière entrée du CHANGELOG est celle de la version", derniereEntree ?? "aucune");
for (const f of ["LICENSE", "SECURITY.md", "CHANGELOG.md"]) ok(existsSync(join(RACINE, f)), `${f} présent`);
ok(plugin.repository === "https://github.com/flavien-ia/hyperbd", "URL du dépôt dans le manifeste");

// ── 2. Chaque skill : dossier = frontmatter, description non vide ───────────
const skillsDir = join(RACINE, "skills");
const skills = readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory());
ok(skills.length === 25, "25 skills", String(skills.length));
for (const s of skills) {
  const f = join(skillsDir, s, "SKILL.md");
  if (!existsSync(f)) { ok(false, `SKILL.md manquant`, s); continue; }
  const t = readFileSync(f, "utf8");
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(t);
  if (!fm) { ok(false, `frontmatter absent`, s); continue; }
  const nom = /(?:^|\n)name:\s*(\S+)/.exec(fm[1])?.[1];
  const desc = /(?:^|\n)description:\s*(.+)/.exec(fm[1])?.[1];
  if (nom !== s) ok(false, `nom ≠ dossier`, `${s} vs ${nom}`);
  if (!desc || desc.trim().length < 20) ok(false, `description trop courte`, s);
  // Le dialogue « Téléverser un plugin » de Claude Desktop refuse tout zip dont
  // une description porte un chevron, flèches comprises, sans que rien d'autre
  // ne le signale.
  if (desc && /[<>]/.test(desc)) ok(false, `chevron dans la description (Claude Desktop refuse le zip)`, s);
  // Un « : » ou un « # » dans une valeur sans guillemets n'est pas du YAML : une IA stricte
  // ne lit pas l'en-tête, et Claude Desktop réécrit le fichier au téléversement.
  if (desc && !/^["']/.test(desc) && /:(\s|$)|\s#/.test(desc)) ok(false, "description à mettre entre guillemets", s);
}
console.log("  ok   frontmatters des 25 skills (nom = dossier, description, sans chevron)");

// ── 3. Chaque chemin ${CLAUDE_SKILL_DIR}/../../<x> référencé EXISTE ─────────
const refs = new Set();
for (const s of skills) {
  const t = readFileSync(join(skillsDir, s, "SKILL.md"), "utf8");
  for (const m of t.matchAll(/\$\{CLAUDE_SKILL_DIR\}\/\.\.\/\.\.\/([A-Za-z0-9_\-./]+)/g)) {
    refs.add(m[1]);
  }
}
let refsKo = 0;
for (const r of refs) {
  if (!existsSync(join(RACINE, r))) { refsKo++; ok(false, "référence morte", r); }
}
ok(refsKo === 0, `${refs.size} chemins référencés par les skills existent tous`);

// ── 4. Aucun chemin absolu (portabilité) ─────────────────────────────────────
let absolus = 0;
for (const s of skills) {
  const t = readFileSync(join(skillsDir, s, "SKILL.md"), "utf8");
  if (/[Cc]:[\\/](DEV|Users)/.test(t)) { absolus++; ok(false, "chemin absolu dans une skill", s); }
}
ok(absolus === 0, "aucun chemin absolu dans les skills");

// ── 5. Les scripts passent node --check ─────────────────────────────────────
function* scriptsDe(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* scriptsDe(p);
    else if (e.endsWith(".mjs")) yield p;
  }
}
const scripts = [...scriptsDe(join(RACINE, "scripts")), ...scriptsDe(join(RACINE, "tests"))];
for (const f of scripts) {
  try {
    execFileSync(process.execPath, ["--check", f], { stdio: "pipe" });
  } catch (e) {
    ok(false, "syntaxe", `${f.replace(RACINE, "")} : ${String(e.stderr).slice(0, 100)}`);
  }
}
ok(true, `syntaxe des ${scripts.length} scripts (node --check)`);

// ── 6. Typographie : cadratins et échappements bannis partout ───────────────
function* fichiers(dir) {
  for (const e of readdirSync(dir)) {
    if (e === ".git" || e === "node_modules") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* fichiers(p);
    else if (/\.(md|mjs|json)$/.test(e)) yield p;
  }
}
let typo = 0;
for (const f of fichiers(RACINE)) {
  const lignes = readFileSync(f, "utf8").split(/\r?\n/);
  lignes.forEach((l, i) => {
    // La classe de caractères du DÉTECTEUR (bd-lint) doit contenir ce qu'elle
    // bannit : c'est le mécanisme d'application, pas de la prose.
    const detecteur = l.includes("[—–]");
    if (!detecteur && /[—–]/.test(l)) { typo++; ok(false, "tiret cadratin", `${f.replace(RACINE, "")}:${i + 1}`); }
    if (/\\u[0-9a-fA-F]{4}/.test(l)) { typo++; ok(false, "échappement unicode", `${f.replace(RACINE, "")}:${i + 1}`); }
  });
}
ok(typo === 0, "typographie propre sur tout le dépôt (md, mjs, json)");

// ── 7. Le CLI documente ce qu'il implémente, et rien d'autre ────────────────
const cli = readFileSync(join(RACINE, "scripts/studio.mjs"), "utf8");
const bloc = cli.slice(cli.indexOf("const commandes = {"));
const implementees = new Set(
  [...bloc.matchAll(/^  (?:async )?(?:"([a-z-]+)"|([a-z-]+))\s*[:(]/gm)].map((m) => m[1] ?? m[2]),
);
const documentees = new Set(
  // Une commande commence par une lettre : les « -- » des séparateurs de
  // sections du bloc d'aide n'en sont pas.
  [...cli.matchAll(/^\/\/   ([a-z][a-z-]*) /gm)].map((m) => m[1]),
);
const nonDoc = [...implementees].filter((c) => !documentees.has(c));
const fantomes = [...documentees].filter((c) => !implementees.has(c));
ok(nonDoc.length === 0, "toute commande implémentée est documentée", nonDoc.join(", ") || `${implementees.size} commandes`);
ok(fantomes.length === 0, "aucune commande documentée sans implémentation", fantomes.join(", "));

// ── 8. Les grilles de juges portent le format strict ────────────────────────
const juges = readdirSync(join(RACINE, "templates/juges")).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
ok(juges.length === 12, "12 grilles de juges", juges.join(", "));
const commun = readFileSync(join(RACINE, "templates/juges/_commun.md"), "utf8");
ok(/SCORES:/.test(commun) && /VERDICT:/.test(commun), "la grille commune porte le format parsable");
// Le juge lettrage a son propre verdict et sa procédure des visages.
const lettrage = readFileSync(join(RACINE, "templates/juges/lettrage.md"), "utf8");
ok(/VALIDER \| AJUSTER \| REFAIRE/.test(lettrage), "le juge lettrage porte son verdict propre");
ok(/Ce que recouvre chaque bulle/.test(lettrage), "le juge lettrage exige le relevé des visages");

// ── 9. Ce que les skills demandent au CLI existe ────────────────────────────
// Chaque appel `studio.mjs" <commande> --option` (ou `"$S" <commande>`) écrit
// dans une skill ou un gabarit doit nommer une commande implémentée, et des
// options que le CLI lit vraiment : une option citée et jamais lue est
// ignorée en silence, et la skill croit avoir demandé ce qu'elle n'a pas eu.
function* textesDuMetier() {
  for (const s of skills) yield [`skills/${s}/SKILL.md`, readFileSync(join(skillsDir, s, "SKILL.md"), "utf8")];
  for (const f of fichiers(join(RACINE, "templates"))) {
    if (f.endsWith(".md")) yield [f.slice(RACINE.length + 1).split("\\").join("/"), readFileSync(f, "utf8")];
  }
}
// Lue directement (`o.option`), ou par son nom (`o["option"]`, `texteDe("option", ...)`).
const optionLue = (opt) => cli.includes(`"${opt}"`) || new RegExp(`\\bo\\.${opt}\\b`).test(cli);
let appels = 0;
let appelsKo = 0;
for (const [nom, texte] of textesDuMetier()) {
  for (const m of texte.matchAll(/(?:studio\.mjs"|"\$S")[ \t]+([a-z][a-z-]*)([^\n`]*)/g)) {
    appels++;
    const [, commandeCitee, suite] = m;
    if (!implementees.has(commandeCitee)) {
      appelsKo++;
      ok(false, "commande citée mais absente du CLI", `${nom} : ${commandeCitee}`);
      continue;
    }
    for (const option of suite.matchAll(/--([a-z][a-z-]*)/g)) {
      if (!optionLue(option[1])) {
        appelsKo++;
        ok(false, "option citée mais jamais lue par le CLI", `${nom} : ${commandeCitee} --${option[1]}`);
      }
    }
  }
}
ok(appelsKo === 0, `${appels} appels au CLI dans les skills et gabarits : commandes et options existent`);

// ── 10. Les restes d'anciennes versions ne reviennent pas ───────────────────
// Chaque motif a déjà égaré quelqu'un : le tuto en onze étapes, des options
// retirées, l'ancien cadre de génération, Mon compte sans son onglet.
const PERIMES = [
  [/sur 11\b/, "le tuto en onze étapes (il en a quatre)"],
  [/--dialogue-mode/, "l'option --dialogue-mode (retirée : l'atelier impose le lettrage posé)"],
  [/--sans-pages-de-garde|pages de garde/, "les pages de garde du master (retirées de l'atelier)"],
  [/prompt_template/, "l'ancien cadre de génération (la DA vit dans son entrée de style)"],
  [/app\.studio-entremondes\.fr\/compte(?!\?onglet=)/, "Mon compte sans son onglet (jetons et clés : ?onglet=cles)"],
  [/`_toile`/, "la skill _toile (devenue _recit : le fil et l'établi)"],
  [/sur\s+(la|une)\s+Toile|la Corbeille du rail/, "la Toile comme lieu de travail (c'est le fil du récit, ou l'établi)"],
  [/"ancre"\s*:/, "une ancre de lot (l'atelier place tout, un agent ne donne jamais de positions)"],
  // L'atelier de création et la direction artistique (15/11/2026).
  [/jugée?s? dans la planche contact/, "des pistes ou des personnages jugés dans la planche contact (ils vivent dans l'atelier de création)"],
  [/À juger/, "le bloc « À juger » (l'élément s'ouvre sur son étape, les propositions par les pastilles)"],
  [/planches? de style/i, "la planche de style (c'est la direction artistique principale et ses images de référence)"],
  [/Prompt de style/, "le Prompt de style (le texte de la direction artistique)"],
  [/promote-image[^\n]*--style/, "promote-image --style (crée une DA de plus ; garder une image : --entry <DA> --etoile)"],
  [/vue=atelier|vue atelier/, "?vue=atelier (sans effet : l'atelier de création est la seule vue de l'univers)"],
  [/quatre temps/, "les quatre temps (le métier en compte cinq : fondation, univers, scénario, dialogues, production)"],
  [/onglets?[^.\n]*\bStyle\b/, "l'onglet Style (devenu Direction artistique)"],
  [/promote-image[^\n]*\n(?:[^\n]*\n)?[^\n]*"\$S" star /, "promote-image suivi de star (l'étoile est déjà posée : star la retirerait)"],
  // La direction artistique ne montre plus aucune image de catalogue (10/12/2026) : un texte qui
  // annonce une galerie de profils en images est périmé. Les profils de
  // templates/profils-graphiques.md ne font plus que préremplir le texte.
  [/montre (?:dix|onze)\b|(?:dix|onze) (?:images de profils?|profils en images?)/, "une galerie d'images de profils (l'atelier n'en montre plus aucune : les profils du gabarit ne font que préremplir le texte de la direction artistique)"],
];
// Les anciens noms de commande (les skills-relais sont retirées depuis la
// 0.16.0) : plus aucun texte ne doit y renvoyer.
const ANCIENNES = [
  [/\/bd-personnages\b/, "/bd-personnages (devenu /bd-perso)"],
  [/\/bd-design\b/, "/bd-design (devenu /bd-perso, /bd-decors, /bd-planche-test)"],
];
let perimes = 0;
// Le README et l'aide du CLI se lisent aussi : on y renvoie les gens.
const aideCli = readFileSync(join(RACINE, "scripts/studio.mjs"), "utf8")
  .split(/\r?\n/)
  .filter((l) => l.startsWith("//"))
  .join("\n");
for (const [nom, texte] of [
  ...textesDuMetier(),
  ["README.md", readFileSync(join(RACINE, "README.md"), "utf8")],
  ["scripts/studio.mjs (aide)", aideCli],
]) {
  for (const [motif, quoi] of PERIMES) {
    if (motif.test(texte)) {
      perimes++;
      ok(false, "passage périmé", `${nom} : ${quoi}`);
    }
  }
  for (const [motif, quoi] of ANCIENNES) {
    if (motif.test(texte)) {
      perimes++;
      ok(false, "ancienne commande", `${nom} : ${quoi}`);
    }
  }
}
ok(perimes === 0, "aucun passage périmé connu dans les skills et gabarits");

// Aucune skill ne s'accorde de droits d'office (allowed-tools) : SECURITY.md
// le promet, et un `Bash(curl:*)` approuvé d'avance laisserait passer tout
// envoi le jour où un contenu tromperait l'agent (relecture de Bastien, 18/11/2026).
const avecDroits = skills.filter((d) => /^allowed-tools:/m.test(readFileSync(join(RACINE, "skills", d, "SKILL.md"), "utf8")));
ok(avecDroits.length === 0, "aucune skill ne s'accorde de droits d'office", avecDroits.join(", "));

// ── La clé de publication embarquée est celle que publie SECURITY.md ───────
// /update-hyperbd vérifie la signature de chaque archive contre ce fichier, tel que la
// version installée le porte : une clé qui dériverait de celle de SECURITY.md ferait
// refuser toutes les mises à jour, ou en accepter d'une clé que personne n'a annoncée.
{
  const fSignataires = join(RACINE, "scripts/update/allowed_signers");
  ok(existsSync(fSignataires), "la clé publique de publication est dans le dépôt", "scripts/update/allowed_signers");
  if (existsSync(fSignataires)) {
    const securite = readFileSync(join(RACINE, "SECURITY.md"), "utf8");
    const publiee = /^ssh-ed25519 (AAAA[0-9A-Za-z+/=]+) hypervibe-release-signing\r?$/m.exec(securite)?.[1] ?? null;
    const lignes = readFileSync(fSignataires, "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    const m = lignes.length === 1 ? /^hyperbd-release namespaces="file" ssh-ed25519 (AAAA[0-9A-Za-z+/=]+)(?: \S+)?$/.exec(lignes[0]) : null;
    ok(m !== null, "allowed_signers : une seule clé, principal hyperbd-release, espace « file »", lignes.join(" | ").slice(0, 160));
    ok(publiee !== null && m?.[1] === publiee, "la clé embarquée est celle de SECURITY.md", publiee ? "" : "aucune clé ssh-ed25519 dans SECURITY.md");
    // Le principal et l'espace que lit le code sont ceux du fichier.
    const sig = readFileSync(join(RACINE, "scripts/update/signature.mjs"), "utf8");
    ok(/PRINCIPAL = "hyperbd-release"/.test(sig) && /ESPACE = "file"/.test(sig), "signature.mjs vérifie le principal et l'espace du fichier");
  }
}

// ── La mise à jour : ce qu'elle promet selon l'endroit où vit le plugin ────
// Une vraie installation, dans des dossiers jetables (tests/recette-place.mjs),
// signature comprise : une clé jetable signe, une archive modifiée est refusée.
const recettePlace = spawnSync(process.execPath, [join(RACINE, "tests/recette-place.mjs")], { encoding: "utf8" });
if (recettePlace.status !== 0) console.log(recettePlace.stdout + recettePlace.stderr);
ok(recettePlace.status === 0, "la mise à jour ne promet une sauvegarde que là où elle dure, et n'installe que ce qui est signé");

// ── Le client, contre un faux atelier local (tests/recette-client.mjs) ────
// Ce que le client envoie ou refuse d'envoyer, sans réseau et sans dépense.
const recetteClient = spawnSync(process.execPath, [join(RACINE, "tests/recette-client.mjs")], { encoding: "utf8" });
if (recetteClient.status !== 0) console.log(recetteClient.stdout + recetteClient.stderr);
ok(recetteClient.status === 0, "le client envoie ce qu'il doit (couverture, rangement des lots, options retirées)");

console.log(`\n${echecs === 0 ? "STATIQUE : tout tient." : `STATIQUE : ${echecs} échec(s).`}`);
process.exitCode = echecs ? 1 : 0;
