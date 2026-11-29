# Referencias de videojuegos · cómo se debe ver y sentir (28‑nov‑2026 · Encargo G‑1)

> **Lo pidió el autor:** «ten muy en cuenta que en esas referencias a videojuegos está cómo quiero que se vea y se sienta todo esto», y «hay que usar muchas más referencias que están por allí, ve encontrándolas y teniéndolas en cuenta mientras avanzas».
> **Las reglas:**
> - **sala limpia:** se toman ideas, sensaciones y mecánicas; nunca código, arte, sonidos ni nombres de juegos ajenos;
> - esta lista crece mientras se avanza: quien encuentre otra la agrega con dónde aparece y qué se toma.

---

## 1. Las del autor (las que mandan)

| Referencia | Dónde la dio el autor | Qué SÍ se toma para Run City (y sus derivados) | Qué NO se toma |
|---|---|---|---|
| **GTA: Chinatown Wars** | Prompt maestro (`motorcity/docs/referencias/renacimiento-cenital-2026/MASTER-PROMPT-VALLE-CITY-TURNO-CERO.md`), la visión y las 13 referencias | **La vista:** la ciudad clara desde arriba, ligeramente inclinada (`~50°`); el sombreado plano; los edificios altos, arcos y viaductos que se vuelven transparentes (`0.28`) cuando tapan al jugador; el HUD limpio; las misiones cortas de 3 a 5 min | Violencia, temática criminal adulta (queda para Turno Cero 18+) ni menús recargados de íconos pequeños |
| **Reckless Getaway 2** | Prompt maestro y las 13 referencias | **La maqueta:** montañas facetadas, el desenfoque de maqueta arriba (*tilt‑shift*), objetos livianos que se rompen y salen volando, aceleración explosiva y un control que se entiende en un segundo | Destrucción caótica permanente o calles lineales sin lógica urbana |
| **GTA 2** | Prompt maestro y `INFORME-MAESTRO-MOTOR-CITY-CENITAL-2026.md` § 3.2 | Arquitectura nítida en perspectiva real; personajes y vehículos que se leen bien desde arriba; identidad cromática por barrio; señales y flechas sobre el pavimento; las luces de noche | Cámara estrictamente a 90° (aplana puentes y pendientes) o tono sombrío |
| **GTA San Andreas** | La visión (`motorcity/docs/VISION-Y-MISION.md`) y el pedido del 28‑nov‑2026: «llegar a su nivel técnico y gráfico en el motor y el videojuego» (cómo y hasta dónde: `docs/ESTADO-DEL-PROYECTO.md` § 7) | La libertad del mundo abierto, el sentido épico de viajar entre ecosistemas distintos (isla de Orbe → montaña de Las Palmas → Valle de Aburrá → embalse de Guatapé), líderes locales con personalidad y los vehículos para todo. **Sus técnicas, que caben en un celular:** el mundo que se carga por pedazos, los modelos lejanos simples con niebla, el día de 24 min, la luz de día y de noche guardada por vértice, el tiempo (lluvia y neblina) y la vida de la calle | Mapa desproporcionado sin hitos claros o controles con exceso de botones |
| **Free Gear y Sprint Club Nitro** | Prompt maestro (`MASTER-PROMPT-VALLE-CITY-TURNO-CERO.md` § Subsistema D) y la visión de Turno Cero | Las carreras retro pseudo‑3D por segmentos con doble pasada y recorte vertical de colinas (`maxY`), para Turno Cero (F6) | No reemplaza la carrera 3D sobre la ciclorruta real de Run City |
| **PAKO 2** (Tree Men Games) | El video que mandó el 28‑nov‑2026: «aprende de él, precisamente como deseo que sea todo esto». Ficha completa en `docs/referencias/pako-2.md` | **El control de un segundo** (avanza solo y dos toques giran: ya está como «Avanza solo» en Ajustes), la vista de pájaro con la de tercera persona (nuestra cámara única del § 5), **recoger en un punto y entregar en otro** con una presión que crece, una mejora distinta en cada partida, partidas cortas con puntaje y una música con pulso | Su nombre, arte, música y mapas; las armas, la policía y la destrucción (Run City es para todo público) |
| **Run Scooter** (`RunRunZero`, del autor) | Todo el proyecto | La carrera sobre la ciclorruta, su sensación, sus 17 vehículos, sus 8 mentores, sus 15 temas por tramos (que son los barrios de Orbe) y sus 112 páginas perdidas de EMSAY (`docs/planos/run-scooter.md`) | Los errores detectados en la auditoría 2.5.0 (portada de 12 botones, 3 avisos apilados, trampa al pre-saltar, hielo mudo) |
| **Juega EnCicla** (`BicicletasUno`, del autor) | El pedido del 28‑nov y `docs/planos/encicla.md` | **La sensación arcade (R10):** nada se siente lento (0 a tope en `~2 s` en bici, frenar en `~0,8 s`, a pie en `≤ 0,3 s`), los 9 oficios, las hojas, el turismo guiado y los consejos viales | El mapa 2D plano con parches `99z*` y los minijuegos en esbozo |
| **El Metro** (`MetroZero`, del autor) | El pedido del 28‑nov y `docs/planos/metro.md` | La red integrada sobre sus recorridos reales (trenes, cables, tranvía y buses), Rosalba, la Cultura Metro, el turismo por estaciones y los créditos con bonificaciones | Los 17 botones de la Ciudad Libre 2D y los clones arcade abstractos |

---

## 2. Las 13 de Turno Cero (Manhattan · `motorcity/docs/GETAWAY-13-REFERENCIAS.md` y `REFERENCIAS-MANHATTAN-13.md`)

Reckless Getaway 2 · Getaway · #DRIVE · Solar Smash · Space Frontier 2 · WorldBox · Bullet Echo · Idle Drift: JDM Race · PAKO 2 · PAKO Forever · PAKO 3 · PAKO Highway · GTA: Chinatown Wars.

**Lo que sirve ya para Run City:**
- **#DRIVE** (`INFORME-MAESTRO-MOTOR-CITY-CENITAL-2026.md` § 3.6): la percepción de velocidad mirando adelante del rumbo, la iluminación cálida y un universo de carretera estilizado por biomas, que encaja con los 4 tramos de carretera de Run Scooter (`Costa`, `Desierto`, `Nevado` y `Bosque de lagos`).
- **La familia PAKO** (`PAKO 2`, `PAKO Forever`, `PAKO 3`, `PAKO Highway`, `INFORME-MAESTRO` § 3.4): un control inmediato de un segundo, cámara estable con avance moderado, siluetas low‑poly reconocibles al instante y bonificación por pasar rozando (*near-miss* de `RunRunZero/src/data.js:159, 199`).
- **Getaway:** microarenas portuarias cerradas (como los pasillos entre contenedores de **Puerto Viejo / Puerto Nórdico** en Orbe) para aprender a derrapar y esquivar.
- **Idle Drift: JDM Race:** una economía y un taller ligados a la habilidad y a mejoras que se sienten de verdad en el manejo (`Velocidad`, `Impulso`, `Manejo` y `Frenos`).
- **WorldBox:** simulación con presupuestos por distancia (activo cercano `80–150 m`, agregado medio y diferido por sector) para que la ciudad viva sin ahogar celulares modestos.

El resto (tono neo‑noir 18+, sigilo táctico de *Bullet Echo*, escalada policial) se queda para **Turno Cero** en la fase F6 (donde **Manhattan** es el lugar central, decisión R14).

---

## 3. Las que aparecen en los documentos técnicos del motor (`motorcity/docs/`)

| Referencia | Dónde aparece | Qué se toma para Run City y Motor City 6 |
|---|---|---|
| **GTA 1 / OpenGTA** (1997) | `motorcity/docs/referencias/renacimiento-cenital-2026/INFORME-MAESTRO-MOTOR-CITY-CENITAL-2026.md` § 3.1 | **Verticalidad semántica en cenital:** separar suelo (`nivel: -1` río), calzada (`nivel: 0`), viaducto/puente (`nivel: 1`) y cables (`nivel: 2`), y abrir el zoom suavemente al subir la velocidad |
| **Townscaper** | `motorcity/docs/INVESTIGACION.md`, `PLAN-EVOLUCION-CLAUDE.md` y `docs/planos/motor-city.md` § 2 | Las reglas locales por semilla para generar lo genérico (manzanas y casas que encajan solas por comuna/barrio sin guardarse en disco) y el encanto de maqueta |
| **Cities: Skylines y SimCity (2000 / 4)** | `motorcity/docs/INVESTIGACION.md` y `MOTOR-CITY-ENTREGA-MAESTRA.md` (R15) | La ciudad entendida como un sistema vivo; la legibilidad de avenidas, parques, mobiliario urbano y capas de transporte |
| **Mini Metro** | `MetroZero/docs/EVOLUCION-EL-METRO-CLAUDE.md` | La claridad cromática y geométrica de las líneas y transbordos de *El Transporte Público* (y del juego derivado *El Metro*) |
| **Driver, Burnout, Need for Speed y Crazy Taxi** | `motorcity/docs/MOTORES-CLASICOS-INGENIERIA.md`, `INVESTIGACION.md` y skill `encicla-game-feel-y-diseno` | La sensación de manejo arcade con peso, la flecha/rumbo claro hacia la entrega (*Crazy Taxi*) y los atajos urbanos con riesgo/recompensa |
| **Super Arcade Racing y Pixel Wheels** | `INFORME-MAESTRO-MOTOR-CITY-CENITAL-2026.md` § 3.7 | Precisión de trayectoria y colisión en vista cenital, recuperación rápida tras un roce (deslizamiento elástico contra bordes, nunca detención seca frustrante) y rivales que respetan la línea |
| **Pole Position, OutRun, Lotus y Top Gear** | `INFORME-MAESTRO-MOTOR-CITY-CENITAL-2026.md` § 3.8–3.9 | El linaje de proyección por segmentos y lectura de curvas/colinas para el modo de carreras retro de Turno Cero (F6) y el horizonte de carretera |
| **Zelda: Breath of the Wild** | `motorcity/docs/INVESTIGACION.md` y `docs/planos/motor-city.md` (`89-quimica-mundo`) | La química sistémica del mundo: la lluvia moja el asfalto, forma charcos y reduce el agarre lateral; el viento mueve las copas de los árboles y las cometas del Alto Andino |
| **Subway Surfers, Jetpack Joyride, Alto's Odyssey, OlliOlli World, Jet Set Radio y Paperboy** | `RunRunZero/docs/AUDITORIA-CRITICA-2026-11-27.md` y skill `run-scooter-game-feel` | **La carrera en la ciclovía (§ 6):** *coyote time* (`120 ms`) y búfer de salto (`140 ms`) (*Subway Surfers*), lanzamiento de entregas a buzones (*Paperboy*), fluidez de pendientes y clima (*Alto's Odyssey*), encadenar *grinds* en barandas sin castigar pre-saltos (*OlliOlli World* / *Jet Set Radio*) y el vuelo del Jetpack de la Capitana Cometa (*Jetpack Joyride*) |
| **Celeste** («Celeste & Forgiveness») | `BicicletasUno/src/js/99i-perdon.js` (`docs/planos/encicla.md`) | El perdón en los saltos y esquives: hitboxes justos por clase de vehículo y asistencia sutil de alineación en carriles para controles táctiles |
| **Hunter Assassin** (Ruby Games) | `BicicletasUno/src/js/98s-lectura.js` y `motorcity/juegos/getaway/58-sigilo.js` | La lectura cenital de alto contraste entre el suelo, los muros y los conos de visión/luz |
| **Wheel World, Season: A Letter to the Future, A Short Hike y Parcel Corps** | `BicicletasUno` (skill `encicla-game-feel-y-diseno`) | El placer táctil de pedalear y dejarse llevar en las bajadas (*Las Palmas*), el álbum de postales/turismo del valle (*Season*), la exploración amable sin muros invisibles (*A Short Hike*) y el oficio de mensajero en bici con derrapes y atajos (*Parcel Corps*) |

---

## 4. Las 25 fichas de la Entrega Maestra (`motorcity/docs/referencias/MOTOR-CITY-ENTREGA-MAESTRA.md` e `INSPIRACION-VISUAL.md`)

De las 25 fichas analizadas por el equipo en `MOTOR-CITY-ENTREGA-MAESTRA.md` y verificadas en `INSPIRACION-VISUAL.md`, estas son las que aportan técnicas directas a **Run City** y **Motor City 6**:

| Ficha | Obra / Referencia | Dónde está documentada | Qué técnica concreta se toma para Run City |
|---|---|---|---|
| **R01, R08** | *The Sound of Fury* y *MythicTale* | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 (Bloque A) e `INSPIRACION-VISUAL.md` § 1 | *Hitstop* breve (`50–60 ms`) al romper escudo o rozar un obstáculo, y partículas geométricas 2D/3D baratas en GPU |
| **R02** | Arte sci-fi con niebla y semitono (`@joshwhite_artist`) | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 y § 4 | **Neblina de distancia con gradiente** (aplicada en la bajada de **Las Palmas** para ocultar la carga LOD de los sectores del valle y ahorrar GPU móvil) |
| **R04** | *KnoxMap* (OpenStreetMap → mapa jugable) | `INSPIRACION-VISUAL.md` § 1.2 (verificado en GitHub) | Compilación fuera de línea de datos reales de OSM (vías, huellas, alturas y parques) hacia sectores limpios de `≤ 200 KB` antes de publicar (`mundo/tuberia/`) |
| **R07, R09** | *Fable Rover ER-6* y *Motor Town: Behind The Wheel* | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 (Bloque A) | **Sacrificar polígonos en favor de física de conducción expresiva:** cabeceo al acelerar/frenar, inclinación en curvas con peralte (`12°` en Las Palmas), peso por vehículo y ruedas que giran de verdad |
| **R10** | *Town Brush* (`DfvyT1QIFIQ`) | `INSPIRACION-VISUAL.md` § 1.1 | Animación de viento en las copas de los árboles y el agua por vértices (casi gratis en GPU) y *pop* elástico al interactuar con estaciones o buzones |
| **R12** | Todoterreno 4×4 en playa/desierto (Godot) | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 (Bloque B) | **Fauna reactiva ligera** (palomas en plazas y gaviotas en el Malecón de Orbe y Guatapé que alzan vuelo al pasar), *props* livianos rompibles (conos, cercas) y estelas en arena/agua |
| **R14, R19** | *Still The Game* (ciclo 24 h y nieve) | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 (Bloques B y C) | Ciclo día/noche donde las ventanas de los edificios y las farolas se encienden progresivamente al atardecer, y aviso visual claro en superficies resbaladizas (cumbre de `Carretera · Nevado`) |
| **R16, R17** | *CityRT* y *Miniopolis* | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 (Bloque B) | Construcción modular de edificios por niveles/zócalos sobre Three.js y coherencia de sombreado tipo maqueta |
| **R18** | *VoxPix* (`andyeswong/voxpix`, MIT) | `INSPIRACION-VISUAL.md` § 1.2 | **Herramientas declarativas para agentes IA:** el editor y validador de sectores (`mundo/tuberia/orbe.py` y `editor-sectores.mjs`) para construir y verificar barrios por código sin romper la geometría |
| **R20** | *Induction Bench* (laboratorio de física 3D) | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 (Bloque C) | Telemetría honesta en vivo para medir las curvas de aceleración (`1,5–2 s`), frenado (`0,6–0,8 s`), FPS (`≥ 30`) y memoria (`≤ 150 MB`) |
| **R23, R24** | *Ballpoint Gambit* y *Haikus en Canvas* | `MOTOR-CITY-ENTREGA-MAESTRA.md` § 3 (Bloque C) | Efectos atmosféricos procedurales ultraligeros (lluvia, ondas en el agua de Guatapé, líneas de viento) sin cargar texturas pesadas |

---

## 5. Principio de decisión ante cualquier dilema de diseño

Ante cualquier dilema entre realismo estricto y fluidez o diversión en el celular:
1. **La escala geográfica y la red vial** respetan medidas reales (`1 unidad = 1 m`, mismo formato de sectores en Orbe y en el Valle, cero edificios sobre las vías).
2. **La lectura visual y la física** priorizan siempre la respuesta arcade de *Juega EnCicla* (R10: nada se siente lento), la claridad cenital de *Chinatown Wars* y la alegría colorida de *Run Scooter*.

La comprobación de la dirección PAKO 2 en Run City y sus verificaciones pendientes están en [`referencias/pako-2-comprobacion-run-city.md`](referencias/pako-2-comprobacion-run-city.md).
