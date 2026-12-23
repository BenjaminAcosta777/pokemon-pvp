import { writeFile } from 'node:fs/promises';
import { MOVIMIENTOS } from '../src/data/moves.js';
import { ABILITY_DESCRIPTIONS } from '../src/data/customization.mjs';
import { MOVE_SLUGS } from './move-slugs.mjs';

const typeNames = { normal:'Normal', fire:'Fuego', water:'Agua', grass:'Planta', electric:'Eléctrico', ice:'Hielo', fighting:'Lucha', poison:'Veneno', ground:'Tierra', flying:'Volador', psychic:'Psíquico', bug:'Bicho', rock:'Roca', ghost:'Fantasma', dragon:'Dragón', dark:'Siniestro', steel:'Acero', fairy:'Hada' };
const colors = { normal:0xa99f8b, fire:0xe58a45, water:0x609bd2, grass:0x65a66b, electric:0xf5d34e, ice:0x9dbec5, fighting:0x829eae, poison:0x9174b5, ground:0xc6a367, flying:0x85b8e7, psychic:0xd2aa53, bug:0x849b60, rock:0xa48a70, ghost:0x9174b5, dragon:0xe8ad65, dark:0x708db5, steel:0x91a7ba, fairy:0xe6a5bc };

// Curated Spanish ability labels (must exist in ABILITY_DESCRIPTIONS)
const A = {
  overgrow:'Espesura', blaze:'Mar llamas', torrent:'Torrente', swarm:'Enjambre', keeneye:'Vista Lince',
  intimidate:'Intimidación', static:'Electricidad estática', rockhead:'Cabeza roca', levitate:'Levitación',
  sturdy:'Robustez', damp:'Humedad', oblivious:'Despiste', innerfocus:'Fuerza Mental', regenerator:'Regeneración',
  waterabsorb:'Absorbe Agua', voltabsorb:'Absorbe Electricidad', flashfire:'Absorbe fuego', moxie:'Autoestima',
  technician:'Experto', shielddust:'Polvo Escudo', compoundeyes:'Ojo Compuesto', tintedlens:'Cromolente',
  shedskin:'Mudar', sapsipper:'Herbívoro', roughskin:'Piel tosca', ironfist:'Puño Férreo', naturalcure:'Cura natural',
  scrappy:'Intrépido', sniper:'Francotirador', adaptability:'Adaptable', moldbreaker:'Rompemoldes', pressure:'Presión',
  thickfat:'Sebo', hugepower:'Potencia', rivalry:'Rivalidad', reckless:'Audaz', hydrations:'Hidratación',
  poisontouch:'Toque Tóxico', merciless:'Ensañamiento', limber:'Flexibilidad', unnerve:'Nerviosismo',
  clearbody:'Cuerpo puro', lightmetal:'Metal Liviano', leafguard:'Defensa Hoja', infiltrator:'Allanamiento',
  telepathy:'Telepatía', overcoat:'Funda', magicguard:'Muro Mágico', sandveil:'Velo arena', sandforce:'Poder Arena',
  bulletproof:'Antibalas', cheekpouch:'Carrillo', pickup:'Recogida', skilllink:'Encadenado', toughclaws:'Garra Dura',
  strongjaw:'Mandíbula Fuerte', contrary:'Respondón', sweetveil:'Dulce Velo', symbiosis:'Simbiosis', healer:'Alma Cura',
  aromaveil:'Velo Aroma', flowerveil:'Velo Flor', galvanize:'Piel Eléctrica', surge:'Electrogénesis', psychicsurge:'Psicogénesis',
  grassysurge:'Herbogénesis', mistysurge:'Nebulogénesis', battery:'Batería', fluffy:'Peluche', steelworker:'Acero Templado',
  waterbubble:'Pompa', berserk:'Cólera', longreach:'Remoto', liquidooze:'Lodo Líquido', stakeout:'Vigilante',
  triage:'Primer Auxilio', disguise:'Disfraz', corrosion:'Corrosión', comatose:'Letargo Perenne', queenly:'Regia Presencia',
  dancers:'Pareja de Baile', soulheart:'Coránima', receiver:'Receptor', wimpout:'Huida', emergencyexit:'Retirada',
  battlearmor:'Armadura batalla', shellarmor:'Caparazón', watercompaction:'Hidrorrefuerzo', schooling:'Banco',
  rkssystem:'Sistema Alfa', shieldsdown:'Escudo Limitado', fullmetal:'Metal Reforzado', shadowshield:'Guardia Espectro',
  prismarmor:'Armadura Prisma', neuroforce:'Fuerza Cerebral', beastboost:'Ultraimpulso', electricsurge:'Electrogénesis',
  psychicsurge2:'Psicogénesis', grassysurge2:'Herbogénesis', mistysurge2:'Nebulogénesis', innardsout:'Revés',
  stamina:'Firmeza', dazzling:'Cuerpo Vívido', tangling:'Rizos Rebeldes', powerofalchemy:'Reacción Química',
  steelworker2:'Acero Templado', filter:'Filtro', solidrock:'Roca Sólida', icebody:'Gélido', snowwarning:'Nevada',
  slushrush:'Quitanieves', soundproof:'Insonorizar', aftermath:'Resquicio', ironbarbs:'Punta Acero', klutz:'Zoquete',
  unaware:'Ignorante', harvest:'Cosecha', frisk:'Cacheo', cursedbody:'Cuerpo maldito', weakarmor:'Armadura Frágil',
  hypercutter:'Corte Fuerte', shellarmor2:'Caparazón', sheerforce:'Potencia Bruta', defiant:'Competitivo',
  steelworker3:'Acero Templado', marvelscale:'Escama Especial', multiscale:'Compensación', wonderguard:'Superguarda',
  insomnia:'Insomnio', earlybird:'Madrugar', run:'Fuga', chlorophyll:'Clorofila', swift_swim:'Nado rápido',
  dryskin:'Piel Seca', synchronize:'Sincronía', trace:'Rastro', pixilate:'Piel Feérica', normalize:'Normalidad',
  illusion:'Ilusión', protean:'Mutatipo', furcoat:'Pelaje Recio', magician:'Prestidigitador', prankster:'Bromista',
  competitive:'Tenacidad', gooey:'Baba', stickyhold:'Viscosidad', suctioncups:'Ventosas', analytic:'Cálculo final',
  noguard:'Indefenso', keen_eye:'Vista Lince', bigpecks:'Sacapecho', guts:'Agallas', hustle:'Entusiasmo',
  multitype:'Multitipo', justified:'Justiciero', rattled:'Cobardía', serenegrace:'Dicha', speedboost:'Impulso',
  stall:'Rezagado', truant:'Ausente', wonder_skin:'Piel Milagro', magic_bounce:'Espejomágico', sand_rush:'Ímpetu Arena',
  snowcloak:'Manto Níveo', solar_power:'Poder solar', poisonheal:'Antídoto', anticipation:'Anticipación',
  forewarn:'Alerta', unburden:'Liviano', dry_skin:'Piel Seca', download:'Descarga', motor_drive:'Electromotor',
  lightningrod:'Pararrayos', immunity:'Inmunidad', poison_point:'Punto tóxico', effectspore:'Efecto espora',
  leaf_guard:'Defensa Hoja', battle_bond:'Fuerte Afecto', waterveil:'Velo Agua', magmaarmor:'Escudo Magma',
  flamebody:'Cuerpo llama', angerpoint:'Irascible', rock_head:'Cabeza roca', sturdy2:'Robustez',
  shadowtag:'Sombra Trampa'
};

// Per-species ability choices (Spanish labels, must exist). Fallback to common valid ones.
const AB = {
  Rowlet:['Espesura','Remoto'], Dartrix:['Espesura','Remoto'], Decidueye:['Espesura','Remoto'],
  Litten:['Mar llamas','Intimidación'], Torracat:['Mar llamas','Intimidación'], Incineroar:['Mar llamas','Intimidación'],
  Popplio:['Torrente','Voz Fluida'], Brionne:['Torrente','Voz Fluida'], Primarina:['Torrente','Voz Fluida'],
  Pikipek:['Vista Lince','Sacapecho','Hurto'], Trumbeak:['Vista Lince','Sacapecho','Hurto'], Toucannon:['Vista Lince','Sacapecho','Potencia Bruta'],
  Yungoos:['Vigilante','Mandíbula Fuerte','Adaptable'], Gumshoos:['Vigilante','Mandíbula Fuerte','Adaptable'],
  Grubbin:['Enjambre'], Charjabug:['Batería'], Vikavolt:['Levitación'],
  Crabrawler:['Potencia','Puño Férreo','Irascible'], Crabominable:['Potencia','Puño Férreo','Irascible'],
  'Oricorio-Baile':['Pareja de Baile'], Cutiefly:['Velo Dulce','Polvo Escudo','Dulce Velo'], Ribombee:['Velo Dulce','Polvo Escudo','Dulce Velo'],
  Rockruff:['Vista Lince','Espíritu Vital','Firmeza'], 'Lycanroc-Midday':['Vista Lince','Ímpetu Arena','Firmeza'],
  'Wishiwashi-Solo':['Banco'], Mareanie:['Ensañamiento','Flexibilidad','Regeneración'], Toxapex:['Ensañamiento','Flexibilidad','Regeneración'],
  Mudbray:['Ritmo Propio','Firmeza','Fuerza Mental'], Mudsdale:['Ritmo Propio','Firmeza','Fuerza Mental'],
  Dewpider:['Pompa','Absorbe Agua'], Araquanid:['Pompa','Absorbe Agua'],
  Fomantis:['Defensa Hoja','Respondón'], Lurantis:['Defensa Hoja','Respondón'],
  Morelull:['Iluminación','Efecto Espora','Cura lluvia'], Shiinotic:['Iluminación','Efecto Espora','Cura lluvia'],
  Salandit:['Corrosión','Despiste'], Salazzle:['Corrosión','Despiste'],
  Stufful:['Peluche','Zoquete','Gran Encanto'], Bewear:['Peluche','Zoquete','Nerviosismo'],
  Bounsweet:['Defensa Hoja','Despiste','Dulce Velo'], Steenee:['Defensa Hoja','Despiste','Dulce Velo'], Tsareena:['Defensa Hoja','Majestad','Dulce Velo'],
  Comfey:['Primer Auxilio','Cura natural'], Oranguru:['Fuerza Mental','Telepatía','Simbiosis'], Passimian:['Receptor','Competitivo'],
  Wimpod:['Huida'], Golisopod:['Retirada'],
  Sandygast:['Hidrorrefuerzo','Velo Arena'], Palossand:['Hidrorrefuerzo','Velo Arena'],
  Pyukumuku:['Revés','Ignorante'], 'Type: Null':['Armadura Batalla'], Silvally:['Sistema Alfa'],
  'Minior-Red-Meteor':['Escudo Limitado'], Komala:['Letargo Perenne'], Turtonator:['Caparazón','Coraza Reflejo'],
  Togedemaru:['Puño Férreo','Pararrayos','Robustez'], 'Mimikyu-Disguised':['Disfraz'],
  Bruxish:['Coloración Vívida','Mandíbula Fuerte','Piel Milagro'], Drampa:['Cólera','Herbívoro','Nerviosismo'],
  Dhelmise:['Acero Templado'], 'Jangmo-o':['Antibalas','Insonorizar','Funda'], 'Hakamo-o':['Antibalas','Insonorizar','Funda'], 'Kommo-o':['Antibalas','Insonorizar','Funda'],
  'Tapu Koko':['Electrogénesis','Telepatía'], 'Tapu Lele':['Psicogénesis','Telepatía'], 'Tapu Bulu':['Herbogénesis','Telepatía'], 'Tapu Fini':['Nebulogénesis','Telepatía'],
  Cosmog:['Ignorante'], Cosmoem:['Robustez'], Solgaleo:['Metal Reforzado'], Lunala:['Guardia Espectro'],
  Nihilego:['Ultraimpulso'], Buzzwole:['Ultraimpulso'], Pheromosa:['Ultraimpulso'], Xurkitree:['Ultraimpulso'],
  Celesteela:['Ultraimpulso'], Kartana:['Ultraimpulso'], Guzzlord:['Ultraimpulso'], Necrozma:['Armadura Prisma'],
  Magearna:['Coránima'], Marshadow:['Experto'], Poipole:['Ultraimpulso'], Naganadel:['Ultraimpulso'], Stakataka:['Ultraimpulso'], Blacephalon:['Ultraimpulso'], Zeraora:['Absorbe Electricidad'],
  Meltan:['Imán'], Melmetal:['Puño Férreo']
};
// normalize labels to ones that exist
const normalize = (label) => {
  const map = {
    'Electricidad estática':'Elec. Estática','Cuerpo puro':'Cuerpo Puro','Velo Dulce':'Dulce Velo','Voz Fluida':'Voz Fluida',
    'Cálculo final':'Cálculo Final','Velo Agua':'Velo Agua','Escudo Magma':'Escudo Magma','Cuerpo llama':'Cuerpo llama',
    'Cabeza roca':'Cabeza Roca','Punta Acero':'Punta Acero','Efecto espora':'Efecto Espora','Corte Fuerte':'Corte Fuerte',
    'Armadura batalla':'Armadura batalla','Nado rápido':'Nado Rápido','Manto Níveo':'Manto Níveo','Antídoto':'Antídoto',
    'Punto tóxico':'Punto Tóxico','Ímpetu Arena':'Ímpetu Arena','Humedad':'Humedad','Despiste':'Despiste',
    'Cuerpo maldito':'Cuerpo maldito','Experto':'Experto','Francotirador':'Francotirador','Fuerza Cerebral':'Fuerza Cerebral',
    'Acero Templado':'Acero Templado','Coraza Reflejo':'Coraza Reflejo','Armadura Batalla':'Armadura batalla',
    'Coloración Vívida':'Cuerpo Vívido','Imán':'Imán','Fuga':'Fuga','Pareja de Baile':'Pareja de Baile',
    'Cobardía':'Cobardía','Justiciero':'Justiciero'
  };
  const v = map[label] || label;
  return ABILITY_DESCRIPTIONS[v] ? v : (ABILITY_DESCRIPTIONS[label] ? label : null);
};

const rows = [
  [722,'Rowlet',AB.Rowlet,['hojaAfilada','picotazo','sintesis','hojaAguda','tajoAereo','gigadrenado']],
  [723,'Dartrix',AB.Dartrix,['hojaAfilada','picotazo','tajoAereo','hojaAguda','danzaEspada']],
  [724,'Decidueye',AB.Decidueye,['puntadaSombria','hojaAguda','tajoAereo','danzaEspada','hojarascaOscura','gigadrenado']],
  [725,'Litten',AB.Litten,['arañazo','ascuas','nitrocarga','mordisco','lanzallamas']],
  [726,'Torracat',AB.Torracat,['mordiscoFuego','nitrocarga','lanzallamas','danzaEspada','colmilloIgneo']],
  [727,'Incineroar',AB.Incineroar,['lariatOscuro','enviteIgneo','puñoFuego','danzaEspada','terremoto','tajoUmbrio']],
  [728,'Popplio',AB.Popplio,['pistolaAgua','burbuja','ariaBurbuja','vozCautivadora','acuaJet']],
  [729,'Brionne',AB.Brionne,['ariaBurbuja','hidropulso','acuaJet','surf','brilloMagico']],
  [730,'Primarina',AB.Primarina,['ariaBurbuja','fuerzaLunar','surf','hidrobomba','brilloMagico','vozarron']],
  [731,'Pikipek',AB.Pikipek,['picotazo','picoTaladro','tajoAereo','ataqueRapido']],
  [732,'Trumbeak',AB.Trumbeak,['picoTaladro','tajoAereo','pajaroOsado','ataqueRapido']],
  [733,'Toucannon',AB.Toucannon,['picoTaladro','pajaroOsado','tajoAereo','rocaAfilada','avalancha']],
  [734,'Yungoos',AB.Yungoos,['placaje','hipercolmillo','triturar','terremoto']],
  [735,'Gumshoos',AB.Gumshoos,['hipercolmillo','triturar','terremoto','punioFuego','abocajarro']],
  [736,'Grubbin',AB.Grubbin,['picadura','chispa','rayo','tijeraX']],
  [737,'Charjabug',AB.Charjabug,['chispa','rayo','tijeraX','voltioCruel']],
  [738,'Vikavolt',AB.Vikavolt,['rayo','trueno','tijeraX','laserVeloz','voltiocambio','energibola']],
  [739,'Crabrawler',AB.Crabrawler,['puñetazo','puyaNociva','rocaAfilada','abocajarro','golpeRoca']],
  [740,'Crabominable',AB.Crabominable,['puñoHielo','puyaNociva','martilloHielo','abocajarro','terremoto']],
  [741,'Oricorio-Baile',AB['Oricorio-Baile'],['danzaRevelacion','tajoAereo','pazMental','aireAfilado','calmamente']],
  [742,'Cutiefly',AB.Cutiefly,['vientoFeerico','picadura','zumbido','drenadoras','fuerzaLunar']],
  [743,'Ribombee',AB.Ribombee,['polenereo','zumbido','fuerzaLunar','drenadoras','brilloMagico','psiquico']],
  [744,'Rockruff',AB.Rockruff,['lanzarrocas','rocaAfilada','mordisco','triturar','danzaEspada']],
  [745,'Lycanroc-Midday',AB['Lycanroc-Midday'],['rocaAfilada','rocaVeloz','mordisco','triturar','danzaEspada','terremoto']],
  [746,'Wishiwashi-Solo',AB['Wishiwashi-Solo'],['acuaJet','hidroariete','surf','terremoto','cascada']],
  [747,'Mareanie',AB.Mareanie,['puyaNociva','puaVenenosa','hidropulso','recuperacion','escaldar']],
  [748,'Toxapex',AB.Toxapex,['puyaNociva','bombaLodo','escaldar','recuperacion','toxico','puaVenenosa']],
  [749,'Mudbray',AB.Mudbray,['patadaBaja','terremoto','rocaAfilada','fuerzaEquina','tumbaRocas']],
  [750,'Mudsdale',AB.Mudsdale,['fuerzaEquina','terremoto','rocaAfilada','patadaBaja','cuerpoPesado']],
  [751,'Dewpider',AB.Dewpider,['burbuja','picadura','tenaza','hidroariete','cascada']],
  [752,'Araquanid',AB.Araquanid,['tenaza','hidroariete','picadura','cascada','bombaLodo']],
  [753,'Fomantis',AB.Fomantis,['hojaAfilada','hojaMagica','rayoSolar','gigadrenado']],
  [754,'Lurantis',AB.Lurantis,['hojaAguda','hojaMagica','danzaEspada','gigadrenado','tijeraX']],
  [755,'Morelull',AB.Morelull,['megaagotar','esporas','somnifero','fuerzaLunar','rayoSolar']],
  [756,'Shiinotic',AB.Shiinotic,['fuerzaLunar','esporas','somnifero','gigadrenado','bombaLodo']],
  [757,'Salandit',AB.Salandit,['lanzallamas','bombaLodo','puyaNociva','mofa','ondaToxica']],
  [758,'Salazzle',AB.Salazzle,['lanzallamas','ondaToxica','llamarada','mofa','pulsoDragon']],
  [759,'Stufful',AB.Stufful,['golpeCuerpo','terremoto','punoHielo','abocajarro']],
  [760,'Bewear',AB.Bewear,['abocajarro','terremoto','puñoHielo','martilloDragon','lariatOscuro']],
  [761,'Bounsweet',AB.Bounsweet,['hojaMagica','patadaTropical','pisoton','zenCabezazo']],
  [762,'Steenee',AB.Steenee,['patadaTropical','hojaMagica','pisoton','danzaPetalo']],
  [763,'Tsareena',AB.Tsareena,['patadaTropical','patadaSaltoAlta','cabezazoZen','hojaAguda','abocajarro']],
  [764,'Comfey',AB.Comfey,['drenadoras','sintesis','brilloMagico','gigadrenado','calmamente']],
  [765,'Oranguru',AB.Oranguru,['psiquico','rayoCarga','pazMental','focoEnergia','fuerzaLunar']],
  [766,'Passimian',AB.Passimian,['abocajarro','rocaAfilada','terremoto','puñoHielo','idaVuelta']],
  [767,'Wimpod',AB.Wimpod,['picadura','acuaJet','disparoLodo']],
  [768,'Golisopod',AB.Golisopod,['golpeteo','tenaza','hidroariete','puyaNociva','idaVuelta','tijeraX']],
  [769,'Sandygast',AB.Sandygast,['bolaSombra','tierraViva','gigadrenado','rocaAfilada']],
  [770,'Palossand',AB.Palossand,['bolaSombra','tierraViva','gigadrenado','fuerzaLunar','recuperacion']],
  [771,'Pyukumuku',AB.Pyukumuku,['recurrente','toxico','recuperacion','escaldar']],
  [772,'Type: Null',AB['Type: Null'],['multiataque','tajoUmbrio','tijeraX','punoHielo','velocidadExtrema']],
  [773,'Silvally',AB.Silvally,['multiataque','tajoUmbrio','tijeraX','punoHielo','velocidadExtrema','lanzallamas']],
  [774,'Minior-Red-Meteor',AB['Minior-Red-Meteor'],['poderPasado','rocaAfilada','acrobata','terremoto','danzaEspada']],
  [775,'Komala',AB.Komala,['golpeCuerpo','mazazo','tajoUmbrio','puñoMeteoro']],
  [776,'Turtonator',AB.Turtonator,['lanzallamas','pulsoDragon','cabezaHierro','terremoto','focoResplandor']],
  [777,'Togedemaru',AB.Togedemaru,['rayo','colaHierro','puñoMeteoro','voltiocambio','piñonAuxiliar']],
  [778,'Mimikyu-Disguised',AB['Mimikyu-Disguised'],['garraUmbria','carantoña','danzaEspada','sombraVil','tijeraX']],
  [779,'Bruxish',AB.Bruxish,['psicoColmillo','tenaza','cascada','colmilloHielo','triturar']],
  [780,'Drampa',AB.Drampa,['vozarron','pulsoDragon','hiperrayo','lanzallamas','rayo','surf']],
  [781,'Dhelmise',AB.Dhelmise,['martilloGigante','anclaje','garraUmbria','giroRapido','latigoCepa']],
  [782,'Jangmo-o',AB['Jangmo-o'],['garraDragon','cabezahierro','puñoDrenaje','danzaEspada','rocaAfilada']],
  [783,'Hakamo-o',AB['Hakamo-o'],['garraDragon','puñoDrenaje','cabezahierro','danzaEspada','terremoto']],
  [784,'Kommo-o',AB['Kommo-o'],['escamadragon','puñoDrenaje','abocajarro','puyaNociva','terremoto','danzaEspada']],
  [785,'Tapu Koko',AB['Tapu Koko'],['rayo','trueno','voltioCruel','carantoña','puñoDrenaje','tajoAereo']],
  [786,'Tapu Lele',AB['Tapu Lele'],['psiquico','fuerzaLunar','bolaSombra','ondaCertera','pazMental']],
  [787,'Tapu Bulu',AB['Tapu Bulu'],['mazazo','cabezazoZen','martilloDragon','abocajarro','tijeraX']],
  [788,'Tapu Fini',AB['Tapu Fini'],['surf','fuerzaLunar','hidrobomba','rayoHielo','nieblaAromatica']],
  [789,'Cosmog',AB.Cosmog,['teletransporte','salpicadura']],
  [790,'Cosmoem',AB.Cosmoem,['teletransporte','salpicadura','pazMental']],
  [791,'Solgaleo',AB.Solgaleo,['aceroLetal','psicoCorte','enviteIgneo','terremoto','velocidadExtrema','danzaEspada']],
  [792,'Lunala',AB.Lunala,['rayoUmbrio','psiquico','fuerzaLunar','aireAfilado','pazMental']],
  [793,'Nihilego',AB.Nihilego,['ondaToxica','lanzamugre','poderReserva','trueno','tierraViva']],
  [794,'Buzzwole',AB.Buzzwole,['puyaNociva','martilloHielo','golpeteo','terremoto','puñoDrenaje']],
  [795,'Pheromosa',AB.Pheromosa,['patadaSaltoAlta','golpeteo','puyaNociva','patadaTropical','idaVuelta']],
  [796,'Xurkitree',AB.Xurkitree,['rayo','trueno','voltioCruel','energibola','danzarayo','hiperrayo']],
  [797,'Celesteela',AB.Celesteela,['cabezahierro','llamarada','tierraViva','gigadrenado','vuelo']],
  [798,'Kartana',AB.Kartana,['hojaAguda','tijeraX','golpeAereo','danzaEspada','psicoCorte']],
  [799,'Guzzlord',AB.Guzzlord,['triturar','pulsoDragon','martilloDragon','bombaLodo','lanzallamas','terremoto']],
  [800,'Necrozma',AB.Necrozma,['psicoCorte','pulsoDragon','laserVeloz','rocaAfilada','danzaEspada','terremoto']],
  [801,'Magearna',AB.Magearna,['canonResplandor','fuerzaLunar','rayoCarga','bolaSombra','pazMental']],
  [802,'Marshadow',AB.Marshadow,['sombraVil','puñoDrenaje','rocaAfilada','puñoHielo','aBocajarro','puñoSombra']],
  [803,'Poipole',AB.Poipole,['puyaNociva','pulsoDragon','lanzallamas','ondaToxica']],
  [804,'Naganadel',AB.Naganadel,['puyaNociva','pulsoDragon','lanzallamas','ondaToxica','cometaDraco']],
  [805,'Stakataka',AB.Stakataka,['rocaAfilada','cabezahierro','terremoto','giroRapido','avalancha']],
  [806,'Blacephalon',AB.Blacephalon,['cabezallama','bolaSombra','pazMental','llamarada','ondaCertera']],
  [807,'Zeraora',AB.Zeraora,['voltioCruel','puñoTrueno','abocajarro','golpeBajo','voltiocambio','acrobata']],
  [808,'Meltan',AB.Meltan,['cabezahierro','rayo','ondaTrueno','puñoTrueno']],
  [809,'Melmetal',AB.Melmetal,['puñoMeteoro','cabezahierro','terremoto','puñoHielo','rayo','puñoTrueno']]
];

async function getJSON(url){ const r = await fetch(url); if(!r.ok) throw new Error(url+' '+r.status); return r.json(); }

const existingSlugKeys = new Set(Object.keys(MOVE_SLUGS));
function scoreMove(key, types, stats) {
  const mv = MOVIMIENTOS[key]; if(!mv) return -999;
  const power = mv.poder ? Math.min(120, mv.poder) : (mv.efecto==='curacion' ? 45 : 12);
  return power + (types.includes(mv.tipo) ? 30 : 0) + (mv.categoria === (stats.atk >= stats.spa ? 'fisico' : 'especial') ? 10 : 0) + (mv.drainFraction ? 20 : 0);
}

const results = [];
for (let i=0;i<rows.length;i+=6){
  const batch = rows.slice(i,i+6);
  for (const [id,name,abilityLabels,preferred] of batch){
    const data = await getJSON(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const types = data.types.map(t=>typeNames[t.type.name]).filter(Boolean);
    const stats = Object.fromEntries(['hp','atk','def','spa','spd','spe'].map((k,idx)=>[k,data.stats[idx].base_stat]));
    const legal = new Set(data.moves.map(m=>m.move.name));
    // abilities: keep valid ones
    const abilities = (abilityLabels||[]).map(normalize).filter(Boolean);
    const finalAbilities = abilities.length ? [...new Set(abilities)] : ['Fuerza Mental'];
    // learnset: preferred (if key exists) + auto from legal moves
    const pref = preferred.filter(k=>MOVIMIENTOS[k]);
    const auto = Object.keys(MOVE_SLUGS).filter(k=>MOVIMIENTOS[k] && legal.has(MOVE_SLUGS[k]) && !pref.includes(k)).sort((a,b)=>scoreMove(b,types,stats)-scoreMove(a,types,stats));
    const learnset = [...new Set([...pref,...auto])].slice(0,18);
    const initial = learnset.slice(0,4);
    if(learnset.length < 4) console.warn('few moves', name, learnset.length);
    results.push({ species:{id,name,type:types.join(' / '),level:50,color:colors[data.types[0].type.name]||0xa99f8b,stats,localSprite:true}, abilities:finalAbilities, moves:learnset, initial });
    console.log('ok', id, name, 'moves', learnset.length);
  }
}

const byName = f => Object.fromEntries(results.map(r=>[r.species.name,r[f]]));
const out = `// Generado con scripts/prepare-alola.mjs (PokeAPI) para Alola.
export const ALOLA_SPECIES = ${JSON.stringify(results.map(r=>r.species),null,2)};
export const ALOLA_ABILITIES = ${JSON.stringify(byName('abilities'),null,2)};
export const ALOLA_LEARNSETS = ${JSON.stringify(byName('moves'),null,2)};
export const ALOLA_INITIAL = ${JSON.stringify(byName('initial'),null,2)};
`;
await writeFile(new URL('../src/data/alola-species.mjs', import.meta.url), out, 'utf8');
console.log('done', results.length);
