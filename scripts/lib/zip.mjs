// zip.mjs - Writes and lists a zip archive in plain Node: no python, no tar,
// no dependency, the same behaviour on every system.
//
// Adapted from the zip writer of the Hypervibe plugin. For each file: a
// local header, the deflated bytes, then a data descriptor with the CRC and
// sizes (flag bit 3), so a file streams through without being held in
// memory; then the central directory and its end record. Names are UTF-8
// (flag bit 11). Entries are sorted, so the same tree gives the same
// archive. No zip64: more than 65 535 files or 4 GiB is refused clearly.

import { closeSync, createReadStream, openSync, readFileSync, statSync, writeSync } from "node:fs";
import { join } from "node:path";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createDeflateRaw } from "node:zlib";

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}

export function crc32(buf, previous = 0) {
  let c = (previous ^ 0xffffffff) >>> 0;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const year = Math.max(1980, date.getFullYear());
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
}

const MAX_ENTRIES = 65535;
const MAX_BYTES = 0xffffffff;

/**
 * Zips the files `relFiles` (paths relative to `root`, forward slashes) into
 * `zipPath`. Entry names are those relative paths.
 * @returns {Promise<{ entries: number, bytes: number }>}
 */
export async function zipFiles(root, relFiles, zipPath, { level = 6 } = {}) {
  const files = [...relFiles].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  if (files.length > MAX_ENTRIES) throw new Error(`zip : ${files.length} fichiers, au plus ${MAX_ENTRIES}.`);
  const fd = openSync(zipPath, "w");
  let offset = 0;
  const write = (buf) => {
    writeSync(fd, buf);
    offset += buf.length;
  };
  const central = [];
  try {
    for (const rel of files) {
      const file = join(root, rel);
      const st = statSync(file);
      if (st.size > MAX_BYTES) throw new Error(`zip : ${rel} dépasse 4 Gio.`);
      const name = Buffer.from(rel, "utf8");
      const { time, date } = dosDateTime(st.mtime);
      const headerOffset = offset;
      const local = Buffer.alloc(30);
      local.writeUInt32LE(0x04034b50, 0);
      local.writeUInt16LE(20, 4);
      local.writeUInt16LE(0x0808, 6);
      local.writeUInt16LE(8, 8);
      local.writeUInt16LE(time, 10);
      local.writeUInt16LE(date, 12);
      local.writeUInt16LE(name.length, 26);
      write(local);
      write(name);
      let crc = 0;
      let size = 0;
      let csize = 0;
      const counter = new Transform({
        transform(chunk, _e, cb) {
          crc = crc32(chunk, crc);
          size += chunk.length;
          cb(null, chunk);
        },
      });
      const sink = new Transform({
        transform(chunk, _e, cb) {
          csize += chunk.length;
          write(chunk);
          cb();
        },
      });
      await pipeline(createReadStream(file), counter, createDeflateRaw({ level }), sink);
      if (csize > MAX_BYTES) throw new Error(`zip : ${rel} compressé dépasse 4 Gio.`);
      const descriptor = Buffer.alloc(16);
      descriptor.writeUInt32LE(0x08074b50, 0);
      descriptor.writeUInt32LE(crc, 4);
      descriptor.writeUInt32LE(csize, 8);
      descriptor.writeUInt32LE(size, 12);
      write(descriptor);
      const cd = Buffer.alloc(46);
      cd.writeUInt32LE(0x02014b50, 0);
      cd.writeUInt16LE(20, 4);
      cd.writeUInt16LE(20, 6);
      cd.writeUInt16LE(0x0808, 8);
      cd.writeUInt16LE(8, 10);
      cd.writeUInt16LE(time, 12);
      cd.writeUInt16LE(date, 14);
      cd.writeUInt32LE(crc, 16);
      cd.writeUInt32LE(csize, 20);
      cd.writeUInt32LE(size, 24);
      cd.writeUInt16LE(name.length, 28);
      cd.writeUInt32LE(headerOffset, 42);
      central.push(cd, name);
    }
    const cdStart = offset;
    for (const buf of central) write(buf);
    const cdSize = offset - cdStart;
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(files.length, 8);
    eocd.writeUInt16LE(files.length, 10);
    eocd.writeUInt32LE(cdSize, 12);
    eocd.writeUInt32LE(cdStart, 16);
    write(eocd);
  } finally {
    closeSync(fd);
  }
  return { entries: files.length, bytes: offset };
}

/** The entry names of a zip archive, read from its central directory. */
export function listZip(zipPath) {
  const buf = readFileSync(zipPath);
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
  const names = [];
  for (let k = 0; k < count; k += 1) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Archive zip illisible (répertoire central).");
    const n = buf.readUInt16LE(p + 28);
    const extra = buf.readUInt16LE(p + 30);
    const comment = buf.readUInt16LE(p + 32);
    names.push(buf.subarray(p + 46, p + 46 + n).toString("utf8"));
    p += 46 + n + extra + comment;
  }
  return names;
}
