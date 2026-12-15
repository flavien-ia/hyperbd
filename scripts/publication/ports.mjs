#!/usr/bin/env node
// ports.mjs : les archives d'HyperBD pour Codex, OpenCode, Antigravity et Mistral Vibe,
// construites à la publication, à partir de l'archive qui vient d'être signée. Elles sont
// ensuite signées par la même clé (signer.mjs --ports) et jointes à la release : une
// archive convertie se vérifie alors comme l'archive d'origine, par la clé que porte la
// version déjà installée.
//
//   node scripts/publication/ports.mjs --zip <hyperbd-vX.Y.Z.zip> --out <dossier> --moteur <dossier de claude-plugin-port> [--a-blanc]
//
// Sortie : un objet JSON, une entrée par assistant (fichier, empreinte, nombre de
// fichiers, avertissements du moteur). Code 0 si tout est construit sans avertissement,
// 1 sinon. Un avertissement (une ancre de Claude Code restée dans un fichier, une skill
// exclue encore citée) se lit avant de signer : on ne signe jamais une archive qu'on n'a
// pas comprise.
//
// Le harnais ne connaît pas ses ports : ce qui est propre à un assistant vit dans le
// moteur de conversion (claude-plugin-port, dont l'auteur donne le dossier par --moteur)
// et ici, côté publication. Ce script pose la seule chose que le moteur ne peut pas
// écrire : la mise à jour du port (skill et script), qui retélécharge la variante du même
// assistant et vérifie sa signature.
//
// `--a-blanc` : les quatre archives sont construites en mémoire, rien n'est écrit. Le
// script rend ce qu'il aurait écrit (nom, empreinte, taille, avertissements).
//
// Ce script a vécu jusqu'au 10 décembre 2026 dans la skill d'export propre à HyperBD
// (construire-ports.mjs) : il est repris ici tel quel, pour que la fiche de publication
// l'appelle.

import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { crc32, deflateRawSync, inflateRawSync } from "node:zlib";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const arg = (nom, defaut = null) => {
  const i = args.indexOf(nom);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : defaut;
};
const rendre = (objet, code = 0) => {
  process.stdout.write(JSON.stringify(objet, null, 2) + "\n");
  process.exitCode = code;
};

const PLUGIN = "hyperbd";
const NOM = "HyperBD";
const DEPOT = "flavien-ia/hyperbd";
const ATELIER = "https://app.studio-entremondes.fr";
const MISE_A_JOUR = "update-hyperbd";
const DEPART = "start-hyperbd";
const CIBLES = ["codex", "opencode", "antigravity", "vibe"];
const NOM_CIBLE = { codex: "Codex", opencode: "OpenCode", antigravity: "Antigravity", vibe: "Mistral Vibe" };

// ── Lire et écrire une archive, sans dépendance ─────────────────────────────

function lireArchive(buf) {
  let fin = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 66000); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
  }
  if (fin < 0) throw new Error("archive illisible");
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

/** Une archive deflate, aux dates fixes : les mêmes fichiers donnent les mêmes octets. */
function ecrireArchive(fichiers) {
  const locaux = [];
  const centraux = [];
  let decalage = 0;
  const heure = 0;
  const jour = ((2026 - 1980) << 9) | (1 << 5) | 1;
  for (const f of [...fichiers].sort((a, b) => (a.nom < b.nom ? -1 : a.nom > b.nom ? 1 : 0))) {
    const nom = Buffer.from(f.nom, "utf8");
    const brut = Buffer.isBuffer(f.contenu) ? f.contenu : Buffer.from(f.contenu);
    const comp = deflateRawSync(brut, { level: 9 });
    const somme = crc32(brut) >>> 0;
    const tete = Buffer.alloc(30);
    tete.writeUInt32LE(0x04034b50, 0);
    tete.writeUInt16LE(20, 4);
    tete.writeUInt16LE(0x0800, 6); // noms en UTF-8
    tete.writeUInt16LE(8, 8);
    tete.writeUInt16LE(heure, 10);
    tete.writeUInt16LE(jour, 12);
    tete.writeUInt32LE(somme, 14);
    tete.writeUInt32LE(comp.length, 18);
    tete.writeUInt32LE(brut.length, 22);
    tete.writeUInt16LE(nom.length, 26);
    locaux.push(tete, nom, comp);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(8, 10);
    central.writeUInt16LE(heure, 12);
    central.writeUInt16LE(jour, 14);
    central.writeUInt32LE(somme, 16);
    central.writeUInt32LE(comp.length, 20);
    central.writeUInt32LE(brut.length, 24);
    central.writeUInt16LE(nom.length, 28);
    central.writeUInt32LE(decalage, 42);
    centraux.push(central, nom);
    decalage += 30 + nom.length + comp.length;
  }
  const repertoire = Buffer.concat(centraux);
  const fin = Buffer.alloc(22);
  fin.writeUInt32LE(0x06054b50, 0);
  fin.writeUInt16LE(centraux.length / 2, 8);
  fin.writeUInt16LE(centraux.length / 2, 10);
  fin.writeUInt32LE(repertoire.length, 12);
  fin.writeUInt32LE(decalage, 16);
  return Buffer.concat([...locaux, repertoire, fin]);
}

// ── Ce que le port dit à la personne ────────────────────────────────────────

const commande = (cible, skill) => (cible === "vibe" ? `/${PLUGIN}:${skill}` : `/${skill}`);

const DESTINATION = {
  codex: "votre dossier utilisateur (celui qui contient Documents et Téléchargements)",
  opencode: "le dossier de configuration d'OpenCode : `.config/opencode` dans votre dossier utilisateur",
  antigravity: "le dossier de configuration d'Antigravity : `.gemini/config` dans votre dossier utilisateur",
  vibe: "le dossier de Mistral Vibe : `.vibe` dans votre dossier utilisateur",
};

// Le groupe Read|Grep|Glob que le Harness Creator pose devant guard-forbidden (un interdit sur un
// fichier vaut aussi pour le lire). Codex ne lance aucun garde-fou avant ces outils, Mistral Vibe aucun
// avant Glob : c'est une limite de l'assistant, dite dans la notice et dans la réponse
// (readsUnguarded), pas un défaut. Règle reprise du ports.mjs du Creator (commit 77f924d) : seul ce
// groupe-là est reconnu, tout autre groupe qui nomme ces outils garde son avertissement.
const OUTILS_DE_LECTURE = new Set(["Read", "Grep", "Glob"]);
const NON_ACCROCHE = /^hooks: (.+?) does not hook (.+?); matchers naming only those tools never fire there$/;

function lecturesDuGardeFou(fichiers) {
  const texte = (chemin) => {
    const f = fichiers.find((x) => x.path === chemin);
    return f && typeof f.content === "string" ? f.content : "";
  };
  const notres = new Set();
  const autres = new Set();
  try {
    for (const liste of Object.values(JSON.parse(texte("hooks/hooks.json")).hooks ?? {})) {
      for (const g of Array.isArray(liste) ? liste : []) {
        const outils = typeof g?.matcher === "string" ? g.matcher.split("|").filter((t) => OUTILS_DE_LECTURE.has(t)) : [];
        const pose = g?.matcher === "Read|Grep|Glob" && Array.isArray(g.hooks) && g.hooks.length > 0 && g.hooks.every((h) => /[\\/]hooks[\\/]guard-forbidden\.mjs/.test(String(h?.command ?? "")));
        for (const t of outils) (pose ? notres : autres).add(t);
        // Un matcher écrit en motif peut les nommer aussi.
        if (typeof g?.matcher === "string" && !/^[\w|]*$/.test(g.matcher) && /Read|Grep|Glob/.test(g.matcher)) for (const t of OUTILS_DE_LECTURE) autres.add(t);
      }
    }
  } catch {}
  const taisables = new Set([...notres].filter((t) => !autres.has(t)));
  // La notice ne parle d'un interdit sur un fichier que si le manifest en porte un.
  const surUnFichier = /^\|[^|\n]*\|\s*guard-forbidden\s*\|\s*chemin\s*\|/m.test(texte("MANIFEST.md"));
  return { taisables, surUnFichier };
}

function trierAvertissements(avertissements, taisables) {
  const gardes = [];
  const nonGardes = [];
  for (const a of avertissements) {
    const m = NON_ACCROCHE.exec(a);
    if (!m) {
      gardes.push(a);
      continue;
    }
    const outils = m[2].split(/,\s*/);
    nonGardes.push(...outils.filter((t) => taisables.has(t)));
    const reste = outils.filter((t) => !taisables.has(t));
    if (reste.length) gardes.push(`hooks: ${m[1]} does not hook ${reste.join(", ")}; matchers naming only those tools never fire there`);
  }
  return { gardes, nonGardes };
}

function phraseLimite(cible, nonGardes) {
  const quoi = { Read: "sa lecture", Grep: "une recherche dans son contenu", Glob: "une recherche de fichiers par motif" };
  const noms = ["Read", "Grep", "Glob"].filter((t) => nonGardes.includes(t));
  const liste = noms.map((t) => quoi[t]);
  const enumeration = liste.length > 1 ? `${liste.slice(0, -1).join(", ")} ni ${liste[liste.length - 1]}` : liste[0];
  const encore = nonGardes.includes("Read") ? "l'écrire et pour les commandes" : "le lire, l'écrire et pour les commandes";
  return `- Dans cet assistant, un interdit posé sur un fichier ne vaut pas pour ${enumeration} : ${NOM_CIBLE[cible]} ne lance aucun garde-fou avant ${noms.join(", ")}. Il vaut toujours pour ${encore}.`;
}

function notice(cible, version, nonGardes = []) {
  const ou = DESTINATION[cible];
  const lancer = commande(cible, DEPART);
  const etapes = {
    codex: [
      `1. Placez le dossier \`plugins\` de cette archive dans ${ou}. Vous devez obtenir \`plugins/${PLUGIN}\` directement dans votre dossier utilisateur.`,
      `2. Placez aussi le dossier \`.agents\` au même endroit (il déclare le plugin auprès de Codex). Si vous avez déjà un fichier \`.agents/plugins/marketplace.json\`, gardez le vôtre et ajoutez-y l'entrée \`${PLUGIN}\` de celui-ci.`,
      `3. Dans Codex, tapez \`/plugins\`, ouvrez « Personal » et installez « ${PLUGIN} ». En ligne de commande : \`codex plugin add ${PLUGIN}@personal\`.`,
      `4. Ouvrez un nouveau fil et tapez \`${lancer}\`.`,
    ],
    opencode: [
      `1. Placez le contenu de cette archive dans ${ou}. Vous devez obtenir \`skills/${PLUGIN}\` directement dans ce dossier.`,
      `2. Ouvrez une nouvelle session OpenCode et tapez \`${lancer}\`.`,
    ],
    antigravity: [
      `1. Placez le dossier \`plugins\` de cette archive dans ${ou}. Vous devez obtenir \`.gemini/config/plugins/${PLUGIN}\` dans votre dossier utilisateur. Si le dossier \`plugins\` existe déjà, ajoutez-y simplement \`${PLUGIN}\`.`,
      "2. Fermez complètement Antigravity, puis rouvrez-le : il ne découvre un nouveau plugin qu'au démarrage.",
      `3. Ouvrez une nouvelle conversation et tapez \`${lancer}\`.`,
    ],
    vibe: [
      `1. Placez le dossier \`plugins\` de cette archive dans ${ou}. Vous devez obtenir \`.vibe/plugins/${PLUGIN}\` dans votre dossier utilisateur. Si le dossier \`plugins\` existe déjà, ajoutez-y simplement \`${PLUGIN}\`.`,
      "2. Dans Vibe, tapez `/reload-plugins` (ou relancez-le) : il charge le plugin sans redémarrage, et `/plugins` le liste.",
      `3. Chaque commande du harnais porte son nom : tapez \`${lancer}\`.`,
    ],
  };
  return [
    `# ${NOM} ${version} pour ${NOM_CIBLE[cible]}`,
    "",
    `Archive construite à la publication de la version ${version}, avec le moteur de conversion claude-plugin-port, et signée par la clé de publication d'${NOM}.`,
    "Un assistant peut suivre ces étapes à votre place : collez-lui ce fichier.",
    "",
    "## Installation",
    "",
    ...etapes[cible],
    "",
    "## À savoir",
    "",
    `- Le harnais a été écrit et éprouvé dans Claude Code. Cette version pour ${NOM_CIBLE[cible]} en est une conversion : les commandes sont les mêmes, mais elle n'a pas été éprouvée de bout en bout sur cet assistant.`,
    "- Les étapes qui confient un jugement à un sous-agent (relire une planche à l'aveugle) dépendent de ce que l'assistant sait lancer. Quand il ne peut pas, il le dit.",
    ...(nonGardes.length ? [phraseLimite(cible, nonGardes)] : []),
    `- La mise à jour se fait par \`${commande(cible, MISE_A_JOUR)}\`, qui retélécharge cette même variante et vérifie sa signature.`,
    `- Vérifier cette archive à la main : sa signature est publiée à côté d'elle sur https://github.com/${DEPOT}/releases (fichier \`.zip.sig\`), la clé est dans SECURITY.md.`,
    "",
    `Documentation : ${ATELIER}/documentation/${PLUGIN}`,
    "",
  ].join("\n");
}

function skillMiseAJour(cible, racine) {
  const outil = NOM_CIBLE[cible];
  const script = `node "${racine}/scripts/update/${MISE_A_JOUR}.mjs"`;
  const relancer = {
    codex: "ouvre un nouveau fil Codex",
    opencode: "ouvre une nouvelle session OpenCode",
    antigravity: "ferme complètement Antigravity et rouvre-le",
    vibe: "tape `/reload-plugins` dans Vibe, ou relance-le,",
  };
  return [
    "---",
    `name: ${MISE_A_JOUR}`,
    `description: Met le plugin ${NOM} installé dans ${outil} à jour vers la dernière version publiée. Vérifie la version publiée, télécharge l'archive convertie pour ${outil}, contrôle sa signature et l'installe en place, l'ancienne version gardée de côté. Utiliser quand la personne dit « ${commande(cible, MISE_A_JOUR)} », « mets à jour ${NOM} », « y a-t-il une nouvelle version ? », ou demande si son plugin est à jour.`,
    "---",
    "",
    `# Mettre ${NOM} à jour (${outil})`,
    "",
    `Cette copie de ${NOM} est la version convertie pour ${outil}. Elle se met à jour depuis l'archive convertie pour ${outil}, jamais depuis celle de Claude Code : les deux ne sont pas rangées de la même façon, et la mauvaise casserait cette installation. Le script ci-dessous sait laquelle demander.`,
    "",
    "## Communication",
    "",
    "- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français).",
    "- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).",
    "- Parle un langage simple et concret. N'expose jamais de nom de script ni de chemin interne : « je vérifie s'il existe une version plus récente », « je remplace les fichiers du plugin ».",
    "",
    "## Étape 1 : vérifier",
    "",
    "```bash",
    `${script} check`,
    "```",
    "",
    "Lis le JSON :",
    "",
    "- `offline: true` : « Je n'arrive pas à joindre l'atelier pour l'instant, réessaie un peu plus tard. » **STOP.**",
    "- `installable: false` : cette copie n'est pas là où l'archive l'installe (`expectedDir`) ; la remplacer d'ici poserait une seconde copie à côté de celle qui tourne. Dis-le simplement et donne la page de `pageGuide` pour la mettre à jour à la main. **STOP.**",
    "- `updateAvailable: false` : « Ton plugin est déjà à jour (version `localVersion`). » **STOP.**",
    "- `updateAvailable: true` : annonce « Une nouvelle version est disponible : `publishedVersion` (tu as la `localVersion`). Je la télécharge et je l'installe ? » Attends le oui.",
    "",
    "## Étape 2 : télécharger",
    "",
    "```bash",
    `${script} download`,
    "```",
    "",
    "Le JSON donne `file`, `signatureFile`, `version`, `files`, `sha256` et `signatureVerified`.",
    "",
    `**Le téléchargement se vérifie tout seul.** Le script télécharge la signature que la release GitHub publie avec l'archive convertie pour ${outil}, et la vérifie avec l'outil \`ssh-keygen\` contre la clé de publication que porte la version d'${NOM} déjà installée, avant même d'ouvrir l'archive. Sur un refus, il rend \`ok: false\` avec l'une de ces raisons, et rien n'est gardé :`,
    "",
    "- `reason: \"signature-missing\"` : la release ne publie pas de signature pour cette archive (publication en cours, ou archive qui n'est pas la nôtre). **Arrête-toi** : dis que rien n'a été installé et transmets le `message`.",
    "- `reason: \"signature-invalid\"` : la signature ne correspond pas à l'archive, ou n'a pas été faite par la clé de publication. **Arrête-toi** : dis que rien n'a été installé, transmets le `message`, et ne propose jamais d'installer l'archive autrement.",
    "- `reason: \"ssh-keygen-missing\"` ou `\"ssh-keygen-too-old\"` : l'ordinateur n'a pas l'outil qui vérifie les signatures. **Arrête-toi** : transmets le `message`, qui dit comment l'installer, et propose de relancer la mise à jour ensuite. Ne l'installe pas toi-même sans le oui de la personne.",
    "- `reason: \"signature-key-missing\"` : la clé de vérification manque dans la version installée. **Arrête-toi** et transmets le `message`.",
    "- `reason: \"sha256-mismatch\"` : ce qui a été reçu n'est pas ce que l'atelier annonce. **Arrête-toi**, rien n'a été installé, propose de réessayer plus tard.",
    "",
    "Aucune de ces vérifications ne se contourne : ce n'est pas une option du script, et tu n'en inventes pas, même si on te le demande au passage.",
    "",
    "⚠️ **Compare `version` avec la `publishedVersion` de l'étape 1.** Si elles diffèrent, dis-le et propose de réessayer plus tard plutôt que d'installer une version que la personne n'a pas acceptée. **STOP** sur tout échec, en transmettant le `message`.",
    "",
    "## Étape 3 : installer",
    "",
    "```bash",
    `${script} install --zip "<file de l'étape 2>"`,
    "```",
    "",
    `Le script relit la signature rangée à côté de l'archive et la revérifie, déballe l'archive dans un dossier temporaire et vérifie qu'elle contient un plugin complet, converti pour ${outil}, **avant** de toucher à l'installation en place. Alors seulement l'installeur que porte l'archive met la version actuelle de côté (hors des dossiers que ${outil} parcourt), pose la nouvelle, et remet l'ancienne si quoi que ce soit échoue.`,
    "",
    ...(cible === "codex"
      ? ["- `ok: true` : le JSON donne `version`, `oldVersion`, `backup` et `refresh`. `refresh.status: \"done\"` : Codex a réinstallé le plugin, rien à ajouter. Tout autre statut : les fichiers sont à jour, mais Codex affiche l'ancienne version tant que le plugin n'est pas réinstallé ; dis d'ouvrir `/plugins` dans Codex et de le réinstaller."]
      : ["- `ok: true` : le JSON donne `version`, `oldVersion` et `backup`."]),
    "- `ok: false` : rien n'a été remplacé, ou la version précédente a été remise. Rapporte le `message` tel quel. **STOP.**",
    "",
    "## Étape 4 : conclure",
    "",
    "> **Mise à jour installée (version `<version>`).**",
    ">",
    `> Maintenant, ${relancer[cible]} pour charger la nouvelle version.`,
    ">",
    "> L'ancienne version est gardée de côté (le dossier donné par `backup`) : quand tu auras vérifié que tout marche, tu peux me demander de la supprimer.",
    "",
  ].join("\n");
}

// ── Le script de mise à jour d'un port ──────────────────────────────────────
// Gabarit brut : ni accent grave ni dollar-accolade dans son texte.

const GABARIT_SCRIPT = String.raw`#!/usr/bin/env node
// Mise a jour du plugin __NOM__ converti pour Codex, OpenCode, Antigravity ou Mistral Vibe.
//
// Ecrit a la publication dans les archives converties, a la place du script de
// Claude Code : celui-ci ne connait que le registre de Claude Code et ne sait
// poser que la variante Claude, qui casserait ce plugin. Ici, la variante du
// MEME outil est retelechargee, sa signature verifiee, puis elle est posee par
// l'installeur que l'archive embarque (claude-plugin-port).
//
// Chaque archive convertie est signee par la cle de publication, comme
// l'archive d'origine : la signature est publiee a cote d'elle sur la release
// GitHub, et verifiee ici avec la cle que porte la version DEJA INSTALLEE
// (scripts/update/allowed_signers, par signature.mjs). Pas de signature
// valide, pas d'installation.
//
//   node <script> check    [--plugin-dir DIR] [--home DIR]
//   node <script> download [--plugin-dir DIR] [--home DIR]
//   node <script> install  --zip FICHIER [--sig FICHIER.sig] [--plugin-dir DIR] [--home DIR] [--no-refresh]
//
// Sortie : un objet JSON. Codes : 0 = executee, 1 = erreur, 2 = reseau injoignable.

import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PLUGIN = "__PLUGIN__";
const NOM = "__NOM__";
const BASE = "__BASE__";
const DEPOT = "__DEPOT__";
const COURANTE = BASE + "/api/plugin/" + PLUGIN + "/current";
const TELECHARGEMENT = BASE + "/api/plugin/" + PLUGIN + "/download";
const EN_TETE_EMPREINTE = "x-plugin-sha256";
const TEMOIN = ".claude-plugin-to-codex.json";
const INSTALLEUR = ".claude-plugin-to-codex.install.mjs";
const AGENT = PLUGIN + "-update";
const TAILLE_MAX_SIGNATURE = 16 * 1024;

const CIBLES = {
  codex: { outil: "Codex", dossier: ["plugins", PLUGIN], archive: "plugins/" + PLUGIN },
  opencode: { outil: "OpenCode", dossier: [".config", "opencode", "skills", PLUGIN], archive: "skills/" + PLUGIN },
  antigravity: { outil: "Antigravity", dossier: [".gemini", "config", "plugins", PLUGIN], archive: "plugins/" + PLUGIN },
  vibe: { outil: "Mistral Vibe", dossier: [".vibe", "plugins", PLUGIN], archive: "plugins/" + PLUGIN },
};

function signatureGithub(version, cible) {
  return "https://github.com/" + DEPOT + "/releases/download/v" + version + "/" + PLUGIN + "-v" + version + "-" + cible + ".zip.sig";
}

const args = process.argv.slice(2);
const commande = args[0];
function arg(nom) {
  const i = args.indexOf(nom);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : null;
}
const HOME = arg("--home") ? path.resolve(arg("--home")) : homedir();
const DOSSIER_TRAVAIL = path.join(HOME, "." + PLUGIN, "updates");

// Jamais process.exit() : sous Windows, une sortie juste apres une reponse
// HTTPS avorte le processus avec un faux code.
function rendre(objet, code) {
  process.stdout.write(JSON.stringify(objet, null, 2) + "\n");
  process.exitCode = code || 0;
}
function lireJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}
function comparerVersions(a, b) {
  const na = String(a).split(".").map(function (n) { return parseInt(n, 10) || 0; });
  const nb = String(b).split(".").map(function (n) { return parseInt(n, 10) || 0; });
  for (let i = 0; i < 3; i++) {
    if ((na[i] || 0) > (nb[i] || 0)) return 1;
    if ((na[i] || 0) < (nb[i] || 0)) return -1;
  }
  return 0;
}
function memeChemin(a, b) {
  const x = path.resolve(a);
  const y = path.resolve(b);
  return process.platform === "win32" ? x.toLowerCase() === y.toLowerCase() : x === y;
}

function dossierPlugin() {
  const fourni = arg("--plugin-dir");
  if (fourni) return path.resolve(fourni);
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
}

/** L'etat du port : son outil, sa version, et s'il est la ou l'archive l'installe. */
function etat(pluginDir) {
  let temoin = null;
  try { temoin = lireJson(path.join(pluginDir, TEMOIN)); } catch (e) { temoin = null; }
  const cible = temoin && Object.prototype.hasOwnProperty.call(CIBLES, temoin.target) ? temoin.target : null;
  if (!cible) return null;
  let version = String(temoin.sourceVersion || "");
  if (!version) {
    try { version = String(lireJson(path.join(pluginDir, ".claude-plugin", "plugin.json")).version || ""); } catch (e) { version = "inconnue"; }
  }
  const attendu = path.join.apply(path, [HOME].concat(CIBLES[cible].dossier));
  return {
    mode: "port",
    target: cible,
    outil: CIBLES[cible].outil,
    localVersion: version,
    installable: memeChemin(pluginDir, attendu),
    expectedDir: attendu,
    pageGuide: BASE + "/documentation/" + PLUGIN,
  };
}

async function versionPubliee() {
  const reponse = await fetch(COURANTE, { headers: { "User-Agent": AGENT } });
  if (!reponse.ok) throw new Error("l'atelier a repondu " + reponse.status);
  const courante = await reponse.json();
  if (!courante || !courante.version) throw new Error("l'atelier n'annonce aucune version");
  return String(courante.version);
}

// --- La signature : verifiee par la version INSTALLEE, jamais par l'archive recue ---

/** Rend null si la signature est bonne, sinon le refus a renvoyer tel quel. */
async function controlerSignature(octets, signature) {
  let verifier;
  try {
    const module = await import(pathToFileURL(path.join(dossierPlugin(), "scripts", "update", "signature.mjs")).href);
    verifier = module.verifierSignature;
  } catch (e) {
    verifier = null;
  }
  if (typeof verifier !== "function") {
    return {
      ok: false,
      reason: "signature-key-missing",
      message: "Le verificateur de signature manque dans la version installee de " + NOM + ". Rien n'a ete installe. Reinstaller le plugin depuis " + BASE + "/documentation/" + PLUGIN + ".",
    };
  }
  const resultat = verifier(octets, signature);
  return resultat && resultat.ok ? null : resultat;
}

/** Le texte de la signature publiee pour cette archive, ou null si la release n'en a pas. */
async function telechargerSignature(version, cible) {
  const reponse = await fetch(signatureGithub(version, cible), { headers: { "User-Agent": AGENT } });
  if (!reponse.ok) return null;
  const texte = await reponse.text();
  return texte.length > TAILLE_MAX_SIGNATURE ? null : texte;
}

// --- Lecture d'archive zip, sans dependance ------------------------------

function lireArchive(buf) {
  let fin = -1;
  const plancher = Math.max(0, buf.length - 66000);
  for (let i = buf.length - 22; i >= plancher; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
  }
  if (fin < 0) throw new Error("archive illisible (fin de repertoire introuvable)");
  const nombre = buf.readUInt16LE(fin + 10);
  let p = buf.readUInt32LE(fin + 16);
  if (p === 0xffffffff) throw new Error("archive au format zip64, non geree");
  const entrees = [];
  for (let i = 0; i < nombre; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("repertoire d'archive corrompu");
    const methode = buf.readUInt16LE(p + 10);
    const tailleComp = buf.readUInt32LE(p + 20);
    const lNom = buf.readUInt16LE(p + 28);
    const lExtra = buf.readUInt16LE(p + 30);
    const lComm = buf.readUInt16LE(p + 32);
    const decalage = buf.readUInt32LE(p + 42);
    const nom = buf.toString("utf8", p + 46, p + 46 + lNom);
    entrees.push({ nom: nom, methode: methode, tailleComp: tailleComp, decalage: decalage });
    p += 46 + lNom + lExtra + lComm;
  }
  return entrees
    .filter(function (e) { return !e.nom.endsWith("/"); })
    .map(function (e) {
      if (buf.readUInt32LE(e.decalage) !== 0x04034b50) throw new Error("entree illisible : " + e.nom);
      const lNom = buf.readUInt16LE(e.decalage + 26);
      const lExtra = buf.readUInt16LE(e.decalage + 28);
      const debut = e.decalage + 30 + lNom + lExtra;
      const brut = buf.subarray(debut, debut + e.tailleComp);
      if (e.methode === 0) return { nom: e.nom, contenu: brut };
      if (e.methode === 8) return { nom: e.nom, contenu: inflateRawSync(brut, { maxOutputLength: 50 * 1024 * 1024 }) };
      throw new Error("compression non geree (" + e.methode + ") : " + e.nom);
    });
}

function extraire(entrees, destination) {
  for (const e of entrees) {
    // Une archive ne doit jamais pouvoir ecrire hors de sa destination.
    if (e.nom.includes("..") || path.isAbsolute(e.nom) || /^[A-Za-z]:/.test(e.nom)) {
      throw new Error("chemin refuse dans l'archive : " + e.nom);
    }
    const cible = path.join(destination, e.nom);
    mkdirSync(path.dirname(cible), { recursive: true });
    writeFileSync(cible, e.contenu);
  }
}

function cibleDeLArchive(entrees, racine) {
  const temoin = entrees.find(function (e) { return e.nom === racine + "/" + TEMOIN; });
  try {
    return temoin ? JSON.parse(temoin.contenu.toString("utf8")).target || null : null;
  } catch (e) {
    return null;
  }
}

// --- Commandes -------------------------------------------------------------

async function cmdCheck() {
  const pluginDir = dossierPlugin();
  const port = etat(pluginDir);
  if (!port) {
    return rendre({ ok: false, raison: "plugin_introuvable", pluginDir: pluginDir, message: "Aucun plugin " + NOM + " converti dans " + pluginDir + "." }, 1);
  }
  let publiee;
  try {
    publiee = await versionPubliee();
  } catch (e) {
    return rendre(Object.assign({ ok: false, offline: true, pluginDir: pluginDir, message: "Impossible de joindre l'atelier : " + e.message }, port), 2);
  }
  rendre(Object.assign({ ok: true, pluginDir: pluginDir, publishedVersion: publiee, updateAvailable: comparerVersions(publiee, port.localVersion) > 0 }, port), 0);
}

async function cmdDownload() {
  const port = etat(dossierPlugin());
  if (!port) return rendre({ ok: false, raison: "plugin_introuvable", message: "Aucun plugin " + NOM + " converti ici." }, 1);
  const cible = port.target;
  mkdirSync(DOSSIER_TRAVAIL, { recursive: true });
  let attendue;
  let reponse;
  let buf;
  let signature;
  try {
    // La version annoncee dit quelle signature aller chercher. Elle ne prouve rien :
    // c'est la signature qui prouve.
    attendue = await versionPubliee();
    reponse = await fetch(TELECHARGEMENT + "?target=" + cible, { headers: { "User-Agent": AGENT } });
    if (!reponse.ok) return rendre({ ok: false, message: "L'atelier a repondu " + reponse.status + " au telechargement." }, 1);
    buf = Buffer.from(await reponse.arrayBuffer());
    signature = await telechargerSignature(attendue, cible);
  } catch (e) {
    return rendre({ ok: false, offline: true, message: "Telechargement injoignable : " + e.message }, 2);
  }

  // La signature d'abord : une archive non signee n'est meme pas ouverte.
  const refus = await controlerSignature(buf, signature);
  if (refus) return rendre(refus, 1);

  const empreinte = createHash("sha256").update(buf).digest("hex");
  const annoncee = String(reponse.headers.get(EN_TETE_EMPREINTE) || "");
  if (/^[0-9a-f]{64}$/.test(annoncee) && annoncee !== empreinte) {
    return rendre({
      ok: false,
      reason: "sha256-mismatch",
      expected: annoncee,
      got: empreinte,
      message: "L'archive telechargee ne correspond pas a l'empreinte annoncee par l'atelier. Rien n'a ete installe. Reessayer plus tard.",
    }, 1);
  }

  let entrees;
  try {
    entrees = lireArchive(buf);
  } catch (e) {
    return rendre({ ok: false, message: "Archive inexploitable : " + e.message }, 1);
  }
  const racine = CIBLES[cible].archive;
  const manifeste = entrees.find(function (e) { return e.nom === racine + "/.claude-plugin/plugin.json"; });
  if (!manifeste || cibleDeLArchive(entrees, racine) !== cible) {
    return rendre({ ok: false, message: "L'archive recue n'est pas la variante " + port.outil + " du plugin. Rien n'a ete installe." }, 1);
  }
  const version = JSON.parse(manifeste.contenu.toString("utf8")).version;
  const fichier = path.join(DOSSIER_TRAVAIL, PLUGIN + "-" + version + "-" + cible + ".zip");
  writeFileSync(fichier, buf);
  writeFileSync(fichier + ".sig", signature);
  rendre({ ok: true, file: fichier, signatureFile: fichier + ".sig", version: version, target: cible, files: entrees.length, sizeBytes: buf.length, sha256: empreinte, signatureVerified: true }, 0);
}

async function cmdInstall() {
  const zip = arg("--zip");
  if (!zip || !existsSync(zip)) return rendre({ ok: false, message: "Archive absente : passer --zip <fichier>." }, 1);
  const pluginDir = dossierPlugin();
  const port = etat(pluginDir);
  if (!port) return rendre({ ok: false, raison: "plugin_introuvable", message: "Aucun plugin " + NOM + " converti ici." }, 1);
  if (!port.installable) {
    return rendre({
      ok: false,
      raison: "port_hors_emplacement",
      target: port.target,
      expectedDir: port.expectedDir,
      message: "Ce plugin " + port.outil + " n'est pas la ou l'archive l'installe (" + port.expectedDir + ") : le mettre a jour a la main depuis " + port.pageGuide + ".",
    }, 1);
  }
  const cible = port.target;
  const racineArchive = CIBLES[cible].archive;

  // La signature, avant d'ouvrir l'archive : celle rangee a cote au telechargement,
  // ou celle que designe --sig.
  const octets = readFileSync(zip);
  const fichierSignature = arg("--sig") || zip + ".sig";
  let signature = null;
  if (existsSync(fichierSignature)) {
    const brut = readFileSync(fichierSignature);
    signature = brut.length > TAILLE_MAX_SIGNATURE ? "signature trop longue" : brut.toString("utf8");
  }
  const refus = await controlerSignature(octets, signature);
  if (refus) return rendre(refus, 1);

  let entrees;
  try {
    entrees = lireArchive(octets);
  } catch (e) {
    return rendre({ ok: false, message: "Archive inexploitable : " + e.message }, 1);
  }

  // Deballer et controler AVANT de toucher au plugin en place.
  const temporaire = path.join(DOSSIER_TRAVAIL, "extraction-" + process.pid);
  const nettoyer = function () { rmSync(temporaire, { recursive: true, force: true }); };
  nettoyer();
  mkdirSync(temporaire, { recursive: true });
  let nouvelle;
  let installeur;
  try {
    extraire(entrees, temporaire);
    const racine = path.join.apply(path, [temporaire].concat(racineArchive.split("/")));
    if (!existsSync(path.join(racine, ".claude-plugin", "plugin.json"))) throw new Error("ce n'est pas le plugin converti pour " + port.outil);
    if (lireJson(path.join(racine, TEMOIN)).target !== cible) throw new Error("ce n'est pas la variante " + port.outil);
    const manifeste = lireJson(path.join(racine, ".claude-plugin", "plugin.json"));
    if (manifeste.name !== PLUGIN) throw new Error("ce n'est pas le plugin " + NOM);
    nouvelle = manifeste.version;
    for (const requis of ["skills", "scripts"]) {
      const d = path.join(racine, requis);
      if (!existsSync(d) || readdirSync(d).length === 0) throw new Error("dossier " + requis + " absent ou vide");
    }
    // Sans eux, la version posee ne saurait plus verifier les suivantes.
    for (const requis of ["signature.mjs", "allowed_signers"]) {
      if (!existsSync(path.join(racine, "scripts", "update", requis))) throw new Error("scripts/update/" + requis + " absent");
    }
    if (entrees.length < 20) throw new Error("archive trop maigre (" + entrees.length + " fichiers)");
    installeur = path.join(racine, INSTALLEUR);
    if (!existsSync(installeur)) throw new Error("l'archive n'embarque pas son installeur");
  } catch (e) {
    nettoyer();
    return rendre({ ok: false, message: "Nouvelle version incomplete, rien n'a ete remplace : " + e.message }, 1);
  }

  const options = ["--from", temporaire, "--home", HOME];
  if (args.includes("--no-refresh")) options.push("--no-refresh");
  const execution = spawnSync(process.execPath, [installeur].concat(options), { encoding: "utf8", timeout: 300000 });
  nettoyer();
  let resultat = null;
  try {
    resultat = JSON.parse(String(execution.stdout || "").trim().split("\n").pop());
  } catch (e) {
    resultat = null;
  }
  if (!resultat || !resultat.ok) {
    const detail = (resultat && resultat.error) || (execution.error && execution.error.message) || String(execution.stderr || "").trim().slice(-300) || "sortie illisible";
    return rendre({
      ok: false,
      target: cible,
      restored: resultat ? resultat.restored || null : null,
      message: resultat && resultat.restoreError
        ? "L'installation " + port.outil + " a echoue, et la remise en place aussi : la version precedente est dans " + resultat.backup + ". " + detail
        : "L'installation " + port.outil + " a echoue, la version precedente est en place : " + detail,
    }, 1);
  }
  rendre({
    ok: true,
    target: cible,
    oldVersion: port.localVersion,
    version: resultat.version || nouvelle,
    pluginDir: resultat.pluginDir || pluginDir,
    backup: resultat.backup || null,
    refresh: resultat.refresh || null,
    signatureVerified: true,
  }, 0);
}

try {
  if (commande === "check") await cmdCheck();
  else if (commande === "download") await cmdDownload();
  else if (commande === "install") await cmdInstall();
  else rendre({ ok: false, message: "Commande attendue : check | download | install" }, 1);
} catch (e) {
  rendre({ ok: false, message: (e && e.message) || String(e) }, 1);
}
`;

const scriptMiseAJour = () =>
  GABARIT_SCRIPT.split("__PLUGIN__").join(PLUGIN).split("__NOM__").join(NOM).split("__BASE__").join(ATELIER).split("__DEPOT__").join(DEPOT);

// ── Construire ──────────────────────────────────────────────────────────────

async function construire() {
  const zip = arg("--zip");
  const out = arg("--out");
  const moteur = arg("--moteur");
  const aBlanc = args.includes("--a-blanc");
  if (!zip || !out || !moteur) return rendre({ ok: false, message: "Attendu : --zip <archive publiée> --out <dossier> --moteur <dossier de claude-plugin-port> [--a-blanc]" }, 1);
  if (!fs.existsSync(path.join(moteur, "lib", "bundle.mjs"))) return rendre({ ok: false, message: `Moteur de conversion introuvable : ${moteur}` }, 1);
  if (!fs.existsSync(zip)) return rendre({ ok: false, message: `Archive absente : ${zip}` }, 1);

  const { buildBundle, BUNDLE_LAYOUT } = await import(pathToFileURL(path.join(moteur, "lib", "bundle.mjs")).href);
  const { describeSource } = await import(pathToFileURL(path.join(moteur, "lib", "convert.mjs")).href);
  const versionMoteur = JSON.parse(fs.readFileSync(path.join(moteur, "package.json"), "utf8")).version;

  // L'archive publiée, en fichiers relatifs à la racine du plugin (son dossier `hyperbd/` retiré).
  const fichiers = lireArchive(fs.readFileSync(zip)).map((f) => {
    const chemin = f.nom.startsWith(`${PLUGIN}/`) ? f.nom.slice(PLUGIN.length + 1) : f.nom;
    const texte = f.contenu.toString("utf8");
    return { path: chemin, content: Buffer.from(texte, "utf8").equals(f.contenu) ? texte : new Uint8Array(f.contenu) };
  });
  const source = describeSource(fichiers);
  if (source.name !== PLUGIN) return rendre({ ok: false, message: `Cette archive est celle de « ${source.name} », pas d'${NOM}.` }, 1);
  for (const requis of ["scripts/update/signature.mjs", "scripts/update/allowed_signers"]) {
    if (!fichiers.some((f) => f.path === requis)) return rendre({ ok: false, message: `${requis} manque dans l'archive : un port ne saurait pas vérifier ses mises à jour.` }, 1);
  }

  if (!aBlanc) fs.mkdirSync(out, { recursive: true });
  const { taisables, surUnFichier } = lecturesDuGardeFou(fichiers);
  const ports = [];
  for (const cible of CIBLES) {
    const convertir = (nonGardes) => buildBundle(fichiers, {
      target: cible,
      generator: `export-hyperbd (claude-plugin-port ${versionMoteur})`,
      install: { path: "INSTALL.md", content: notice(cible, source.version, surUnFichier ? nonGardes : []) },
      ...(source.skillNames.includes(MISE_A_JOUR) ? { excludeSkills: [MISE_A_JOUR] } : {}),
      ...(source.ports ? {} : { ports: { internalPrefix: `${PLUGIN}-` } }),
    });
    let lot = convertir([]);
    const { gardes, nonGardes } = trierAvertissements(lot.warnings, taisables);
    if (nonGardes.length && surUnFichier) lot = convertir(nonGardes);
    const racine = BUNDLE_LAYOUT[cible].pluginRel(PLUGIN);
    const prefixe = cible === "opencode" ? `skills/${PLUGIN}/` : `plugins/${PLUGIN}/`;
    const ajouts = new Map([
      [`${prefixe}scripts/update/${MISE_A_JOUR}.mjs`, scriptMiseAJour()],
      [`${prefixe}skills/${MISE_A_JOUR}/SKILL.md`, skillMiseAJour(cible, `$HOME/${racine}`)],
    ]);
    const avertissements = gardes.filter((a) => !a.startsWith(`excluded skill "${MISE_A_JOUR}"`));
    const sortie = [];
    for (const f of lot.files) {
      if (ajouts.has(f.path)) continue;
      let contenu = f.content;
      // Le témoin du moteur porte l'heure de la conversion : on la fige. Pour OpenCode,
      // Antigravity et Vibe, la même version redonne alors les mêmes octets ; pas pour
      // Codex, dont le manifeste porte exprès l'heure de construction dans sa version
      // (c'est ce qui fait rafraîchir son cache). Une archive reconstruite se resigne.
      if (typeof contenu === "string" && f.path === `${prefixe}.claude-plugin-to-codex.json`) {
        const temoin = JSON.parse(contenu);
        temoin.date = "2026-01-01T00:00:00.000Z";
        contenu = JSON.stringify(temoin, null, 2) + "\n";
      }
      // Depuis l'adoption par le Harness Creator, HyperBD porte des garde-fous. Ce que l'assistant
      // fait tourner garde son ancre : hooks.json, que lit l'hôte ou l'adaptateur du moteur, et les
      // adaptateurs que le moteur écrit, qui la nomment pour la remplacer.
      const relatif = f.path.startsWith(prefixe) ? f.path.slice(prefixe.length) : null;
      const garde = relatif === "hooks/hooks.json" || (relatif !== null && /^(?:hooks\/antigravity-guard\.mjs$|ai\.mistral\.vibe\/)/.test(relatif)) || f.path === `plugins/${PLUGIN}-guard.js`;
      if (!garde && typeof contenu === "string" && /\$\{?CLAUDE_(SKILL_DIR|PLUGIN_ROOT)/.test(contenu) && /\.(md|mjs|js|json|toml|txt)$/.test(f.path) && !f.path.includes("/scripts/tests/")) {
        avertissements.push(`ancre Claude Code restante dans ${f.path}`);
      }
      sortie.push({ nom: f.path, contenu: typeof contenu === "string" ? Buffer.from(contenu, "utf8") : Buffer.from(contenu) });
    }
    for (const [nom, contenu] of ajouts) sortie.push({ nom, contenu: Buffer.from(contenu, "utf8") });
    const octets = ecrireArchive(sortie);
    const fichier = path.join(out, `${PLUGIN}-v${source.version}-${cible}.zip`);
    if (!aBlanc) fs.writeFileSync(fichier, octets);
    ports.push({
      target: cible,
      file: fichier.replace(/\\/g, "/"),
      sha256: createHash("sha256").update(octets).digest("hex"),
      sizeBytes: octets.length,
      files: sortie.length,
      skills: lot.skillCount,
      warnings: avertissements,
      ...(nonGardes.length ? { readsUnguarded: nonGardes } : {}),
    });
  }
  const ok = ports.every((p) => p.warnings.length === 0);
  rendre({ ok, ...(aBlanc ? { a_blanc: true } : {}), version: source.version, moteur: versionMoteur, ports, ...(ok ? {} : { message: "Des avertissements du moteur sont à lire avant de signer." }), ...(aBlanc ? { ecrit: "rien : les archives ont été construites en mémoire" } : {}) }, ok ? 0 : 1);
}

try {
  await construire();
} catch (e) {
  rendre({ ok: false, message: (e && e.message) || String(e) }, 1);
}
