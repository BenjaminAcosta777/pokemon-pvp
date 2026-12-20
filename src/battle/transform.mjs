export function transformPokemon(user, target) {
    if (!user || !target || user === target || user.transformed || target.transformed || target.hp <= 0) return false;
    user.transformBackup = {
        speciesName: user.speciesName, type: user.type, stats: { ...user.stats },
        stages: { ...user.stages }, moveset: [...user.moveset], pp: { ...user.pp }, ability: user.ability
    };
    user.transformed = true;
    user.speciesName = target.speciesName ?? target.name;
    user.type = target.type;
    user.stats = { ...target.stats, hp: user.stats.hp };
    user.stages = { ...target.stages };
    user.moveset = [...target.moveset];
    user.pp = Object.fromEntries(user.moveset.map(key => [key, 5]));
    user.ability = target.ability;
    user.choiceMove = null;
    return true;
}

export function undoTransform(user) {
    if (!user?.transformBackup) return;
    Object.assign(user, user.transformBackup);
    delete user.transformBackup;
    user.transformed = false;
}
