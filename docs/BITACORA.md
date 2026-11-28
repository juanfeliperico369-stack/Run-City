# Bitácora · Run City

Formato: fecha · versión · qué cambió · qué se probó · qué falta.

## 28-nov-2026 · Orbe sin conexión y demo Android
- El paquete web precarga sus recursos por versión y permite volver a abrir y mover el personaje sin red; la actualización espera a que se cierren las páginas anteriores.
- En Chromium se probaron recarga desconectada, actualización, aislamiento de caché, fallo de descarga, caída del trabajador y pausa de audio. Se probaron palanca, flechas, gestos, carrera, garaje, guardado y puente.
- Se preparó una APK debug para Android 7+ y se verificó su metadato. Falta instalarla y probarla en emulador y celular físico; no es una versión de tienda. La cámara aún requiere revisión panorámica.

## 28-nov-2026 · Paquete maestro de diseño, Orbe, Las Palmas, arte, HUD, guiones, inventario y relevo (Antigravity / Gemini)
- **Qué cambió:**
  - **G‑0 (Orbe y transición al Valle):** `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png` (`.svg`) y `docs/valle/las-palmas-y-valle.md` con la isla de `3 × 2 km` en `6 × 4` sectores (`A1`–`F4`), los 15 barrios enlazados con `RunRunZero/src/data.js`, hitos con huellas, grafo continuo de ciclovías coral (`#E76F51`) con 18 nodos troncales, 7 pistas del Señor Lugares y la bajada de `4,5 km` por Las Palmas desde Rionegro hasta el Valle, más Olaya Herrera y Guatapé.
  - **G‑1 (Referencias):** `docs/REFERENCIAS.md` ampliado con la matriz de diseño, los informes del motor y las 25 fichas de la Entrega Maestra.
  - **G‑2 (Inventario verificado sin placeholders):** `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md` y `contenido/{run-city,encicla,metro}/inventario.json` enlazados con archivo y línea reales de `RunRunZero`, `BicicletasUno` y `MetroZero`.
  - **G‑3, G‑5 y G‑7 (Arte, paletas, HUD `412 × 860` y revisión visual):** `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/interfaz-hud.md`, `docs/arte/checklist-revision-visual.md` y las 5 imágenes conceptuales sin texto ni logos.
  - **G‑6 (Guiones y misiones) y Relevo:** `contenido/run-city/guion.json` (`54 líneas`), `contenido/encicla/guion.json`, `contenido/metro/guion.json`, `docs/orbe/resumen-prologo.md` (10 misiones de 3 a 5 min) y `docs/RELEVO-ANTIGRAVITY-GEMINI.md`.
- **Qué se probó:** validación estricta de todos los archivos JSON (`guion.json`, `inventario.json`, `paletas-run-city.json`), verificación de cero texto/logos en las 5 imágenes conceptuales, `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** revisión y unión del PR por el Claude central, conversión de los nodos/sectores de Orbe a datos por Claude B / Codex (`X‑0`) y primera escena 3D jugable en Orbe (`F1`).

## 28-nov-2026 · Editor: CLI real y validación integrada
- Se actualiza el PR #4 con la validación reforzada de su rama base y pruebas de CLI: salida correcta, directorios con espacios, rechazo de sobrescritura y errores geométricos sin resultados parciales.
- `node pruebas/todo.mjs` pasa: 15 pruebas Python, 12 comprobaciones del editor, 3 grupos de integración CLI, huellas del motor y comentarios. Se ejecuta también en CI.
- Orbe real, juego y APK siguen pendientes; este avance prepara las herramientas de datos.

## 28-nov-2026 · Validación de sectores en CI
- El validador rechaza claves repetidas, geometrías autointersectadas, solapes de la misma red y contactos sin nodo compartido; un sector inválido no contamina los restantes.
- `node pruebas/todo.mjs` ejecuta las 15 pruebas de geometría, el fixture, la copia exportada del motor y los comentarios. La CI ejecuta este mismo comando.
- El editor e índice están en el PR #4, apilado sobre esta rama; sus 12 pruebas y su CLI con Python se comprobaron en una copia aislada.
- Sigue pendiente el diseño G-0 de Orbe. Estas pruebas de datos no sustituyen la escena jugable, su validación visual ni la APK.

## 28-nov-2026 · Sectores: contrato y validación inicial
- Se propone un formato JSON común para Orbe y el valle y un validador de redes, pendientes, cruces y huellas. El ejemplo es sintético, no es un mapa de Orbe.
- Se ejecutaron ocho pruebas automatizadas y el comprobador de comentarios.
- Falta el diseño G-0 de Orbe, su conversión a sectores, la edición gráfica y la validación de la ciudad completa. El formato aún no empaqueta relieve ni binarios.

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

## 28-nov-2026 · X-0, complemento de edición e índice
- Editor de nodos, ancho y señalización con validación antes y después; catálogo conservador de dependencias entre sectores.
- 12 pruebas de lógica ejecutadas en JavaScript aislado. CLI, validador Python integrado, CI, datos G-0 y rendimiento en dispositivo pendientes.
- Rama complementaria apilada sobre el contrato inicial, sin editar main ni motor/.

## 28-nov-2026 · X-0 / X-3, pruebas de integración
- Se añaden cinco escenarios CLI y se conectan las pruebas de sectores a CI. Ejecución de los nuevos escenarios pendiente del runner.
- Motor City PR #42: dependencias directas, caché protegida y telemetría; nueve comprobaciones simuladas correctas.
- Pendientes mapa G-0, revisión de física, navegador real y exportación por el integrador.

## 28-nov-2026 · Documento maestro de entrega técnica
- Documento firmado por Eón: docs/ENTREGA-TECNICA-EON.md, con inventario de archivos, commits, pruebas, alcance y pendientes.
- Se conserva la consolidación concurrente 5375f73 y el comando único; no se altera el código del editor en esta actualización.
- Motor City PR #42: banco Playwright de Worker real (f2b4136); resultados según CI enlazada.

## 28-nov-2026 · X-2, empaquetado reversible RCS1
- Se agrega empaquetador binario gzip con límite de 200 KB, CRC, respaldo JSON y contrato opcional de relieve. Nueve pruebas Python nuevas en el comando único; pendientes de CI al redactar.
- Relevo explícito a Codex en el documento maestro, con reconciliación de PR #42/#43 y próximos criterios de integración.

- Evidencia CI 46118566867: nueve pruebas de empaquetado aprobadas; fixture 583 B JSON y 295 B RCS1 (49,4 % de reducción). Pendiente mapa y lector de navegador.

## 28-nov-2026 · Relevo técnico de ChatGPT/Codex
- El autor encarga a Eón asumir ambos trabajos. Motor City #42 apilado sobre #43; reconciliación 5350c6c, lector RCS1, grafo de carrera y pruebas ampliadas hasta b307e54.
- CI 46118783192: recorrido sintético 258,35 m a 30 km/h y demora máxima 83,4 ms; banco RCS1 con CPU 4× aprobado. Últimas ampliaciones pendientes de CI al redactar. No es una escena ni prueba Android.
- Documento único y plan de trabajo: capítulo 12 de ENTREGA-TECNICA-EON.md. Se actualiza el relevo F; no se toca main ni motor/.

## 28-nov-2026 · Validación de terreno entre sectores
- X-2: se agrega verificación de costuras de relieve a distinta resolución, esquinas, cuadrícula y modo estricto --exigir-relieve. No se inventa DEM. Pruebas incorporadas a la CI existente; verificar ejecución.

## 28-nov-2026 · Sexta entrega: escena incremental
- Motor City #42: adaptador 3D y banco WebGL por teclado hasta 39ff455. CI 46119363524 aprobada para componentes Three.js, recorrido y RCS1. Banco WebGL pendiente de confirmación al redactar. Run City CI 46119406256, 12 pruebas de empaquetado aprobadas.
- Documento maestro capítulo 13, con fuentes y siguiente ciclo; sin mapa G-0 ni modificación de main.

- CI corregida 46119486472: éxito confirmado en WebGL y movimiento por teclado entre s0 y s1, frenado en x=263,923 m, 3 lotes residentes y 0 lotes/geometrías registradas al cerrar. La primera prueba falló por confundir mallas residentes y visibles; corregido en 39ff455. No acredita rendimiento móvil.

## 28-nov-2026 · Primera conversión de Orbe G-0
- Se incorpora diseño métrico del PR #7 a 24 sectores reales de diseño, con red, DEM ficticio derivado, huellas y pistas. Se explicitan decisiones y conflictos SVG/texto en mundo/tuberia/ORBE-G0.md. CI pendiente; no se considera ciudad terminada.

## 28-nov-2026 · Entrega jugable de Orbe y salida de borradores
- PR #4 y #42 listos para revisión contra main por indicación central. Bucle oficial integrado en demo, CI 46119771804 verde. Diseño G-0 del PR #7 convertido a 24 sectores; CI 46119947038 verde después de corregir cruces. Motor c16b5f5 y Run City 46bec7e crean paquete ejecutable, nueva CI 46120062322 pendiente al redactar. Documento maestro capítulo 14.

- Resultado final: Orbe · entrega jugable web 46120062322 verde, artefacto 15252864775 (512.691 B), teclado/táctil/pausa/RCS1 y cero solicitudes externas verificados. Descarga: https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120062322/artifacts/15252864775.

## 28-nov-2026 · Octava entrega: carrera, vehículos, guardado y cámara
- Carrera real de Orbe, transición, ramales y señales de ensayo; ZIP 15253431375, CI 46120349618 verde. Motor d46097d y Run City 867145f incorporan garaje de 17 vehículos + correr, jetpack, guardado, audio y cámara manual. CI ampliada 46120530442 en verificación; no publicar como aprobado antes del resultado. Documento maestro capítulo 15.

- CI ampliada 46120530442 aprobada: selección real de 18 modos, jetpack, sonido, zoom, persistencia y carrera. Artefacto 15253801500 (527.163 B): https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120530442/artifacts/15253801500. Se incorpora main d4510eb conservando la entrada de Gemini y la segunda revisión de Claude central.

## 28-nov-2026 · Novena entrega: Orbe y respuesta G-7
- Hidrografía y 310 edificios, puente nivel 1 probado 82,57 m sin choque. CI 46121248274 verde, ZIP 15254032357. Cámara panorámica, cajas de colisión, palanca, garaje y HUD mejorados sobre revisión Gemini #10. CI de interfaz 46153496216 pendiente al registrar. Documento maestro capítulo 16, Eón.
