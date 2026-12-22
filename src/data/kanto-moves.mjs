const attack = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
    ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

export const KANTO_MOVES = {
    ondaMental: attack('Onda Mental', 'Psíquico', 'especial', 100, 100, 10, { defensaFisica: true }),
    aireAfilado: attack('Aire Afilado', 'Volador', 'especial', 60, 95, 25, { criticoAlto: true }),
    picoTaladro: attack('Pico Taladro', 'Volador', 'fisico', 80, 100, 20),
    vendaval: attack('Vendaval', 'Volador', 'especial', 110, 70, 10, { confusionChance: 30 }),
    energibola: attack('Energibola', 'Planta', 'especial', 90, 100, 10, { bajaDefensaEspecial: 10 }),
    latigazo: attack('Latigazo', 'Planta', 'fisico', 120, 85, 10),
    bombaAcida: attack('Bomba Ácida', 'Veneno', 'especial', 40, 100, 20, { bajaDefensaEspecial: 100, etapasDefensaEspecial: 2 }),
    puyaNociva: attack('Puya Nociva', 'Veneno', 'fisico', 80, 100, 20),
    venenoX: attack('Veneno X', 'Veneno', 'fisico', 70, 100, 20, { criticoAlto: true }),
    hidroariete: attack('Hidroariete', 'Agua', 'fisico', 85, 100, 10, { bajaDefensa: 20 }),
    sofoco: attack('Sofoco', 'Fuego', 'especial', 130, 90, 5, { cambiosPropios: { spa: -2 } }),
    ondaIgnea: attack('Onda Ígnea', 'Fuego', 'especial', 95, 90, 10, { hitsAllFoes: true }),
    fuerzaBruta: attack('Fuerza Bruta', 'Lucha', 'fisico', 120, 100, 5, { cambiosPropios: { atk: -1, def: -1 } }),
    ondaVacio: attack('Onda Vacío', 'Lucha', 'especial', 40, 100, 30, { prioridad: 1 }),
    golpeCabeza: attack('Golpe Cabeza', 'Normal', 'fisico', 70, 100, 15, { retroceso: 30 }),
    dobleFilo: attack('Doble Filo', 'Normal', 'fisico', 120, 100, 15, { recoilFraction: 1 / 3 }),
    poderPasado: attack('Poder Pasado', 'Roca', 'especial', 60, 100, 5, { subirTodo: 10 })
};
