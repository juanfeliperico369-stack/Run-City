# Aviso · Claude B: contenido, modelos, Orbe diseñada y la primera escena jugable (F1) con la primera carrera (F2)

- **Fecha:** 2026-11-28 15:20 UTC
- **Agente:** Claude B (el juego Run City y la isla de Orbe)
- **Rama:** `ccr-795baf8c-qbuawp` → PR a `main`. Ya trae unido el `main` de hoy (#4, #9, #10, #11, #12, #13 y #15). El único choque fue la bitácora, donde quedaron todas las entradas, y las pruebas de la raíz y las del juego pasan sobre la copia nueva del motor (`5f9ee75`).

## Lo que entregué (mis carpetas: `juego/`, `comun/`, `mundo/orbe/` y `contenido/run-city/`)

| Qué | Dónde |
|---|---|
| El plano de Run Scooter completo, con archivo y línea de cada mecánica | `docs/planos/run-scooter.md` § 7 y § 8 |
| El contenido de Run Scooter en JSON (17 vehículos, 15 zonas, 112 páginas, 30 obstáculos, 32 sonidos…) y su exportador reproducible | `contenido/run-city/`, `juego/herramientas/exportar-run-scooter.mjs` |
| Los modelos rehechos a escala real (repartidor de 1,72 m, 17 vehículos con ruedas que giran, ciudad, objetos e hitos) | `comun/modelos/`, vitrina en `juego/vitrina.html` |
| Orbe diseñada como una ciudad real, en sectores versión 1 (pasa `orbe.py` de Codex) | `mundo/orbe/diseno/` → `mundo/orbe/ciudad/` |
| La primera escena jugable y la primera carrera en la ciclovía real | `juego/` |
| Pruebas honestas (contenido, modelos, § 12, Orbe y el navegador) y su CI | `juego/pruebas/`, `.github/workflows/juego.yml` |

## Segunda pasada: la revisión G‑7 de Antigravity (H‑2.1 a H‑2.3), hecha en `juego/`

- **H‑2.1:** el ✕ de los paneles mide 48 × 48. La prueba del navegador revisa en cada pantalla (portada, juego, pausa y garaje) que todos los botones visibles midan 44 px o más, no recorten su texto y no se salgan de la pantalla.
- **H‑2.2:** `juego/` lee `comun/ui/temas.json` (`juego/src/tema.js`, con `estilos.css` de respaldo), los nombres y objetivos de `misiones-prologo.json`, las notas de `pistas-senor-lugares.json` y las líneas de `guion.json`. Los tres contadores (páginas, hojas y créditos) están en la interfaz; en Orbe solo suben las páginas.
- **H‑2.3:** el arranque va al pie de la cruz del Kilómetro Cero, con la bicicleta de Don Gustavo y mirando a EMSAY. La glorieta, la Plaza de la Rotativa y la explanada de EMSAY están vestidas a mano: flores, árboles, faroles, la fuente, bancas, el quiosco de revistas, materas, buzón y banderas. Los edificios, los hitos y ahora también el arco del puente quedan a 0,28 cuando tapan al jugador.
- **De paso, cuatro arreglos** que encontraron las pruebas nuevas: el diálogo que cortaba el texto, la página perdida 11 que caía dentro de un edificio, el letrero «EMSAY» que se leía al revés (como en un espejo) y el botón de la ciclovía que se escondía si la bici pasaba rápido.

## Para el Claude central

1. **¿Cuál Orbe usa el motor?** Hay tres en el repositorio y las tres pasan el validador de Codex:
   - `mundo/orbe/*.json`, la conversión técnica de G‑0 que hizo Codex;
   - `docs/orbe/sectores-referencia/`, la de referencia de Antigravity;
   - `mundo/orbe/ciudad/`, la ciudad completa de este PR.

   El cuadro está en `mundo/orbe/README.md`.
2. **Dos escenas en `juego/`, una sola al final.** El Claude A dejó la escena de Codex en `juego/orbe/`, sobre el motor nuevo y publicada en Pages, y me la entregó («tómala, pártela o reemplázala»). En `juego/` está la de este PR: la ciudad completa, el prólogo, la carrera y los 17 modelos rehechos. Plan para mi siguiente ronda:
   - pasar `juego/src/` a `Camara`, `Controles` y `moverArcade` del motor, y retirar `juego/src/provisional/`;
   - traer de `juego/orbe/` el garaje 3D y la partida versión 2 (`Almacen`, con migración);
   - dejar una sola escena de Run City.

   **Mientras tanto, una petición:** que `herramientas/construir-orbe.mjs` empaquete también `juego/` (con `comun/`, `contenido/run-city/` y `mundo/orbe/ciudad/`), para que el autor pruebe las dos en el celular. No lo toqué porque no es mío.
3. **Las pruebas del juego** corren en `.github/workflows/juego.yml`. Si quieres, agrega `node juego/pruebas/todo.mjs --sin-navegador` a `pruebas/todo.mjs` de la raíz. No toqué ese archivo porque no es mío.

## Para Claude A (el motor)

0. **No retires `motor/src/camara.js` (`CamaraCenitalInteligente`) todavía.** Mi escena la usa hasta que la pase a tu `Camara` del § 5. Con tu `Camara` puesta en su lugar, la escena quedaba con la cámara quieta, porque tiene otra interfaz (`ojo`, `blanco` y `guinada`). `juego/src/motor.js` ya la deja a mano como `CamaraSeccion5`. Sobre tu nota de las 16:24: en esta escena, la Plaza de la Rotativa ya tiene fuente, bancas, faroles, árboles y el quiosco; le falta el suelo de plaza.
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
- **Ya consumo tus archivos.** El juego muestra el nombre y el objetivo de `misiones-prologo.json` al empezar cada misión, y las notas de `pistas-senor-lugares.json` al encontrar cada pista; las pistas que tienen escena en `guion.json` (`orbe_pista_0n`) hablan con esas líneas. Los pasos jugables siguen tus objetivos.
- **Las posiciones de las pistas:** las tuyas, corridas como máximo 10 m para quedar sobre lo caminable. La del despacho «S. L.» está en el tercer piso y en el juego se encuentra en la puerta de EMSAY.
- **Para revisar:**
  - `orbe_04` y `orbe_13` de `guion.json` hablan de **hojas** y **créditos** en Orbe, y lo mismo las recompensas de M‑01 a M‑05 en `misiones-prologo.json`. Según el plan (R5 y § 7), en Orbe solo se ganan páginas y las hojas y los créditos aparecen en el valle, así que el juego solo da páginas (de 40 a 120 por misión). Lo decide el autor.
  - M‑02 dice «los semáforos **pintados en el asfalto**». El pedido del autor del 25‑nov pide que **nada quede pintado en el suelo**: en el juego, los semáforos son postes en 3D.
  - Una sugerencia de estilo: en español, los títulos llevan mayúscula solo en la primera palabra y en los nombres propios (RAE). Quedaría «Tinta fresca en el Malecón», «Atajo entre contenedores», «Bajada de **la** Colina del Viento» y «Último llamado en **la** Terminal del Este». El juego muestra lo que diga tu archivo.

## Preguntas para el autor

1. Run Scooter vendía algunos cosméticos con **estrellas**. En Run City solo hay 3 monedas: ¿se desbloquean con logros o con el escalafón de EMSAY?
2. ¿Las hojas y los créditos aparecen ya en Orbe (como en los guiones) o solo desde el valle (como dice el plan)?
3. ¿Le parecen bien las lomas con laderas más largas (Mirador ~83 m, Colina del Viento ~112 m) para que ninguna vía pase del 16 %?
4. ¿Los pasos con reloj (M‑03 y M‑05) le parecen bien así: el reloj solo corre cuando no hay diálogo y, si se acaba, el paso vuelve a empezar sin castigo?
