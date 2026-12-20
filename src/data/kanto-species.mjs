// Datos de especies contrastados con WikiDex y PokeAPI.
export const KANTO_SPECIES = [
    {"name":"Butterfree","type":"Bicho / Volador","level":50,"color":8690528,"id":12,"stats":{"hp":60,"atk":45,"def":50,"spa":90,"spd":80,"spe":70},"localSprite":true},
    {"name":"Beedrill","type":"Bicho / Veneno","level":50,"color":8690528,"id":15,"stats":{"hp":65,"atk":90,"def":40,"spa":45,"spd":80,"spe":75},"localSprite":true},
    {"name":"Raticate","type":"Normal","level":50,"color":11116427,"id":20,"stats":{"hp":55,"atk":81,"def":60,"spa":50,"spd":70,"spe":97},"localSprite":true},
    {"name":"Golbat","type":"Veneno / Volador","level":50,"color":9532597,"id":42,"stats":{"hp":75,"atk":80,"def":70,"spa":65,"spd":75,"spe":90},"localSprite":true},
    {"name":"Hypno","type":"Psíquico","level":50,"color":13806163,"id":97,"stats":{"hp":85,"atk":73,"def":70,"spa":73,"spd":115,"spe":67},"localSprite":true},
    {"name":"Electabuzz","type":"Eléctrico","level":50,"color":16110414,"id":125,"stats":{"hp":65,"atk":83,"def":57,"spa":95,"spd":85,"spe":105},"localSprite":true},
    {"name":"Magmar","type":"Fuego","level":50,"color":15043141,"id":126,"stats":{"hp":65,"atk":95,"def":57,"spa":100,"spd":85,"spe":93},"localSprite":true},
    {"name":"Mr. Mime","type":"Psíquico / Hada","level":50,"color":13806163,"id":122,"stats":{"hp":40,"atk":45,"def":65,"spa":100,"spd":120,"spe":90},"localSprite":true},
    {"name":"Porygon","type":"Normal","level":50,"color":11116427,"id":137,"stats":{"hp":65,"atk":60,"def":70,"spa":85,"spd":75,"spe":40},"localSprite":true},
    {"name":"Farfetch'd","type":"Normal / Volador","level":50,"color":11116427,"id":83,"stats":{"hp":52,"atk":90,"def":55,"spa":58,"spd":62,"spe":60},"localSprite":true},
    {"name":"Venomoth","type":"Bicho / Veneno","level":50,"color":8690528,"id":49,"stats":{"hp":70,"atk":65,"def":60,"spa":90,"spd":75,"spe":90},"localSprite":true},
    {"name":"Nidoqueen","type":"Veneno / Tierra","level":50,"color":9532597,"id":31,"stats":{"hp":90,"atk":92,"def":87,"spa":75,"spd":85,"spe":76},"localSprite":true},
    {"name":"Arbok","type":"Veneno","level":50,"color":9532597,"id":24,"stats":{"hp":60,"atk":95,"def":69,"spa":65,"spd":79,"spe":80},"localSprite":true},
    {"name":"Golduck","type":"Agua","level":50,"color":6331346,"id":55,"stats":{"hp":80,"atk":82,"def":78,"spa":95,"spd":80,"spe":85},"localSprite":true},
    {"name":"Dodrio","type":"Normal / Volador","level":50,"color":11116427,"id":85,"stats":{"hp":60,"atk":110,"def":70,"spa":60,"spd":60,"spe":110},"localSprite":true},
    {"name":"Dewgong","type":"Agua / Hielo","level":50,"color":6331346,"id":87,"stats":{"hp":90,"atk":70,"def":80,"spa":70,"spd":95,"spe":70},"localSprite":true},
    {"name":"Kingler","type":"Agua","level":50,"color":6331346,"id":99,"stats":{"hp":55,"atk":130,"def":115,"spa":50,"spd":50,"spe":75},"localSprite":true},
    {"name":"Hitmonlee","type":"Lucha","level":50,"color":8560302,"id":106,"stats":{"hp":50,"atk":120,"def":53,"spa":35,"spd":110,"spe":87},"localSprite":true},
    {"name":"Hitmonchan","type":"Lucha","level":50,"color":8560302,"id":107,"stats":{"hp":50,"atk":105,"def":79,"spa":35,"spd":110,"spe":76},"localSprite":true},
    {"name":"Rhydon","type":"Tierra / Roca","level":50,"color":13017959,"id":112,"stats":{"hp":105,"atk":130,"def":120,"spa":45,"spd":45,"spe":40},"localSprite":true},
    {"name":"Tangela","type":"Planta","level":50,"color":6661739,"id":114,"stats":{"hp":65,"atk":55,"def":115,"spa":100,"spd":40,"spe":60},"localSprite":true},
    {"name":"Kangaskhan","type":"Normal","level":50,"color":11116427,"id":115,"stats":{"hp":105,"atk":95,"def":80,"spa":40,"spd":80,"spe":90},"localSprite":true},
    {"name":"Seaking","type":"Agua","level":50,"color":6331346,"id":119,"stats":{"hp":80,"atk":92,"def":65,"spa":65,"spd":80,"spe":68},"localSprite":true},
    {"name":"Pinsir","type":"Bicho","level":50,"color":8690528,"id":127,"stats":{"hp":65,"atk":125,"def":100,"spa":55,"spd":70,"spe":85},"localSprite":true},
    {"name":"Mewtwo","type":"Psíquico","level":50,"color":13806163,"id":150,"stats":{"hp":106,"atk":110,"def":90,"spa":154,"spd":90,"spe":130},"localSprite":true},
    {"name":"Articuno","type":"Hielo / Volador","level":50,"color":10337989,"id":144,"stats":{"hp":90,"atk":85,"def":100,"spa":95,"spd":125,"spe":85},"localSprite":true},
    {"name":"Moltres","type":"Fuego / Volador","level":50,"color":15043141,"id":146,"stats":{"hp":90,"atk":100,"def":90,"spa":125,"spd":85,"spe":90},"localSprite":true},
    {"name":"Ninetales","type":"Fuego","level":50,"color":15043141,"id":38,"stats":{"hp":73,"atk":76,"def":75,"spa":81,"spd":100,"spe":100},"localSprite":true},
    {"name":"Vileplume","type":"Planta / Veneno","level":50,"color":6661739,"id":45,"stats":{"hp":75,"atk":80,"def":85,"spa":110,"spd":90,"spe":50},"localSprite":true},
    {"name":"Victreebel","type":"Planta / Veneno","level":50,"color":6661739,"id":71,"stats":{"hp":80,"atk":105,"def":65,"spa":100,"spd":70,"spe":70},"localSprite":true},
    {"name":"Tentacruel","type":"Agua / Veneno","level":50,"color":6331346,"id":73,"stats":{"hp":80,"atk":70,"def":65,"spa":80,"spd":120,"spe":100},"localSprite":true},
    {"name":"Poliwrath","type":"Agua / Lucha","level":50,"color":6331346,"id":62,"stats":{"hp":90,"atk":95,"def":95,"spa":70,"spd":90,"spe":70},"localSprite":true},
    {"name":"Dugtrio","type":"Tierra","level":50,"color":13017959,"id":51,"stats":{"hp":35,"atk":100,"def":50,"spa":50,"spd":70,"spe":120},"localSprite":true},
    {"name":"Persian","type":"Normal","level":50,"color":11116427,"id":53,"stats":{"hp":65,"atk":70,"def":60,"spa":65,"spd":65,"spe":115},"localSprite":true},
    {"name":"Pidgeot","type":"Normal / Volador","level":50,"color":11116427,"id":18,"stats":{"hp":83,"atk":80,"def":75,"spa":70,"spd":70,"spe":101},"localSprite":true},
    {"name":"Fearow","type":"Normal / Volador","level":50,"color":11116427,"id":22,"stats":{"hp":65,"atk":90,"def":65,"spa":61,"spd":61,"spe":100},"localSprite":true},
    {"name":"Rapidash","type":"Fuego","level":50,"color":15043141,"id":78,"stats":{"hp":65,"atk":100,"def":70,"spa":80,"spd":80,"spe":105},"localSprite":true},
    {"name":"Primeape","type":"Lucha","level":50,"color":8560302,"id":57,"stats":{"hp":65,"atk":105,"def":60,"spa":60,"spd":70,"spe":95},"localSprite":true},
    {"name":"Tauros","type":"Normal","level":50,"color":11116427,"id":128,"stats":{"hp":75,"atk":100,"def":95,"spa":40,"spd":70,"spe":110},"localSprite":true},
    {"name":"Muk","type":"Veneno","level":50,"color":9532597,"id":89,"stats":{"hp":105,"atk":105,"def":75,"spa":65,"spd":100,"spe":50},"localSprite":true},
    {"name":"Weezing","type":"Veneno","level":50,"color":9532597,"id":110,"stats":{"hp":65,"atk":90,"def":120,"spa":85,"spd":70,"spe":60},"localSprite":true},
    {"name":"Kabutops","type":"Roca / Agua","level":50,"color":10783344,"id":141,"stats":{"hp":60,"atk":115,"def":105,"spa":65,"spd":70,"spe":80},"localSprite":true},
    {"name":"Omastar","type":"Roca / Agua","level":50,"color":10783344,"id":139,"stats":{"hp":70,"atk":60,"def":125,"spa":115,"spd":70,"spe":55},"localSprite":true}
];
export const KANTO_ABILITIES = {
    "Butterfree": [
        "Ojo Compuesto",
        "Cromolente"
    ],
    "Beedrill": [
        "Enjambre",
        "Francotirador"
    ],
    "Raticate": [
        "Agallas"
    ],
    "Golbat": [
        "Foco interno"
    ],
    "Hypno": [
        "Insomnio",
        "Foco interno"
    ],
    "Electabuzz": [
        "Electricidad estática",
        "Espíritu Vital"
    ],
    "Magmar": [
        "Espíritu Vital"
    ],
    "Mr. Mime": [
        "Experto"
    ],
    "Porygon": [
        "Rastro"
    ],
    "Farfetch'd": [
        "Vista Lince",
        "Foco interno"
    ],
    "Venomoth": [
        "Cromolente"
    ],
    "Nidoqueen": [
        "Punto tóxico"
    ],
    "Arbok": [
        "Intimidación"
    ],
    "Golduck": [
        "Nado rápido"
    ],
    "Dodrio": [
        "Fuga"
    ],
    "Dewgong": [
        "Sebo"
    ],
    "Kingler": [
        "Caparazón"
    ],
    "Hitmonlee": [
        "Flexibilidad"
    ],
    "Hitmonchan": [
        "Puño Férreo"
    ],
    "Rhydon": [
        "Cabeza Roca"
    ],
    "Tangela": [
        "Regeneración",
        "Clorofila"
    ],
    "Kangaskhan": [
        "Foco interno"
    ],
    "Seaking": [
        "Nado rápido"
    ],
    "Pinsir": [
        "Corte Fuerte"
    ],
    "Mewtwo": [
        "Presión"
    ],
    "Articuno": [
        "Presión"
    ],
    "Moltres": [
        "Presión"
    ],
    "Ninetales": [
        "Absorbe fuego",
        "Sequía"
    ],
    "Vileplume": [
        "Clorofila"
    ],
    "Victreebel": [
        "Clorofila"
    ],
    "Tentacruel": [
        "Cuerpo Puro",
        "Cura lluvia"
    ],
    "Poliwrath": [
        "Absorbe Agua",
        "Nado rápido"
    ],
    "Dugtrio": [
        "Velo arena"
    ],
    "Persian": [
        "Experto"
    ],
    "Pidgeot": [
        "Vista Lince"
    ],
    "Fearow": [
        "Vista Lince",
        "Francotirador"
    ],
    "Rapidash": [
        "Absorbe fuego"
    ],
    "Primeape": [
        "Espíritu Vital"
    ],
    "Tauros": [
        "Intimidación"
    ],
    "Muk": [
        "Viscosidad"
    ],
    "Weezing": [
        "Levitación"
    ],
    "Kabutops": [
        "Nado rápido",
        "Armadura Batalla"
    ],
    "Omastar": [
        "Nado rápido",
        "Caparazón"
    ]
};
export const KANTO_LEARNSETS = {
    "Butterfree": [
        "zumbido",
        "somnifero",
        "polvoVeneno",
        "psiquico",
        "aireAfilado",
        "confusion",
        "meteoros",
        "gigaDrenado",
        "golpeAereo",
        "bolaSombra",
        "vendaval",
        "tajoAereo",
        "rayoSolar",
        "diaSoleado",
        "idaVuelta",
        "energibola",
        "redViscosa"
    ],
    "Beedrill": [
        "puyaNociva",
        "venenoX",
        "idaVuelta",
        "danzaEspada",
        "zumbido",
        "meteoros",
        "gigaDrenado",
        "golpeRoca",
        "golpeAereo",
        "aireAfilado",
        "rayoSolar",
        "diaSoleado",
        "bombaLodo",
        "puasToxicas",
        "descanso",
        "taladradora"
    ],
    "Raticate": [
        "dobleFilo",
        "ataqueRapido",
        "meteoros",
        "triturar",
        "ondaVoltio",
        "vientoHielo",
        "golpeRoca",
        "pistolaAgua",
        "bolaSombra",
        "rayoHielo",
        "rayo",
        "trueno",
        "ventisca",
        "diaSoleado",
        "idaVuelta",
        "bombaLodo"
    ],
    "Golbat": [
        "ataqueAla",
        "golpeAereo",
        "tajoAereo",
        "venenoX",
        "chupavidas",
        "idaVuelta",
        "meteoros",
        "alaAcero",
        "gigaDrenado",
        "bolaSombra",
        "aireAfilado",
        "ondaIgnea",
        "vuelo",
        "diaSoleado",
        "hipnosis",
        "bombaLodo"
    ],
    "Hypno": [
        "psiquico",
        "confusion",
        "bolaSombra",
        "punoFuego",
        "punoHielo",
        "hipnosis",
        "meteoros",
        "punoDrenaje",
        "punoIncremento",
        "ondaCertera",
        "pazMental",
        "diaSoleado",
        "punoDinamico",
        "descanso",
        "golpeCabeza",
        "dobleFilo"
    ],
    "Electabuzz": [
        "rayo",
        "ondaVoltio",
        "trueno",
        "punoHielo",
        "punoFuego",
        "meteoros",
        "psiquico",
        "punoIncremento",
        "golpeRoca",
        "ondaCertera",
        "punoDinamico",
        "descanso",
        "golpeCabeza",
        "dobleFilo",
        "ataqueRapido",
        "malicioso"
    ],
    "Magmar": [
        "lanzallamas",
        "llamarada",
        "sofoco",
        "punoFuego",
        "psiquico",
        "punoIncremento",
        "golpeRoca",
        "ondaCertera",
        "ondaIgnea",
        "fuegoFatuo",
        "diaSoleado",
        "nitrocarga",
        "bombaAcida",
        "puyaNociva",
        "punoDinamico",
        "descanso"
    ],
    "Mr. Mime": [
        "psiquico",
        "bolaSombra",
        "vientoHielo",
        "pazMental",
        "confusion",
        "ondaVoltio",
        "punoDrenaje",
        "punoIncremento",
        "hojaMagica",
        "golpeAereo",
        "ondaCertera",
        "rayo",
        "trueno",
        "rayoSolar",
        "diaSoleado",
        "hipnosis"
    ],
    "Porygon": [
        "meteoros",
        "rayo",
        "rayoHielo",
        "psiquico",
        "ondaVoltio",
        "vientoHielo",
        "bolaSombra",
        "recuperacion",
        "golpeAereo",
        "trueno",
        "ventisca",
        "rayoSolar",
        "diaSoleado",
        "descanso",
        "golpeCabeza",
        "dobleFilo"
    ],
    "Farfetch'd": [
        "golpeAereo",
        "cuchillada",
        "tajoAereo",
        "danzaEspada",
        "meteoros",
        "alaAcero",
        "aireAfilado",
        "ondaIgnea",
        "vuelo",
        "diaSoleado",
        "idaVuelta",
        "puyaNociva",
        "abocajarro",
        "descanso",
        "tajoUmbrio",
        "golpeCabeza"
    ],
    "Venomoth": [
        "zumbido",
        "bombaLodo",
        "somnifero",
        "polvoVeneno",
        "psiquico",
        "energibola",
        "confusion",
        "chupavidas",
        "meteoros",
        "gigaDrenado",
        "ondaToxica",
        "golpeAereo",
        "aireAfilado",
        "tajoAereo",
        "rayoSolar",
        "diaSoleado"
    ],
    "Nidoqueen": [
        "ondaToxica",
        "bombaLodo",
        "terremoto",
        "rayoHielo",
        "pistolaAgua",
        "trueno",
        "trampaRocas",
        "punoHielo",
        "ondaVoltio",
        "vientoHielo",
        "punoIncremento",
        "golpeRoca",
        "golpeAereo",
        "ondaCertera",
        "bolaSombra",
        "lanzallamas"
    ],
    "Arbok": [
        "puyaNociva",
        "terremoto",
        "triturar",
        "chupavidas",
        "gigaDrenado",
        "ondaToxica",
        "bombaGermen",
        "diaSoleado",
        "bombaLodo",
        "bombaAcida",
        "puasToxicas",
        "descanso",
        "golpeCabeza",
        "dobleFilo",
        "malicioso",
        "toxico"
    ],
    "Golduck": [
        "hidrobomba",
        "surf",
        "psiquico",
        "rayoHielo",
        "confusion",
        "meteoros",
        "vientoHielo",
        "punoIncremento",
        "golpeRoca",
        "golpeAereo",
        "pistolaAgua",
        "ondaCertera",
        "pazMental",
        "ventisca",
        "hipnosis",
        "escaldar"
    ],
    "Dodrio": [
        "picoTaladro",
        "golpeAereo",
        "dobleFilo",
        "ataqueRapido",
        "danzaEspada",
        "ataqueAla",
        "meteoros",
        "alaAcero",
        "aireAfilado",
        "vuelo",
        "diaSoleado",
        "descanso",
        "taladradora",
        "golpeCabeza",
        "malicioso",
        "agilidad"
    ],
    "Dewgong": [
        "rayoHielo",
        "surf",
        "ventisca",
        "pistolaAgua",
        "cascada",
        "hidrobomba",
        "descanso",
        "vientoHielo",
        "paisajeNevado",
        "hidroariete",
        "taladradora",
        "golpeCabeza",
        "dobleFilo",
        "toxico",
        "acuaCola"
    ],
    "Kingler": [
        "danzaEspada",
        "garraMetal",
        "vientoHielo",
        "golpeRoca",
        "pistolaAgua",
        "rayoHielo",
        "ventisca",
        "poderPasado",
        "hidrobomba",
        "surf",
        "escaldar",
        "hidroariete",
        "descanso",
        "fuerzaBruta",
        "golpeCabeza",
        "dobleFilo"
    ],
    "Hitmonlee": [
        "abocajarro",
        "fuerzaBruta",
        "punoIncremento",
        "golpeRoca",
        "terremoto",
        "meteoros",
        "esferaAural",
        "ondaCertera",
        "diaSoleado",
        "puyaNociva",
        "punoDinamico",
        "descanso",
        "ondaVacio",
        "rocaAfilada",
        "danzaEspada",
        "golpeCabeza"
    ],
    "Hitmonchan": [
        "punoDrenaje",
        "punoIncremento",
        "punoFuego",
        "punoHielo",
        "abocajarro",
        "meteoros",
        "golpeRoca",
        "ultrapuno",
        "esferaAural",
        "ondaCertera",
        "terremoto",
        "diaSoleado",
        "puyaNociva",
        "punoDinamico",
        "descanso",
        "ondaVacio"
    ],
    "Rhydon": [
        "terremoto",
        "rocaAfilada",
        "dobleFilo",
        "poderPasado",
        "avalancha",
        "punoFuego",
        "punoHielo",
        "ondaVoltio",
        "vientoHielo",
        "punoIncremento",
        "golpeRoca",
        "pistolaAgua",
        "ondaCertera",
        "rayoHielo",
        "lanzallamas",
        "rayo"
    ],
    "Tangela": [
        "energibola",
        "gigaDrenado",
        "bombaGermen",
        "latigazo",
        "somnifero",
        "campoHierba",
        "rayoSolar",
        "confusion",
        "ondaVoltio",
        "polvoVeneno",
        "golpeRoca",
        "poderPasado",
        "diaSoleado",
        "bombaLodo",
        "bombaAcida",
        "descanso"
    ],
    "Kangaskhan": [
        "dobleFilo",
        "punoDrenaje",
        "punoIncremento",
        "terremoto",
        "punoFuego",
        "punoHielo",
        "ondaVoltio",
        "vientoHielo",
        "golpeRoca",
        "golpeAereo",
        "pistolaAgua",
        "ondaCertera",
        "bolaSombra",
        "rayoHielo",
        "lanzallamas",
        "rayo"
    ],
    "Seaking": [
        "acuaCola",
        "cascada",
        "hidrobomba",
        "rayoHielo",
        "taladradora",
        "meteoros",
        "vientoHielo",
        "pistolaAgua",
        "ventisca",
        "puyaNociva",
        "surf",
        "escaldar",
        "descanso",
        "danzaEspada",
        "golpeCabeza",
        "dobleFilo"
    ],
    "Pinsir": [
        "danzaEspada",
        "terremoto",
        "rocaAfilada",
        "golpeRoca",
        "golpeAereo",
        "ondaCertera",
        "diaSoleado",
        "abocajarro",
        "descanso",
        "fuerzaBruta",
        "cuchillada",
        "golpeCabeza",
        "dobleFilo",
        "ataqueRapido",
        "toxico",
        "trampaRocas"
    ],
    "Mewtwo": [
        "ondaMental",
        "ondaCertera",
        "bolaSombra",
        "rayoHielo",
        "lanzallamas",
        "psiquico",
        "pazMental",
        "recuperacion",
        "rayo",
        "terremoto",
        "trueno",
        "confusion",
        "ondaVoltio",
        "meteoros",
        "vientoHielo",
        "punoDrenaje"
    ],
    "Articuno": [
        "rayoHielo",
        "vendaval",
        "ventisca",
        "aireAfilado",
        "paisajeNevado",
        "poderPasado",
        "tajoAereo",
        "paranormal",
        "meteoros",
        "vientoHielo",
        "alaAcero",
        "golpeRoca",
        "golpeAereo",
        "pistolaAgua",
        "vuelo",
        "diaSoleado"
    ],
    "Moltres": [
        "lanzallamas",
        "vendaval",
        "ondaIgnea",
        "sofoco",
        "poderPasado",
        "fuegoFatuo",
        "tajoAereo",
        "vuelo",
        "diaSoleado",
        "idaVuelta",
        "ataqueAla",
        "paranormal",
        "meteoros",
        "alaAcero",
        "golpeRoca",
        "golpeAereo"
    ],
    "Ninetales": [
        "lanzallamas",
        "sofoco",
        "fuegoFatuo",
        "diaSoleado",
        "bolaSombra",
        "hipnosis",
        "llamarada",
        "nitrocarga",
        "rayoSolar",
        "paranormal",
        "meteoros",
        "pazMental",
        "ondaIgnea",
        "energibola",
        "descanso",
        "golpeCabeza"
    ],
    "Vileplume": [
        "energibola",
        "gigaDrenado",
        "bombaLodo",
        "somnifero",
        "bombaAcida",
        "rayoSolar",
        "campoHierba",
        "polvoVeneno",
        "punoDrenaje",
        "ondaToxica",
        "hojaMagica",
        "bombaGermen",
        "diaSoleado",
        "descanso",
        "danzaEspada",
        "golpeCabeza"
    ],
    "Victreebel": [
        "latigazo",
        "gigaDrenado",
        "bombaLodo",
        "somnifero",
        "bombaAcida",
        "energibola",
        "rayoSolar",
        "puyaNociva",
        "chupavidas",
        "meteoros",
        "polvoVeneno",
        "ondaToxica",
        "hojaMagica",
        "bombaGermen",
        "diaSoleado",
        "campoHierba"
    ],
    "Tentacruel": [
        "hidrobomba",
        "surf",
        "bombaLodo",
        "puyaNociva",
        "bombaAcida",
        "puasToxicas",
        "rayoHielo",
        "escaldar",
        "hidroariete",
        "meteoros",
        "vientoHielo",
        "gigaDrenado",
        "ondaToxica",
        "pistolaAgua",
        "ventisca",
        "cascada"
    ],
    "Poliwrath": [
        "hidroariete",
        "punoDinamico",
        "ondaCertera",
        "abocajarro",
        "cascada",
        "rayoHielo",
        "terremoto",
        "descanso",
        "punoHielo",
        "fuerzaBruta",
        "ondaVacio",
        "meteoros",
        "vientoHielo",
        "psiquico",
        "punoDrenaje",
        "punoIncremento"
    ],
    "Dugtrio": [
        "terremoto",
        "rocaAfilada",
        "cuchillada",
        "danzaEspada",
        "tajoUmbrio",
        "golpeRoca",
        "ondaToxica",
        "golpeAereo",
        "diaSoleado",
        "bombaLodo",
        "descanso",
        "golpeCabeza",
        "dobleFilo",
        "agilidad",
        "toxico",
        "trampaRocas"
    ],
    "Persian": [
        "golpeCabeza",
        "dobleFilo",
        "cuchillada",
        "tajoUmbrio",
        "idaVuelta",
        "trueno",
        "ondaVoltio",
        "meteoros",
        "vientoHielo",
        "garraMetal",
        "golpeAereo",
        "bombaGermen",
        "pistolaAgua",
        "bolaSombra",
        "rayo",
        "diaSoleado"
    ],
    "Pidgeot": [
        "vendaval",
        "aireAfilado",
        "vuelo",
        "tajoAereo",
        "idaVuelta",
        "agilidad",
        "golpeCabeza",
        "dobleFilo",
        "ataqueAla",
        "meteoros",
        "alaAcero",
        "golpeAereo",
        "ondaIgnea",
        "diaSoleado",
        "descanso",
        "ataqueRapido"
    ],
    "Fearow": [
        "picoTaladro",
        "aireAfilado",
        "vuelo",
        "golpeCabeza",
        "dobleFilo",
        "idaVuelta",
        "ataqueAla",
        "meteoros",
        "alaAcero",
        "golpeAereo",
        "ondaIgnea",
        "diaSoleado",
        "descanso",
        "taladradora",
        "ataqueRapido",
        "malicioso"
    ],
    "Rapidash": [
        "lanzallamas",
        "sofoco",
        "nitrocarga",
        "enviteIgneo",
        "fuegoFatuo",
        "dobleFilo",
        "ondaIgnea",
        "diaSoleado",
        "meteoros",
        "rayoSolar",
        "hipnosis",
        "llamarada",
        "puyaNociva",
        "descanso",
        "taladradora",
        "danzaEspada"
    ],
    "Primeape": [
        "abocajarro",
        "punoDinamico",
        "tajoCruzado",
        "terremoto",
        "ondaVacio",
        "punoHielo",
        "golpeCabeza",
        "tajoUmbrio",
        "meteoros",
        "punoDrenaje",
        "punoIncremento",
        "golpeRoca",
        "golpeAereo",
        "bombaGermen",
        "ondaCertera",
        "rayo"
    ],
    "Tauros": [
        "dobleFilo",
        "terremoto",
        "rocaAfilada",
        "golpeCabeza",
        "avalancha",
        "lanzallamas",
        "rayoHielo",
        "ondaVoltio",
        "vientoHielo",
        "golpeRoca",
        "bolaSombra",
        "rayo",
        "trueno",
        "ventisca",
        "rayoSolar",
        "diaSoleado"
    ],
    "Muk": [
        "puyaNociva",
        "bombaLodo",
        "punoFuego",
        "punoHielo",
        "bombaAcida",
        "toxico",
        "ondaVoltio",
        "meteoros",
        "gigaDrenado",
        "punoDrenaje",
        "punoIncremento",
        "golpeRoca",
        "ondaToxica",
        "lodo",
        "ondaCertera",
        "bolaSombra"
    ],
    "Weezing": [
        "bombaLodo",
        "bombaAcida",
        "llamarada",
        "lanzallamas",
        "fuegoFatuo",
        "trueno",
        "toxico",
        "ondaVoltio",
        "ondaToxica",
        "lodo",
        "bolaSombra",
        "rayo",
        "ondaIgnea",
        "diaSoleado",
        "puasToxicas",
        "descanso"
    ],
    "Kabutops": [
        "hidroariete",
        "rocaAfilada",
        "cascada",
        "avalancha",
        "cuchillada",
        "danzaEspada",
        "acuaCola",
        "poderPasado",
        "chupavidas",
        "vientoHielo",
        "gigaDrenado",
        "golpeRoca",
        "golpeAereo",
        "pistolaAgua",
        "rayoHielo",
        "ventisca"
    ],
    "Omastar": [
        "hidrobomba",
        "surf",
        "poderPasado",
        "rayoHielo",
        "trampaRocas",
        "puas",
        "ventisca",
        "vientoHielo",
        "golpeRoca",
        "pistolaAgua",
        "puasToxicas",
        "escaldar",
        "hidroariete",
        "cascada",
        "descanso",
        "rocaAfilada"
    ]
};
export const KANTO_INITIAL = {
    "Butterfree": [
        "zumbido",
        "somnifero",
        "polvoVeneno",
        "psiquico"
    ],
    "Beedrill": [
        "puyaNociva",
        "venenoX",
        "idaVuelta",
        "danzaEspada"
    ],
    "Raticate": [
        "dobleFilo",
        "ataqueRapido",
        "meteoros",
        "triturar"
    ],
    "Golbat": [
        "ataqueAla",
        "golpeAereo",
        "tajoAereo",
        "venenoX"
    ],
    "Hypno": [
        "psiquico",
        "confusion",
        "bolaSombra",
        "punoFuego"
    ],
    "Electabuzz": [
        "rayo",
        "ondaVoltio",
        "trueno",
        "punoHielo"
    ],
    "Magmar": [
        "lanzallamas",
        "llamarada",
        "sofoco",
        "punoFuego"
    ],
    "Mr. Mime": [
        "psiquico",
        "bolaSombra",
        "vientoHielo",
        "pazMental"
    ],
    "Porygon": [
        "meteoros",
        "rayo",
        "rayoHielo",
        "psiquico"
    ],
    "Farfetch'd": [
        "golpeAereo",
        "cuchillada",
        "tajoAereo",
        "danzaEspada"
    ],
    "Venomoth": [
        "zumbido",
        "bombaLodo",
        "somnifero",
        "polvoVeneno"
    ],
    "Nidoqueen": [
        "ondaToxica",
        "bombaLodo",
        "terremoto",
        "rayoHielo"
    ],
    "Arbok": [
        "puyaNociva",
        "terremoto",
        "triturar",
        "chupavidas"
    ],
    "Golduck": [
        "hidrobomba",
        "surf",
        "psiquico",
        "rayoHielo"
    ],
    "Dodrio": [
        "picoTaladro",
        "golpeAereo",
        "dobleFilo",
        "ataqueRapido"
    ],
    "Dewgong": [
        "rayoHielo",
        "surf",
        "ventisca",
        "pistolaAgua"
    ],
    "Kingler": [
        "danzaEspada",
        "garraMetal",
        "vientoHielo",
        "golpeRoca"
    ],
    "Hitmonlee": [
        "abocajarro",
        "fuerzaBruta",
        "punoIncremento",
        "golpeRoca"
    ],
    "Hitmonchan": [
        "punoDrenaje",
        "punoIncremento",
        "punoFuego",
        "punoHielo"
    ],
    "Rhydon": [
        "terremoto",
        "rocaAfilada",
        "dobleFilo",
        "poderPasado"
    ],
    "Tangela": [
        "energibola",
        "gigaDrenado",
        "bombaGermen",
        "latigazo"
    ],
    "Kangaskhan": [
        "dobleFilo",
        "punoDrenaje",
        "punoIncremento",
        "terremoto"
    ],
    "Seaking": [
        "acuaCola",
        "cascada",
        "hidrobomba",
        "rayoHielo"
    ],
    "Pinsir": [
        "danzaEspada",
        "terremoto",
        "rocaAfilada",
        "golpeRoca"
    ],
    "Mewtwo": [
        "ondaMental",
        "ondaCertera",
        "bolaSombra",
        "rayoHielo"
    ],
    "Articuno": [
        "rayoHielo",
        "vendaval",
        "ventisca",
        "aireAfilado"
    ],
    "Moltres": [
        "lanzallamas",
        "vendaval",
        "ondaIgnea",
        "sofoco"
    ],
    "Ninetales": [
        "lanzallamas",
        "sofoco",
        "fuegoFatuo",
        "diaSoleado"
    ],
    "Vileplume": [
        "energibola",
        "gigaDrenado",
        "bombaLodo",
        "somnifero"
    ],
    "Victreebel": [
        "latigazo",
        "gigaDrenado",
        "bombaLodo",
        "somnifero"
    ],
    "Tentacruel": [
        "hidrobomba",
        "surf",
        "bombaLodo",
        "puyaNociva"
    ],
    "Poliwrath": [
        "hidroariete",
        "punoDinamico",
        "ondaCertera",
        "abocajarro"
    ],
    "Dugtrio": [
        "terremoto",
        "rocaAfilada",
        "cuchillada",
        "danzaEspada"
    ],
    "Persian": [
        "golpeCabeza",
        "dobleFilo",
        "cuchillada",
        "tajoUmbrio"
    ],
    "Pidgeot": [
        "vendaval",
        "aireAfilado",
        "vuelo",
        "tajoAereo"
    ],
    "Fearow": [
        "picoTaladro",
        "aireAfilado",
        "vuelo",
        "golpeCabeza"
    ],
    "Rapidash": [
        "lanzallamas",
        "sofoco",
        "nitrocarga",
        "enviteIgneo"
    ],
    "Primeape": [
        "abocajarro",
        "punoDinamico",
        "tajoCruzado",
        "terremoto"
    ],
    "Tauros": [
        "dobleFilo",
        "terremoto",
        "rocaAfilada",
        "golpeCabeza"
    ],
    "Muk": [
        "puyaNociva",
        "bombaLodo",
        "punoFuego",
        "punoHielo"
    ],
    "Weezing": [
        "bombaLodo",
        "bombaAcida",
        "llamarada",
        "lanzallamas"
    ],
    "Kabutops": [
        "hidroariete",
        "rocaAfilada",
        "cascada",
        "avalancha"
    ],
    "Omastar": [
        "hidrobomba",
        "surf",
        "poderPasado",
        "rayoHielo"
    ]
};
