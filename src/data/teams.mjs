import { getBuild, saveBuild } from './customization.mjs';

const STORAGE_KEY = 'pokemon-pvp-teams-v1';

export function readTeams(storage = globalThis.localStorage) {
    try {
        const data = JSON.parse(storage?.getItem(STORAGE_KEY) || '[]');
        return Array.isArray(data) ? data.slice(0, 6) : [];
    } catch { return []; }
}

export function writeTeams(teams, storage = globalThis.localStorage) {
    try {
        storage?.setItem(STORAGE_KEY, JSON.stringify(teams.slice(0, 6)));
        return Boolean(storage);
    } catch { return false; }
}

export function snapshotTeam(name, team) {
    return {
        name: name.trim().slice(0, 32),
        members: team.slice(0, 6).map(pokemon => ({
            name: pokemon.name,
            moveset: [...(pokemon.moveset || [])],
            build: JSON.parse(JSON.stringify(getBuild(pokemon)))
        }))
    };
}

export function renameSavedTeam(teams, index, name) {
    const team = teams?.[index];
    if (!team) return false;
    const next = String(name ?? '').trim().slice(0, 32);
    if (!next) return false;
    const taken = teams.some((item, itemIndex) => itemIndex !== index && item.name.toLowerCase() === next.toLowerCase());
    if (taken) return false;
    team.name = next;
    return true;
}

export function overwriteSavedTeam(teams, index, team) {
    if (!teams?.[index] || !team?.length) return false;
    teams[index] = snapshotTeam(teams[index].name, team);
    return true;
}

export function restoreTeam(snapshot, species, moves) {
    const result = [];
    for (const member of (snapshot?.members || []).slice(0, 6)) {
        const pokemon = species.find(item => item.name === member.name);
        if (!pokemon || result.includes(pokemon)) continue;
        if (member.build) {
            pokemon.build = JSON.parse(JSON.stringify(member.build));
            saveBuild(pokemon);
        }
        if (Array.isArray(member.moveset) && member.moveset.length > 0 && member.moveset.length <= 4 && member.moveset.every(key => moves[key])) {
            pokemon.moveset = [...member.moveset];
        }
        result.push(pokemon);
    }
    return result;
}
