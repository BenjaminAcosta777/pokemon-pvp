import { ITEMS } from '../data/items.mjs';

export const STRUGGLE = {
    key: 'esfuerzo', nombre: 'Esfuerzo', tipo: 'Sin tipo', categoria: 'fisico',
    poder: 50, precision: 100, prioridad: 0, pp: 0
};

export function initialPP(moveset, catalog) {
    return Object.fromEntries((moveset || []).filter(key => catalog[key]).map(key => [key, catalog[key].pp]));
}

export function availablePP(pokemon, key) {
    if (key === 'esfuerzo') return Infinity;
    if (ITEMS[pokemon.item]?.choice && pokemon.choiceMove && pokemon.choiceMove !== key) return 0;
    if (pokemon.disabledTurns > 0 && pokemon.disabledMove === key) return 0;
    return pokemon.pp?.[key] ?? 0;
}

export function spendPP(pokemon, key, cost = 1) {
    if (key === 'esfuerzo') return true;
    if (availablePP(pokemon, key) <= 0) return false;
    pokemon.pp[key] = Math.max(0, pokemon.pp[key] - cost);
    return true;
}
