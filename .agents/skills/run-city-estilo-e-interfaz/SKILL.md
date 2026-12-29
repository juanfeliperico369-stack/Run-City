---
name: run-city-estilo-e-interfaz
description: El estilo visual único y las interfaces de Run City Orbe, EnCicla 3D, El Metro 3D y la demo de Turno Cero - el acabado híbrido (tinta, color de tarde y viñeta, siempre encendido), la cámara que le sirve a cada juego, los emblemáticos y cómo rediseñar la portada, los ajustes y el HUD sin romper nada. Úsala antes de tocar juego/src/acabado.js, comun/modelos/hitos.js, la portada, los ajustes o el HUD de cualquiera de los cuatro.
---
# Run City · el estilo y las interfaces (9‑dic‑2026)

**El pedido del autor (9‑dic):** «quede pulido, limpio, original, genial y agradable a la estética», con «un diseño uniforme de estilos
híbridos, conviviendo juntos en cada fotograma sin necesidad de cambiar a opciones», filtros nuevos, y la cámara adaptada a cada juego.
Manda junto con `docs/PEDIDO-DEL-AUTOR-7DIC.md`, `docs/DIRECCION-VISUAL.md` y el pedido del 25‑nov (una sola cámara; nada pintado en el suelo).

## 1. El acabado híbrido: uno solo para los cuatro juegos
- **Dónde:** `juego/src/acabado.js` (clase `Acabado`). Run City lo usa en `principal.js` y las ediciones 3D en sus repositorios (BicicletasUno `src/3d/` y MetroZero).
- **Qué hace**, en un solo pase sobre la imagen 3D:
  - **la tinta:** una línea oscura donde salta la profundidad (el laplaciano), como un dibujo a mano sobre el 3D. Se apaga con la distancia;
  - **el color de la tarde de Medellín:** algo más de saturación y contraste, sombras frías y luces cálidas;
  - **una viñeta suave;**
  - **la luz** (26‑dic, 0.70): tono ACES al 45 %, neblina baja con el color del sol, y la oclusión y el resplandor de noche, que salen de una imagen a media resolución (`FRAG_OCLUSION`). Es lo único fuera del pase: con pocas muestras en el pase dejaba manchas.
  - **el cielo abierto** (29‑dic, 0.72): la luz con volumen (a un cuarto de resolución), el desenfoque al correr (compara con el
    cuadro anterior y nunca toca al jugador) y el color de la hora. Fuera del pase van el cielo con nubes y su mapa de entorno
    (`juego/src/cielo.js`), el espejo del agua (`espejo.js`, solo cerca del agua) y el polen y las luciérnagas (`aire-vivo.js`).
    Entra por etapas (`_subir` en `acabado.js`): al arrancar no hay nada de esto; sube solo con el cuadro en 30 ms o menos, y es lo
    primero que se suelta. Un efecto pesado nuevo va detrás de `acabado.extra`. Lo nuevo se apaga con calidad baja, si el teléfono no da y, si se mueve, con «menos movimiento». La prueba:
    `juego/pruebas/luz-y-cielo.mjs`. La tinta, la trama y la paleta mandan sobre cualquier efecto;
  - **la firma de cada juego** (`FIRMAS`, 14‑dic): la tinta, las sombras y las luces, el degradado, la bruma a lo lejos y lo propio
    de cada uno (las bandas de luz de EnCicla, el color guardado en las líneas de El Metro). Se escoge al crearlo
    (`new Acabado(r, { firma })`: `run-city`, `encicla` o `metro`; `clasica` es la de antes) y se compara con `?firma=` en Run City.
    Vive en el pase, nunca en el suelo, y nunca baja el contraste (`docs/DIRECCION-VISUAL.md` § 5).
- **Reglas:**
  1. **Siempre encendido, sin opción en Ajustes:** es el estilo del juego, no un filtro que se escoge.
  2. Con calidad baja o sin WebGL 2, se dibuja directo. Nunca se rompe la imagen.
     - **Flexibilidad:** en un teléfono que no da (la mediana del cuadro pasa de 45 ms en una ventana de 2 s), se acomoda solo:
       primero suelta la oclusión, el resplandor y el relieve (`DETALLE`), después el antialias y, si no alcanza, se dibuja directo. No vuelve en la sesión, para que no titile.
       `RUN_CITY.estado().acabado` dice en qué va: `completo`, `sin detalle`, `sin antialias` o `directo`.
     - Las cuentas del cuadro (`render.info`) son las de three.js, la escena sin el pase de las sombras, más la del pase.
       Así se mide el presupuesto de 45 llamadas del Centro (`juego/pruebas/centro-rendimiento.mjs`).
  3. Sirve para cámaras en perspectiva y paralelas: `uOrto` usa la profundidad lineal y `uEsc` mide la tinta en metros.
  4. **Nunca un filtro VHS, grano sucio ni aberración cromática:** la lectura al sol manda (lo que falló en PAKO 2).
  5. Un filtro nuevo va en el mismo pase y se mide:
     - antes y después a 412 × 860;
     - el tiempo de cuadro, que no puede subir más de 1 ms a CPU 4×.
- **Los modelos son del mismo estilo** (`comun/modelos/malla.js`):
  - colores planos con facetas;
  - lo que brilla con `emisivo` (ventanas, luces);
  - sin texto ni logos ajenos;
  - centrados en el origen, el ancho en x, el fondo en z y el frente hacia −z.

## 2. La cámara que le sirve a cada juego
| Juego | Cámara | Dónde |
|---|---|---|
| **Run City Orbe** | Combina métodos y debe seguir así: la cámara única que se acerca hasta casi tercera persona, los zooms, el cielo y las perspectivas de los modos | `juego/src/principal.js` (`camara3`), `motor/` (Motor City 6) |
| **EnCicla 3D** | **Cenital por defecto y ajustable** como la de Run City, hasta casi tercera persona (el autor, 13‑dic, N3), con la vibra arcade del original | BicicletasUno `src/3d/` (`camara.js`, `CamaraE3D`) |
| **El Metro 3D** | **Cenital siempre** (el autor, 13‑dic, N3). Solo cambia en los modos que tienen su propia vista (conducir, el cable, el volante), y esos ya van sobre el valle 3D, no con la vista 2D del original | MetroZero `src/3d/` |
| **Turno Cero (demo)** | **De persecución**, al estilo de los mundo abierto 3D (GTA III, True Crime, Mafia), con manejo arcade frenético (Reckless Getaway 2, PAKO): la cámara se mete detrás del carro al subir, y a pie se acerca. Trae derrape, nitro y huida con estrellas | `motorcity/juegos/turno-cero/juego/src/persecucion.js` y `escena.js` (`cam.entrarCarrera()`) |

Las ediciones son **el juego original entero**: solo cambia el mapa 2D por el valle 3D. **No llevan nada de Run City** (ni EMSAY, ni Orbe, ni su HUD o su logo, ni «Las Bicis»). Viven en sus repositorios, BicicletasUno (`src/3d/`) y MetroZero. El puente de `ediciones/` se retiró en A7 (14‑dic).

## 3. Rediseñar las interfaces: la portada, los ajustes y el HUD
**Dónde va cada cambio:**
- **Run City:** aquí, en `juego/` (`index.html`, `principal.js`, `estilos`).
- **EnCicla 3D y El Metro 3D:** **en el repositorio del original**: `BicicletasUno` (EnCicla) y `MetroZero` (El Metro), con sus pruebas y su CI. Así el original y su edición 3D nunca se separan.
- **Turno Cero:** en `motorcity/juegos/turno-cero/`.

**Reglas (nivel Piso de `motor-city-diseno-ui`, que bloquea la entrega):**
1. **El centro es del juego:**
   - el HUD va en las esquinas y es translúcido;
   - ningún aviso tapa al jugador;
   - se prueba en vertical (412 × 860) y en horizontal.
2. **Lo táctil:**
   - botones de 44 px o más;
   - nada recortado;
   - contraste AA (4,5:1 en el texto, 3:1 en los íconos);
   - `:focus-visible`;
   - movimiento reducido (`prefers-reduced-motion`).
3. **La portada:**
   - el mundo vivo detrás;
   - **una sola acción principal («Jugar»)**; los modos, los ajustes y los créditos, secundarios.
   - Sin cejas en mayúsculas sobre cada título, sin tarjetas vacías y sin degradados púrpura de plantilla.
4. **Los ajustes:**
   - agrupados en Imagen, Sonido, Controles y Accesibilidad;
   - cada cambio se ve al momento;
   - lo nuevo viene apagado y **no rompe el guardado** (`runcity.v1`, `juegaencicla.v1`, `elmetro.v1`).
5. **El HUD:**
   - jerarquía clara: primero el dato que se usa jugando (tiempo, misión, velocidad), luego el secundario;
   - cifras tabulares;
   - una sola dirección de luz (arriba a la izquierda), igual que el 3D.
6. **La paleta de cada juego** (acentos, nunca en el suelo):

   | Juego | Paleta |
   |---|---|
   | Run City | **El valle en flor (14‑dic):** el verde del cerro `#17382f` y `#2f6b52`, el ladrillo `#a8442b`, el guayacán `#f4c430`, el rosado de la tarde `#e9879f` y la niebla `#eef1e8`, con la tinta `#12201b`. El logo es la manzana del valle en la isla y la marca de bloque con su lado de ladrillo (`herramientas/logo/dibujar.mjs`); cada pieza de la interfaz es una pieza de la maqueta: la cara en niebla y su lado abajo, sin sombra corrida ni mayúsculas sostenidas. El detalle, en `docs/DIRECCION-VISUAL.md` § 4 |
   | EnCicla | El verde de su original |
   | El Metro | Los colores de sus líneas (sin cambiarlos) |
   | Turno Cero | La noche, con el rojo y azul de la sirena |

7. **Textos:**
   - español de Colombia, para todo público;
   - **ningún nombre de IA en lo que ve el jugador**;
   - ninguna marca ajena en Run City.

## 4. Los emblemáticos del valle
- **Modelos:** en `comun/modelos/hitos.js` (`HITOS`).
- **Dónde van:** en `juego/src/valle-compartido.js`, que los comparte con las ediciones:
  - `OBJETOS` reemplaza un edificio de los datos por su id, y `fijo: true` evita que se estire al alto de los datos;
  - `PIEZAS` las pone sueltas, con `base_m` y `zocalo_m`.
- **Para que no se atraviesen:** el modelo macizo lleva su piso en `PISO_PIEZA` (`juego/src/mundo.js`), y su zócalo hace de pared.
- **Lo abierto,** como la plaza de las luces, va en `PIEZA_ABIERTA` y no se oculta.
- **Se ubican con datos:**
  - el punto con nombre en el sector (`hitos`);
  - un hueco sin edificios ni vías;
  - la base en lo más alto de la huella, con zócalo por el lado bajo.
- **Se prueban** con:
  - `juego/pruebas/modelos.mjs` (todos los `HITOS`);
  - `fase4-valle.mjs` (la lista de los activos);
  - una mirada en el navegador.

## 4b. Flexibilidad: nada tosco (pedido del autor, 9‑dic)
Al autor no le gustó que una estación se cruzara con una cancha. Pide que todo tenga *flexibilidad*: que nada sea, se vea ni se juegue tosco.
- **Nada se atraviesa con nada.** Cuando dos fuentes de datos chocan (una cancha de Overture y el viaducto de OpenStreetMap, por ejemplo), la pieza menos importante **se acomoda**:
  1. primero se corre;
  2. después se achica de a poco, sin bajar de la medida de su clase;
  3. solo si ni así cabe, no se pone, y deja su lugar limpio (la terraza plana).
- **Cómo lo hacen las canchas:** `acomodarCancha` en `juego/src/mundo.js`, con los estorbos de `_estorbosDeCanchas`, que son el viaducto, los rieles y las estaciones. La prueba es `juego/pruebas/canchas-estorbos.mjs`. Usa el mismo patrón para lo que agregues: bancas, kioscos, paraderos o piezas.
- **Lo real manda:** un estadio que existe (el Cincuentenario) no se toca. Se acomoda lo genérico o lo que trae un dato dudoso.
- **Lo que se mueve también es flexible:**
  - la cámara, los vehículos y la gente aceleran, frenan y giran con curvas suaves;
  - el choque desliza en vez de frenar en seco;
  - nada aparece ni desaparece de golpe a la vista: se desvanece o entra por fuera del cuadro.
- **Los modelos se adaptan a su sitio:**
  - se apoyan en lo más alto de su huella, con zócalo;
  - las estaciones del Metro se alinean y se centran sobre el viaducto (`_asiento`);
  - nada flota y nada queda enterrado.

## 5. Cómo se revisa (antes de pedir la unión)
1. `node pruebas/todo.mjs` en verde, más la prueba del navegador del juego que tocaste.
2. Capturas reales a 412 × 860 (vertical) y en horizontal:
   - de día y de noche;
   - la portada, los ajustes, el HUD jugando y un modo.
   - Nunca se revisa solo leyendo el CSS.
3. Mide el tiempo de cuadro a CPU 4× con la skill `motor-city-qa-playwright`. Que no empeore.
4. Que nada se cruce: busca canchas, piezas o modelos que se atraviesen con vías, viaductos o estaciones (la prueba de las canchas te sirve de plantilla).
5. Tu entrada en `docs/BITACORA.md` y tu aviso en `coord/buzon/`.
