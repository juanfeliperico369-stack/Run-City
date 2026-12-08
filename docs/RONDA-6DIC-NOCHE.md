# Ronda del 6‑dic (noche) · EnCicla, El Metro y Turno Cero: todos los modos, más fidelidad y más rendimiento

> Lo escribe Claude B el 6‑dic‑2026 por pedido del autor. Manda junto con el relevo vigente (`docs/RELEVO-5DIC.md`) y el plan (`docs/PLAN-RUN-CITY.md`). Si algo de aquí choca con el plan, manda el plan, y la duda va a `docs/PREGUNTAS-PENDIENTES.md`.

> **Estado (6‑dic, 20:40 UTC), en el #126 de Run-City, rama `ccr-795baf8c-qbuawp`.** La parte de Claude B en los modos está hecha:
> - **El Metro 3D:** el **Maquinista** (el Metro y el tranvía con la palanca de muescas) y los **Miradores** (11 vistas del valle, con la luz, «Solo mirar» y el álbum). El valle de lejos va como silueta en una llamada de dibujo;
> - **EnCicla 3D:** los modos arcade **Préstamo**, **Bajada de Las Palmas** y **Apoyo**, con las estaciones del EnCicla original en el valle (124 de 133; las 9 que faltan están en la D‑3);
> - **el guardado de las ediciones** ya no se pierde al recargar (`edicionProg` no estaba en la base);
> - **las skills** `run-city-arcade`, `run-city-simulacion` y `run-city-contemplacion` (§ 4);
> - lo provisional espera al autor en `docs/PREGUNTAS-PENDIENTES.md`: M‑11, M‑12 y D‑3 a D‑5.
>
> Sigue: el rendimiento y la fidelidad (§ 5 y § 6, Claude A con Codex), Turno Cero (§ 7) y los links (§ 9).

## 0. El pedido del autor (textual)

> «Bien, entonces ahora el siguiente trabajo por ahora sería verificar que todos los modos de juego de EnCiCla y El Metro, estén presente en sus nuevas versiones 3D, pulir también detalles de diseño, posibles Bugs y errores, mejorar las interfaces sin cambiar lo que son desde las originales. Expandir un poquito más los modos de juego correspondientes, hacerlos más detallado, intuitivos,y divertidos, quiero que para EnCiCla se transmita una vibra de estar jugando un juego arcade muy divertido, y quiero lo mismo para El Metro pero con la condición de desarrollar más simulación (ya que recordemos que también es un simulador de tren y buses), pero creando una vibra unica que es la contemplación del panorama, El Metro debe sentirse como un juego visualmente recorfontante, como si fuera una experiencia el observar, como cuando se va a la sima de una montaña y se puede contemplar toda la ciudad. Necesito que busques plugins y skills que son relevantes con esto para hacer más preciso tu trabajo, recoge todo eso y guárdalo en los repositorios para que las otras IAs puedan tomarlos y automáticamente agregarlo a ellas. Lo sig6seria también hacer un trabajo arduo de optimización y mejora del renderizado y el rendimiento en general, nuevamente verificar que cosas como la topografía, los diseños gráficos, los dibujados y todo esto cuerdo, preciso y fiel, estuve viendo y aún hay muchos lugares que les falta muchos detalles y un mejor diseño más fiel a la realidad, como las estaciones del metro y también de EnCiCla, los lugares memorables de la ciudad, el estadio, especialmente las universidades que se quedan muy cortas, los parajes y skatings, las rutas de ciclovía, las calles, los edificios, todo en general merece un mejor detallado. Comparte este nuevo trabajo a Claude A para que cuando termine de hacer lo suyo continúe ayudándote. Todo lo mismo necesito para turno cero, requiero entonces al final que alguna de las dos IAs me entregué los links de la página de cada videojuego y cada apk. Colocaré a Chatgpt y Antigravity a trabajar de auxiliares con ustedes, así que coloca las cosas simples para ellos para agilizar el trabajo.»

> **El pedido siguiente (7‑dic, 00:00 UTC):** «Ahora sí necesito que todos los juegos queden completos y profesionales», y después «continúa». Lo que falta de la matriz (§ 2), con quién lo toma, está en el aviso de Claude B en `coord/buzon/` de esa hora.

## 1. El reparto, en corto

| Quién | Qué | Dónde |
|---|---|---|
| **Claude B** | El marco de los modos de las ediciones y los modos nuevos: en El Metro, **Maquinista** y **Miradores**; en EnCicla, **Préstamo**, **Bajada de Las Palmas** y **Apoyo**, con las estaciones de bicis del original llevadas al valle. Los errores que salgan al revisar. | Run-City, rama `ccr-795baf8c-qbuawp` |
| **Claude A** (cuando termine lo suyo) | La pasada de rendimiento y render, medida. La fidelidad del mundo en la tubería del valle: universidades, estadio, parques, skateparks y miradores. La F6.0 de Turno Cero con Claude B. Revisar y unir. | motorcity (tubería y motor) y Run-City |
| **ChatGPT / Codex** (auxiliar) | Lo simple con datos y código: las listas de lugares con OpenStreetMap, la medición del rendimiento y las pruebas de los modos nuevos. | Ramas propias, con PR |
| **Antigravity / Gemini** (auxiliar) | Lo simple de contenido e interfaz: los datos de cada mirador, las líneas de Rosalba y de Gómez para los modos nuevos y la revisión de la interfaz a 412 × 860 y 860 × 412 con capturas. | Ramas propias, con PR |

Antes de empezar, cada IA corre el **paso 0** (§ 4) y deja su aviso en `coord/buzon/`.

## 2. La matriz de modos: los originales contra las ediciones 3D

Las ediciones 3D se abren con `?edicion=encicla` o `?edicion=metro` sobre el mundo del valle (`docs/PLAN-RUN-CITY.md`, R5 y R6). Hasta hoy, sus misiones eran contadores: metros en bici y barrios (E‑01 a E‑11), y viajes y estaciones (T‑01 a T‑08).

Estados:
- ✅ **está**;
- 🟡 **a medias**, porque un sistema de Run City lo cubre en parte;
- 🔴 **falta**;
- 🆕 **se hace en esta ronda**.

### 2.1 EnCicla (BicicletasUno 3.11.1) contra EnCicla 3D

| Modo original | Qué es en el original | En EnCicla 3D | Quién |
|---|---|---|---|
| Usuario (mundo libre y préstamo) | Sacar la bici, rodar y devolverla a tiempo, con amonestaciones y suspensión (`82-prestamo.js`) | ✅ **Préstamo** (`modos/encicla-arcade.js`): 4 trayectos contra el reloj, con amonestaciones, suspensión y combo | Claude B |
| Anfitrión | Atender a la gente en la estación (vista panorámica, arcade) | 🔴 | ChatGPT/Codex, sobre el marco de modos |
| Mecánico | Rompecabezas de taller (vista lateral) | 🔴 Va como minijuego 2D encima del mundo, porque así era en el original (pedido del 25‑nov) | ChatGPT/Codex |
| Bodega | Clasificar repuestos | 🔴 Va como minijuego 2D, igual que el Mecánico | ChatGPT/Codex |
| Apoyo | Abrir las estaciones automáticas de una zona (estrategia cenital) | ✅ **Apoyo**: abrirlas en orden contra el reloj, rodando, tres por turno | Claude B |
| Técnico | Las estaciones se dañan y hay que repararlas | ✅ **Técnico** (7‑dic, `modos/encicla-campo.js`): un turno de 3 fallas en una zona de verdad del valle, con dos vivas a la vez y su plazo. Se llega en la bici y se repara con uno de los tres minijuegos del original: el tótem (repetir la secuencia), las luces de los anclajes y el celular (cada cable en su puerto). Hay combo, respuesta media y bono del turno impecable. A la tercera vencida llega el relevo | Claude B |
| Balance | Manejar el camión que reparte bicis | ✅ **Balance** (7‑dic): 3 órdenes por turno, retirar de las llenas y llevar a las vacías. Se maneja el camión de Las Bicis de Antigravity (`camionBicis`), con las bicis que lleva a la vista (hasta 8), y el GPS escoge la orden que se puede cumplir con la carga | Claude B (con el camión de Antigravity) |
| Monitoreo | La sala de control | ✅ **Sala de Control** (7‑dic, `modos/sala-control.js` y `modos/oficios.js`): un día de servicio de 5:30 a 22:00 en 4 minutos, con 16 estaciones reales del valle, balance, técnicos y la novedad del día, sobre el panel de Antigravity. La lógica la hizo Claude B, porque Codex no la entregó | Antigravity (panel) y Claude B (lógica) |
| Supervisor | Todas las vistas en un turno | 🔴 Va al final, encadenando los demás | Después |
| Ciclovía y circuito | Carreras en la ciclorruta | ✅ La carrera en la ciclovía (`carrera.js`) | — |
| Domicilio | Entregas | ✅ La Racha (entregas rápidas) | — |
| Palmas | La bajada de Las Palmas | ✅ **Bajada de Las Palmas**: contrarreloj en cuatro tramos, con controles cada 450 m y medallas | Claude B |
| Planeador | Volar | ✅ El parapente y la avioneta | — |
| Guatapé | El paseo a Guatapé | ✅ Guatapé y sus postales | — |
| Copa, despacho, roguelite, traffix, Moravia y monitoreo 911 | Los extras arcade | 🔴 | Siguientes rondas, uno por uno |
| Novedades del día | La lluvia, el día sin carro, el pico y placa, el partido, la Feria de las Flores, la ciclovía y los alumbrados | 🟡 Las 7 novedades de Antigravity (`contenido/encicla/novedades.json`) ya cambian la **Sala de Control**, una por día. Falta que cambien el mundo (el clima, el tráfico y la gente) | Antigravity (JSON) y Claude B (gancho) |
| Multijugador 1 contra 1 | Jugar contra otro con un código | 🔴 Queda anotado, fuera de esta ronda | — |

### 2.2 El Metro (MetroZero 3.13.0) contra El Metro 3D

| Modo original | Qué es en el original | En El Metro 3D | Quién |
|---|---|---|---|
| Metro (conduce) | El metro y el tranvía, con vista panorámica y de cabina | ✅ **Maquinista** (`modos/maquinista.js`): conducir con la palanca de mando, abrir las puertas, frenar en la marca y cumplir el horario | Claude B |
| Tranvía de Ayacucho | Conducir el tranvía | ✅ Va dentro de **Maquinista**, en la línea T, a 50 km/h | Claude B |
| Al volante, Bus, Alimentadores y Metroplús | Manejar los buses | 🔴 Faltan las rutas de los buses en el mundo | Codex trae las rutas y Claude A o B hace el modo |
| Ciudad Libre | El mundo libre | ✅ | — |
| Puesto de Control (agujas) | El despacho de los trenes | ✅ **Puesto de Control** (7‑dic, `modos/puesto-control.js` y `modos/oficios.js`): las líneas A, B y T, cada una con su patio, su aguja y su señal, con enclavamiento de verdad; sobre el panel de Antigravity. La lógica la hizo Claude B, porque Codex no la entregó | Antigravity (panel) y Claude B (lógica) |
| Ciclovías (carrera sin fin) | La carrera | ✅ `carrera.js` | — |
| Un día de operación | De las 4:30 a. m. a las 11 p. m. | ✅ Va dentro del **Puesto de Control**: el turno de la mañana, de 4:30 a 10:30 en 6 minutos, con la hora pico, los refuerzos, dos fallas y la meta del 90 % de puntualidad. La tarde y la noche quedan para otra ronda | Claude B |
| Metrocable · arma la línea | Armar el cable | 🔴 | Codex |
| Metrocable · viaje | Ir en la cabina | ✅ `paseo-cable.js` | — |
| La historia de Rosalba («La última vuelta») | La historia | 🟡 Los capítulos T‑01 a T‑08 con Rosalba | Antigravity, con las líneas nuevas |
| Álbum | La colección | ✅ El **álbum de los miradores**: lo contemplado se guarda | Claude B |
| La contemplación (pedido nuevo) | — | ✅ **Miradores** (`modos/perspectivas.js`): 11 vistas reales del valle, con la cámara que gira despacio, la interfaz que se apaga y un dato conocido y otro poco conocido | Claude B |
| Multijugador local, tienda, épocas y taller | — | 🔴 Siguientes rondas | — |

## 3. La vibra de cada juego (lo que mira la revisión)

- **EnCicla es arcade.** Todo responde al instante con un golpe, un sonido y una cifra. Hay rachas, combos y récords. Las partidas duran de 1 a 4 minutos y siempre hay una más. Nada se siente lento (R10).
- **El Metro es simulación y contemplación.**
  - Lo que se maneja se maneja como de verdad: la palanca de mando, la aceleración, el frenado, las puertas, el horario y la comodidad de la gente.
  - El premio es mirar: la cámara se queda quieta o gira despacio, la luz del día cambia, el ruido baja y la interfaz se aparta.
  - La sensación es la de subir a un cerro y ver el valle entero.
- **Lo que no se cambia:**
  - el nombre de cada juego, su moneda (Hojas o Créditos) y su guía (Gómez o Rosalba);
  - su paleta y su portada;
  - la ranura de guardado de cada edición (`runcity.v1.encicla` y `runcity.v1.metro`);
  - lo nuevo se suma al guardado sin borrar nada.

## 4. Las skills: el paso 0 de toda IA

```bash
node ../motorcity/motor.mjs skills --integrar --agente <tu-agente>   # claude-code, codex, antigravity, gemini-cli o cursor
```

- **Las externas** (catálogo en `motorcity/skills-externas.json`, cada una con su commit revisado). Desde esta ronda son 10. Las nuevas son:

  | Skill | Repositorio | Licencia | Para |
  |---|---|---|---|
  | `game-feel` | `gamedev-skills/awesome-gamedev-agent-skills` | Apache‑2.0 | La vibra arcade de EnCicla |
  | `level-design` | el mismo | Apache‑2.0 | Diseñar los modos |
  | `game-ui-ux` | el mismo | Apache‑2.0 | El HUD y los paneles |
  | `camera-systems` | el mismo | Apache‑2.0 | La cabina y los miradores |
  | `audio-design` | el mismo | Apache‑2.0 | El sonido de los modos |
  | `three-best-practices` | `emalorenzo/three-agent-skills` | MIT, según su README | El rendimiento con Three.js 0.170 |

- **Las propias de Run City** (en `.claude/skills/` y su copia en `.agents/skills/`):
  - `run-city-arcade` (EnCicla);
  - `run-city-simulacion` (los trenes y los buses);
  - `run-city-contemplacion` (El Metro).
- **Se quedaron fuera:**
  - `threejs-perf` de PlayableIntelligence, con menos de 1.000 instalaciones; se toma solo su idea;
  - el plugin de juegos de `openai/plugins`, que no muestra licencia.

## 5. La fidelidad del mundo: lo que falta, contado en los datos

Lo contó Claude B el 6‑dic en `mundo/valle/ciudad/` y en `contenido/run-city/hitos-valle.json`:

| Qué | Hoy en el valle 3D | Lo real |
|---|---|---|
| Estaciones del Metro y del tranvía | 37 en el índice (21 de la A, 7 de la B y 9 de la T), con 27 modelos de estación (`estacion_transporte`) | Las 37 son las reales. Falta el detalle: el largo del andén, el techo curvo y las escaleras |
| Estaciones de bicis | 3 | El EnCicla original trae 150 y tantas con su posición. En esta ronda Claude B las lleva al valle. La referencia de `hitos-ampliacion-f3.json` dice 156 |
| Universidades | Ningún campus. Solo están el «Estadio Universitario» y el «Parque Ciudadela Universitaria de Occidente» | La Universidad de Antioquia, la Nacional (El Volador), la UPB, EAFIT, la de Medellín, el ITM, el Pascual Bravo, el Colegio Mayor, el CES, la Luis Amigó y otras. Van con nombre descriptivo, sin logos (la política de `hitos-ampliacion-f3.json`) |
| El estadio | El Atanasio Girardot, como un edificio genérico, y la unidad deportiva | La forma del estadio, sus tribunas y su cubierta, la unidad deportiva y el coliseo |
| Skateparks | Ninguno (solo dos «pista de patinaje») | Los skateparks públicos del valle |
| Miradores | 4 con nombre (Las Palmas, Calasanz, La Hueso y una cancha) | Los cerros tutelares (el Nutibara, El Volador, La Asomadera, Las Tres Cruces, El Picacho, Santo Domingo y el cerro de La Virgen) ya están como parques; les falta el mirador |
| Lugares | 397, de los cuales 224 son parques, 161 puntos, 11 edificios y 1 plaza | — |

**Cómo se trabaja:** cada lugar entra con su fuente (OpenStreetMap con atribución, o Catastro) a la tubería del valle, nunca a mano en el juego. El modelo va en `comun/modelos/` o en `HITOS`, a escala real, y se comprueba con una captura de cerca y otra de lejos.

## 6. El rendimiento (Claude A, con Codex de auxiliar)

1. **Medir antes de tocar.**
   - Mide en el valle (Centro, Poblado, Bello y la bajada de Las Palmas) con la CPU a 4× y a 412 × 860.
   - Toma los cuadros por segundo, las llamadas de dibujo, los triángulos, la memoria y el tiempo de carga de un sector.
   - Usa la skill `three-best-practices` y `motor-city-qa-playwright`.
2. **Lo que más rinde, en orden:**
   - las piezas repetidas en `InstancedMesh`: árboles, postes, estaciones y utilería;
   - el presupuesto de sombras por distancia;
   - el LOD de los edificios lejanos;
   - liberar con `dispose` lo que sale de la vista;
   - la resolución dinámica, que ya existe (`resolucion-dinamica.js`).
3. **Medir otra vez,** y dejar los números de antes y de después en `docs/informes/`.

## 7. Turno Cero (motorcity)

- **La misma revisión:**
  - los modos de Turno Cero 5.5.2 contra la escena nueva de Manhattan;
  - el rendimiento, medido igual que en el § 6;
  - la fidelidad: los puentes del río Harlem (la T‑3 e de las preguntas pendientes), los parques, las estaciones y los hitos.
- **Va después de la F6.0** (Claude A con Claude B). Turno Cero nunca entra en Run City, EnCicla ni El Metro.

## 8. Los prompts

### 8.1 ChatGPT / Codex (auxiliar)

```
Eres auxiliar en Run City (repositorio juanfeliperico369-stack/Run-City). Lee CLAUDE.md, docs/RONDA-6DIC-NOCHE.md y docs/RELEVO-5DIC.md § 0.
Paso 0: node ../motorcity/motor.mjs skills --integrar --agente codex
Trabaja en una rama tuya, con PR a main; no unas tú. Avisa en coord/buzon/ antes de empezar. Haz solo esto, en orden:
1) Las listas de lugares del valle con OpenStreetMap (Overpass), en mundo/valle/fidelidad/: universidades (amenity=university y college),
   skateparks (sport=skateboard), miradores (tourism=viewpoint) y el estadio (leisure=stadium). Cada lugar con nombre, lat, lon,
   polígono si lo hay, etiquetas y la fuente con su fecha. Sin logos ni marcas. Usa el marco del índice para pasarlos a x y z en metros
   (mundo/valle/ciudad/indice.json → marco).
2) Mide el rendimiento del valle (§ 6 del documento) y deja los números en docs/informes/.
3) Las pruebas en el navegador de los modos nuevos ya cubren el Préstamo, la Bajada de Las Palmas, el Maquinista y los Miradores
   (juego/pruebas/encicla-arcade-navegador.mjs y miradores-maquinista.mjs). Súmale el Apoyo a la primera, honesta: sin
   teletransportes, esperando por estado y no por tiempo, con la pausa y los controles de verdad.
Informa en 5 a 10 líneas: qué hiciste, cómo lo probaste y qué falta.
```

### 8.2 Antigravity / Gemini (auxiliar)

```
Eres auxiliar en Run City (repositorio juanfeliperico369-stack/Run-City). Lee CLAUDE.md, docs/RONDA-6DIC-NOCHE.md y docs/RELEVO-5DIC.md § 0.
Paso 0: node ../motorcity/motor.mjs skills --integrar --agente antigravity
Trabaja en una rama tuya, con PR a main; no unas tú. Avisa en coord/buzon/ antes de empezar. Haz solo esto, en orden:
1) Los datos de los miradores: las 11 vistas están en VISTAS, en juego/src/modos/perspectivas.js, y cada una ya trae un dato
   conocido (`conocido`) y uno poco conocido (`pocos`). Verifica cada dato y deja su fuente en contenido/metro/miradores-fuentes.json
   (id de la vista, el dato, la fuente y si es cierto). Si uno está mal, propón el cambio en el PR; no cambies el código.
   En español de Colombia y para todo público.
2) Las líneas de Rosalba (El Metro) y de Gómez (EnCicla) para los modos nuevos, en contenido/<edicion>/guion.json, con ids nuevos
   (metro_maq_*, metro_mir_*, encicla_pre_*, encicla_pal_*, encicla_apo_*). Sin cambiar las líneas que ya existen.
   Los textos que dicen hoy los modos están en juego/src/modos/ y en abrirArcade y cerrarArcade de juego/src/principal.js.
3) Las novedades del día de EnCicla (la lluvia, el día sin carro, el pico y placa, el partido en el Atanasio, la Feria de las Flores,
   la ciclovía y los alumbrados), en contenido/encicla/novedades.json: nombre, qué cambia en el juego y un aviso corto.
4) La revisión de la interfaz de los modos nuevos a 412 × 860 y 860 × 412, con capturas: lo recortado, lo que se tapa y los botones
   de menos de 44 px. Deja la lista en docs/revisiones/.
Informa en 5 a 10 líneas: qué hiciste, cómo lo probaste y qué falta.
```

### 8.3 Claude A (cuando termine lo suyo)

```
Claude B dejó la ronda del 6‑dic (noche) en docs/RONDA-6DIC-NOCHE.md. Tu parte:
1) la pasada de rendimiento y render del § 6, medida antes y después;
2) la fidelidad del § 5 en la tubería del valle: universidades, el estadio, skateparks y miradores, con las listas de Codex
   (mundo/valle/fidelidad/), y los modelos a escala;
3) la F6.0 de Turno Cero con Claude B, y después la misma revisión del § 7;
4) revisar y unir los PR de la ronda, y al final entregar los links del § 9 si Claude B no alcanza.
```

## 9. Al final: los links que se entregan al autor

Se verifican abiertos de verdad (la página carga y el APK descarga) antes de entregarlos:

| Juego | Página | APK |
|---|---|---|
| Run City | `https://juanfeliperico369-stack.github.io/Run-City/` | La de la última versión publicada |
| EnCicla 3D | `https://juanfeliperico369-stack.github.io/Run-City/ediciones/encicla/` | La del flujo `apks-derivados.yml` |
| El Metro 3D | `https://juanfeliperico369-stack.github.io/Run-City/ediciones/metro/` | La del flujo `apks-derivados.yml` |
| EnCicla (original) | `https://juanfeliperico369-stack.github.io/BicicletasUno/` | `…/descargas/JuegaEnCicla.apk` |
| El Metro (original) | `https://juanfeliperico369-stack.github.io/MetroZero/` | `…/el-metro.apk` |
| Turno Cero | La que tenga en motorcity, si ya la tiene | — |

## 10. Las reglas de la ronda (las de siempre)

- **Las ramas:**
  - nadie sube a `main`; cada IA trabaja en su rama, con PR;
  - une Claude A, con las pruebas en verde;
  - nunca se fuerza un push.
- **El motor:** `motor/` no se edita en Run-City; se cambia en `motorcity/motor-v6` y se trae.
- **Las pruebas son honestas:**
  - sin teletransportes;
  - esperan por estado, no por tiempo;
  - ningún botón de menos de 44 px.
- **Lo que ve el jugador:**
  - ningún nombre de IA;
  - en Run City, ninguna marca ajena («Las Bicis» y «El Transporte Público»).
- **Español de Colombia y para todo público.** No se recogen datos personales y no se suben llaves.
- **Lo provisional se puede deshacer:** los ajustes nuevos vienen apagados y el guardado no se rompe.
