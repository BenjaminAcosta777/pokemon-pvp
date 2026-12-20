const attack = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
    ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

export const KANTO_THIRD_MOVES = {
    zumbido: attack('Zumbido', 'Bicho', 'especial', 90, 100, 10, { bajaDefensaEspecial: 10 }),
    ataqueAla: attack('Ataque Ala', 'Volador', 'fisico', 60, 100, 35),
    confusion: attack('Confusión', 'Psíquico', 'especial', 50, 100, 25, { confusionChance: 10 }),
    paranormal: attack('Paranormal', 'Psíquico', 'especial', 80, 100, 20, { retroceso: 10 }),
    ondaVoltio: attack('Onda Voltio', 'Eléctrico', 'especial', 60, 0, 20, { siempreAcierta: true }),
    chupavidas: attack('Chupavidas', 'Bicho', 'fisico', 80, 100, 10, { drainFraction: .5 }),
    meteoros: attack('Meteoros', 'Normal', 'especial', 60, 0, 20, { siempreAcierta: true }),
    vientoHielo: attack('Viento Hielo', 'Hielo', 'especial', 55, 95, 15, { bajaVelocidad: 100 }),
    polvoVeneno: attack('Polvo Veneno', 'Veneno', 'estado', 0, 75, 35),
    alaAcero: attack('Ala de Acero', 'Acero', 'fisico', 70, 90, 25, { subeDefensa: 10 })
};
