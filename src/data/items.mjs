import { applyStatus } from './status.mjs';

const TYPE_ITEMS = {
    carbon: ['Carbón', 'Fuego'],
    aguaMistica: ['Agua Mística', 'Agua'],
    milagroSemilla: ['Semilla Milagro', 'Planta'],
    iman: ['Imán', 'Eléctrico'],
    hieloEterno: ['Hielo Eterno', 'Hielo'],
    cinturonNegro: ['Cinturón Negro', 'Lucha'],
    aguijonVeneno: ['Aguijón Veneno', 'Veneno'],
    arenaSuave: ['Arena Suave', 'Tierra'],
    picoAfilado: ['Pico Afilado', 'Volador'],
    piedraMental: ['Piedra Mental', 'Psíquico'],
    brazaleteBug: ['Brazalete Insecto', 'Bicho'], // placeholder replaced below
    piedraDura: ['Piedra Dura', 'Roca'],
    hechizo: ['Etiqueta Hechizo', 'Fantasma'],
    colmilloDragon: ['Colmillo Dragón', 'Dragón'],
    gafasOscuras: ['Gafas Oscuras', 'Siniestro'],
    mantoMetalico: ['Manto Metálico', 'Acero'],
    rocaLuna: ['Roca Lunar', 'Hada']
};
delete TYPE_ITEMS.brazaleteBug;
TYPE_ITEMS.pulseraBicho = ['Pulsera Insecto', 'Bicho'];

const PLATES = {
    placaLlama: ['Placa Llama', 'Fuego'],
    placaTemporal: ['Placa Temporal', 'Agua'],
    placaPradera: ['Placa Pradera', 'Planta'],
    placaVoltio: ['Placa Voltio', 'Eléctrico'],
    placaGelo: ['Placa Gélida', 'Hielo'],
    placaPuno: ['Placa Puño', 'Lucha'],
    placaToxica: ['Placa Tóxica', 'Veneno'],
    placaTerra: ['Placa Tierra', 'Tierra'],
    placaCielo: ['Placa Cielo', 'Volador'],
    placaMente: ['Placa Mente', 'Psíquico'],
    placaInsecto: ['Placa Insecto', 'Bicho'],
    placaPiedra: ['Placa Piedra', 'Roca'],
    placaLucha: ['Placa Lucha', 'Lucha'],
    placaMaldita: ['Placa Maldita', 'Fantasma'],
    placaDraco: ['Placa Draco', 'Dragón'],
    placaOscura: ['Placa Oscura', 'Siniestro'],
    placaHierro: ['Placa Hierro', 'Acero'],
    placaHada: ['Placa Hada', 'Hada']
};

const RESIST_BERRIES = {
    bayaOcca: ['Baya Occa', 'Fuego'],
    bayaPassho: ['Baya Passho', 'Agua'],
    bayaWacan: ['Baya Wacan', 'Eléctrico'],
    bayaRindo: ['Baya Rindo', 'Planta'],
    bayaYache: ['Baya Yache', 'Hielo'],
    bayaChople: ['Baya Chople', 'Lucha'],
    bayaKebia: ['Baya Kebia', 'Veneno'],
    bayaShuca: ['Baya Shuca', 'Tierra'],
    bayaCoba: ['Baya Coba', 'Volador'],
    bayaPayapa: ['Baya Payapa', 'Psíquico'],
    bayaTanga: ['Baya Tanga', 'Roca'],
    bayaCharti: ['Baya Charti', 'Fantasma'],
    bayaKasib: ['Baya Kasib', 'Siniestro'],
    bayaHaban: ['Baya Haban', 'Dragón'],
    bayaRoseli: ['Baya Roseli', 'Hada']
};

const typeItemEntries = Object.fromEntries(Object.entries(TYPE_ITEMS).map(([key, [name, type]]) => [
    key, { name, category: 'objects', type, description: `Potencia los movimientos de tipo ${type} ×1,2.` }
]));
const plateEntries = Object.fromEntries(Object.entries(PLATES).map(([key, [name, type]]) => [
    key, { name, category: 'objects', plateType: type, species: 'Arceus', description: `Arceus adopta el tipo ${type} y potencia sus movimientos ×1,2.` }
]));
const resistBerryEntries = Object.fromEntries(Object.entries(RESIST_BERRIES).map(([key, [name, type]]) => [
    key, { name, category: 'berries', resistType: type, description: `Al recibir un golpe ${type}, reduce su daño a la mitad.` }
]));

export const ITEMS = {
    ninguno: { name: 'Ninguno', category: 'objects', description: 'Sin objeto equipado.' },
    restos: { name: 'Restos', category: 'objects', description: 'Recupera 1/16 de los PS al final del turno.' },
    vidasfera: { name: 'Vidasfera', category: 'objects', description: 'Aumenta el daño un 30% y consume 1/10 de los PS al atacar.' },
    bandaFocus: { name: 'Banda Focus', category: 'objects', description: 'Sobrevive con 1 PS a un golpe si estaba al máximo.' },
    cintaFocus: { name: 'Cinta Focus', category: 'objects', description: '10% de sobrevivir con 1 PS a un golpe letal si estaba al máximo.' },
    botasGruesas: { name: 'Botas Gruesas', category: 'objects', description: 'Evita los efectos de las trampas de entrada.' },
    cintaEleccion: { name: 'Cinta Elegida', category: 'objects', description: 'Ataque ×1,5. Solo permite usar el primer movimiento elegido.', choice: 'atk' },
    gafasEleccion: { name: 'Gafas Elegidas', category: 'objects', description: 'At. especial ×1,5. Fija el primer movimiento elegido.', choice: 'spa' },
    panuelEleccion: { name: 'Pañuelo Elegido', category: 'objects', description: 'Velocidad ×1,5. Fija el primer movimiento elegido.', choice: 'spe' },
    chalecoAsalto: { name: 'Chaleco Asalto', category: 'objects', description: 'Defensa Especial ×1,5. No puede usar movimientos de estado.' },
    cinturonExperto: { name: 'Cinturón Experto', category: 'objects', description: 'Potencia ×1,2 los movimientos supereficaces.' },
    bandaMuscular: { name: 'Banda Muscular', category: 'objects', description: 'Potencia ×1,1 los movimientos físicos.' },
    gafasExpertas: { name: 'Gafas Expertas', category: 'objects', description: 'Potencia ×1,1 los movimientos especiales.' },
    rocaRey: { name: 'Roca del Rey', category: 'objects', description: '10% de hacer retroceder al rival con sus golpes.' },
    colmilloAgudo: { name: 'Colmillo Agudo', category: 'objects', description: '10% de hacer retroceder al rival con sus golpes.' },
    lenteSaturada: { name: 'Lente Saturada', category: 'objects', description: 'Aumenta la probabilidad de golpe crítico.' },
    cascoRoca: { name: 'Casco Roca', category: 'objects', description: 'Daña 1/6 de los PS máximos al atacante que le golpea por contacto.' },
    cascaraMuda: { name: 'Cáscara Muda', category: 'objects', description: 'Permite escapar de trampas y bloqueos (se consume).' },
    hierbaBlanca: { name: 'Hierba Blanca', category: 'objects', description: 'Restaura de inmediato las estadísticas bajadas (se consume).' },
    hierbaMental: { name: 'Hierba Mental', category: 'objects', description: 'Cura la Mofa y otros bloqueos mentales (se consume).' },
    hierbaEspejo: { name: 'Hierba Espejo', category: 'objects', description: 'Copia las subidas de estadísticas del rival al entrar (se consume).' },
    bolaFerrea: { name: 'Bola Férrea', category: 'objects', description: 'Reduce a la mitad la Velocidad y hace débil a Tierra.' },
    orbeLlama: { name: 'Orbe Llama', category: 'objects', description: 'Quema al portador al final del turno.' },
    orbeToxica: { name: 'Orbe Tóxica', category: 'objects', description: 'Envenena gravemente al portador al final del turno.' },
    rocaMojada: { name: 'Roca Mojada', category: 'objects', description: 'La lluvia que invoque dura más.' },
    rocaCalor: { name: 'Roca Calor', category: 'objects', description: 'El sol que invoque dura más.' },
    rocaSuave: { name: 'Roca Suave', category: 'objects', description: 'La tormenta de arena que invoque dura más.' },
    rocaHelada: { name: 'Roca Helada', category: 'objects', description: 'La nieve que invoque dura más.' },
    bolaLuminosa: { name: 'Bola Luminosa', category: 'objects', species: 'Pikachu', description: 'Duplica Ataque y At. especial de Pikachu.' },
    huesoGrueso: { name: 'Hueso Grueso', category: 'objects', species: 'Marowak', description: 'Duplica el Ataque de Marowak.' },
    polvoMetalico: { name: 'Polvo Metálico', category: 'objects', species: 'Ditto', description: 'Multiplica ×1,5 la Defensa y Def. especial de Ditto.' },
    polvoVeloz: { name: 'Polvo Veloz', category: 'objects', species: 'Ditto', description: 'Duplica la Velocidad de Ditto.' },
    dienteMarino: { name: 'Diente Marino', category: 'objects', species: 'Clamperl', description: 'Duplica el At. especial de Clamperl.' },
    escamaMarina: { name: 'Escama Marina', category: 'objects', species: 'Clamperl', description: 'Duplica la Def. especial de Clamperl.' },
    rocioDivino: { name: 'Rocío Divino', category: 'objects', speciesList: ['Latias', 'Latios'], description: 'Multiplica ×1,2 el At. especial y la Def. especial de Latias y Latios.' },
    punoSuerte: { name: 'Puño Suerte', category: 'objects', species: 'Chansey', description: 'Chansey hace golpes críticos con mucha más frecuencia.' },
    palo: { name: 'Palo', category: 'objects', species: "Farfetch'd", description: 'Farfetch’d hace golpes críticos con mucha más frecuencia.' },
    ...typeItemEntries,
    ...plateEntries,
    bayaZidra: { name: 'Baya Zidra', category: 'berries', description: 'Al llegar a la mitad de PS, recupera un cuarto de los PS máximos.' },
    bayaAranja: { name: 'Baya Aranja', category: 'berries', description: 'Al llegar a la mitad de PS, recupera 10 PS.' },
    zumoBaya: { name: 'Zumo de Baya', category: 'berries', description: 'Al llegar a la mitad de PS, recupera 20 PS.' },
    bayaZiuela: { name: 'Baya Ziuela', category: 'berries', description: 'Cura cualquier problema de estado y la confusión.' },
    bayaZreza: { name: 'Baya Cheri', category: 'berries', description: 'Cura la parálisis.', cures: ['paralisis'] },
    bayaMeloc: { name: 'Baya Meloc', category: 'berries', description: 'Cura el veneno.', cures: ['veneno', 'toxico'] },
    bayaChesto: { name: 'Baya Chesto', category: 'berries', description: 'Cura el sueño.', cures: ['sueno'] },
    bayaDuca: { name: 'Baya Duca', category: 'berries', description: 'Cura la quemadura.', cures: ['quemadura'] },
    bayaAsper: { name: 'Baya Asper', category: 'berries', description: 'Cura la congelación.', cures: ['congelacion'] },
    bayaKoa: { name: 'Baya Koa', category: 'berries', description: 'Al llegar a la mitad de PS, recupera la mitad de los PS (puede confundir).', healBerry: { fraction: .5, threshold: .5, confuseChance: .5 } },
    bayaGuaya: { name: 'Baya Guaya', category: 'berries', description: 'Al llegar a la mitad de PS, recupera la mitad de los PS (puede confundir).', healBerry: { fraction: .5, threshold: .5, confuseChance: .5 } },
    bayaHigogui: { name: 'Baya Higogui', category: 'berries', description: 'Con 25% de PS o menos, recupera un tercio de los PS máximos.', healBerry: { fraction: 1 / 3, threshold: .25 } },
    bayaQuesera: { name: 'Baya Quesera', category: 'berries', description: 'Con 25% de PS o menos, recupera un tercio de los PS máximos.', healBerry: { fraction: 1 / 3, threshold: .25 } },
    bayaLiechi: { name: 'Baya Liechi', category: 'berries', description: 'Con 25% de PS o menos, sube mucho el Ataque.', statBerry: 'atk' },
    bayaGanlon: { name: 'Baya Ganlon', category: 'berries', description: 'Con 25% de PS o menos, sube mucho la Defensa.', statBerry: 'def' },
    bayaSalac: { name: 'Baya Salac', category: 'berries', description: 'Con 25% de PS o menos, sube mucho la Velocidad.', statBerry: 'spe' },
    bayaPetaya: { name: 'Baya Petaya', category: 'berries', description: 'Con 25% de PS o menos, sube mucho el At. especial.', statBerry: 'spa' },
    bayaApicot: { name: 'Baya Apicot', category: 'berries', description: 'Con 25% de PS o menos, sube mucho la Def. especial.', statBerry: 'spd' },
    bayaEstrella: { name: 'Baya Estrella', category: 'berries', description: 'Al llegar a la mitad de PS, sube mucho una estadística al azar.', statBerry: 'random+' },
    bayaMenta: { name: 'Baya Menta', category: 'berries', description: 'Restaura 10 PP al movimiento con menos PP restantes.' },
    bayaJaboca: { name: 'Baya Jaboca', category: 'berries', description: 'Cuando le golpean con un movimiento físico, daña al atacante (1/8 PS).' },
    bayaRowap: { name: 'Baya Rowap', category: 'berries', description: 'Cuando le golpean con un movimiento especial, daña al atacante (1/8 PS).' },
    bayaKee: { name: 'Baya Kee', category: 'berries', description: 'Cuando le golpea un movimiento físico, sube su Defensa.' },
    bayaMaranga: { name: 'Baya Maranga', category: 'berries', description: 'Cuando le golpea un movimiento especial, sube su Def. especial.' },
    venusaurita: { name: 'Venusaurita', category: 'mega', species: 'Venusaur', description: 'Permite megaevolucionar a Venusaur en combate.' },
    charizarditaX: { name: 'Charizardita X', category: 'mega', species: 'Charizard', description: 'Permite megaevolucionar a Charizard en combate.' },
    blastoisita: { name: 'Blastoisita', category: 'mega', species: 'Blastoise', description: 'Permite megaevolucionar a Blastoise en combate.' },
    alakazamita: { name: 'Alakazamita', category: 'mega', species: 'Alakazam', description: 'Permite megaevolucionar a Alakazam en combate.' },
    gengarita: { name: 'Gengarita', category: 'mega', species: 'Gengar', description: 'Permite megaevolucionar a Gengar en combate.' },
    kangaskhanita: { name: 'Kangaskhanita', category: 'mega', species: 'Kangaskhan', description: 'Permite megaevolucionar a Kangaskhan en combate.' },
    pinsirita: { name: 'Pinsirita', category: 'mega', species: 'Pinsir', description: 'Permite megaevolucionar a Pinsir en combate.' },
    gyaradosita: { name: 'Gyaradosita', category: 'mega', species: 'Gyarados', description: 'Permite megaevolucionar a Gyarados en combate.' },
    aerodactilita: { name: 'Aerodactilita', category: 'mega', species: 'Aerodactyl', description: 'Permite megaevolucionar a Aerodactyl en combate.' },
    mewtwoitaX: { name: 'Mewtwoita X', category: 'mega', species: 'Mewtwo', description: 'Permite megaevolucionar a Mewtwo en combate.' },
    ampharosita: { name: 'Ampharosita', category: 'mega', species: 'Ampharos', description: 'Permite megaevolucionar a Ampharos en combate.' },
    scizorita: { name: 'Scizorita', category: 'mega', species: 'Scizor', description: 'Permite megaevolucionar a Scizor en combate.' },
    heracrossita: { name: 'Heracrossita', category: 'mega', species: 'Heracross', description: 'Permite megaevolucionar a Heracross en combate.' },
    houndoomita: { name: 'Houndoomita', category: 'mega', species: 'Houndoom', description: 'Permite megaevolucionar a Houndoom en combate.' },
    tyranitarita: { name: 'Tyranitarita', category: 'mega', species: 'Tyranitar', description: 'Permite megaevolucionar a Tyranitar en combate.' },
    blazikenita: { name: 'Blazikenita', category: 'mega', species: 'Blaziken', description: 'Permite megaevolucionar a Blaziken en combate.' },
    gardevoirita: { name: 'Gardevoirita', category: 'mega', species: 'Gardevoir', description: 'Permite megaevolucionar a Gardevoir en combate.' },
    mawilita: { name: 'Mawilita', category: 'mega', species: 'Mawile', description: 'Permite megaevolucionar a Mawile en combate.' },
    aggronita: { name: 'Aggronita', category: 'mega', species: 'Aggron', description: 'Permite megaevolucionar a Aggron en combate.' },
    medichamita: { name: 'Medichamita', category: 'mega', species: 'Medicham', description: 'Permite megaevolucionar a Medicham en combate.' },
    manectricita: { name: 'Manectricita', category: 'mega', species: 'Manectric', description: 'Permite megaevolucionar a Manectric en combate.' },
    banettita: { name: 'Banettita', category: 'mega', species: 'Banette', description: 'Permite megaevolucionar a Banette en combate.' },
    absolita: { name: 'Absolita', category: 'mega', species: 'Absol', description: 'Permite megaevolucionar a Absol en combate.' },
    garchompita: { name: 'Garchompita', category: 'mega', species: 'Garchomp', description: 'Permite megaevolucionar a Garchomp en combate.' },
    lucarita: { name: 'Lucarita', category: 'mega', species: 'Lucario', description: 'Permite megaevolucionar a Lucario en combate.' },
    abomasnowita: { name: 'Abomasnowita', category: 'mega', species: 'Abomasnow', description: 'Permite megaevolucionar a Abomasnow en combate.' },
    beedrillita: { name: 'Beedrillita', category: 'mega', species: 'Beedrill', description: 'Permite megaevolucionar a Beedrill en combate.' },
    pidgeotita: { name: 'Pidgeotita', category: 'mega', species: 'Pidgeot', description: 'Permite megaevolucionar a Pidgeot en combate.' },
    slowbronita: { name: 'Slowbronita', category: 'mega', species: 'Slowbro', description: 'Permite megaevolucionar a Slowbro en combate.' },
    steelixita: { name: 'Steelixita', category: 'mega', species: 'Steelix', description: 'Permite megaevolucionar a Steelix en combate.' },
    sceptilita: { name: 'Sceptilita', category: 'mega', species: 'Sceptile', description: 'Permite megaevolucionar a Sceptile en combate.' },
    swampertita: { name: 'Swampertita', category: 'mega', species: 'Swampert', description: 'Permite megaevolucionar a Swampert en combate.' },
    sableynita: { name: 'Sableynita', category: 'mega', species: 'Sableye', description: 'Permite megaevolucionar a Sableye en combate.' },
    sharpedonita: { name: 'Sharpedonita', category: 'mega', species: 'Sharpedo', description: 'Permite megaevolucionar a Sharpedo en combate.' },
    cameruptita: { name: 'Cameruptita', category: 'mega', species: 'Camerupt', description: 'Permite megaevolucionar a Camerupt en combate.' },
    altarianita: { name: 'Altarianita', category: 'mega', species: 'Altaria', description: 'Permite megaevolucionar a Altaria en combate.' },
    glalita: { name: 'Glalita', category: 'mega', species: 'Glalie', description: 'Permite megaevolucionar a Glalie en combate.' },
    salamencita: { name: 'Salamencita', category: 'mega', species: 'Salamence', description: 'Permite megaevolucionar a Salamence en combate.' },
    metagrossita: { name: 'Metagrossita', category: 'mega', species: 'Metagross', description: 'Permite megaevolucionar a Metagross en combate.' },
    latiasita: { name: 'Latiasita', category: 'mega', species: 'Latias', description: 'Permite megaevolucionar a Latias en combate.' },
    latiosita: { name: 'Latiosita', category: 'mega', species: 'Latios', description: 'Permite megaevolucionar a Latios en combate.' },
    lopunnita: { name: 'Lopunnita', category: 'mega', species: 'Lopunny', description: 'Permite megaevolucionar a Lopunny en combate.' },
    galladita: { name: 'Galladita', category: 'mega', species: 'Gallade', description: 'Permite megaevolucionar a Gallade en combate.' },
    audinita: { name: 'Audinita', category: 'mega', species: 'Audino', description: 'Permite megaevolucionar a Audino en combate.' },
    diancita: { name: 'Diancita', category: 'mega', species: 'Diancie', description: 'Permite megaevolucionar a Diancie en combate.' },
    ...resistBerryEntries
};

const speciesOf = pokemon => pokemon?.speciesName || pokemon?.name;
export function canEquipItem(key, species) {
    const item = ITEMS[key];
    if (!item) return false;
    return (!item.species && !item.speciesList) || item.species === species || Boolean(item.speciesList?.includes(species));
}
export function itemStat(pokemon, stat) {
    const item = pokemon?.item;
    if (ITEMS[item]?.choice === stat) return 1.5;
    if (item === 'chalecoAsalto' && stat === 'spd') return 1.5;
    if (item === 'bolaFerrea' && stat === 'spe') return .5;
    const species = speciesOf(pokemon);
    if (item === 'bolaLuminosa' && species === 'Pikachu' && ['atk', 'spa'].includes(stat)) return 2;
    if (item === 'huesoGrueso' && species === 'Marowak' && stat === 'atk') return 2;
    if (item === 'polvoMetalico' && species === 'Ditto' && ['def', 'spd'].includes(stat)) return 1.5;
    if (item === 'polvoVeloz' && species === 'Ditto' && stat === 'spe') return 2;
    if (item === 'dienteMarino' && species === 'Clamperl' && stat === 'spa') return 2;
    if (item === 'escamaMarina' && species === 'Clamperl' && stat === 'spd') return 2;
    if (item === 'rocioDivino' && ['Latias', 'Latios'].includes(species) && ['spa', 'spd'].includes(stat)) return 1.2;
    return 1;
}
export function itemDamage(attacker, effectiveness = 1, move = null) {
    let multiplier = 1;
    const item = ITEMS[attacker?.item];
    if (attacker?.item === 'vidasfera') multiplier *= 1.3;
    if (item?.type && move?.tipo === item.type) multiplier *= 1.2;
    if (item?.plateType && move?.tipo === item.plateType) multiplier *= 1.2;
    if (attacker?.item === 'cinturonExperto' && effectiveness > 1) multiplier *= 1.2;
    if (attacker?.item === 'bandaMuscular' && move?.categoria === 'fisico') multiplier *= 1.1;
    if (attacker?.item === 'gafasExpertas' && move?.categoria === 'especial') multiplier *= 1.1;
    return multiplier;
}

export function hasRemovableItem(pokemon) {
    return Boolean(pokemon?.item && pokemon.item !== 'ninguno' && !pokemon.itemUsed && ITEMS[pokemon.item]);
}

export function removeHeldItem(pokemon) {
    if (!hasRemovableItem(pokemon)) return {};
    if (pokemon.ability === 'Viscosidad') return { ability: 'Viscosidad' };
    const name = ITEMS[pokemon.item].name;
    pokemon.item = 'ninguno';
    pokemon.choiceMove = null;
    return { message: `¡${pokemon.name} perdió ${name}!` };
}
export function consumeBerry(pokemon, lastMoveKey = null) {
    if (!pokemon || pokemon.hp <= 0 || pokemon.itemUsed || ITEMS[pokemon.item]?.category !== 'berries') return '';
    const item = ITEMS[pokemon.item];
    let activated = false;
    if (['bayaZidra', 'bayaAranja', 'zumoBaya'].includes(pokemon.item) && pokemon.hp <= pokemon.maxHP / 2) {
        const amount = pokemon.item === 'bayaZidra' ? Math.max(1, Math.floor(pokemon.maxHP / 4)) : pokemon.item === 'zumoBaya' ? 20 : 10;
        pokemon.hp = Math.min(pokemon.maxHP, pokemon.hp + amount);
        activated = true;
    } else if (item.healBerry && pokemon.hp <= pokemon.maxHP * item.healBerry.threshold) {
        const amount = Math.max(1, Math.floor(pokemon.maxHP * item.healBerry.fraction));
        pokemon.hp = Math.min(pokemon.maxHP, pokemon.hp + amount);
        if (item.healBerry.confuseChance && Math.random() < item.healBerry.confuseChance && !pokemon.confusionTurns) pokemon.confusionTurns = 3;
        activated = true;
    } else if (item.statBerry && pokemon.hp <= pokemon.maxHP / 4 && pokemon.stages) {
        const stats = ['atk', 'def', 'spa', 'spd', 'spe'];
        const stat = item.statBerry === 'random+' ? stats[Math.floor(Math.random() * stats.length)] : item.statBerry;
        const stages = item.statBerry === 'random+' ? 2 : 1;
        pokemon.stages[stat] = Math.min(6, (pokemon.stages[stat] ?? 0) + stages);
        activated = true;
    } else if (pokemon.item === 'bayaMenta' && pokemon.pp && pokemon.moveset?.length) {
        const candidates = pokemon.moveset.filter(key => key !== 'esfuerzo' && (pokemon.ppMax?.[key] == null || pokemon.pp[key] < pokemon.ppMax[key]));
        if (candidates.length) {
            const key = candidates.reduce((lowest, k) => (pokemon.pp[k] ?? 0) < (pokemon.pp[lowest] ?? 0) ? k : lowest, candidates[0]);
            const cap = pokemon.ppMax?.[key] ?? (pokemon.pp[key] + 10);
            pokemon.pp[key] = Math.min(cap, (pokemon.pp[key] ?? 0) + 10);
            activated = true;
        }
    } else if (pokemon.item === 'bayaZiuela' && pokemon.confusionTurns > 0) {
        pokemon.confusionTurns = 0;
        pokemon.status = null;
        pokemon.statusTurns = 0;
        activated = true;
    } else if (pokemon.status && (pokemon.item === 'bayaZiuela' || item.cures?.includes(pokemon.status))) {
        pokemon.status = null;
        pokemon.statusTurns = 0;
        activated = true;
    }
    if (!activated) return '';
    pokemon.itemUsed = true;
    return `¡${pokemon.name} usó ${item.name}!`;
}
export function applyIncomingDamage(defender, damage, move = null) {
    let amount = Math.max(0, Math.floor(damage));
    let message = '';
    const resistItem = ITEMS[defender.item];
    if (resistItem?.resistType && move?.tipo === resistItem.resistType && !defender.itemUsed && amount > 0) {
        amount = Math.max(1, Math.floor(amount / 2));
        defender.itemUsed = true;
        message = `¡${defender.name} usó ${resistItem.name}!`;
    }
    if (defender.ability === 'Robustez' && defender.hp === defender.maxHP && amount >= defender.hp) {
        return { damage: Math.max(0, defender.hp - 1), message, ability: 'Robustez' };
    }
    if (defender.item === 'bandaFocus' && !defender.itemUsed && defender.hp === defender.maxHP && amount >= defender.hp) {
        defender.itemUsed = true;
        return { damage: Math.max(0, defender.hp - 1), message: message ? message + ' ¡Banda Focus permitió sobrevivir!' : '¡Banda Focus permitió sobrevivir!' };
    }
    if (defender.item === 'cintaFocus' && !defender.itemUsed && defender.hp === defender.maxHP && amount >= defender.hp && Math.random() < .1) {
        defender.itemUsed = true;
        return { damage: Math.max(0, defender.hp - 1), message: message ? message + ' ¡La Cinta Focus le salvó!' : '¡La Cinta Focus le salvó!' };
    }
    return { damage: amount, message };
}
export function itemEndTurn(pokemon) {
    if (!pokemon || pokemon.hp <= 0) return 0;
    if (!pokemon.status) {
        if (pokemon.item === 'orbeLlama') applyStatus(pokemon, 'quemadura');
        else if (pokemon.item === 'orbeToxica') applyStatus(pokemon, 'toxico');
    }
    if (pokemon.item !== 'restos' || pokemon.embargoTurns > 0) return 0;
    const healing = Math.min(pokemon.maxHP - pokemon.hp, Math.max(1, Math.floor(pokemon.maxHP / 16)));
    pokemon.hp += healing;
    return healing;
}
