export const FIELD_NAMES = {
    rain: 'Lluvia', sun: 'Sol intenso', sand: 'Tormenta de arena', snow: 'Nieve',
    electric: 'Campo eléctrico', grassy: 'Campo de hierba', misty: 'Campo de niebla', psychic: 'Campo psíquico'
};

export const FIELD_ABILITIES = {
    Llovizna: ['weather', 'rain'], 'Sequía': ['weather', 'sun'],
    'Chorro Arena': ['weather', 'sand'], Nevada: ['weather', 'snow'],
    'Electrogénesis': ['terrain', 'electric'], 'Herbogénesis': ['terrain', 'grassy'],
    'Nebulogénesis': ['terrain', 'misty'], 'Psicogénesis': ['terrain', 'psychic']
};

export function createField() {
    return { weather: null, weatherTurns: 0, terrain: null, terrainTurns: 0, trickRoomTurns: 0, tailwindPlayerTurns: 0, tailwindEnemyTurns: 0 };
}

export function setField(field, kind, value) {
    const valid = kind === 'weather' ? ['rain', 'sun', 'sand', 'snow'] : kind === 'terrain' ? ['electric', 'grassy', 'misty', 'psychic'] : [];
    if (!field || !valid.includes(value) || field[kind] === value) return '';
    field[kind] = value;
    field[kind + 'Turns'] = 5;
    return FIELD_NAMES[value] ? `${FIELD_NAMES[value]} se activó.` : '';
}

export function activateFieldAbility(pokemon, field) {
    const effect = FIELD_ABILITIES[pokemon?.ability];
    return effect ? setField(field, ...effect) : '';
}

export function grounded(pokemon) {
    return !pokemon?.type?.split(' / ').includes('Volador') && pokemon?.ability !== 'Levitación' && !(pokemon?.magnetRise > 0);
}

export function fieldDamage(field, attacker, defender, move) {
    if (!field) return 1;
    let multiplier = 1;
    if (field.weather === 'rain') multiplier *= move.tipo === 'Agua' ? 1.5 : move.tipo === 'Fuego' ? .5 : 1;
    if (field.weather === 'sun') multiplier *= move.tipo === 'Fuego' ? 1.5 : move.tipo === 'Agua' ? .5 : 1;
    if (['rain', 'sand', 'snow'].includes(field.weather) && move.key === 'rayoSolar') multiplier *= .5;
    if (grounded(attacker)) {
        if (field.terrain === 'electric' && move.tipo === 'Eléctrico') multiplier *= 1.3;
        if (field.terrain === 'grassy' && move.tipo === 'Planta') multiplier *= 1.3;
        if (field.terrain === 'psychic' && move.tipo === 'Psíquico') multiplier *= 1.3;
    }
    if (grounded(defender)) {
        if (field.terrain === 'misty' && move.tipo === 'Dragón') multiplier *= .5;
        if (field.terrain === 'grassy' && move.key === 'terremoto') multiplier *= .5;
    }
    return multiplier;
}

export function fieldStat(field, pokemon, stat) {
    if (!field) return 1;
    const types = pokemon.type.split(' / ');
    if (field.weather === 'sun' && pokemon.ability === 'Poder solar' && stat === 'spa') return 1.5;
    if (field.weather === 'sand' && stat === 'spd' && types.includes('Roca')) return 1.5;
    if (field.weather === 'snow' && stat === 'def' && types.includes('Hielo')) return 1.5;
    if (stat === 'spe' && ((field.weather === 'sun' && pokemon.ability === 'Clorofila') ||
        (field.weather === 'rain' && pokemon.ability === 'Nado rápido') ||
        (field.weather === 'sand' && pokemon.ability === 'Ímpetu Arena') ||
        (field.weather === 'snow' && pokemon.ability === 'Quitanieves'))) return 2;
    return 1;
}

export function fieldBlocksStatus(field, pokemon, status) {
    if (!field) return false;
    if (field.weather === 'sun' && status === 'congelacion') return true;
    if (!grounded(pokemon)) return false;
    return field.terrain === 'misty' || (field.terrain === 'electric' && status === 'sueno');
}

export function fieldBlocksPriority(field, defender, move) {
    return field?.terrain === 'psychic' && grounded(defender) && (move.prioridad ?? 0) > 0 && move.objetivo !== 'usuario';
}

export function fieldEndTurn(field, pokemon) {
    if (!field || pokemon.hp <= 0) return [];
    const messages = [];
    const types = pokemon.type.split(' / ');
    if (field.weather === 'sand' && !types.some(t => ['Roca', 'Tierra', 'Acero'].includes(t)) &&
        !['Velo arena', 'Ímpetu Arena', 'Muro Mágico'].includes(pokemon.ability)) {
        const damage = Math.max(1, Math.floor(pokemon.maxHP / 16));
        pokemon.hp = Math.max(0, pokemon.hp - damage);
        messages.push(`${pokemon.name} sufrió daño por la arena.`);
    }
    if (pokemon.hp > 0 && field.terrain === 'grassy' && grounded(pokemon)) {
        const healing = Math.min(pokemon.maxHP - pokemon.hp, Math.max(1, Math.floor(pokemon.maxHP / 16)));
        pokemon.hp += healing;
        if (healing) messages.push(`${pokemon.name} recuperó PS con el campo de hierba.`);
    }
    if (pokemon.hp > 0 && field.weather === 'rain' && pokemon.ability === 'Cura lluvia') {
        const healing = Math.min(pokemon.maxHP - pokemon.hp, Math.max(1, Math.floor(pokemon.maxHP / 16)));
        pokemon.hp += healing;
        if (healing) messages.push(`${pokemon.name} recuperó PS con Cura lluvia.`);
    }
    if (pokemon.hp > 0 && field.weather === 'sun' && pokemon.ability === 'Poder solar') {
        pokemon.hp = Math.max(0, pokemon.hp - Math.max(1, Math.floor(pokemon.maxHP / 8)));
        messages.push(`${pokemon.name} perdió PS por Poder solar.`);
    }
    if (pokemon.hp > 0 && pokemon.ability === 'Piel Seca') {
        if (field.weather === 'rain') {
            const healing = Math.min(pokemon.maxHP - pokemon.hp, Math.max(1, Math.floor(pokemon.maxHP / 8)));
            pokemon.hp += healing;
            if (healing) messages.push(`${pokemon.name} recuperó PS con Piel Seca.`);
        } else if (field.weather === 'sun') {
            pokemon.hp = Math.max(0, pokemon.hp - Math.max(1, Math.floor(pokemon.maxHP / 8)));
            messages.push(`${pokemon.name} perdió PS por Piel Seca.`);
        }
    }
    return messages;
}

export function tickField(field) {
    const messages = [];
    for (const kind of ['weather', 'terrain']) {
        if (field[kind] && --field[kind + 'Turns'] <= 0) {
            messages.push(`${FIELD_NAMES[field[kind]]} terminó.`);
            field[kind] = null;
            field[kind + 'Turns'] = 0;
        }
    }
    if (field.trickRoomTurns > 0 && --field.trickRoomTurns <= 0) {
        field.trickRoomTurns = 0;
        messages.push('El espacio raro volvió a la normalidad.');
    }
    for (const [key, label] of [['tailwindPlayerTurns', 'tu lado'], ['tailwindEnemyTurns', 'el lado rival']]) {
        if (field[key] > 0 && --field[key] <= 0) {
            field[key] = 0;
            messages.push(`El viento afín desapareció de ${label}.`);
        }
    }
    return messages;
}
