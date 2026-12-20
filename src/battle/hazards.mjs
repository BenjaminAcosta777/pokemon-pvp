import { getTypeEffectiveness } from '../data/types.js';
import { abilityStatus } from '../data/abilities.mjs';
import { grounded } from './field.mjs';

export const HAZARDS = {
    rocks: { name: 'Trampa Rocas', max: 1 },
    spikes: { name: 'Púas', max: 3 },
    toxic: { name: 'Púas Tóxicas', max: 2 },
    web: { name: 'Red Viscosa', max: 1 }
};
export const createHazards = () => ({ player: {}, enemy: {} });
export const otherSide = side => side === 'player' ? 'enemy' : 'player';

export function addHazard(hazards, side, kind) {
    if (!hazards?.[side] || !HAZARDS[kind]) return false;
    const layers = hazards[side][kind] ?? 0;
    if (layers >= HAZARDS[kind].max) return false;
    hazards[side][kind] = layers + 1;
    return true;
}

export function clearHazards(hazards, side) {
    const sides = side ? [side] : ['player', 'enemy'];
    let removed = false;
    for (const key of sides) {
        if (Object.keys(hazards[key]).length) removed = true;
        hazards[key] = {};
    }
    return removed;
}

export function entryHazards(hazards, side, pokemon, field) {
    const layers = hazards[side], messages = [];
    if (!layers || pokemon.hp <= 0) return messages;
    const onGround = grounded(pokemon), types = pokemon.type.split(' / ');
    if (layers.toxic && onGround && types.includes('Veneno')) {
        delete layers.toxic;
        messages.push(pokemon.name + ' absorbió las Púas Tóxicas.');
    }
    if (pokemon.item === 'botasGruesas') return messages;
    const hurt = (amount, name) => {
        if (pokemon.ability === 'Muro Mágico') return;
        const loss = Math.min(pokemon.hp, Math.max(1, Math.floor(amount)));
        pokemon.hp -= loss;
        messages.push(pokemon.name + ' perdió ' + loss + ' PS por ' + name + '.');
    };
    if (layers.rocks) {
        const effectiveness = getTypeEffectiveness('Roca', types);
        if (effectiveness > 0) hurt(pokemon.maxHP * effectiveness / 8, HAZARDS.rocks.name);
    }
    if (pokemon.hp > 0 && onGround && layers.spikes) {
        hurt(pokemon.maxHP * [0, 1/8, 1/6, 1/4][layers.spikes], HAZARDS.spikes.name);
    }
    if (pokemon.hp > 0 && onGround && layers.toxic && !types.includes('Acero')) {
        const status = layers.toxic === 2 ? 'toxico' : 'veneno';
        if (abilityStatus(pokemon, status, field)) messages.push(pokemon.name + ' fue envenenado por las púas.');
    }
    if (pokemon.hp > 0 && onGround && layers.web && pokemon.ability !== 'Cuerpo Puro') {
        const speed = pokemon.stages?.spe ?? 0;
        if (pokemon.stages) pokemon.stages.spe = Math.max(-6, speed - 1);
        messages.push('La Red Viscosa redujo la velocidad de ' + pokemon.name + '.');
    }
    return messages;
}
