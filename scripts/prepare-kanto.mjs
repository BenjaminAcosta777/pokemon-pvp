// Actualiza la tanda de Kanto con datos públicos de PokeAPI.
// Fichas de referencia: https://www.wikidex.net/wiki/Lista_de_Pokémon_de_la_primera_generación
import { writeFile, mkdir, access } from 'node:fs/promises';
import { MOVIMIENTOS } from '../src/data/moves.js';

const rows = [
    [12, 'Butterfree', [['compound-eyes','Ojo Compuesto'],['tinted-lens','Cromolente']], ['zumbido','somnifero','polvoVeneno','vientoHielo','psiquico','ataqueAla','gigadrenado','aireAfilado','redViscosa']],
    [15, 'Beedrill', [['swarm','Enjambre'],['sniper','Francotirador']], ['puyaNociva','venenoX','tijeraX','idaVuelta','chupavidas','danzaEspada','ataqueAla']],
    [20, 'Raticate', [['guts','Agallas']], ['dobleFilo','golpeCuerpo','tajoUmbrio','ataqueRapido','terremoto','meteoros','triturar']],
    [42, 'Golbat', [['inner-focus','Foco interno']], ['ataqueAla','golpeAereo','tajoAereo','puyaNociva','venenoX','chupavidas','idaVuelta']],
    [97, 'Hypno', [['insomnia','Insomnio'],['inner-focus','Foco interno']], ['psiquico','paranormal','confusion','bolaSombra','punoFuego','punoHielo','punoTrueno','hipnosis']],
    [125, 'Electabuzz', [['static','Electricidad estática'],['vital-spirit','Espíritu Vital']], ['rayo','ondaVoltio','trueno','punoTrueno','punoHielo','punoFuego','ondaTrueno','chispazo']],
    [126, 'Magmar', [['vital-spirit','Espíritu Vital']], ['lanzallamas','llamarada','sofoco','punoFuego','ondaVoltio','punoTrueno','terremoto']],
    [122, 'Mr. Mime', [['technician','Experto']], ['psiquico','psicocarga','brilloMagico','paranormal','bolaSombra','vientoHielo','pazMental']],
    [137, 'Porygon', [['trace','Rastro']], ['meteoros','rayo','rayoHielo','psiquico','ondaVoltio','vientoHielo','bolaSombra','recuperacion']],
    [83, "Farfetch'd", [['keen-eye','Vista Lince'],['inner-focus','Foco interno']], ['picoTaladro','golpeAereo','ataqueAla','cuchillada','hojaAguda','tajoAereo','danzaEspada']],
    [49, 'Venomoth', [['tinted-lens','Cromolente']], ['zumbido','bombaLodo','somnifero','polvoVeneno','psiquico','energibola','vientoHielo']],
    [31, 'Nidoqueen', [['poison-point','Punto tóxico']], ['ondaToxica','bombaLodo','terremoto','rayoHielo','pistolaAgua','poderPasado','trueno','trampaRocas','punoHielo','sofoco']],
    [24, 'Arbok', [['intimidate','Intimidación']], ['puyaNociva','venenoX','lodo','terremoto','triturar','danzaEspada','punoFuego','punoDrenaje']],
    [55, 'Golduck', [['swift-swim','Nado rápido']], ['hidrobomba','surf','psiquico','rayoHielo','esferaAural','punoDrenaje','rayo','hidropulso']],
    [85, 'Dodrio', [['run-away','Fuga']], ['picoTaladro','golpeAereo','tajoAereo','dobleFilo','ataqueRapido','idaVuelta','danzaEspada']],
    [87, 'Dewgong', [['thick-fat','Sebo']], ['rayoHielo','surf','ventisca','pistolaAgua','cascada','hidrobomba','descanso']],
    [99, 'Kingler', [['shell-armor','Caparazón']], ['conchaFilo','acuaCola','cascada','danzaEspada','garraMetal','giroRapido','rocaAfilada']],
    [106, 'Hitmonlee', [['limber','Flexibilidad']], ['abocajarro','fuerzaBruta','punoIncremento','golpeRoca','punoDrenaje','tajoCruzado','ultrapuno','terremoto']],
    [107, 'Hitmonchan', [['iron-fist','Puño Férreo']], ['punoDrenaje','punoIncremento','punoFuego','punoHielo','punoTrueno','punoSombra','abocajarro','punoBala']],
    [112, 'Rhydon', [['rock-head','Cabeza Roca']], ['terremoto','rocaAfilada','dobleFilo','poderPasado','avalancha','punoFuego','punoHielo','garraMetal']],
    [114, 'Tangela', [['regenerator','Regeneración'],['chlorophyll','Clorofila']], ['energibola','gigaDrenado','bombaGermen','hojaMagica','latigazo','somnifero','campoHierba','rayoSolar']],
    [115, 'Kangaskhan', [['inner-focus','Foco interno']], ['dobleFilo','golpeCuerpo','ataqueRapido','punoDrenaje','punoIncremento','terremoto','punoFuego','punoHielo']],
    [119, 'Seaking', [['swift-swim','Nado rápido']], ['acuaCola','cascada','hidrobomba','megacuerno','giroRapido','rayoHielo','taladradora']],
    [127, 'Pinsir', [['hyper-cutter','Corte Fuerte']], ['tijeraX','danzaEspada','terremoto','rocaAfilada','garraMetal','punoDrenaje','idaVuelta']],
    [150, 'Mewtwo', [['pressure','Presión']], ['ondaMental','ondaCertera','bolaSombra','rayoHielo','lanzallamas','psiquico','pazMental','recuperacion','rayo','terremoto','trueno','sofoco']],
    [144, 'Articuno', [['pressure','Presión']], ['rayoHielo','vendaval','ventisca','aireAfilado','paisajeNevado','poderPasado','tajoAereo','rayoSolar']],
    [146, 'Moltres', [['pressure','Presión']], ['lanzallamas','vendaval','ondaIgnea','sofoco','poderPasado','fuegoFatuo','tajoAereo','vuelo','diaSoleado','idaVuelta']],
    [38, 'Ninetales', [['flash-fire','Absorbe fuego'],['drought','Sequía']], ['lanzallamas','sofoco','fuegoFatuo','diaSoleado','bolaSombra','hipnosis','llamarada','nitrocarga','poderPasado','rayoSolar']],
    [45, 'Vileplume', [['chlorophyll','Clorofila']], ['energibola','gigaDrenado','bombaLodo','somnifero','bombaAcida','latigazo','rayoSolar','campoHierba','puyaNociva']],
    [71, 'Victreebel', [['chlorophyll','Clorofila']], ['latigazo','gigaDrenado','bombaLodo','somnifero','bombaAcida','energibola','rayoSolar','puyaNociva']],
    [73, 'Tentacruel', [['clear-body','Cuerpo Puro'],['rain-dish','Cura lluvia']], ['hidrobomba','surf','bombaLodo','puyaNociva','bombaAcida','giroToxico','puasToxicas','rayoHielo','escaldar','hidroariete']],
    [62, 'Poliwrath', [['water-absorb','Absorbe Agua'],['swift-swim','Nado rápido']], ['hidroariete','punoDinamico','ondaCertera','abocajarro','cascada','rayoHielo','terremoto','descanso','punoHielo','fuerzaBruta','ondaVacio']],
    [51, 'Dugtrio', [['sand-veil','Velo arena']], ['terremoto','taladradora','rocaAfilada','cuchillada','giroRapido','danzaEspada','tajoUmbrio','poderPasado']],
    [53, 'Persian', [['technician','Experto']], ['golpeCabeza','dobleFilo','cuchillada','ataqueRapido','tajoUmbrio','idaVuelta','trueno','malicioso','lanzallamas','ondaCertera']],
    [18, 'Pidgeot', [['keen-eye','Vista Lince']], ['picoTaladro','vendaval','aireAfilado','vuelo','tajoAereo','idaVuelta','agilidad','tajoUmbrio','golpeCabeza','dobleFilo']],
    [22, 'Fearow', [['keen-eye','Vista Lince'],['sniper','Francotirador']], ['picoTaladro','aireAfilado','vuelo','tajoAereo','tajoUmbrio','golpeCabeza','dobleFilo','idaVuelta']],
    [78, 'Rapidash', [['flash-fire','Absorbe fuego']], ['lanzallamas','sofoco','nitrocarga','enviteIgneo','fuegoFatuo','dobleFilo','terremoto','ondaIgnea','diaSoleado']],
    [57, 'Primeape', [['vital-spirit','Espíritu Vital']], ['abocajarro','fuerzaBruta','punoDinamico','tajoCruzado','terremoto','ondaVacio','punoHielo','golpeCabeza','tajoUmbrio']],
    [128, 'Tauros', [['intimidate','Intimidación']], ['dobleFilo','terremoto','rocaAfilada','cuchillada','golpeCabeza','avalancha','lanzallamas','rayoHielo','velocidadExtrema']],
    [89, 'Muk', [['sticky-hold','Viscosidad']], ['puyaNociva','bombaLodo','venenoX','triturar','punoFuego','punoHielo','terremoto','bombaAcida','toxico']],
    [110, 'Weezing', [['levitate','Levitación']], ['bombaLodo','bombaAcida','llamarada','lanzallamas','fuegoFatuo','trueno','toxico','puyaNociva']],
    [141, 'Kabutops', [['swift-swim','Nado rápido'],['battle-armor','Armadura Batalla']], ['hidroariete','rocaAfilada','cascada','avalancha','cuchillada','danzaEspada','acuaCola','poderPasado','giroRapido']],
    [139, 'Omastar', [['swift-swim','Nado rápido'],['shell-armor','Caparazón']], ['hidrobomba','surf','poderPasado','rayoHielo','trampaRocas','puas','ventisca','bombaAcida']]
];

const slugs = {
    zumbido:'bug-buzz', ataqueAla:'wing-attack', confusion:'confusion', paranormal:'extrasensory',
    ondaVoltio:'shock-wave', chupavidas:'leech-life', meteoros:'swift', vientoHielo:'icy-wind',
    polvoVeneno:'poison-powder', alaAcero:'steel-wing', psiquico:'psychic', gigaDrenado:'giga-drain',
    punoDrenaje:'drain-punch', punoIncremento:'power-up-punch', golpeRoca:'rock-smash',
    ondaToxica:'sludge-wave', lodo:'sludge', hojaMagica:'magical-leaf', garraMetal:'metal-claw',
    golpeAereo:'aerial-ace', punoSombra:'shadow-punch', bombaGermen:'seed-bomb',
    ultrapuno:'mach-punch', esferaAural:'aura-sphere', pistolaAgua:'water-gun', megacuerno:'megahorn',
    ondaMental:'psystrike', ondaCertera:'focus-blast', bolaSombra:'shadow-ball', rayoHielo:'ice-beam',
    lanzallamas:'flamethrower', 'psiquico':'psychic', pazMental:'calm-mind', recuperacion:'recover',
    rayo:'thunderbolt', terremoto:'earthquake', trueno:'thunder', sofoco:'overheat',
    vendaval:'hurricane', ventisca:'blizzard', aireAfilado:'air-cutter', paisajeNevado:'snowscape',
    poderPasado:'ancient-power', tajoAereo:'air-slash', rayoSolar:'solar-beam', ondaIgnea:'heat-wave',
    fuegoFatuo:'will-o-wisp', vuelo:'fly', diaSoleado:'sunny-day', idaVuelta:'u-turn', hipnosis:'hypnosis',
    llamarada:'fire-blast', nitrocarga:'flame-charge', energibola:'energy-ball', gigaDrenado:'giga-drain',
    bombaLodo:'sludge-bomb', somnifero:'sleep-powder', bombaAcida:'acid-spray', latigazo:'power-whip',
    campoHierba:'grassy-terrain', puyaNociva:'poison-jab', hidrobomba:'hydro-pump', surf:'surf',
    giroToxico:'mortal-spin', puasToxicas:'toxic-spikes', escaldar:'scald', hidroariete:'liquidation',
    'punoDinamico':'dynamic-punch', abocajarro:'close-combat', cascada:'waterfall', descanso:'rest',
    'punoHielo':'ice-punch', fuerzaBruta:'superpower', ondaVacio:'vacuum-wave',
    taladradora:'drill-run', rocaAfilada:'stone-edge', cuchillada:'slash', giroRapido:'rapid-spin',
    danzaEspada:'swords-dance', tajoUmbrio:'night-slash', golpeCabeza:'headbutt', dobleFilo:'double-edge',
    ataqueRapido:'quick-attack', malicioso:'leer', picoTaladro:'drill-peck', agilidad:'agility',
    enviteIgneo:'flare-blitz', 'tajoCruzado':'cross-chop', velocidadExtrema:'extreme-speed',
    venenoX:'cross-poison', triturar:'crunch', 'punoFuego':'fire-punch', toxico:'toxic',
    trueno:'thunder', llamarada:'fire-blast', puas:'spikes', trampaRocas:'stealth-rock',
    'punoHielo':'ice-punch', acuaCola:'aqua-tail', avalancha:'rock-slide'
};
const colors = { psychic:0xd2aa53, ice:0x9dbec5, flying:0x85b8e7, fire:0xe58a45,
    grass:0x65a66b, poison:0x9174b5, water:0x609bd2, fighting:0x829eae,
    ground:0xc6a367, normal:0xa99f8b, rock:0xa48a70, bug:0x849b60, electric:0xf5d34e, fairy:0xe6a5bc };
const types = { psychic:'Psíquico', ice:'Hielo', flying:'Volador', fire:'Fuego', grass:'Planta',
    poison:'Veneno', water:'Agua', fighting:'Lucha', ground:'Tierra', normal:'Normal', rock:'Roca', bug:'Bicho', electric:'Eléctrico', fairy:'Hada' };
const root = new URL('../', import.meta.url);
async function get(url) {
    const response = await fetch(url);
    if (!response.ok) throw Error(url + ' ' + response.status);
    return response;
}
const species = [], abilities = {}, learnsets = {}, initial = {};
for (const [id, name, abilityList, preferred] of rows) {
    const data = await (await get('https://pokeapi.co/api/v2/pokemon/' + id)).json();
    const knownAbilities = data.abilities.map(a => a.ability.name);
    if (abilityList.some(([slug]) => !knownAbilities.includes(slug))) throw Error('Habilidad inválida: ' + name);
    const legal = new Set(data.moves.map(m => m.move.name));
    const choices = [...new Set([...preferred, ...Object.keys(slugs)])]
        .filter(key => MOVIMIENTOS[key] && legal.has(slugs[key]));
    if (choices.length < 4) throw Error('Movimientos insuficientes: ' + name);
    const typeNames = data.types.map(t => t.type.name);
    const stats = Object.fromEntries(['hp','atk','def','spa','spd','spe'].map((key,i) => [key, data.stats[i].base_stat]));
    species.push({ name, type: typeNames.map(t => types[t]).join(' / '), level:50,
        color:colors[typeNames[0]], id, stats, localSprite:true });
    abilities[name] = abilityList.map(([,label]) => label);
    learnsets[name] = choices.slice(0, 16);
    initial[name] = choices.slice(0, 4);
    if (process.argv.includes('--sprites')) {
        const directory = new URL('public/sprites/pokemon/', root);
        await mkdir(directory, { recursive:true });
        for (const [suffix, url] of [['',data.sprites.front_default],['_back',data.sprites.back_default]]) {
            const destination = new URL(id + suffix + '.png', directory);
            try { await access(destination); continue; } catch {}
            if (!url) throw Error('Sprite ausente: ' + name);
            const bytes = await (await get(url)).arrayBuffer();
            await writeFile(destination, Buffer.from(bytes));
        }
    }
    console.log(name, initial[name].join(', '));
}
const output = '// Datos de especies contrastados con WikiDex y PokeAPI.\n' +
    'export const KANTO_SPECIES = [\n' + species.map(p => '    ' + JSON.stringify(p)).join(',\n') + '\n];\n' +
    'export const KANTO_ABILITIES = ' + JSON.stringify(abilities, null, 4) + ';\n' +
    'export const KANTO_LEARNSETS = ' + JSON.stringify(learnsets, null, 4) + ';\n' +
    'export const KANTO_INITIAL = ' + JSON.stringify(initial, null, 4) + ';\n';
await writeFile(new URL('src/data/kanto-species.mjs', root), output, 'utf8');
