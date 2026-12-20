import { ABILITIES, STATS } from './customization.mjs';
import { randomEnemyTeam } from '../battle/random-team.mjs';

const KEY = 'pokemon-pvp-opponent-v1';

export function opponentPokemon(species, initialMoves, level = 50) {
    return {
        ...species, stats: { ...species.stats }, level, isOpponent: true,
        moveset: [...initialMoves[species.name]],
        build: {
            level,
            ivs: Object.fromEntries(STATS.map(([key]) => [key, 31])),
            evs: Object.fromEntries(STATS.map(([key]) => [key, 0])),
            nature: 'Fuerte', ability: ABILITIES[species.name]?.[0]
        }
    };
}

export function readOpponent(species, initialMoves, moves, storage = globalThis.localStorage) {
    let saved;
    try { saved = JSON.parse(storage?.getItem(KEY) || 'null'); } catch {}
    const members = [];
    for (const item of (saved?.members || []).slice(0, 6)) {
        const entry = species.find(p => p.name === item.name);
        if (!entry || members.some(p => p.name === entry.name)) continue;
        const pokemon = opponentPokemon(entry, initialMoves);
        if (item.build) pokemon.build = structuredClone(item.build);
        if (item.moveset?.length > 0 && item.moveset.length <= 4 && item.moveset.every(key => moves[key])) pokemon.moveset = [...item.moveset];
        members.push(pokemon);
    }
    if (members.length !== 6) {
        const fresh = randomEnemyTeam(species, initialMoves, [{ level: 50 }]);
        members.splice(0, members.length, ...fresh.map(p => ({ ...p, isOpponent: true })));
    }
    return { mode: saved?.mode === 'custom' ? 'custom' : 'random', matchLevel: saved?.matchLevel !== false, members };
}

export function writeOpponent(settings, storage = globalThis.localStorage) {
    try {
        storage?.setItem(KEY, JSON.stringify({
            mode: settings.mode, matchLevel: settings.matchLevel,
            members: settings.members.map(p => ({ name: p.name, moveset: p.moveset, build: p.build }))
        }));
        return Boolean(storage);
    } catch { return false; }
}

export function configuredOpponentTeam(settings, playerTeam) {
    const level = playerTeam[0]?.level ?? 50;
    return settings.members.map(p => {
        const copy = structuredClone(p);
        if (settings.matchLevel) copy.build.level = copy.level = level;
        return copy;
    });
}
