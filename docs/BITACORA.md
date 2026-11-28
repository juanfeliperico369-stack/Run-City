# Bitácora · Run City

Formato: fecha · versión · qué cambió · qué se probó · qué falta.

## 28-nov-2026 · Claude B: el contenido de Run Scooter, sus modelos rehechos, Orbe diseñada y la primera escena jugable (F1) con la primera carrera (F2)
- **Qué cambió:**
  - **El plano de Run Scooter, completo** (`docs/planos/run-scooter.md` § 7 y § 8): cada mecánica con su archivo y su línea (RunRunZero `89ed95f`) y en qué quedó en Run City.
  - **El contenido en JSON** (`contenido/run-city/`): los 17 vehículos (con la velocidad del § 12), las 15 zonas con sus paletas (los barrios de Orbe), las 112 páginas (con los lugares de Orbe que nombran), los 30 obstáculos, los poderes, las entregas, la carrera, las 18 misiones, los 30 logros, los 8 mentores, los cosméticos, la ciudad, los 32 sonidos (recetas por capas) y las 3 monedas; más `prologo.json`. Lo saca un exportador reproducible (`juego/herramientas/exportar-run-scooter.mjs`) que comprueba las fórmulas contra las funciones originales.
  - **Los modelos rehechos** (`comun/modelos/`): el constructor de mallas de Run Scooter sobre Three.js (normales planas, emisivo y paleta por barrio), el repartidor articulado de 1,72 m con sus poses y la cinemática de la pierna, los 17 vehículos a escala real con ruedas que giran, el tráfico, la ciudad, los objetos y los hitos de Orbe (la Sede de EMSAY con su Rotativa, el Kilómetro Cero, el faro, los molinos, el aeropuerto…). Vitrina: `juego/vitrina.html`.
  - **Orbe diseñada como una ciudad real** (`mundo/orbe/diseno/` → `mundo/orbe/ciudad/`): 24 sectores versión 1 con ~60 km de vías (avenidas, colectoras, calles a la manera de Medellín, carreteras con horquillas y 3 glorietas), ~15 km de ciclovías (troncales de 4,5 m, ramales y 30 tramos que se angostan a 2,2 m), 37 semáforos, 78 cebras, 16 bifurcaciones, 9 tramos de puente sobre el Río Mundo, canales, lagunas, relieve diseñado y 2.264 edificios a lo largo de las calles sin tocar ninguna vía. Respeta G‑0 de Gemini.
  - **La primera escena jugable** (`juego/`): Orbe en 3D por cercanía, caminar, correr y rodar en los 17 vehículos con la sensación arcade del § 12, la cámara del motor (alejada para que sea panorámica), lo que tapa se vuelve transparente, la interfaz G‑5 (3 monedas, barrio y rumbo, un aviso a la vez, palanca fija o flotante, zurdo, menos movimiento), páginas en hilera sobre las ciclovías, las 12 primeras páginas perdidas, las 7 pistas del Señor Lugares, el prólogo de la editora (M‑01 a M‑05 con guion.json, hasta el viaje a Rionegro), el sonido con su guardián y el guardado `runcity.v1`.
  - **La primera carrera sobre la ciclovía real** (`juego/src/carrera.js`, § 6): «➜ Seguir la ciclorruta», persecución en ~0,8 s, carriles según el ancho real, la velocidad de Run Scooter, saltar y agacharse, obstáculos de su tabla, páginas, semáforos reales (esperar el verde da «buen ciudadano»), bifurcaciones que se eligen con el carril y la salida en el mismo punto.
- **Qué se probó** (`node juego/pruebas/todo.mjs`, y en la CI `.github/workflows/juego.yml`):
  - el contenido coincide con Run Scooter y no nombra marcas ni IA; los modelos a escala real (el repartidor mide 1,73 m con el casco) y sus ruedas giran v·dt/r;
  - la sensación del § 12: la bici llega a tope en 1,80 s, a pie en 0,25 s, frena en 0,70 s, rueda hasta parar en 1,37 s y gira 90° en 0,50 s;
  - Orbe es reproducible y válida con las reglas del validador de Codex (y su `orbe.py` original también la aprueba: «Validación correcta: 24 sectores», en 5 min);
  - en Chromium a 412 × 860, jugando con teclas y toques reales (sin teletransportes, esperando por estado): arranque sin errores, botones ≥ 44 px, la pausa que no deja correr ni un paso de física, el garaje, la bici y la carrera en una ciclovía de 4 carriles. Capturas en `docs/capturas/claude-b/`.
- **Qué falta:** la cámara del § 5 y la entrada del motor (Claude A; aquí van provisionales con su misma interfaz), traer `nucleo/bucle.js` a la copia del motor, el resto de la carrera de Run Scooter (impulso, trucos, poderes, entregas con botón, rivales, revivir), el tráfico y la gente, las entregas con lanzamiento, el creador de personaje, la importación del guardado de Run Scooter, medir en un celular real y la APK.

## 28-nov-2026 · Paquete maestro de diseño, Orbe, Las Palmas, arte, HUD, guiones, inventario y relevo (Antigravity / Gemini)
- **Qué cambió:**
  - **G‑0 (Orbe y transición al Valle):** `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png` (`.svg`) y `docs/valle/las-palmas-y-valle.md` con la isla de `3 × 2 km` en `6 × 4` sectores (`A1`–`F4`), los 15 barrios enlazados con `RunRunZero/src/data.js`, hitos con huellas, grafo continuo de ciclovías coral (`#E76F51`) con 18 nodos troncales, 7 pistas del Señor Lugares y la bajada de `4,5 km` por Las Palmas desde Rionegro hasta el Valle, más Olaya Herrera y Guatapé.
  - **G‑1 (Referencias):** `docs/REFERENCIAS.md` ampliado con la matriz de diseño, los informes del motor y las 25 fichas de la Entrega Maestra.
  - **G‑2 (Inventario verificado sin placeholders):** `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md` y `contenido/{run-city,encicla,metro}/inventario.json` enlazados con archivo y línea reales de `RunRunZero`, `BicicletasUno` y `MetroZero`.
  - **G‑3, G‑5 y G‑7 (Arte, paletas, HUD `412 × 860` y revisión visual):** `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/interfaz-hud.md`, `docs/arte/checklist-revision-visual.md` y las 5 imágenes conceptuales sin texto ni logos.
  - **G‑6 (Guiones y misiones) y Relevo:** `contenido/run-city/guion.json` (`54 líneas`), `contenido/encicla/guion.json`, `contenido/metro/guion.json`, `docs/orbe/resumen-prologo.md` (10 misiones de 3 a 5 min) y `docs/RELEVO-ANTIGRAVITY-GEMINI.md`.
- **Qué se probó:** validación estricta de todos los archivos JSON (`guion.json`, `inventario.json`, `paletas-run-city.json`), verificación de cero texto/logos en las 5 imágenes conceptuales, `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** revisión y unión del PR por el Claude central, conversión de los nodos/sectores de Orbe a datos por Claude B / Codex (`X‑0`) y primera escena 3D jugable en Orbe (`F1`).

## 28-nov-2026 · Los planes: los guías, Rionegro y Guatapé (Claude) · esperan la luz verde
- **Agregado a los planes:**
  - R12: en Orbe guía la editora de EMSAY, y el Señor Lugares se anuncia allá como un mentor de RPG y aparece en el valle;
  - R13: la llegada por el aeropuerto de Rionegro y la bajada por Las Palmas, la vuelta a Orbe desde Rionegro o el Olaya Herrera, y Guatapé para explorar con vehículos acuáticos y, después, *easter eggs* para una secuela;
  - R14: en Turno Cero, Manhattan es el lugar central.

## 28-nov-2026 · Los planes, adaptados: Orbe primero (Claude) · esperan la luz verde del autor
- **El autor pidió** que la prueba no sea el Centro sino **Orbe**, la isla de EMSAY: allí empieza la historia, y cuando EMSAY abre sede en el valle el personaje viaja allá. Orbe es el campo de prueba de todo antes de escalar al valle.
- **Qué se adaptó:**
  - el plan: la decisión R11, el § 4.0 sobre Orbe, la historia con el prólogo en Orbe y las fases F1–F2 en Orbe y F3–F4 en el valle;
  - los relevos: G‑0, el diseño de Orbe, y X‑0, Orbe en datos;
  - el plano de Run Scooter: sus zonas son los barrios de Orbe;
  - el README.

## 28-nov-2026 · Los planes (Claude)
- **Lo que pidió el autor:** Run City como juego central sin marcas, que es el nuevo Run Scooter, sobre el motor único Motor City; EnCicla y El Metro como juegos derivados sobre el mismo mundo. Antes de crear, los planes terminados y explicados («termina los planes, pero no inicies a crear […] ahí sí te daré la luz verde»).
- **Qué se escribió (solo planeación, sin código del juego ni del motor):**
  - `docs/PLAN-RUN-CITY.md`: el plan que manda, con:
    - las palabras del autor y las decisiones R1–R10;
    - la organización, el mundo, la cámara, la carrera en la ciclorruta real y las historias;
    - la ingeniería inversa, las referencias y las fases F0–F7;
    - las reglas, la sensación de juego con cifras, el craqueo de la ciudad, las monedas y los riesgos;
  - `docs/RELEVOS.md`: los Claude (central, Run City, EnCicla y El Metro), Gemini, Codex y el respaldo;
  - `docs/planos/`: Run Scooter, Motor City, EnCicla, El Metro y Turno Cero;
  - `docs/REFERENCIAS.md`: las del autor, las 13 de Turno Cero y las de los documentos;
  - `CLAUDE.md`, `AGENTS.md` y `GEMINI.md`, `README.md` y `AVISO-LEGAL.md`.
- **Preparado pero NO subido (espera la luz verde):** `herramientas/traer-motor.mjs` (trae Motor City 6 con huellas; probado), la copia del motor, la CI y la revisión de comentarios. Respaldo en la sesión: `run-city-f0-construccion.tgz`.
- **Qué falta:** la luz verde del autor. Después, F0 (la base) y F1 (§ 10 del plan).
