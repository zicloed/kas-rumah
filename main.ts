// Kas Rumah — program penyerahan (Node 22, standard library saja).
//
// Menyalin app/ dan screenshots/ dari repositori ini ke direktori keluaran
// (/output di grader, atau $MAKEFUN_OUTPUT_DIR saat dijalankan lokal),
// lalu menulis /output/dossier.json dengan buildDossier dari
// vendor/makefun-frontend.ts — salinan kit yang tidak diubah.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Situsnya statis: app/index.html dibuka peramban apa pun tanpa build step
// dan tanpa satu pun permintaan jaringan.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang dipakai scorer: teks dossier 160 KiB, maksimal 4 screenshot
// @ 256 KiB, app/ maksimal 993 entri dan 16 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(out, { recursive: true });
// Bersihkan hasil build sebelumnya supaya berkas usang (misalnya screenshot
// yang sudah dihapus dari repositori) tidak pernah ikut ke dossier.
for (const stale of ['app', 'screenshots', 'dossier.json']) {
  rmSync(join(out, stale), { recursive: true, force: true });
}
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier menolak entri ini: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
