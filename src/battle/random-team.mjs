import { ABILITIES, STATS } from '../data/customization.mjs';

export function randomEnemyTeam(species, initialMoves, playerTeam, random = Math.random, size = 6, balanced = false) {
    const pool = [...species];
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const selected = [];
    if (balanced) {
        const counts = new Map();
        while (pool.length && selected.length < size) {
            const score = pokemon => pokemon.type.split(' / ').reduce((sum, type) => sum - (counts.get(type) ?? 0), 0);
            let best = 0;
            for (let i = 1; i < pool.length; i++) if (score(pool[i]) > score(pool[best])) best = i;
            const [pokemon] = pool.splice(best, 1);
            selected.push(pokemon);
            for (const type of pokemon.type.split(' / ')) counts.set(type, (counts.get(type) ?? 0) + 1);
        }
    } else selected.push(...pool.slice(0, size));
    const chosenLevel = playerTeam[0]?.level;
    const level = Number.isInteger(chosenLevel) ? Math.max(1, Math.min(100, chosenLevel)) : 50;
    return selected.map(pokemon => ({
        ...pokemon,
        stats: { ...pokemon.stats },
        level,
        moveset: [...initialMoves[pokemon.name]],
        build: {
            level,
            ivs: Object.fromEntries(STATS.map(([key]) => [key, 31])),
            evs: Object.fromEntries(STATS.map(([key]) => [key, 0])),
            nature: 'Fuerte',
            ability: ABILITIES[pokemon.name]?.[0]
        }
    }));
}
