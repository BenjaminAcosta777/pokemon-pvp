import { applyStatus } from './status.mjs';
import { activateFieldAbility, fieldBlocksStatus } from '../battle/field.mjs';
import { transformPokemon, undoTransform } from '../battle/transform.mjs';

const contactExceptions = new Set(['terremoto', 'excavar', 'tajoAereo', 'bolaSombra', 'rayoHielo']);

export function blocksStatDrop(pokemon, stat) {
    return pokemon?.ability === 'Cuerpo Puro' || (pokemon?.ability === 'Corte Fuerte' && stat === 'atk') ||
        (pokemon?.ability === 'Vista Lince' && stat === 'accuracy');
}

export function changeStage(pokemon, stat, amount, source = pokemon) {
    if (pokemon.stages?.[stat] == null || (amount < 0 && source !== pokemon && blocksStatDrop(pokemon, stat))) return 0;
    const previous = pokemon.stages[stat];
    pokemon.stages[stat] = Math.max(-6, Math.min(6, previous + amount));
    const applied = pokemon.stages[stat] - previous;
    if (applied < 0 && source !== pokemon && pokemon.ability === 'Tenacidad') {
        pokemon.stages.spa = Math.min(6, pokemon.stages.spa + 2);
    }
    if (applied < 0 && pokemon.item === 'hierbaBlanca' && !pokemon.itemUsed) {
        const lowered = Object.keys(pokemon.stages).filter(key => pokemon.stages[key] < 0);
        if (lowered.length) {
            for (const key of lowered) pokemon.stages[key] = 0;
            pokemon.itemUsed = true;
        }
    }
    return applied;
}

export function endTurnAbility(pokemon, random = Math.random) {
    if (pokemon.hp > 0 && pokemon.ability === 'Mudar' && pokemon.status && random() < 1 / 3) {
        pokemon.status = null;
        pokemon.statusTurns = 0;
        return `¡${pokemon.name} se curó con Mudar!`;
    }
    return '';
}

export function damageAbilityTriggers(attacker, defender, move, field) {
    const triggers = [];
    const lowType = { 'Mar llamas': 'Fuego', Torrente: 'Agua', Espesura: 'Planta', Enjambre: 'Bicho' };
    if ((attacker.hp <= attacker.maxHP / 3 && lowType[attacker.ability] === move.tipo) ||
        (attacker.ability === 'Experto' && move.poder > 0 && move.poder <= 60) ||
        (attacker.ability === 'Puño Férreo' && move.key?.startsWith('puno')) ||
        (attacker.ability === 'Absorbe fuego' && attacker.fireBoost && move.tipo === 'Fuego') ||
        (attacker.ability === 'Adaptable' && attacker.type.split(' / ').includes(move.tipo)) ||
        (attacker.ability === 'Agallas' && attacker.status && move.categoria === 'fisico') ||
        (attacker.ability === 'Poder solar' && field?.weather === 'sun' && move.categoria === 'especial')) triggers.push([attacker, attacker.ability]);
    const attackStat = move.categoria === 'especial' ? 'spa' : 'atk';
    const defenseStat = move.categoria === 'especial' && !move.defensaFisica ? 'spd' : 'def';
    if ((defender.ability === 'Multiescamas' && defender.hp === defender.maxHP) ||
        (defender.ability === 'Sebo' && ['Fuego', 'Hielo'].includes(move.tipo)) ||
        (defender.ability === 'Ignorante' && attacker.stages?.[attackStat])) triggers.push([defender, defender.ability]);
    if (attacker.ability === 'Ignorante' && defender.stages?.[defenseStat]) triggers.push([attacker, attacker.ability]);
    return triggers;
}

export function abilityDamage(attacker, defender, move) {
    let multiplier = 1;
    if (defender.ability === 'Piel Seca' && move.tipo === 'Fuego') multiplier *= 1.25;
    const lowHP = attacker.hp <= attacker.maxHP / 3;
    if (lowHP && ((attacker.ability === 'Mar llamas' && move.tipo === 'Fuego') ||
        (attacker.ability === 'Torrente' && move.tipo === 'Agua') ||
        (attacker.ability === 'Espesura' && move.tipo === 'Planta') ||
        (attacker.ability === 'Enjambre' && move.tipo === 'Bicho'))) multiplier *= 1.5;
    if (attacker.ability === 'Experto' && move.poder > 0 && move.poder <= 60) multiplier *= 1.5;
    if (attacker.ability === 'Puño Férreo' && move.key?.startsWith('puno')) multiplier *= 1.2;
    if (defender.ability === 'Multiescamas' && defender.hp === defender.maxHP) multiplier *= 0.5;
    if (defender.ability === 'Sebo' && ['Fuego', 'Hielo'].includes(move.tipo)) multiplier *= 0.5;
    if (attacker.ability === 'Absorbe fuego' && attacker.fireBoost && move.tipo === 'Fuego') multiplier *= 1.5;
    return multiplier;
}

export function absorbMove(defender, move) {
    if (!move.poder && move.key !== 'ondaTrueno') return false;
    if (defender.ability === 'Piel Seca' && move.tipo === 'Agua') {
        defender.hp = Math.min(defender.maxHP, defender.hp + Math.max(1, Math.floor(defender.maxHP / 4)));
        return true;
    }
    if (defender.ability === 'Levitación' && move.tipo === 'Tierra' && move.poder) return true;
    if ((defender.ability === 'Absorbe Agua' && move.tipo === 'Agua') ||
        (defender.ability === 'Absorbe Electricidad' && move.tipo === 'Eléctrico')) {
        defender.hp = Math.min(defender.maxHP, defender.hp + Math.max(1, Math.floor(defender.maxHP / 4)));
        return true;
    }
    if (defender.ability === 'Pararrayos' && move.tipo === 'Eléctrico') {
        defender.stages.spa = Math.min(6, defender.stages.spa + 1);
        return true;
    }
    if (defender.ability === 'Absorbe fuego' && move.tipo === 'Fuego') {
        defender.fireBoost = true;
        return true;
    }
    return false;
}

export function onAbilityEntry(pokemon, opponentOrOpponents, field) {
    const opponents = (Array.isArray(opponentOrOpponents) ? opponentOrOpponents : [opponentOrOpponents]).filter(Boolean);
    const opponent = opponents[0];
    pokemon.proteanUsed = false;
    if (pokemon.ability === 'Impostor' && transformPokemon(pokemon, opponent)) {
        return `¡${pokemon.name} se transformó con Impostor!`;
    }
    if (pokemon.ability === 'Rastro' && opponent?.ability && opponent.ability !== 'Rastro') {
        pokemon.ability = opponent.ability;
    }
    if (pokemon.ability === 'Intimidación') {
        for (const target of opponents) {
            if (!blocksStatDrop(target, 'atk')) changeStage(target, 'atk', -1, pokemon);
        }
    }
    if (pokemon.item === 'hierbaEspejo' && !pokemon.itemUsed && opponent?.stages) {
        let copied = false;
        for (const stat of Object.keys(pokemon.stages)) {
            if (opponent.stages[stat] > 0 && opponent.stages[stat] > pokemon.stages[stat]) {
                pokemon.stages[stat] = opponent.stages[stat];
                copied = true;
            }
        }
        if (copied) pokemon.itemUsed = true;
    }
    return activateFieldAbility(pokemon, field);
}

export function abilityStatus(pokemon, status, field, random = Math.random) {
    if (fieldBlocksStatus(field, pokemon, status)) return false;
    if (pokemon.ability === 'Flexibilidad' && status === 'paralisis') return false;
    if (['Espíritu Vital', 'Insomnio'].includes(pokemon.ability) && status === 'sueno') return false;
    if (pokemon.ability === 'Inmunidad' && ['veneno', 'toxico'].includes(status)) return false;
    return applyStatus(pokemon, status, random);
}

export function afterContact(attacker, defender, move, field, random = Math.random) {
    const activated = [];
    if (defender.ability === 'Cuerpo maldito' && defender.hp > 0 && random() < 0.3) {
        attacker.disabledMove = move.key;
        attacker.disabledTurns = 5;
        activated.push([defender, defender.ability]);
    }
    if (defender.ability === 'Justiciero' && move.tipo === 'Siniestro' && defender.hp > 0) {
        defender.stages.atk = Math.min(6, defender.stages.atk + 1);
        activated.push([defender, defender.ability]);
    }
    if (attacker.ability === 'Remoto' || !move.poder || move.categoria !== 'fisico' || contactExceptions.has(move.key)) return activated;
    if (defender.ability === 'Piel tosca' && attacker.hp > 0) {
        attacker.hp = Math.max(0, attacker.hp - Math.max(1, Math.floor(attacker.maxHP / 8)));
        activated.push([defender, defender.ability]);
    }
    if (defender.ability === 'Punta Acero' && attacker.hp > 0) {
        attacker.hp = Math.max(0, attacker.hp - Math.max(1, Math.floor(attacker.maxHP / 8)));
        activated.push([defender, defender.ability]);
    }
    if (defender.ability === 'Electricidad estática' && random() < 0.3) {
        if (abilityStatus(attacker, 'paralisis', field, random)) activated.push([defender, defender.ability]);
    }
    if (defender.ability === 'Punto tóxico' && random() < 0.3) {
        if (abilityStatus(attacker, 'veneno', field, random)) activated.push([defender, defender.ability]);
    }
    return activated;
}

export function applyBattleStatus(target, status, source, field, random = Math.random) {
    if (!abilityStatus(target, status, field, random)) return false;
    if (target.ability === 'Sincronía' && source && ['quemadura', 'paralisis', 'veneno', 'toxico'].includes(status)) {
        abilityStatus(source, status, field, random);
    }
    return true;
}

export function resetOnSwitch(pokemon, opponent) {
    if (!pokemon) return;
    undoTransform(pokemon);
    if (pokemon.ability === 'Cura natural') {
        pokemon.status = null;
        pokemon.statusTurns = 0;
    }
    if (pokemon.ability === 'Regeneración' && pokemon.hp > 0) {
        pokemon.hp = Math.min(pokemon.maxHP, pokemon.hp + Math.floor(pokemon.maxHP / 3));
    }
    if (opponent?.trappedBy === pokemon) opponent.trappedBy = null;
    pokemon.trappedBy = null;
    pokemon.type = pokemon.originalType;
    pokemon.ability = pokemon.originalAbility;
    pokemon.proteanUsed = false;
    pokemon.fireBoost = false;
    pokemon.choiceMove = null;
    pokemon.disabledMove = null;
    pokemon.disabledTurns = 0;
    pokemon.confusionTurns = 0;
    pokemon.flinched = false;
    pokemon.protectedThisTurn = false;
    pokemon.enduringThisTurn = false;
    pokemon.lockOn = false;
    pokemon.tauntedTurns = 0;
    pokemon.tormented = false;
    pokemon.sealedMoves = null;
    pokemon.charged = false;
    pokemon.ingrained = false;
    pokemon.pendingWish = 0;
    pokemon.yawnTurns = 0;
    pokemon.stock = 0;
    pokemon.lastMoveKey = null;
    pokemon.usedMoves = new Set();
    pokemon.embargoTurns = 0;
    pokemon.healBlockTurns = 0;
    pokemon.powdered = false;
    pokemon.electrified = false;
    pokemon.chargingMove = null;
    pokemon.fairyLockTurns = 0;
    pokemon.trapTurns = 0;
    pokemon.magnetRise = 0;
    pokemon.critBlockTurns = 0;
    pokemon.aquaRing = false;
    pokemon.smackedDown = false;
    pokemon.echoCount = 0;
    pokemon.damagedThisTurn = false;
    pokemon.nightmare = false;
    pokemon.cursed = false;
    pokemon.perishTurns = 0;
    if (pokemon.status === 'toxico') pokemon.statusTurns = 0;
    for (const key of Object.keys(pokemon.stages)) pokemon.stages[key] = 0;
}
