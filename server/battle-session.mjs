import { POKEMON, APRENDIZAJE, MOVIMIENTOS_INICIALES } from '../src/data/species.mjs';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITIES, calculateStats, getBuild } from '../src/data/customization.mjs';
import { ITEMS } from '../src/data/items.mjs';
import { createField } from '../src/battle/field.mjs';
import { createHazards, entryHazards } from '../src/battle/hazards.mjs';
import { calculateModifiedStat } from '../src/battle/stat-calc.mjs';
import { moveHits } from '../src/battle/accuracy.mjs';
import { rollDamage } from '../src/battle/damage.mjs';
import { initialPP, STRUGGLE } from '../src/battle/pp.mjs';
import { changeStage, onAbilityEntry, resetOnSwitch } from '../src/data/abilities.mjs';
import { performStatusAwareMove, applyEndOfTurnEffects } from '../src/battle/turn-engine.mjs';

export const SIDES = ['player', 'enemy']; // player = anfitrión, enemy = invitado
export const otherSide = side => side === 'player' ? 'enemy' : 'player';

function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

// Reconstruye un Pokémon de batalla desde los datos mínimos que envía un cliente.
export function battlePokemonFromTeamData(data) {
    const species = POKEMON.find(p => p.name === data?.name);
    if (!species) throw new Error('Especie desconocida: ' + data?.name);
    const learnset = APRENDIZAJE[species.name] || [];
    const moveset = [...new Set((data.moveset || []).filter(key => MOVIMIENTOS[key] && learnset.includes(key)))].slice(0, 4);
    if (!moveset.length) moveset.push(...MOVIMIENTOS_INICIALES[species.name]);
    const source = { ...species, moveset, build: data.build ? JSON.parse(JSON.stringify(data.build)) : undefined };
    const build = getBuild(source);
    const abilities = ABILITIES[species.name] || [];
    if (!abilities.includes(build.ability)) build.ability = abilities[0];
    if (!ITEMS[build.item]) build.item = 'ninguno';
    const level = Number.isInteger(build.level) && build.level >= 1 && build.level <= 100 ? build.level : 50;
    build.level = level;
    const stats = calculateStats(source);
    return {
        ...species, speciesName: species.name, name: species.name, moveset,
        level, baseStats: { ...species.stats }, stats, maxHP: stats.hp, hp: stats.hp,
        status: null, statusTurns: 0, ability: build.ability, originalAbility: build.ability,
        originalType: species.type, item: build.item, itemUsed: false,
        pp: initialPP(moveset, MOVIMIENTOS),
        stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 }
    };
}

export function validateTeamData(team) {
    if (!Array.isArray(team) || !team.length || team.length > 6) return 'Tu equipo debe tener entre 1 y 6 Pokémon.';
    const names = team.map(p => p?.name);
    if (new Set(names).size !== names.length) return 'No se puede repetir Pokémon en el equipo.';
    for (const data of team) {
        if (!POKEMON.some(p => p.name === data?.name)) return 'Especie desconocida: ' + data?.name;
    }
    return null;
}

export class OnlineBattle {
    constructor(hostTeamData, guestTeamData, seed = (Math.random() * 0xFFFFFFFF) >>> 0) {
        this.teams = {
            player: hostTeamData.map(battlePokemonFromTeamData),
            enemy: guestTeamData.map(battlePokemonFromTeamData)
        };
        this.active = { player: 0, enemy: 0 };
        this.field = createField();
        this.hazards = createHazards();
        this.turn = 1;
        this.phase = 'action'; // action | switch | ended
        this.forcedSwitch = [];
        this.pending = {};
        this.winner = null;
        this.messages = [];
        this.random = mulberry32(seed);
        this.messages.push(...this.entry('player'), ...this.entry('enemy'));
    }

    activeMon(side) { return this.teams[side][this.active[side]]; }
    reserves(side) {
        return this.teams[side].map((p, index) => ({ p, index }))
            .filter(({ p, index }) => p.hp > 0 && index !== this.active[side]);
    }
    alive(side) { return this.teams[side].some(p => p.hp > 0); }

    entry(side) {
        const pokemon = this.activeMon(side), messages = [];
        messages.push(...entryHazards(this.hazards, side, pokemon, this.field));
        if (pokemon.hp > 0) {
            const message = onAbilityEntry(pokemon, this.activeMon(otherSide(side)), this.field);
            if (message) messages.push(message);
        }
        return messages;
    }

    makeContext() {
        const battle = this;
        const context = {
            playerPokemon: battle.activeMon('player'),
            enemyPokemon: battle.activeMon('enemy'),
            battleField: battle.field, hazards: battle.hazards,
            battleSettings: { showDamage: false },
            pendingPivot: null, random: battle.random,
            battleMessage: { text: '', setText(text) { this.text = text; } },
            getModifiedStat(mon, stat, critical = false, isDefending = false) {
                return calculateModifiedStat(mon, stat, { critical, isDefending, field: battle.field });
            },
            moveHits(move, attacker, defender) { return moveHits(move, attacker, defender, battle.random, battle.field); },
            calculateDamage(attacker, defender, move) {
                return rollDamage(attacker, defender, move, context.getModifiedStat.bind(context), battle.random, battle.field);
            },
            changeStatStage(mon, stat, amount, source = mon) { return changeStage(mon, stat, amount, source); },
            playConditionEffect() {}, playAbilityEffect() {}, playStageDifferences() {}, showDamageAbility() {},
            animateAttack() {}, playAttackEffect() {}, updateHPBars() {}, syncHazardDisplay() {}, syncFieldDisplay() {},
            hasReserve: side => battle.reserves(side).length > 0,
            gameAudio: { effect() {} }
        };
        return context;
    }

    submitAction(side, action) {
        if (this.phase === 'ended') return 'La batalla ya terminó.';
        if (this.phase === 'switch') {
            if (!this.forcedSwitch.includes(side)) return 'Espera a que el rival elija su Pokémon.';
            if (action?.type !== 'switch') return 'Debes elegir un Pokémon de reemplazo.';
            const choice = this.reserves(side).find(r => r.index === action.index);
            if (!choice) return 'Esa elección no es válida.';
            this.applySwitch(side, action.index);
            this.forcedSwitch = this.forcedSwitch.filter(s => s !== side);
            if (!this.forcedSwitch.length) { this.phase = 'action'; this.turn++; }
            return null;
        }
        if (this.pending[side]) return 'Ya elegiste tu acción de este turno.';
        if (action?.type === 'switch') {
            if (!this.reserves(side).some(r => r.index === action.index)) return 'Ese Pokémon no está en la reserva.';
        } else if (action?.type === 'move') {
            const active = this.activeMon(side);
            if (action.key !== 'esfuerzo' && !active.moveset.includes(action.key)) return 'Movimiento no válido.';
        } else {
            return 'Acción no válida.';
        }
        this.pending[side] = action;
        if (this.pending.player && this.pending.enemy) this.resolveTurn();
        return null;
    }

    applySwitch(side, index, out = this.messages) {
        const previous = this.activeMon(side);
        if (previous) {
            for (const foeTeam of SIDES) for (const foe of this.teams[foeTeam]) {
                if (foe.trappedBy === previous) foe.trappedBy = null;
            }
            resetOnSwitch(previous, null);
        }
        this.active[side] = index;
        out.push(`¡${this.activeMon(side).name} entra al combate!`);
        out.push(...entryHazards(this.hazards, side, this.activeMon(side), this.field));
        const opponent = this.activeMon(otherSide(side));
        const message = onAbilityEntry(this.activeMon(side), opponent.hp > 0 ? opponent : null, this.field);
        if (message) out.push(message);
    }

    moveOf(side, action) {
        if (action.key === 'esfuerzo') return { ...STRUGGLE };
        return { ...MOVIMIENTOS[action.key], key: action.key };
    }

    resolveTurn() {
        const messages = [];
        const actions = { ...this.pending };
        this.pending = {};

        for (const side of SIDES) {
            if (actions[side]?.type === 'switch') this.applySwitch(side, actions[side].index, messages);
        }

        const movers = SIDES.filter(side => actions[side]?.type === 'move').map(side => {
            const pokemon = this.activeMon(side), move = this.moveOf(side, actions[side]);
            return { side, pokemon, move,
                priority: move.prioridad ?? 0,
                speed: calculateModifiedStat(pokemon, 'spe', { field: this.field }),
                tie: this.random() };
        }).sort((a, b) => b.priority - a.priority || b.speed - a.speed || b.tie - a.tie);

        const context = this.makeContext();
        for (const { side, pokemon, move } of movers) {
            const defender = this.activeMon(otherSide(side));
            if (pokemon.hp <= 0 || defender.hp <= 0) continue;
            context.playerPokemon = this.activeMon('player');
            context.enemyPokemon = this.activeMon('enemy');
            performStatusAwareMove(context, move, pokemon, defender);
            if (context.battleMessage.text) messages.push(context.battleMessage.text);
            context.battleMessage.text = '';
        }

        const fainted = SIDES.filter(side => this.activeMon(side).hp <= 0);
        if (!fainted.length) {
            messages.push(...applyEndOfTurnEffects(context));
        } else {
            for (const side of fainted) messages.push(`¡${this.activeMon(side).name} se debilitó!`);
        }
        this.messages = messages;
        this.afterResolution();
    }

    afterResolution() {
        const dead = SIDES.filter(side => !this.alive(side));
        if (dead.length) {
            this.phase = 'ended';
            this.winner = dead.length === 2 ? 'draw' : otherSide(dead[0]);
            return;
        }
        const fainted = SIDES.filter(side => this.activeMon(side).hp <= 0);
        if (fainted.length) {
            this.phase = 'switch';
            this.forcedSwitch = fainted.filter(side => this.reserves(side).length > 0);
            if (!this.forcedSwitch.length) this.phase = 'action';
            return;
        }
        this.turn++;
    }

    publicMon(pokemon, exact) {
        const percent = Math.max(0, Math.round(pokemon.hp / pokemon.maxHP * 100));
        return {
            name: pokemon.name, speciesName: pokemon.speciesName, level: pokemon.level, type: pokemon.type,
            status: pokemon.status,
            hp: exact ? pokemon.hp : undefined, maxHP: pokemon.maxHP, hpPercent: percent,
            moveset: pokemon.moveset,
            ...(exact ? { pp: { ...pokemon.pp } } : {})
        };
    }

    snapshotFor(side) {
        const foeSide = otherSide(side);
        return {
            phase: this.phase,
            turn: this.turn,
            winner: this.winner === 'draw' ? 'draw' : this.winner === side ? 'you' : this.winner ? 'foe' : null,
            messages: this.messages,
            mustSwitch: this.phase === 'switch' && this.forcedSwitch.includes(side),
            waitingFor: SIDES.filter(s => !(this.pending[s] ?? (this.phase === 'switch' && !this.forcedSwitch.includes(s)))),
            you: {
                active: this.publicMon(this.activeMon(side), true),
                team: this.teams[side].map((p, index) => ({
                    index, name: p.name, speciesName: p.speciesName, hp: p.hp, maxHP: p.maxHP,
                    status: p.status, active: index === this.active[side]
                }))
            },
            foe: {
                active: this.publicMon(this.activeMon(foeSide), false),
                team: this.teams[foeSide].map((p, index) => ({
                    index, name: p.name, speciesName: p.speciesName,
                    hpPercent: Math.max(0, Math.round(p.hp / p.maxHP * 100)),
                    status: p.hp > 0 ? p.status : 'debilitado', active: index === this.active[foeSide]
                }))
            }
        };
    }
}
