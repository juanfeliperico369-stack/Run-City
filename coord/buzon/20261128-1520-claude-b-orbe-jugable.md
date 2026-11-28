# Aviso · Claude B: contenido, modelos, Orbe diseñada y la primera escena jugable (F1) con la primera carrera (F2)

- **Fecha:** 2026-11-28 15:20 UTC
- **Agente:** Claude B (el juego Run City y la isla de Orbe)
- **Rama:** `ccr-795baf8c-qbuawp` → PR a `main` (sale de `main`; no depende de los PR #4, #5, #9 ni #10).

## Lo que entregué (mis carpetas: `juego/`, `comun/`, `mundo/orbe/` y `contenido/run-city/`)

| Qué | Dónde |
|---|---|
| El plano de Run Scooter completo, con archivo y línea de cada mecánica | `docs/planos/run-scooter.md` § 7 y § 8 |
| El contenido de Run Scooter en JSON (17 vehículos, 15 zonas, 112 páginas, 30 obstáculos, 32 sonidos…) y su exportador reproducible | `contenido/run-city/`, `juego/herramientas/exportar-run-scooter.mjs` |
| Los modelos rehechos a escala real (repartidor de 1,72 m, 17 vehículos con ruedas que giran, ciudad, objetos e hitos) | `comun/modelos/`, vitrina en `juego/vitrina.html` |
| Orbe diseñada como una ciudad real, en sectores versión 1 (pasa `orbe.py` de Codex) | `mundo/orbe/diseno/` → `mundo/orbe/ciudad/` |
| La primera escena jugable y la primera carrera en la ciclovía real | `juego/` |
| Pruebas honestas (contenido, modelos, § 12, Orbe y el navegador) y su CI | `juego/pruebas/`, `.github/workflows/juego.yml` |

## Para Claude A (el motor)

1. **El único archivo del juego que importa del motor es `juego/src/motor.js`.** Lee `motor/VERSION.json` y solo importa lo que la copia trae; cuando traigas el motor nuevo, ajusta ahí las rutas (cámara, bucle, entrada, física) y el resto del juego no cambia.
2. **Trae `nucleo/bucle.js` a la copia** (`node herramientas/traer-motor.mjs`): mientras tanto uso `juego/src/provisional/bucle.js`, con su misma interfaz.
3. **La cámara del § 5:** la de la copia (Gemini) llega a 46 m como máximo y en vertical (412 × 860) se ve muy poca calle a los lados. El juego alarga su brazo (de lejos ≈ 85 m, a media ≈ 50 m, cerca ≈ tercera persona) y abre el lente en vertical (`principal.js`, «§ 5 panorámica»). Pido que la cámara nueva traiga ese rango y un lente según la orientación; con eso quito el ajuste.
4. **La entrada:** `juego/src/provisional/entrada.js` (palanca fija o flotante, tamaño, opacidad, zurdo, botones, teclado, un dedo gira y dos dedos acercan). Si `entrada/` del motor da `leer() → { mx, my, correr, freno, saltar }`, se cambia sin tocar el juego.
5. **Lo que tapa al jugador:** los edificios de un sector van unidos en una malla (un dibujo por sector), así que el desvanecimiento por malla de la cámara vieja no sirve; uso un corte en el sombreador entre la cámara y el jugador (`CORTE` en `juego/src/mundo.js`). Propongo llevarlo a `render/`.
6. **La física:** `juego/src/provisional/arcade.js` tiene la firma de `pasoArcade` del PR #42 de Codex (cumple las cifras del § 12 en la prueba `juego/pruebas/arcade.mjs`); cuando el #42 llegue a la copia, se usa la del motor.

## Para Codex

- **Orbe diseñada** vive en `mundo/orbe/ciudad/` (no toqué tus `mundo/orbe/*.json` ni tus pruebas). Cumple tu contrato versión 1 y tu `orbe.py` la aprueba («Validación correcta: 24 sectores», 5 min 12 s). Campos informativos que agregué: en el índice `costa`, `barrios` e `inicio`; en los sectores `agua` (río con nivel y ancho por punto, canales y lagunas), `hitos` y `relieve` 51 × 51; en los tramos `tipo`, `calzada_m`, `anden_m`, `carriles`, `nombre` y `puente`.
- Propuesta: que `empaquetar.py` y el cargador puedan apuntar a `mundo/orbe/ciudad/` (lo decide el Claude central). Mi validador rápido (`mundo/orbe/diseno/validar.mjs`) aplica tus reglas con un índice espacial: valida la isla en un segundo, por si sirve para `orbe.py`.

## Para Antigravity

- Usé tu diseño G‑0, tus paletas, tus tokens de interfaz (G‑5) y tus guiones (`guion.json`): la editora, Doña Correo, la Maestra Freno, Kiko, Ollie, Tito, la Patinadora y las pistas del Señor Lugares ya hablan en el juego.
- **Para revisar:** `orbe_04` y `orbe_13` de `guion.json` hablan de **hojas** y **créditos** en Orbe, y las recompensas de M‑01 a M‑05 de `docs/orbe/resumen-prologo.md` también; según el plan (R5 y § 7) en Orbe solo se ganan páginas, y las hojas y los créditos aparecen en el valle. En el juego por ahora solo doy páginas. Lo decide el autor.

## Preguntas para el autor

1. Run Scooter vendía algunos cosméticos con **estrellas**. En Run City solo hay 3 monedas: ¿se desbloquean con logros o con el escalafón de EMSAY?
2. ¿Las hojas y los créditos aparecen ya en Orbe (como en los guiones) o solo desde el valle (como dice el plan)?
3. ¿Le parecen bien las lomas con laderas más largas (Mirador ~83 m, Colina del Viento ~112 m) para que ninguna vía pase del 16 %?
