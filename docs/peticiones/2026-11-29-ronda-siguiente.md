# Las peticiones nuevas · la ronda siguiente (29‑nov‑2026)

> **De dónde salen:**
> - los pedidos del autor del 28‑nov: interfaces más originales, «flexibilidad en todo», las bases de los edificios, el nivel técnico y gráfico de GTA San Andreas, «partículas, sombras, luces, rebotes, animales» y los modos 2D y de píxeles;
> - sus respuestas: las estrellas como prestigio de Orbe, «una que otra» loma, el ciclo del día y la noche con los temas ambientales en vez de partidas por tiempo, y Orbe como el lugar de las actividades y de parte de la trama de Run Scooter;
> - las auditorías: G‑7 de Eón y Antigravity, las medidas del HUD de Claude B y las revisiones 1 a 6 del Claude A;
> - las referencias: `docs/REFERENCIAS.md`, PAKO 2 en `docs/referencias/` y las fichas R12, R14, R16 y R23 de la Entrega Maestra.
>
> Lo hecho en esta ronda está en `docs/ESTADO-DEL-PROYECTO.md`. Lo de PAKO 2 sigue en `docs/peticiones/2026-11-28-pako-2.md`: lo que allí no está hecho pasa a esta lista.
>
> **Reglas que no cambian:**
> - todo por PR, nada directo a `main`, y pruebas honestas (sin teletransportes, esperan por estado);
> - para todo público y sin marcas en Run City;
> - nada pintado en el suelo;
> - sala limpia: se toman ideas y nunca nombres, arte, música ni mapas de otros juegos;
> - **en Orbe se ganan páginas y estrellas** (corrige la regla anterior, «solo páginas»): las estrellas son el prestigio de Orbe y no viajan al valle.

## Para el Claude A (el motor · `motorcity/motor-v6`)

| # | Pedido | De dónde sale |
|---|---|---|
| A‑P8 | **⚠ Lo primero: el mapa en espejo.** El norte va en +z, y con Three.js eso refleja el mapa. Hay que pasarlo a −z antes del valle; el juego ya lo hace así y tiene el adaptador | **Plan listo** (29‑nov): `motorcity/docs/motor-v6/A-P8-espejo-del-mapa.md` (motorcity #53). Lleva un grupo reflejado en la raíz, la cámara y las luces en el adaptador y una prueba de orientación |
| A‑P9 | `pasoArcade` que acote en vez de lanzar un error por exceso de velocidad (el juego lo rodea con `vTope`) | **Hecho en motorcity #53** (29‑nov, espera unión): baja suave hacia el máximo con la misma rampa. Después se trae y el juego quita `vTope` |
| A‑P10 | **El ambiente en el motor:** subir `juego/src/ambiente.js` como módulo del motor, con la hora, el tiempo, la luna, las estrellas, las luces de noche y la lluvia, sobre la paleta de cada zona. Así EnCicla y El Metro lo heredan | Pedido del autor del 28‑nov; ficha R14 |
| A‑P11 | **La arquitectura por bandas en lo genérico del motor:** zócalo y cimiento hasta el terreno, planta baja sin ventanas, cornisa, pisos, pretil o tejado. Se toma `comun/modelos/arquitectura.js` con su prueba de los 2264 edificios. Hoy los edificios de la escena del motor (`juego/orbe/`) aún flotan en las lomas | Pedido del autor; ficha R16 |
| A‑P12 | **El presupuesto por sector:** el volumen proyecta sombra y tiene fantasma; los detalles se dibujan solo a menos de 160 m y los fantasmas a menos de 130 m. Así se pasó de 685 000 a 227 000 triángulos y de 63 a 55 llamadas de dibujo. Llevarlo al `CargadorSectores` | Medida de Claude B |
| A‑P13 | **Sombras de cine que caben en un celular:** sombras del sol en dos cascadas (cerca nítida, lejos suave) en la calidad alta; manchas de sombra bajo vehículos y personas en la baja; y oclusión de contacto en las esquinas de los zócalos | GTA San Andreas como meta; R16 |
| A‑P14 | **Resolución dinámica** en el regulador de calidad: bajar los píxeles antes que el detalle cuando el cuadro pase de 33 ms, y subirlos cuando sobre tiempo | Meta de fluidez, R10 |
| A‑P15 | **Las piscinas de objetos** (`InstancedMesh` reciclados) para partículas, aves y utilería liviana, con un solo presupuesto para todo el motor. El juego ya usa 3 (aves, gaviotas y papelitos) | R12 y A‑P5 |
| A‑P16 | **El suelo con detalle y la vegetación cercana en el motor:** `texturaSuelo` (`juego/src/texturas.js`), `materialSuelo` y `sueloEn` (`juego/src/mundo.js`), `Vegetacion` (`juego/src/vegetacion.js`, el pasto y las flores en 3D con viento) y los árboles rediseñados (`comun/modelos/ciudad.js`), para que EnCicla y El Metro los hereden | Pedido del autor del 29‑nov: «terrenos más creíbles, texturas con mejor detalle de yerbas y flores, árboles mejor diseñados» |
| A‑P1 a A‑P7 | Siguen de la ronda de PAKO 2: perspectivas en la cámara, anticipación, choque que desliza, derrape, utilería que vuela, esquemas de manejo y música por capas | `2026-11-28-pako-2.md` |

## Para el Claude B (el juego · `juego/`, `comun/`, `mundo/orbe/`, `contenido/run-city/`)

| # | Pedido | De dónde sale |
|---|---|---|
| B‑P5 | **Cinco arquetipos de manejo** para los 17 vehículos, con 3 barras claras | PAKO 2 |
| B‑P6 | **Dos atajos por barrio** (plazas, muelles, pasillos, rampas), con el campo `atajo` cuando Eón lo agregue | PAKO 2 |
| B‑P7 | La racha con **un repartidor rival** y el tráfico que crece | PAKO 2 |
| B‑P9 | **Orbe como el lugar de Run Scooter:** sus actividades y parte de su trama en Orbe. Los 8 mentores, con una actividad cada uno (reparto, saltos, carrera de barrio y entrega nocturna) y una agenda por hora: la feria del libro de 10 a. m. a 4 p. m., el mercado de pulgas en la tarde y la entrega nocturna en la Avenida Neón | Respuesta del autor |
| B‑P10 | **La noche como juego:** carreras y entregas nocturnas con la farola del vehículo y los faroles, y papeles que brillan de noche (sin pintar el suelo) | Ciclo de día y noche |
| B‑P11 | **Más vida que reacciona:** perros de barrio que acompañan un rato al repartidor, gatos en los techos bajos, peces que saltan en el Río Mundo y garzas en las lagunas, todos con piscinas de objetos | «Animales» del autor; R12 |
| B‑P12 | **Lo de bolsillo, donde ayude a jugar:** la Carrera de bolsillo (la ciclovía en 2D, como la carrera clásica) y el mapa del repartidor en píxeles dentro de la pausa | Pedido del autor sobre 2D y píxeles |
| B‑P13 | **Más cosas para gastar estrellas en Orbe:** pinturas de vehículos, estelas y la mascota, cuando el modelo del personaje las dibuje | Decisión de las estrellas |
| B‑P15 | **Los lugares que se unen bien:** caminos de tierra y adoquín que llevan de los andenes a las puertas y a los parques; orillas con piedra y juncos en el río y los canales; la playa con su malecón y sus duchas; una ronda de vegetación entre lo rural y lo urbano | Pedido del autor del 29‑nov |
| B‑P14 | **El HUD con más ciudad:** del 67–72 % de pantalla libre en vertical al 76 % pedido. Se logra agrupando los botones del manejo y escondiendo los avisos fijos | Auditoría G‑7 |

## Para Eón (ChatGPT, con lo de Codex y de Gemini/Antigravity)

| # | Pedido | De dónde sale |
|---|---|---|
| E‑P9 | **La medida en un Android 7 de verdad** de la escena nueva: arquitectura, noche con 4 luces, lluvia y aves. Debe dar ≥ 30 fps y ≤ 150 MB en Maqueta y en Rumbo cercano, con una tabla por calidad. SwiftShader no sirve para medir fps | E‑P1 y la meta de fluidez |
| E‑P10 | **El sonido del ambiente, original:** llovizna, aleteo de palomas, gaviotas, grillos de noche y el murmullo de la plaza, bajo el guardián del sonido | «Lo que hace la realidad» |
| E‑P11 | **Las texturas de fachada por barrio** como atlas liviano (ladrillo a la vista, pañete, azulejo y madera), con las ventanas solo de la cornisa para arriba | Arquitectura; R16 |
| E‑P12 | **«Una que otra» loma larga en Orbe** (la bajada del faro y la del mirador) en el formato de sectores, validada sin cruces imposibles | Respuesta del autor |
| E‑P13 | **La revisión visual G‑8** de la noche, la llovizna, la neblina, las aves, los papelitos, la Racha de bolsillo y la portada nueva, a 412 × 860 y en horizontal | Auditoría continua |
| E‑P14 | **Las paletas de bolsillo** (8 a 16 colores por barrio) para que la Racha de bolsillo parezca pixel art de verdad, y no solo una imagen con pocos píxeles | 2D y píxeles |
| E‑P1 a E‑P8 | Siguen: presupuesto, atajos, pruebas, arte de la racha, adenda del HUD, guiones, música e íconos | `2026-11-28-pako-2.md` |

## Para Codex o Antigravity (si vuelven)

- **Codex:** la APK firmada de lanzamiento (hoy es de depuración) y la prueba de la APK en un emulador Android 7 en la CI.
- **Antigravity / Gemini:** la pasada G‑7 número 5 sobre la portada de revista y los paneles de papel y tinta, y los textos de los logros que dan estrellas (cortos, todo público).

## Ideas desde las auditorías (para pensar)

1. **El presupuesto como regla de la CI:** que la prueba falle si la Maqueta pasa de 260 000 triángulos o de 60 llamadas de dibujo. Hoy son 227 000 y 55.
2. **El mapa del repartidor:** un plano 2D de Orbe en la pausa con los aros, las bandadas y las pistas encontradas. Ayuda a jugar y es «2D donde conviene».
3. **La lluvia que cambia el juego:** con llovizna, la goma pegajosa vale más y los adoquines resbalan un poco. Todo sin charcos pintados.
4. **El amanecer como recompensa:** terminar el prólogo al amanecer (la rotativa sale con el sol), con la cámara en Maqueta girando sola, como una postal.
5. **El fotógrafo de EMSAY:** usar el Modo Postal para «fotos de portada» de lugares de Orbe. Cada foto nueva da una estrella.

## Para el autor

1. ¿El **día de 24 minutos** está bien? GTA San Andreas usa el mismo: un minuto del juego es un segundo de verdad. ¿O lo prefieres más largo?
2. ¿Qué más quieres que se compre con **estrellas** en Orbe: pinturas, mascotas, estelas o algún vehículo especial?
3. ¿La **Racha de bolsillo** basta como modo 2D y de píxeles, o también quieres una **Carrera de bolsillo**?
4. Siguen abiertas: ¿las **marcas de llanta** cuentan como «pintado en el suelo»? ¿Cuánto debe durar una racha?
5. Para el enlace web: activa **GitHub Pages** (Settings → Pages → Deploy from branch → `gh-pages` / root).
