import Phaser from 'phaser';
import { getBuild, getLevel, calculateStats, displayName } from '../data/customization.mjs';
import { rollDamage } from './damage.mjs';
import { MOVIMIENTOS } from '../data/moves.js';
import { initialPP } from './pp.mjs';
import { fieldStat } from './field.mjs';
import { damageAbilityTriggers, changeStage } from '../data/abilities.mjs';
import { impactDelay } from './attack-effects.mjs';
import { itemStat } from '../data/items.mjs';
export const withBattleStats = Base => class extends Base {
createBattlePokemon(pokemon, levelOverride) {
    if (levelOverride) pokemon = { ...pokemon, build: { ...getBuild(pokemon), level: levelOverride } };
    const baseStats = { ...pokemon.stats };
    const stats = calculateStats(pokemon);
    const maxHP = stats.hp;
    const ability = getBuild(pokemon).ability;

    return {
        ...pokemon,
        speciesName: pokemon.name,
        name: displayName(pokemon),
        level: getLevel(pokemon),
        baseStats,
        stats,
        maxHP,
        hp: maxHP,
        status: null,
        statusTurns: 0,
        ability,
        item: getBuild(pokemon).item ?? 'ninguno',
        itemUsed: false,
        originalAbility: ability,
        originalType: pokemon.type,
        pp: initialPP(pokemon.moveset, MOVIMIENTOS),
        stages: {
            atk: 0,
            def: 0,
            spa: 0,
            spd: 0,
            spe: 0,
            accuracy: 0,
            evasion: 0
        }
    };
}


changeStatStage(pokemon, stat, amount, source = pokemon) {
    const applied = changeStage(pokemon, stat, amount, source);
    if (applied) this.playStatChangeEffect?.(pokemon, applied);
    return applied;
}


getModifiedStat(pokemon, stat, critical = false, isDefending = false) {
    const baseStat = pokemon.stats[stat];

    if (baseStat === undefined) return 1;

    let stage = pokemon.stages?.[stat] ?? 0;

    // Los críticos ignoran ciertas modificaciones.
    if (critical) {
        if (isDefending && stage > 0) {
            stage = 0;
        } else if (!isDefending && stage < 0) {
            stage = 0;
        }
    }

    // Multiplicadores oficiales de las etapas.
    const numerator = stage >= 0 ? 2 + stage : 2;
    const denominator = stage >= 0 ? 2 : 2 - stage;

    let value = Math.floor(baseStat * numerator / denominator);
    if (pokemon.ability === 'Pies rápidos' && pokemon.status && stat === 'spe') value = Math.floor(value * 1.5);
    else if (pokemon.status === 'paralisis' && stat === 'spe') value = Math.floor(value / 2);
    if (pokemon.ability === 'Agallas' && pokemon.status && stat === 'atk') value = Math.floor(value * 1.5);
    else if (pokemon.status === 'quemadura' && stat === 'atk') value = Math.floor(value / 2);
    return Math.max(1, Math.floor(value * fieldStat(this.battleField, pokemon, stat) * itemStat(pokemon, stat)));
}



    calculateDamage(attacker, defender, move) {
        const result = rollDamage(attacker, defender, move, this.getModifiedStat.bind(this), Math.random, this.battleField);
        if (result.critical && result.damage > 0 && attacker.ability === 'Francotirador')
            this.playAbilityEffect?.(attacker, attacker.ability);
        if (result.damage > 0) {
            for (const [pokemon, ability] of damageAbilityTriggers(attacker, defender, move, this.battleField))
                this.playAbilityEffect?.(pokemon, ability);
        }
        if (result.damage > 0) this.time.delayedCall(this.motionEnabled() ? impactDelay(move) : 0, () => {
            this.gameAudio?.effect(result.critical ? 'critical' : result.effectiveness > 1 ? 'effective' : 'hit');
            this.playImpactEffect?.(defender, move.tipo, result.critical, result.effectiveness > 1, move);
        });
        return result;
}



};
