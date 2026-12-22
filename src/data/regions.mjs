export const REGIONS = [
    { generation: 1, name: 'Kanto', lastId: 151 },
    { generation: 2, name: 'Johto', lastId: 251 },
    { generation: 3, name: 'Hoenn', lastId: 386 },
    { generation: 4, name: 'Sinnoh', lastId: 493 },
    { generation: 5, name: 'Teselia', lastId: 649 },
    { generation: 6, name: 'Kalos', lastId: 721 },
    { generation: 7, name: 'Alola', lastId: 809 },
    { generation: 8, name: 'Galar', lastId: 905 },
    { generation: 9, name: 'Paldea', lastId: 1025 }
];

export function regionForId(id) {
    return REGIONS.find(region => id > 0 && id <= region.lastId);
}

export function speciesInRegion(species, generation) {
    return species.filter(pokemon => regionForId(pokemon.regionId ?? pokemon.id)?.generation === generation);
}
