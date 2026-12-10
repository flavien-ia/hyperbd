// unzip.mjs - Reads a zip archive in memory, without dependency: the files of an
// archive of a plugin, to check what it holds or to unpack it.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { inflateRawSync } from "node:zlib";

/** The files of a zip archive: [{ name, content (Buffer) }]. Stored and deflated entries only. */
export function readZip(zipPathOrBuffer) {
  const buf = Buffer.isBuffer(zipPathOrBuffer) ? zipPathOrBuffer : readFileSync(zipPathOrBuffer);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i -= 1) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Archive zip illisible (fin de répertoire introuvable).");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = [];
  for (let k = 0; k < count; k += 1) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Archive zip illisible (répertoire central).");
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const n = buf.readUInt16LE(p + 28);
    const extra = buf.readUInt16LE(p + 30);
    const comment = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.subarray(p + 46, p + 46 + n).toString("utf8");
    p += 46 + n + extra + comment;
    if (name.endsWith("/")) continue;
    if (method !== 0 && method !== 8) throw new Error(`Archive zip : compression non gérée pour ${name}.`);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + csize);
    files.push({ name, content: method === 0 ? Buffer.from(raw) : inflateRawSync(raw) });
  }
  return files;
}

/** Writes the files of an archive under a folder. An entry that would land outside it is refused. */
export function unpackZip(zipPathOrBuffer, dir) {
  const root = resolve(dir);
  const files = readZip(zipPathOrBuffer);
  for (const f of files) {
    const target = resolve(join(root, f.name));
    if (target !== root && !target.startsWith(root + sep)) throw new Error(`Archive zip : l'entrée ${f.name} sortirait du dossier.`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, f.content);
  }
  return files.length;
}
