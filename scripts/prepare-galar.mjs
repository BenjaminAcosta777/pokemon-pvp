import { writeFile } from 'node:fs/promises';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { MOVE_SLUGS } from './move-slugs.mjs';

const typeNames = { normal:'Normal', fire:'Fuego', water:'Agua', grass:'Planta', electric:'Eléctrico', ice:'Hielo', fighting:'Lucha', poison:'Veneno', ground:'Tierra', flying:'Volador', psychic:'Psíquico', bug:'Bicho', rock:'Roca', ghost:'Fantasma', dragon:'Dragón', dark:'Siniestro', steel:'Acero', fairy:'Hada' };
const colors = { normal:0xa99f8b, fire:0xe58a45, water:0x609bd2, grass:0x65a66b, electric:0xf5d34e, ice:0x9dbec5, fighting:0x829eae, poison:0x9174b5, ground:0xc6a367, flying:0x85b8e7, psychic:0xd2aa53, bug:0x849b60, rock:0xa48a70, ghost:0x9174b5, dragon:0xe8ad65, dark:0x708db5, steel:0x91a7ba, fairy:0xe6a5bc };
const norm = (label) => ABILITY_DESCRIPTIONS[label] ? label : 'Fuerza Mental';

const rows = [
  [810,'Grookey',['Espesura'],['ramaAfilada','mazazo','gigadrenado','terremoto']],
  [811,'Thwackey',['Espesura'],['ramaAfilada','mazazo','gigadrenado','martilloGigante']],
  [812,'Rillaboom',['Espesura'],['mazazo','ramaAfilada','terremoto','fuerzaBruta']],
  [813,'Scorbunny',['Mar llamas'],['patadaIgnea','nitrocarga','balonIgneo','golpeCabeza']],
  [814,'Raboot',['Mar llamas'],['patadaIgnea','nitrocarga','balonIgneo','doblePatada']],
  [815,'Cinderace',['Mar llamas'],['balonIgneo','patadaIgnea','idaVuelta','velocidadExtrema']],
  [816,'Sobble',['Torrente'],['pistolaAgua','hidroarpon','surf','rayoHielo']],
  [817,'Drizzile',['Torrente'],['hidroarpon','surf','rayoHielo','bombaLodo']],
  [818,'Inteleon',['Torrente'],['hidroarpon','rayoHielo','bombaLodo','aeroblis']],
  [819,'Skwovet',['Carrillo','Gula'],['placaje','hipercolmillo','golpeCuerpo','terremoto']],
  [820,'Greedent',['Carrillo','Gula'],['hipercolmillo','golpeCuerpo','terremoto','juegoSucio']],
  [821,'Rookidee',['Vista Lince','Nerviosismo'],['picotazo','tajoAereo','pajaroOsado','ataqueRapido']],
  [822,'Corvisquire',['Vista Lince','Nerviosismo'],['picotazo','tajoAereo','pajaroOsado','ataqueRapido']],
  [823,'Corviknight',['Presión','Coraza Reflejo'],['pajaroOsado','cuerpoPesado','respiro','despejar']],
  [824,'Blipbug',['Enjambre','Ojo Compuesto'],['picadura','confusion']],
  [825,'Dottler',['Enjambre','Ojo Compuesto'],['confusion','psiquico','rayoCarga','bolaSombra']],
  [826,'Orbeetle',['Enjambre','Cromolente'],['psiquico','rayoCarga','bichoAtaque','energibola']],
  [827,'Nickit',['Fuga','Liviano'],['mordisco','juegoSucio','ataqueRapido','juegoSucio']],
  [828,'Thievul',['Fuga','Liviano'],['mordisco','juegoSucio','pulsoUmbrio','psiquico']],
  [829,'Gossifleur',['Regeneración','Efecto Espora'],['hojaMagica','gigadrenado','drenadoras','polenereo']],
  [830,'Eldegoss',['Regeneración','Efecto Espora'],['gigadrenado','polenereo','energibola','drenadoras']],
  [831,'Wooloo',['Fuga','Peluche'],['placaje','dobleFilo','golpeCabeza']],
  [832,'Dubwool',['Peluche','Firmeza'],['golpeCabeza','dobleFilo','planchaCorporal','zenCabezazo']],
  [833,'Chewtle',['Mandíbula Fuerte','Caparazón'],['mordisco','tenaza','hidroariete','cascada']],
  [834,'Drednaw',['Mandíbula Fuerte','Caparazón'],['hidroariete','tenaza','triturar','rocaAfilada','terremoto']],
  [835,'Yamper',['Recogida','Valentía'],['mordisco','chispa','voltioCruel','juegoSucio']],
  [836,'Boltund',['Electrificación','Mandíbula Fuerte'],['voltioCruel','mordisco','juegoSucio','chispa']],
  [837,'Rolycoly',['Motor Humeante','Absorbe Fuego'],['lanzarrocas','placaje','terremoto']],
  [838,'Carkol',['Motor Humeante','Absorbe Fuego'],['lanzallamas','rocaAfilada','golpeCalor','terremoto']],
  [839,'Coalossal',['Motor Humeante','Absorbe Fuego'],['lanzallamas','rocaAfilada','terremoto','golpeCalor']],
  [840,'Applin',['Maduración','Gula'],['bombaGermen','placaje']],
  [841,'Flapple',['Maduración','Agallas'],['jugoMeloso','acrobata','picado','desarme']],
  [842,'Appletun',['Maduración','Gula'],['manzanaAcida','gigadrenado','pulsoDragon','terremoto']],
  [843,'Silicobra',['Expulsarena','Mudar'],['terremoto','bofetonLodo','colaDragon','lanzarrocas']],
  [844,'Sandaconda',['Expulsarena','Mudar'],['terremoto','rocaAfilada','colaDragon','lanzarrocas']],
  [845,'Cramorant',['Tragamisil'],['surf','aeroblis','hidrobomba','pajaroOsado']],
  [846,'Arrokuda',['Nado Rápido','Mandíbula Fuerte'],['acuaJet','cascada','tenaza','mordisco']],
  [847,'Barraskewda',['Nado Rápido','Mandíbula Fuerte'],['hidroarpon','cascada','tenaza','mordisco','abocajarro']],
  [848,'Toxel',['Electricidad Estática','Cobardía'],['chispa','acido','bofetonLodo']],
  [849,'Toxtricity-Amped',['Punk Rock','Experto'],['sobrecarga','bombaLodo','trueno','pulsoTrampa','desarme']],
  [850,'Sizzlipede',['Humo Blanco','Cuerpo llama'],['ruedaFuego','picadura','latigon','lanzallamas']],
  [851,'Centiskorch',['Humo Blanco','Cuerpo llama'],['ruedaFuego','latigon','lanzallamas','tijeraX','golpeCalor']],
  [852,'Clobbopus',['Flexibilidad','Experto'],['puñetazo','sumision','cascada','rayoHielo']],
  [853,'Grapploct',['Flexibilidad','Experto'],['sumision','puñoHielo','cascada','abocajarro','golpeBajo']],
  [854,'Sinistea',['Armadura Frágil'],['bolaSombra','psicocarga','gigadrenado','fuerzaLunar']],
  [855,'Polteageist',['Armadura Frágil'],['bolaSombra','psicocarga','gigadrenado','fuerzaLunar']],
  [856,'Hatenna',['Alma Cura','Anticipación'],['confusion','psicoonda','brilloMagico','psiquico']],
  [857,'Hattrem',['Alma Cura','Anticipación'],['psicoonda','psiquico','brilloMagico','pazMental']],
  [858,'Hatterene',['Alma Cura','Anticipación'],['psiquico','brilloMagico','fuerzaLunar','pazMental','rayoCarga']],
  [859,'Impidimp',['Bromista','Cacheo'],['mordisco','juegoSucio','fuerzaLunar','puñoDrenaje']],
  [860,'Morgrem',['Bromista','Cacheo'],['juegoSucio','fuerzaLunar','puñoDrenaje','golpeBajo']],
  [861,'Grimmsnarl',['Bromista','Cacheo'],['golpeEspiritu','juegoSucio','puñoDrenaje','fuerzaLunar','abocajarro']],
  [862,'Obstagoon',['Vista Lince','Agallas'],['obscuridad','abocajarro','puñoHielo','golpeBajo','contraataque']],
  [863,'Perrserker',['Punta Acero','Garra Dura'],['cabezahierro','golpeMetal','juegoSucio','abocajarro']],
  [864,'Cursola',['Armadura Frágil'],['poderPasado','bolaSombra','rayoHielo','tierraViva','surf']],
  [865,"Sirfetch'd",['Firmeza','Agallas'],['espadacaos','abocajarro','pajaroOsado','golpeAereo']],
  [866,'Mr-Rime',['Muro Mágico','Pantalla Hielo'],['rayoHielo','psiquico','brilloMagico','bolaSombra']],
  [867,'Runerigus',['Alma Errante'],['golpeFantasma','terremoto','rocaAfilada','punoSombra']],
  [868,'Milcery',['Dulce Velo','Velo Aroma'],['brilloMagico','vientoFeerico','drenadoras']],
  [869,'Alcremie',['Dulce Velo','Velo Aroma'],['brilloMagico','vientoFeerico','energibola','psiquico']],
  [870,'Falinks',['Armadura Batalla','Competitivo'],['abocajarro','cabezahierro','tijeraX','aBocajarro']],
  [871,'Pincurchin',['Pararrayos','Absorbe Electricidad'],['rayo','puaVeneno','burbuja','voltioCruel']],
  [872,'Snom',['Polvo Escudo','Escama de Hielo'],['vientoHielo','bichoAtaque']],
  [873,'Frosmoth',['Polvo Escudo','Escama de Hielo'],['ventisca','zumbido','rayoHielo','danzarayo','tormenaArenas']],
  [874,'Stonjourner',['Poder Arena'],['rocaAfilada','avalancha','terremoto','golpeCuerpo']],
  [875,'Eiscue-Ice',['Cara de Hielo'],['puñoHielo','cabezahierro','ventisca','acrobata']],
  [876,'Indeedee-Male',['Fuerza Mental','Sincronía'],['psiquico','fuerzaLunar','ondaCertera','pazMental']],
  [877,'Morpeko-Full-Belly',['Gula'],['voltioCruel','mordisco','ruedaAural','puñoHielo','juegoSucio']],
  [878,'Cufant',['Potencia Bruta'],['golpeMetal','cabezahierro','terremoto','fuerzaBruta']],
  [879,'Copperajah',['Potencia Bruta'],['cabezahierro','fuerzaBruta','terremoto','rocaAfilada']],
  [880,'Dracozolt',['Absorbe Electricidad','Entusiasmo'],['voltioCruel','garraDragon','terremoto','colmilloRayo']],
  [881,'Arctozolt',['Absorbe Electricidad','Quitanieves'],['rayoHielo','voltioCruel','colmilloHielo','terremoto']],
  [882,'Dracovish',['Absorbe Agua','Mandíbula Fuerte'],['branquibocado','colmilloRayo','terremoto','psicoFang']],
  [883,'Arctovish',['Absorbe Agua','Quitanieves'],['branquibocado','rayoHielo','colmilloHielo','terremoto']],
  [884,'Duraludon',['Metal Liviano','Punta Acero'],['metalaser','pulsoDragon','rayo','hiperrayo']],
  [885,'Dreepy',['Cuerpo Puro','Allanamiento'],['golpeFantasma','mordisco','dragonBreath','aceleron']],
  [886,'Drakloak',['Cuerpo Puro','Allanamiento'],['golpeFantasma','mordisco','pulsoDragon','lanzallamas']],
  [887,'Dragapult',['Cuerpo Puro','Allanamiento'],['golpeFantasma','pulsoDragon','lanzallamas','rayo','vuelo']],
  [888,'Zacian',['Espada Indómita'],['espadacaos','carantoña','abocajarro','velocidadExtrema','juegoSucio']],
  [889,'Zamazenta',['Escudo Recio'],['abocajarro','cabezahierro','triturar','velocidadExtrema','terremoto']],
  [890,'Eternatus',['Presión'],['pulsoDragon','llamarada','meteorobola','lanzamugre','rayo']],
  [891,'Kubfu',['Fuerza Mental'],['puñoHielo','golpeBajo','abocajarro','velocidadExtrema']],
  [892,'Urshifu-Single-Strike',['Puño Invisible'],['punioOscuro','abocajarro','golpeBajo','rocaAfilada','acrobata']],
  [893,'Zarude',['Defensa Hoja'],['latigoPotente','juegoSucio','abocajarro','idaVuelta','rocaAfilada']],
  [894,'Regieleki',['Transistor'],['rayo','trueno','voltioCruel','voltiocambio','hiperrayo']],
  [895,'Regidrago',['Mandíbula Dragón'],['garraDragon','martilloDragon','hiperrayo','terremoto']],
  [896,'Glastrier',['Relincho Blanco'],['lanzaGlacial','patadaSaltoAlta','cabezahierro','abocajarro']],
  [897,'Spectrier',['Relincho Negro'],['bolaSombra','pulsoUmbrio','psiquico','hiperrayo']],
  [898,'Calyrex',['Nerviosismo'],['psiquico','gigadrenado','fuerzaLunar','pazMental']],
  [899,'Wyrdeer',['Intimidación','Cacheo'],['psiquico','hiperrayo','dobleFilo','rayo','megacuerno']],
  [900,'Kleavor',['Enjambre','Potencia Bruta'],['rocaAfilada','tijeraX','acrobata','golpeAereo']],
  [901,'Ursaluna',['Agallas','Antibalas'],['terremoto','golpeCuerpo','garraUmbria','puñoHielo']],
  [902,'Basculegion-Male',['Nado Rápido','Adaptable'],['hidroarpon','bolaSombra','cascada','rayoHielo']],
  [903,'Sneasler',['Presión','Liviano'],['puyaNociva','golpeBajo','acrobata','garrametal']],
  [904,'Overqwil',['Punto Tóxico','Nado Rápido'],['puyaNociva','hidroarpon','acuaCola','venoshock']],
  [905,'Enamorus-Incarnate',['Gran Encanto'],['fuerzaLunar','tierraViva','psiquico','pazMental','vientoFeerico']]
];

async function getJSON(url){ const r = await fetch(url); if(!r.ok) throw new Error(url+' '+r.status); return r.json(); }
function scoreMove(key, types, stats) {
  const mv = MOVIMIENTOS[key]; if(!mv) return -999;
  const power = mv.poder ? Math.min(120, mv.poder) : (mv.efecto==='curacion' ? 45 : 12);
  return power + (types.includes(mv.tipo) ? 30 : 0) + (mv.categoria === (stats.atk >= stats.spa ? 'fisico' : 'especial') ? 10 : 0) + (mv.drainFraction ? 20 : 0);
}

const results = [];
for (const [id,name,abilityLabels,preferred] of rows) {
  const data = await getJSON(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const types = data.types.map(t=>typeNames[t.type.name]).filter(Boolean);
  const stats = Object.fromEntries(['hp','atk','def','spa','spd','spe'].map((k,idx)=>[k,data.stats[idx].base_stat]));
  const legal = new Set(data.moves.map(m=>m.move.name));
  const abilities = [...new Set((abilityLabels||[]).map(norm).filter(Boolean))];
  const pref = preferred.filter(k=>MOVIMIENTOS[k]);
  const auto = Object.keys(MOVE_SLUGS).filter(k=>MOVIMIENTOS[k] && legal.has(MOVE_SLUGS[k]) && !pref.includes(k)).sort((a,b)=>scoreMove(b,types,stats)-scoreMove(a,types,stats));
  const learnset = [...new Set([...pref,...auto])].slice(0,18);
  const initial = learnset.slice(0,4);
  if(learnset.length < 4) console.warn('few moves', name, learnset.length);
  results.push({ species:{id,name,type:types.join(' / '),level:50,color:colors[data.types[0].type.name]||0xa99f8b,stats,localSprite:true}, abilities:abilities.length?abilities:['Fuerza Mental'], moves:learnset, initial });
  console.log('ok', id, name, 'moves', learnset.length);
}

const byName = f => Object.fromEntries(results.map(r=>[r.species.name,r[f]]));
const out = `// Generado con scripts/prepare-galar.mjs (PokeAPI) para Galar.
export const GALAR_SPECIES = ${JSON.stringify(results.map(r=>r.species),null,2)};
export const GALAR_ABILITIES = ${JSON.stringify(byName('abilities'),null,2)};
export const GALAR_LEARNSETS = ${JSON.stringify(byName('moves'),null,2)};
export const GALAR_INITIAL = ${JSON.stringify(byName('initial'),null,2)};
`;
await writeFile(new URL('../src/data/galar-species.mjs', import.meta.url), out, 'utf8');
console.log('done', results.length);
