import { megaForPokemon, canMegaEvolve } from '../data/mega.mjs';

function calcHP(base, level = 50, iv = 31, ev = 0) {
  return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
}
function calcStat(base, level = 50, iv = 31, ev = 0, nature = 1) {
  return Math.floor((Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5) * nature);
}

export { canMegaEvolve };

export function megaEvolve(pokemon) {
  const mega = megaForPokemon(pokemon);
  if (!mega || pokemon.megaEvolved) return false;
  const oldMax = pokemon.maxHP || 1;
  const ratio = Math.max(0, pokemon.hp) / oldMax;
  const base = pokemon.baseSpeciesName || pokemon.speciesName || pokemon.name;
  const level = pokemon.level || 50;
  const ivs = pokemon.ivs || {};
  const evs = pokemon.evs || {};
  const nature = pokemon.nature || {};
  const mul = (stat) => (nature.up === stat ? 1.1 : nature.down === stat ? 0.9 : 1);
  pokemon.baseSpeciesName = base;
  pokemon.megaEvolved = true;
  pokemon.megaName = mega.megaName;
  pokemon.displayName = mega.megaName;
  pokemon.formName = mega.megaName;
  pokemon.type = mega.type;
  const hp = calcHP(mega.stats.hp, level, ivs.hp ?? 31, evs.hp ?? 0);
  pokemon.stats = {
    hp,
    atk: calcStat(mega.stats.atk, level, ivs.atk ?? 31, evs.atk ?? 0, mul('atk')),
    def: calcStat(mega.stats.def, level, ivs.def ?? 31, evs.def ?? 0, mul('def')),
    spa: calcStat(mega.stats.spa, level, ivs.spa ?? 31, evs.spa ?? 0, mul('spa')),
    spd: calcStat(mega.stats.spd, level, ivs.spd ?? 31, evs.spd ?? 0, mul('spd')),
    spe: calcStat(mega.stats.spe, level, ivs.spe ?? 31, evs.spe ?? 0, mul('spe'))
  };
  pokemon.maxHP = pokemon.stats.hp;
  pokemon.hp = Math.max(1, Math.min(pokemon.maxHP, Math.round(pokemon.maxHP * ratio)));
  pokemon.ability = mega.ability;
  pokemon.originalAbility = mega.ability;
  pokemon.spriteKey = mega.spriteKey || base;
  pokemon.spriteId = mega.spriteId || pokemon.id;
  return true;
}

export function canPlayerMegaEvolve(ctx) {
  const p = ctx?.playerPokemon;
  if (!p || ctx.playerMegaUsed) return false;
  return canMegaEvolve(p);
}
