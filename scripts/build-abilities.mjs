import fs from 'node:fs';

const all = (await (await fetch('https://pokeapi.co/api/v2/ability?limit=400')).json()).results;
const out = {};
for (let i = 0; i < all.length; i += 25) {
  const chunk = all.slice(i, i + 25);
  const res = await Promise.all(chunk.map(async (a) => {
    try {
      const d = await (await fetch(a.url)).json();
      const es = d.names.find(n => n.language.name === 'es')?.name || d.names.find(n => n.language.name === 'en')?.name || a.name;
      const desc = (d.flavor_text_entries.find(e => e.language.name === 'es')?.flavor_text || d.flavor_text_entries.find(e => e.language.name === 'en')?.flavor_text || '').replace(/\s+/g, ' ').trim();
      return [es, desc];
    } catch {
      return [a.name, ''];
    }
  }));
  for (const [k, v] of res) out[k] = v;
}

const lines = ['// Catálogo completo de habilidades (nombres ES / descripciones). Generado desde PokeAPI.', 'export const ALL_ABILITY_DESCRIPTIONS = {'];
for (const [k, v] of Object.entries(out)) {
  lines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v)},`);
}
lines.push('};', '', 'export const ALL_ABILITY_NAMES = Object.keys(ALL_ABILITY_DESCRIPTIONS);', '');
fs.writeFileSync(new URL('../src/data/abilities-catalog.mjs', import.meta.url), lines.join('\n'));
console.log('abilities', Object.keys(out).length);
