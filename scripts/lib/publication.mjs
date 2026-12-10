// publication.mjs - The publication sheet of a harness: PUBLICATION.md.
//
// How a harness is published is the business of the person who builds it, not of
// the people who install it. So it does not live in the manifest, which ships in the archive, and it
// is not a skill of the harness either: the one export skill is the Creator's, and it
// takes the harness as its argument. What is particular to one harness (where its
// archives go, what is done after each publication) is written here, in a file of its
// repository that never enters the archive (pack.mjs leaves it out) and that follows
// its author from one computer to another with the repository.
//
// A harness whose installed copies expect an archive of its own form (a plugin written by
// hand before it was adopted: its top folder, its own archiver) names the script that
// builds it, in a section the sheet has only then. The export runs that script in place
// of pack.mjs; `<archive>` in its line stands for the archive to build. Without that
// section, the sheet is what it always was, and the archive is built by pack.mjs.
//
// The file is kept by a script, in a fixed form, in the language of the harness.

import { join } from "node:path";
import { readText, writeText } from "./fs.mjs";

export const PUBLICATION_FILE = "PUBLICATION.md";
export const MAX_STEPS = 20;
export const MAX_STEP_LENGTH = 300;
export const MAX_BUILD_LENGTH = 400;
/** What stands, in the line of the build script, for the archive it must write. */
export const ARCHIVE_MARK = "<archive>";

const TEXT = {
  fr: {
    title: (name) => `# Fiche de publication du harnais ${name}`,
    titleRe: /^# Fiche de publication du harnais (.+)$/,
    intro:
      "Cette fiche reste chez l'auteur du harnais : elle n'est jamais livrée dans l'archive. Elle dit où vont les archives et ce qui se fait après chaque publication. Elle est tenue par un script : on ne la modifie pas à la main.",
    archives: "## Archives",
    folder: "Dossier : ",
    noFolder: "à préciser au premier export",
    build: "## Construction de l'archive",
    script: "Script : ",
    steps: "## Après chaque publication",
    noSteps: "Rien de plus.",
  },
  en: {
    title: (name) => `# Publication sheet of the harness ${name}`,
    titleRe: /^# Publication sheet of the harness (.+)$/,
    intro:
      "This sheet stays with the author of the harness: it never ships in the archive. It says where the archives go and what is done after each publication. It is kept by a script: do not edit it by hand.",
    archives: "## Archives",
    folder: "Folder: ",
    noFolder: "to be said at the first export",
    build: "## Building the archive",
    script: "Script: ",
    steps: "## After each publication",
    noSteps: "Nothing more.",
  },
};

export class PublicationError extends Error {}

export const publicationPath = (dir) => join(dir, PUBLICATION_FILE);

export function emptySheet({ name = "", language = "fr" } = {}) {
  return { name, language: TEXT[language] ? language : "fr", archives: "", build: "", steps: [] };
}

/** One line, no control character, trimmed. */
function oneLine(value, what, max) {
  const s = String(value ?? "").trim();
  if (/[\r\n\t]/.test(s)) throw new PublicationError(`${what} : une seule ligne.`);
  if (s.length > max) throw new PublicationError(`${what} : ${max} caractères au plus.`);
  return s;
}

export function validateSheet(sheet) {
  oneLine(sheet.name, "Le nom du harnais", 120);
  oneLine(sheet.archives, "Le dossier des archives", 400);
  const build = oneLine(sheet.build, "Le script qui construit l'archive", MAX_BUILD_LENGTH);
  if (build && !build.includes(ARCHIVE_MARK)) throw new PublicationError(`Le script qui construit l'archive : sa ligne doit dire où il l'écrit, par ${ARCHIVE_MARK} (par exemple « node scripts/mon-archive.mjs --out ${ARCHIVE_MARK} »).`);
  if (!Array.isArray(sheet.steps)) throw new PublicationError("Les étapes : une liste.");
  if (sheet.steps.length > MAX_STEPS) throw new PublicationError(`Les étapes : ${MAX_STEPS} au plus.`);
  for (const s of sheet.steps) if (!oneLine(s, "Une étape", MAX_STEP_LENGTH)) throw new PublicationError("Une étape ne peut pas être vide.");
  return sheet;
}

export function render(sheet) {
  validateSheet(sheet);
  const t = TEXT[sheet.language] ?? TEXT.fr;
  const lines = [t.title(sheet.name.trim()), "", t.intro, "", t.archives, "", `${t.folder}${sheet.archives.trim() || t.noFolder}`, ""];
  // Only a harness with its own build script has this section: every other sheet stays as it was.
  const build = String(sheet.build ?? "").trim();
  if (build) lines.push(t.build, "", `${t.script}${build}`, "");
  lines.push(t.steps, "");
  if (sheet.steps.length) sheet.steps.forEach((s, i) => lines.push(`${i + 1}. ${String(s).trim()}`));
  else lines.push(t.noSteps);
  return `${lines.join("\n")}\n`;
}

export function parse(text) {
  const lines = String(text ?? "").replace(/\r\n/g, "\n").split("\n");
  const language = Object.keys(TEXT).find((l) => TEXT[l].titleRe.test(lines[0] ?? ""));
  if (!language) throw new PublicationError("Titre de la fiche de publication introuvable (attendu « # Fiche de publication du harnais … » ou « # Publication sheet of the harness … »).");
  const t = TEXT[language];
  const sheet = emptySheet({ name: t.titleRe.exec(lines[0])[1].trim(), language });
  const folder = lines.find((l) => l.startsWith(t.folder));
  if (folder === undefined) throw new PublicationError("Ligne du dossier des archives introuvable.");
  const value = folder.slice(t.folder.length).trim();
  sheet.archives = value === t.noFolder ? "" : value;
  const buildAt = lines.indexOf(t.build);
  if (buildAt >= 0) {
    for (const l of lines.slice(buildAt + 1)) {
      if (l.startsWith("## ")) break;
      if (l.startsWith(t.script)) {
        sheet.build = l.slice(t.script.length).trim();
        break;
      }
    }
    if (!sheet.build) throw new PublicationError("Section du script de construction sans sa ligne « Script ».");
  }
  const at = lines.indexOf(t.steps);
  if (at < 0) throw new PublicationError("Section des étapes après publication introuvable.");
  for (const l of lines.slice(at + 1)) {
    if (l.startsWith("## ")) break;
    const m = /^\d+\.\s+(.+)$/.exec(l);
    if (m) sheet.steps.push(m[1].trim());
  }
  return validateSheet(sheet);
}

/** The sheet of a harness, or null when it has none yet. */
export function loadSheet(dir) {
  const t = readText(publicationPath(dir));
  return t === null ? null : parse(t);
}

export function saveSheet(dir, sheet) {
  writeText(publicationPath(dir), render(sheet));
  return sheet;
}
