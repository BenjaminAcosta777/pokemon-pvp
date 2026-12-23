// Movimientos introducidos en la sexta generación (Kalos).
// Los que ya existían en el catálogo se reutilizan por su clave.
const move = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
    ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

export const KALOS_MOVES = {
    fuerzaLunar: move('Fuerza Lunar', 'Hada', 'especial', 95, 100, 15, { targetStatChanges: { spa: -1 }, targetStatChance: 30 }),
    vozCautivadora: move('Voz Cautivadora', 'Hada', 'especial', 40, 0, 15, { siempreAcierta: true }),
    besoDrenaje: move('Beso Drenaje', 'Hada', 'especial', 50, 100, 10, { drena: true }),
    vientoFeerico: move('Viento Feérico', 'Hada', 'especial', 40, 100, 30),
    campoDeNiebla: move('Campo de Niebla', 'Hada', 'estado', 0, 100, 10),
    nieblaAromatica: move('Niebla Aromática', 'Hada', 'estado', 0, 100, 20, { curaEstado: true }),
    escudoReal: move('Escudo Real', 'Acero', 'estado', 0, 100, 10, { prioridad: 4, proteccion: true }),
    cargaParabola: move('Carga Parábola', 'Eléctrico', 'especial', 65, 100, 20, { drena: true, hitsAllFoes: true }),
    mofleteEstatico: move('Moflete Estático', 'Eléctrico', 'fisico', 20, 100, 20, { paraliza: 100 }),
    liofilizacion: move('Liofilización', 'Hielo', 'especial', 70, 100, 20, { efecto: 'congelacion', chance: 10 }),
    chorroDeVapor: move('Chorro de Vapor', 'Agua', 'especial', 110, 95, 5, { quema: 30 }),
    fuerzaTelurica: move('Fuerza Telúrica', 'Tierra', 'fisico', 90, 100, 10, { hitsAllFoes: true }),
    hojaMagica: move('Hoja Mágica', 'Planta', 'especial', 60, 0, 20, { siempreAcierta: true }),
    tormentaFloral: move('Tormenta Floral', 'Planta', 'fisico', 90, 100, 15, { hitsAllFoes: true }),
    campoDeHierba: move('Campo de Hierba', 'Planta', 'estado', 0, 100, 10),
    celebracion: move('Celebración', 'Normal', 'estado', 0, 100, 40),
    luzAniquiladora: move('Luz Aniquiladora', 'Hada', 'especial', 140, 90, 5, { cambiosPropios: { spa: -2 } }),
    aguijonLetal: move('Aguijón Letal', 'Bicho', 'fisico', 50, 100, 25, { veneno: 20 })
};
