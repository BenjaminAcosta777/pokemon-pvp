export const DEFAULT_SETTINGS = {
    levelMode: 'team', fixedLevel: 50, difficulty: 'normal', balanced: true, showDamage: true
};

const KEY = 'pokemon-pvp-battle-settings-v1';
export function readBattleSettings(storage = globalThis.localStorage) {
    let saved;
    try { saved = JSON.parse(storage?.getItem(KEY) || 'null'); } catch {}
    return {
        levelMode: saved?.levelMode === 'fixed' ? 'fixed' : 'team',
        fixedLevel: Number.isInteger(saved?.fixedLevel) ? Math.max(1, Math.min(100, saved.fixedLevel)) : 50,
        difficulty: ['easy', 'normal', 'hard'].includes(saved?.difficulty) ? saved.difficulty : 'normal',
        balanced: typeof saved?.balanced === 'boolean' ? saved.balanced : true,
        showDamage: typeof saved?.showDamage === 'boolean' ? saved.showDamage : true
    };
}

export function writeBattleSettings(settings, storage = globalThis.localStorage) {
    try { storage?.setItem(KEY, JSON.stringify(settings)); return Boolean(storage); } catch { return false; }
}
