import { getTypeEffectiveness } from '../data/types.js';
import { STATUS, STATUS_MOVES, beforeAction, residualDamage, confuse, checkConfusion } from '../data/status.mjs';
import { ITEMS, applyIncomingDamage, itemEndTurn, consumeBerry, removeHeldItem } from '../data/items.mjs';
import { endTurnAbility, absorbMove, applyBattleStatus, afterContact, changeStage } from '../data/abilities.mjs';
import { HAZARDS, addHazard, clearHazards, otherSide } from './hazards.mjs';
import { setField, fieldBlocksStatus, fieldBlocksPriority, fieldEndTurn, tickField } from './field.mjs';
import { spendPP } from './pp.mjs';
import { transformPokemon } from './transform.mjs';
import { moveSound } from '../audio.mjs';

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
const appendMessage = (ctx, text) => setMessage(ctx, ctx.battleMessage.text + '\n' + text);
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

    if (!move.poder || move.poder <= 0) return;

    if (!ctx.moveHits(move, attacker, defender)) {
        setMessage(ctx, '¡El ataque de ' + attacker.name + ' falló!');
        return;
    }

    const result = ctx.calculateDamage(attacker, defender, move);

    if (result.effectiveness === 0) {
        setMessage(ctx, attacker.name + ' usó ' + move.nombre +
            ', ¡pero no afecta a ' + defender.name + '!');
        return;
    }

    const incoming = applyIncomingDamage(defender, result.damage);
    ctx.showDamageAbility?.(defender, incoming, move);
    defender.itemTriggerMessage = incoming.message;
    defender.hp = Math.max(0, defender.hp - incoming.damage);

    let effectivenessText = '';
    if (result.effectiveness > 1) effectivenessText = ' ¡Es supereficaz!';
    else if (result.effectiveness < 1) effectivenessText = ' No es muy eficaz...';
    if (result.critical) effectivenessText += ' ¡Golpe crítico!';

    setMessage(ctx, attacker.name + ' usó ' + move.nombre + '!' + effectivenessText);
    ctx.updateHPBars?.();
}

export function performStatusAwareMove(ctx, move, attacker, defender) {
    if (!move || attacker.hp <= 0) return;
    const rng = ctx.random ?? Math.random;

    if (attacker.flinched) {
        attacker.flinched = false;
        setMessage(ctx, '¡' + attacker.name + ' retrocedió!');
        return;
    }

    if (attacker.disabledTurns > 0 && attacker.disabledMove === move.key) {
        setMessage(ctx, '¡' + move.nombre + ' está inutilizado!');
        return;
    }

    const action = beforeAction(attacker, rng);
    if (!action.canAct) {
        ctx.playConditionEffect?.(attacker, attacker.status);
        setMessage(ctx, action.message);
        ctx.updateHPBars?.();
        return;
    }

    const confusion = checkConfusion(attacker, rng);
    if (confusion.hurt) {
        const attack = ctx.getModifiedStat(attacker, 'atk');
        const defense = ctx.getModifiedStat(attacker, 'def');
        const damage = Math.max(1, Math.floor((Math.floor((2 * attacker.level / 5 + 2) * 40 * attack / defense / 50) + 2) * (85 + Math.floor(rng() * 16)) / 100));
        attacker.hp = Math.max(0, attacker.hp - damage);
        setMessage(ctx, confusion.message + ' ¡Se hirió a sí mismo!');
        ctx.updateHPBars?.();
        return;
    }

    if (!spendPP(attacker, move.key, !move.healFraction && move.key !== 'descanso' && defender.ability === 'Presión' ? 2 : 1)) return;
    if (ITEMS[attacker.item]?.choice && move.key !== 'esfuerzo') attacker.choiceMove = move.key;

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

    if (move.fieldEffect) {
        const message = setField(ctx.battleField, ...move.fieldEffect);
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
        if (confused) ctx.playConditionEffect?.(defender, 'confusion');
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

    const effect = STATUS_MOVES[move.key];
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

    const previousHP = defender.hp;
    resolveMoveEffect(ctx, move, attacker, defender);

    if (defender.itemTriggerMessage) {
        appendMessage(ctx, defender.itemTriggerMessage);
        defender.itemTriggerMessage = '';
    }

    if (defender.hp < previousHP) {
        if (move.key === 'desarme' && defender.hp > 0) {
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
        if (move.removeHazards === 'own' && attacker.hp > 0 && clearHazards(ctx.hazards, side)) {
            appendMessage(ctx, '¡Se retiraron las trampas del campo propio!');
            ctx.syncHazardDisplay?.();
        }
        if (move.drainFraction && attacker.hp > 0) {
            const healing = Math.min(attacker.maxHP - attacker.hp, Math.max(1, Math.floor((previousHP - defender.hp) * move.drainFraction)));
            attacker.hp += healing;
            if (healing) appendMessage(ctx, '¡' + attacker.name + ' recuperó ' + healing + ' PS!');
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
        }
        if (move.bajaDefensa && defender.hp > 0 && rng() * 100 < move.bajaDefensa) {
            changeStat(ctx, defender, 'def', -1, attacker);
        }
        if (move.bajaDefensaEspecial && defender.hp > 0 && rng() * 100 < move.bajaDefensaEspecial) {
            changeStat(ctx, defender, 'spd', -(move.etapasDefensaEspecial ?? 1), attacker);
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
        if (move.subeAtaque && rng() * 100 < move.subeAtaque) {
            changeStat(ctx, attacker, 'atk', 1);
        }
        if (move.retroceso && defender.hp > 0 &&
            !['Fuerza Mental', 'Foco interno'].includes(defender.ability) &&
            rng() * 100 < move.retroceso) defender.flinched = true;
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

// Aplica los efectos de final de turno y devuelve los mensajes para la UI.
export function applyEndOfTurnEffects(ctx) {
    const messages = [];
    const rng = ctx.random ?? Math.random;

    for (const pokemon of [ctx.playerPokemon, ctx.enemyPokemon]) {
        pokemon.flinched = false;
        if (pokemon.disabledTurns > 0) pokemon.disabledTurns--;
        const damage = residualDamage(pokemon);
        if (damage) {
            ctx.playConditionEffect?.(pokemon, pokemon.status);
            pokemon.hp = Math.max(0, pokemon.hp - damage);
            messages.push(`${pokemon.name} perdió ${damage} PS por ${STATUS[pokemon.status].label.toLowerCase()}.`);
        }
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

    messages.push(...tickField(ctx.battleField));
    return messages;
}
