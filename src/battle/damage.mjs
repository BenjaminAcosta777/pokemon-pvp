import { getTypeEffectiveness } from '../data/types.js';
import { abilityDamage } from '../data/abilities.mjs';
import { itemDamage, hasRemovableItem } from '../data/items.mjs';
import { fieldDamage } from './field.mjs';

export function baseDamage(level, power, attack, defense) {
    const levelFactor = Math.floor(2 * level / 5) + 2;
    return Math.floor(Math.floor(levelFactor * power * attack / Math.max(1, defense)) / 50) + 2;
}

export function movePower(attacker, move) {
    if (move.key === 'asOculto') {
        const ppLeft = attacker.pp?.[move.key] ?? 5;
        return ppLeft >= 5 ? 200 : ppLeft === 4 ? 80 : ppLeft === 3 ? 60 : ppLeft === 2 ? 50 : 40;
    }
    if (move.key === 'donNatural') return attacker.item && attacker.item !== 'ninguno' ? 100 : 70;
    if (move.key === 'represionMetal') return attacker.damagedThisTurn ? 100 : 50;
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
    const attack = move.key === 'juegoSucio'
        ? getStat(defender, 'atk', critical, false)
        : getStat(defender.ability === 'Ignorante' ? withoutStage(attacker, attackStat) : attacker, attackStat, critical, false);
    const ignoreBoosts = move.key === 'guardiaBaja' || move.key === 'espadaSanta';
    const defense = getStat(attacker.ability === 'Ignorante' || ignoreBoosts ? withoutStage(defender, defenseStat) : defender, defenseStat, critical, true);
    const base = baseDamage(attacker.level, movePower(attacker, move), attack, defense);
    const attackerTypes = attacker.type.split(' / ');
    const stab = attackerTypes.includes(move.tipo) || (move.tipoSecundario && attackerTypes.includes(move.tipoSecundario))
        ? (attacker.ability === 'Adaptable' ? 2 : 1.5) : 1;
    let effTypes = defender.smackedDown ? defender.type.split(' / ').filter(type => type !== 'Volador') : defender.type.split(' / ');
    if (move.ignoraInmunidadTierra) effTypes = effTypes.filter(type => type !== 'Volador');
    const groundImmune = move.tipo === 'Tierra' && !move.ignoraInmunidadTierra &&
        ((defender.ability === 'Levitación' && !defender.smackedDown) || defender.magnetRise > 0);
    let effectiveness = groundImmune ? 0 : getTypeEffectiveness(move.tipo, effTypes);
    if (move.tipoSecundario) effectiveness *= getTypeEffectiveness(move.tipoSecundario, effTypes);
    if (move.key === 'liofilizacion' && effTypes.includes('Agua')) effectiveness *= 4;
    const variableMultiplier =
        (move.key === 'espabila' && defender.status === 'sueno' ? 2 : 1) *
        (move.key === 'salmuera' && defender.hp <= defender.maxHP / 2 ? 2 : 1) *
        (move.key === 'vendetta' && attacker.damagedThisTurn ? 2 : 1) *
        (move.key === 'buenaBaza' && defender.damagedThisTurn ? 2 : 1) *
        (move.key === 'alud' && attacker.damagedThisTurn ? 2 : 1) *
        ((move.key === 'estrujon' || move.key === 'agarron') ? Math.max(.15, defender.hp / defender.maxHP * 2) : 1) *
        (move.key === 'castigo' ? (50 + 20 * Object.values(defender.stages ?? {}).filter(v => v > 0).reduce((a, b) => a + b, 0)) / 50 : 1) *
        (move.key === 'hierbaLazo' && defender.maxHP > 260 ? 2 : 1) *
        (move.key === 'giroBola' ? Math.min(150, Math.max(1, Math.floor(25 * getStat(defender, 'spe', critical, true) / Math.max(1, getStat(attacker, 'spe', critical, false))))) / 60 : 1) *
        (move.key === 'cargaToxica' && ['veneno', 'toxico'].includes(defender.status) ? 2 : 1) *
        (move.key === 'infortunio' && defender.status ? 2 : 1) *
        (move.key === 'bolaVoltio' ? Math.min(150, Math.max(1, Math.floor(25 * getStat(attacker, 'spe', critical, false) / Math.max(1, getStat(defender, 'spe', critical, true))))) / 60 : 1) *
        ((move.key === 'cuerpoPesado' || move.key === 'golpeCalor') ? Math.min(5, Math.max(1, Math.floor(attacker.maxHP / Math.max(1, defender.maxHP)))) : 1) *
        (move.key === 'poderReserva' ? (20 + 20 * Object.values(attacker.stages ?? {}).filter(v => v > 0).reduce((a, b) => a + b, 0)) / 20 : 1) *
        (move.key === 'acrobata' && (!attacker.item || attacker.item === 'ninguno') ? 2 : 1) *
        (move.key === 'ecoVoz' ? 1 + (attacker.echoCount ?? 0) * .8 : 1);
    const multiplier = (attacker.ability === 'Cromolente' && effectiveness > 0 && effectiveness < 1 ? 2 : 1) *
        abilityDamage(attacker, defender, move) * itemDamage(attacker, effectiveness, move) * fieldDamage(field, attacker, defender, move) * variableMultiplier *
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
    let critChance = move.criticoAlto ? 1 / 8 : 1 / 24;
    const species = attacker.speciesName || attacker.name;
    if (attacker.item === 'lenteSaturada') critChance *= 1.5;
    if ((attacker.item === 'punoSuerte' && species === 'Chansey') || (attacker.item === 'palo' && species === "Farfetch'd")) critChance = Math.max(critChance, 1 / 8);
    const critical = !(defender.critBlockTurns > 0) && !['Caparazón', 'Armadura Batalla'].includes(defender.ability) &&
        Boolean(move.criticoSeguro || random() < critChance);
    const randomFactor = (85 + Math.floor(random() * 16)) / 100;
    return damageValues(attacker, defender, move, getStat, { critical, randomFactor, field });
}
