const move = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
  ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

// Movimientos introducidos en la octava generación (Galar).
// Los que ya existían en el catálogo se reutilizan por clave.
export const GALAR_MOVES = {
  asaltoBarriga: move('Asalto Barriga', 'Normal', 'fisico', 100, 100, 10),
  hidroarpon: move('Hidroarpón', 'Agua', 'fisico', 85, 100, 10),
  ramaAfilada: move('Rama Afilada', 'Planta', 'fisico', 40, 100, 40),
  manzanaAcida: move('Manzana Ácida', 'Planta', 'especial', 80, 100, 10, { bajaDefensaEspecial: 100 }),
  jugoMeloso: move('Jugo Meloso', 'Planta', 'especial', 100, 100, 10, { drainFraction: 0.5 }),
  sobrecarga: move('Sobrecarga', 'Eléctrico', 'especial', 80, 100, 15),
  golpeEspiritu: move('Golpe Espíritu', 'Hada', 'fisico', 75, 100, 15, { bajaAtaque: 100 }),
  obscuridad: move('Oscuridad', 'Siniestro', 'fisico', 80, 100, 10),
  pulsoTrampa: move('Pulso Trampa', 'Eléctrico', 'especial', 80, 100, 15, { trampa: true }),
  planchaCorporal: move('Plancha Corporal', 'Lucha', 'fisico', 80, 100, 15),
  ruedaAural: move('Rueda Aural', 'Eléctrico', 'fisico', 110, 100, 10, { subeVelocidad: 100 }),
  metalaser: move('Metaláser', 'Acero', 'especial', 140, 95, 5, { bajaAtaqueEspecial: 100 }),
  vastenergia: move('Vastaenergía', 'Psíquico', 'especial', 80, 100, 10),
  arenaArdiente: move('Arena Ardiente', 'Tierra', 'especial', 70, 100, 10, { quemadura: 30 }),
  despejeDeslizante: move('Despeje Deslizante', 'Bicho', 'fisico', 70, 90, 20, { pivot: true }),
  voltajeVirulento: move('Voltaje Virulento', 'Eléctrico', 'especial', 70, 100, 20),
  fitofuria: move('Fitofuria', 'Planta', 'fisico', 70, 100, 20, { prioridad: 1 }),
  punioOscuro: move('Puño Oscuro', 'Siniestro', 'fisico', 75, 100, 15),
  golpeSurreal: move('Golpe Surreal', 'Psíquico', 'fisico', 70, 100, 10, { siempreAcierta: true }),
  lanzaGlacial: move('Lanza Glacial', 'Hielo', 'fisico', 130, 100, 5),
  branquibocado: move('Branquibocado', 'Agua', 'fisico', 85, 100, 10),
  latigoPotente: move('Látigo Potente', 'Planta', 'fisico', 90, 100, 10),
  arieteMetalico: move('Ariete Metálico', 'Acero', 'fisico', 120, 100, 5, { recoilFraction: 0.33 }),
  chorroVeneno: move('Chorro de Veneno', 'Veneno', 'especial', 80, 100, 10, { envenena: 30 })
};
