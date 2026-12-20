const attack = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
    ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

export const KANTO_BASIC_MOVES = {
    fortaleza: attack('Fortaleza', 'Normal', 'estado', 0, 0, 30, { efecto: 'estadistica', objetivo: 'usuario', cambios: { def: 1 } }),
    disparoDemora: attack('Disparo Demora', 'Bicho', 'estado', 0, 95, 40, { efecto: 'estadistica', objetivo: 'rival', cambios: { spe: -2 } }),
    picotazoVeneno: attack('Picotazo Veneno', 'Veneno', 'fisico', 15, 100, 35),
    picotazo: attack('Picotazo', 'Volador', 'fisico', 35, 100, 35),
    'arañazo': attack('Arañazo', 'Normal', 'fisico', 40, 100, 35),
    fuerza: attack('Fuerza', 'Normal', 'fisico', 80, 100, 15),
    corte: attack('Corte', 'Normal', 'fisico', 50, 95, 30),
    'megapuño': attack('Megapuño', 'Normal', 'fisico', 80, 85, 20),
    megapatada: attack('Megapatada', 'Normal', 'fisico', 120, 75, 5),
    salpicadura: attack('Salpicadura', 'Normal', 'estado', 0, 0, 40, { objetivo: 'usuario' }),
    transformacion: attack('Transformación', 'Normal', 'estado', 0, 0, 10, { siempreAcierta: true }),
    ascuas: attack('Ascuas', 'Fuego', 'especial', 40, 100, 25),
    burbuja: attack('Burbuja', 'Agua', 'especial', 40, 100, 30, { bajaVelocidad: 10 }),
    azote: attack('Azote', 'Normal', 'fisico', 20, 100, 15)
};
