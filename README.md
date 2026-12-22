# Pokémon PvP

Juego fan de Pokémon para un jugador en el navegador: arma tu equipo, personaliza estadísticas, naturaleza, habilidades, objeto y movimientos, y combate contra equipos generados o contra un rival configurado a mano. Funciona sin conexión una vez instalado: todos los sprites, escenarios y el audio (sintetizado en tiempo real) son locales.

- **Motor:** [Phaser 4](https://phaser.io/) + [Vite 8](https://vite.dev/).
- **Contenido actual:** 689 especies (Kanto completo, 151; Johto completo, 100; Hoenn completo, 135; Sinnoh completo, 107; Teselia completo, 156; 28 formas/variaciones y 12 de otras regiones), 476 movimientos y 1378 sprites locales.
- **Idioma:** español.

## Inicio rápido

Requisitos: Node.js 20 o superior (recomendado 22) y npm.

```bash
npm install
npm run dev       # servidor de desarrollo con recarga en caliente
npm test          # pruebas unitarias (node --test)
npm run build     # compila a dist/
npm run online    # servidor de combates online (WebSocket, puerto 8787)
```

### Combate online con un amigo

1. En la máquina que hospeda (puede ser tu PC), ejecuta `npm run online` y deja el juego abierto con `npm run dev`. El servidor escucha en el puerto 8787.
2. En el juego, pulsa **COMBATE ONLINE → CREAR SALA** (con tu equipo ya elegido) y comparte el código de 6 caracteres con tu amigo.
3. Tu amigo abre el juego en la misma red (o por internet si tu router redirige el puerto 8787) y pulsa **UNIRSE CON UN CÓDIGO** introduciendo el código.
4. Ambos pulsan **ENVIAR MI EQUIPO Y JUGAR**: el servidor resuelve cada turno (ambos eligen a la vez) y reparte los resultados. Cada jugador ve los PS exactos de su equipo y solo el % del rival.

El servidor es autoritativo y no tiene dependencias nuevas (`server/server.mjs` + `server/battle-session.mjs`, Node ≥ 20). Para otro host/puerto, define `window.__ONLINE_URL__ = 'ws://host:puerto'` antes de cargar el juego.

En Windows también puedes abrir el juego con doble clic en `Abrir juego.cmd`.

> En PowerShell, si `npm` está bloqueado por la política de ejecución, usa `npm.cmd` (`npm.cmd test`, `npm.cmd run build`).

## Controles

- **Ratón o táctil:** pulsa botones, filas, celdas de IV/EV y espacios del equipo.
- **Teclado:** flechas para mover el foco entre controles (se resalta con un marco dorado), `Enter` para activar el control enfocado y `Esc` para volver a la pantalla anterior.
- **Diálogos:** los campos de texto aceptan escritura normal, `Backspace`, `Ctrl+V` y `Enter` para aceptar; `Esc` cancela. Los campos numéricos solo admiten dígitos y validan el rango antes de cerrarse.

## Estructura

```text
src/
  main.js                 Escena principal de Phaser: carga, menús y flujo de turnos
  style.css               Estilos mínimos del contenedor del lienzo
  modal-ui.mjs            Diálogos modales (texto, confirmación) y foco de teclado
  *-ui.mjs                Pantallas y widgets (equipo, rival, región, audio, ajustes, dobles…)
  audio.mjs               Música y efectos procedurales con Web Audio
  data/
    species.mjs           POKEMON, APRENDIZAJE y MOVIMIENTOS_INICIALES (especies base + Kanto)
    kanto-*.mjs           Tandas de datos de Kanto generadas desde PokeAPI
    johto-species.mjs     Datos de Johto generados con scripts/prepare-region.mjs
    johto-moves.mjs       Movimientos nuevos de la 2.ª generación
    hoenn-species.mjs     Datos de Hoenn generados con scripts/prepare-region.mjs
    hoenn-moves.mjs       Movimientos nuevos de la 3.ª generación
    sinnoh-species.mjs    Datos de Sinnoh generados con scripts/prepare-region.mjs
    sinnoh-moves.mjs      Movimientos nuevos de la 4.ª generación
    teselia-species.mjs   Datos de Teselia generados con scripts/prepare-region.mjs
    teselia-moves.mjs     Movimientos nuevos de la 5.ª generación
    forms-species.mjs     Formas/variaciones (Tótem, Rotom, Deoxys, etc.)
    moves.js              MOVIMIENTOS: catálogo completo (claves en camelCase ASCII)
    status.mjs            Estados, movimientos de estado y daño residual
    abilities.mjs         Ganchos de habilidades (daño, entrada, contacto, fin de turno…)
    customization.mjs     Estadísticas, naturalezas, ABILITIES, descripciones y guardado de builds
    items.mjs             Objetos, bayas y efectos de objeto
    teams.mjs             Equipos guardados (localStorage)
    opponent.mjs          Rival personalizado y equipos enemigos
    regions.mjs           Rangos de las nueve generaciones
    types.js              Tabla de tipos
    move-details.mjs      Fichas legibles de movimientos
    battle-settings.mjs   Ajustes de combate persistentes
    search.mjs            Búsqueda sin tildes ni mayúsculas
    text-input.mjs        Edición y validación de campos de texto y numéricos
  battle/
    damage.mjs, stats.mjs, accuracy.mjs, pp.mjs, trap.mjs, transform.mjs
    field.mjs, hazards.mjs, entry-effects.mjs, condition-effects.mjs,
    attack-effects.mjs, signature-effects.mjs, health-display.mjs, pacing.mjs
    ai.mjs, stats.mjs     Selección de movimientos/cambios del rival
    random-team.mjs       Generación de equipos enemigos
    doubles.mjs           Motor simplificado de combates dobles
scripts/
  download-sprites.mjs    Descarga los sprites que falten del catálogo
  prepare-region.mjs      Genera los datos de una región nueva desde PokeAPI
  move-slugs.mjs          Slugs de PokeAPI de todos los movimientos locales
  regions/                Plantilla de ficha de región
  prepare-kanto*.mjs      Scripts históricos usados para generar Kanto
  start-game.mjs          Servidor local + apertura del navegador (Abrir juego.cmd)
  generate-scenarios.mjs  Generación de escenarios SVG
public/
  sprites/pokemon/        <id>.png y <id>_back.png de cada especie
  escenarios/             Escenarios SVG v2 (los JPG _legacy ya no se precargan)
  portada/                Ilustración de portada
tests/                    Pruebas unitarias con node:test
REVISION.md               Revisión técnica y propuestas de mejora
```

## Reglas y datos: convenciones

- **Claves de movimiento:** camelCase ASCII, sin tildes ni ñ (`psiquico`, `punoFuego`, `aranazo`, `grunido`). El nombre visible sí lleva tildes (`Puño Fuego`). Las claves se usan en `APRENDIZAJE`, `MOVIMIENTOS_INICIALES`, `STATUS_MOVES`, habilidades, objetos y tests.
- **Nombres de movimiento:** únicos. El test `tests/catalog.test.mjs` falla si hay nombres duplicados, claves no ASCII, movimientos que nadie aprende o movimientos iniciales fuera del aprendizaje de la especie.
- **Especies:** cada entrada de `POKEMON` tiene `id` nacional de PokeAPI, tipos, color, estadísticas base, nivel y `localSprite`. Las especies de Kanto se añaden desde `kanto-species.mjs` y `kanto-completion.mjs`; el resto vive directamente en `species.mjs`.
- **Aprendizaje:** `APRENDIZAJE[nombre]` es la lista de movimientos que puede equipar el editor (máximo 16 en los scripts generadores) y `MOVIMIENTOS_INICIALES[nombre]` son los cuatro que trae por defecto. Ambos deben ser subconjuntos de `MOVIMIENTOS`.
- **Sprites:** `public/sprites/pokemon/<id>.png` (espalda del rival) y `<id>_back.png`. `preload()` de `main.js` solo carga rutas locales; si falta un archivo, `ensureSpriteFallbacks()` dibuja un marcador con el color de la especie. `tests/sprites.test.mjs` comprueba que existen los 560 PNG.
- **Estados:** si un movimiento puede causar un estado, añádelo a `STATUS_MOVES` en `src/data/status.mjs`; las descripciones de `move-details.mjs` se generan solas.
- **Efectos especiales:** muchos campos del movimiento (`healFraction`, `hazard`, `fieldEffect`, `pivot`, `drainFraction`, `retroceso`, `criticoAlto`, `cambios`, `subeAtaque`…) ya se interpretan en el motor y en las fichas. Los casos únicos se resuelven en `src/battle/signature-effects.mjs`, `condition-effects.mjs` o `attack-effects.mjs`.
- **Habilidades:** el nombre local se registra en `ABILITIES` (por especie) y `ABILITY_DESCRIPTIONS` en `src/data/customization.mjs`; la lógica vive en `src/data/abilities.mjs` y, si aplica, en `ai.mjs` o `battle/field.mjs`.
- **Persistencia:** todo usa `localStorage` con claves propias (`pokemon-pvp-audio-v1`, `pokemon-pvp-battle-settings-v1`, `pokemon-pvp-build-<nombre>`, equipos, rival, etc.). Los lectores están blindados con `try/catch` para funcionar también en Node durante los tests.

## Cómo añadir contenido

### Un movimiento nuevo

1. Añádelo a `MOVIMIENTOS` en `src/data/moves.js` (o a la tanda `kanto-*.mjs` correspondiente) con una clave ASCII única y un `nombre` visible único.
2. Si causa estado, añádelo a `STATUS_MOVES`. Si necesita una animación o sonido propios, regístralo en `battle/attack-effects.mjs`, `battle/signature-effects.mjs` o `audio.mjs`.
3. Añade su slug de PokeAPI en `scripts/move-slugs.mjs` si quieres que los scripts de región lo detecten como movimiento legal.
4. Inclúyelo en el `APRENDIZAJE` de al menos una especie (`src/data/species.mjs` o la tanda de su región) para que el test de catálogo no lo marque como huérfano.
5. Ejecuta `npm test` y `npm run build`.

### Una región nueva (Johto ya está integrada como referencia)

1. Copia `scripts/regions/region-template.mjs` a `scripts/regions/<region>.mjs` (`scripts/regions/johto.mjs` sirve de referencia) y rellena `id`, `prefix`, `output` y `rows`. Cada fila es `[id PokeAPI, Nombre, [[slugHabilidad, NombreLocal], …], [movimientos preferidos…], [movimientos extra opcionales]]`. El quinto campo garantiza movimientos que PokeAPI ya no lista en la última generación (útil para especies como Smeargle o Unown).
   - Las habilidades deben existir en `ABILITY_DESCRIPTIONS`; si la región trae habilidades nuevas, añádelas antes a `customization.mjs` y a `abilities.mjs`.
   - Los movimientos nuevos deben existir en `MOVIMIENTOS` y en `scripts/move-slugs.mjs`.
   - El script elige hasta 16 movimientos legales (los preferidos primero y el resto por afinidad con tipos y estadísticas) y los 4 primeros como iniciales.
2. Genera los datos y los sprites:

   ```bash
   npm run region -- scripts/regions/<region>.mjs --sprites
   # equivale a: node scripts/prepare-region.mjs scripts/regions/<region>.mjs --sprites
   ```

   Si algún sprite no se descarga, `npm run sprites` vuelve a intentar solo los que falten.
3. Registra el módulo generado (por ejemplo `src/data/johto-species.mjs`):
   - En `src/data/species.mjs`: importa `JOHTO_SPECIES`, `JOHTO_LEARNSETS` y `JOHTO_INITIAL`; añade `POKEMON.push(...JOHTO_SPECIES)` y mezcla aprendizaje e iniciales con `Object.assign`.
   - En `src/data/customization.mjs`: importa `JOHTO_ABILITIES` y extiéndelo dentro de `ABILITIES`.
   - No hace falta tocar `regions.mjs`: el rango de generación ya existe y la pantalla de selección de región filtra por `id`.
4. Ajusta nombres, tipos o movimientos manualmente si hacen falta (los scripts parten de datos de PokeAPI y el catálogo local).
5. Ejecuta `npm test`, `npm run build` y prueba una partida real con especies de la región.

> Los scripts `prepare-kanto.mjs` y `prepare-kanto-completion.mjs` se conservan como referencia histórica de cómo se generó Kanto; para regiones nuevas usa `prepare-region.mjs`.

## Pruebas y calidad

```bash
npm test                              # todas las pruebas
node --test tests/catalog.test.mjs    # una suite concreta
```

Las pruebas cubren datos (catálogo, sprites, regiones), personalización, equipos, rival, estados, habilidades, clima/campo, trampas, objetos, precisión, PP, IA, dobles, audio, búsqueda, fichas de movimientos y presentación de daño/estados. No hay pruebas E2E de la interfaz Phaser: los cambios visuales conviene comprobarlos con `npm run dev`.

El build avisa de que el chunk principal supera los 500 kB (Phaser va incluido); es un aviso informativo, no un error.

## Estado y próximos pasos

- Kanto está completo (151 especies), Johto también (100 especies, con 65 movimientos nuevos de 2.ª generación), Hoenn también (135 especies, con 85 movimientos nuevos de 3.ª generación), Sinnoh también (107 especies, con 76 movimientos nuevos de 4.ª generación) y Teselia también (156 especies, con 82 movimientos nuevos de 5.ª generación). El resto de regiones tiene presencia testimonial: Kalos 1, Alola 5, Galar 4 y Paldea 2.
- La revisión técnica inicial y la lista de mejoras pendientes (UX sin `window.prompt`, extracción del motor de turnos fuera de `main.js`, paridad de dobles, etc.) están en [`REVISION.md`](REVISION.md).

## Créditos y aviso legal

Proyecto fan sin ánimo de lucro. Pokémon y los nombres de especies y movimientos son marcas de Nintendo, Game Freak y Creatures Inc. Los sprites y datos de referencia provienen de [PokeAPI](https://pokeapi.co/); la música y los efectos de sonido se generan en el navegador con Web Audio.
