import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve('dist');
const OUTPUT_ZIP = path.resolve('moondev-cloudflare.zip');

if (!fs.existsSync(DIST_DIR)) {
  console.error('dist/ folder not found. Run "npm run build" first.');
  process.exit(1);
}

// Standard CRC-32 lookup table for ZIP entries
const crcTable = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[i] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

const KEEP_AISTUDIO_ASSETS = new Set([
  'assets/aistudio/IMG_7438_cca65bf6.png',
  'assets/aistudio/IMG_7434_571c73f5.jpg',
  'assets/aistudio/image_44dd6f56.png',
]);

function optimizeDistPng(relPath, resizeArg) {
  const fullPath = path.join(DIST_DIR, relPath);
  if (!fs.existsSync(fullPath)) return;
  const tmpPath = `${fullPath}.tmp.png`;
  try {
    execFileSync(
      'convert',
      [fullPath, '-resize', resizeArg, '-strip', '-define', 'png:compression-level=9', tmpPath],
      { stdio: 'ignore' }
    );
    const before = fs.statSync(fullPath).size;
    const after = fs.statSync(tmpPath).size;
    if (after > 0 && after < before) {
      fs.renameSync(tmpPath, fullPath);
    } else {
      fs.rmSync(tmpPath, { force: true });
    }
  } catch {
    fs.rmSync(tmpPath, { force: true });
  }
}

function collectFiles(dir, base = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, rel));
    } else if (entry.isFile()) {
      const normalized = rel.replace(/\\/g, '/');
      if (
        normalized.startsWith('assets/aistudio/') &&
        !KEEP_AISTUDIO_ASSETS.has(normalized)
      ) {
        continue;
      }
      results.push({ rel: normalized, full });
    }
  }
  return results;
}

// Remove unused screenshot attachments from dist/ (never touches public/)
const distAistudio = path.join(DIST_DIR, 'assets', 'aistudio');
if (fs.existsSync(distAistudio)) {
  for (const name of fs.readdirSync(distAistudio)) {
    const rel = `assets/aistudio/${name}`;
    if (!KEEP_AISTUDIO_ASSETS.has(rel)) {
      fs.rmSync(path.join(distAistudio, name), { force: true });
    }
  }
}

// Remove unused SPA redirect file from dist/ if present (app uses hash routing)
fs.rmSync(path.join(DIST_DIR, '_redirects'), { force: true });

const isWorkerDeploy = process.argv.includes('--worker-deploy');

// Include Cloudflare Pages Advanced Mode worker only for Pages ZIP upload
const workerSrc = path.resolve('cloudflare', '_worker.js');
if (isWorkerDeploy) {
  fs.rmSync(path.join(DIST_DIR, '_worker.js'), { force: true });
} else if (fs.existsSync(workerSrc)) {
  fs.copyFileSync(workerSrc, path.join(DIST_DIR, '_worker.js'));
}

// Optimize oversized PNGs strictly inside dist/ (never touches public/)
optimizeDistPng('assets/aistudio/IMG_7438_cca65bf6.png', '256x256>');
optimizeDistPng('assets/aistudio/image_44dd6f56.png', '960x540>');

if (isWorkerDeploy) {
  console.log('Prepared clean dist/ for Wrangler Workers + Static Assets deploy.');
  process.exit(0);
}

const files = collectFiles(DIST_DIR).sort((a, b) => a.rel.localeCompare(b.rel));
const localChunks = [];
const centralChunks = [];
let offset = 0;

for (const file of files) {
  const nameBuf = Buffer.from(file.rel.replace(/\\/g, '/'), 'utf8');
  const raw = fs.readFileSync(file.full);
  const deflated = zlib.deflateRawSync(raw, { level: 9 });
  const useStore = deflated.length >= raw.length;
  const payload = useStore ? raw : deflated;
  const method = useStore ? 0 : 8;
  const crc = crc32(raw);

  // Local file header
  const localHeader = Buffer.alloc(30);
  localHeader.writeUInt32LE(0x04034b50, 0); // signature
  localHeader.writeUInt16LE(20, 4); // version needed
  localHeader.writeUInt16LE(0, 6); // flags
  localHeader.writeUInt16LE(method, 8); // 0 = store, 8 = deflate
  localHeader.writeUInt16LE(0x6000, 10); // mod time (12:00:00)
  localHeader.writeUInt16LE(0x5d93, 12); // mod date (2026-12-19)
  localHeader.writeUInt32LE(crc, 14);
  localHeader.writeUInt32LE(payload.length, 18);
  localHeader.writeUInt32LE(raw.length, 22);
  localHeader.writeUInt16LE(nameBuf.length, 26);
  localHeader.writeUInt16LE(0, 28);

  localChunks.push(localHeader, nameBuf, payload);

  // Central directory header
  const centralHeader = Buffer.alloc(46);
  centralHeader.writeUInt32LE(0x02014b50, 0); // signature
  centralHeader.writeUInt16LE((3 << 8) | 20, 4); // version made by (Unix)
  centralHeader.writeUInt16LE(20, 6); // version needed
  centralHeader.writeUInt16LE(0, 8); // flags
  centralHeader.writeUInt16LE(method, 10); // 0 = store, 8 = deflate
  centralHeader.writeUInt16LE(0x6000, 12); // mod time
  centralHeader.writeUInt16LE(0x5d93, 14); // mod date
  centralHeader.writeUInt32LE(crc, 16);
  centralHeader.writeUInt32LE(payload.length, 20);
  centralHeader.writeUInt32LE(raw.length, 24);
  centralHeader.writeUInt16LE(nameBuf.length, 28);
  centralHeader.writeUInt16LE(0, 30); // extra length
  centralHeader.writeUInt16LE(0, 32); // comment length
  centralHeader.writeUInt16LE(0, 34); // disk start
  centralHeader.writeUInt16LE(0, 36); // internal attrs
  centralHeader.writeUInt32LE((0o100644 << 16) >>> 0, 38); // Unix file mode -rw-r--r--
  centralHeader.writeUInt32LE(offset, 42);

  centralChunks.push(centralHeader, nameBuf);
  offset += localHeader.length + nameBuf.length + payload.length;
}

const centralSize = centralChunks.reduce((sum, b) => sum + b.length, 0);
const eocd = Buffer.alloc(22);
eocd.writeUInt32LE(0x06054b50, 0); // signature
eocd.writeUInt16LE(0, 4); // disk number
eocd.writeUInt16LE(0, 6); // central dir disk
eocd.writeUInt16LE(files.length, 8);
eocd.writeUInt16LE(files.length, 10);
eocd.writeUInt32LE(centralSize, 12);
eocd.writeUInt32LE(offset, 16);
eocd.writeUInt16LE(0, 20);

const zipBuffer = Buffer.concat([...localChunks, ...centralChunks, eocd]);
fs.writeFileSync(OUTPUT_ZIP, zipBuffer);

console.log(
  `Created ${path.basename(OUTPUT_ZIP)} with ${files.length} files (${(zipBuffer.length / 1024 / 1024).toFixed(2)} MB)`
);
