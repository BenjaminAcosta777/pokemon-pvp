// Plantilla de ficha para scripts/prepare-region.mjs.
// Copia este archivo, renómbralo (p. ej. johto.mjs) y sustituye los datos de ejemplo.
//
// rows: [id PokeAPI, Nombre, habilidades [[slug PokeAPI, nombre local]], movimientos preferidos, movimientos extra opcionales]
// Los nombres de habilidad deben existir en ABILITY_DESCRIPTIONS (src/data/customization.mjs).
// Los movimientos deben existir en MOVIMIENTOS y tener slug en scripts/move-slugs.mjs o en moveSlugs.
export default {
    id: 'region',
    prefix: 'REGION',
    output: 'src/data/region-species.mjs',
    // moveSlugs: { claveDelCatalogo: 'slug-de-pokeapi' },
    rows: [
        [152, 'Ejemplo', [['overgrow', 'Espesura']], ['rayoSolar', 'latigazo', 'terremoto', 'danzaEspada']]
    ]
};
