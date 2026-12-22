import { getBuild, getLevel, calculateStats, displayName } from '../data/customization.mjs';
import { rollDamage } from './damage.mjs';
import { MOVIMIENTOS } from '../data/moves.js';
import { initialPP } from './pp.mjs';
import { fieldStat } from './field.mjs';
import { damageAbilityTriggers, changeStage } from '../data/abilities.mjs';
import { impactDelay } from './attack-effects.mjs';
import { calculateModifiedStat } from './stat-calc.mjs';
import { ITEMS } from '../data/items.mjs';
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
        type: ITEMS[getBuild(pokemon).item ?? 'ninguno']?.plateType ?? pokemon.type,
        pp: initialPP(pokemon.moveset, MOVIMIENTOS),
        ppMax: initialPP(pokemon.moveset, MOVIMIENTOS),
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
    return calculateModifiedStat(pokemon, stat, { critical, isDefending, field: this.battleField });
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
