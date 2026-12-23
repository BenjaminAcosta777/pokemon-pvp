// Mega evoluciones disponibles (base -> mega).
// spriteKey: clave de imagen cargada por el juego (por defecto usa el nombre mega; si no existe, cae al sprite base).
export const MEGA_EVOLUTIONS = {
  Venusaur: {
    stone: 'venusaurita', megaName: 'Mega-Venusaur', type: 'Planta / Veneno',
    stats: { hp: 80, atk: 100, def: 123, spa: 122, spd: 120, spe: 80 }, ability: 'Sebo', spriteKey: 'Mega-Venusaur', spriteId: 3
  },
  Charizard: {
    stone: 'charizarditaX', megaName: 'Mega-Charizard-X', type: 'Fuego / Dragón',
    stats: { hp: 78, atk: 130, def: 111, spa: 130, spd: 85, spe: 100 }, ability: 'Garra Dura', spriteKey: 'Mega-Charizard-X', spriteId: 6
  },
  Blastoise: {
    stone: 'blastoisita', megaName: 'Mega-Blastoise', type: 'Agua',
    stats: { hp: 79, atk: 103, def: 120, spa: 135, spd: 115, spe: 78 }, ability: 'Megadisparador', spriteKey: 'Mega-Blastoise', spriteId: 9
  },
  Alakazam: {
    stone: 'alakazamita', megaName: 'Mega-Alakazam', type: 'Psíquico',
    stats: { hp: 55, atk: 50, def: 65, spa: 175, spd: 105, spe: 150 }, ability: 'Rastro', spriteKey: 'Mega-Alakazam', spriteId: 65
  },
  Gengar: {
    stone: 'gengarita', megaName: 'Mega-Gengar', type: 'Fantasma / Veneno',
    stats: { hp: 60, atk: 65, def: 80, spa: 170, spd: 95, spe: 130 }, ability: 'Sombra Trampa', spriteKey: 'Mega-Gengar', spriteId: 94
  },
  Kangaskhan: {
    stone: 'kangaskhanita', megaName: 'Mega-Kangaskhan', type: 'Normal',
    stats: { hp: 105, atk: 125, def: 100, spa: 60, spd: 100, spe: 100 }, ability: 'Potestad', spriteKey: 'Mega-Kangaskhan', spriteId: 115
  },
  Pinsir: {
    stone: 'pinsirita', megaName: 'Mega-Pinsir', type: 'Bicho / Volador',
    stats: { hp: 65, atk: 155, def: 120, spa: 65, spd: 90, spe: 105 }, ability: 'Nerviosismo', spriteKey: 'Mega-Pinsir', spriteId: 127
  },
  Gyarados: {
    stone: 'gyaradosita', megaName: 'Mega-Gyarados', type: 'Agua / Siniestro',
    stats: { hp: 95, atk: 155, def: 109, spa: 70, spd: 130, spe: 81 }, ability: 'Rompemoldes', spriteKey: 'Mega-Gyarados', spriteId: 130
  },
  Aerodactyl: {
    stone: 'aerodactilita', megaName: 'Mega-Aerodactyl', type: 'Roca / Volador',
    stats: { hp: 80, atk: 135, def: 85, spa: 70, spd: 95, spe: 150 }, ability: 'Garra Dura', spriteKey: 'Mega-Aerodactyl', spriteId: 142
  },
  Mewtwo: {
    stone: 'mewtwoitaX', megaName: 'Mega-Mewtwo-X', type: 'Psíquico / Lucha',
    stats: { hp: 106, atk: 190, def: 100, spa: 154, spd: 100, spe: 130 }, ability: 'Firmeza', spriteKey: 'Mega-Mewtwo-X', spriteId: 150
  },
  Ampharos: {
    stone: 'ampharosita', megaName: 'Mega-Ampharos', type: 'Eléctrico / Dragón',
    stats: { hp: 90, atk: 95, def: 105, spa: 165, spd: 110, spe: 45 }, ability: 'Rompemoldes', spriteKey: 'Mega-Ampharos', spriteId: 181
  },
  Scizor: {
    stone: 'scizorita', megaName: 'Mega-Scizor', type: 'Bicho / Acero',
    stats: { hp: 70, atk: 150, def: 140, spa: 65, spd: 100, spe: 75 }, ability: 'Experto', spriteKey: 'Mega-Scizor', spriteId: 212
  },
  Heracross: {
    stone: 'heracrossita', megaName: 'Mega-Heracross', type: 'Bicho / Lucha',
    stats: { hp: 80, atk: 185, def: 115, spa: 40, spd: 105, spe: 75 }, ability: 'Destreza', spriteKey: 'Mega-Heracross', spriteId: 214
  },
  Houndoom: {
    stone: 'houndoomita', megaName: 'Mega-Houndoom', type: 'Siniestro / Fuego',
    stats: { hp: 75, atk: 90, def: 90, spa: 140, spd: 90, spe: 115 }, ability: 'Poder Solar', spriteKey: 'Mega-Houndoom', spriteId: 229
  },
  Tyranitar: {
    stone: 'tyranitarita', megaName: 'Mega-Tyranitar', type: 'Roca / Siniestro',
    stats: { hp: 100, atk: 164, def: 150, spa: 95, spd: 120, spe: 71 }, ability: 'Chorro Arena', spriteKey: 'Mega-Tyranitar', spriteId: 248
  },
  Blaziken: {
    stone: 'blazikenita', megaName: 'Mega-Blaziken', type: 'Fuego / Lucha',
    stats: { hp: 80, atk: 160, def: 80, spa: 130, spd: 80, spe: 100 }, ability: 'Impulso', spriteKey: 'Mega-Blaziken', spriteId: 257
  },
  Gardevoir: {
    stone: 'gardevoirita', megaName: 'Mega-Gardevoir', type: 'Psíquico / Hada',
    stats: { hp: 68, atk: 85, def: 65, spa: 165, spd: 135, spe: 100 }, ability: 'Piel Feérica', spriteKey: 'Mega-Gardevoir', spriteId: 282
  },
  Mawile: {
    stone: 'mawilita', megaName: 'Mega-Mawile', type: 'Acero / Hada',
    stats: { hp: 50, atk: 105, def: 125, spa: 55, spd: 95, spe: 50 }, ability: 'Potencia', spriteKey: 'Mega-Mawile', spriteId: 303
  },
  Aggron: {
    stone: 'aggronita', megaName: 'Mega-Aggron', type: 'Acero',
    stats: { hp: 70, atk: 140, def: 230, spa: 60, spd: 80, spe: 50 }, ability: 'Filtro', spriteKey: 'Mega-Aggron', spriteId: 306
  },
  Medicham: {
    stone: 'medichamita', megaName: 'Mega-Medicham', type: 'Lucha / Psíquico',
    stats: { hp: 60, atk: 100, def: 85, spa: 80, spd: 85, spe: 100 }, ability: 'Energía Pura', spriteKey: 'Mega-Medicham', spriteId: 308
  },
  Manectric: {
    stone: 'manectricita', megaName: 'Mega-Manectric', type: 'Eléctrico',
    stats: { hp: 70, atk: 75, def: 80, spa: 135, spd: 80, spe: 135 }, ability: 'Intimidación', spriteKey: 'Mega-Manectric', spriteId: 310
  },
  Banette: {
    stone: 'banettita', megaName: 'Mega-Banette', type: 'Fantasma',
    stats: { hp: 64, atk: 165, def: 75, spa: 93, spd: 83, spe: 75 }, ability: 'Bromista', spriteKey: 'Mega-Banette', spriteId: 354
  },
  Absol: {
    stone: 'absolita', megaName: 'Mega-Absol', type: 'Siniestro',
    stats: { hp: 65, atk: 150, def: 60, spa: 115, spd: 60, spe: 115 }, ability: 'Espejo Mágico', spriteKey: 'Mega-Absol', spriteId: 359
  },
  Garchomp: {
    stone: 'garchompita', megaName: 'Mega-Garchomp', type: 'Dragón / Tierra',
    stats: { hp: 108, atk: 170, def: 115, spa: 120, spd: 95, spe: 92 }, ability: 'Poder Arena', spriteKey: 'Mega-Garchomp', spriteId: 445
  },
  Lucario: {
    stone: 'lucarita', megaName: 'Mega-Lucario', type: 'Lucha / Acero',
    stats: { hp: 70, atk: 145, def: 88, spa: 140, spd: 70, spe: 112 }, ability: 'Adaptable', spriteKey: 'Mega-Lucario', spriteId: 448
  },
  Abomasnow: {
    stone: 'abomasnowita', megaName: 'Mega-Abomasnow', type: 'Planta / Hielo',
    stats: { hp: 90, atk: 132, def: 105, spa: 132, spd: 105, spe: 30 }, ability: 'Nevada', spriteKey: 'Mega-Abomasnow', spriteId: 460
  },
  Beedrill: {
    stone: 'beedrillita', megaName: 'Mega-Beedrill', type: 'Bicho / Veneno',
    stats: { hp: 65, atk: 150, def: 40, spa: 15, spd: 80, spe: 145 }, ability: 'Adaptable', spriteKey: 'Mega-Beedrill', spriteId: 15
  },
  Pidgeot: {
    stone: 'pidgeotita', megaName: 'Mega-Pidgeot', type: 'Normal / Volador',
    stats: { hp: 83, atk: 80, def: 80, spa: 135, spd: 80, spe: 121 }, ability: 'Indefenso', spriteKey: 'Mega-Pidgeot', spriteId: 18
  },
  Slowbro: {
    stone: 'slowbronita', megaName: 'Mega-Slowbro', type: 'Agua / Psíquico',
    stats: { hp: 95, atk: 75, def: 180, spa: 130, spd: 80, spe: 30 }, ability: 'Caparazón', spriteKey: 'Mega-Slowbro', spriteId: 80
  },
  Steelix: {
    stone: 'steelixita', megaName: 'Mega-Steelix', type: 'Acero / Tierra',
    stats: { hp: 75, atk: 125, def: 230, spa: 55, spd: 95, spe: 30 }, ability: 'Poder Arena', spriteKey: 'Mega-Steelix', spriteId: 208
  },
  Sceptile: {
    stone: 'sceptilita', megaName: 'Mega-Sceptile', type: 'Planta / Dragón',
    stats: { hp: 70, atk: 110, def: 75, spa: 145, spd: 85, spe: 145 }, ability: 'Pararrayos', spriteKey: 'Mega-Sceptile', spriteId: 254
  },
  Swampert: {
    stone: 'swampertita', megaName: 'Mega-Swampert', type: 'Agua / Tierra',
    stats: { hp: 100, atk: 150, def: 110, spa: 95, spd: 110, spe: 70 }, ability: 'Nado Rápido', spriteKey: 'Mega-Swampert', spriteId: 260
  },
  Sableye: {
    stone: 'sableynita', megaName: 'Mega-Sableye', type: 'Siniestro / Fantasma',
    stats: { hp: 50, atk: 85, def: 125, spa: 85, spd: 115, spe: 20 }, ability: 'Espejo Mágico', spriteKey: 'Mega-Sableye', spriteId: 302
  },
  Sharpedo: {
    stone: 'sharpedonita', megaName: 'Mega-Sharpedo', type: 'Agua / Siniestro',
    stats: { hp: 70, atk: 140, def: 70, spa: 110, spd: 65, spe: 105 }, ability: 'Mandíbula Fuerte', spriteKey: 'Mega-Sharpedo', spriteId: 319
  },
  Camerupt: {
    stone: 'cameruptita', megaName: 'Mega-Camerupt', type: 'Fuego / Tierra',
    stats: { hp: 70, atk: 120, def: 100, spa: 145, spd: 105, spe: 20 }, ability: 'Potencia Bruta', spriteKey: 'Mega-Camerupt', spriteId: 323
  },
  Altaria: {
    stone: 'altarianita', megaName: 'Mega-Altaria', type: 'Dragón / Hada',
    stats: { hp: 75, atk: 110, def: 110, spa: 110, spd: 105, spe: 80 }, ability: 'Piel Feérica', spriteKey: 'Mega-Altaria', spriteId: 334
  },
  Glalie: {
    stone: 'glalita', megaName: 'Mega-Glalie', type: 'Hielo',
    stats: { hp: 80, atk: 120, def: 80, spa: 120, spd: 80, spe: 100 }, ability: 'Piel Helada', spriteKey: 'Mega-Glalie', spriteId: 362
  },
  Salamence: {
    stone: 'salamencita', megaName: 'Mega-Salamence', type: 'Dragón / Volador',
    stats: { hp: 95, atk: 145, def: 130, spa: 120, spd: 90, spe: 120 }, ability: 'Piel Celeste', spriteKey: 'Mega-Salamence', spriteId: 373
  },
  Metagross: {
    stone: 'metagrossita', megaName: 'Mega-Metagross', type: 'Acero / Psíquico',
    stats: { hp: 80, atk: 145, def: 150, spa: 105, spd: 110, spe: 110 }, ability: 'Garra Dura', spriteKey: 'Mega-Metagross', spriteId: 376
  },
  Latias: {
    stone: 'latiasita', megaName: 'Mega-Latias', type: 'Dragón / Psíquico',
    stats: { hp: 80, atk: 100, def: 120, spa: 140, spd: 150, spe: 110 }, ability: 'Levitación', spriteKey: 'Mega-Latias', spriteId: 380
  },
  Latios: {
    stone: 'latiosita', megaName: 'Mega-Latios', type: 'Dragón / Psíquico',
    stats: { hp: 80, atk: 130, def: 100, spa: 160, spd: 120, spe: 110 }, ability: 'Levitación', spriteKey: 'Mega-Latios', spriteId: 381
  },
  Rayquaza: {
    stone: null, megaName: 'Mega-Rayquaza', type: 'Dragón / Volador',
    stats: { hp: 105, atk: 180, def: 100, spa: 180, spd: 100, spe: 115 }, ability: 'Ráfaga Delta', spriteKey: 'Mega-Rayquaza', spriteId: 384, requiresMove: 'ascensoDraco'
  },
  Lopunny: {
    stone: 'lopunnita', megaName: 'Mega-Lopunny', type: 'Normal / Lucha',
    stats: { hp: 65, atk: 136, def: 94, spa: 54, spd: 96, spe: 135 }, ability: 'Intrépido', spriteKey: 'Mega-Lopunny', spriteId: 428
  },
  Gallade: {
    stone: 'galladita', megaName: 'Mega-Gallade', type: 'Psíquico / Lucha',
    stats: { hp: 68, atk: 165, def: 95, spa: 65, spd: 115, spe: 110 }, ability: 'Foco Interno', spriteKey: 'Mega-Gallade', spriteId: 475
  },
  Audino: {
    stone: 'audinita', megaName: 'Mega-Audino', type: 'Normal / Hada',
    stats: { hp: 103, atk: 60, def: 126, spa: 80, spd: 126, spe: 50 }, ability: 'Alma Cura', spriteKey: 'Mega-Audino', spriteId: 531
  },
  Diancie: {
    stone: 'diancita', megaName: 'Mega-Diancie', type: 'Roca / Hada',
    stats: { hp: 50, atk: 160, def: 110, spa: 160, spd: 110, spe: 110 }, ability: 'Espejo Mágico', spriteKey: 'Mega-Diancie', spriteId: 719
  }
};

export function megaForPokemon(pokemon) {
  if (!pokemon?.name) return null;
  return MEGA_EVOLUTIONS[pokemon.name] || null;
}

export function canMegaEvolve(pokemon) {
  const mega = megaForPokemon(pokemon);
  if (!mega) return false;
  if (pokemon.megaEvolved) return false;
  if (mega.requiresMove) return (pokemon.moveset || []).includes(mega.requiresMove);
  return !!mega.stone && pokemon.item === mega.stone;
}
