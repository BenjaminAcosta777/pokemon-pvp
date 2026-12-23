export function isTrapped(pokemon, opponent) {
    if (pokemon?.item === 'cascaraMuda' && !pokemon.itemUsed) {
        pokemon.itemUsed = true;
        return false;
    }
    if (pokemon?.fairyLockTurns > 0) return true;
    return Boolean(opponent && opponent.hp > 0 && pokemon.trappedBy === opponent);
}
