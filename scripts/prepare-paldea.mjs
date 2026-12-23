import { writeFile } from 'node:fs/promises';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { MOVE_SLUGS } from './move-slugs.mjs';

const typeNames = { normal:'Normal', fire:'Fuego', water:'Agua', grass:'Planta', electric:'Eléctrico', ice:'Hielo', fighting:'Lucha', poison:'Veneno', ground:'Tierra', flying:'Volador', psychic:'Psíquico', bug:'Bicho', rock:'Roca', ghost:'Fantasma', dragon:'Dragón', dark:'Siniestro', steel:'Acero', fairy:'Hada' };
const colors = { normal:0xa99f8b, fire:0xe58a45, water:0x609bd2, grass:0x65a66b, electric:0xf5d34e, ice:0x9dbec5, fighting:0x829eae, poison:0x9174b5, ground:0xc6a367, flying:0x85b8e7, psychic:0xd2aa53, bug:0x849b60, rock:0xa48a70, ghost:0x9174b5, dragon:0xe8ad65, dark:0x708db5, steel:0x91a7ba, fairy:0xe6a5bc };
const norm = (label) => ABILITY_DESCRIPTIONS[label] ? label : 'Fuerza Mental';

const rows = [];
for (let id=906; id<=1025; id++) rows.push([id]);

async function getJSON(url){ const r = await fetch(url); if(!r.ok) throw new Error(url+' '+r.status); return r.json(); }
function scoreMove(key, types, stats) {
  const mv = MOVIMIENTOS[key]; if(!mv) return -999;
  const power = mv.poder ? Math.min(120, mv.poder) : (mv.efecto==='curacion' ? 45 : 12);
  return power + (types.includes(mv.tipo) ? 30 : 0) + (mv.categoria === (stats.atk >= stats.spa ? 'fisico' : 'especial') ? 10 : 0) + (mv.drainFraction ? 20 : 0);
}

const results = [];
for (let i=0;i<rows.length;i+=10) {
  const batch = rows.slice(i,i+10);
  const datas = await Promise.all(batch.map(([id]) => getJSON(`https://pokeapi.co/api/v2/pokemon/${id}`)));
  for (const data of datas) {
    const id = data.id;
    const name = data.name.split('-').map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join('-');
    const types = data.types.map(t=>typeNames[t.type.name]).filter(Boolean);
    const stats = Object.fromEntries(['hp','atk','def','spa','spd','spe'].map((k,idx)=>[k,data.stats[idx].base_stat]));
    const legal = new Set(data.moves.map(m=>m.move.name));
    // abilities: map from PokeAPI to our labels when possible, else fallback
    const abilityNames = data.abilities.map(a=>a.ability.name);
    const slugToLabel = {
      overgrow:'Espesura', blaze:'Mar Llamas', torrent:'Torrente', 'compound-eyes':'Ojo Compuesto', swarm:'Enjambre',
      'shed-skin':'Mudar', 'run-away':'Fuga', intimidate:'Intimidación', static:'Elec. Estática', 'rock-head':'Cabeza Roca',
      sturdy:'Robustez', damp:'Humedad', limber:'Flexibilidad', 'sand-veil':'Velo arena', 'keen-eye':'Vista Lince',
      'inner-focus':'Fuerza Mental', regenerator:'Regeneración', 'water-absorb':'Absorbe Agua', 'volt-absorb':'Absorbe Electricidad',
      'flash-fire':'Absorbe fuego', moxie:'Autoestima', technician:'Experto', 'shield-dust':'Polvo Escudo',
      'tinted-lens':'Cromolente', 'sap-sipper':'Herbívoro', 'rough-skin':'Piel tosca', 'iron-fist':'Puño Férreo',
      'natural-cure':'Cura natural', scrappy:'Intrépido', sniper:'Francotirador', adaptability:'Adaptable', 'mold-breaker':'Rompemoldes',
      pressure:'Presión', 'thick-fat':'Sebo', 'huge-power':'Potencia', rivalry:'Rivalidad', reckless:'Audaz',
      'poison-point':'Punto Tóxico', 'poison-touch':'Toque Tóxico', unnerve:'Nerviosismo', 'clear-body':'Cuerpo Puro',
      'light-metal':'Metal Liviano', infiltrator:'Allanamiento', overcoat:'Funda', 'magic-guard':'Muro Mágico',
      'sand-force':'Poder Arena', 'bulletproof':'Antibalas', 'cheek-pouch':'Carrillo', pickup:'Recogida',
      'skill-link':'Encadenado', 'tough-claws':'Garra Dura', 'strong-jaw':'Mandíbula Fuerte', contrary:'Respondón',
      'sweet-veil':'Dulce Velo', symbiosis:'Simbiosis', healer:'Alma Cura', 'aroma-veil':'Velo Aroma', 'flower-veil':'Velo Flor',
      'water-bubble':'Pompa', 'long-reach':'Remoto', 'liquid-ooze':'Lodo Líquido', stakeout:'Vigilante', triage:'Primer Auxilio',
      disguise:'Disfraz', corrosion:'Corrosión', comatose:'Letargo Perenne', 'queenly-majesty':'Regia Presencia', 'innards-out':'Revés',
      stamina:'Firmeza', 'power-of-alchemy':'Reacción Química', 'steelworker':'Acero Templado', filter:'Filtro', 'solid-rock':'Roca Sólida',
      'ice-body':'Gélido', 'snow-warning':'Nevada', 'slush-rush':'Quitanieves', soundproof:'Insonorizar', aftermath:'Resquicio',
      'iron-barbs':'Punta Acero', klutz:'Zoquete', unaware:'Ignorante', harvest:'Cosecha', frisk:'Cacheo', 'cursed-body':'Cuerpo maldito',
      'weak-armor':'Armadura Frágil', 'hyper-cutter':'Corte Fuerte', 'shell-armor':'Caparazón', 'sheer-force':'Potencia Bruta',
      defiant:'Competitivo', 'marvel-scale':'Escama Especial', multiscale:'Compensación', insomnia:'Insomnio', 'early-bird':'Madrugar',
      chlorophyll:'Clorofila', 'swift-swim':'Nado Rápido', 'dry-skin':'Piel Seca', synchronize:'Sincronía', trace:'Rastro',
      pixilate:'Piel Feérica', normalize:'Normalidad', illusion:'Ilusión', protean:'Mutatipo', 'fur-coat':'Pelaje Recio',
      magician:'Prestidigitador', prankster:'Bromista', competitive:'Tenacidad', gooey:'Baba', 'sticky-hold':'Viscosidad',
      'suction-cups':'Ventosas', analytic:'Cálculo Final', 'no-guard':'Indefenso', 'big-pecks':'Sacapecho', guts:'Agallas',
      hustle:'Entusiasmo', justified:'Justiciero', rattled:'Cobardía', 'serene-grace':'Dicha', 'speed-boost':'Impulso',
      stall:'Rezagado', truant:'Ausente', 'magic-bounce':'Espejo Mágico', 'sand-rush':'Ímpetu Arena', 'snow-cloak':'Manto Níveo',
      'solar-power':'Poder solar', anticipation:'Anticipación', forewarn:'Alerta', unburden:'Liviano', download:'Descarga',
      'motor-drive':'Electromotor', 'lightning-rod':'Pararrayos', immunity:'Inmunidad', 'effect-spore':'Efecto Espora',
      'leaf-guard':'Defensa Hoja', 'water-veil':'Velo Agua', 'magma-armor':'Escudo Magma', 'flame-body':'Cuerpo llama',
      'anger-point':'Irascible', 'battle-armor':'Armadura batalla', 'own-tempo':'Ritmo Propio', 'oblivious':'Despiste',
      gluttony:'Gula', 'cute-charm':'Gran Encanto', 'plus':'Más', minus:'Menos', 'cloud-nine':'Aclimatación',
      'air-lock':'Bucle Aire', 'tangled-feet':'Tumbos', 'vital-spirit':'Espíritu Vital', 'white-smoke':'Humo Blanco',
      'pure-power':'Energía Pura', 'rocky-payload':'Transporte Rocoso', 'electromorphosis':'Dinamo', 'wind-rider':'Surcavientos',
      'well-baked-body':'Cuerpo Horneado', 'purifying-salt':'Sal Purificadora', 'good-as-gold':'Cuerpo Áureo', 'guard-dog':'Perro Guardián',
      'protosynthesis':'Paleosíntesis', 'quark-drive':'Carga Cuark', 'thermal-exchange':'Termoconversión', 'toxic-debris':'Desecho Tóxico',
      'zero-to-hero':'Cambio Heroico', 'commander':'Comandar', 'cud-chew':'Rumia', 'earth-eater':'Geofagia', 'mycelium-might':'Poder Fúngico',
      'minds-eye':'Ojo Mental', 'supersweet-syrup':'Néctar Dulce', 'hospitality':'Hospitalidad', 'toxic-chain':'Cadena Tóxica',
      'embody-aspect':'Evocarrecuerdos', 'tera-shift':'Teracambio', 'tera-shell':'Teracaparazón', 'teraform-zero':'Teraformación 0',
      'poison-puppeteer':'Títere Tóxico', 'orichalcum-pulse':'Latido Oricalco', 'hadron-engine':'Motor Hadrónico', 'beads-of-ruin':'Abalorio Maldito',
      'sword-of-ruin':'Espada Maldita', 'tablets-of-ruin':'Tablilla Maldita', 'vessel-of-ruin':'Caldero Maldito', 'opportunist':'Oportunista',
      'lingering-aroma':'Olor Persistente', 'anger-shell':'Coraza Ira', 'seed-sower':'Disemillar', 'costar':'Copión',
      'sharpness':'Cortante', 'drought':'Sequía', 'drizzle':'Llovizna', 'snow-cloak':'Manto Níveo',
      'friend-guard':'Compiescolta', 'healer':'Alma Cura', 'telepathy':'Telepatía', 'synchronize':'Sincronía', 'mirror-armor':'Coraza Reflejo'
    };
    const abilities = [...new Set(abilityNames.map(a => norm(slugToLabel[a] || 'Fuerza Mental')).filter(Boolean))];
    const finalAbilities = abilities.length ? abilities : ['Fuerza Mental'];

    const pref = ['aquaCorte','punoJet','giroHielo','genufendiente','bombaPoblacion','saltoBrinco','abrecaminos','aguaFria','hiperTaladro','dobleRayo','punoFuria','cannonArmatura','espadaLamento','electrochoque','martilloColosal','desquite','pasoPalmeo','hidroVapor','colisionCurso','electroderrape','mudaCola','acogidaFria','limpiezaGeneral','despalillar','embestidaToro','asaltoFiloso','ultimoRespeto','colapsoLuminoso','ordenComensal','garraVoraz','colaHumeante','hachazoPetreo','patadaAerea','laserPrisma','colmilloElectrico'].filter(k=>MOVIMIENTOS[k]);
    const legalPref = pref.filter(k => !MOVE_SLUGS[k] || legal.has(MOVE_SLUGS[k])); // allow new ones that may or may not be legal; better check
    const auto = Object.keys(MOVE_SLUGS).filter(k=>MOVIMIENTOS[k] && legal.has(MOVE_SLUGS[k]) && !legalPref.includes(k)).sort((a,b)=>scoreMove(b,types,stats)-scoreMove(a,types,stats));
    const learnset = [...new Set([...legalPref.filter(k=>legal.has(MOVE_SLUGS[k])||!MOVE_SLUGS[k]), ...auto])].slice(0,18);
    const initial = learnset.slice(0,4);
    if(learnset.length < 4) console.warn('few moves', name, learnset.length);
    results.push({ species:{id,name,type:types.join(' / '),level:50,color:colors[data.types[0].type.name]||0xa99f8b,stats,localSprite:true}, abilities:finalAbilities, moves:learnset, initial });
    console.log('ok', id, name, 'moves', learnset.length);
  }
}

const byName = f => Object.fromEntries(results.map(r=>[r.species.name,r[f]]));
const out = `// Generado con scripts/prepare-paldea.mjs (PokeAPI) para Paldea.
export const PALDEA_SPECIES = ${JSON.stringify(results.map(r=>r.species),null,2)};
export const PALDEA_ABILITIES = ${JSON.stringify(byName('abilities'),null,2)};
export const PALDEA_LEARNSETS = ${JSON.stringify(byName('moves'),null,2)};
export const PALDEA_INITIAL = ${JSON.stringify(byName('initial'),null,2)};
`;
await writeFile(new URL('../src/data/paldea-species.mjs', import.meta.url), out, 'utf8');
console.log('done', results.length);
