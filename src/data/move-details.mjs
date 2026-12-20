import { STATUS_MOVES } from './status.mjs';

const stats = { atk: 'Ataque', def: 'Defensa', spa: 'At. especial', spd: 'Def. especial', spe: 'Velocidad', accuracy: 'Precisión', evasion: 'Evasión' };
const statuses = { quemadura: ['quemar', 'quema'], paralisis: ['paralizar', 'paraliza'], veneno: ['envenenar', 'envenena'], toxico: ['envenenar gravemente', 'envenena gravemente'], sueno: ['dormir', 'duerme'], congelacion: ['congelar', 'congela'] };
const fields = { rain: 'lluvia', sun: 'sol intenso', sand: 'tormenta de arena', snow: 'nieve', electric: 'campo eléctrico', grassy: 'campo de hierba', misty: 'campo de niebla', psychic: 'campo psíquico' };
const hazards = { rocks: 'Trampa Rocas', spikes: 'Púas', toxic: 'Púas Tóxicas', web: 'Red Viscosa' };
const spread = new Set(['terremoto', 'surf', 'avalancha', 'ventisca', 'chispazo', 'aireAfilado', 'ondaIgnea', 'ondaToxica', 'meteoros', 'vientoHielo', 'disparoDemora', 'burbuja']);

export function moveDetails(move, key) {
    if (!move) return null;
    const effects = [];
    const status = STATUS_MOVES[key];
    if (status) effects.push(status.chance === 100
        ? statuses[status.status][1].charAt(0).toUpperCase() + statuses[status.status][1].slice(1) + ' al objetivo.'
        : 'Tiene un ' + status.chance + '% de probabilidad de ' + statuses[status.status][0] + ' al objetivo.');
    if (move.healFraction) effects.push('Recupera el ' + Math.round(move.healFraction * 100) + '% de sus PS máximos.');
    if (key === 'transformacion') effects.push('Copia la forma, estadísticas, habilidad y movimientos del rival.');
    if (key === 'salpicadura') effects.push('No produce ningún efecto.');
    if (key === 'azote') effects.push('Su potencia aumenta cuando el usuario pierde PS.');
    if (key === 'descanso') effects.push('Recupera todos sus PS y se duerme.');
    if (move.cambios) {
        for (const [stat, amount] of Object.entries(move.cambios)) {
            effects.push((stats[stat] ?? stat) + (move.objetivo === 'usuario' ? ' del usuario' : ' del rival') + (amount > 0 ? ' sube ' : ' baja ') + Math.abs(amount) + (Math.abs(amount) === 1 ? ' nivel.' : ' niveles.'));
        }
    }
    if (move.cambiosPropios) {
        for (const [stat, amount] of Object.entries(move.cambiosPropios)) {
            effects.push('Su ' + (stats[stat] ?? stat) + (amount > 0 ? ' sube ' : ' baja ') + Math.abs(amount) + ' nivel(es).');
        }
    }
    if (move.hazard) effects.push('Coloca ' + hazards[move.hazard] + ' en el campo rival.');
    if (move.fieldEffect) effects.push('Activa ' + (fields[move.fieldEffect[1]] ?? move.fieldEffect[1]) + '.');
    if (move.removeHazards) effects.push('Elimina trampas del campo.');
    if (move.pivot) effects.push('Permite cambiar al usuario por un compañero.');
    if (key === 'desarme') effects.push('Retira el objeto del rival y hace más daño si puede retirarlo.');
    if (key === 'vendaval' || key === 'trueno') effects.push('Con lluvia acierta siempre y con sol intenso pierde precisión.');
    if (move.criticoAlto) effects.push('Tiene mayor probabilidad de golpe crítico.');
    if (move.criticoSeguro) effects.push('Da siempre un golpe crítico.');
    if (move.defensaFisica) effects.push('Calcula el daño usando la Defensa física rival.');
    if (move.drainFraction) effects.push('Recupera el ' + Math.round(move.drainFraction * 100) + '% del daño causado.');
    if (move.recoilFraction) effects.push('El usuario recibe daño de retroceso.');
    if (move.atrapa) effects.push('Impide que el objetivo se retire durante varios turnos.');
    if (move.efecto === 'confusion' || move.confusionChance) effects.push('Puede confundir' + (move.confusionChance && move.confusionChance < 100 ? ' (' + move.confusionChance + '%)' : '') + '.');
    for (const [prop, label] of [['bajaDefensa', 'bajar la Defensa'], ['bajaDefensaEspecial', 'bajar la Defensa Especial'], ['bajaVelocidad', 'bajar la Velocidad'], ['subeDefensa', 'subir su Defensa'], ['subeVelocidad', 'subir su Velocidad'], ['subeAtaque', 'subir su Ataque']]) {
        if (move[prop]) effects.push('Tiene un ' + move[prop] + '% de probabilidad de ' + label + '.');
    }
    if (move.retroceso) effects.push('Tiene un ' + move.retroceso + '% de hacer retroceder al rival.');
    if (move.subirTodo) effects.push('Puede subir todas sus estadísticas (' + move.subirTodo + '%).');
    if (!effects.length) effects.push(move.poder ? 'Inflige daño al objetivo.' : 'Movimiento de estado.');
    const target = move.objetivo === 'usuario' || move.healFraction || key === 'descanso' ? 'Usuario'
        : move.hazard || move.fieldEffect ? 'Campo'
        : spread.has(key) ? 'Área en dobles' : 'Objetivo';
    return { name: move.nombre, type: move.tipo, category: move.categoria === 'fisico' ? 'Físico' : move.categoria === 'especial' ? 'Especial' : 'Estado',
        power: key === 'azote' ? 'Variable' : move.poder || '—', accuracy: move.siempreAcierta || move.precision === 0 ? '—' : move.precision + '%',
        pp: move.pp, priority: move.prioridad > 0 ? '+' + move.prioridad : String(move.prioridad ?? 0), target,
        description: effects.join(' ') };
}
