import { fieldStat } from './field.mjs';
import { itemStat } from '../data/items.mjs';

// Cálculo único de estadísticas modificadas para combates individuales y dobles.
export function calculateModifiedStat(pokemon, stat, { critical = false, isDefending = false, field = null } = {}) {
    const baseStat = pokemon.stats?.[stat];
    if (baseStat === undefined) return 1;

    let stage = pokemon.stages?.[stat] ?? 0;
    if (critical) {
        if (isDefending && stage > 0) stage = 0;
        else if (!isDefending && stage < 0) stage = 0;
    }

    const numerator = stage >= 0 ? 2 + stage : 2;
    const denominator = stage >= 0 ? 2 : 2 - stage;
    let value = Math.floor(baseStat * numerator / denominator);
    if (pokemon.ability === 'Pies rápidos' && pokemon.status && stat === 'spe') value = Math.floor(value * 1.5);
    else if (pokemon.status === 'paralisis' && stat === 'spe') value = Math.floor(value / 2);
    if (pokemon.ability === 'Agallas' && pokemon.status && stat === 'atk') value = Math.floor(value * 1.5);
    else if (pokemon.status === 'quemadura' && stat === 'atk') value = Math.floor(value / 2);
    return Math.max(1, Math.floor(value * fieldStat(field, pokemon, stat) * itemStat(pokemon, stat)));
}
