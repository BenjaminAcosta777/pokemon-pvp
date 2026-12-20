// Descarga los sprites que falten de cada especie del catálogo a public/sprites/pokemon/.
// Uso: node scripts/download-sprites.mjs
import { mkdir, writeFile, access } from 'node:fs/promises';
import { POKEMON } from '../src/data/species.mjs';

const BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const root = new URL('../', import.meta.url);
const directory = new URL('public/sprites/pokemon/', root);
await mkdir(directory, { recursive: true });

async function fetchImage(url) {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw Error(response.status + ' ' + url);
            return Buffer.from(await response.arrayBuffer());
        } catch (error) {
            lastError = error;
            await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
        }
    }
    throw lastError;
}

async function ensure(species, suffix, url) {
    const destination = new URL(species.id + suffix + '.png', directory);
    try {
        await access(destination);
        return false;
    } catch {}
    const bytes = await fetchImage(url);
    if (!bytes.length) throw Error('Sprite vacío: ' + species.name + suffix);
    await writeFile(destination, bytes);
    return true;
}

const jobs = POKEMON.flatMap(species => [
    { species, suffix: '', url: BASE + species.id + '.png' },
    { species, suffix: '_back', url: BASE + 'back/' + species.id + '.png' }
]);
const results = [];
for (let i = 0; i < jobs.length; i += 8) {
    results.push(...await Promise.all(jobs.slice(i, i + 8).map(job => ensure(job.species, job.suffix, job.url))));
}
const downloaded = results.filter(Boolean).length;
console.log(`Sprites locales: ${jobs.length - downloaded} ya existían, ${downloaded} descargados.`);
