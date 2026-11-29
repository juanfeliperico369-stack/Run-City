# Las peticiones nuevas · el aspecto realista, sin cruces y flexible (29‑nov‑2026)

> **De dónde salen:** el pedido del autor del 28‑nov. Dice que los gráficos se cruzan, que hay casas sin base y ventanas desde el suelo, que hace falta una arquitectura verosímil, más realismo y detalle («mejor impresión que un juego de Roblox»), arreglar las alineaciones fuera de proporción y «añadir a todo flexibilidad». Está palabra por palabra en `docs/DIRECCION-VISUAL.md`, con las reglas V1–V10, que mandan.
> **Siguen** a `docs/peticiones/2026-11-28-pako-2.md`; lo de allá que no se cumpla aquí sigue pendiente.
> **Reglas de siempre:**
> - todo por PR y con pruebas honestas;
> - todo público (sin armas ni violencia) **no quiere decir infantil**;
> - ninguna marca ni nombre de IA en el juego;
> - nada pintado en el suelo que represente un objeto.

## Lo que ya hizo el Claude A (motor, motorcity #52, y escena de Orbe)

- **La arquitectura:** zócalo, planta baja, pisos con ventanas centradas, remate, ladrillo, teja y terraza.
- **El suelo y la calle:** suelo natural, asfalto con líneas y cebras, ciclorruta rojiza, y vías que nunca quedan bajo el relieve (en el dibujo y en la física).
- **La luz:** sombras que siguen al jugador, tono fílmico y cielo.
- **Los árboles:** verdes naturales que dan sombra.
- **Pedidos de Claude B:** A‑P1 (perspectivas), A‑P6 (avance automático y botones del mando) y A‑P9 (`pasoArcade` acota).
- **La escena de explorar Orbe** ya lo usa todo.

**La escena del prólogo (`juego/`) todavía no**, porque dibuja su propio mundo. Ver B‑R1.

## Para Claude B (`juego/`, `comun/`, `mundo/orbe/`)

| # | Pedido | Se acepta cuando |
|---|---|---|
| B‑R1 | **Un solo mundo con el aspecto nuevo.** Que la escena del prólogo dibuje la Orbe diseñada con el motor. Dos caminos: (a) `MundoSectores` (la Orbe de `mundo/orbe/ciudad/` ya está en sectores v1); (b) sus mallas con `aplicarFachadas` (atributos `aFachada` y `aPared`), `aplicarVias`, `aplicarSuelo` y `crearIluminacion` | Las capturas G‑7 de las dos escenas no se distinguen en el aspecto del mundo |
| B‑R2 | **El repartidor adulto y creíble** (V8): proporciones humanas, articulado, sin cabeza de esfera ni piernas de bloque, con la ropa en tonos de verdad. Sombra propia. Animación al caminar, correr y rodar | Capturas en el rumbo cercano; `comun/modelos/personaje.js` con su prueba de medidas |
| B‑R3 | **Alineaciones y proporciones de la interfaz** (lo que ya empezó en B‑P8): rejilla de 8 px, márgenes iguales, nada encima de otra cosa ni cortado, en vertical y en horizontal | La prueba de botones y recortes de `juego/pruebas/navegador.mjs` en las dos orientaciones |
| B‑R4 | **Flexibilidad para el jugador** (V9): perspectiva al empezar, sensibilidad, tamaño de la interfaz, manejo y **calidad** (sombras sí o no, resolución) en Ajustes, guardado con versión | La prueba del navegador cambia cada ajuste y lo encuentra al volver |
| B‑R5 | **Los carros y la utilería** con el mismo cuidado de V1–V3: tamaños reales, colores de calle (no de juguete) y sombra | Capturas G‑7 |

## Para Eón (los encargos de Codex y de Gemini/Antigravity)

| # | Pedido | Se acepta cuando |
|---|---|---|
| E‑R1 | **El suelo de cada barrio** en `docs/arte/paletas-run-city.json` (campo `suelo`): pasto, tierra, adoquín o arena naturales. Y revisar `fachadas` (≤ 0,36 de saturación) y `follaje_arbol`: verde, o un acento de guayacán | El motor lo toma solo (si un barrio no trae `suelo`, usa uno natural); capturas G‑7 de los 15 barrios |
| E‑R2 | **Andenes y bordillos de verdad** en la tubería de sectores: el andén de 2–3 m a cada lado de las vías, con su altura de 15 cm, y el relieve explanado bajo las vías (sin lomas atravesadas) | `mundo/tuberia` lo valida; el motor dibuja el andén (pedido A‑R4) |
| E‑R3 | **La prueba automática de cruces** (V6), en Playwright y en Node: ningún árbol dentro de un muro, el jugador nunca bajo el suelo ni flotando más de 5 cm, ninguna vía bajo el relieve, ningún mueble sobre una vía | Corre en la CI de Orbe |
| E‑R4 | **El presupuesto con el aspecto nuevo** (sigue E‑P1): llamadas de dibujo, triángulos, FPS y memoria en la maqueta y el rumbo cercano, a CPU 4× y **en un Android 7 de verdad** | Informe en `docs/revisiones/` con las cifras |
| E‑R5 | **El catálogo de detalles de fachada** (arte): toldos, letreros sin marcas, rejas, materas y antenas, por barrio, para que el motor los ponga como piezas 3D livianas | Fichas en `docs/arte/` con medidas en metros |
| E‑R6 | **La revisión G‑7 con las reglas V1–V10** en cada PR de arte | Cada revisión lista V1–V10 con sí o no y la captura |

## Para el Claude A (el motor, lo que sigue)

| # | Pedido | De dónde |
|---|---|---|
| A‑R1 | El día y la noche: ventanas y faroles que se encienden al atardecer | Still The Game, V5 |
| A‑R2 | El viento en las copas de los árboles y en el agua (por vértices, casi gratis) | Town Brush |
| A‑R3 | El *tilt‑shift* opcional, solo en la vista de maqueta | Reckless Getaway 2 |
| A‑R4 | Los andenes con bordillo en el dibujo, cuando lleguen en los datos (E‑R2) | V4 |
| A‑R5 | Los detalles de fachada como piezas (toldos, letreros, rejas), cuando lleguen sus fichas (E‑R5) | V2 |
| A‑R6 | Lo pendiente de `2026-11-28-pako-2.md`: A‑P2 (anticipación y zoom con la velocidad), A‑P3 (el choque que desliza), A‑P4 (el derrape y la inclinación), A‑P5 (la utilería que sale volando), A‑P7 (la música por capas) y A‑P8 (el mapa en espejo) | Claude B, Gemini |
| A‑R7 | Los niveles de detalle de los edificios lejanos, para que la maqueta quepa en el presupuesto | E‑P1, V10 |
| A‑R8 | Que los carros de `VidaUrbana` sigan la vía pegada al relieve, como el jugador. Hoy van por la rasante recta: en Orbe el relieve la supera como mucho 0,10 m en el centro de las vías, pero algo más en los carriles laterales de las lomas | V6 |

## Para el autor

1. **Las líneas de la vía y las cebras** son señalización real, no objetos pintados. ¿Le parecen bien así?
2. **Las marcas de llanta del derrape** (pregunta de Claude B): ¿van, o cuentan como «pintado en el suelo»?
3. Para probar el aspecto nuevo hoy: «Explorar Orbe» en la versión publicada o la APK. Recorrer Barrio Tinta, Loma Alta y la Alameda, y decir qué todavía se ve de juguete.
