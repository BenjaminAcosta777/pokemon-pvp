export function isTrapped(pokemon, opponent) {
    return Boolean(opponent && opponent.hp > 0 && pokemon.trappedBy === opponent);
}
