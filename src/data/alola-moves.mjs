const move = (nombre, tipo, categoria, poder, precision, pp, extra = {}) =>
  ({ nombre, tipo, categoria, poder, precision, pp, prioridad: 0, ...extra });

// Movimientos introducidos en la séptima generación (Alola).
// Los que ya existían en el catálogo se reutilizan por clave.
export const ALOLA_MOVES = {
  martilloDragon: move('Martillo Dragón', 'Dragón', 'fisico', 90, 100, 15),
  giroVil: move('Giro Vil', 'Siniestro', 'fisico', 60, 100, 20, { bajaVelocidad: 100 }),
  fuerzaEquina: move('Fuerza Equina', 'Tierra', 'fisico', 95, 95, 10),
  escaramuza: move('Escaramuza', 'Hada', 'fisico', 90, 90, 10, { bajaAtaque: 100 }),
  piquete: move('Piquete', 'Volador', 'fisico', 60, 100, 20),
  puyaNociva: move('Puya Nociva', 'Veneno', 'fisico', 80, 100, 20),
  hidroariete: move('Hidroariete', 'Agua', 'fisico', 85, 100, 10),
  ariaBurbuja: move('Aria Burbuja', 'Agua', 'especial', 90, 100, 10),
  toqueAncestral: move('Toque Ancestral', 'Hada', 'fisico', 50, 100, 10, { hitsAllFoes: true }),
  patadaSaltoAlta: move('Patada Salto Alta', 'Lucha', 'fisico', 130, 90, 10, { retroceso: 30 }),
  laserVeloz: move('Láser Veloz', 'Eléctrico', 'especial', 70, 100, 10, { prioridad: 1 }),
  tenaza: move('Tenaza', 'Agua', 'fisico', 80, 100, 15),
  anclaje: move('Anclaje', 'Acero', 'fisico', 80, 100, 20),
  lariatOscuro: move('Lariat Oscuro', 'Siniestro', 'fisico', 85, 100, 10),
  meteorobola: move('Meteorobola', 'Dragón', 'especial', 100, 100, 5),
  sombraVil: move('Sombra Vil', 'Fantasma', 'fisico', 40, 100, 30, { prioridad: 1 }),
  golpeMente: move('Golpe Mente', 'Psíquico', 'especial', 80, 100, 15),
  alboroto: move('Alboroto', 'Normal', 'especial', 90, 100, 10),
  multiataque: move('Multiataque', 'Normal', 'fisico', 120, 100, 10),
  barrenaTelurica: move('Barrena Telúrica', 'Tierra', 'fisico', 100, 100, 10),
  golpeteo: move('Golpeteo', 'Bicho', 'fisico', 100, 100, 10),
  patadaTropical: move('Patada Tropical', 'Planta', 'fisico', 70, 100, 15, { bajaAtaque: 100 }),
  florCanon: move('Cañón Floral', 'Hada', 'especial', 130, 90, 5, { bajaAtaqueEspecial: 100 }),
  psicoColmillo: move('Psicocolmillo', 'Psíquico', 'fisico', 85, 100, 10, { rompePantalla: true }),
  rocaVeloz: move('Roca Veloz', 'Roca', 'fisico', 40, 100, 20, { prioridad: 1 }),
  danzaRevelacion: move('Danza Revelación', 'Normal', 'especial', 90, 100, 15),
  pielElectrica: move('Piel Eléctrica', 'Eléctrico', 'especial', 90, 100, 10, { bajaDefensaEspecial: 100 }),
  garraBrutal: move('Garra Brutal', 'Acero', 'fisico', 80, 100, 10),
  garraNociva: move('Garra Nociva', 'Veneno', 'fisico', 90, 100, 15),
  trituramenta: move('Trituramenta', 'Psíquico', 'especial', 80, 100, 10, { bajaDefensaEspecial: 20 }),
  cumbreEscarlata: move('Cumbre Escarlata', 'Fuego', 'fisico', 120, 100, 5, { bajaDefensa: 100 }),
  ondaToxica: move('Onda Tóxica', 'Veneno', 'especial', 95, 100, 10),
  golpeAureo: move('Golpe Áureo', 'Acero', 'fisico', 90, 100, 10),
  tinteSombrio: move('Tinte Sombrío', 'Siniestro', 'especial', 80, 100, 15),
  hojarascaOscura: move('Hojarasca Oscura', 'Planta', 'fisico', 90, 100, 10, { drenaHp: 0.5 }),
  picadura: move('Picadura', 'Bicho', 'fisico', 60, 100, 20)
};
