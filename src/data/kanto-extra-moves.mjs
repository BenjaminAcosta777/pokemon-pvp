const attack = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
    ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

export const KANTO_EXTRA_MOVES = {
    'puñoDrenaje': attack('Puño Drenaje', 'Lucha', 'fisico', 75, 100, 10, { drainFraction: .5 }),
    'puñoIncremento': attack('Puño Incremento', 'Lucha', 'fisico', 40, 100, 20, { subeAtaque: 100 }),
    golpeRoca: attack('Golpe Roca', 'Lucha', 'fisico', 40, 100, 15, { bajaDefensa: 50 }),
    ondaToxica: attack('Onda Tóxica', 'Veneno', 'especial', 95, 100, 10),
    lodo: attack('Lodo', 'Veneno', 'especial', 65, 100, 20),
    hojaMagica: attack('Hoja Mágica', 'Planta', 'especial', 60, 0, 20, { siempreAcierta: true }),
    garraMetal: attack('Garra Metal', 'Acero', 'fisico', 50, 95, 35, { subeAtaque: 10 }),
    golpeAereo: attack('Golpe Aéreo', 'Volador', 'fisico', 60, 0, 20, { siempreAcierta: true }),
    'puñoSombra': attack('Puño Sombra', 'Fantasma', 'fisico', 60, 0, 20, { siempreAcierta: true }),
    bombaGermen: attack('Bomba Germen', 'Planta', 'fisico', 80, 100, 15),
    'ultrapuño': attack('Ultrapuño', 'Lucha', 'fisico', 40, 100, 30, { prioridad: 1 }),
    pistolaAgua: attack('Pistola Agua', 'Agua', 'especial', 40, 100, 25)
};
