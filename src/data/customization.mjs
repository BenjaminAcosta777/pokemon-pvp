import { canEquipItem } from './items.mjs';
import { KANTO_ABILITIES } from './kanto-species.mjs';
import { KANTO_COMPLETION_ABILITIES } from './kanto-completion.mjs';

export const STATS = [
    ['hp', 'PS'], ['atk', 'Ataque'], ['def', 'Defensa'],
    ['spa', 'At. especial'], ['spd', 'Def. especial'], ['spe', 'Velocidad']
];

const natureRows = [
    ['Fuerte', 'Huraña', 'Firme', 'Pícara', 'Audaz'],
    ['Osada', 'Dócil', 'Agitada', 'Floja', 'Plácida'],
    ['Modesta', 'Afable', 'Tímida', 'Alocada', 'Mansa'],
    ['Serena', 'Amable', 'Cauta', 'Rara', 'Grosera'],
    ['Miedosa', 'Activa', 'Alegre', 'Ingenua', 'Seria']
];
const natureStats = ['atk', 'def', 'spa', 'spd', 'spe'];
export const NATURES = natureRows.flatMap((row, up) => row.map((name, down) => ({
    name, up: up === down ? null : natureStats[up], down: up === down ? null : natureStats[down]
})));

export const ABILITIES = {
    ...KANTO_ABILITIES,
    ...KANTO_COMPLETION_ABILITIES,
    Scyther: ['Enjambre', 'Experto'], Electrode: ['Electricidad estática'],
    Marowak: ['Cabeza Roca'], Magneton: ['Robustez'], Sandslash: ['Velo arena'], Slowbro: ['Regeneración'],
    Clefable: ['Ignorante'], Chansey: ['Cura natural'], Golem: ['Robustez'],
    Cloyster: ['Caparazón'], Exeggutor: ['Clorofila'], Mew: ['Sincronía'],
    Nidoking: ['Punto tóxico'], Starmie: ['Cura natural'], Gyarados: ['Intimidación'],
    Lapras: ['Absorbe Agua'], Aerodactyl: ['Presión'], Zapdos: ['Presión'],
    Ferrothorn: ['Punta Acero'], Corviknight: ['Presión'], Toxapex: ['Regeneración'],
    Incineroar: ['Intimidación'], Forretress: ['Robustez'], Glimmora: ['Capa Tóxica'],
    Kingdra: ['Nado rápido'], Excadrill: ['Ímpetu Arena'], Beartic: ['Quitanieves'],
    Pelipper: ['Llovizna'], Torkoal: ['Sequía'], Tyranitar: ['Chorro Arena'], Abomasnow: ['Nevada'],
    'Tapu Koko': ['Electrogénesis'], Rillaboom: ['Herbogénesis', 'Espesura'],
    'Tapu Fini': ['Nebulogénesis'], Indeedee: ['Psicogénesis'],
    Feraligatr: ['Torrente'],
    Sceptile: ['Espesura'],
    Blaziken: ['Mar llamas', 'Impulso'],
    Swampert: ['Torrente'],
    Torterra: ['Espesura'],
    Infernape: ['Mar llamas', 'Puño Férreo'],
    Empoleon: ['Torrente'],
    Raichu: ['Electricidad estática', 'Pararrayos'],
    Alakazam: ['Sincronía', 'Foco interno'],
    Machamp: ['Agallas', 'Indefenso'],
    Vaporeon: ['Absorbe Agua'],
    Jolteon: ['Absorbe Electricidad', 'Pies rápidos'],
    Flareon: ['Absorbe fuego', 'Agallas'],
    Dragonite: ['Fuerza Mental', 'Multiescamas'],
    Scizor: ['Enjambre', 'Experto', 'Metal Liviano'],
    Metagross: ['Cuerpo Puro', 'Metal Liviano'],
    Typhlosion: ['Mar llamas', 'Absorbe fuego'],
    Samurott: ['Torrente', 'Caparazón'],
    Decidueye: ['Espesura', 'Remoto'],
    Cinderace: ['Mar llamas', 'Líbero'],
    Meowscarada: ['Espesura', 'Mutatipo'],
    Pikachu: ['Electricidad estática', 'Pararrayos'],
    Charizard: ['Mar llamas', 'Poder solar'],
    Blastoise: ['Torrente', 'Cura lluvia'],
    Venusaur: ['Espesura', 'Clorofila'],
    Gengar: ['Cuerpo maldito'],
    Lucario: ['Foco interno', 'Justiciero'],
    Garchomp: ['Velo arena', 'Piel tosca'],
    Eevee: ['Fuga', 'Adaptable', 'Anticipación'],
    Snorlax: ['Inmunidad', 'Sebo', 'Gula'],
    Gardevoir: ['Sincronía', 'Rastro', 'Telepatía'],
    Greninja: ['Torrente', 'Mutatipo'],
    Arcanine: ['Intimidación', 'Absorbe fuego', 'Justiciero']
};

export const ABILITY_DESCRIPTIONS = {
    Mudar: 'Puede curar su problema de estado al final del turno.',
    'Muro Mágico': 'Evita el daño indirecto.',
    Tenacidad: 'Sube dos niveles el Ataque Especial si el rival reduce una estadística.',
    'Piel Seca': 'Absorbe Agua, recibe más daño de Fuego y cambia sus PS con el clima.',
    'Ritmo Propio': 'Evita la confusión.',
    Impostor: 'Se transforma en el rival al entrar en combate.',
    'Ojo Compuesto': 'Aumenta la precisión de sus movimientos.',
    Cromolente: 'Duplica el daño de ataques poco eficaces.',
    Insomnio: 'Evita quedarse dormido.',
    Flexibilidad: 'Evita la parálisis.',
    'Corte Fuerte': 'Evita que el rival reduzca su Ataque.',
    'Vista Lince': 'Evita que el rival reduzca su precisión.',
    'Espíritu Vital': 'Evita quedarse dormido.',
    Viscosidad: 'Impide que el rival le quite su objeto.',
    Francotirador: 'Aumenta el daño de los golpes críticos.',
    'Armadura Batalla': 'Evita recibir golpes críticos.',
    'Levitación': 'Evita los ataques de tipo Tierra.',
    'Cabeza Roca': 'Evita el daño de retroceso de los ataques.',
    'Ignorante': 'Ignora los cambios de estadísticas del rival al intercambiar daño.',
    'Punto tóxico': 'Puede envenenar al rival al hacer contacto.',
    'Cura natural': 'Cura los problemas de estado al retirarse.',
    'Punta Acero': 'Daña al rival al recibir un movimiento de contacto.',
    'Presión': 'Consume un PP adicional de los movimientos rivales dirigidos a este Pokémon.',
    Regeneración: 'Recupera un tercio de sus PS al retirarse.',
    Robustez: 'Sobrevive con 1 PS a un golpe desde todos sus PS.',
    'Capa Tóxica': 'Esparce Púas Tóxicas al recibir un ataque físico.',
    'Nado rápido': 'Duplica la velocidad cuando llueve.',
    'Ímpetu Arena': 'Duplica la velocidad durante una tormenta de arena.',
    Quitanieves: 'Duplica la velocidad cuando nieva.',
    Llovizna: 'Hace que llueva al entrar en combate.',
    'Sequía': 'Activa el sol intenso al entrar en combate.',
    'Chorro Arena': 'Activa una tormenta de arena al entrar en combate.',
    Nevada: 'Activa la nieve al entrar en combate.',
    'Electrogénesis': 'Activa el campo eléctrico al entrar en combate.',
    'Herbogénesis': 'Activa el campo de hierba al entrar en combate.',
    'Nebulogénesis': 'Activa el campo de niebla al entrar en combate.',
    'Psicogénesis': 'Activa el campo psíquico al entrar en combate.',
    Impulso: 'Aumenta la velocidad al final de cada turno.',
    'Puño Férreo': 'Potencia los movimientos de puñetazo.',
    Agallas: 'Aumenta el ataque cuando tiene un problema de estado.',
    Indefenso: 'Los movimientos de ambos Pokémon no fallan por precisión.',
    'Absorbe Agua': 'Absorbe ataques de agua y recupera PS.',
    'Absorbe Electricidad': 'Absorbe ataques eléctricos y recupera PS.',
    'Pies rápidos': 'Aumenta la velocidad si tiene un problema de estado.',
    'Fuerza Mental': 'Evita que el Pokémon retroceda.',
    Multiescamas: 'Reduce el daño recibido cuando tiene todos sus PS.',
    Enjambre: 'Potencia los ataques de tipo Bicho con pocos PS.',
    Experto: 'Potencia los movimientos de hasta 60 de potencia.',
    'Metal Liviano': 'Reduce el peso del Pokémon a la mitad.',
    'Cuerpo Puro': 'Evita que el rival reduzca sus estadísticas.',
    'Caparazón': 'Evita los golpes críticos.',
    Remoto: 'Evita los efectos de contacto con el rival.',
    'Líbero': 'Adopta el tipo del primer movimiento al entrar.',
    'Electricidad estática': 'Puede paralizar al rival por contacto.',
    Pararrayos: 'Absorbe ataques eléctricos y sube el ataque especial.',
    'Mar llamas': 'Potencia el fuego con pocos PS.',
    'Poder solar': 'Potencia el ataque especial bajo el sol.',
    Torrente: 'Potencia el agua con pocos PS.',
    'Cura lluvia': 'Recupera PS cuando llueve.',
    Espesura: 'Potencia la planta con pocos PS.',
    Clorofila: 'Duplica la velocidad bajo el sol.',
    'Cuerpo maldito': 'Puede inutilizar el movimiento recibido.',
    'Foco interno': 'Evita el retroceso.',
    Justiciero: 'Sube el ataque al recibir un ataque siniestro.',
    'Velo arena': 'Aumenta la evasión en tormenta de arena.',
    'Piel tosca': 'Daña al rival cuando entra en contacto.',
    Fuga: 'Permite huir de combates salvajes.',
    Adaptable: 'Aumenta la bonificación por ataques del mismo tipo.',
    Anticipación: 'Advierte de movimientos peligrosos.',
    Inmunidad: 'Evita el envenenamiento.',
    Sebo: 'Reduce el daño de fuego y hielo.',
    Gula: 'Permite comer bayas antes de lo habitual.',
    'Sincronía': 'Devuelve ciertos estados al rival.',
    Rastro: 'Copia la habilidad del rival al entrar.',
    Telepatía: 'Evita ataques de aliados en combates múltiples.',
    Mutatipo: 'Adopta el tipo del primer movimiento al entrar.',
    Intimidación: 'Reduce el ataque del rival al entrar.',
    'Absorbe fuego': 'Absorbe fuego y potencia sus ataques de fuego.'
};

export function getBuild(pokemon) {
    if (pokemon.build) return pokemon.build;
    let saved;
    try { saved = JSON.parse(globalThis.localStorage?.getItem('pokemon-pvp-build-' + pokemon.name) || 'null'); } catch {}
    const ivs = Object.fromEntries(STATS.map(([key]) => [key, 31]));
    const evs = Object.fromEntries(STATS.map(([key]) => [key, 0]));
    let remaining = 510;
    for (const [key] of STATS) {
        if (Number.isInteger(saved?.ivs?.[key])) ivs[key] = Math.max(0, Math.min(31, saved.ivs[key]));
        if (Number.isInteger(saved?.evs?.[key])) evs[key] = Math.max(0, Math.min(252, remaining, saved.evs[key]));
        remaining -= evs[key];
    }
    const abilities = ABILITIES[pokemon.name] || [];
    pokemon.build = {
        ivs, evs,
        nickname: cleanNickname(saved?.nickname),
        level: Number.isInteger(saved?.level) && saved.level >= 1 && saved.level <= 100 ? saved.level : (pokemon.level ?? 50),
        nature: NATURES.some(n => n.name === saved?.nature) ? saved.nature : 'Fuerte',
        ability: abilities.includes(saved?.ability) ? saved.ability : abilities[0],
        item: canEquipItem(saved?.item, pokemon.name) ? saved.item : 'ninguno'
    };
    return pokemon.build;
}

export function cleanNickname(value) {
    return typeof value === 'string' ? [...value.replace(/[\u0000-\u001f\u007f]/g, '').trim()].slice(0, 12).join('') : '';
}

export function setNickname(pokemon, value) {
    getBuild(pokemon).nickname = cleanNickname(value);
    saveBuild(pokemon);
}

export function displayName(pokemon) {
    return cleanNickname(getBuild(pokemon).nickname) || pokemon.name;
}

export function saveBuild(pokemon) {
    if (pokemon.isOpponent) return;
    try { globalThis.localStorage?.setItem('pokemon-pvp-build-' + pokemon.name, JSON.stringify(getBuild(pokemon))); } catch {}
}

export function getLevel(pokemon) {
    const level = getBuild(pokemon).level;
    return Number.isInteger(level) && level >= 1 && level <= 100 ? level : (pokemon.level ?? 50);
}

export function setLevel(pokemon, value) {
    if (!Number.isFinite(value)) return;
    getBuild(pokemon).level = Math.max(1, Math.min(100, Math.trunc(value)));
    saveBuild(pokemon);
}

export function natureMultiplier(nature, stat) {
    const n = NATURES.find(item => item.name === nature);
    return n?.up === stat ? 1.1 : n?.down === stat ? 0.9 : 1;
}

export function calculateStats(pokemon) {
    const build = getBuild(pokemon);
    const level = getLevel(pokemon);
    return Object.fromEntries(STATS.map(([key]) => {
        const core = Math.floor((2 * pokemon.stats[key] + build.ivs[key] + Math.floor(build.evs[key] / 4)) * level / 100);
        return [key, key === 'hp' ? core + level + 10 : Math.floor((core + 5) * natureMultiplier(build.nature, key))];
    }));
}

export function setBuildValue(pokemon, kind, stat, value) {
    const build = getBuild(pokemon);
    if (!['ivs', 'evs'].includes(kind) || !STATS.some(([key]) => key === stat) || !Number.isFinite(value)) return;
    const otherEVs = STATS.reduce((sum, [key]) => sum + (key === stat ? 0 : build.evs[key]), 0);
    const max = kind === 'ivs' ? 31 : Math.min(252, 510 - otherEVs);
    build[kind][stat] = Math.max(0, Math.min(max, Math.trunc(value)));
    saveBuild(pokemon);
}
