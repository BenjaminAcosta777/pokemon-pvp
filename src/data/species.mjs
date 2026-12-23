import { KANTO_SPECIES, KANTO_LEARNSETS, KANTO_INITIAL } from './kanto-species.mjs';
import { KANTO_COMPLETION_SPECIES, KANTO_COMPLETION_LEARNSETS, KANTO_COMPLETION_INITIAL } from './kanto-completion.mjs';
import { JOHTO_SPECIES, JOHTO_LEARNSETS, JOHTO_INITIAL } from './johto-species.mjs';
import { HOENN_SPECIES, HOENN_LEARNSETS, HOENN_INITIAL } from './hoenn-species.mjs';
import { SINNOH_SPECIES, SINNOH_LEARNSETS, SINNOH_INITIAL } from './sinnoh-species.mjs';
import { TESELIA_SPECIES, TESELIA_LEARNSETS, TESELIA_INITIAL } from './teselia-species.mjs';
import { KALOS_SPECIES, KALOS_LEARNSETS, KALOS_INITIAL } from './kalos-species.mjs';
import { ALOLA_SPECIES, ALOLA_LEARNSETS, ALOLA_INITIAL } from './alola-species.mjs';
import { GALAR_SPECIES, GALAR_LEARNSETS, GALAR_INITIAL } from './galar-species.mjs';
import { PALDEA_SPECIES, PALDEA_LEARNSETS, PALDEA_INITIAL } from './paldea-species.mjs';
import { FORMAS_SPECIES, FORMAS_LEARNSETS, FORMAS_INITIAL } from './forms-species.mjs';

export const POKEMON = [
    { name: 'Scyther', type: 'Bicho / Volador', level: 50, color: 0x78a866, id: 123, stats: { hp: 70, atk: 110, def: 80, spa: 55, spd: 80, spe: 105 } },
    { name: 'Electrode', type: 'Eléctrico', level: 50, color: 0xe65b51, id: 101, stats: { hp: 60, atk: 50, def: 70, spa: 80, spd: 80, spe: 150 } },
    { name: 'Marowak', type: 'Tierra', level: 50, color: 0xb49672, id: 105, stats: { hp: 60, atk: 80, def: 110, spa: 50, spd: 80, spe: 45 } },
    { name: 'Magneton', type: 'Eléctrico / Acero', level: 50, color: 0x91a7ba, id: 82, stats: { hp: 50, atk: 60, def: 95, spa: 120, spd: 70, spe: 70 } },
    { name: 'Sandslash', type: 'Tierra', level: 50, color: 0xc6a367, id: 28, stats: { hp: 75, atk: 100, def: 110, spa: 45, spd: 55, spe: 65 } },
    { name: 'Slowbro', type: 'Agua / Psíquico', level: 50, color: 0xe6a5bc, id: 80, stats: { hp: 95, atk: 75, def: 110, spa: 100, spd: 80, spe: 30 } },
    { name: 'Clefable', type: 'Hada', level: 50, color: 0xe6a5bc, id: 36, stats: { hp: 95, atk: 70, def: 73, spa: 95, spd: 90, spe: 60 } },
    { name: 'Chansey', type: 'Normal', level: 50, color: 0xe6a5bc, id: 113, stats: { hp: 250, atk: 5, def: 5, spa: 35, spd: 105, spe: 50 } },
    { name: 'Golem', type: 'Roca / Tierra', level: 50, color: 0xa48a70, id: 76, stats: { hp: 80, atk: 120, def: 130, spa: 55, spd: 65, spe: 45 } },
    { name: 'Cloyster', type: 'Agua / Hielo', level: 50, color: 0x9174b5, id: 91, stats: { hp: 50, atk: 95, def: 180, spa: 85, spd: 45, spe: 70 } },
    { name: 'Exeggutor', type: 'Planta / Psíquico', level: 50, color: 0x65a66b, id: 103, stats: { hp: 95, atk: 95, def: 85, spa: 125, spd: 75, spe: 55 } },
    { name: 'Mew', type: 'Psíquico', level: 50, color: 0xe6a5bc, id: 151, stats: { hp: 100, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 } },
    { name: 'Nidoking', type: 'Veneno / Tierra', level: 50, color: 0x9174b5, id: 34, stats: { hp: 81, atk: 102, def: 77, spa: 85, spd: 75, spe: 85 } },
    { name: 'Starmie', type: 'Agua / Psíquico', level: 50, color: 0x9174b5, id: 121, stats: { hp: 60, atk: 75, def: 85, spa: 100, spd: 85, spe: 115 } },
    { name: 'Gyarados', type: 'Agua / Volador', level: 50, color: 0x609bd2, id: 130, stats: { hp: 95, atk: 125, def: 79, spa: 60, spd: 100, spe: 81 } },
    { name: 'Lapras', type: 'Agua / Hielo', level: 50, color: 0x609bd2, id: 131, stats: { hp: 130, atk: 85, def: 80, spa: 85, spd: 95, spe: 60 } },
    { name: 'Aerodactyl', type: 'Roca / Volador', level: 50, color: 0x9174b5, id: 142, stats: { hp: 80, atk: 105, def: 65, spa: 60, spd: 75, spe: 130 } },
    { name: 'Zapdos', type: 'Eléctrico / Volador', level: 50, color: 0xf5d34e, id: 145, stats: { hp: 90, atk: 90, def: 85, spa: 125, spd: 90, spe: 100 } },
    { name: 'Ferrothorn', type: 'Planta / Acero', level: 50, color: 0x849b60, id: 598, stats: { hp: 74, atk: 94, def: 131, spa: 54, spd: 116, spe: 20 } },
    { name: 'Corviknight', type: 'Volador / Acero', level: 50, color: 0x708db5, id: 823, stats: { hp: 98, atk: 87, def: 105, spa: 53, spd: 85, spe: 67 } },
    { name: 'Toxapex', type: 'Veneno / Agua', level: 50, color: 0x609bd2, id: 748, stats: { hp: 50, atk: 63, def: 152, spa: 53, spd: 142, spe: 35 } },
    { name: 'Incineroar', type: 'Fuego / Siniestro', level: 50, color: 0xe58a45, id: 727, stats: { hp: 95, atk: 115, def: 90, spa: 80, spd: 90, spe: 60 } },
    { name: 'Forretress', type: 'Bicho / Acero', level: 50, color: 0x9174b5, id: 205, stats: { hp: 75, atk: 90, def: 140, spa: 60, spd: 60, spe: 40 } },
    { name: 'Glimmora', type: 'Roca / Veneno', level: 50, color: 0x9174b5, id: 970, stats: { hp: 83, atk: 55, def: 90, spa: 130, spd: 81, spe: 86 } },
    { name: 'Kingdra', type: 'Agua / Dragón', level: 50, color: 0x609bd2, id: 230, stats: { hp: 75, atk: 95, def: 95, spa: 95, spd: 95, spe: 85 } },
    { name: 'Excadrill', type: 'Tierra / Acero', level: 50, color: 0x849b60, id: 530, stats: { hp: 110, atk: 135, def: 60, spa: 50, spd: 65, spe: 88 } },
    { name: 'Beartic', type: 'Hielo', level: 50, color: 0x9dbec5, id: 614, stats: { hp: 95, atk: 130, def: 80, spa: 70, spd: 80, spe: 50 } },
    { name: 'Pelipper', type: 'Agua / Volador', level: 50, color: 0x609bd2, id: 279, stats: { hp: 60, atk: 50, def: 100, spa: 95, spd: 70, spe: 65 } },
    { name: 'Torkoal', type: 'Fuego', level: 50, color: 0xe58a45, id: 324, stats: { hp: 70, atk: 85, def: 140, spa: 85, spd: 70, spe: 20 } },
    { name: 'Tyranitar', type: 'Roca / Siniestro', level: 50, color: 0x849b60, id: 248, stats: { hp: 100, atk: 134, def: 110, spa: 95, spd: 100, spe: 61 } },
    { name: 'Abomasnow', type: 'Planta / Hielo', level: 50, color: 0x9dbec5, id: 460, stats: { hp: 90, atk: 92, def: 75, spa: 92, spd: 85, spe: 60 } },
    { name: 'Tapu Koko', type: 'Eléctrico / Hada', level: 50, color: 0xf5d34e, id: 785, stats: { hp: 70, atk: 115, def: 85, spa: 95, spd: 75, spe: 130 } },
    { name: 'Rillaboom', type: 'Planta', level: 50, color: 0x65a66b, id: 812, stats: { hp: 100, atk: 125, def: 90, spa: 60, spd: 70, spe: 85 } },
    { name: 'Tapu Fini', type: 'Agua / Hada', level: 50, color: 0x609bd2, id: 788, stats: { hp: 70, atk: 75, def: 115, spa: 95, spd: 130, spe: 85 } },
    { name: 'Indeedee Macho', type: 'Psíquico / Normal', level: 50, color: 0x9174b5, id: 876, stats: { hp: 60, atk: 65, def: 55, spa: 105, spd: 95, spe: 95 } },
    { name: 'Feraligatr', type: 'Agua', level: 50, color: 0x609bd2, id: 160, stats: { hp: 85, atk: 105, def: 100, spa: 79, spd: 83, spe: 78 } },
    { name: 'Sceptile', type: 'Planta', level: 50, color: 0x65a66b, id: 254, stats: { hp: 70, atk: 85, def: 65, spa: 105, spd: 85, spe: 120 } },
    { name: 'Blaziken', type: 'Fuego / Lucha', level: 50, color: 0xe58a45, id: 257, stats: { hp: 80, atk: 120, def: 70, spa: 110, spd: 70, spe: 80 } },
    { name: 'Swampert', type: 'Agua / Tierra', level: 50, color: 0x609bd2, id: 260, stats: { hp: 100, atk: 110, def: 90, spa: 85, spd: 90, spe: 60 } },
    { name: 'Torterra', type: 'Planta / Tierra', level: 50, color: 0x65a66b, id: 389, stats: { hp: 95, atk: 109, def: 105, spa: 75, spd: 85, spe: 56 } },
    { name: 'Infernape', type: 'Fuego / Lucha', level: 50, color: 0xe58a45, id: 392, stats: { hp: 76, atk: 104, def: 71, spa: 104, spd: 71, spe: 108 } },
    { name: 'Empoleon', type: 'Agua / Acero', level: 50, color: 0x609bd2, id: 395, stats: { hp: 84, atk: 86, def: 88, spa: 111, spd: 101, spe: 60 } },
    { name: 'Raichu', type: 'Eléctrico', level: 50, color: 0xe79b45, id: 26, stats: { hp: 60, atk: 90, def: 55, spa: 90, spd: 80, spe: 110 } },
    { name: 'Alakazam', type: 'Psíquico', level: 50, color: 0xd2aa53, id: 65, stats: { hp: 55, atk: 50, def: 45, spa: 135, spd: 95, spe: 120 } },
    { name: 'Machamp', type: 'Lucha', level: 50, color: 0x829eae, id: 68, stats: { hp: 90, atk: 130, def: 80, spa: 65, spd: 85, spe: 55 } },
    { name: 'Vaporeon', type: 'Agua', level: 50, color: 0x609bd2, id: 134, stats: { hp: 130, atk: 65, def: 60, spa: 110, spd: 95, spe: 65 } },
    { name: 'Jolteon', type: 'Eléctrico', level: 50, color: 0xf5d34e, id: 135, stats: { hp: 65, atk: 65, def: 60, spa: 110, spd: 95, spe: 130 } },
    { name: 'Flareon', type: 'Fuego', level: 50, color: 0xe58a45, id: 136, stats: { hp: 65, atk: 130, def: 60, spa: 95, spd: 110, spe: 65 } },
    { name: 'Dragonite', type: 'Dragón / Volador', level: 50, color: 0xe8ad65, id: 149, stats: { hp: 91, atk: 134, def: 95, spa: 100, spd: 100, spe: 80 } },
    { name: 'Scizor', type: 'Bicho / Acero', level: 50, color: 0xc85555, id: 212, stats: { hp: 70, atk: 130, def: 100, spa: 55, spd: 80, spe: 65 } },
    { name: 'Metagross', type: 'Acero / Psíquico', level: 50, color: 0x708db5, id: 376, stats: { hp: 80, atk: 135, def: 130, spa: 95, spd: 90, spe: 70 } },
    { name: 'Pikachu', type: 'Eléctrico', level: 50, color: 0xf5d34e, id: 25, stats: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 } },
    { name: 'Charizard', type: 'Fuego / Volador', level: 50, color: 0xe58a45, id: 6, stats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 } },
    { name: 'Blastoise', type: 'Agua', level: 50, color: 0x609bd2, id: 9, stats: { hp: 79, atk: 83, def: 100, spa: 85, spd: 105, spe: 78 } },
    { name: 'Venusaur', type: 'Planta / Veneno', level: 50, color: 0x65a66b, id: 3, stats: { hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 } },
    { name: 'Gengar', type: 'Fantasma / Veneno', level: 50, color: 0x9174b5, id: 94, stats: { hp: 60, atk: 65, def: 60, spa: 130, spd: 75, spe: 110 } },
    { name: 'Lucario', type: 'Lucha / Acero', level: 50, color: 0x6598bb, id: 448, stats: { hp: 70, atk: 110, def: 70, spa: 115, spd: 70, spe: 90 } },
    { name: 'Garchomp', type: 'Dragón / Tierra', level: 50, color: 0x7794bc, id: 445, stats: { hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102 } },
    { name: 'Eevee', type: 'Normal', level: 50, color: 0xb78c60, id: 133, stats: { hp: 55, atk: 55, def: 50, spa: 45, spd: 65, spe: 55 } },
    { name: 'Snorlax', type: 'Normal', level: 50, color: 0x688b9c, id: 143, stats: { hp: 160, atk: 110, def: 65, spa: 65, spd: 110, spe: 30 } },
    { name: 'Gardevoir', type: 'Psíquico / Hada', level: 50, color: 0x75b9a0, id: 282, stats: { hp: 68, atk: 65, def: 65, spa: 125, spd: 115, spe: 80 } },
    { name: 'Arcanine', type: 'Fuego', level: 50, color: 0xe49b53, id: 59, stats: { hp: 90, atk: 110, def: 80, spa: 100, spd: 80, spe: 95 } },
    { name: 'Typhlosion', type: 'Fuego', level: 50, color: 0xe58a45, id: 157, stats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 } },
    { name: 'Samurott', type: 'Agua', level: 50, color: 0x609bd2, id: 503, stats: { hp: 95, atk: 100, def: 85, spa: 108, spd: 70, spe: 70 } },
    { name: 'Decidueye', type: 'Planta / Fantasma', level: 50, color: 0x65a66b, id: 724, stats: { hp: 78, atk: 107, def: 75, spa: 100, spd: 100, spe: 70 } },
    { name: 'Cinderace', type: 'Fuego', level: 50, color: 0xe58a45, id: 815, stats: { hp: 80, atk: 116, def: 75, spa: 65, spd: 75, spe: 119 } },
    { name: 'Meowscarada', type: 'Planta / Siniestro', level: 50, color: 0x65a66b, id: 908, stats: { hp: 76, atk: 110, def: 70, spa: 81, spd: 70, spe: 123 } }
];


// MOVIMIENTOS QUE PUEDE APRENDER CADA POKÉMON
export const APRENDIZAJE = {
    Scyther: ['tijeraX', 'danzaEspada', 'idaVuelta', 'cuchillada', 'garraDragon', 'ataqueRapido', 'tajoAereo', 'psicocorte', 'redViscosa'],
    Electrode: ['rayo', 'descarga', 'electrocanon', 'ondaTrueno', 'voltiocambio', 'trueno', 'agilidad', 'auraMagnetica'],
    Marowak: ['terremoto', 'huesoPalo', 'rocaAfilada', 'avalancha', 'danzaEspada', 'punoFuego', 'trampaRocas', 'ataqueOseo'],
    Magneton: ['rayo', 'canonResplandor', 'bombaIman', 'voltiocambio', 'ondaTrueno', 'trueno', 'descarga'],
    Sandslash: ['terremoto', 'taladradora', 'cuchillada', 'rocaAfilada', 'danzaEspada', 'giroRapido', 'trampaRocas', 'ataqueArena'],
    Slowbro: ['surf', 'psiquico', 'psicocarga', 'recuperacion', 'rayoHielo', 'pazMental', 'llamarada'],
    Clefable: ['brilloMagico', 'pazMental', 'lanzallamas', 'rayoHielo', 'rayo', 'amortiguador', 'ondaTrueno', 'fuegoFatuo'],
    Chansey: ['amortiguador', 'ondaTrueno', 'rayoHielo', 'lanzallamas', 'rayo', 'toxico', 'descanso'],
    Golem: ['terremoto', 'rocaAfilada', 'avalancha', 'trampaRocas', 'triturar', 'danzaEspada'],
    Cloyster: ['rayoHielo', 'ventisca', 'surf', 'hidrobomba', 'puas', 'giroRapido', 'cascada'],
    Exeggutor: ['rayoSolar', 'gigaDrenado', 'psiquico', 'psicocarga', 'somnifero', 'bombaLodo', 'diaSoleado'],
    Mew: ['psiquico', 'psicocarga', 'psicocorte', 'pazMental', 'recuperacion', 'terremoto', 'lanzallamas', 'rayoHielo', 'rayo', 'trampaRocas', 'giroRapido', 'danzaEspada', 'bolaSombra', 'idaVuelta', 'fuegoFatuo', 'clemencia'],
    Nidoking: ['terremoto', 'tierraViva', 'bombaLodo', 'rayoHielo', 'lanzallamas', 'rayo', 'rocaAfilada', 'danzaEspada', 'trampaRocas'],
    Starmie: ['surf', 'hidrobomba', 'psiquico', 'psicocarga', 'rayoHielo', 'rayo', 'recuperacion', 'giroRapido', 'hidropulso'],
    Gyarados: ['cascada', 'acuaCola', 'danzaDragon', 'mordisco', 'terremoto', 'colmilloHielo', 'triturar', 'enviteIgneo'],
    Lapras: ['surf', 'hidrobomba', 'rayoHielo', 'ventisca', 'rayo', 'trueno', 'descanso'],
    Aerodactyl: ['rocaAfilada', 'avalancha', 'tajoAereo', 'vuelo', 'terremoto', 'trampaRocas', 'mordisco', 'colmilloHielo'],
    Zapdos: ['rayo', 'trueno', 'tajoAereo', 'vuelo', 'ondaTrueno', 'voltiocambio', 'agilidad', 'auraMagnetica'],
    Ferrothorn: ['trampaRocas', 'puas', 'latigoCepa', 'tijeraX', 'terremoto'],
    Corviknight: ['despejar', 'idaVuelta', 'cabezaHierro', 'vuelo'],
    Toxapex: ['puasToxicas', 'escaldar', 'bombaLodo', 'descanso', 'toxico'],
    Incineroar: ['ultimaPalabra', 'idaVuelta', 'enviteIgneo', 'triturar', 'abocajarro'],
    Forretress: ['giroRapido', 'puas', 'puasToxicas', 'trampaRocas', 'cabezaHierro', 'divideDolor', 'relevo'],
    Glimmora: ['giroToxico', 'trampaRocas', 'puasToxicas', 'bombaLodo', 'tierraViva', 'rocaAfilada'],
    Kingdra: ['surf', 'hidrobomba', 'garraDragon', 'pulsoDragon', 'danzaLluvia', 'dragoaliento', 'ciclon', 'torbellino'],
    Excadrill: ['terremoto', 'cabezaHierro', 'rocaAfilada', 'danzaEspada', 'tormentaArena'],
    Beartic: ['colmilloHielo', 'punoHielo', 'ventisca', 'terremoto', 'paisajeNevado'],
    Pelipper: ['danzaLluvia', 'surf', 'hidrobomba', 'tajoAereo', 'rayoHielo'],
    Torkoal: ['diaSoleado', 'lanzallamas', 'llamarada', 'terremoto', 'fuegoFatuo'],
    Tyranitar: ['tormentaArena', 'rocaAfilada', 'triturar', 'terremoto', 'danzaDragon', 'dragoaliento', 'persecucion'],
    Abomasnow: ['paisajeNevado', 'rayoHielo', 'gigaDrenado', 'hojaAguda', 'terremoto'],
    'Tapu Koko': ['campoElectrico', 'rayo', 'trueno', 'brilloMagico', 'ataqueRapido'],
    Rillaboom: ['campoHierba', 'hojaAguda', 'danzaEspada', 'mazazo', 'terremoto'],
    'Tapu Fini': ['campoNiebla', 'surf', 'hidrobomba', 'brilloMagico', 'rayoHielo'],
    'Indeedee Macho': ['campoPsiquico', 'psiquico', 'psicocarga', 'bolaSombra', 'pazMental'],
    Feraligatr: ['acuaCola', 'cascada', 'triturar', 'colmilloHielo', 'danzaDragon', 'terremoto', 'rayoHielo', 'surf', 'torbellino', 'caraSusto', 'rencor', 'bofetonLodo'],
    Sceptile: ['gigaDrenado', 'hojaAguda', 'rayoSolar', 'garraDragon', 'tierraViva', 'danzaEspada', 'plantaFeroz'],
    Blaziken: ['patadaIgnea', 'nitrocarga', 'enviteIgneo', 'abocajarro', 'danzaEspada', 'lanzallamas', 'terremoto', 'anilloIgneo'],
    Swampert: ['acuaCola', 'cascada', 'terremoto', 'rayoHielo', 'punoHielo', 'surf', 'triturar', 'hidrocannon'],
    Torterra: ['mazazo', 'terremoto', 'hojaAguda', 'tierraViva', 'rocaAfilada', 'danzaEspada'],
    Infernape: ['enviteIgneo', 'nitrocarga', 'abocajarro', 'ondaCertera', 'lanzallamas', 'punoFuego', 'terremoto', 'danzaEspada'],
    Empoleon: ['canonResplandor', 'surf', 'hidrobomba', 'rayoHielo', 'acuaJet', 'psiquico', 'paisajeNevado'],
    Raichu: ['trueno', 'chispazo', 'rayo', 'ondaTrueno', 'impactrueno', 'colaHierro', 'ataqueRapido', 'agilidad', 'punoTrueno', 'voltiocambio'],
    Alakazam: ['pazMental', 'psicocarga', 'psiquico', 'psicorrayo', 'ondaCertera', 'bolaSombra', 'recuperacion'],
    Machamp: ['tajoCruzado', 'punoDinamico', 'avalancha', 'abocajarro', 'terremoto', 'punoTrueno', 'punoFuego', 'danzaEspada', 'descanso'],
    Vaporeon: ['escaldar', 'acuaCola', 'cascada', 'surf', 'hidrobomba', 'hidropulso', 'rayoHielo', 'descanso'],
    Jolteon: ['trueno', 'chispazo', 'rayo', 'ondaTrueno', 'bolaSombra', 'agilidad', 'mordisco'],
    Flareon: ['enviteIgneo', 'lanzallamas', 'llamarada', 'punoFuego', 'mordiscoFuego', 'danzaEspada', 'ataqueRapido', 'golpeCuerpo', 'descanso'],
    Dragonite: ['danzaDragon', 'garraDragon', 'velocidadExtrema', 'punoFuego', 'punoHielo', 'punoTrueno', 'terremoto', 'pulsoDragon', 'lanzallamas'],
    Scizor: ['punoBala', 'tijeraX', 'danzaEspada', 'cabezaHierro', 'tajoUmbrio', 'abocajarro', 'falsoTortazo', 'persecucion'],
    Metagross: ['punoMeteoro', 'cabezazoZen', 'punoBala', 'terremoto', 'psiquico', 'bolaSombra', 'cabezaHierro', 'canonResplandor'],
    Typhlosion: ['lanzallamas', 'llamarada', 'rayoSolar', 'terremoto', 'bolaSombra', 'fuegoFatuo', 'ondaCertera', 'punoTrueno', 'ruedaFuego', 'bofetonLodo', 'corteFuria', 'deteccion'],
    Samurott: ['surf', 'hidrobomba', 'rayoHielo', 'acuaJet', 'conchaFilo', 'tajoUmbrio', 'danzaEspada', 'desarme'],
    Decidueye: ['hojaAguda', 'puntadaSombria', 'danzaEspada', 'bolaSombra', 'rayoSolar', 'desarme', 'garraSombra'],
    Cinderace: ['balonIgneo', 'lanzallamas', 'llamarada', 'danzaEspada', 'fuegoFatuo', 'punoFuego', 'ataqueRapido', 'terremoto'],
    Meowscarada: ['trucoFloral', 'desarme', 'tajoUmbrio', 'carantona', 'rayoSolar', 'punoTrueno', 'bolaSombra'],
    Pikachu: [
        'impactrueno', 'rayo', 'colmilloRayo', 'ataqueRapido',
        'placaje', 'golpeCuerpo', 'colaHierro', 'agilidad',
        'grunido', 'ondaTrueno', 'placajeElectrico',
        'manosJuntas'
    ],
    Charizard: [
        'diaSoleado',
        'lanzallamas', 'llamarada', 'punoFuego', 'garraDragon',
        'vuelo', 'tajoAereo', 'golpeCuerpo', 'terremoto',
        'danzaEspada', 'agilidad', 'grunido', 'fuegoFatuo'
    ],
    Blastoise: [
        'danzaLluvia',
        'surf', 'hidrobomba', 'rayoHielo', 'hidropulso',
        'mordisco', 'golpeCuerpo', 'terremoto',
        'grunido', 'malicioso'
    ],
    Venusaur: [
        'campoHierba', 'diaSoleado',
        'latigoCepa', 'rayoSolar', 'bombaLodo', 'toxico',
        'golpeCuerpo', 'placaje', 'recuperacion',
        'danzaEspada', 'grunido', 'malicioso'
    ],
    Gengar: [
        'bolaSombra', 'lenguetazo', 'bombaLodo',
        'pulsoUmbrio', 'psicorrayo', 'rayoHielo',
        'recuperacion', 'placaje', 'grunido', 'hipnosis', 'fuegoFatuo', 'toxico', 'rayoConfuso'
    ],
    Lucario: [
        'esferaAural', 'abocajarro', 'colaHierro',
        'punoFuego', 'punoHielo', 'terremoto',
        'mordisco', 'velocidadExtrema', 'danzaEspada',
        'agilidad', 'malicioso'
    ],
    Garchomp: [
        'trampaRocas', 'puas',
        'tormentaArena',
        'garraDragon', 'terremoto', 'excavar', 'mordisco',
        'mordiscoFuego', 'colmilloHielo',
        'velocidadExtrema', 'golpeCuerpo',
        'danzaEspada', 'agilidad', 'grunido'
    ],
    Eevee: [
        'placaje', 'ataqueRapido', 'mordisco',
        'golpeCuerpo', 'velocidadExtrema',
        'colaHierro', 'recuperacion',
        'danzaEspada', 'agilidad', 'grunido',
        'celebracion'
    ],
    Snorlax: [
        'golpeCuerpo', 'golpeFuerte', 'terremoto',
        'mordisco', 'punoFuego', 'punoHielo',
        'descanso', 'recuperacion', 'danzaEspada',
        'grunido', 'malicioso'
    ],
    Gardevoir: [
        'campoNiebla', 'campoPsiquico',
        'psicorrayo', 'psiquico', 'brilloMagico',
        'bolaSombra', 'rayoHielo', 'recuperacion',
        'agilidad', 'grunido'
    ],
    Greninja: [
        'puas', 'puasToxicas', 'idaVuelta',
        'surf', 'hidropulso', 'shurikenAgua',
        'pulsoUmbrio', 'mordisco', 'rayoHielo',
        'golpeCuerpo', 'velocidadExtrema',
        'agilidad', 'grunido'
    ],
    Arcanine: [
        'lanzallamas', 'llamarada', 'punoFuego',
        'mordiscoFuego', 'colmilloRayo',
        'velocidadExtrema', 'golpeCuerpo', 'terremoto',
        'danzaEspada', 'agilidad', 'grunido'
    ]
};

// CUATRO MOVIMIENTOS INICIALES DE CADA ESPECIE
export const MOVIMIENTOS_INICIALES = {
    Scyther: ['tijeraX', 'danzaEspada', 'idaVuelta', 'cuchillada'],
    Electrode: ['rayo', 'descarga', 'ondaTrueno', 'voltiocambio'],
    Marowak: ['terremoto', 'huesoPalo', 'rocaAfilada', 'danzaEspada'],
    Magneton: ['rayo', 'canonResplandor', 'bombaIman', 'voltiocambio'],
    Sandslash: ['terremoto', 'taladradora', 'danzaEspada', 'giroRapido'],
    Slowbro: ['surf', 'psiquico', 'recuperacion', 'pazMental'],
    Clefable: ['brilloMagico', 'pazMental', 'amortiguador', 'lanzallamas'],
    Chansey: ['amortiguador', 'toxico', 'ondaTrueno', 'rayoHielo'],
    Golem: ['terremoto', 'rocaAfilada', 'trampaRocas', 'avalancha'],
    Cloyster: ['rayoHielo', 'surf', 'puas', 'giroRapido'],
    Exeggutor: ['psiquico', 'gigaDrenado', 'somnifero', 'rayoSolar'],
    Mew: ['psiquico', 'terremoto', 'lanzallamas', 'recuperacion'],
    Nidoking: ['terremoto', 'bombaLodo', 'rayoHielo', 'lanzallamas'],
    Starmie: ['surf', 'psicocarga', 'rayoHielo', 'giroRapido'],
    Gyarados: ['cascada', 'danzaDragon', 'terremoto', 'triturar'],
    Lapras: ['surf', 'rayoHielo', 'rayo', 'descanso'],
    Aerodactyl: ['rocaAfilada', 'tajoAereo', 'terremoto', 'trampaRocas'],
    Zapdos: ['rayo', 'tajoAereo', 'ondaTrueno', 'voltiocambio'],
    Ferrothorn: ['trampaRocas', 'puas', 'latigoCepa', 'terremoto'],
    Corviknight: ['despejar', 'idaVuelta', 'cabezaHierro', 'vuelo'],
    Toxapex: ['puasToxicas', 'escaldar', 'bombaLodo', 'toxico'],
    Incineroar: ['ultimaPalabra', 'idaVuelta', 'enviteIgneo', 'triturar'],
    Forretress: ['giroRapido', 'puas', 'puasToxicas', 'trampaRocas'],
    Glimmora: ['giroToxico', 'trampaRocas', 'puasToxicas', 'bombaLodo'],
    Kingdra: ['surf', 'hidrobomba', 'pulsoDragon', 'danzaLluvia'],
    Excadrill: ['terremoto', 'cabezaHierro', 'rocaAfilada', 'danzaEspada'],
    Beartic: ['colmilloHielo', 'punoHielo', 'terremoto', 'paisajeNevado'],
    Pelipper: ['surf', 'tajoAereo', 'danzaLluvia', 'hidrobomba'],
    Torkoal: ['lanzallamas', 'terremoto', 'diaSoleado', 'fuegoFatuo'],
    Tyranitar: ['rocaAfilada', 'triturar', 'terremoto', 'danzaDragon'],
    Abomasnow: ['rayoHielo', 'gigaDrenado', 'terremoto', 'paisajeNevado'],
    'Tapu Koko': ['rayo', 'trueno', 'brilloMagico', 'campoElectrico'],
    Rillaboom: ['mazazo', 'hojaAguda', 'danzaEspada', 'campoHierba'],
    'Tapu Fini': ['surf', 'brilloMagico', 'rayoHielo', 'campoNiebla'],
    'Indeedee Macho': ['psiquico', 'psicocarga', 'bolaSombra', 'campoPsiquico'],
    Feraligatr: ['cascada', 'triturar', 'danzaDragon', 'colmilloHielo'],
    Sceptile: ['gigaDrenado', 'hojaAguda', 'garraDragon', 'tierraViva'],
    Blaziken: ['patadaIgnea', 'abocajarro', 'nitrocarga', 'danzaEspada'],
    Swampert: ['terremoto', 'acuaCola', 'rayoHielo', 'punoHielo'],
    Torterra: ['mazazo', 'terremoto', 'rocaAfilada', 'danzaEspada'],
    Infernape: ['enviteIgneo', 'abocajarro', 'nitrocarga', 'terremoto'],
    Empoleon: ['surf', 'canonResplandor', 'rayoHielo', 'acuaJet'],
    Raichu: ['rayo', 'ondaTrueno', 'colaHierro', 'ataqueRapido'],
    Alakazam: ['psiquico', 'pazMental', 'psicocarga', 'ondaCertera'],
    Machamp: ['tajoCruzado', 'punoDinamico', 'avalancha', 'terremoto'],
    Vaporeon: ['escaldar', 'rayoHielo', 'surf', 'descanso'],
    Jolteon: ['rayo', 'chispazo', 'bolaSombra', 'ondaTrueno'],
    Flareon: ['enviteIgneo', 'danzaEspada', 'ataqueRapido', 'lanzallamas'],
    Dragonite: ['danzaDragon', 'garraDragon', 'velocidadExtrema', 'terremoto'],
    Scizor: ['punoBala', 'tijeraX', 'danzaEspada', 'cabezaHierro'],
    Metagross: ['punoMeteoro', 'cabezazoZen', 'punoBala', 'terremoto'],
    Typhlosion: ['lanzallamas', 'rayoSolar', 'bolaSombra', 'fuegoFatuo'],
    Samurott: ['conchaFilo', 'acuaJet', 'rayoHielo', 'tajoUmbrio'],
    Decidueye: ['hojaAguda', 'puntadaSombria', 'danzaEspada', 'bolaSombra'],
    Cinderace: ['balonIgneo', 'danzaEspada', 'terremoto', 'lanzallamas'],
    Meowscarada: ['trucoFloral', 'desarme', 'carantona', 'tajoUmbrio'],
    Pikachu: ['impactrueno', 'ataqueRapido', 'rayo', 'placaje'],
    Charizard: ['lanzallamas', 'garraDragon', 'vuelo', 'terremoto'],
    Blastoise: ['surf', 'rayoHielo', 'hidropulso', 'mordisco'],
    Venusaur: ['latigoCepa', 'rayoSolar', 'bombaLodo', 'placaje'],
    Gengar: ['bolaSombra', 'bombaLodo', 'pulsoUmbrio', 'lenguetazo'],
    Lucario: ['esferaAural', 'abocajarro', 'colaHierro', 'velocidadExtrema'],
    Garchomp: ['garraDragon', 'terremoto', 'excavar', 'mordisco'],
    Eevee: ['placaje', 'ataqueRapido', 'mordisco', 'golpeCuerpo'],
    Snorlax: ['golpeCuerpo', 'terremoto', 'descanso', 'mordisco'],
    Gardevoir: ['psicorrayo', 'psiquico', 'brilloMagico', 'bolaSombra'],
    Greninja: ['surf', 'shurikenAgua', 'pulsoUmbrio', 'rayoHielo'],
    Arcanine: ['lanzallamas', 'colmilloRayo', 'mordiscoFuego', 'velocidadExtrema']
};



export const ENEMY_TEAM_NAMES = [
    'Gengar', 'Lucario', 'Charizard',
    'Snorlax', 'Greninja', 'Garchomp'
];

const BASE_IDS = new Set(POKEMON.map(p => p.id));
const BASE_NAMES = new Set(POKEMON.map(p => p.name));
const ALOLA_SPECIES_FOR_CATALOG = ALOLA_SPECIES.filter(p => !BASE_IDS.has(p.id));
const ALOLA_LEARNSETS_FOR_CATALOG = Object.fromEntries(Object.entries(ALOLA_LEARNSETS).filter(([name]) => !BASE_NAMES.has(name)));
const ALOLA_INITIAL_FOR_CATALOG = Object.fromEntries(Object.entries(ALOLA_INITIAL).filter(([name]) => !BASE_NAMES.has(name)));

POKEMON.push(...KANTO_SPECIES);
POKEMON.push(...KANTO_COMPLETION_SPECIES);
POKEMON.push(...JOHTO_SPECIES);
POKEMON.push(...HOENN_SPECIES);
POKEMON.push(...SINNOH_SPECIES);
POKEMON.push(...TESELIA_SPECIES);
POKEMON.push(...KALOS_SPECIES);
POKEMON.push(...ALOLA_SPECIES_FOR_CATALOG);
const BASE_IDS2 = new Set(POKEMON.map(p => p.id));
const BASE_NAMES2 = new Set(POKEMON.map(p => p.name));
const GALAR_SPECIES_FOR_CATALOG = GALAR_SPECIES.filter(p => !BASE_IDS2.has(p.id));
const GALAR_LEARNSETS_FOR_CATALOG = Object.fromEntries(Object.entries(GALAR_LEARNSETS).filter(([name]) => !BASE_NAMES2.has(name)));
const GALAR_INITIAL_FOR_CATALOG = Object.fromEntries(Object.entries(GALAR_INITIAL).filter(([name]) => !BASE_NAMES2.has(name)));
POKEMON.push(...GALAR_SPECIES_FOR_CATALOG);
const BASE_IDS3 = new Set(POKEMON.map(p => p.id));
const BASE_NAMES3 = new Set(POKEMON.map(p => p.name));
const PALDEA_SPECIES_FOR_CATALOG = PALDEA_SPECIES.filter(p => !BASE_IDS3.has(p.id));
const PALDEA_LEARNSETS_FOR_CATALOG = Object.fromEntries(Object.entries(PALDEA_LEARNSETS).filter(([name]) => !BASE_NAMES3.has(name)));
const PALDEA_INITIAL_FOR_CATALOG = Object.fromEntries(Object.entries(PALDEA_INITIAL).filter(([name]) => !BASE_NAMES3.has(name)));
POKEMON.push(...PALDEA_SPECIES_FOR_CATALOG);
POKEMON.push(...FORMAS_SPECIES);
Object.assign(APRENDIZAJE, KANTO_LEARNSETS);
Object.assign(MOVIMIENTOS_INICIALES, KANTO_INITIAL);
Object.assign(APRENDIZAJE, KANTO_COMPLETION_LEARNSETS);
Object.assign(MOVIMIENTOS_INICIALES, KANTO_COMPLETION_INITIAL);
Object.assign(APRENDIZAJE, JOHTO_LEARNSETS);
Object.assign(MOVIMIENTOS_INICIALES, JOHTO_INITIAL);
Object.assign(APRENDIZAJE, HOENN_LEARNSETS);
Object.assign(MOVIMIENTOS_INICIALES, HOENN_INITIAL);
Object.assign(APRENDIZAJE, SINNOH_LEARNSETS);
Object.assign(MOVIMIENTOS_INICIALES, SINNOH_INITIAL);
Object.assign(APRENDIZAJE, TESELIA_LEARNSETS);
Object.assign(APRENDIZAJE, KALOS_LEARNSETS);
Object.assign(MOVIMIENTOS_INICIALES, TESELIA_INITIAL);
Object.assign(MOVIMIENTOS_INICIALES, KALOS_INITIAL);
Object.assign(APRENDIZAJE, ALOLA_LEARNSETS_FOR_CATALOG);
Object.assign(MOVIMIENTOS_INICIALES, ALOLA_INITIAL_FOR_CATALOG);
Object.assign(APRENDIZAJE, GALAR_LEARNSETS_FOR_CATALOG);
Object.assign(MOVIMIENTOS_INICIALES, GALAR_INITIAL_FOR_CATALOG);
Object.assign(APRENDIZAJE, PALDEA_LEARNSETS_FOR_CATALOG);
Object.assign(MOVIMIENTOS_INICIALES, PALDEA_INITIAL_FOR_CATALOG);
Object.assign(APRENDIZAJE, FORMAS_LEARNSETS);
Object.assign(MOVIMIENTOS_INICIALES, FORMAS_INITIAL);
// Señuelo (Follow Me) solo lo aprenden especies de generaciones anteriores en este catalogo.
APRENDIZAJE.Togetic?.push('senal');

