import { canEquipItem } from './items.mjs';
import { KANTO_ABILITIES } from './kanto-species.mjs';
import { KANTO_COMPLETION_ABILITIES } from './kanto-completion.mjs';
import { JOHTO_ABILITIES } from './johto-species.mjs';
import { HOENN_ABILITIES } from './hoenn-species.mjs';
import { SINNOH_ABILITIES } from './sinnoh-species.mjs';
import { TESELIA_ABILITIES } from './teselia-species.mjs';
import { KALOS_ABILITIES, KALOS_ABILITY_DESCRIPTIONS } from './kalos-species.mjs';
import { ALOLA_ABILITIES } from './alola-species.mjs';
import { GALAR_ABILITIES } from './galar-species.mjs';
import { PALDEA_ABILITIES } from './paldea-species.mjs';
import { FORMAS_ABILITIES } from './forms-species.mjs';
import { ALL_ABILITY_DESCRIPTIONS, ALL_ABILITY_NAMES } from './abilities-catalog.mjs';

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
    ...JOHTO_ABILITIES,
    ...HOENN_ABILITIES,
    ...SINNOH_ABILITIES,
    ...TESELIA_ABILITIES,
    ...KALOS_ABILITIES,
    ...ALOLA_ABILITIES,
    ...GALAR_ABILITIES,
    ...PALDEA_ABILITIES,
    ...FORMAS_ABILITIES,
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
    'Absorbe fuego': 'Absorbe fuego y potencia sus ataques de fuego.',
    'Cálculo Final': 'Potencia sus ataques cuando se mueve después del rival.',
    Competitivo: 'Sube dos niveles el Ataque Especial cuando el rival reduce alguna de sus estadísticas.',
    'Inversión': 'Invierte los cambios de estadísticas que le aplica el rival.',
    'Gran Encanto': 'Puede enamorar al rival que le ataque por contacto.',
    Humedad: 'Evita los movimientos de autodestrucción.',
    Descarga: 'Sube su Ataque o su Ataque Especial al entrar en combate según el rival.',
    Madrugar: 'Se despierta antes de lo normal.',
    'Cuerpo Llama': 'Puede quemar al rival que le ataque por contacto.',
    'Amigo Guardián': 'Reduce el daño que reciben sus aliados en combates dobles.',
    Cacheo: 'Revela el objeto que lleva el rival al entrar en combate.',
    'Curación': 'Puede curar el estado de un aliado al final del turno en combates dobles.',
    Recogemiel: 'Puede recoger miel después del combate.',
    Potencia: 'Duplica su Ataque.',
    Entusiasmo: 'Aumenta su Ataque pero reduce la precisión de sus movimientos.',
    'Hidratación': 'Cura sus problemas de estado cuando llueve.',
    'Iluminación': 'Aumenta la probabilidad de encontrar Pokémon en la hierba alta.',
    'Infiltración': 'Ignora las protecciones del rival.',
    'Defensa Hoja': 'Evita los problemas de estado bajo el sol intenso.',
    'Espejo Mágico': 'Devuelve al rival los movimientos de estado.',
    'Armadura Magma': 'Evita quedarse congelado.',
    Veleta: 'Sube una estadística al azar y baja otra cada turno.',
    Autoestima: 'Sube su Ataque al debilitar a un rival.',
    Despiste: 'Evita caer enamorado.',
    Funda: 'Protege de los efectos del clima y del polvo.',
    Cacos: 'Roba el objeto del rival si le atacan por contacto.',
    Recogida: 'Puede recoger objetos después del combate.',
    'Más': 'Sube su Ataque Especial si un aliado tiene la habilidad Menos.',
    Bromista: 'Los movimientos de estado tienen prioridad +1.',
    Cobardía: 'Sube su Velocidad si le asusta un ataque.',
    'Herbívoro': 'Absorbe los ataques de Planta y sube su Ataque.',
    'Intrépido': 'Permite golpear a Pokémon de tipo Fantasma con movimientos Normales y de Lucha.',
    Dicha: 'Duplica la probabilidad de los efectos secundarios de sus movimientos.',
    Sombratrampa: 'Impide que el rival escape del combate.',
    'Potencia Bruta': 'Aumenta la potencia de sus movimientos pero anula sus efectos secundarios.',
    Encadenado: 'Sus movimientos de golpes múltiples siempre conectan el máximo de veces.',
    'Manto Níveo': 'Aumenta su evasión cuando nieva.',
    Firmeza: 'Sube su Velocidad si retrocede.',
    Ventosas: 'Impide que el rival le fuerce a cambiar.',
    'Superguía': 'Aumenta la probabilidad de golpes críticos.',
    Nerviosismo: 'Evita que el rival coma bayas.',
    'Velo Agua': 'Evita que el rival le queme.',
    'Armadura Frágil': 'Baja su Defensa pero sube su Velocidad al recibir un ataque físico.',
    'Bucle Aire': 'Anula los efectos del clima.',
    Irascible: 'Sube mucho su Ataque cuando recibe un golpe crítico.',
    'Trampa Arena': 'Impide que el rival escape del combate.',
    Aclimatación: 'Anula los efectos del clima.',
    'Cambio Color': 'Cambia su tipo por el del último movimiento que le golpeó.',
    Respondón: 'Invierte los cambios de estadísticas que le aplica el rival.',
    'Efecto Espora': 'Puede paralizar, envenenar o dormir al rival que le toca.',
    Predicción: 'Cambia de forma según el clima.',
    Cosecha: 'Puede recuperar la baya que consumió.',
    'Metal Pesado': 'Duplica su peso.',
    Gélido: 'Recupera PS bajo la nieve.',
    Allanamiento: 'Ignora las protecciones del rival.',
    'Lodo Líquido': 'Cura al rival con drenaje y le daña con Absorbe Agua.',
    'Escudo Magma': 'Evita quedarse congelado.',
    Imán: 'Atrae los movimientos de tipo Acero del rival.',
    'Escama Especial': 'Sube su Defensa si tiene un problema de estado.',
    Menos: 'Sube su Ataque Especial si un aliado tiene la habilidad Plus.',
    Normalidad: 'Sus movimientos se vuelven de tipo Normal.',
    Hurto: 'Roba el objeto del atacante si le golpea por contacto.',
    Antídoto: 'Se cura estando envenenado.',
    'Energía Pura': 'Duplica su Ataque.',
    Rivalidad: 'Sube su Ataque si el rival es del mismo sexo.',
    'Poder Arena': 'Potencia sus movimientos de Tierra, Roca y Acero en la arena.',
    'Sombra Trampa': 'Impide que el rival escape del combate.',
    'Polvo Escudo': 'Evita los efectos secundarios de los movimientos rivales.',
    Simple: 'Duplica los cambios de sus estadísticas.',
    'Roca Sólida': 'Reduce el daño de los movimientos supereficaces.',
    Insonorizar: 'Evita los movimientos de sonido.',
    Rezagado: 'Siempre actúa el último.',
    Colector: 'Absorbe los movimientos de Agua y sube su Ataque Especial.',
    Afortunado: 'Aumenta la probabilidad de golpes críticos.',
    Tumbos: 'Confunde al rival que le intimida y no pierde Precisión si está confuso.',
    'Ímpetu Tóxico': 'Potencia sus ataques si está envenenado.',
    Calco: 'Copia la habilidad del rival al entrar.',
    Ausente: 'Solo actúa un turno de cada dos.',
    Liviano: 'Sube su Velocidad al perder su objeto.',
    'Humo Blanco': 'Evita que el rival le baje las estadísticas.',
    Surcavientos: 'Se vuelve inmune a los movimientos de Viento y sube su Ataque.',
    Superguarda: 'Solo recibe daño supereficaz.',
    'Piel Milagro': 'Aumenta su evasión frente a los movimientos de estado.',
    Detonación: 'Explota y daña al rival cuando se debilita.',
    'Mal Sueño': 'Daña al rival dormido al final del turno.',
    Sacapecho: 'Su Defensa no puede bajar.',
    Filtro: 'Recibe menos daño de los movimientos supereficaces.',
    'Ímpetu Ardiente': 'Sube su Ataque Especial si está quemado.',
    'Don Floral': 'Sube su Ataque y su Defensa Especial bajo el sol.',
    Compiescolta: 'Reduce el daño que reciben sus aliados en combates dobles.',
    Ignófugo: 'Reduce a la mitad el daño de los movimientos de Fuego.',
    Zoquete: 'No puede usar su objeto equipado.',
    Rompemoldes: 'Ignora las habilidades del rival.',
    Electromotor: 'Sube su Velocidad cuando le golpea un movimiento Eléctrico.',
    Multitipo: 'Cambia su tipo según el objeto que lleve.',
    'Toque Tóxico': 'Puede envenenar al rival que le toca.',
    Audaz: 'Potencia sus movimientos con retroceso.',
    Cortante: 'Potencia sus movimientos cortantes.',
    'Inicio Lento': 'Empieza con el Ataque y la Velocidad reducidos a la mitad.',
    Impasible: 'Sube su Velocidad si retrocede.',
    Hedor: 'Puede hacer retroceder al rival con sus movimientos.',
    Flaqueza: 'Reduce a la mitad Ataque y At. especial con pocos PS.',
    Alerta: 'Conoce el mejor movimiento del rival.',
    'Alma Cura': 'Puede curar el estado de un aliado en combates dobles.',
    Ilusión: 'Entra disfrazado como el último Pokémon del equipo.',
    Momia: 'El rival que le toca por contacto adopta la habilidad Momia.',
    Terravoltaje: 'Ignora las habilidades del rival.',
    Turbollama: 'Ignora las habilidades del rival.',
    Tinovictoria: 'Aumenta la precisión de todos los movimientos.',
    'Modo Daruma': 'Cambia de forma y de estadísticas con pocos PS.',
    'Táctica Gorilla': 'Aumenta mucho su Ataque, pero solo puede usar un movimiento.'
};

Object.assign(ABILITY_DESCRIPTIONS, KALOS_ABILITY_DESCRIPTIONS, ALL_ABILITY_DESCRIPTIONS);

export { ALL_ABILITY_NAMES };

export function getAbilityOptions(name) {
    const base = ABILITIES[name] || [];
    return base.length ? base : ['Sin habilidad'];
}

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
    const ability = abilities.includes(saved?.ability) ? saved.ability
        : (saved?.ability && ALL_ABILITY_NAMES.includes(saved.ability)) ? saved.ability
        : abilities[0];
    pokemon.build = {
        ivs, evs,
        nickname: cleanNickname(saved?.nickname),
        level: Number.isInteger(saved?.level) && saved.level >= 1 && saved.level <= 100 ? saved.level : (pokemon.level ?? 50),
        nature: NATURES.some(n => n.name === saved?.nature) ? saved.nature : 'Fuerte',
        ability,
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
