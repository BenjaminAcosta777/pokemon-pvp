import fs from 'node:fs';
import path from 'node:path';
import { POKEMON } from '../src/data/species.mjs';

const outDir = path.resolve('public/sprites/pokemon');
fs.mkdirSync(outDir, { recursive: true });

const BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return buf.length;
}

const missing = [];
for (const p of POKEMON) {
  for (const [suffix, urlPart] of [['', `/${p.id}.png`], ['_back', `/back/${p.id}.png`]]) {
    const file = path.join(outDir, `${p.id}${suffix}.png`);
    if (!fs.existsSync(file)) missing.push({ name: p.name, id: p.id, suffix, url: BASE + urlPart, file });
  }
}

console.log('missing files:', missing.length);
let ok = 0, fail = 0;
const concurrency = 12;
let i = 0;
async function worker() {
  while (i < missing.length) {
    const item = missing[i++];
    try {
      await download(item.url, item.file);
      ok++;
      if (ok % 50 === 0) console.log('ok', ok, '/', missing.length);
    } catch (e) {
      fail++;
      console.log('FAIL', item.id, item.suffix, e.message);
    }
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));
console.log('done ok=', ok, 'fail=', fail);
