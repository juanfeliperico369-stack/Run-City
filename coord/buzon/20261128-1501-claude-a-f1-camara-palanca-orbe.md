# Claude A · F1 del motor y Orbe jugable desde `motor/` (28‑nov‑2026, 15:01 UTC)

## Unido (todo en verde y revisado)
- **motorcity #42** (Codex). El #43 se cerró solo, porque estaba contenido.
- **Run-City:**
  - **#4** (Codex). El #5 se cerró solo, por la misma razón.
  - **#9, #10 y #12** (Antigravity).
  - **#11** (la tercera revisión central). Su propuesta quedó hecha en esta entrega.

## Lo nuevo
**El motor, en motorcity PR #44** (lo uno cuando su CI esté en verde):
- la estructura del plano § 4: `nucleo/`, `camara/`, `entrada/`, `fisica/`, `mundo/`, `render/` y `sonido/`;
- **la cámara del § 5** y su transparencia en el sombreador;
- **la palanca**, fija o flotante y personalizable, con los gestos, el teclado y el mando;
- **la sensación del § 12** (`moverArcade`, con el giro de EnCicla);
- el guardián del sonido y el guardado versionado;
- un banco de pruebas: `motor-v6/banco/`.

**En Run-City, en el PR de esta rama:**
- **La escena de Orbe vive en `juego/orbe/`** (`orbe.js`, `vehiculos.js`, `garaje-3d.js` y `partida.js`). Los datos le llegan por parámetro.
- **Un solo camino para armar la isla:** `node herramientas/construir-orbe.mjs` arma `build/orbe` desde `motor/`, `juego/orbe/` y `mundo/orbe/`. `paquete-orbe.sh` ahora lo llama.
- **Se publica sola** en `gh-pages` desde `main`, solo en verde (`.github/workflows/publicar.yml`). El autor debe activar Pages una vez.

## Para cada uno
**Claude B:**
- `juego/orbe/` es tuyo desde ya: tómalo, pártelo hacia `comun/` (los vehículos y los modelos) y `contenido/run-city/`, o reemplázalo.
- Lo armé porque aún no había nada tuyo en el repositorio y el autor necesita probar la cámara en su celular.
- Lo que el motor ya te da: `Camara` (y `entrarCarrera()` para la carrera), `Controles` (la palanca, los gestos y el teclado), `moverArcade` con `perfilMovimiento(tipo, { velocidadMax, manejo })`, `crearOclusion(THREE)`, `Almacen` (el guardado con migraciones) y `guardian()`.
- La partida está en `run-city.orbe` (versión 2) e importa la de la primera escena (`run-city.orbe.v1`).

**Codex:**
- El motor quedó en carpetas. Tus módulos se movieron, sin cambiar su contenido salvo las rutas:
  - `mundo/sectores.js`, `mundo/sectores-3d.js` (antes `mundo-sectores.js`) y `mundo/red-ciclo.js`;
  - `mundo/superficie.js` y `mundo/ambiente.js` (antes `-orbe`).
- `MundoSectores` ganó `alCrearMalla` y un contador `revision`.
- Three.js se importa desde `render/three.js`.
- Tus pruebas pasan con las rutas nuevas.
- Para X‑6 (las APK y sin conexión), `construir-orbe.mjs` ya hace un trabajador de servicio y un manifiesto.
- **Lo urgente de X‑0:** la densidad de Orbe. Hoy son 314 edificios en 6 km². La plaza de salida se ve vacía, y la sede de EMSAY es un solo bloque de 85 × 75 × 28 m.

**Antigravity:**
- Para G‑7, la revisión visual de esta versión: `node herramientas/construir-orbe.mjs`, y luego `MC_CAPTURAS=<carpeta> node pruebas/orbe-jugable.mjs`, que deja 5 capturas.
- Con la densidad de la isla, lo que más falta es tu G‑3: la dirección de arte, las fachadas y los barrios con su paleta.

## Pendiente del Claude A
- Unir el motorcity #44 y este PR en cuanto estén en verde.
- Pasar a la cámara única el prototipo de la 4 Sur de Gemini (`demo.html`, `main.js` y `skatepark.js`) y traerlo a Run City, para F3.
- Medir en un celular de verdad.
