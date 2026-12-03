// archive-planche.mjs : l'archive d'UNE planche, fabriquée et rejouée sur
// cette machine.
//
// La même archive que les boutons « Exporter » et « Importer » d'une planche
// dans l'atelier : un `planche.json` (tout l'état de la planche : générations,
// variantes, lettrage, traductions, versions) et ses images, rangées sous les
// chemins que le manifeste nomme. Une archive faite par l'atelier se rejoue
// ici, et inversement.
//
// Aucune dépendance : le zip s'écrit et se lit à la main (entrées stockées à
// l'écriture ; stockées ou deflate à la lecture, ce que produisent l'atelier
// et les outils courants).

import { open } from "node:fs/promises";
import { readFileSync } from "node:fs";
import * as zlib from "node:zlib";

const TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  TABLE[n] = c >>> 0;
}
function crc32(buf) {
  if (typeof zlib.crc32 === "function") return zlib.crc32(buf) >>> 0;
  let c = 0xffffffff;
  for (const b of buf) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Écrit un zip d'entrées stockées, une à une, dans un fichier. */
async function ecrireZip(chemin, entrees) {
  const fh = await open(chemin, "w");
  const repertoire = [];
  let position = 0;
  try {
    for (const { nom, contenu } of entrees) {
      const octets = await contenu();
      if (octets.length >= 0xffffffff) throw new Error(`Fichier trop gros pour l'archive : ${nom}.`);
      const nomBuf = Buffer.from(nom, "utf8");
      const crc = crc32(octets);
      const entete = Buffer.alloc(30);
      entete.writeUInt32LE(0x04034b50, 0);
      entete.writeUInt16LE(20, 4);
      entete.writeUInt16LE(0x0800, 6); // noms en UTF-8
      entete.writeUInt32LE(crc, 14);
      entete.writeUInt32LE(octets.length, 18);
      entete.writeUInt32LE(octets.length, 22);
      entete.writeUInt16LE(nomBuf.length, 26);
      repertoire.push({ nomBuf, crc, taille: octets.length, decalage: position });
      await fh.write(entete);
      await fh.write(nomBuf);
      await fh.write(octets);
      position += 30 + nomBuf.length + octets.length;
    }
    const debut = position;
    for (const e of repertoire) {
      const c = Buffer.alloc(46);
      c.writeUInt32LE(0x02014b50, 0);
      c.writeUInt16LE(20, 4);
      c.writeUInt16LE(20, 6);
      c.writeUInt16LE(0x0800, 8);
      c.writeUInt32LE(e.crc, 16);
      c.writeUInt32LE(e.taille, 20);
      c.writeUInt32LE(e.taille, 24);
      c.writeUInt16LE(e.nomBuf.length, 28);
      c.writeUInt32LE(e.decalage, 42);
      await fh.write(c);
      await fh.write(e.nomBuf);
      position += 46 + e.nomBuf.length;
    }
    const fin = Buffer.alloc(22);
    fin.writeUInt32LE(0x06054b50, 0);
    fin.writeUInt16LE(repertoire.length, 8);
    fin.writeUInt16LE(repertoire.length, 10);
    fin.writeUInt32LE(position - debut, 12);
    fin.writeUInt32LE(debut, 16);
    await fh.write(fin);
  } finally {
    await fh.close();
  }
}

/** Lit un zip : rend une fonction qui donne le contenu d'une entrée par son nom. */
function lireZip(chemin) {
  const buf = readFileSync(chemin);
  let fin = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { fin = i; break; }
  }
  if (fin < 0) throw new Error("Ce fichier n'est pas une archive zip lisible.");
  const nombre = buf.readUInt16LE(fin + 10);
  let p = buf.readUInt32LE(fin + 16);
  const entrees = new Map();
  for (let k = 0; k < nombre; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Répertoire de l'archive abîmé.");
    const methode = buf.readUInt16LE(p + 10);
    const tailleComp = buf.readUInt32LE(p + 20);
    const lnom = buf.readUInt16LE(p + 28);
    const lextra = buf.readUInt16LE(p + 30);
    const lcomm = buf.readUInt16LE(p + 32);
    const decalage = buf.readUInt32LE(p + 42);
    const nom = buf.subarray(p + 46, p + 46 + lnom).toString("utf8");
    entrees.set(nom, { methode, tailleComp, decalage });
    p += 46 + lnom + lextra + lcomm;
  }
  return (nom) => {
    const e = entrees.get(nom);
    if (!e) throw new Error(`L'archive ne contient pas ${nom}.`);
    const l = e.decalage;
    const debut = l + 30 + buf.readUInt16LE(l + 26) + buf.readUInt16LE(l + 28);
    const brut = buf.subarray(debut, debut + e.tailleComp);
    if (e.methode === 0) return brut;
    if (e.methode === 8) return zlib.inflateRawSync(brut);
    throw new Error(`Compression non prise en charge pour ${nom} (méthode ${e.methode}).`);
  };
}

const TYPES = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
const typeDe = (chemin) => TYPES[chemin.split(".").pop().toLowerCase()] ?? "application/octet-stream";

/** Exporte une planche dans un .zip : le manifeste, puis chaque image. */
export async function exporterPlanche({ appel, planche, sortie, onProgres = () => {} }) {
  const { manifeste, telechargements } = await appel(`/planches/${planche}/export`, { method: "POST" });
  let n = 0;
  await ecrireZip(sortie, [
    { nom: "planche.json", contenu: async () => Buffer.from(JSON.stringify(manifeste, null, 2), "utf8") },
    ...telechargements.map((t) => ({
      nom: t.chemin,
      contenu: async () => {
        const r = await fetch(t.url);
        if (!r.ok) throw new Error(`Téléchargement refusé (${r.status}) : ${t.chemin}.`);
        onProgres(`image ${++n}/${telechargements.length} : ${t.chemin}`);
        return Buffer.from(await r.arrayBuffer());
      },
    })),
  ]);
  return { archive: sortie, images: telechargements.length };
}

/**
 * Rejoue une archive sur une planche : vérification, dépôt des images, puis
 * import. Ce que la planche avait déjà part dans ses versions (l'atelier s'en
 * charge), rien ne se perd.
 */
export async function importerPlanche({ appel, planche, archive, onProgres = () => {} }) {
  const lire = lireZip(archive);
  const manifeste = JSON.parse(lire("planche.json").toString("utf8"));
  const prep = await appel(`/planches/${planche}/import/prepare`, { method: "POST", body: { manifeste } });
  const cles = {};
  let n = 0;
  for (const e of prep.envois) {
    const octets = lire(e.chemin);
    const r = await fetch(e.url, { method: "PUT", headers: { "content-type": typeDe(e.chemin) }, body: octets });
    if (!r.ok) throw new Error(`Dépôt refusé (${r.status}) : ${e.chemin}.`);
    cles[e.chemin] = e.cle;
    onProgres(`image ${++n}/${prep.envois.length} : ${e.chemin}`);
  }
  const res = await appel(`/planches/${planche}/import`, { method: "POST", body: { manifeste, cles } });
  return { memeProjet: prep.memeProjet, memeUnivers: prep.memeUnivers, ...res.bilan };
}
