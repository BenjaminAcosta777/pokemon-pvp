import fs from 'node:fs';
import path from 'node:path';
import { MEGA_EVOLUTIONS } from '../src/data/mega.mjs';

const outDir = path.resolve('public/sprites/pokemon');
fs.mkdirSync(outDir, { recursive: true });

const names = {
  'Mega-Venusaur':'venusaur-mega',
  'Mega-Charizard-X':'charizard-mega-x',
  'Mega-Blastoise':'blastoise-mega',
  'Mega-Beedrill':'beedrill-mega',
  'Mega-Pidgeot':'pidgeot-mega',
  'Mega-Alakazam':'alakazam-mega',
  'Mega-Slowbro':'slowbro-mega',
  'Mega-Gengar':'gengar-mega',
  'Mega-Kangaskhan':'kangaskhan-mega',
  'Mega-Pinsir':'pinsir-mega',
  'Mega-Gyarados':'gyarados-mega',
  'Mega-Aerodactyl':'aerodactyl-mega',
  'Mega-Mewtwo-X':'mewtwo-mega-x',
  'Mega-Ampharos':'ampharos-mega',
  'Mega-Steelix':'steelix-mega',
  'Mega-Scizor':'scizor-mega',
  'Mega-Heracross':'heracross-mega',
  'Mega-Houndoom':'houndoom-mega',
  'Mega-Tyranitar':'tyranitar-mega',
  'Mega-Sceptile':'sceptile-mega',
  'Mega-Blaziken':'blaziken-mega',
  'Mega-Swampert':'swampert-mega',
  'Mega-Gardevoir':'gardevoir-mega',
  'Mega-Sableye':'sableye-mega',
  'Mega-Mawile':'mawile-mega',
  'Mega-Aggron':'aggron-mega',
  'Mega-Medicham':'medicham-mega',
  'Mega-Manectric':'manectric-mega',
  'Mega-Sharpedo':'sharpedo-mega',
  'Mega-Camerupt':'camerupt-mega',
  'Mega-Altaria':'altaria-mega',
  'Mega-Banette':'banette-mega',
  'Mega-Absol':'absol-mega',
  'Mega-Glalie':'glalie-mega',
  'Mega-Salamence':'salamence-mega',
  'Mega-Metagross':'metagross-mega',
  'Mega-Latias':'latias-mega',
  'Mega-Latios':'latios-mega',
  'Mega-Rayquaza':'rayquaza-mega',
  'Mega-Lopunny':'lopunny-mega',
  'Mega-Garchomp':'garchomp-mega',
  'Mega-Lucario':'lucario-mega',
  'Mega-Abomasnow':'abomasnow-mega',
  'Mega-Gallade':'gallade-mega',
  'Mega-Audino':'audino-mega',
  'Mega-Diancie':'diancie-mega'
};

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

for (const [base, mega] of Object.entries(MEGA_EVOLUTIONS)) {
  const apiName = names[mega.megaName];
  if (!apiName) { console.log('NO MAP', mega.megaName); continue; }
  const d = await (await fetch('https://pokeapi.co/api/v2/pokemon/' + apiName)).json();
  const front = d.sprites.front_default;
  const back = d.sprites.back_default;
  const frontFile = path.join(outDir, `mega-${mega.spriteId}.png`);
  const backFile = path.join(outDir, `mega-${mega.spriteId}_back.png`);
  if (front) await download(front, frontFile); else console.log('NO FRONT', mega.megaName);
  if (back) await download(back, backFile); else console.log('NO BACK', mega.megaName);
  console.log('ok', mega.megaName, mega.spriteId);
}
console.log('done');
