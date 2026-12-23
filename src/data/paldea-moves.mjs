const move = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
  ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

// Movimientos introducidos en la novena generación (Paldea).
// Los que ya existían en el catálogo se reutilizan por clave.
export const PALDEA_MOVES = {
  aquaCorte: move('Aqua Corte', 'Agua', 'fisico', 70, 100, 20, { criticoAlto: true }),
  punoJet: move('Puño Jet', 'Agua', 'fisico', 60, 100, 15, { prioridad: 1 }),
  giroHielo: move('Giro Hielo', 'Hielo', 'fisico', 80, 100, 15),
  genufendiente: move('Genufendiente', 'Siniestro', 'fisico', 85, 100, 10),
  bombaPoblacion: move('Bomba Población', 'Normal', 'fisico', 20, 90, 10, { golpes: 3 }),
  saltoBrinco: move('Salto Brinco', 'Bicho', 'fisico', 50, 100, 20, { bajaVelocidad: 100 }),
  abrecaminos: move('Abrecaminos', 'Planta', 'fisico', 50, 100, 20, { subeVelocidad: 100 }),
  aguaFria: move('Agua Fría', 'Agua', 'especial', 50, 100, 20, { bajaAtaque: 100 }),
  hiperTaladro: move('Hipertaladro', 'Normal', 'fisico', 100, 100, 5),
  dobleRayo: move('Doble Rayo', 'Psíquico', 'especial', 80, 100, 10),
  punoFuria: move('Puño Furia', 'Fantasma', 'fisico', 50, 100, 10),
  cannonArmatura: move('Cañón Armadura', 'Fuego', 'especial', 120, 100, 5, { bajaDefensa: 100 }),
  espadaLamento: move('Espada Lamento', 'Fuego', 'fisico', 90, 100, 10, { drainFraction: 0.5 }),
  electrochoque: move('Electrochoque', 'Eléctrico', 'fisico', 120, 100, 5),
  martilloColosal: move('Martillo Colosal', 'Acero', 'fisico', 160, 100, 5),
  desquite: move('Desquite', 'Siniestro', 'fisico', 50, 100, 10),
  pasoPalmeo: move('Paso Palmeo', 'Agua', 'fisico', 80, 100, 10, { subeVelocidad: 100 }),
  hidroVapor: move('Hidrovapor', 'Agua', 'especial', 80, 100, 10),
  colisionCurso: move('Curso Colisión', 'Lucha', 'fisico', 100, 100, 5),
  electroderrape: move('Electroderrape', 'Eléctrico', 'fisico', 100, 100, 5),
  mudaCola: move('Muda Cola', 'Normal', 'estado', 0, 100, 10, { pivot: true }),
  limpiezaGeneral: move('Limpieza General', 'Normal', 'estado', 0, 100, 10, { removeHazards: 'both' }),
  despalillar: move('Despalillar', 'Normal', 'fisico', 50, 100, 10, { subeVelocidad: 100 }),
  asaltoFiloso: move('Asalto Filoso', 'Dragón', 'fisico', 120, 100, 5),
  ultimoRespeto: move('Último Respeto', 'Fantasma', 'fisico', 50, 100, 10),
  colapsoLuminoso: move('Colapso Luminoso', 'Psíquico', 'especial', 80, 100, 10, { bajaDefensaEspecial: 100 }),
  ordenComensal: move('Orden Comensal', 'Dragón', 'fisico', 110, 100, 10),
  garraVoraz: move('Garra Voraz', 'Siniestro', 'fisico', 90, 100, 10),
  expulsarena: move('Expulsarena', 'Tierra', 'fisico', 60, 100, 10),
  golpeHielo: move('Golpe Hielo', 'Hielo', 'fisico', 75, 100, 15),
  cannonBaya: move('Cañón Baya', 'Planta', 'especial', 80, 100, 10),
  patadaAerea: move('Patada Aérea', 'Volador', 'fisico', 85, 100, 10),
  colmilloElectrico: move('Colmillo Eléctrico', 'Eléctrico', 'fisico', 65, 95, 15, { paraliza: 10 })
};
