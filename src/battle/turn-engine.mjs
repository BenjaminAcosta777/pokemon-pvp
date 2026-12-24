import { getTypeEffectiveness } from '../data/types.js';
import { STATUS, STATUS_MOVES, beforeAction, residualDamage, confuse, checkConfusion } from '../data/status.mjs';
import { ITEMS, applyIncomingDamage, itemEndTurn, consumeBerry, removeHeldItem } from '../data/items.mjs';
import { endTurnAbility, absorbMove, applyBattleStatus, afterContact, changeStage } from '../data/abilities.mjs';
import { HAZARDS, addHazard, clearHazards, otherSide } from './hazards.mjs';
import { setField, fieldBlocksStatus, fieldBlocksPriority, fieldEndTurn, tickField } from './field.mjs';
import { spendPP } from './pp.mjs';
import { transformPokemon } from './transform.mjs';
import { moveSound } from '../audio.mjs';
import { MOVIMIENTOS } from '../data/moves.js';

const STAT_NAMES = {
    atk: 'Ataque',
    def: 'Defensa',
    spa: 'Ataque Especial',
    spd: 'Defensa Especial',
    spe: 'Velocidad',
    accuracy: 'Precisión',
    evasion: 'Evasión'
};

const setMessage = (ctx, text) => ctx.battleMessage.setText(text);
const appendMessage = (ctx, text) => setMessage(ctx, ctx.battleMessage.text ? ctx.battleMessage.text + '\n' + text : text);
const changeStat = (ctx, pokemon, stat, amount, source = pokemon) =>
    ctx.changeStatStage ? ctx.changeStatStage(pokemon, stat, amount, source)
        : changeStage(pokemon, stat, amount, source);

// Aplica un movimiento ya validado (PP, estado del atacante y efectos previos resueltos).
export function resolveMoveEffect(ctx, move, attacker, defender) {
    if (move.efecto === 'estadistica') {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡El ataque de ' + attacker.name + ' falló!');
            return;
        }

        const target = move.objetivo === 'usuario' ? attacker : defender;
        const messages = [];

        for (const [stat, amount] of Object.entries(move.cambios ?? {})) {
            const applied = changeStat(ctx, target, stat, amount, attacker);
            const statName = STAT_NAMES[stat] || stat;

            if (applied > 0) messages.push('¡' + statName + ' de ' + target.name + ' subió!');
            else if (applied < 0) messages.push('¡' + statName + ' de ' + target.name + ' bajó!');
            else if (amount > 0) messages.push('¡' + statName + ' de ' + target.name + ' no puede subir más!');
            else messages.push('¡' + statName + ' de ' + target.name + ' no puede bajar más!');
        }

        setMessage(ctx, attacker.name + ' usó ' + move.nombre + '!\n' + messages.join('\n'));
        return;
    }

    if (!move.poder || move.poder <= 0) {
        setMessage(ctx, '¡' + attacker.name + ' usó ' + move.nombre + '!');
        return;
    }

    if (!ctx.moveHits(move, attacker, defender)) {
        setMessage(ctx, '¡El ataque de ' + attacker.name + ' falló!');
        return;
    }

    const result = ctx.calculateDamage(attacker, defender, move);

    if (result.effectiveness === 0) {
        setMessage(ctx, ctx.announceMove === false
            ? '¡No afecta a ' + defender.name + '!'
            : attacker.name + ' usó ' + move.nombre + ', ¡pero no afecta a ' + defender.name + '!');
        return;
    }

    const hits = move.golpesRango
        ? move.golpesRango[0] + Math.floor((ctx.random ?? Math.random)() * (move.golpesRango[1] - move.golpesRango[0] + 1))
        : Math.max(1, move.golpes ?? 1);
    const incoming = applyIncomingDamage(defender, result.damage * hits, move);
    ctx.showDamageAbility?.(defender, incoming, move);
    defender.itemTriggerMessage = incoming.message;
    defender.hp = Math.max(0, defender.hp - incoming.damage);
    if (incoming.damage > 0) defender.damagedThisTurn = true;

    let extraText = '';
    if (move.dejaEnPie && defender.hp <= 0) {
        defender.hp = 1;
        extraText = ' ¡' + defender.name + ' resistió con 1 PS!';
    }
    if (defender.enduringThisTurn && defender.hp <= 0) {
        defender.hp = 1;
        extraText = ' ¡' + defender.name + ' aguantó el golpe!';
    }
    if (hits > 1) extraText += ' ¡Golpeó ' + hits + ' veces!';

    let effectivenessText = '';
    if (result.effectiveness > 1) effectivenessText = ' ¡Es supereficaz!';
    else if (result.effectiveness < 1) effectivenessText = ' No es muy eficaz...';
    if (result.critical) effectivenessText += ' ¡Golpe crítico!';

    let message = ctx.announceMove === false ? '' : attacker.name + ' usó ' + move.nombre + '!';
    message += effectivenessText + extraText;
    if (message) setMessage(ctx, message);
    ctx.updateHPBars?.();
}

// Comprueba si el atacante puede actuar y gasta PP. Devuelve true si el movimiento continúa.
export function beginMoveAction(ctx, move, attacker, pressureCount = 1) {
    if (!move || attacker.hp <= 0) return false;
    const rng = ctx.random ?? Math.random;

    if (attacker.powdered && move.tipo === 'Fuego') {
        attacker.powdered = false;
        const damage = Math.max(1, Math.floor(attacker.maxHP / 4));
        attacker.hp = Math.max(0, attacker.hp - damage);
        setMessage(ctx, `¡El polvo explosivo hizo estallar el movimiento de ${attacker.name}! ${attacker.name} perdió ${damage} PS.`);
        ctx.updateHPBars?.();
        return false;
    }

    if (move.requiereBaya && !(attacker.itemUsed && ITEMS[attacker.item]?.category === 'berries')) {
        setMessage(ctx, `¡${attacker.name} no puede usar ${move.nombre} sin haber comido una baya!`);
        return false;
    }

    if (attacker.flinched) {
        attacker.flinched = false;
        setMessage(ctx, '¡' + attacker.name + ' retrocedió!');
        return false;
    }

    if (attacker.disabledTurns > 0 && attacker.disabledMove === move.key) {
        setMessage(ctx, '¡' + move.nombre + ' está inutilizado!');
        return false;
    }

    const action = beforeAction(attacker, rng);
    if (!action.canAct) {
        ctx.playConditionEffect?.(attacker, attacker.status);
        setMessage(ctx, action.message);
        ctx.updateHPBars?.();
        return false;
    }

    const confusion = checkConfusion(attacker, rng);
    if (confusion.hurt) {
        const attack = ctx.getModifiedStat(attacker, 'atk');
        const defense = ctx.getModifiedStat(attacker, 'def');
        const damage = Math.max(1, Math.floor((Math.floor((2 * attacker.level / 5 + 2) * 40 * attack / defense / 50) + 2) * (85 + Math.floor(rng() * 16)) / 100));
        attacker.hp = Math.max(0, attacker.hp - damage);
        setMessage(ctx, confusion.message + ' ¡Se hirió a sí mismo!');
        ctx.updateHPBars?.();
        return false;
    }

    if (move.soloDormido && attacker.status !== 'sueno') {
        setMessage(ctx, '¡' + move.nombre + ' solo funciona mientras duerme!');
        return false;
    }

    if (attacker.item === 'hierbaMental' && !attacker.itemUsed &&
        (attacker.tauntedTurns > 0 || attacker.tormented || attacker.sealedMoves)) {
        attacker.itemUsed = true;
        attacker.tauntedTurns = 0;
        attacker.tormented = false;
        attacker.sealedMoves = null;
    }

    if (attacker.item === 'chalecoAsalto' && move.categoria === 'estado') {
        setMessage(ctx, '¡' + attacker.name + ' no puede usar movimientos de estado por el Chaleco Asalto!');
        return false;
    }

    if (attacker.tauntedTurns > 0 && move.categoria === 'estado') {
        setMessage(ctx, '¡' + attacker.name + ' no puede usar movimientos de estado por la Mofa!');
        return false;
    }

    if (attacker.tormented && attacker.lastMoveKey === move.key) {
        setMessage(ctx, '¡' + attacker.name + ' no puede repetir el mismo movimiento por el Tormento!');
        return false;
    }

    if (attacker.sealedMoves?.includes(move.key)) {
        setMessage(ctx, '¡' + move.nombre + ' está sellado por Sellar!');
        return false;
    }

    if (!spendPP(attacker, move.key, pressureCount)) return false;
    if (ITEMS[attacker.item]?.choice && move.key !== 'esfuerzo') attacker.choiceMove = move.key;
    attacker.echoCount = move.key === 'ecoVoz' && attacker.lastMoveKey === 'ecoVoz' ? Math.min(4, (attacker.echoCount ?? 0) + 1) : 0;
    attacker.lastMoveKey = move.key;
    (attacker.usedMoves ??= new Set()).add(move.key);
    return true;
}

// Resuelve un movimiento contra un objetivo concreto (ya comprobado PP y estado del atacante).
export function performMoveOnTarget(ctx, move, attacker, defender) {
    const rng = ctx.random ?? Math.random;
    if (attacker.electrified && move.poder > 0) {
        move = { ...move, tipo: 'Eléctrico' };
        attacker.electrified = false;
    }
    if (move.cargaTurnos) {
        if (attacker.chargingMove === move.key) {
            attacker.chargingMove = null;
        } else {
            attacker.chargingMove = move.key;
            setMessage(ctx, `¡${attacker.name} está acumulando energía!`);
            return;
        }
    }
    const targetsFoe = move.poder > 0 || ['confusion', 'pesadilla', 'maldicion'].includes(move.efecto) ||
        Boolean(STATUS_MOVES[move.key]) || Boolean(move.atrapaEstado) || Boolean(move.atrapa) ||
        Boolean(move.robaObjeto) || Boolean(move.divideDolor) || Boolean(move.copiarEstadisticas) ||
        Boolean(move.provoca) || Boolean(move.atormenta) || Boolean(move.truco) || Boolean(move.intercambio) ||
        Boolean(move.copiarHabilidad) || Boolean(move.constancia) || Boolean(move.frioPolar) || Boolean(move.legado) ||
        Boolean(move.sellar) || Boolean(move.bostezo) ||
        Boolean(move.invertirEstadisticas) || Boolean(move.anadeTipo) || Boolean(move.trampaVenenosa) ||
        Boolean(move.polvoExplosivo) || Boolean(move.electrificar) ||
        (move.efecto === 'estadistica' && move.objetivo !== 'usuario');
    if (move.key === 'amago' && defender.protectedThisTurn) defender.protectedThisTurn = false;
    if (defender.protectedThisTurn && targetsFoe && !move.ignoraProteccion) {
        setMessage(ctx, '¡' + defender.name + ' se protegió!');
        return;
    }

    if (move.proteccion) {
        attacker.protectedThisTurn = true;
        setMessage(ctx, '¡' + attacker.name + ' se protegió!');
        return;
    }

    if (move.aguante) {
        attacker.enduringThisTurn = true;
        setMessage(ctx, '¡' + attacker.name + ' se preparó para aguantar!');
        return;
    }

    if (move.fijarBlanco) {
        attacker.lockOn = true;
        setMessage(ctx, '¡' + attacker.name + ' fijó su blanco!');
        return;
    }

    if (move.fertilizante) {
        const affected = [attacker, defender].filter(p => p && p.hp > 0 && p.type.split(' / ').includes('Planta') &&
            !p.type.split(' / ').includes('Volador') && p.ability !== 'Levitación');
        for (const p of affected) {
            changeStat(ctx, p, 'atk', 1);
            changeStat(ctx, p, 'spa', 1);
        }
        setMessage(ctx, affected.length ? '¡El fertilizante fortaleció a los Pokémon de tipo Planta!' : `¡${move.nombre} no tuvo efecto!`);
        return;
    }

    if (move.defensaFloral) {
        const affected = [attacker, defender].filter(p => p && p.hp > 0 && p.type.split(' / ').includes('Planta'));
        for (const p of affected) changeStat(ctx, p, 'def', 1);
        setMessage(ctx, affected.length ? '¡La defensa floral protegió a los Pokémon de tipo Planta!' : `¡${move.nombre} no tuvo efecto!`);
        return;
    }

    if (move.auraMagnetica) {
        const affected = [attacker, defender].filter(p => p && p.hp > 0 &&
            (p.type.split(' / ').includes('Eléctrico') || ['Más', 'Menos'].includes(p.ability)));
        for (const p of affected) {
            changeStat(ctx, p, 'def', 1);
            changeStat(ctx, p, 'spd', 1);
        }
        setMessage(ctx, affected.length ? '¡El aura magnética fortaleció a los Pokémon eléctricos!' : `¡${move.nombre} no tuvo efecto!`);
        return;
    }

    if (move.cerrojoFeerico) {
        attacker.fairyLockTurns = 2;
        defender.fairyLockTurns = 2;
        setMessage(ctx, '¡El cerrojo feérico impide escapar durante un turno!');
        return;
    }

    if (move.invertirEstadisticas) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        for (const stat of Object.keys(defender.stages ?? {})) defender.stages[stat] = -(defender.stages[stat] ?? 0);
        setMessage(ctx, `¡${attacker.name} invirtió los cambios de estadísticas de ${defender.name}!`);
        return;
    }

    if (move.anadeTipo) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        const types = defender.type.split(' / ');
        if (types.includes(move.anadeTipo)) {
            setMessage(ctx, `¡${move.nombre} no tuvo efecto!`);
        } else {
            defender.type = defender.type + ' / ' + move.anadeTipo;
            setMessage(ctx, `¡${defender.name} adquirió el tipo ${move.anadeTipo}!`);
        }
        return;
    }

    if (move.trampaVenenosa) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        if (['veneno', 'toxico'].includes(defender.status)) {
            changeStat(ctx, defender, 'atk', -1, attacker);
            changeStat(ctx, defender, 'spa', -1, attacker);
            changeStat(ctx, defender, 'spe', -1, attacker);
            setMessage(ctx, `¡La trampa venenosa debilitó a ${defender.name}!`);
        } else {
            setMessage(ctx, `¡${move.nombre} no tuvo efecto!`);
        }
        return;
    }

    if (move.polvoExplosivo) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        defender.powdered = true;
        setMessage(ctx, `¡${defender.name} quedó cubierto de polvo explosivo!`);
        return;
    }

    if (move.electrificar) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        defender.electrified = true;
        setMessage(ctx, `¡El siguiente movimiento de ${defender.name} será de tipo Eléctrico!`);
        return;
    }

    ctx.gameAudio?.effect(moveSound(move.tipo));
    if (move.poder > 0) {
        ctx.animateAttack?.(attacker, move);
        ctx.playAttackEffect?.(attacker, move);
    }

    const side = attacker === ctx.playerPokemon ? 'player' : 'enemy';

    if (move.hazard) {
        const placed = addHazard(ctx.hazards, otherSide(side), move.hazard);
        setMessage(ctx, placed ? '¡' + HAZARDS[move.hazard].name + ' quedó en el campo rival!' : '¡No se pueden colocar más capas!');
        ctx.syncHazardDisplay?.();
        return;
    }

    if (move.removeHazards === 'both') {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡Despejar falló!');
            return;
        }
        const removed = clearHazards(ctx.hazards);
        changeStat(ctx, defender, 'evasion', -1, attacker);
        setMessage(ctx, removed ? '¡Despejar eliminó las trampas de ambos lados!' : '¡' + attacker.name + ' usó Despejar!');
        ctx.syncHazardDisplay?.();
        return;
    }

    if (move.parting) {
        if (!ctx.moveHits(move, attacker, defender) || !ctx.hasReserve(side)) {
            setMessage(ctx, '¡Última Palabra no tuvo efecto!');
            return;
        }
        changeStat(ctx, defender, 'atk', -1, attacker);
        changeStat(ctx, defender, 'spa', -1, attacker);
        ctx.pendingPivot = side;
        setMessage(ctx, '¡' + attacker.name + ' usó Última Palabra!');
        return;
    }

    if (move.pivot && !move.poder) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        if (!ctx.hasReserve(side)) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        ctx.pendingPivot = side;
        setMessage(ctx, '¡' + attacker.name + ' pasó el relevo!');
        return;
    }

    if (move.key === 'espacioRaro') {
        if (ctx.battleField.trickRoomTurns > 0) {
            ctx.battleField.trickRoomTurns = 0;
            setMessage(ctx, '¡El espacio raro volvió a la normalidad!');
        } else {
            ctx.battleField.trickRoomTurns = 5;
            setMessage(ctx, '¡Las dimensiones se retorcieron! (Espacio Raro)');
        }
        ctx.syncFieldDisplay?.();
        return;
    }
    if (move.key === 'vientoAfin') {
        const key = side === 'enemy' ? 'tailwindEnemyTurns' : 'tailwindPlayerTurns';
        if (ctx.battleField[key] > 0) {
            setMessage(ctx, '¡Pero falló!');
        } else {
            ctx.battleField[key] = 4;
            setMessage(ctx, side === 'enemy' ? '¡Un viento afín sopla a favor del rival!' : '¡Un viento afín sopla a favor de tu equipo!');
        }
        ctx.syncFieldDisplay?.();
        return;
    }
    if (move.fieldEffect) {
        const message = setField(ctx.battleField, ...move.fieldEffect);
        const rockWeather = { rocaMojada: 'rain', rocaCalor: 'sun', rocaSuave: 'sand', rocaHelada: 'snow' }[attacker.item];
        if (rockWeather && ctx.battleField.weather === rockWeather) ctx.battleField.weatherTurns = 8;
        setMessage(ctx, message || '¡' + move.nombre + ' no tuvo efecto!');
        ctx.syncFieldDisplay?.();
        return;
    }

    if (fieldBlocksPriority(ctx.battleField, defender, move)) {
        setMessage(ctx, '¡El campo psíquico bloqueó el movimiento!');
        return;
    }

    if (move.efecto === 'confusion') {
        const applied = ctx.battleField?.terrain !== 'misty' || !fieldBlocksStatus(ctx.battleField, defender, 'confusion');
        const confused = applied && ctx.moveHits(move, attacker, defender) && confuse(defender, rng);
        if (confused) {
            for (const [stat, amount] of Object.entries(move.cambios ?? {})) changeStat(ctx, defender, stat, amount, attacker);
            ctx.playConditionEffect?.(defender, 'confusion');
        }
        ctx.updateHPBars?.();
        setMessage(ctx, confused ? '¡' + defender.name + ' está confuso!' : '¡' + move.nombre + ' no tuvo efecto!');
        return;
    }

    if (['Mutatipo', 'Líbero'].includes(attacker.ability) && !attacker.proteanUsed) {
        attacker.type = move.tipo;
        attacker.proteanUsed = true;
        ctx.playAbilityEffect?.(attacker);
    }

    const absorbStages = { ...defender.stages };
    if (absorbMove(defender, move)) {
        ctx.playStageDifferences?.(defender, absorbStages);
        ctx.playAbilityEffect?.(defender);
        setMessage(ctx, '¡' + defender.name + ' activó ' + defender.ability + '!');
        ctx.updateHPBars?.();
        return;
    }

    if (move.healFraction) {
        if (attacker.healBlockTurns > 0) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto por la Anticura!');
            return;
        }
        const healing = Math.min(attacker.maxHP - attacker.hp, Math.max(1, Math.floor(attacker.maxHP * move.healFraction)));
        attacker.hp += healing;
        setMessage(ctx, healing
            ? `¡${attacker.name} recuperó ${healing} PS con ${move.nombre}!`
            : `¡${attacker.name} ya tiene todos sus PS!`);
        ctx.updateHPBars?.();
        return;
    }

    if (move.key === 'transformacion') {
        const transformed = transformPokemon(attacker, defender);
        setMessage(ctx, transformed
            ? `¡${attacker.name} se transformó en ${defender.name}!` : '¡Transformación no tuvo efecto!');
        return;
    }

    if (move.key === 'salpicadura') {
        setMessage(ctx, `¡${attacker.name} usó Salpicadura! No ocurrió nada.`);
        return;
    }

    if (move.key === 'descanso') {
        if (attacker.hp >= attacker.maxHP || attacker.status === 'sueno' || ['Espíritu Vital', 'Insomnio'].includes(attacker.ability) || fieldBlocksStatus(ctx.battleField, attacker, 'sueno')) {
            setMessage(ctx, `¡${move.nombre} no tuvo efecto!`);
            return;
        }
        attacker.hp = attacker.maxHP;
        attacker.status = 'sueno';
        attacker.statusTurns = 2;
        ctx.playConditionEffect?.(attacker, 'sueno');
        setMessage(ctx, `¡${attacker.name} recuperó sus PS y se durmió!`);
        ctx.updateHPBars?.();
        return;
    }

    if (move.atrapaEstado) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        if (defender.type.split(' / ').includes('Fantasma')) {
            setMessage(ctx, '¡' + move.nombre + ' no afecta a ' + defender.name + '!');
            return;
        }
        defender.trappedBy = attacker;
        setMessage(ctx, '¡' + defender.name + ' no puede escapar!');
        return;
    }

    if (move.curaEstado) {
        if (!attacker.status) {
            setMessage(ctx, '¡' + attacker.name + ' no tiene ningún problema de estado!');
            return;
        }
        attacker.status = null;
        attacker.statusTurns = 0;
        setMessage(ctx, '¡' + attacker.name + ' recuperó su estado!');
        ctx.updateHPBars?.();
        return;
    }

    if (move.efecto === 'tambor') {
        const cost = Math.floor(attacker.maxHP / 2);
        if (attacker.hp <= cost) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        attacker.hp -= cost;
        for (let i = 0; i < 6; i++) changeStat(ctx, attacker, 'atk', 1);
        setMessage(ctx, '¡' + attacker.name + ' sacrificó PS y maximizó su Ataque!');
        ctx.updateHPBars?.();
        return;
    }

    if (move.divideDolor) {
        const average = Math.floor((attacker.hp + defender.hp) / 2);
        attacker.hp = average;
        defender.hp = Math.min(defender.maxHP, average);
        setMessage(ctx, '¡' + attacker.name + ' igualó los PS con ' + defender.name + '!');
        ctx.updateHPBars?.();
        return;
    }

    if (move.efecto === 'maldicion') {
        if (attacker.type.split(' / ').includes('Fantasma')) {
            const cost = Math.floor(attacker.maxHP / 2);
            if (attacker.hp <= cost) {
                setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
                return;
            }
            attacker.hp -= cost;
            defender.cursed = true;
            setMessage(ctx, '¡' + attacker.name + ' sacrificó PS y maldijo a ' + defender.name + '!');
        } else {
            for (const [stat, amount] of Object.entries({ atk: 1, def: 1, spe: -1 })) {
                changeStat(ctx, attacker, stat, amount);
            }
            setMessage(ctx, '¡' + attacker.name + ' usó Maldición!');
        }
        ctx.updateHPBars?.();
        return;
    }

    if (move.cantoMortal) {
        attacker.perishTurns = 3;
        defender.perishTurns = 3;
        setMessage(ctx, '¡Un canto mortal resonó! Ambos Pokémon caerán en 3 turnos.');
        return;
    }

    if (move.efecto === 'pesadilla') {
        if (defender.status !== 'sueno') {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        defender.nightmare = true;
        setMessage(ctx, '¡' + defender.name + ' sufre una pesadilla!');
        return;
    }

    if (move.copiarEstadisticas) {
        attacker.stages = { ...defender.stages };
        setMessage(ctx, '¡' + attacker.name + ' copió los cambios de estadísticas de ' + defender.name + '!');
        return;
    }

    if (move.copion) {
        const lastKey = defender.lastMoveKey;
        if (!lastKey || lastKey === move.key || !MOVIMIENTOS[lastKey]) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        performMoveOnTarget(ctx, { ...MOVIMIENTOS[lastKey], key: lastKey }, attacker, defender);
        return;
    }

    if (move.provoca || move.atormenta || move.truco || move.intercambio || move.copiarHabilidad ||
        move.sellar || move.constancia || move.frioPolar || move.legado || move.bostezo ||
        move.psicocambio || move.bilis || move.abatidoras || move.embargo || move.anticura ||
        move.conjuro || move.levitan || move.anilloAqua || move.cambiafuerza || move.cambiadefensa ||
        move.cambiaalmas || move.trucoFuerza || move.deseoMortal ||
        move.empapar || move.ondaSimple || move.danzaAmiga || move.clonatipo || move.sacrificio ||
        move.ofrenda || move.pulsoCura || move.isoguardia || move.isofuerza) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, '¡' + move.nombre + ' falló!');
            return;
        }
        if (move.provoca) {
            defender.tauntedTurns = 3;
            setMessage(ctx, '¡' + defender.name + ' no podrá usar movimientos de estado!');
        } else if (move.atormenta) {
            defender.tormented = true;
            setMessage(ctx, '¡' + defender.name + ' no podrá repetir el mismo movimiento!');
        } else if (move.truco) {
            if (attacker.item === defender.item) {
                setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            } else {
                [attacker.item, defender.item] = [defender.item, attacker.item];
                attacker.itemUsed = false; defender.itemUsed = false;
                attacker.choiceMove = null; defender.choiceMove = null;
                setMessage(ctx, '¡' + attacker.name + ' intercambió su objeto con ' + defender.name + '!');
            }
        } else if (move.intercambio) {
            [attacker.ability, defender.ability] = [defender.ability, attacker.ability];
            [attacker.originalAbility, defender.originalAbility] = [defender.originalAbility, attacker.originalAbility];
            setMessage(ctx, '¡' + attacker.name + ' y ' + defender.name + ' intercambiaron habilidades!');
        } else if (move.copiarHabilidad) {
            attacker.ability = defender.ability;
            setMessage(ctx, '¡' + attacker.name + ' copió la habilidad de ' + defender.name + '!');
        } else if (move.sellar) {
            defender.sealedMoves = [...attacker.moveset];
            setMessage(ctx, '¡' + defender.name + ' no podrá usar los movimientos de ' + attacker.name + '!');
        } else if (move.constancia) {
            if (attacker.hp >= defender.hp) {
                setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            } else {
                const damage = defender.hp - attacker.hp;
                defender.hp -= damage;
                defender.damagedThisTurn = true;
                setMessage(ctx, '¡' + attacker.name + ' usó ' + move.nombre + ' e igualó los PS de ' + defender.name + '!');
                ctx.updateHPBars?.();
            }
        } else if (move.frioPolar) {
            if (attacker.level < defender.level) {
                setMessage(ctx, '¡' + move.nombre + ' falló!');
            } else {
                defender.hp = 0;
                defender.damagedThisTurn = true;
                setMessage(ctx, '¡' + attacker.name + ' usó ' + move.nombre + '! ¡' + defender.name + ' se debilitó de un golpe!');
                ctx.updateHPBars?.();
            }
        } else if (move.legado) {
            changeStat(ctx, defender, 'atk', -2, attacker);
            changeStat(ctx, defender, 'spa', -2, attacker);
            attacker.hp = 0;
            setMessage(ctx, '¡' + attacker.name + ' usó ' + move.nombre + ' y se debilitó!');
            ctx.updateHPBars?.();
        } else if (move.bostezo) {
            defender.yawnTurns = 2;
            setMessage(ctx, '¡' + defender.name + ' empezará a bostezar!');
        } else if (move.psicocambio) {
            if (!attacker.status || defender.status) {
                setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            } else {
                defender.status = attacker.status;
                defender.statusTurns = attacker.statusTurns;
                attacker.status = null;
                attacker.statusTurns = 0;
                setMessage(ctx, '¡' + defender.name + ' recibió el problema de estado de ' + attacker.name + '!');
                ctx.playConditionEffect?.(defender, defender.status);
                ctx.updateHPBars?.();
            }
        } else if (move.bilis) {
            defender.ability = 'Ninguna';
            setMessage(ctx, '¡La habilidad de ' + defender.name + ' fue suprimida!');
        } else if (move.abatidoras) {
            defender.ability = 'Insomnio';
            setMessage(ctx, '¡La habilidad de ' + defender.name + ' cambió a Insomnio!');
        } else if (move.embargo) {
            defender.embargoTurns = 5;
            setMessage(ctx, '¡' + defender.name + ' no podrá usar su objeto!');
        } else if (move.anticura) {
            defender.healBlockTurns = 5;
            setMessage(ctx, '¡' + defender.name + ' no podrá recuperar PS!');
        } else if (move.conjuro) {
            attacker.critBlockTurns = 5;
            setMessage(ctx, '¡' + attacker.name + ' conjuró un escudo contra los críticos!');
        } else if (move.levitan) {
            attacker.magnetRise = 5;
            setMessage(ctx, '¡' + attacker.name + ' levita por magnetismo!');
        } else if (move.anilloAqua) {
            attacker.aquaRing = true;
            setMessage(ctx, '¡' + attacker.name + ' creó un aro de agua!');
        } else if (move.cambiafuerza) {
            [attacker.stages.atk, attacker.stages.spa] = [attacker.stages.spa, attacker.stages.atk];
            [defender.stages.atk, defender.stages.spa] = [defender.stages.spa, defender.stages.atk];
            setMessage(ctx, '¡' + attacker.name + ' intercambió el Ataque y el At. especial de ambos!');
        } else if (move.cambiadefensa) {
            [attacker.stages.def, attacker.stages.spd] = [attacker.stages.spd, attacker.stages.def];
            [defender.stages.def, defender.stages.spd] = [defender.stages.spd, defender.stages.def];
            setMessage(ctx, '¡' + attacker.name + ' intercambió la Defensa de ambos!');
        } else if (move.cambiaalmas) {
            const mine = { ...attacker.stages };
            attacker.stages = { ...defender.stages };
            defender.stages = mine;
            setMessage(ctx, '¡' + attacker.name + ' intercambió los cambios de estadísticas con ' + defender.name + '!');
        } else if (move.trucoFuerza) {
            [attacker.stages.atk, attacker.stages.def] = [attacker.stages.def, attacker.stages.atk];
            [attacker.stages.spa, attacker.stages.spd] = [attacker.stages.spd, attacker.stages.spa];
            setMessage(ctx, '¡' + attacker.name + ' intercambió su Ataque y su Defensa!');
        } else if (move.deseoMortal) {
            attacker.hp = 0;
            setMessage(ctx, '¡' + attacker.name + ' usó ' + move.nombre + ' y se debilitó!');
            ctx.updateHPBars?.();
        } else if (move.empapar) {
            defender.type = 'Agua';
            setMessage(ctx, '¡' + defender.name + ' se convirtió en tipo Agua!');
        } else if (move.ondaSimple) {
            defender.ability = 'Simple';
            setMessage(ctx, '¡La habilidad de ' + defender.name + ' se volvió Simple!');
        } else if (move.danzaAmiga) {
            defender.ability = attacker.ability;
            setMessage(ctx, '¡' + defender.name + ' copió la habilidad de ' + attacker.name + '!');
        } else if (move.clonatipo) {
            attacker.type = defender.type;
            setMessage(ctx, '¡' + attacker.name + ' adoptó el tipo de ' + defender.name + '!');
        } else if (move.sacrificio) {
            const damage = attacker.hp;
            defender.hp = Math.max(0, defender.hp - damage);
            defender.damagedThisTurn = true;
            attacker.hp = 0;
            setMessage(ctx, '¡' + attacker.name + ' usó ' + move.nombre + ' y se sacrificó!');
            ctx.updateHPBars?.();
        } else if (move.ofrenda) {
            if (attacker.item && attacker.item !== 'ninguno' && defender.item === 'ninguno') {
                defender.item = attacker.item;
                attacker.item = 'ninguno';
                defender.itemUsed = false;
                setMessage(ctx, '¡' + attacker.name + ' le entregó su objeto a ' + defender.name + '!');
            } else {
                setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            }
        } else if (move.pulsoCura) {
            const healing = Math.min(defender.maxHP - defender.hp, Math.max(1, Math.floor(defender.maxHP / 2)));
            defender.hp += healing;
            setMessage(ctx, healing ? '¡' + defender.name + ' recuperó ' + healing + ' PS!' : '¡' + move.nombre + ' no tuvo efecto!');
            ctx.updateHPBars?.();
        } else if (move.isoguardia || move.isofuerza) {
            for (const stat of move.isoguardia ? ['def', 'spd'] : ['atk', 'spa']) {
                const average = Math.floor((attacker.stages[stat] + defender.stages[stat]) / 2);
                attacker.stages[stat] = average;
                defender.stages[stat] = average;
            }
            setMessage(ctx, '¡' + attacker.name + ' igualó ' + (move.isoguardia ? 'las defensas' : 'los ataques') + ' de ambos!');
        }
        return;
    }

    if (move.reservaStock) {
        if ((attacker.stock ?? 0) >= 3) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        attacker.stock = (attacker.stock ?? 0) + 1;
        changeStat(ctx, attacker, 'def', 1);
        changeStat(ctx, attacker, 'spd', 1);
        setMessage(ctx, '¡' + attacker.name + ' guardó reservas (' + attacker.stock + ')!');
        return;
    }

    if (move.tragarStock) {
        if (!attacker.stock) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        const healing = Math.min(attacker.maxHP - attacker.hp, Math.max(1, Math.floor(attacker.maxHP * .25 * attacker.stock)));
        attacker.hp += healing;
        attacker.stock = 0;
        setMessage(ctx, '¡' + attacker.name + ' recuperó ' + healing + ' PS!');
        ctx.updateHPBars?.();
        return;
    }

    if (move.escupirStock) {
        if (!attacker.stock) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
        const stored = attacker.stock;
        attacker.stock = 0;
        resolveMoveEffect(ctx, { ...move, poder: stored * 50 }, attacker, defender);
        return;
    }

    if (move.deseo) {
        attacker.pendingWish = 2;
        setMessage(ctx, '¡' + attacker.name + ' pidió un deseo!');
        return;
    }

    if (move.carga) {
        attacker.charged = true;
        changeStat(ctx, attacker, 'spd', 1);
        setMessage(ctx, '¡' + attacker.name + ' empezó a cargar electricidad!');
        return;
    }

    if (move.reciclaje) {
        if (attacker.itemUsed && ITEMS[attacker.item]?.category === 'berries') {
            attacker.itemUsed = false;
            setMessage(ctx, '¡' + attacker.name + ' recuperó su baya con ' + move.nombre + '!');
        } else {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
        }
        return;
    }

    if (move.arraigo) {
        attacker.ingrained = true;
        setMessage(ctx, '¡' + attacker.name + ' echó raíces!');
        return;
    }

    if (move.camuflaje) {
        attacker.type = defender.type.split(' / ')[0];
        setMessage(ctx, '¡' + attacker.name + ' cambió su tipo a ' + attacker.type + '!');
        return;
    }

    if (move.ultimaBaza && !attacker.moveset.every(k => k === move.key || attacker.usedMoves?.has(k))) {
        setMessage(ctx, '¡' + move.nombre + ' solo funciona tras usar todos los demás movimientos!');
        return;
    }

    const effect = STATUS_MOVES[move.key] || move.secondaryEffect;
    if (effect && !move.poder) {
        if (!ctx.moveHits(move, attacker, defender)) {
            setMessage(ctx, `¡${attacker.name} falló!`);
            return;
        }
        const types = defender.type.split(' / ');
        const immune = (move.key === 'ondaTrueno' && getTypeEffectiveness(move.tipo, types) === 0) ||
            (move.key === 'somnifero' && types.includes('Planta'));
        const previousSourceStatus = attacker.status;
        const applied = !immune && applyBattleStatus(defender, effect.status, attacker, ctx.battleField, rng);
        if (applied && defender.ability === 'Sincronía' && attacker.status !== previousSourceStatus) {
            ctx.playAbilityEffect?.(defender);
            ctx.playConditionEffect?.(attacker, attacker.status);
        }
        if (!applied && !immune && defender.ability === 'Inmunidad' && !defender.status &&
            ['veneno', 'toxico'].includes(effect.status) && !fieldBlocksStatus(ctx.battleField, defender, effect.status) &&
            !defender.type.split(' / ').some(t => ['Veneno', 'Acero'].includes(t))) ctx.playAbilityEffect?.(defender);
        if (applied) ctx.playConditionEffect?.(defender, effect.status);
        setMessage(ctx, applied
            ? `¡${defender.name} recibió el estado ${STATUS[effect.status].label.toLowerCase()}!`
            : `¡${move.nombre} no tuvo efecto!`);
        ctx.updateHPBars?.();
        return;
    }

    if (move.key === 'sincronorruido') {
        const attackerTypes = attacker.type.split(' / ');
        const defenderTypes = defender.type.split(' / ');
        if (!attackerTypes.some(type => defenderTypes.includes(type))) {
            setMessage(ctx, '¡' + move.nombre + ' no tuvo efecto!');
            return;
        }
    }

    const previousHP = defender.hp;
    resolveMoveEffect(ctx, move, attacker, defender);

    if (defender.itemTriggerMessage) {
        appendMessage(ctx, defender.itemTriggerMessage);
        defender.itemTriggerMessage = '';
    }

    if (defender.hp < previousHP) {
        if ((move.key === 'desarme' || move.robaObjeto) && defender.hp > 0) {
            const removed = removeHeldItem(defender);
            if (removed.ability) ctx.showDamageAbility?.(defender, removed, move);
            if (removed.message) appendMessage(ctx, removed.message);
        }
        if (attacker.hp > 0 && move.cambiosPropios) {
            for (const [stat, amount] of Object.entries(move.cambiosPropios)) changeStat(ctx, attacker, stat, amount);
        }
        if (attacker.hp > 0 && move.subirTodo && rng() * 100 < move.subirTodo) {
            for (const stat of ['atk', 'def', 'spa', 'spd', 'spe']) changeStat(ctx, attacker, stat, 1);
        }
        if (defender.ability === 'Capa Tóxica' && move.categoria === 'fisico') {
            if (addHazard(ctx.hazards, side, 'toxic')) {
                ctx.playAbilityEffect?.(defender);
                appendMessage(ctx, '¡Capa Tóxica esparció púas!');
                ctx.syncHazardDisplay?.();
            }
        }
        if (move.antiaereo && defender.hp > 0) defender.smackedDown = true;
        if (move.subeAlDebilitar && defender.hp <= 0 && attacker.hp > 0) {
            for (const [stat, amount] of Object.entries(move.subeAlDebilitar)) {
                changeStat(ctx, attacker, stat, amount);
                appendMessage(ctx, `¡${attacker.name} subió su ${STAT_NAMES[stat] || stat} al debilitar al rival!`);
            }
        }
        if (move.key === 'nieblaClara' && defender.hp > 0) {
            for (const stat of Object.keys(defender.stages)) defender.stages[stat] = 0;
            appendMessage(ctx, `¡Los cambios de estadísticas de ${defender.name} desaparecieron!`);
        }
        if (move.key === 'calcinacion' && defender.hp > 0) {
            const burned = removeHeldItem(defender);
            if (burned.ability) ctx.showDamageAbility?.(defender, burned, move);
            if (burned.message) appendMessage(ctx, burned.message);
        }
        if (move.comeBaya && defender.hp > 0) {
            const eaten = consumeBerry(defender);
            if (eaten) appendMessage(ctx, eaten);
        }
        if (move.key === 'lanzamiento' && attacker.item !== 'ninguno') {
            const thrown = removeHeldItem(attacker);
            if (thrown.message) appendMessage(ctx, thrown.message);
        }
        if (move.removeHazards === 'own' && attacker.hp > 0 && clearHazards(ctx.hazards, side)) {
            appendMessage(ctx, '¡Se retiraron las trampas del campo propio!');
            ctx.syncHazardDisplay?.();
        }
        const drainFraction = move.drainFraction || move.drenaHp || 0;
        if (drainFraction && attacker.hp > 0) {
            const healing = Math.min(attacker.maxHP - attacker.hp, Math.max(1, Math.floor((previousHP - defender.hp) * drainFraction)));
            attacker.hp += healing;
            if (healing) appendMessage(ctx, '¡' + attacker.name + ' recuperó ' + healing + ' PS!');
        }
        if (move.rompePantalla && defender.hp > 0) {
            const side = defender === ctx.enemyPokemon ? 'enemy' : 'player';
            if (ctx.screens?.[side]) { ctx.screens[side].reflectTurns = 0; ctx.screens[side].lightScreenTurns = 0; ctx.screens[side].auroraVeilTurns = 0; }
        }
        if (defender.hp > 0 && !defender.status) {
            const statusChance = (key, status) => (move[key] && rng() * 100 < move[key] && canInflictStatus(ctx.battleField, defender, status, attacker)) ? status : null;
            const inflicted = statusChance('quemadura', 'quemadura') || statusChance('paraliza', 'paralisis') || statusChance('envenena', 'envenenado');
            if (inflicted) {
                defender.status = inflicted;
                defender.statusTurns = 0;
                appendMessage(ctx, '¡' + defender.name + ' sufrió un estado!');
                ctx.playConditionEffect?.(defender, inflicted);
            }
        }
        if (move.confusionChance && defender.hp > 0 && !fieldBlocksStatus(ctx.battleField, defender, 'confusion') && rng() * 100 < move.confusionChance && confuse(defender, rng)) {
            appendMessage(ctx, '¡' + defender.name + ' está confuso!');
        }
        if (move.recoilFraction && !['Cabeza Roca', 'Muro Mágico'].includes(attacker.ability)) {
            const recoil = Math.max(1, Math.floor((previousHP - defender.hp) * move.recoilFraction));
            attacker.hp = Math.max(0, attacker.hp - recoil);
            appendMessage(ctx, '¡El retroceso dañó a ' + attacker.name + '!');
        }
        if (ctx.battleSettings?.showDamage) {
            appendMessage(ctx, `Daño: ${previousHP - defender.hp} PS`);
        }
        if (attacker.item === 'vidasfera' && attacker.ability !== 'Muro Mágico' && move.key !== 'esfuerzo') {
            attacker.hp = Math.max(0, attacker.hp - Math.max(1, Math.floor(attacker.maxHP / 10)));
            appendMessage(ctx, '¡Vidasfera consumió PS!');
        }
        const contactStatus = attacker.status;
        const contactStages = { ...defender.stages };
        const contactAbilities = afterContact(attacker, defender, move, ctx.battleField, rng);
        ctx.playStageDifferences?.(defender, contactStages);
        if (attacker.status && attacker.status !== contactStatus) ctx.playConditionEffect?.(attacker, attacker.status);
        for (const [pokemon, ability] of contactAbilities) ctx.playAbilityEffect?.(pokemon, ability);
        if (move.atrapa && defender.hp > 0 && !['Fantasma'].some(type => defender.type.split(' / ').includes(type))) {
            defender.trappedBy = attacker;
            if (move.damageTrap) defender.trapTurns = 4 + Math.floor(rng() * 2);
        }
        if (move.selfStatChanges && attacker.hp > 0 && rng() * 100 < (move.selfStatChanges.chance ?? 100)) {
            for (const [stat, amount] of Object.entries(move.selfStatChanges.changes || {})) changeStat(ctx, attacker, stat, amount);
        }
        if (move.targetStatChanges && defender.hp > 0 && rng() * 100 < (move.targetStatChanges.chance ?? 100)) {
            for (const [stat, amount] of Object.entries(move.targetStatChanges.changes || {})) changeStat(ctx, defender, stat, amount, attacker);
        }
        if (move.bajaDefensa && defender.hp > 0 && rng() * 100 < move.bajaDefensa) {
            changeStat(ctx, defender, 'def', -1, attacker);
        }
        if (move.bajaDefensaEspecial && defender.hp > 0 && rng() * 100 < move.bajaDefensaEspecial) {
            changeStat(ctx, defender, 'spd', -(move.etapasDefensaEspecial ?? 1), attacker);
        }
        if (move.bajaPrecision && defender.hp > 0 && rng() * 100 < move.bajaPrecision) {
            changeStat(ctx, defender, 'accuracy', -1, attacker);
        }
        if (move.subeVelocidad && attacker.hp > 0 && rng() * 100 < move.subeVelocidad) {
            changeStat(ctx, attacker, 'spe', 1);
        }
        if (move.bajaVelocidad && defender.hp > 0 && rng() * 100 < move.bajaVelocidad) {
            changeStat(ctx, defender, 'spe', -1, attacker);
        }
        if (move.subeDefensa && attacker.hp > 0 && rng() * 100 < move.subeDefensa) {
            changeStat(ctx, attacker, 'def', 1);
        }
        if (move.bajaAtaqueEspecial && defender.hp > 0 && rng() * 100 < move.bajaAtaqueEspecial) {
            changeStat(ctx, defender, 'spa', -1, attacker);
        }
        if (move.bajaAtaque && defender.hp > 0 && rng() * 100 < move.bajaAtaque) {
            changeStat(ctx, defender, 'atk', -1, attacker);
        }
        if (move.subeAtaqueEspecial && attacker.hp > 0 && rng() * 100 < move.subeAtaqueEspecial) {
            changeStat(ctx, attacker, 'spa', 1);
        }
        if (move.subeDefensaEspecial && attacker.hp > 0 && rng() * 100 < move.subeDefensaEspecial) {
            changeStat(ctx, attacker, 'spd', 1);
        }
        if (move.subeAtaque && rng() * 100 < move.subeAtaque) {
            changeStat(ctx, attacker, 'atk', 1);
        }
        if (move.retroceso && defender.hp > 0 &&
            !['Fuerza Mental', 'Foco interno'].includes(defender.ability) &&
            rng() * 100 < move.retroceso) defender.flinched = true;
        if (['rocaRey', 'colmilloAgudo'].includes(attacker.item) && defender.hp > 0 &&
            !['Fuerza Mental', 'Foco interno'].includes(defender.ability) && rng() * 100 < 10) defender.flinched = true;
        if (defender.item === 'bayaJaboca' && !defender.itemUsed && move.categoria === 'fisico' && attacker.hp > 0) {
            defender.itemUsed = true;
            const jabocaDamage = Math.max(1, Math.floor(defender.maxHP / 8));
            attacker.hp = Math.max(0, attacker.hp - jabocaDamage);
            appendMessage(ctx, `¡${defender.name} usó la Baya Jaboca! ¡${attacker.name} perdió ${jabocaDamage} PS!`);
        }
        if (defender.item === 'bayaRowap' && !defender.itemUsed && move.categoria === 'especial' && attacker.hp > 0) {
            defender.itemUsed = true;
            const rowapDamage = Math.max(1, Math.floor(defender.maxHP / 8));
            attacker.hp = Math.max(0, attacker.hp - rowapDamage);
            appendMessage(ctx, `¡${defender.name} usó la Baya Rowap! ¡${attacker.name} perdió ${rowapDamage} PS!`);
        }
        if (defender.item === 'bayaKee' && !defender.itemUsed && move.categoria === 'fisico') {
            defender.itemUsed = true;
            changeStat(ctx, defender, 'def', 1, defender);
            appendMessage(ctx, `¡${defender.name} usó la Baya Kee!`);
        }
        if (defender.item === 'bayaMaranga' && !defender.itemUsed && move.categoria === 'especial') {
            defender.itemUsed = true;
            changeStat(ctx, defender, 'spd', 1, defender);
            appendMessage(ctx, `¡${defender.name} usó la Baya Maranga!`);
        }
        if (defender.item === 'cascoRoca' && move.categoria === 'fisico' && attacker.hp > 0) {
            const helmetDamage = Math.max(1, Math.floor(defender.maxHP / 6));
            attacker.hp = Math.max(0, attacker.hp - helmetDamage);
            appendMessage(ctx, `¡El Casco Roca dañó a ${attacker.name}!`);
        }
        if (move.key === 'esfuerzo') {
            attacker.hp = Math.max(0, attacker.hp - Math.max(1, Math.floor(attacker.maxHP / 4)));
        }
        ctx.updateHPBars?.();
        if (move.pivot && attacker.hp > 0 && ctx.hasReserve(side)) ctx.pendingPivot = side;
    }

    if (effect && defender.hp > 0 && defender.hp < previousHP && rng() * 100 < effect.chance) {
        const previousSourceStatus = attacker.status;
        if (applyBattleStatus(defender, effect.status, attacker, ctx.battleField, rng)) {
            if (defender.ability === 'Sincronía' && attacker.status !== previousSourceStatus) {
                ctx.playAbilityEffect?.(defender);
                ctx.playConditionEffect?.(attacker, attacker.status);
            }
            ctx.playConditionEffect?.(defender, effect.status);
            appendMessage(ctx, `¡${defender.name}: ${STATUS[effect.status].label}!`);
            ctx.updateHPBars?.();
        }
    }
}

export function performStatusAwareMove(ctx, move, attacker, defender) {
    if (!move || attacker.hp <= 0) return;
    if (attacker.mustRecharge) {
        attacker.mustRecharge = false;
        setMessage(ctx, attacker.name + ' debe recargar.');
        return;
    }
    const pressure = !move.healFraction && move.key !== 'descanso' && defender.ability === 'Presión' ? 2 : 1;
    if (!beginMoveAction(ctx, move, attacker, pressure)) return;
    performMoveOnTarget(ctx, move, attacker, defender);
    if (attacker.hp > 0 && move.recarga) attacker.mustRecharge = true;
}

// Aplica los efectos de final de turno a un Pokémon concreto y añade sus mensajes.
export function applyEndOfTurnToPokemon(ctx, pokemon, messages) {
    const rng = ctx.random ?? Math.random;
    pokemon.flinched = false;
    if (pokemon.disabledTurns > 0) pokemon.disabledTurns--;
    const damage = residualDamage(pokemon);
    if (damage) {
        ctx.playConditionEffect?.(pokemon, pokemon.status);
        pokemon.hp = Math.max(0, pokemon.hp - damage);
        messages.push(`${pokemon.name} perdió ${damage} PS por ${STATUS[pokemon.status].label.toLowerCase()}.`);
    }
    if (pokemon.hp > 0 && pokemon.trapTurns > 0) {
        const trapDamage = Math.max(1, Math.floor(pokemon.maxHP / 8));
        pokemon.hp = Math.max(0, pokemon.hp - trapDamage);
        pokemon.trapTurns--;
        if (pokemon.trapTurns === 0) pokemon.trappedBy = null;
        messages.push(`${pokemon.name} perdió ${trapDamage} PS por el ataque persistente.`);
    }
    if (pokemon.hp > 0 && pokemon.nightmare && pokemon.status === 'sueno') {
        const nightmareDamage = Math.max(1, Math.floor(pokemon.maxHP / 4));
        pokemon.hp = Math.max(0, pokemon.hp - nightmareDamage);
        messages.push(`${pokemon.name} perdió ${nightmareDamage} PS por la pesadilla.`);
    }
    if (pokemon.hp > 0 && pokemon.cursed) {
        const curseDamage = Math.max(1, Math.floor(pokemon.maxHP / 4));
        pokemon.hp = Math.max(0, pokemon.hp - curseDamage);
        messages.push(`${pokemon.name} perdió ${curseDamage} PS por la maldición.`);
    }
    if (pokemon.hp > 0 && pokemon.perishTurns > 0) {
        pokemon.perishTurns--;
        if (pokemon.perishTurns === 0) {
            pokemon.hp = 0;
            messages.push(`${pokemon.name} sucumbió al Canto Mortal.`);
        } else {
            messages.push(`${pokemon.name} caerá en ${pokemon.perishTurns} turno(s) por el Canto Mortal.`);
        }
    }
    if (pokemon.hp > 0 && pokemon.tauntedTurns > 0) pokemon.tauntedTurns--;
    if (pokemon.hp > 0 && pokemon.fairyLockTurns > 0) pokemon.fairyLockTurns--;
    if (pokemon.hp > 0 && pokemon.embargoTurns > 0) pokemon.embargoTurns--;
    if (pokemon.hp > 0 && pokemon.healBlockTurns > 0) pokemon.healBlockTurns--;
    if (pokemon.hp > 0 && pokemon.magnetRise > 0) pokemon.magnetRise--;
    if (pokemon.hp > 0 && pokemon.critBlockTurns > 0) pokemon.critBlockTurns--;
    if (pokemon.hp > 0 && pokemon.yawnTurns > 0) {
        pokemon.yawnTurns--;
        if (pokemon.yawnTurns === 0 && applyBattleStatus(pokemon, 'sueno', null, ctx.battleField, rng)) {
            messages.push(`${pokemon.name} se quedó dormido por el Bostezo.`);
        }
    }
    if (pokemon.hp > 0 && pokemon.pendingWish > 0) {
        pokemon.pendingWish--;
        if (pokemon.pendingWish === 0) {
            const healing = Math.min(pokemon.maxHP - pokemon.hp, Math.max(1, Math.floor(pokemon.maxHP / 2)));
            pokemon.hp += healing;
            if (healing) messages.push(`${pokemon.name} hizo realidad su Deseo y recuperó ${healing} PS.`);
        }
    }
    if (pokemon.hp > 0 && (pokemon.ingrained || pokemon.aquaRing)) {
        const healing = Math.min(pokemon.maxHP - pokemon.hp, Math.max(1, Math.floor(pokemon.maxHP / 16)));
        pokemon.hp += healing;
        if (healing) messages.push(`${pokemon.name} recuperó ${healing} PS${pokemon.aquaRing ? ' con el Acua Aro' : ' por el Arraigo'}.`);
    }
    pokemon.protectedThisTurn = false;
    pokemon.enduringThisTurn = false;
    pokemon.lockOn = false;
    pokemon.damagedThisTurn = false;
    pokemon.powdered = false;
    const abilityMessage = endTurnAbility(pokemon, rng);
    if (abilityMessage) messages.push(abilityMessage);
    const healing = itemEndTurn(pokemon);
    messages.push(...fieldEndTurn(ctx.battleField, pokemon));
    if (healing) messages.push(`${pokemon.name} recuperó ${healing} PS con Restos.`);
    const berry = consumeBerry(pokemon);
    if (berry) messages.push(berry);
    if (pokemon.hp > 0 && pokemon.ability === 'Impulso' && changeStat(ctx, pokemon, 'spe', 1)) {
        ctx.playAbilityEffect?.(pokemon);
        messages.push(`¡Impulso aumentó la velocidad de ${pokemon.name}!`);
    }
}

// Aplica los efectos de final de turno y devuelve los mensajes para la UI.
export function applyEndOfTurnEffects(ctx) {
    const messages = [];
    for (const pokemon of [ctx.playerPokemon, ctx.enemyPokemon]) {
        applyEndOfTurnToPokemon(ctx, pokemon, messages);
    }
    messages.push(...tickField(ctx.battleField));
    return messages;
}
