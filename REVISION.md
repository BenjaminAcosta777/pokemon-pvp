# Revisión del proyecto · 2026-12-20

Revisión completa de código, datos, rendimiento, UX y tests antes de empezar con Johto.

## Estado de aplicación (actualizado)

- ✅ Sprites locales para todas las especies (560 PNG, 280 especies), descarga reproducible con `npm run sprites` y fallback visual.
- ✅ Pantalla de carga con progreso; los escenarios `_legacy` ya no se precargan.
- ✅ Claves de movimientos normalizadas a ASCII, duplicados y movimientos huérfanos resueltos, Cinderace completo y fichas de estado al 100 % corregidas.
- ✅ Pestaña placeholder de Megapiedras eliminada.
- ✅ `README.md`, `scripts/prepare-region.mjs` y `scripts/move-slugs.mjs` para preparar regiones nuevas.
- ✅ UX: los 9 `window.prompt`/`confirm` se sustituyeron por campos y diálogos en Phaser; navegación con flechas, `Enter` y `Esc`, con anillo de foco.
- ✅ Motor de turnos extraído a `src/battle/turn-engine.mjs` con tests (`tests/turn-engine.test.mjs`, `tests/johto.test.mjs`).
- ✅ Equipos guardados: renombrar, sobrescribir y reordenar el equipo actual.
- ✅ Johto completo: 100 especies (152-251), 65 movimientos nuevos de 2.ª generación en `src/data/johto-moves.mjs`, sprites locales y mecánicas nuevas en el motor (protección, aguante, golpes múltiples, maldición, pesadilla, canto mortal, etc.).
- ✅ Corregido `confirmLeaveBattle` en combates dobles (ahora pide confirmación antes de abandonar).
- ✅ Reglas de dobles unificadas con el motor individual: `doubles.mjs` reutiliza `beginMoveAction`/`performMoveOnTarget`/`applyEndOfTurnToPokemon` de `turn-engine.mjs` y el cálculo de estadísticas compartido `stat-calc.mjs`. Dobles ahora aplica las mecánicas de Johto (protección, aguante, golpes múltiples, maldición, pesadilla, canto mortal, relevo, etc.), Mutatipo/Líbero, trampas (`atrapa`), Capa Tóxica, Despejar con bajada de evasión, confusión bloqueada por niebla, inmunidad de Somnífero a Planta, Restos con mensaje, retroceso de Esfuerzo y reseteo de flags al cambiar. Tests: `tests/doubles.test.mjs` (92 en verde).
- ✅ Combate online por salas con código: botón **COMBATE ONLINE** en el menú, servidor WebSocket autoritativo sin dependencias (`server/server.mjs`, `npm run online`, puerto 8787) que resuelve turnos simultáneos con el mismo motor (`server/battle-session.mjs`), pantalla de sala/pantalla de batalla en `src/online-ui.mjs` y tests en `tests/online.test.mjs` (97 en verde). Ver «Combate online con un amigo» en el README.
- ✅ Hoenn completo: 135 especies (252-386), 85 movimientos nuevos de 3.ª generación en `src/data/hoenn-moves.mjs`, sprites locales y mecánicas nuevas en el motor (Mofa, Tormento, Truco, Intercambio, Deseo, Carga, Reserva/Escupir/Tragar, Constancia, Frío Polar, golpes 2–5, poder variable por PS). Tests: `tests/hoenn.test.mjs` (104 en verde).
- ✅ Animaciones y ambiente: partículas ambientales por escenario (polvo, hojas, chispas, nieve, brasas, estrellas), bocanada al lanzar proyectiles, golpes con más retroceso y aplastado elástico del atacante, balanceo idle también en dobles y online.
- ✅ Dos escenarios nuevos: **Volcán** (atarecer de magma) y **Galaxia** (arena orbital con nebulosas), seleccionables en Opciones (6 en total, persistentes).
- ✅ Música de combate seleccionable en Opciones → Sonido: tres temas originales estilo clásico (Clásico, Impulso, Dramático) con capas de arpegio/percusión, persistentes. No se usan temas de los juegos originales por derechos de autor.
- ✅ Catálogo de objetos de combate completo (111 objetos, 39 bayas): bayas de resistencia por tipo (×½), de estado, pinch de estadísticas, Jaboca/Rowap, Kee/Maranga; objetos de potencia (tipos ×1,2, Cinturón Experto, bandas, Chaleco Asalto), críticos (Lente Saturada, Puño Suerte, Palo), específicos de especie (Bola Luminosa, Hueso Grueso, polvos y dientes de Clamperl, Rocío Divino), placas de Arceus con cambio de tipo, rocas de clima, orbes, Casco Roca, Cinta Focus, Cáscara Muda, Hierbas Blanca/Mental/Espejo y Bola Férrea. Tests: `tests/items-expanded.test.mjs` (117 en verde).
- ✅ Teselia completo: 156 especies (494-649), 82 movimientos nuevos de 5.ª generación en `src/data/teselia-moves.mjs`, sprites locales y mecánicas nuevas en el motor (Antiaéreo, Empapar, Onda Simple, Juego Sucio con el Ataque rival, Niebla Clara, Calcinación, Sacrificio, Ofrenda, Pulso Cura, Isoguardia/Isofuerza, Sincrorruido, Eco Voz creciente y potencias variables: Carga Tóxica, Infortunio, Bola Voltio, Cuerpo Pesado, Poder Reserva…). Tests: `tests/teselia.test.mjs`.
- ✅ Formas/variaciones (28): genios Tótem de Teselia (Tornadus/Thundurus/Landorus Tótem), Deoxys (Ataque/Defensa/Velocidad), Giratina Origen, Shaymin Cielo, Rotom (Calor/Lavado/Frío/Ventilador/Corte), Castform climático, Wormadam (Arena/Basura), Darmanitan Daruma, Kyurem Negro/Blanco, Keldeo Ímpetu, Meloetta Danza, Basculin Azul/Blanco e Indeedee Hembra. Se asignan a la región de su especie base (`regionId`). Tests: `tests/forms.test.mjs` (126 en verde).
- ✅ Sinnoh completo: 107 especies (387-493), 76 movimientos nuevos de 4.ª generación en `src/data/sinnoh-moves.mjs`, sprites locales y mecánicas nuevas en el motor (Levitán, Embargo, Anticura, Conjuro, Psicocambio, Bilis, intercambios de estadísticas, Copión, Última Baza, Amago rompe-protección, Picoteo come-baya y potencias variables: Giro Bola, Castigo, As Oculto, Estrujón…). Tests: `tests/sinnoh.test.mjs` (112 en verde).
- ⏳ Pendiente: pulir UX de teclado en batalla; implementar mecánica de las habilidades que hoy solo tienen descripción; dar efecto a los ataques que siguen siendo daño plano (ver auditoría).

## Estado base

- 92 tests en verde (`npm.cmd test`), build correcto (`npm.cmd run build`).
- 280 especies, 233 movimientos, 560 sprites locales (Kanto 151 + Johto 100 completos).
- Kanto completo (151 especies). Resto de regiones con presencia simbólica: Johto 6, Hoenn 7, Sinnoh 6, Teselia 4, Kalos 1, Alola 5, Galar 4, Paldea 2.

## Puntos fuertes

- Buena separación de la lógica pura de batalla en `src/battle/` y datos en `src/data/`.
- Tests unitarios rápidos y variados (habilidades, clima, trampas, dobles, PP, objetos, robustez…).
- Audio procedural propio (`audio.mjs`) sin archivos externos.
- Respeto por `prefers-reduced-motion`, guards de `localStorage`, saneado de datos guardados.
- Ya hay scripts de generación de contenido (`scripts/prepare-kanto*.mjs`) que sirven de base para Johto.

## Hallazgos prioritarios

### 1. Sprites remotos en tiempo de ejecución (alto)
68 de las 186 especies (33 de Kanto, incluidas evoluciones icónicas como Charizard, Pikachu, Gengar, Dragonite, Snorlax y los legendarios) no tienen `localSprite` y se descargan de `raw.githubusercontent.com` al iniciar: **136 peticiones HTTP** solo de sprites. Sin internet (o con rate limit) esas especies se quedan sin imagen.
**Propuesta:** descargar los sprites que faltan a `public/sprites/pokemon/` con un script y poner `localSprite: true` a todas. Dejar un fallback visual si falta un archivo.

### 2. Carga inicial pesada y sin indicador (alto)
- Se precargan 372 imágenes de sprite.
- Se cargan 4 escenarios `_legacy` (JPG, ~899 KB) que ya no se usan porque existen los SVG v2 (~655 KB).
- La portada pesa 838 KB.
- No hay pantalla de carga ni barra de progreso: durante la precarga la pantalla queda vacía.
**Propuesta:** pantalla de carga con progreso, no precargar los `_legacy` (cargarlos solo como fallback) y, si hace falta, reducir el peso de la portada.

### 3. Lógica de combate concentrada en `main.js` (alto, riesgo para Johto)
`src/main.js` tiene 1.907 líneas. `performStatusAwareMove` ronda las 250 líneas y `resolvePlayerMove` / `resolveEnemyMove` están duplicados casi línea por línea. Los tests no cubren el flujo completo de un turno porque depende de la escena Phaser.
**Propuesta:** extraer un motor de turno puro (sin Phaser) que devuelva eventos/mensajes, y dejar `main.js` como responsable de UI y animación. Así se pueden testear turnos completos y añadir cientos de especies con red de seguridad.

### 4. UX: dependencia de `window.prompt` / `window.confirm` (medio)
Hay 9 usos (buscar Pokémon, buscar movimiento, mote, IV/EV, nivel, nombre de equipo, borrar equipo, nivel fijo, buscar rival). Rompen la estética del juego, son incómodos en móvil y algunos navegadores los bloquean.
También falta soporte de teclado (solo existe el `keydown` para desbloquear audio): no hay Esc para volver, Enter para confirmar, etc.
**Propuesta:** campo de texto propio en Phaser para búsqueda y nombres; confirmaciones integradas; atajos Esc/Enter/flechas.

**Resuelto:** `src/modal-ui.mjs` aporta `openTextInput` y `openConfirm` (con validación, error en línea, `Backspace`, `Ctrl+V`, `Enter` y `Esc`), y `src/data/text-input.mjs` concentra la edición/validación testeable. Los botones, filas, celdas de IV/EV y espacios del equipo se registran para navegación con flechas, `Enter` y `Esc`; las pantallas principales tienen `backAction`. No quedan usos de `window.prompt`, `window.confirm` ni `window.alert`.

### 5. Consistencia de datos (medio)
- `Cinderace`: su movimiento inicial `terremoto` no está en su learnset (`APRENDIZAJE`).
- Movimientos duplicados: `colmilloHielo` / `mordiscoHielo` (mismo "Colmillo hielo") y `garraDragon` / `garraDragon2` (mismo "Garra dragón").
- Movimientos que nadie puede aprender: `redViscosa`, `ataqueArena`, `garraDragon2`.
- Claves de movimiento con acentos o ñ (`psíquico`, `gruñido`, `arañazo`, `puño*`, `cañonResplandor`): funcionan, pero son frágiles para scripts y búsquedas.
- En el editor de objetos existe la pestaña "MEGAPIEDRAS · Próximamente" (placeholder).

### 6. Documentación y pipeline de contenido (medio)
No hay README ni documentación del formato de datos. Para Johto conviene:
- README con estructura, comandos (`npm.cmd test`, `npm.cmd run dev`, `npm run build`), convenciones y cómo añadir especies/movimientos.
- Un script genérico `prepare-region.mjs` parametrizable (ID de región) en lugar de duplicar `prepare-kanto.mjs`.

### 7. Detalles menores
- `move-details.mjs`: los estados con probabilidad 100 % se describen como "Puede dormir/paralizar" en vez de "Duerme/Paraliza".
- Equipos guardados: no se puede sobrescribir ni renombrar; al cargar uno no se avisa de que se reemplaza el equipo actual; máximo 6.
- No se puede reordenar el equipo (el primer espacio es siempre el activo en individual).
- Dobles tiene su propio motor (`battle/doubles.mjs`) separado del de individual: algunas reglas no tienen paridad exacta (p. ej. precisión en movimientos de estado). Conviene unificarlo cuando se extraiga el motor.
- Aviso de build por tamaño de chunk (>500 KB, por Phaser). No es grave; se puede ajustar o dividir.

## Plan sugerido antes de Johto (Fase 0)

1. Sprites locales para todas las especies + fallback.
2. Pantalla de carga y quitar precarga de escenarios legacy.
3. Correcciones de datos (Cinderace, duplicados, movimientos huérfanos, clave `psíquico` si se decide normalizar).
4. README + script de región reutilizable.
5. Sustituir `prompt`/`confirm` por UI propia y añadir teclado básico.
6. (Opcional pero recomendado) Extraer motor de turno testeable de `main.js`.

Con esto, Johto se puede añadir como una tanda de datos más, sin arrastrar deuda técnica ni riesgos de regresión.
