// Genera los datos de una región nueva a partir de una ficha declarativa y PokeAPI.
// Uso: node scripts/prepare-region.mjs scripts/regions/mi-region.mjs [--sprites]
// La ficha debe exportar por defecto { id, prefix, output, rows, moveSlugs? }.
import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { MOVE_SLUGS } from './move-slugs.mjs';

const specPath = process.argv[2];
if (!specPath || specPath.startsWith('--')) {
    console.error('Uso: node scripts/prepare-region.mjs <ficha.mjs> [--sprites]');
    process.exit(1);
}
const spec = (await import(pathToFileURL(resolve(specPath)).href)).default;
if (!spec?.id || !spec?.prefix || !Array.isArray(spec.rows) || !spec.rows.length) {
    console.error('La ficha debe exportar id, prefix y rows.');
    process.exit(1);
}
const prefix = spec.prefix.toUpperCase();
const output = spec.output ?? 'src/data/' + spec.id + '-species.mjs';
const saveSprites = process.argv.includes('--sprites');
const root = new URL('../', import.meta.url);
const spriteDirectory = new URL('public/sprites/pokemon/', root);
const moveSlugs = { ...MOVE_SLUGS, ...(spec.moveSlugs || {}) };
const typeNames = {
    normal: 'Normal', fire: 'Fuego', water: 'Agua', grass: 'Planta', electric: 'Eléctrico',
    ice: 'Hielo', fighting: 'Lucha', poison: 'Veneno', ground: 'Tierra', flying: 'Volador',
    psychic: 'Psíquico', bug: 'Bicho', rock: 'Roca', ghost: 'Fantasma', dragon: 'Dragón',
    dark: 'Siniestro', steel: 'Acero', fairy: 'Hada'
};
const colors = {
    normal: 0xa99f8b, fire: 0xe58a45, water: 0x609bd2, grass: 0x65a66b, electric: 0xf5d34e,
    ice: 0x9dbec5, fighting: 0x829eae, poison: 0x9174b5, ground: 0xc6a367, flying: 0x85b8e7,
    psychic: 0xd2aa53, bug: 0x849b60, rock: 0xa48a70, ghost: 0x9174b5, dragon: 0xe8ad65,
    dark: 0x708db5, steel: 0x91a7ba, fairy: 0xe6a5bc
};

async function fetchData(url) {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw Error(response.status + ' ' + url);
            return response;
        } catch (error) {
            lastError = error;
            await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
        }
    }
    throw lastError;
}

function scoreMove(key, types, stats) {
    const move = MOVIMIENTOS[key];
    return (move.poder ? Math.min(120, move.poder) : 12) + (types.includes(move.tipo) ? 30 : 0) +
        (move.categoria === (stats.atk >= stats.spa ? 'fisico' : 'especial') ? 10 : 0) +
        (move.healFraction ? 45 : 0) + (key === 'transformacion' ? 200 : 0);
}

async function prepareRow(row) {
    const [id, rowName, abilityList = [], preferred = [], extra = [], regionId] = row;
    if (!Number.isInteger(id) || !rowName) throw Error('Fila inválida: ' + JSON.stringify(row));
    if (!abilityList.length) throw Error(rowName + ': indica al menos una habilidad [slug, nombre local]');
    for (const [, label] of abilityList) {
        if (!ABILITY_DESCRIPTIONS[label]) throw Error(rowName + ': habilidad sin descripción registrada: ' + label);
    }
    const data = await (await fetchData('https://pokeapi.co/api/v2/pokemon/' + id)).json();
    const knownAbilities = data.abilities.map(ability => ability.ability.name);
    for (const [slug, label] of abilityList) {
        if (!knownAbilities.includes(slug)) throw Error(rowName + ': habilidad no válida en PokeAPI: ' + slug + ' (' + label + ')');
    }
    const chosenAbilities = abilityList.length
        ? abilityList.map(([, label]) => label)
        : [];
    const legal = new Set(data.moves.map(entry => entry.move.name));
    const types = data.types.map(entry => typeNames[entry.type.name]).filter(Boolean);
    if (!types.length) throw Error(rowName + ': tipo desconocido');
    const stats = Object.fromEntries(['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map((key, index) => [key, data.stats[index].base_stat]));
    const preferredLegal = [
        ...preferred.filter(key => MOVIMIENTOS[key] && legal.has(moveSlugs[key])),
        ...extra.filter(key => MOVIMIENTOS[key])
    ];
    const auto = Object.keys(moveSlugs)
        .filter(key => MOVIMIENTOS[key] && legal.has(moveSlugs[key]) && !preferredLegal.includes(key))
        .sort((a, b) => scoreMove(b, types, stats) - scoreMove(a, types, stats));
    const choices = [...preferredLegal, ...auto].slice(0, 16);
    const missing = preferred.filter(key => !preferredLegal.includes(key));
    if (missing.length) console.warn(rowName + ': se ignoran movimientos no válidos o sin slug:', missing.join(', '));
    if (!choices.length) throw Error(rowName + ': ningún movimiento compatible (revisa moveSlugs)');
    if (choices.length < 4) console.warn(rowName + ': solo ' + choices.length + ' movimiento(s) compatible(s); se usará lo disponible.');
    if (saveSprites) {
        await mkdir(spriteDirectory, { recursive: true });
        for (const [suffix, url] of [['', data.sprites.front_default], ['_back', data.sprites.back_default]]) {
            const destination = new URL(id + suffix + '.png', spriteDirectory);
            try { await access(destination); continue; } catch {}
            if (!url) throw Error('Sprite ausente en PokeAPI: ' + rowName);
            await writeFile(destination, Buffer.from(await (await fetchData(url)).arrayBuffer()));
        }
    }
    return {
        species: {
            name: rowName, type: types.join(' / '), level: 50, color: colors[data.types[0].type.name],
            id, stats, localSprite: true, ...(regionId ? { regionId } : {})
        },
        abilities: chosenAbilities,
        moves: choices,
        initial: choices.slice(0, 4)
    };
}

const results = [];
for (let index = 0; index < spec.rows.length; index += 6) {
    results.push(...await Promise.all(spec.rows.slice(index, index + 6).map(prepareRow)));
}
const byName = field => Object.fromEntries(results.map(result => [result.species.name, result[field]]));
const generated = '// Generado con scripts/prepare-region.mjs a partir de ' + spec.id + '.\n' +
    'export const ' + prefix + '_SPECIES = ' + JSON.stringify(results.map(result => result.species), null, 2) + ';\n' +
    'export const ' + prefix + '_ABILITIES = ' + JSON.stringify(byName('abilities'), null, 2) + ';\n' +
    'export const ' + prefix + '_LEARNSETS = ' + JSON.stringify(byName('moves'), null, 2) + ';\n' +
    'export const ' + prefix + '_INITIAL = ' + JSON.stringify(byName('initial'), null, 2) + ';\n';
await writeFile(new URL(output, root), generated, 'utf8');
console.log('Generadas ' + results.length + ' especies en ' + output + '.');
