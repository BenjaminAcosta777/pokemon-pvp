import { getTypeEffectiveness } from '../data/types.js';
import { abilityDamage } from '../data/abilities.mjs';
import { itemDamage, hasRemovableItem } from '../data/items.mjs';
import { fieldDamage } from './field.mjs';

export function baseDamage(level, power, attack, defense) {
    const levelFactor = Math.floor(2 * level / 5) + 2;
    return Math.floor(Math.floor(levelFactor * power * attack / Math.max(1, defense)) / 50) + 2;
}

export function movePower(attacker, move) {
    if (move.key === 'fachada' && attacker.status) return move.poder * 2;
    if (move.key === 'estallido' || move.key === 'salpicar') {
        return Math.max(1, Math.floor(150 * attacker.hp / attacker.maxHP));
    }
    if (move.key === 'desquite' && attacker.damagedThisTurn) return move.poder * 2;
    if (move.key === 'inversion') {
        const ratio = attacker.hp / attacker.maxHP;
        return ratio <= 1/48 ? 200 : ratio <= 1/12 ? 150 : ratio <= 1/5 ? 100 :
            ratio <= 1/3 ? 80 : ratio <= 2/3 ? 40 : 20;
    }
    if (move.key !== 'azote') return move.poder;
    const ratio = attacker.hp / attacker.maxHP;
    return ratio <= 1/48 ? 200 : ratio <= 1/12 ? 150 : ratio <= 1/5 ? 100 :
        ratio <= 1/3 ? 80 : ratio <= 2/3 ? 40 : 20;
}

export function damageValues(attacker, defender, move, getStat, { critical = false, randomFactor = 1, field } = {}) {
    const special = move.categoria === 'especial';
    const attackStat = special ? 'spa' : 'atk';
    const defenseStat = special && !move.defensaFisica ? 'spd' : 'def';
    const withoutStage = (pokemon, stat) => ({ ...pokemon, stages: { ...pokemon.stages, [stat]: 0 } });
    const attack = getStat(defender.ability === 'Ignorante' ? withoutStage(attacker, attackStat) : attacker, attackStat, critical, false);
    const defense = getStat(attacker.ability === 'Ignorante' ? withoutStage(defender, defenseStat) : defender, defenseStat, critical, true);
    const base = baseDamage(attacker.level, movePower(attacker, move), attack, defense);
    const stab = attacker.type.split(' / ').includes(move.tipo)
        ? (attacker.ability === 'Adaptable' ? 2 : 1.5) : 1;
    const effectiveness = move.tipo === 'Tierra' && defender.ability === 'Levitación'
        ? 0 : getTypeEffectiveness(move.tipo, defender.type.split(' / '));
    const multiplier = (attacker.ability === 'Cromolente' && effectiveness > 0 && effectiveness < 1 ? 2 : 1) *
        abilityDamage(attacker, defender, move) * itemDamage(attacker) * fieldDamage(field, attacker, defender, move) *
        (move.key === 'desarme' && hasRemovableItem(defender) ? 1.5 : 1) *
        (move.key === 'meteorobola' && ['rain', 'sun', 'sand', 'snow'].includes(field?.weather) ? 2 : 1) *
        (attacker.charged && move.tipo === 'Eléctrico' ? 2 : 1);
    if (attacker.charged && move.tipo === 'Eléctrico') attacker.charged = false;
    const damage = effectiveness === 0 ? 0 : Math.max(1, Math.floor(
        base * stab * randomFactor * effectiveness * (critical ? attacker.ability === 'Francotirador' ? 2.25 : 1.5 : 1) * multiplier
    ));
    return { damage, effectiveness, stab, critical };
}

export function rollDamage(attacker, defender, move, getStat, random = Math.random, field) {
    const critical = !['Caparazón', 'Armadura Batalla'].includes(defender.ability) &&
        Boolean(move.criticoSeguro || random() < (move.criticoAlto ? 1 / 8 : 1 / 24));
    const randomFactor = (85 + Math.floor(random() * 16)) / 100;
    return damageValues(attacker, defender, move, getStat, { critical, randomFactor, field });
}
