import { createField, tickField } from './field.mjs';
import { createHazards, entryHazards } from './hazards.mjs';
import { onAbilityEntry, resetOnSwitch, changeStage, damageAbilityTriggers } from '../data/abilities.mjs';
import { STATUS_MOVES } from '../data/status.mjs';
import { consumeBerry } from '../data/items.mjs';
import { rollDamage, damageValues } from './damage.mjs';
import { moveHits } from './accuracy.mjs';
import { availablePP, STRUGGLE } from './pp.mjs';
import { calculateModifiedStat } from './stat-calc.mjs';
import { beginMoveAction, performMoveOnTarget, applyEndOfTurnToPokemon } from './turn-engine.mjs';

const SPREAD = new Set(['terremoto', 'surf', 'avalancha', 'ventisca', 'chispazo', 'aireAfilado', 'ondaIgnea', 'ondaToxica', 'meteoros', 'vientoHielo', 'disparoDemora', 'burbuja']);
const ALL_ADJACENT = new Set(['terremoto', 'surf', 'ondaToxica', 'chispazo', 'estallido']);
const SELF_MOVES = new Set(['proteccion', 'aguante', 'fijarBlanco', 'curaEstado', 'descanso', 'recuperacion']);

export function doubleTargetMode(move, attacker = null) {
    if (move.objetivo === 'usuario' || move.healFraction || SELF_MOVES.has(move.key)) return 'self';
    if (move.efecto === 'tambor' || move.cantoMortal) return 'self';
    if (move.pivot && !move.poder) return 'self';
    if (move.efecto === 'maldicion' && !attacker?.type?.split(' / ').includes('Fantasma')) return 'self';
    if (move.fieldEffect || move.hazard || move.removeHazards === 'both') return 'field';
    if (move.hitsAllAdjacent || ALL_ADJACENT.has(move.key)) return 'adjacent';
    if (move.hitsAllFoes || SPREAD.has(move.key)) return 'spread';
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
    return calculateModifiedStat(pokemon, stat, { critical, isDefending: defending, field });
}
export function doubleMoves(pokemon, catalog) {
    const moves = (pokemon.moveset ?? []).filter(key => catalog[key] && availablePP(pokemon, key) > 0)
        .map(key => ({ ...catalog[key], key }));
    return moves.length ? moves : [STRUGGLE];
}
export function doubleTargets(state, side, slot, move, chosen) {
    const mode = doubleTargetMode(move, activeAt(state, side, slot)), foe = otherTeam(side);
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
        const originalAbility = p.ability;
        const message = onAbilityEntry(p, opponents, state.field);
        if (message) messages.push(message);
        if (originalAbility === 'Intimidación' && opponents.length) messages.push(`¡${p.name} activó Intimidación!`);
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

function positionOf(state, pokemon) {
    for (const side of ['player', 'enemy']) for (const slot of [0, 1]) {
        if (activeAt(state, side, slot) === pokemon) return { side, slot };
    }
    return null;
}

function makeDoubleContext(state, side, slot, attacker, defender, random, spreadFactor = 1) {
    const context = {
        playerPokemon: side === 'player' ? attacker : activeAt(state, 'player', livingSlots(state, 'player')[0] ?? 0),
        enemyPokemon: defender,
        battleField: state.field, hazards: state.hazards,
        battleSettings: state.battleSettings ?? { showDamage: false },
        pendingPivot: null, random, announceMove: false,
        battleMessage: { text: '', setText(text) { this.text = text; } },
        hitResult: null,
        moveHits(usedMove, a, d, rng = random, field = state.field) {
            return moveHits(usedMove, a, d, rng, field);
        },
        getModifiedStat(mon, stat, critical = false, isDefending = false) {
            return calculateModifiedStat(mon, stat, { critical, isDefending, field: state.field });
        },
        calculateDamage(a, d, usedMove) {
            const getStat = (mon, stat, critical, isDefending) =>
                calculateModifiedStat(mon, stat, { critical, isDefending, field: state.field });
            const result = rollDamage(a, d, usedMove, getStat, random, state.field);
            context.hitResult = { ...result, damage: Math.floor(result.damage * spreadFactor) };
            return context.hitResult;
        },
        changeStatStage(mon, stat, amount, source = mon) {
            return changeStage(mon, stat, amount, source);
        },
        playConditionEffect() {}, playStageDifferences() {},
        playAbilityEffect(mon, ability) {
            const position = positionOf(state, mon);
            if (position) state.abilityEvents.push({ ...position, ability: ability ?? mon.ability });
        },
        showDamageAbility(mon, incoming) {
            if (incoming?.ability) context.playAbilityEffect(mon, incoming.ability);
        },
        animateAttack() {}, playAttackEffect() {}, updateHPBars() {}, syncHazardDisplay() {}, syncFieldDisplay() {},
        hasReserve: s => reserves(state, s).length > 0,
        gameAudio: { effect() {} }
    };
    return context;
}

function flushMessage(context, messages) {
    const text = context.battleMessage.text;
    if (text) messages.push(text);
}

export function resolveDoubleAction(state, action, random = Math.random) {
    state.abilityEvents = [];
    state.hitEvents = [];
    const { side, slot, move } = action, p = activeAt(state, side, slot), messages = [];
    if (!p || p.hp <= 0 || state.active[side][slot] !== action.actorIndex) return messages;
    if (action.switchTo != null) return switchDouble(state, side, slot, action.switchTo);
    if (!move) return messages;

    const mode = doubleTargetMode(move, p);
    let targets = mode === 'self' || mode === 'field' ? [] : doubleTargets(state, side, slot, move, action.target);
    const pressure = targets.filter(t => t.side !== side && activeAt(state, t.side, t.slot)?.ability === 'Presión').length;
    const fallbackFoe = livingSlots(state, otherTeam(side))[0];
    const fallbackDefender = fallbackFoe != null ? activeAt(state, otherTeam(side), fallbackFoe) : p;
    const base = makeDoubleContext(state, side, slot, p, fallbackDefender, random);
    if (!beginMoveAction(base, move, p, mode === 'self' || mode === 'field' ? 1 : 1 + pressure)) {
        flushMessage(base, messages);
        return messages;
    }
    messages.push(`¡${p.name} usó ${move.nombre}!`);

    if (move.cantoMortal) {
        for (const targetSide of ['player', 'enemy']) for (const targetSlot of livingSlots(state, targetSide)) {
            activeAt(state, targetSide, targetSlot).perishTurns = 3;
        }
        messages.push('¡Un canto mortal resonó! Todos los Pokémon caerán en 3 turnos.');
        return messages;
    }

    if (!targets.length) {
        if (fallbackFoe != null) targets = [{ side: otherTeam(side), slot: fallbackFoe }];
        else targets = [{ side, slot }];
    }
    const spreadFactor = targets.length > 1 ? .75 : 1;

    for (const target of targets) {
        const defender = activeAt(state, target.side, target.slot);
        if (!defender || defender.hp <= 0) continue;
        const hpBefore = defender.hp;
        const context = makeDoubleContext(state, side, slot, p, defender, random, spreadFactor);
        performMoveOnTarget(context, move, p, defender);
        flushMessage(context, messages);
        if (context.pendingPivot != null) state.pendingPivot = { side, slot };
        if (context.hitResult && defender.hp < hpBefore) {
            const result = context.hitResult;
            state.hitEvents.push({ side: target.side, slot: target.slot,
                critical: result.critical, effective: result.effectiveness > 1 });
            if (result.critical && result.damage > 0 && p.ability === 'Francotirador')
                state.abilityEvents.push({ side, slot, ability: p.ability });
            if (result.damage > 0) {
                for (const [mon, ability] of damageAbilityTriggers(p, defender, move, state.field)) {
                    const position = positionOf(state, mon);
                    if (position) state.abilityEvents.push({ ...position, ability });
                }
            }
        }
    }
    return messages;
}

export function finishDoublesTurn(state, random = Math.random) {
    const messages = [];
    const context = {
        battleField: state.field, hazards: state.hazards, random,
        changeStatStage(mon, stat, amount, source = mon) { return changeStage(mon, stat, amount, source); },
        playConditionEffect() {}, playAbilityEffect() {}
    };
    for (const side of ['player', 'enemy']) for (const slot of livingSlots(state, side)) {
        applyEndOfTurnToPokemon(context, activeAt(state, side, slot), messages);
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
        const target = doubleTargetMode(move, p) === 'foe' && foes.length
            ? { side: 'player', slot: foes[Math.floor(random() * foes.length)] }
            : null;
        return { side, slot, move, target };
    }
    let best = null, bestScore = -Infinity;
    for (const move of moves) {
        const options = doubleTargetMode(move, p) === 'foe' ? foes.map(s => ({ side: 'player', slot: s })) : [null];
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
