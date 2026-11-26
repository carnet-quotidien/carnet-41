// Génère les icônes PNG de l'appli sans dépendance (zlib de Node).
// Motif neutre : anneau braise + point or sur fond noir.
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const FOND = [0x0a, 0x0a, 0x0a];
const BRAISE = [0xff, 0x4b, 0x1f];
const OR = [0xf5, 0xb3, 0x01];

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function bloc(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function png(taille, echelle = 1) {
  const s = taille;
  const c = s / 2;
  const rExt = 0.3 * s * echelle;
  const rInt = rExt - 0.11 * s * echelle;
  const rPoint = 0.085 * s * echelle;
  const lignes = Buffer.alloc((s * 3 + 1) * s);
  const N = 4;
  for (let y = 0; y < s; y++) {
    lignes[y * (s * 3 + 1)] = 0;
    for (let x = 0; x < s; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < N; sy++) {
        for (let sx = 0; sx < N; sx++) {
          const dx = x + (sx + 0.5) / N - c;
          const dy = y + (sy + 0.5) / N - c;
          const d = Math.hypot(dx, dy);
          const col = d <= rPoint ? OR : d >= rInt && d <= rExt ? BRAISE : FOND;
          r += col[0];
          g += col[1];
          b += col[2];
        }
      }
      const o = y * (s * 3 + 1) + 1 + x * 3;
      lignes[o] = Math.round(r / (N * N));
      lignes[o + 1] = Math.round(g / (N * N));
      lignes[o + 2] = Math.round(b / (N * N));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(s, 0);
  ihdr.writeUInt32BE(s, 4);
  ihdr[8] = 8; // profondeur
  ihdr[9] = 2; // RVB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloc('IHDR', ihdr),
    bloc('IDAT', deflateSync(lignes, { level: 9 })),
    bloc('IEND', Buffer.alloc(0)),
  ]);
}

const dossier = join(process.cwd(), 'public');
mkdirSync(dossier, { recursive: true });
writeFileSync(join(dossier, 'icon-192.png'), png(192));
writeFileSync(join(dossier, 'icon-512.png'), png(512));
writeFileSync(join(dossier, 'icon-maskable-512.png'), png(512, 0.8));
writeFileSync(join(dossier, 'apple-touch-icon.png'), png(180));
console.log('Icônes générées dans public/');
