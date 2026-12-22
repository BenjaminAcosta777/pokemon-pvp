export const STATUS = {
    quemadura: { label: 'QUEMADO', color: '#ffad70', frame: 0xff873b },
    paralisis: { label: 'PARALIZADO', color: '#ffe26a', frame: 0xf6d341 },
    veneno: { label: 'ENVENENADO', color: '#d9a0ff', frame: 0xb55bea },
    toxico: { label: 'TÓXICO', color: '#c47aff', frame: 0x953bd3 },
    sueno: { label: 'DORMIDO', color: '#c4cbd4', frame: 0x929dab },
    congelacion: { label: 'CONGELADO', color: '#8be8ff', frame: 0x6bd9ff }
};
export const CONFUSION_STYLE = { label: 'CONFUSO', color: '#f4acd9', frame: 0xe889c9 };
export function visibleStatus(pokemon) {
    return STATUS[pokemon?.status] ?? (pokemon?.confusionTurns > 0 ? CONFUSION_STYLE : null);
}

// Probabilidades en porcentaje. Los movimientos sin poder aplican el estado al acertar.
export const STATUS_MOVES = {
    picotazoVeneno: { status: 'veneno', chance: 30 },
    ascuas: { status: 'quemadura', chance: 10 },
    polvoVeneno: { status: 'veneno', chance: 100 },
    ondaToxica: { status: 'veneno', chance: 10 },
    lodo: { status: 'veneno', chance: 30 },
    puyaNociva: { status: 'veneno', chance: 30 },
    venenoX: { status: 'veneno', chance: 10 },
    ondaIgnea: { status: 'quemadura', chance: 10 },
    descarga: { status: 'paralisis', chance: 30 },
    electrocanon: { status: 'paralisis', chance: 100 },
    somnifero: { status: 'sueno', chance: 100 },
    giroToxico: { status: 'veneno', chance: 100 },
    ventisca: { status: 'congelacion', chance: 10 },
    patadaIgnea: { status: 'quemadura', chance: 10 },
    colmilloHielo: { status: 'congelacion', chance: 10 },
    trueno: { status: 'paralisis', chance: 30 },
    chispazo: { status: 'paralisis', chance: 30 },
    escaldar: { status: 'quemadura', chance: 30 },
    enviteIgneo: { status: 'quemadura', chance: 10 },
    ondaTrueno: { status: 'paralisis', chance: 100 },
    toxico: { status: 'toxico', chance: 100 },
    fuegoFatuo: { status: 'quemadura', chance: 100 },
    hipnosis: { status: 'sueno', chance: 100 },
    lanzallamas: { status: 'quemadura', chance: 10 },
    llamarada: { status: 'quemadura', chance: 10 },
    mordiscoFuego: { status: 'quemadura', chance: 10 },
    colmilloRayo: { status: 'paralisis', chance: 10 },
    bombaLodo: { status: 'veneno', chance: 30 },
    rayoHielo: { status: 'congelacion', chance: 10 },
    rayo: { status: 'paralisis', chance: 10 },
    balonIgneo: { status: 'quemadura', chance: 10 },
    punoTrueno: { status: 'paralisis', chance: 10 },
    ruedaFuego: { status: 'quemadura', chance: 10 },
    nievePolvo: { status: 'congelacion', chance: 10 },
    chispa: { status: 'paralisis', chance: 30 },
    fuegoSagrado: { status: 'quemadura', chance: 50 },
    dragoaliento: { status: 'paralisis', chance: 30 },
    colmilloVeneno: { status: 'toxico', chance: 50 },
    colaVeneno: { status: 'veneno', chance: 10 },
    placajeElectrico: { status: 'paralisis', chance: 10 },
    bote: { status: 'paralisis', chance: 30 },
    silbato: { status: 'sueno', chance: 100 },
    palmeo: { status: 'paralisis', chance: 30 },
    lanzamugre: { status: 'veneno', chance: 30 },
    humareda: { status: 'quemadura', chance: 30 },
    brechaNegra: { status: 'sueno', chance: 100 },
    infierno: { status: 'quemadura', chance: 100 },
    bombaIgnea: { status: 'quemadura', chance: 30 },
    llamaAzul: { status: 'quemadura', chance: 20 },
    llamaGelida: { status: 'quemadura', chance: 30 },
    ataqueFulgor: { status: 'paralisis', chance: 20 },
    rayoGelido: { status: 'paralisis', chance: 30 },
    cantoArcaico: { status: 'sueno', chance: 10 }
};

export function canApplyStatus(pokemon, status) {
    if (!STATUS[status] || pokemon.status || pokemon.hp <= 0) return false;
    const types = pokemon.type.split(' / ');
    if (status === 'quemadura' && types.includes('Fuego')) return false;
    if (status === 'paralisis' && types.includes('Eléctrico')) return false;
    if (['veneno', 'toxico'].includes(status) && (types.includes('Veneno') || types.includes('Acero'))) return false;
    if (status === 'congelacion' && types.includes('Hielo')) return false;
    return true;
}

export function applyStatus(pokemon, status, random = Math.random) {
    if (!canApplyStatus(pokemon, status)) return false;
    pokemon.status = status;
    pokemon.statusTurns = status === 'sueno' ? 1 + Math.floor(random() * 3) : 0;
    return true;
}

export function beforeAction(pokemon, random = Math.random) {
    if (pokemon.status === 'sueno') {
        if (pokemon.statusTurns > 0) {
            pokemon.statusTurns--;
            return { canAct: false, message: `${pokemon.name} está dormido.` };
        }
        pokemon.status = null;
        return { canAct: true, message: `${pokemon.name} despertó.` };
    }
    if (pokemon.status === 'congelacion') {
        if (random() < 0.2) {
            pokemon.status = null;
            return { canAct: true, message: `${pokemon.name} se descongeló.` };
        }
        return { canAct: false, message: `${pokemon.name} está congelado.` };
    }
    if (pokemon.status === 'paralisis' && random() < 0.25) {
        return { canAct: false, message: `${pokemon.name} está paralizado y no puede moverse.` };
    }
    return { canAct: true, message: '' };
}

export function residualDamage(pokemon) {
    if (pokemon.hp <= 0 || pokemon.ability === 'Muro Mágico') return 0;
    let divisor;
    if (pokemon.status === 'quemadura') divisor = 16;
    else if (pokemon.status === 'veneno') divisor = 8;
    else if (pokemon.status === 'toxico') {
        pokemon.statusTurns = Math.min(15, (pokemon.statusTurns ?? 0) + 1);
        return Math.max(1, Math.floor(pokemon.maxHP * pokemon.statusTurns / 16));
    } else return 0;
    return Math.max(1, Math.floor(pokemon.maxHP / divisor));
}

export function confuse(pokemon, random = Math.random) {
    if (pokemon.hp <= 0 || pokemon.confusionTurns > 0 || pokemon.ability === 'Ritmo Propio') return false;
    pokemon.confusionTurns = 2 + Math.floor(random() * 4);
    return true;
}

export function checkConfusion(pokemon, random = Math.random) {
    if (!(pokemon.confusionTurns > 0)) return { hurt: false, message: '' };
    pokemon.confusionTurns--;
    if (pokemon.confusionTurns === 0) return { hurt: false, message: pokemon.name + ' se calmó.' };
    return { hurt: random() < 1 / 3, message: pokemon.name + ' está confuso.' };
}
