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
    if (move.golpes > 1) effects.push('Golpea ' + move.golpes + ' veces.');
    if (move.robaObjeto) effects.push('Roba el objeto del rival.');
    if (move.dejaEnPie) effects.push('No puede debilitar al objetivo: lo deja con 1 PS.');
    if (move.proteccion) effects.push('Se protege de los ataques del rival durante este turno.');
    if (move.aguante) effects.push('Sobrevive con al menos 1 PS a los golpes de este turno.');
    if (move.fijarBlanco) effects.push('El siguiente movimiento del usuario acertará siempre.');
    if (move.atrapaEstado) effects.push('Impide que el objetivo se retire del combate.');
    if (move.curaEstado) effects.push('Cura el problema de estado del usuario.');
    if (move.divideDolor) effects.push('Iguala los PS del usuario y del rival al promedio de ambos.');
    if (move.efecto === 'tambor') effects.push('Sacrifica la mitad de sus PS máximos para maximizar su Ataque.');
    if (move.efecto === 'maldicion') effects.push('Los Pokémon de tipo Fantasma sacrifican PS para maldecir al rival; el resto sube Ataque y Defensa y baja Velocidad.');
    if (move.cantoMortal) effects.push('Ambos Pokémon en combate caen tras 3 turnos.');
    if (move.efecto === 'pesadilla') effects.push('El rival dormido pierde un cuarto de sus PS máximos cada turno.');
    if (move.copiarEstadisticas) effects.push('Copia los cambios de estadísticas del rival.');
    if (move.soloDormido) effects.push('Solo funciona mientras el usuario duerme.');
    if (move.bajaPrecision) effects.push('Tiene un ' + move.bajaPrecision + '% de probabilidad de bajar la Precisión.');
    if (move.provoca) effects.push('El rival no podrá usar movimientos de estado durante 3 turnos.');
    if (move.atormenta) effects.push('El rival no podrá repetir el mismo movimiento.');
    if (move.truco) effects.push('Intercambia el objeto con el rival.');
    if (move.intercambio) effects.push('Intercambia su habilidad con la del rival.');
    if (move.copiarHabilidad) effects.push('Copia la habilidad del rival.');
    if (move.sellar) effects.push('El rival no podrá usar los movimientos que conoce el usuario.');
    if (move.deseo) effects.push('Al cabo de un turno, recupera la mitad de sus PS máximos.');
    if (move.carga) effects.push('Sube su Defensa y potencia el doble su siguiente ataque Eléctrico.');
    if (move.reciclaje) effects.push('Recupera la baya que ya consumió, si tiene una.');
    if (move.arraigo) effects.push('Echa raíces: no puede retirarse y recupera PS cada turno.');
    if (move.reservaStock) effects.push('Acumula reservas (máx. 3) y sube Defensa y Defensa Especial.');
    if (move.escupirStock) effects.push('Lanza las reservas acumuladas con potencia según la cantidad guardada.');
    if (move.tragarStock) effects.push('Traga las reservas acumuladas para recuperar PS.');
    if (move.constancia) effects.push('Deja los PS del rival igual a los PS actuales del usuario.');
    if (move.frioPolar) effects.push('Debilita al rival de un golpe si el usuario tiene igual o mayor nivel.');
    if (move.legado) effects.push('El usuario se debilita y baja mucho el Ataque y el At. especial del rival.');
    if (move.bostezo) effects.push('El rival se dormirá al cabo de un turno.');
    if (move.camuflaje) effects.push('Cambia su tipo por el del rival.');
    if (move.golpesRango) effects.push('Golpea entre ' + move.golpesRango[0] + ' y ' + move.golpesRango[1] + ' veces.');
    if (key === 'fachada') effects.push('Duplica su potencia si el usuario tiene un problema de estado.');
    if (key === 'estallido' || key === 'salpicar') effects.push('Cuanta más salud tenga el usuario, más daño hace.');
    if (key === 'desquite') effects.push('Duplica su potencia si el usuario recibió daño este turno.');
    if (key === 'meteorobola') effects.push('Duplica su potencia si hay clima alterado.');
    if (move.embargo) effects.push('El rival no podrá usar su objeto durante 5 turnos.');
    if (move.anticura) effects.push('El rival no podrá recuperar PS durante 5 turnos.');
    if (move.psicocambio) effects.push('Transfiere el problema de estado del usuario al rival.');
    if (move.bilis) effects.push('Suprime la habilidad del rival hasta que cambie.');
    if (move.abatidoras) effects.push('Cambia la habilidad del rival por Insomnio.');
    if (move.conjuro) effects.push('El usuario no recibirá golpes críticos durante 5 turnos.');
    if (move.levitan) effects.push('El usuario levita: es inmune a los movimientos de Tierra durante 5 turnos.');
    if (move.anilloAqua) effects.push('Recupera 1/16 de sus PS máximos al final de cada turno.');
    if (move.cambiafuerza) effects.push('Intercambia Ataque y At. especial de ambos Pokémon.');
    if (move.cambiadefensa) effects.push('Intercambia Defensa y Def. especial de ambos Pokémon.');
    if (move.cambiaalmas) effects.push('Intercambia todos los cambios de estadísticas con el rival.');
    if (move.trucoFuerza) effects.push('Intercambia su Ataque/Defensa físicos y especiales.');
    if (move.deseoMortal) effects.push('El usuario se debilita para curar al Pokémon que lo sustituya.');
    if (move.ultimaBaza) effects.push('Solo funciona tras haber usado todos los demás movimientos.');
    if (move.copion) effects.push('Usa el último movimiento usado por el rival.');
    if (move.comeBaya) effects.push('Si el rival lleva una baya, el usuario se la come y aprovecha su efecto.');
    if (key === 'espabila') effects.push('Duplica su potencia si el rival está dormido.');
    if (key === 'salmuera') effects.push('Duplica su potencia si al rival le queda la mitad de PS o menos.');
    if (key === 'vendetta' || key === 'buenaBaza' || key === 'alud') effects.push('Duplica su potencia si hubo daño este turno.');
    if (key === 'estrujon' || key === 'agarron') effects.push('Cuantos más PS tenga el rival, más daño hace.');
    if (key === 'castigo') effects.push('Suma potencia por cada nivel positivo del rival.');
    if (key === 'giroBola') effects.push('Cuanto más rápido sea el rival que el usuario, más daño hace.');
    if (key === 'hierbaLazo') effects.push('Cuanto más pesado sea el rival, más daño hace.');
    if (key === 'asOculto') effects.push('Su potencia sube cuanto más PP le quede.');
    if (key === 'donNatural') effects.push('Usa el objeto del usuario: con objeto golpea más fuerte.');
    if (key === 'represionMetal') effects.push('Devuelve el doble del daño recibido este turno (aprox.).');
    if (move.empapar) effects.push('El rival se convierte en tipo Agua.');
    if (move.ondaSimple) effects.push('La habilidad del rival se vuelve Simple.');
    if (move.danzaAmiga) effects.push('El rival copia la habilidad del usuario.');
    if (move.clonatipo) effects.push('El usuario adopta el tipo del rival.');
    if (move.sacrificio) effects.push('El usuario se debilita y daña al rival con tantos PS como le quedaban.');
    if (move.ofrenda) effects.push('Entrega su objeto al rival si este no lleva ninguno.');
    if (move.pulsoCura) effects.push('El objetivo recupera la mitad de sus PS máximos.');
    if (move.isoguardia) effects.push('Iguala la Defensa y la Def. especial de ambos al promedio.');
    if (move.isofuerza) effects.push('Iguala el Ataque y el At. especial de ambos al promedio.');
    if (move.antiaereo) effects.push('El rival pierde su inmunidad a Tierra (cae al suelo).');
    if (key === 'nieblaClara') effects.push('Elimina los cambios de estadísticas del rival.');
    if (key === 'calcinacion') effects.push('Quema el objeto del rival y lo elimina.');
    if (key === 'sincronorruido') effects.push('Solo funciona si ambos comparten un tipo.');
    if (key === 'cargaToxica') effects.push('Duplica su potencia si el rival está envenenado.');
    if (key === 'infortunio') effects.push('Duplica su potencia si el rival tiene un problema de estado.');
    if (key === 'bolaVoltio') effects.push('Cuanto más rápido sea el usuario que el rival, más daño hace.');
    if (key === 'cuerpoPesado' || key === 'golpeCalor') effects.push('Cuanto más pese el usuario que el rival, más daño hace.');
    if (key === 'poderReserva') effects.push('Suma potencia por cada nivel positivo del usuario.');
    if (key === 'juegoSucio') effects.push('Usa el Ataque del rival para calcular el daño.');
    if (key === 'ecoVoz') effects.push('Su potencia crece si se usa en turnos consecutivos.');
    if (key === 'acrobata') effects.push('Duplica su potencia si el usuario no lleva objeto.');
    if (move.secondaryEffect) {
        const s = move.secondaryEffect;
        effects.push(`Tiene un ${s.chance}% de probabilidad de ${statuses[s.status]?.[0] ?? s.status} al objetivo.`);
    }
    for (const [prop, label] of [['targetStatChanges', 'al objetivo'], ['selfStatChanges', 'al usuario']]) {
        if (!move[prop]) continue;
        for (const [stat, amount] of Object.entries(move[prop].changes ?? {})) {
            effects.push(`Tiene un ${move[prop].chance ?? 100}% de probabilidad de ${amount > 0 ? 'subir' : 'bajar'} ${stats[stat] ?? stat} ${label} ${Math.abs(amount)} nivel(es).`);
        }
    }
    if (move.tipoSecundario) effects.push(`También cuenta como tipo ${move.tipoSecundario} para STAB y eficacia.`);
    if (move.requiereBaya) effects.push('Solo funciona si el usuario ha consumido una baya.');
    if (move.ignoraProteccion) effects.push('Ignora Protección y movimientos similares.');
    if (move.ignoraInmunidadTierra) effects.push('Golpea también a Pokémon de tipo Volador o con Levitación.');
    if (move.subeAlDebilitar) effects.push('Sube las estadísticas del usuario si debilita al objetivo.');
    if (move.anadeTipo) effects.push(`Añade el tipo ${move.anadeTipo} al objetivo.`);
    if (move.invertirEstadisticas) effects.push('Invierte los cambios de estadísticas del objetivo.');
    if (move.fertilizante) effects.push('Sube Ataque y At. especial de los Pokémon de tipo Planta en el campo.');
    if (move.defensaFloral) effects.push('Sube la Defensa de los Pokémon de tipo Planta en el campo.');
    if (move.auraMagnetica) effects.push('Sube Defensa y Def. especial de los Pokémon eléctricos o con Más/Menos.');
    if (move.cerrojoFeerico) effects.push('Impide escapar durante un turno.');
    if (move.trampaVenenosa) effects.push('Baja Ataque, At. especial y Velocidad de rivales envenenados.');
    if (move.polvoExplosivo) effects.push('Si el rival usa un movimiento de Fuego, estalla y pierde PS.');
    if (move.electrificar) effects.push('El siguiente movimiento del rival se vuelve de tipo Eléctrico.');
    if (move.damageTrap) effects.push('El objetivo pierde PS cada turno mientras dure el ataque.');
    if (move.cargaTurnos) effects.push('Requiere dos turnos: el primero carga y el segundo ejecuta el efecto.');
    if (key === 'liofilizacion') effects.push('Es supereficaz contra el tipo Agua.');
    if (!effects.length) effects.push(move.poder ? 'Inflige daño al objetivo.' : 'Movimiento de estado.');
    const target = move.objetivo === 'usuario' || move.healFraction || key === 'descanso' ? 'Usuario'
        : move.hazard || move.fieldEffect ? 'Campo'
        : move.hitsAllFoes || move.hitsAllAdjacent || spread.has(key) ? 'Área en dobles' : 'Objetivo';
    return { name: move.nombre, type: move.tipo, category: move.categoria === 'fisico' ? 'Físico' : move.categoria === 'especial' ? 'Especial' : 'Estado',
        power: ['azote', 'inversion', 'escupir', 'estallido', 'salpicar', 'giroBola', 'castigo', 'estrujon', 'agarron', 'hierbaLazo', 'cuerpoPesado', 'golpeCalor', 'poderReserva', 'bolaVoltio'].includes(key) ? 'Variable' : move.poder || '-', accuracy: move.siempreAcierta || move.precision === 0 ? '-' : move.precision + '%',
        pp: move.pp, priority: move.prioridad > 0 ? '+' + move.prioridad : String(move.prioridad ?? 0), target,
        description: effects.join(' ') };
}
