export const ITEMS = {
    ninguno: { name: 'Ninguno', category: 'objects', description: 'Sin objeto equipado.' },
    restos: { name: 'Restos', category: 'objects', description: 'Recupera 1/16 de los PS al final del turno.' },
    vidasfera: { name: 'Vidasfera', category: 'objects', description: 'Aumenta el daño un 30% y consume 1/10 de los PS al atacar.' },
    bandaFocus: { name: 'Banda Focus', category: 'objects', description: 'Sobrevive con 1 PS a un golpe si estaba al máximo.' },
    botasGruesas: { name: 'Botas Gruesas', category: 'objects', description: 'Evita los efectos de las trampas de entrada.' },
    cintaEleccion: { name: 'Cinta Elegida', category: 'objects', description: 'Ataque ×1,5. Solo permite usar el primer movimiento elegido.', choice: 'atk' },
    gafasEleccion: { name: 'Gafas Elegidas', category: 'objects', description: 'At. especial ×1,5. Fija el primer movimiento elegido.', choice: 'spa' },
    panuelEleccion: { name: 'Pañuelo Elegido', category: 'objects', description: 'Velocidad ×1,5. Fija el primer movimiento elegido.', choice: 'spe' },
    bayaZidra: { name: 'Baya Zidra', category: 'berries', description: 'Al llegar a la mitad de PS, recupera un cuarto de los PS máximos.' },
    bayaAranja: { name: 'Baya Aranja', category: 'berries', description: 'Al llegar a la mitad de PS, recupera 10 PS.' },
    bayaZiuela: { name: 'Baya Ziuela', category: 'berries', description: 'Cura un problema de estado.' },
    bayaZreza: { name: 'Baya Zreza', category: 'berries', description: 'Cura la parálisis.', cures: ['paralisis'] },
    bayaMeloc: { name: 'Baya Meloc', category: 'berries', description: 'Cura el veneno.', cures: ['veneno', 'toxico'] },
};

export function canEquipItem(key, species) {
    const item = ITEMS[key];
    return Boolean(item && (!item.species || item.species === species));
}
export function itemStat(pokemon, stat) {
    return ITEMS[pokemon.item]?.choice === stat ? 1.5 : 1;
}
export function itemDamage(attacker) {
    return attacker.item === 'vidasfera' ? 1.3 : 1;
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
export function consumeBerry(pokemon) {
    if (!pokemon || pokemon.hp <= 0 || pokemon.itemUsed || ITEMS[pokemon.item]?.category !== 'berries') return '';
    const item = ITEMS[pokemon.item];
    let activated = false;
    if (['bayaZidra', 'bayaAranja'].includes(pokemon.item) && pokemon.hp <= pokemon.maxHP / 2) {
        const amount = pokemon.item === 'bayaZidra' ? Math.max(1, Math.floor(pokemon.maxHP / 4)) : 10;
        pokemon.hp = Math.min(pokemon.maxHP, pokemon.hp + amount);
        activated = true;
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
export function applyIncomingDamage(defender, damage) {
    const amount = Math.max(0, Math.floor(damage));
    if (defender.ability === 'Robustez' && defender.hp === defender.maxHP && amount >= defender.hp) {
        return { damage: Math.max(0, defender.hp - 1), message: '', ability: 'Robustez' };
    }
    if (defender.item === 'bandaFocus' && !defender.itemUsed && defender.hp === defender.maxHP && amount >= defender.hp) {
        defender.itemUsed = true;
        return { damage: Math.max(0, defender.hp - 1), message: '¡Banda Focus permitió sobrevivir!' };
    }
    return { damage: amount, message: '' };
}
export function itemEndTurn(pokemon) {
    if (pokemon.item !== 'restos' || pokemon.hp <= 0 || pokemon.embargoTurns > 0) return 0;
    const healing = Math.min(pokemon.maxHP - pokemon.hp, Math.max(1, Math.floor(pokemon.maxHP / 16)));
    pokemon.hp += healing;
    return healing;
}
