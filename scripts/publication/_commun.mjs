// _commun.mjs : ce que les scripts de publication d'HyperBD partagent.
//
// Ces scripts sont ceux de l'auteur : la fiche de publication (PUBLICATION.md) les appelle,
// un par étape, après que l'archive a été construite. Ils restent dans le dépôt et ne
// partent jamais dans l'archive (`.harnessignore`). Aucun ne porte de secret ni de chemin
// propre à un poste : ce qui est propre à l'auteur (sa clé publique, le moteur de conversion,
// le fichier d'environnement de l'atelier) lui est donné en option par la fiche.
//
// Chacun a un mode à blanc (`--a-blanc`) : il dit ce qu'il ferait et ce qu'il constate,
// sans rien écrire, sans rien signer, sans rien publier. Les lectures qu'il fait alors
// (une page publique, l'état d'une release) ne changent rien nulle part.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

/** La racine du dépôt (ce fichier vit dans scripts/publication/). */
export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const PLUGIN = "hyperbd";
export const ATELIER = "https://app.studio-entremondes.fr";
export const CIBLES = ["codex", "opencode", "antigravity", "vibe"];
export const AGENT = "hyperbd-publication";

/** Les options d'une ligne de commande : `--nom valeur`, ou `--drapeau` seul. */
export function lireOptions(argv = process.argv.slice(2), drapeaux = []) {
  const seuls = new Set(["a-blanc", ...drapeaux]);
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      o._.push(a);
      continue;
    }
    const nom = a.slice(2);
    if (seuls.has(nom) || argv[i + 1] === undefined || argv[i + 1].startsWith("--")) o[nom] = true;
    else o[nom] = argv[++i];
  }
  return o;
}

/** La réponse d'un script : un objet JSON, et son code de sortie. */
export function rendre(objet, code = 0) {
  process.stdout.write(JSON.stringify(objet, null, 2) + "\n");
  process.exitCode = code;
}

/** Un chemin donné en option : `~` y vaut le dossier personnel, quel que soit le shell. */
export function chemin(p) {
  const s = String(p ?? "");
  if (s === "~") return homedir();
  if (s.startsWith("~/") || s.startsWith("~\\")) return path.join(homedir(), s.slice(2));
  return path.resolve(s);
}

export const empreinte = (fichier) => createHash("sha256").update(readFileSync(fichier)).digest("hex");

/** Les fichiers d'une archive zip : [{ nom, contenu }]. Sans dépendance, comme l'archiveur. */
export function lireArchive(fichier) {
  const buf = readFileSync(fichier);
  let fin = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      fin = i;
      break;
    }
  }
  if (fin < 0) throw new Error(`archive illisible : ${fichier}`);
  const nombre = buf.readUInt16LE(fin + 10);
  let p = buf.readUInt32LE(fin + 16);
  const fichiers = [];
  for (let i = 0; i < nombre; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("répertoire d'archive corrompu");
    const methode = buf.readUInt16LE(p + 10);
    const tailleComp = buf.readUInt32LE(p + 20);
    const lNom = buf.readUInt16LE(p + 28);
    const lExtra = buf.readUInt16LE(p + 30);
    const lComm = buf.readUInt16LE(p + 32);
    const decalage = buf.readUInt32LE(p + 42);
    const nom = buf.toString("utf8", p + 46, p + 46 + lNom);
    p += 46 + lNom + lExtra + lComm;
    if (nom.endsWith("/")) continue;
    const debut = decalage + 30 + buf.readUInt16LE(decalage + 26) + buf.readUInt16LE(decalage + 28);
    const brut = buf.subarray(debut, debut + tailleComp);
    if (methode !== 0 && methode !== 8) throw new Error(`compression non gérée : ${nom}`);
    fichiers.push({ nom, contenu: methode === 0 ? Buffer.from(brut) : inflateRawSync(brut) });
  }
  return fichiers;
}

/**
 * Ce qu'une archive d'HyperBD dit d'elle-même : la version est lue dans l'archive, jamais
 * devinée d'après son nom. Refuse une archive qui n'est pas celle d'HyperBD.
 */
export function decrireArchive(fichier) {
  if (!existsSync(fichier)) throw new Error(`Archive absente : ${fichier}`);
  const fichiers = lireArchive(fichier);
  const manifeste = fichiers.find((f) => f.nom === `${PLUGIN}/.claude-plugin/plugin.json`);
  if (!manifeste) throw new Error(`Cette archive n'a pas de ${PLUGIN}/.claude-plugin/plugin.json : ce n'est pas une archive d'HyperBD construite par scripts/empaqueter.mjs.`);
  const plugin = JSON.parse(manifeste.contenu.toString("utf8"));
  if (plugin.name !== PLUGIN) throw new Error(`Cette archive est celle de « ${plugin.name} », pas d'HyperBD.`);
  if (!/^\d+\.\d+\.\d+$/.test(String(plugin.version))) throw new Error(`Version illisible dans l'archive : ${plugin.version}`);
  const attendu = `${PLUGIN}-v${plugin.version}.zip`;
  if (path.basename(fichier) !== attendu) throw new Error(`L'archive de la version ${plugin.version} s'appelle ${attendu}, pas ${path.basename(fichier)} : c'est sous ce nom que la release et l'atelier la servent.`);
  return { fichier: path.resolve(fichier), version: plugin.version, fichiers: fichiers.length, sha256: empreinte(fichier) };
}

/** Les quatre archives des autres assistants, à côté de l'archive : hyperbd-v<version>-<assistant>.zip. */
export const archivesPortees = (archive, version) => CIBLES.map((cible) => ({ cible, fichier: path.join(path.dirname(archive), `${PLUGIN}-v${version}-${cible}.zip`) }));

/** Le dépôt GitHub, tel que le manifeste du plugin le nomme : « compte/nom ». */
export function depot() {
  const adresse = JSON.parse(readFileSync(path.join(RACINE, ".claude-plugin", "plugin.json"), "utf8")).repository ?? "";
  const m = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?\/?$/.exec(adresse);
  if (!m) throw new Error("Le manifeste du plugin ne nomme pas son dépôt GitHub (repository).");
  return m[1];
}

/**
 * L'entrée du journal d'une version, son titre compris (« ## 0.18.0 (2026-12-10) », le format
 * que l'export écrit), telle qu'elle part dans les notes de la release et vers l'atelier.
 */
export function entreeDuJournal(version) {
  const lignes = readFileSync(path.join(RACINE, "CHANGELOG.md"), "utf8").replace(/\r\n/g, "\n").split("\n");
  const debut = lignes.findIndex((l) => new RegExp(`^## ${version.replace(/\./g, "\\.")}(?:\\s|$)`).test(l));
  if (debut < 0) return null;
  let fin = lignes.findIndex((l, i) => i > debut && /^## /.test(l));
  if (fin < 0) fin = lignes.length;
  return lignes.slice(debut, fin).join("\n").trim();
}

/** Les adresses publiques d'une version : ce que la release sert, et sa page. */
export const adresses = (version) => {
  const base = `https://github.com/${depot()}/releases`;
  return {
    archive: `${base}/download/v${version}/${PLUGIN}-v${version}.zip`,
    signature: `${base}/download/v${version}/${PLUGIN}-v${version}.zip.sig`,
    signaturePortee: (cible) => `${base}/download/v${version}/${PLUGIN}-v${version}-${cible}.zip.sig`,
    release: `${base}/tag/v${version}`,
  };
};
