
import { KANTO_MOVES } from './kanto-moves.mjs';
import { KANTO_EXTRA_MOVES } from './kanto-extra-moves.mjs';
import { KANTO_THIRD_MOVES } from './kanto-third-moves.mjs';
import { KANTO_BASIC_MOVES } from './kanto-basic-moves.mjs';
import { JOHTO_MOVES } from './johto-moves.mjs';
import { HOENN_MOVES } from './hoenn-moves.mjs';
import { SINNOH_MOVES } from './sinnoh-moves.mjs';
import { TESELIA_MOVES } from './teselia-moves.mjs';
import { KALOS_MOVES } from './kalos-moves.mjs';
import { ALOLA_MOVES } from './alola-moves.mjs';
import { GALAR_MOVES } from './galar-moves.mjs';
import { PALDEA_MOVES } from './paldea-moves.mjs';

export const MOVIMIENTOS = {
    ...KANTO_MOVES,
    ...KANTO_EXTRA_MOVES,
    ...KANTO_THIRD_MOVES,
    ...KANTO_BASIC_MOVES,
    ...JOHTO_MOVES,
    ...HOENN_MOVES,
    ...SINNOH_MOVES,
    ...TESELIA_MOVES,
    ...KALOS_MOVES,
    ...ALOLA_MOVES,
    ...GALAR_MOVES,
    ...PALDEA_MOVES,
    cuchillada: { nombre: 'Cuchillada', tipo: 'Normal', categoria: 'fisico', poder: 70, precision: 100, prioridad: 0, pp: 20, criticoAlto: true },
    descarga: { nombre: 'Descarga', tipo: 'Eléctrico', categoria: 'especial', poder: 80, precision: 100, prioridad: 0, pp: 15 },
    electrocanon: { nombre: 'Electrocañón', tipo: 'Eléctrico', categoria: 'especial', poder: 120, precision: 50, prioridad: 0, pp: 5 },
    huesoPalo: { nombre: 'Hueso palo', tipo: 'Tierra', categoria: 'fisico', poder: 65, precision: 85, prioridad: 0, pp: 20, retroceso: 10 },
    bombaIman: { nombre: 'Bomba imán', tipo: 'Acero', categoria: 'fisico', poder: 60, precision: 100, prioridad: 0, pp: 20, siempreAcierta: true },
    taladradora: { nombre: 'Taladradora', tipo: 'Tierra', categoria: 'fisico', poder: 80, precision: 95, prioridad: 0, pp: 10, criticoAlto: true },
    psicocorte: { nombre: 'Psicocorte', tipo: 'Psíquico', categoria: 'fisico', poder: 70, precision: 100, prioridad: 0, pp: 20, criticoAlto: true },
    amortiguador: { nombre: 'Amortiguador', tipo: 'Normal', categoria: 'estado', poder: 0, precision: 0, prioridad: 0, pp: 5, efecto: 'curacion', healFraction: 0.5 },
    somnifero: { nombre: 'Somnífero', tipo: 'Planta', categoria: 'estado', poder: 0, precision: 75, prioridad: 0, pp: 15 },
    trampaRocas: { nombre: 'Trampa Rocas', tipo: 'Roca', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 20, hazard: 'rocks' },
    puas: { nombre: 'Púas', tipo: 'Tierra', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 20, hazard: 'spikes' },
    puasToxicas: { nombre: 'Púas Tóxicas', tipo: 'Veneno', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 20, hazard: 'toxic' },
    redViscosa: { nombre: 'Red Viscosa', tipo: 'Bicho', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 20, hazard: 'web' },
    giroRapido: { nombre: 'Giro Rápido', tipo: 'Normal', categoria: 'fisico', poder: 50, precision: 100, prioridad: 0, pp: 40, removeHazards: 'own', subeVelocidad: 100 },
    despejar: { nombre: 'Despejar', tipo: 'Volador', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 15, removeHazards: 'both' },
    giroToxico: { nombre: 'Giro Tóxico', tipo: 'Veneno', categoria: 'fisico', poder: 30, precision: 100, prioridad: 0, pp: 15, removeHazards: 'own' },
    idaVuelta: { nombre: 'Ida y Vuelta', tipo: 'Bicho', categoria: 'fisico', poder: 70, precision: 100, prioridad: 0, pp: 20, pivot: true },
    voltiocambio: { nombre: 'Voltiocambio', tipo: 'Eléctrico', categoria: 'especial', poder: 70, precision: 100, prioridad: 0, pp: 20, pivot: true },
    ultimaPalabra: { nombre: 'Última Palabra', tipo: 'Siniestro', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 20, pivot: true, parting: true },
    ventisca: { nombre: 'Ventisca', tipo: 'Hielo', categoria: 'especial', poder: 110, precision: 70, prioridad: 0, pp: 5 },
    danzaLluvia: { nombre: 'Danza lluvia', tipo: 'Agua', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 5, fieldEffect: ['weather', 'rain'] },
    diaSoleado: { nombre: 'Día soleado', tipo: 'Fuego', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 5, fieldEffect: ['weather', 'sun'] },
    tormentaArena: { nombre: 'Tormenta de arena', tipo: 'Roca', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 10, fieldEffect: ['weather', 'sand'] },
    paisajeNevado: { nombre: 'Paisaje nevado', tipo: 'Hielo', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 10, fieldEffect: ['weather', 'snow'] },
    campoElectrico: { nombre: 'Campo eléctrico', tipo: 'Eléctrico', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 10, fieldEffect: ['terrain', 'electric'] },
    campoHierba: { nombre: 'Campo de hierba', tipo: 'Planta', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 10, fieldEffect: ['terrain', 'grassy'] },
    campoNiebla: { nombre: 'Campo de niebla', tipo: 'Hada', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 10, fieldEffect: ['terrain', 'misty'] },
    campoPsiquico: { nombre: 'Campo psíquico', tipo: 'Psíquico', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 10, fieldEffect: ['terrain', 'psychic'] },
    patadaIgnea: { nombre: 'Patada ígnea', tipo: 'Fuego', categoria: 'fisico', poder: 85, precision: 90, prioridad: 0, pp: 10, criticoAlto: true },
    gigaDrenado: { nombre: 'Gigadrenado', tipo: 'Planta', categoria: 'especial', poder: 75, precision: 100, prioridad: 0, pp: 10, drainFraction: 0.5 },
    mazazo: { nombre: 'Mazazo', tipo: 'Planta', categoria: 'fisico', poder: 120, precision: 100, prioridad: 0, pp: 15, recoilFraction: 0.333333 },
    tierraViva: { nombre: 'Tierra viva', tipo: 'Tierra', categoria: 'especial', poder: 90, precision: 100, prioridad: 0, pp: 10, bajaDefensaEspecial: 10 },
    triturar: { nombre: 'Triturar', tipo: 'Siniestro', categoria: 'fisico', poder: 80, precision: 100, prioridad: 0, pp: 15, bajaDefensa: 20 },
    colmilloHielo: { nombre: 'Colmillo hielo', tipo: 'Hielo', categoria: 'fisico', poder: 65, precision: 95, prioridad: 0, pp: 15, retroceso: 10 },
    nitrocarga: { nombre: 'Nitrocarga', tipo: 'Fuego', categoria: 'fisico', poder: 50, precision: 100, prioridad: 0, pp: 20, subeVelocidad: 100 },
    rocaAfilada: { nombre: 'Roca afilada', tipo: 'Roca', categoria: 'fisico', poder: 100, precision: 80, prioridad: 0, pp: 5, criticoAlto: true },
    trueno: { nombre: 'Trueno', tipo: 'Eléctrico', categoria: 'especial', poder: 110, precision: 70, prioridad: 0, pp: 10 },
    chispazo: { nombre: 'Chispazo', tipo: 'Eléctrico', categoria: 'especial', poder: 80, precision: 100, prioridad: 0, pp: 15 },
    pazMental: { nombre: 'Paz mental', tipo: 'Psíquico', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 20, efecto: 'estadistica', objetivo: 'usuario', cambios: { spa: 1, spd: 1 } },
    psicocarga: { nombre: 'Psicocarga', tipo: 'Psíquico', categoria: 'especial', poder: 80, precision: 100, prioridad: 0, pp: 10, defensaFisica: true },
    tajoCruzado: { nombre: 'Tajo cruzado', tipo: 'Lucha', categoria: 'fisico', poder: 100, precision: 80, prioridad: 0, pp: 5, criticoAlto: true },
    punoDinamico: { nombre: 'Puño dinámico', tipo: 'Lucha', categoria: 'fisico', poder: 100, precision: 50, prioridad: 0, pp: 5, confusionChance: 100 },
    avalancha: { nombre: 'Avalancha', tipo: 'Roca', categoria: 'fisico', poder: 75, precision: 90, prioridad: 0, pp: 10, retroceso: 30 },
    escaldar: { nombre: 'Escaldar', tipo: 'Agua', categoria: 'especial', poder: 80, precision: 100, prioridad: 0, pp: 15 },
    acuaCola: { nombre: 'Acua cola', tipo: 'Agua', categoria: 'fisico', poder: 90, precision: 90, prioridad: 0, pp: 10 },
    cascada: { nombre: 'Cascada', tipo: 'Agua', categoria: 'fisico', poder: 80, precision: 100, prioridad: 0, pp: 15, retroceso: 20 },
    enviteIgneo: { nombre: 'Envite ígneo', tipo: 'Fuego', categoria: 'fisico', poder: 120, precision: 100, prioridad: 0, pp: 15, recoilFraction: 0.333333 },
    danzaDragon: { nombre: 'Danza dragón', tipo: 'Dragón', categoria: 'estado', poder: 0, precision: 100, prioridad: 0, pp: 20, efecto: 'estadistica', objetivo: 'usuario', cambios: { atk: 1, spe: 1 } },
    punoBala: { nombre: 'Puño bala', tipo: 'Acero', categoria: 'fisico', poder: 40, precision: 100, prioridad: 1, pp: 30 },
    tijeraX: { nombre: 'Tijera X', tipo: 'Bicho', categoria: 'fisico', poder: 80, precision: 100, prioridad: 0, pp: 15 },
    cabezaHierro: { nombre: 'Cabeza de hierro', tipo: 'Acero', categoria: 'fisico', poder: 80, precision: 100, prioridad: 0, pp: 15, retroceso: 30 },
    punoMeteoro: { nombre: 'Puño meteoro', tipo: 'Acero', categoria: 'fisico', poder: 90, precision: 90, prioridad: 0, pp: 10, subeAtaque: 20 },
    canonResplandor: { nombre: 'Cañón resplandor', tipo: 'Acero', categoria: 'especial', poder: 80, precision: 100, prioridad: 0, pp: 10 },
    pulsoDragon: { nombre: 'Pulso dragón', tipo: 'Dragón', categoria: 'especial', poder: 85, precision: 100, prioridad: 0, pp: 10 },
    garraSombra: { nombre: 'Garra umbría', tipo: 'Fantasma', categoria: 'fisico', poder: 70, precision: 100, prioridad: 0, pp: 15, criticoAlto: true },
    conchaFilo: { nombre: 'Concha filo', tipo: 'Agua', categoria: 'fisico', poder: 75, precision: 95, prioridad: 0, pp: 10, bajaDefensa: 50 },
    acuaJet: { nombre: 'Acua jet', tipo: 'Agua', categoria: 'fisico', poder: 40, precision: 100, prioridad: 1, pp: 20 },
    tajoUmbrio: { nombre: 'Tajo umbrío', tipo: 'Siniestro', categoria: 'fisico', poder: 70, precision: 100, prioridad: 0, pp: 15, criticoAlto: true },
    hojaAguda: { nombre: 'Hoja aguda', tipo: 'Planta', categoria: 'fisico', poder: 90, precision: 100, prioridad: 0, pp: 15, criticoAlto: true },
    puntadaSombria: { nombre: 'Puntada sombría', tipo: 'Fantasma', categoria: 'fisico', poder: 80, precision: 100, prioridad: 0, pp: 10, atrapa: true },
    balonIgneo: { nombre: 'Balón ígneo', tipo: 'Fuego', categoria: 'fisico', poder: 120, precision: 90, prioridad: 0, pp: 5 },
    trucoFloral: { nombre: 'Truco floral', tipo: 'Planta', categoria: 'fisico', poder: 70, precision: 100, prioridad: 0, pp: 10, criticoSeguro: true, siempreAcierta: true },
    desarme: { nombre: 'Desarme', tipo: 'Siniestro', categoria: 'fisico', poder: 65, precision: 100, prioridad: 0, pp: 20 },
    carantona: { nombre: 'Carantoña', tipo: 'Hada', categoria: 'fisico', poder: 90, precision: 90, prioridad: 0, pp: 10, targetStatChanges: { changes: { atk: -1 }, chance: 10 } },
    ondaCertera: { nombre: 'Onda certera', tipo: 'Lucha', categoria: 'especial', poder: 120, precision: 70, prioridad: 0, pp: 5 },
    punoTrueno: { nombre: 'Puño trueno', tipo: 'Eléctrico', categoria: 'fisico', poder: 75, precision: 100, prioridad: 0, pp: 15 },
    toxico: {
        nombre: 'Tóxico', tipo: 'Veneno', categoria: 'estado',
        poder: 0, precision: 90, prioridad: 0, pp: 10,
        bajaDefensaEspecial: 10
    },
    fuegoFatuo: {
        nombre: 'Fuego fatuo', tipo: 'Fuego', categoria: 'estado',
        poder: 0, precision: 85, prioridad: 0, pp: 15
    },
    hipnosis: {
        nombre: 'Hipnosis', tipo: 'Psíquico', categoria: 'estado',
        poder: 0, precision: 60, prioridad: 0, pp: 20
    },
    placaje: {
        nombre: 'Placaje', tipo: 'Normal', categoria: 'fisico',
        poder: 40, precision: 100, prioridad: 0, pp: 35
    },
    ataqueRapido: {
        nombre: 'Ataque rápido', tipo: 'Normal', categoria: 'fisico',
        poder: 40, precision: 100, prioridad: 1, pp: 30
    },
    golpeFuerte: {
        nombre: 'Golpe fuerte', tipo: 'Normal', categoria: 'fisico',
        poder: 55, precision: 100, prioridad: 0, pp: 20
    },
    recuperacion: {
        nombre: 'Recuperación', tipo: 'Normal', categoria: 'estado',
        poder: 0, precision: 0, prioridad: 0, pp: 10, efecto: 'curacion', healFraction: 0.5
    },
    impactrueno: {
        nombre: 'Impactrueno', tipo: 'Eléctrico', categoria: 'especial',
        poder: 40, precision: 100, prioridad: 0, pp: 30
    },
    rayo: {
        nombre: 'Rayo', tipo: 'Eléctrico', categoria: 'especial',
        poder: 90, precision: 100, prioridad: 0, pp: 15
    },
    ondaTrueno: {
        nombre: 'Onda trueno', tipo: 'Eléctrico', categoria: 'estado',
        poder: 0, precision: 90, prioridad: 0, pp: 20, efecto: 'paralisis'
    },
    colaHierro: {
        nombre: 'Cola férrea', tipo: 'Acero', categoria: 'fisico',
        poder: 100, precision: 75, prioridad: 0, pp: 15,
        bajaDefensa: 30
    },
    lanzallamas: {
        nombre: 'Lanzallamas', tipo: 'Fuego', categoria: 'especial',
        poder: 90, precision: 100, prioridad: 0, pp: 15
    },
    garraDragon: {
        nombre: 'Garra dragón', tipo: 'Dragón', categoria: 'fisico',
        poder: 80, precision: 100, prioridad: 0, pp: 15
    },
    vuelo: {
        nombre: 'Vuelo', tipo: 'Volador', categoria: 'fisico',
        poder: 90, precision: 95, prioridad: 0, pp: 15
    },
    tajoAereo: {
        nombre: 'Tajo aéreo', tipo: 'Volador', categoria: 'especial',
        poder: 75, precision: 95, prioridad: 0, pp: 15,
        retroceso: 30
    },
    hidrobomba: {
        nombre: 'Hidrobomba', tipo: 'Agua', categoria: 'especial',
        poder: 110, precision: 80, prioridad: 0, pp: 5
    },
    surf: {
        nombre: 'Surf', tipo: 'Agua', categoria: 'especial',
        poder: 90, precision: 100, prioridad: 0, pp: 15
    },
    rayoHielo: {
        nombre: 'Rayo hielo', tipo: 'Hielo', categoria: 'especial',
        poder: 90, precision: 100, prioridad: 0, pp: 10
    },
    mordisco: {
        nombre: 'Mordisco', tipo: 'Siniestro', categoria: 'fisico',
        poder: 60, precision: 100, prioridad: 0, pp: 25,
        retroceso: 30
    },
    latigoCepa: {
        nombre: 'Látigo cepa', tipo: 'Planta', categoria: 'fisico',
        poder: 45, precision: 100, prioridad: 0, pp: 25
    },
    rayoSolar: {
        nombre: 'Rayo solar', tipo: 'Planta', categoria: 'especial',
        poder: 120, precision: 100, prioridad: 0, pp: 10
    },
    bombaLodo: {
        nombre: 'Bomba lodo', tipo: 'Veneno', categoria: 'especial',
        poder: 90, precision: 100, prioridad: 0, pp: 10
    },
    bolaSombra: {
        nombre: 'Bola sombra', tipo: 'Fantasma', categoria: 'especial',
        poder: 80, precision: 100, prioridad: 0, pp: 15,
        bajaDefensaEspecial: 20
    },
    lenguetazo: {
        nombre: 'Lengüetazo', tipo: 'Fantasma', categoria: 'fisico',
        poder: 30, precision: 100, prioridad: 0, pp: 30,
        secondaryEffect: { status: 'paralisis', chance: 30 }
    },
    rayoConfuso: {
        nombre: 'Rayo confuso', tipo: 'Fantasma', categoria: 'estado',
        poder: 0, precision: 100, prioridad: 0, pp: 10, efecto: 'confusion'
    },
    punoFuego: {
        nombre: 'Puño fuego', tipo: 'Fuego', categoria: 'fisico',
        poder: 75, precision: 100, prioridad: 0, pp: 15
    },
    punoHielo: {
        nombre: 'Puño hielo', tipo: 'Hielo', categoria: 'fisico',
        poder: 75, precision: 100, prioridad: 0, pp: 15
    },
    esferaAural: {
        nombre: 'Esfera aural', tipo: 'Lucha', categoria: 'especial',
        poder: 80, precision: 100, prioridad: 0, pp: 20
    },
    abocajarro: {
        nombre: 'A bocajarro', tipo: 'Lucha', categoria: 'fisico',
        poder: 120, precision: 100, prioridad: 0, pp: 5,
        cambiosPropios: { def: -1, spd: -1 }
    },
    cabezazoZen: {
        nombre: 'Cabezazo zen', tipo: 'Psíquico', categoria: 'fisico',
        poder: 80, precision: 90, prioridad: 0, pp: 15,
        retroceso: 20
    },
    terremoto: {
        nombre: 'Terremoto', tipo: 'Tierra', categoria: 'fisico',
        poder: 100, precision: 100, prioridad: 0, pp: 10
    },
    excavar: {
        nombre: 'Excavar', tipo: 'Tierra', categoria: 'fisico',
        poder: 80, precision: 100, prioridad: 0, pp: 10
    },
    mordiscoFuego: {
        nombre: 'Colmillo ígneo', tipo: 'Fuego', categoria: 'fisico',
        poder: 65, precision: 95, prioridad: 0, pp: 15
    },
    ataqueArena: {
        nombre: 'Ataque arena', tipo: 'Tierra', categoria: 'estado',
        poder: 0, precision: 100, prioridad: 0, pp: 15,
        efecto: 'estadistica', objetivo: 'rival', cambios: { accuracy: -1 }
    },
    golpeCuerpo: {
        nombre: 'Golpe cuerpo', tipo: 'Normal', categoria: 'fisico',
        poder: 85, precision: 100, prioridad: 0, pp: 15,
        secondaryEffect: { status: 'paralisis', chance: 30 }
    },
    descanso: {
        nombre: 'Descanso', tipo: 'Psíquico', categoria: 'estado',
        poder: 0, precision: 0, prioridad: 0, pp: 5, efecto: 'curacion'
    },
    psicorrayo: {
        nombre: 'Psicorrayo', tipo: 'Psíquico', categoria: 'especial',
        poder: 65, precision: 100, prioridad: 0, pp: 20
    },
    psiquico: {
        nombre: 'Psíquico', tipo: 'Psíquico', categoria: 'especial',
        poder: 90, precision: 100, prioridad: 0, pp: 10,
        bajaDefensaEspecial: 10
    },
    brilloMagico: {
        nombre: 'Brillo mágico', tipo: 'Hada', categoria: 'especial',
        poder: 80, precision: 100, prioridad: 0, pp: 10,
        hitsAllFoes: true
    },
    hidropulso: {
        nombre: 'Hidropulso', tipo: 'Agua', categoria: 'especial',
        poder: 60, precision: 100, prioridad: 0, pp: 20
    },
    shurikenAgua: {
        nombre: 'Shuriken de agua', tipo: 'Agua', categoria: 'especial',
        poder: 15, precision: 100, prioridad: 1, pp: 20,
        golpesRango: [2, 5]
    },
    pulsoUmbrio: {
        nombre: 'Pulso umbrío', tipo: 'Siniestro', categoria: 'especial',
        poder: 80, precision: 100, prioridad: 0, pp: 15,
        retroceso: 20
    },
    velocidadExtrema: {
        nombre: 'Velocidad extrema', tipo: 'Normal', categoria: 'fisico',
        poder: 80, precision: 100, prioridad: 2, pp: 5
    },
    llamarada: {
        nombre: 'Llamarada', tipo: 'Fuego', categoria: 'especial',
        poder: 110, precision: 85, prioridad: 0, pp: 5
    },
    colmilloRayo: {
        nombre: 'Colmillo rayo', tipo: 'Eléctrico', categoria: 'fisico',
        poder: 65, precision: 95, prioridad: 0, pp: 15
    },
    

    danzaEspada: {
        nombre: 'Danza espada', tipo: 'Normal', categoria: 'estado',
        poder: 0, precision: 100, prioridad: 0, pp: 20,
        efecto: 'estadistica', objetivo: 'usuario',
        cambios: { atk: 2 }
    },
    agilidad: {
        nombre: 'Agilidad', tipo: 'Psíquico', categoria: 'estado',
        poder: 0, precision: 100, prioridad: 0, pp: 30,
        efecto: 'estadistica', objetivo: 'usuario',
        cambios: { spe: 2 }
    },
    grunido: {
        nombre: 'Gruñido', tipo: 'Normal', categoria: 'estado',
        poder: 0, precision: 100, prioridad: 0, pp: 40,
        efecto: 'estadistica', objetivo: 'rival',
        cambios: { atk: -1 }
    },
    malicioso: {
        nombre: 'Malicioso', tipo: 'Normal', categoria: 'estado',
        poder: 0, precision: 100, prioridad: 0, pp: 30,
        efecto: 'estadistica', objetivo: 'rival',
        cambios: { def: -1 }
    },

};
