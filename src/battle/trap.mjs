export function isTrapped(pokemon, opponent) {
    if (pokemon?.item === 'cascaraMuda' && !pokemon.itemUsed) {
        pokemon.itemUsed = true;
        return false;
    }
    return Boolean(opponent && opponent.hp > 0 && pokemon.trappedBy === opponent);
}
