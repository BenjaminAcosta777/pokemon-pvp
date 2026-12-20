// Completa la Pokédex nacional de Kanto con datos y sprites públicos de PokéAPI.
import { mkdir, writeFile, access } from 'node:fs/promises';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { slugs } from './kanto-move-slugs.mjs';

const ids = [1,2,4,5,7,8,10,11,13,14,16,17,19,21,23,27,29,30,32,33,35,37,39,40,41,43,44,46,47,
    48,50,52,54,56,58,60,61,63,64,66,67,69,70,72,74,75,77,79,81,84,86,88,90,92,93,95,96,98,
    100,102,104,108,109,111,116,117,118,120,124,129,132,138,140,147,148];
const moveSlugs = { ...slugs,
    fortaleza:'harden', disparoDemora:'string-shot', picotazoVeneno:'poison-sting', picotazo:'peck',
    'arañazo':'scratch', fuerza:'strength', corte:'cut', 'megapuño':'mega-punch', megapatada:'mega-kick',
    salpicadura:'splash', transformacion:'transform', ascuas:'ember', burbuja:'bubble', azote:'flail',
    placaje:'tackle', ataqueRapido:'quick-attack', mordisco:'bite', gruñido:'growl', malicioso:'leer',
    ondaTrueno:'thunder-wave', colaHierro:'iron-tail', garraDragon:'dragon-claw', excavar:'dig',
    mordiscoFuego:'fire-fang', mordiscoHielo:'ice-fang', ataqueArena:'sand-attack', golpeCuerpo:'body-slam',
    psicorrayo:'psybeam', brilloMagico:'dazzling-gleam', hidropulso:'water-pulse', shurikenAgua:'water-shuriken',
    pulsoUmbrio:'dark-pulse', velocidadExtrema:'extreme-speed', colmilloRayo:'thunder-fang',
    descarga:'discharge', electrocanon:'zap-cannon', huesoPalo:'bone-club', bombaIman:'magnet-bomb',
    psicocorte:'psycho-cut', amortiguador:'soft-boiled', redViscosa:'sticky-web', despejar:'defog',
    voltiocambio:'volt-switch', ultimaPalabra:'parting-shot', danzaLluvia:'rain-dance',
    tormentaArena:'sandstorm', campoElectrico:'electric-terrain', campoNiebla:'misty-terrain',
    campoPsiquico:'psychic-terrain', patadaIgnea:'blaze-kick', mazazo:'wood-hammer', tierraViva:'earth-power',
    colmilloHielo:'ice-fang', psicocarga:'psyshock', danzaDragon:'dragon-dance', puñoBala:'bullet-punch',
    tijeraX:'x-scissor', cabezaHierro:'iron-head', puñoMeteoro:'meteor-mash', cañonResplandor:'flash-cannon',
    pulsoDragon:'dragon-pulse', garraSombra:'shadow-claw', conchaFilo:'razor-shell', acuaJet:'aqua-jet',
    hojaAguda:'leaf-blade', puntadaSombria:'spirit-shackle', balonIgneo:'pyro-ball', trucoFloral:'flower-trick',
    desarme:'knock-off', carantona:'play-rough', puñoTrueno:'thunder-punch', impactrueno:'thunder-shock',
    lenguetazo:'lick', rayoConfuso:'confuse-ray', cabezazoZen:'zen-headbutt',
    ...Object.fromEntries(Object.entries(MOVIMIENTOS).filter(([key]) => slugs[key]).map(([key]) => [key, slugs[key]]))
};
const abilities = {
    overgrow:'Espesura', chlorophyll:'Clorofila', blaze:'Mar llamas', 'solar-power':'Poder solar',
    torrent:'Torrente', 'rain-dish':'Cura lluvia', 'run-away':'Fuga', 'shed-skin':'Mudar',
    'keen-eye':'Vista Lince', guts:'Agallas', intimidate:'Intimidación', 'sand-veil':'Velo arena',
    'poison-point':'Punto tóxico', 'magic-guard':'Muro Mágico', competitive:'Tenacidad',
    'flash-fire':'Absorbe fuego', 'inner-focus':'Foco interno', 'dry-skin':'Piel Seca',
    'tinted-lens':'Cromolente', 'compound-eyes':'Ojo Compuesto', technician:'Experto',
    'swift-swim':'Nado rápido', 'water-absorb':'Absorbe Agua', 'vital-spirit':'Espíritu Vital',
    synchronize:'Sincronía', 'clear-body':'Cuerpo Puro', sturdy:'Robustez', 'rock-head':'Cabeza Roca',
    regenerator:'Regeneración', 'shell-armor':'Caparazón', levitate:'Levitación', insomnia:'Insomnio',
    'hyper-cutter':'Corte Fuerte', static:'Electricidad estática', 'natural-cure':'Cura natural',
    'own-tempo':'Ritmo Propio', limber:'Flexibilidad', imposter:'Impostor',
    'battle-armor':'Armadura Batalla', sniper:'Francotirador', 'sticky-hold':'Viscosidad', 'thick-fat':'Sebo'
};
const typeNames = { normal:'Normal', fire:'Fuego', water:'Agua', grass:'Planta', electric:'Eléctrico',
    ice:'Hielo', fighting:'Lucha', poison:'Veneno', ground:'Tierra', flying:'Volador', psychic:'Psíquico',
    bug:'Bicho', rock:'Roca', ghost:'Fantasma', dragon:'Dragón', dark:'Siniestro', steel:'Acero', fairy:'Hada' };
const colors = { normal:0xa99f8b, fire:0xe58a45, water:0x609bd2, grass:0x65a66b, electric:0xf5d34e,
    ice:0x9dbec5, fighting:0x829eae, poison:0x9174b5, ground:0xc6a367, flying:0x85b8e7,
    psychic:0xd2aa53, bug:0x849b60, rock:0xa48a70, ghost:0x9174b5, dragon:0xe8ad65,
    dark:0x708db5, steel:0x91a7ba, fairy:0xe6a5bc };
const specialNames = { 'nidoran-f':'Nidoran♀', 'nidoran-m':'Nidoran♂' };
const root = new URL('../', import.meta.url);
const directory = new URL('public/sprites/pokemon/', root);
await mkdir(directory, { recursive: true });
async function fetchData(url) {
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw Error(response.status + ' ' + url);
            return response;
        } catch (error) {
            if (attempt === 2) throw error;
            await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
        }
    }
}
async function prepare(id) {
    const data = await (await fetchData('https://pokeapi.co/api/v2/pokemon/' + id)).json();
    const name = specialNames[data.name] ?? data.name[0].toUpperCase() + data.name.slice(1);
    const availableAbilities = data.abilities.map(a => abilities[a.ability.name]).filter(Boolean).slice(0, 2);
    if (!availableAbilities.length) throw Error('Sin habilidad compatible: ' + name);
    const legal = new Set(data.moves.map(m => m.move.name));
    const types = data.types.map(t => typeNames[t.type.name]);
    const stats = Object.fromEntries(['hp','atk','def','spa','spd','spe'].map((key,i) => [key, data.stats[i].base_stat]));
    const choices = Object.entries(moveSlugs).filter(([key, slug]) => MOVIMIENTOS[key] && legal.has(slug))
        .map(([key]) => key).filter((key, i, list) => list.indexOf(key) === i);
    const score = key => {
        const move = MOVIMIENTOS[key];
        return (move.poder ? Math.min(120, move.poder) : 12) + (types.includes(move.tipo) ? 30 : 0) +
            (move.categoria === (stats.atk >= stats.spa ? 'fisico' : 'especial') ? 10 : 0) +
            (move.healFraction ? 45 : 0) + (key === 'transformacion' ? 200 : 0);
    };
    choices.sort((a,b) => score(b) - score(a));
    if (!choices.length) throw Error('Sin movimientos compatibles: ' + name);
    for (const [suffix, url] of [['', data.sprites.front_default], ['_back', data.sprites.back_default]]) {
        const destination = new URL(id + suffix + '.png', directory);
        try { await access(destination); continue; } catch {}
        if (!url) throw Error('Sprite ausente: ' + name);
        await writeFile(destination, Buffer.from(await (await fetchData(url)).arrayBuffer()));
    }
    return { species: { name, type: types.join(' / '), level:50, color:colors[data.types[0].type.name],
        id, stats, localSprite:true }, abilities: availableAbilities, moves: choices.slice(0,16), initial: choices.slice(0,4) };
}
const results = [];
for (let i = 0; i < ids.length; i += 8) results.push(...await Promise.all(ids.slice(i, i+8).map(prepare)));
const byName = field => Object.fromEntries(results.map(r => [r.species.name, r[field]]));
const output = '// Generado con scripts/prepare-kanto-completion.mjs.\n' +
    'export const KANTO_COMPLETION_SPECIES = ' + JSON.stringify(results.map(r => r.species), null, 2) + ';\n' +
    'export const KANTO_COMPLETION_ABILITIES = ' + JSON.stringify(byName('abilities'), null, 2) + ';\n' +
    'export const KANTO_COMPLETION_LEARNSETS = ' + JSON.stringify(byName('moves'), null, 2) + ';\n' +
    'export const KANTO_COMPLETION_INITIAL = ' + JSON.stringify(byName('initial'), null, 2) + ';\n';
await writeFile(new URL('src/data/kanto-completion.mjs', root), output, 'utf8');
console.log('Preparadas ' + results.length + ' especies.');
