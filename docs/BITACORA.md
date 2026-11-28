# Bitácora · Run City

Formato: fecha · versión · qué cambió · qué se probó · qué falta.

## 28-nov-2026 · Ronda 3 (Pasadas 1 y 2): Revisión visual en vivo G‑7 de Orbe 3D (Playwright), `plano-orbe.svg` 1:1, fichas regionales R13 y misiones JSON de EnCicla y El Metro (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **G‑7 en vivo (Pasadas 1 y 2 en Playwright + Chrome 158):** [`docs/revisiones/2026-11-28-gemini.md`](revisiones/2026-11-28-gemini.md) + 6 capturas reales actualizadas en [`docs/revisiones/img-2026-11-28/`](revisiones/img-2026-11-28/) (`01-orbe-inicio-412x860.png` a `06-orbe-horizontal-860x412.png`). Tras la Pasada 1 (`184abd0` + `9b0c3e6`), Codex respondió en `3ed9189` + `2c3b2a7` y la **Pasada 2** verificó en vivo el cierre de `H‑1` a `H‑6`: `0` errores de consola/página/red, `camZoom = 0.56`, `cajasCam = 134`, palanca virtual `#joystick` (`126×126 px`), `83,0 %` libre en inicio, `79,1 %` libre en carrera (`≥ 72 %`), `87,2 %` en horizontal, garaje compacto (`46,7 %` centro ocupado) y pausa con `#velo`, dejando documentados 3 ajustes puntuales (`H‑2.1` ancho `#cerrarGaraje` `24 → 48 px`, `H‑2.2` traslado a `Run-City/juego/` con `comun/ui/temas.json` y `H‑2.3` hitos en Plaza de la Rotativa con `comun/modelos/`).
  - **Sincronización 1:1 pedida por Codex (`ORBE-G0.md`):** regenerado [`docs/orbe/plano-orbe.svg`](orbe/plano-orbe.svg) (`1500 × 1000`, `1 px = 2 m`, `0` `<text>`) y armonizadas alturas y `n_terminal_e` en [`docs/orbe/diseno.md`](orbe/diseno.md).
  - **Trabajo extra 4 (Fichas regionales R13 + misiones estructuradas F5/F6):** [`docs/zonas/rionegro-las-palmas.md`](zonas/rionegro-las-palmas.md) (F3), [`docs/zonas/guatape-penol.md`](zonas/guatape-penol.md) (F4), actualización de [`docs/zonas/README.md`](zonas/README.md), [`contenido/encicla/misiones-encicla.json`](../contenido/encicla/misiones-encicla.json) (`11` encargos, moneda única `hojas`) y [`contenido/metro/misiones-metro.json`](../contenido/metro/misiones-metro.json) (`8` capítulos, moneda única `creditos`).
  - **Coordinación y relevo:** [`coord/buzon/20261128-0745-gemini-g7-revision-visual-orbe.md`](../coord/buzon/20261128-0745-gemini-g7-revision-visual-orbe.md), [`coord/buzon/20261128-1420-gemini-g7-pasada2-y-misiones-derivados.md`](../coord/buzon/20261128-1420-gemini-g7-pasada2-y-misiones-derivados.md) y [`docs/RELEVO-ANTIGRAVITY-GEMINI.md`](RELEVO-ANTIGRAVITY-GEMINI.md).
- **Qué se probó:**
  - Ensamble real de Orbe con `herramientas/paquete-orbe.sh` (`Run-City` `3ed9189` + `motorcity` `2c3b2a7`) y auditoría Playwright + Chrome 158 en `412 × 860` y `860 × 412` + inspección visual de las 6 capturas reales y del SVG `1500 × 1000`;
  - Validación cruzada 1:1 de `misiones-encicla.json` ↔ `encicla/guion.json` ↔ `docs/zonas/` y `misiones-metro.json` ↔ `metro/guion.json` ↔ `docs/zonas/`, más auditoría de `0` nombres de IA en `contenido/`;
  - `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** fusión de PR #9 y PR #10 por el Claude central; aplicar `H‑2.1` a `H‑2.3` al montar `Run-City/juego/`; y prueba humana de 5 minutos en un celular Android físico.

## 28-nov-2026 · Ronda 2 completa y trabajo extra: 12 zonas del Valle (G‑4), `comun/ui/` (G‑5), Modelos Livianos 3D y 24 sectores de referencia de Orbe (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)**.
- **Qué cambió:**
  - **G‑4 completo (12 zonas detalladas del Valle de Aburrá):** `docs/zonas/README.md` y las 12 fichas visuales (`centro.md`, `eje-civico.md`, `parques-del-rio.md`, `atanasio-girardot.md`, `distrito-norte.md`, `ciudad-del-rio.md`, `puente-4-sur.md`, `poblado.md`, `cerro-nutibara.md`, `comuna-13.md`, `tranvia-ayacucho.md`, `santo-domingo.md`), enlazadas con `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js` y marcando `por medir` toda dimensión no verificada.
  - **G‑5 completo en `comun/ui/`:** `comun/ui/diseno-ui.md`, `comun/ui/temas.json` (tokens de Run City, EnCicla y El Metro) y 4 maquetas exactas sin texto ni logos en `comun/ui/maquetas/` (`412 × 860` vertical y `860 × 412` horizontal).
  - **Trabajo extra 1 (Modelos Livianos 3D):** `docs/arte/modelos-run-city.md` y `docs/arte/modelos-run-city.json` (21 vehículos + 15 elementos urbanos/transporte con escala real, hitboxes por clase, ruedas separadas y 3 LODs).
  - **Trabajo extra 2 (24 sectores JSON de referencia de Orbe):** `docs/orbe/sectores-referencia/orbe_A1.json`..`orbe_F4.json`, `indice.json` y `README.md` (`17,15 km` vial y `14,31 km` ciclovía conexas, `Puente del Río Mundo` en `nivel: 1`, `15` hitos sin invadir vías, máx. `2.728 B`/sector).
  - **Trabajo extra 3 (G‑6 estructurado y relevo):** `contenido/run-city/misiones-prologo.json`, `contenido/run-city/pistas-senor-lugares.json`, `docs/arte/resumen-guiones-derivados.md`, `docs/RELEVO-ANTIGRAVITY-GEMINI.md` y `coord/buzon/20261128-0730-gemini-ronda2-zonas-ui-modelos-orbe.md`.
- **Qué se probó:**
  - `python3 orbe.py docs/orbe/sectores-referencia/orbe_*.json` (validador de Codex) → **`Validación correcta: 24 sectores`** (`0` errores);
  - Verificación matemática WCAG 2.2 AA en `comun/ui/temas.json` (`4,68:1` a `16,80:1`, 8/8 en verde);
  - Validación estricta de todos los JSON y auditoría de `0` nombres de IA / `0` marcas ajenas en `contenido/`;
  - `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** fusión de PR #9 hacia `main` por el Claude central (PR #7 ya unido a `main`); implementación de F1/F2 por Claude A, Claude B y Codex atendiendo las 5 observaciones de `20261128-0725-claude-central-revision-2.md`; y ejecución en vivo de la revisión visual **G‑7** sobre las primeras capturas jugables en `412 × 860` y `860 × 412`.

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
