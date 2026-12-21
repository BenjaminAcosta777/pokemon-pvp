import { createField, setField, fieldStat, fieldBlocksStatus, fieldBlocksPriority, fieldEndTurn, tickField } from './field.mjs';
import { createHazards, addHazard, clearHazards, entryHazards, otherSide } from './hazards.mjs';
import { onAbilityEntry, absorbMove, applyBattleStatus, afterContact, resetOnSwitch, changeStage, endTurnAbility } from '../data/abilities.mjs';
import { STATUS_MOVES, beforeAction, checkConfusion, confuse, residualDamage } from '../data/status.mjs';
import { applyIncomingDamage, itemEndTurn, consumeBerry, itemStat, removeHeldItem, ITEMS } from '../data/items.mjs';
import { rollDamage, damageValues } from './damage.mjs';
import { moveHits } from './accuracy.mjs';
import { availablePP, spendPP, STRUGGLE } from './pp.mjs';
import { transformPokemon } from './transform.mjs';

const SPREAD = new Set(['terremoto', 'surf', 'avalancha', 'ventisca', 'chispazo', 'aireAfilado', 'ondaIgnea', 'ondaToxica', 'meteoros', 'vientoHielo', 'disparoDemora', 'burbuja']);
const ALL_ADJACENT = new Set(['terremoto', 'surf', 'ondaToxica']);
export function doubleTargetMode(move) {
    if (move.objetivo === 'usuario' || move.healFraction || ['descanso', 'recuperacion'].includes(move.key)) return 'self';
    if (move.fieldEffect || move.hazard || move.removeHazards === 'both') return 'field';
    if (SPREAD.has(move.key)) return ALL_ADJACENT.has(move.key) ? 'adjacent' : 'spread';
    return 'foe';
}
export const otherTeam = side => side === 'player' ? 'enemy' : 'player';
export function createDoubles(player, enemy) {
    return { teams: { player, enemy }, active: { player: [0, 1], enemy: [0, 1] },
        field: createField(), hazards: createHazards(), turn: 1 };
}
export function activeAt(state, side, slot) {
    const index = state.active[side][slot];
    return index == null ? null : state.teams[side][index] ?? null;
}
export function livingSlots(state, side) {
    return [0, 1].filter(slot => (activeAt(state, side, slot)?.hp ?? 0) > 0);
}
export function reserves(state, side) {
    return state.teams[side].map((p, index) => ({ p, index }))
        .filter(({ p, index }) => p.hp > 0 && !state.active[side].includes(index));
}
export function doubleStat(field, pokemon, stat, critical = false, defending = false) {
    let stage = pokemon.stages?.[stat] ?? 0;
    if (critical && ((defending && stage > 0) || (!defending && stage < 0))) stage = 0;
    let value = Math.floor(pokemon.stats[stat] * (stage >= 0 ? (2+stage)/2 : 2/(2-stage)));
    if (stat === 'spe' && pokemon.status === 'paralisis') value = Math.floor(value/2);
    if (stat === 'atk' && pokemon.status === 'quemadura' && pokemon.ability !== 'Agallas') value = Math.floor(value/2);
    if (stat === 'atk' && pokemon.ability === 'Agallas' && pokemon.status) value = Math.floor(value*1.5);
    return Math.max(1, Math.floor(value * fieldStat(field, pokemon, stat) * itemStat(pokemon, stat)));
}
export function doubleMoves(pokemon, catalog) {
    const moves = (pokemon.moveset ?? []).filter(key => catalog[key] && availablePP(pokemon, key) > 0)
        .map(key => ({ ...catalog[key], key }));
    return moves.length ? moves : [STRUGGLE];
}
export function doubleTargets(state, side, slot, move, chosen) {
    const mode = doubleTargetMode(move), foe = otherTeam(side);
    if (mode === 'self' || mode === 'field') return [];
    const enemies = livingSlots(state, foe).map(s => ({ side: foe, slot: s }));
    if (mode === 'spread') return enemies;
    if (mode === 'adjacent') return [...enemies, ...livingSlots(state, side).filter(s => s !== slot).map(s => ({ side, slot: s }))];
    const allies = livingSlots(state, side).filter(s => s !== slot).map(s => ({ side, slot: s }));
    const valid = [...enemies, ...allies].find(t => t.side === chosen?.side && t.slot === chosen?.slot);
    return valid ? [valid] : enemies.slice(0, 1);
}
export function orderDoubles(state, actions, random = Math.random) {
    return actions.map(action => {
        const p = activeAt(state, action.side, action.slot);
        const move = action.move;
        return { ...action, actorIndex: state.active[action.side][action.slot],
            priority: action.switchTo != null ? 6 : move?.prioridad ?? 0,
            speed: p ? doubleStat(state.field, p, 'spe') : 0, tie: random() };
    }).sort((a, b) => b.priority-a.priority || b.speed-a.speed || b.tie-a.tie);
}
export function doubleEntry(state, side, slot) {
    const p = activeAt(state, side, slot), messages = [];
    if (!p || p.hp <= 0) return messages;
    messages.push(...entryHazards(state.hazards, side, p, state.field));
    const opponents = livingSlots(state, otherTeam(side)).map(s => activeAt(state, otherTeam(side), s));
    if (p.hp > 0) {
        const message = onAbilityEntry(p, opponents[0], state.field);
        if (message) messages.push(message);
        if (p.ability === 'Intimidación') {
            for (const other of opponents.slice(1)) changeStage(other, 'atk', -1, p);
            messages.push(`¡${p.name} activó Intimidación!`);
        }
        const berry = consumeBerry(p);
        if (berry) messages.push(berry);
    }
    return messages;
}
export function switchDouble(state, side, slot, index) {
    if (!reserves(state, side).some(r => r.index === index)) return [];
    const previous = activeAt(state, side, slot);
    if (previous) {
        for (const foe of state.teams[otherTeam(side)]) if (foe.trappedBy === previous) foe.trappedBy = null;
        resetOnSwitch(previous, null);
    }
    state.active[side][slot] = index;
    const incoming = activeAt(state, side, slot);
    return [`¡${incoming.name} entra al combate!`, ...doubleEntry(state, side, slot)];
}
function changeStages(p, changes, source) {
    for (const [stat, amount] of Object.entries(changes ?? {})) {
        changeStage(p, stat, amount, source);
    }
}
export function resolveDoubleAction(state, action, random = Math.random) {
    state.abilityEvents = [];
    state.hitEvents = [];
    const { side, slot, move } = action, p = activeAt(state, side, slot), messages = [];
    if (!p || p.hp <= 0 || state.active[side][slot] !== action.actorIndex) return messages;
    if (action.switchTo != null) return switchDouble(state, side, slot, action.switchTo);
    if (!move) return messages;
    const before = beforeAction(p, random);
    if (before.message) messages.push(before.message);
    if (!before.canAct || p.flinched) { p.flinched = false; return messages; }
    const confusion = checkConfusion(p, random);
    if (confusion.hurt) {
        const damage = Math.max(1, Math.floor((2*p.level/5+2)*40*doubleStat(state.field,p,'atk')/doubleStat(state.field,p,'def')/50+2));
        p.hp = Math.max(0, p.hp-damage);
        return [...messages, `¡${p.name} se hirió por confusión!`];
    }
    const pressure = doubleTargets(state, side, slot, move, action.target)
        .filter(t => t.side !== side && activeAt(state, t.side, t.slot)?.ability === 'Presión').length;
    if (!spendPP(p, move.key, 1 + pressure)) return messages;
    if (ITEMS[p.item]?.choice && move.key !== 'esfuerzo') p.choiceMove = move.key;
    messages.push(`¡${p.name} usó ${move.nombre}!`);
    if (move.fieldEffect) { const m = setField(state.field, ...move.fieldEffect); if (m) messages.push(m); return messages; }
    if (move.hazard) { addHazard(state.hazards, otherTeam(side), move.hazard); return messages; }
    if (move.removeHazards === 'both') { clearHazards(state.hazards); return messages; }
    if (move.efecto === 'estadistica' && move.objetivo === 'usuario') { changeStages(p, move.cambios, p); return messages; }
    if (move.healFraction || move.key === 'recuperacion') {
        p.hp = Math.min(p.maxHP, p.hp + Math.max(1, Math.floor(p.maxHP*(move.healFraction ?? .5))));
        return messages;
    }
    if (move.key === 'descanso') {
        if (p.hp < p.maxHP && !['Espíritu Vital', 'Insomnio'].includes(p.ability) && !fieldBlocksStatus(state.field, p, 'sueno')) {
            p.hp = p.maxHP; p.status = 'sueno'; p.statusTurns = 2;
        }
        return messages;
    }
    if (move.key === 'salpicadura') return [...messages, '¡No ocurrió nada!'];
    if (doubleTargetMode(move) === 'self') return messages;
    const targets = doubleTargets(state, side, slot, move, action.target);
    let connected = false, dealtDamage = false;
    for (const target of targets) {
        const d = activeAt(state, target.side, target.slot);
        if (!d || d.hp <= 0 || fieldBlocksPriority(state.field, d, move)) continue;
        if (!moveHits(move, p, d, random, state.field)) { messages.push(`¡${p.name} falló!`); continue; }
        if (move.key === 'transformacion') {
            messages.push(transformPokemon(p, d) ? `¡${p.name} se transformó en ${d.name}!` : '¡Transformación no tuvo efecto!');
            continue;
        }
        if (absorbMove(d, move)) { messages.push(`¡${d.name} activó ${d.ability}!`); continue; }
        connected = true;
        if (move.parting) {
            changeStages(d, { atk: -1, spa: -1 }, p);
            continue;
        }
        if (move.efecto === 'estadistica') { changeStages(d, move.cambios, p); continue; }
        const status = STATUS_MOVES[move.key];
        if (!move.poder && status) { applyBattleStatus(d, status.status, p, state.field); continue; }
        if (move.efecto === 'confusion') { confuse(d, random); continue; }
        if (!move.poder) continue;
        const getStat = (mon, stat, crit, def) => doubleStat(state.field, mon, stat, crit, def);
        const hit = rollDamage(p, d, move, getStat, random, state.field);
        if (hit.critical && hit.damage > 0 && p.ability === 'Francotirador')
            state.abilityEvents.push({ side, slot, ability: p.ability });
        const amount = Math.floor(hit.damage * (targets.length > 1 ? .75 : 1));
        const incoming = applyIncomingDamage(d, amount);
        if (incoming.ability) state.abilityEvents.push({ side: target.side, slot: target.slot, ability: incoming.ability });
        const loss = Math.min(d.hp, incoming.damage);
        d.hp -= loss;
        if (loss > 0) state.hitEvents.push({ side: target.side, slot: target.slot,
            critical: hit.critical, effective: hit.effectiveness > 1 });
        if (incoming.message) messages.push(incoming.message);
        if (hit.critical && loss) messages.push('¡Golpe crítico!');
        if (hit.effectiveness > 1 && loss) messages.push('¡Es supereficaz!');
        if (!loss) continue;
        dealtDamage = true;
        if (move.key === 'desarme' && d.hp > 0) {
            const removed = removeHeldItem(d);
            if (removed.ability) state.abilityEvents.push({ side: target.side, slot: target.slot, ability: removed.ability });
            if (removed.message) messages.push(removed.message);
        }
        for (const [mon, ability] of afterContact(p, d, move, state.field))
            messages.push(`¡${mon.name} activó ${ability}!`);
        if (status && random()*100 < status.chance) applyBattleStatus(d, status.status, p, state.field);
        if (move.confusionChance && random()*100 < move.confusionChance) confuse(d, random);
        if (move.retroceso && random()*100 < move.retroceso) d.flinched = true;
        if (move.bajaDefensa && random()*100 < move.bajaDefensa) changeStages(d, { def: -1 }, p);
        if (move.bajaDefensaEspecial && random()*100 < move.bajaDefensaEspecial)
            changeStages(d, { spd: -(move.etapasDefensaEspecial ?? 1) }, p);
        if (move.bajaVelocidad && random()*100 < move.bajaVelocidad) changeStages(d, { spe: -1 }, p);
        if (move.drainFraction && p.hp > 0) p.hp = Math.min(p.maxHP, p.hp + Math.max(1, Math.floor(loss*move.drainFraction)));
        if (move.recoilFraction && !['Cabeza Roca', 'Muro Mágico'].includes(p.ability)) p.hp = Math.max(0, p.hp-Math.max(1, Math.floor(loss*move.recoilFraction)));
        const berry = consumeBerry(d); if (berry) messages.push(berry);
    }
    if (move.removeHazards === 'own' && connected) clearHazards(state.hazards, side);
    if (dealtDamage && p.hp > 0 && move.cambiosPropios) changeStages(p, move.cambiosPropios, p);
    if (dealtDamage && p.hp > 0 && move.subirTodo && random()*100 < move.subirTodo)
        changeStages(p, { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 }, p);
    if (move.pivot && connected && p.hp > 0 && reserves(state, side).length)
        state.pendingPivot = { side, slot };
    if (move.subeVelocidad && random()*100 < move.subeVelocidad) changeStages(p, { spe: 1 }, p);
    if (move.subeAtaque && random()*100 < move.subeAtaque) changeStages(p, { atk: 1 }, p);
    if (dealtDamage && move.subeDefensa && random()*100 < move.subeDefensa) changeStages(p, { def: 1 }, p);
    if (p.item === 'vidasfera' && p.hp > 0 && p.ability !== 'Muro Mágico' && move.key !== 'esfuerzo') p.hp = Math.max(0, p.hp-Math.max(1, Math.floor(p.maxHP/10)));
    const berry = consumeBerry(p); if (berry) messages.push(berry);
    return messages;
}
export function finishDoublesTurn(state) {
    const messages = [];
    for (const side of ['player', 'enemy']) for (const slot of livingSlots(state, side)) {
        const p = activeAt(state, side, slot);
        p.flinched = false;
        if (p.disabledTurns > 0) p.disabledTurns--;
        const damage = residualDamage(p);
        if (damage) { p.hp = Math.max(0, p.hp-damage); messages.push(`${p.name} perdió ${damage} PS.`); }
        const abilityMessage = endTurnAbility(p);
        if (abilityMessage) messages.push(abilityMessage);
        itemEndTurn(p);
        messages.push(...fieldEndTurn(state.field, p));
        if (p.hp > 0 && p.ability === 'Impulso') changeStages(p, { spe: 1 }, p);
        const berry = consumeBerry(p); if (berry) messages.push(berry);
    }
    messages.push(...tickField(state.field));
    state.turn++;
    return messages;
}
export function chooseDoubleAI(state, slot, catalog, random = Math.random, difficulty = 'hard') {
    const side = 'enemy', p = activeAt(state, side, slot);
    const moves = doubleMoves(p, catalog);
    const foes = livingSlots(state, 'player');
    if (difficulty === 'easy' || (difficulty === 'normal' && random() < 0.2)) {
        const move = moves[Math.floor(random() * moves.length)] ?? moves[0];
        const target = doubleTargetMode(move) === 'foe' && foes.length
            ? { side: 'player', slot: foes[Math.floor(random() * foes.length)] }
            : null;
        return { side, slot, move, target };
    }
    let best = null, bestScore = -Infinity;
    for (const move of moves) {
        const options = doubleTargetMode(move) === 'foe' ? foes.map(s => ({ side: 'player', slot: s })) : [null];
        for (const target of options) {
            let score = random()*4;
            for (const t of doubleTargets(state, side, slot, move, target)) {
                const d = activeAt(state, t.side, t.slot);
                if (!move.poder) { if (t.side === 'player' && STATUS_MOVES[move.key] && !d.status) score += 15; continue; }
                const damage = damageValues(p, d, move, (mon, stat, crit, def) => doubleStat(state.field, mon, stat, crit, def), { field: state.field }).damage;
                score += (t.side === side ? -1 : 1) * (damage >= d.hp ? 200 : damage);
            }
            if (score > bestScore) { bestScore = score; best = { side, slot, move, target }; }
        }
    }
    return best ?? { side, slot, move: moves[0] };
}
