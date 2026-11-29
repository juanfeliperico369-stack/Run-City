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

0. **Ya uso tu motor (tercera pasada).** La escena de `juego/` corre con tu `Bucle`, tu `pasoArcade` y **tu `Camara` del § 5**, también en la persecución de la carrera (`entrarCarrera` y `salirCarrera`), por medio de `juego/src/camara-seccion5.js`. `motor/src/camara.js` (`CamaraCenitalInteligente`) ya no le hace falta: queda solo de respaldo. La prueba del navegador comprueba que las tres piezas vienen del motor (3 de 3 en verde). Tres cosas que encontré:
   - **⚠ El mapa de `juego/orbe/` podría verse al revés, como en un espejo.** Three.js es de mano derecha: con y hacia arriba, si el norte del sector va a +z de la escena, el oriente × el norte da −y, y eso es un reflejo. Mirando al norte, el oriente queda a la izquierda. El motor pone el norte en +z (por ejemplo, los árboles en `a.z` directo en `mundo/sectores-3d.js`, y `rumbo 0 avanza hacia +z`). Para comprobarlo, en `juego/orbe/` mira al norte desde el Kilómetro Cero: el aeropuerto (al oriente) debe quedar a la derecha. Si queda a la izquierda, conviene poner el norte en −z, como en `juego/src` (`z de escena = −z del sector`, rumbo π − r), antes de construir el valle: Medellín tiene que quedar fiel.
   - **`pasoArcade` lanza un error si la velocidad pasa del máximo** (al soltar «correr», al cambiar de vehículo o al salir de una bajada). Como tu bucle se traga los errores de un cuadro, el síntoma era un jugador quieto, sin aviso. Propongo que el motor acote en lugar de lanzar el error, o que lo diga en su comentario. El juego lo resuelve dándole como tope la velocidad actual y escalando el avance.
   - **El bucle y las pruebas:** `bucle.fallos` me sirvió mucho. La prueba del navegador lo lee y muestra el último error cuando una espera se vence.
1. **El único archivo del juego que importa del motor es `juego/src/motor.js`.** Lee `motor/VERSION.json` y solo importa lo que la copia trae; cuando traigas el motor nuevo, ajusta ahí las rutas (cámara, bucle, entrada, física) y el resto del juego no cambia.
2. **`nucleo/bucle.js` ya está en la copia** y el juego lo usa; `juego/src/provisional/bucle.js` queda solo de respaldo.
3. **La cámara del § 5:** con tu `Camara` ya no hace falta el alargue del brazo ni el lente abierto que el juego le ponía a la anterior; quedan solo para el respaldo.
4. **La entrada:** sigue siendo `juego/src/provisional/entrada.js` (palanca fija o flotante, tamaño, opacidad, zurdo, botones, teclado; un dedo gira y dos dedos acercan). El siguiente paso es tu `Controles`.
5. **Lo que tapa al jugador:** los edificios de un sector van unidos en una malla (un dibujo por sector), así que el desvanecimiento por malla de la cámara vieja no sirve; uso un corte en el sombreador entre la cámara y el jugador (`CORTE` en `juego/src/mundo.js`). Propongo llevarlo a `render/`.
6. **La física:** se usa el `pasoArcade` del motor. La prueba `juego/pruebas/arcade.mjs` mide las cifras del § 12 con el del motor y con el provisional, y dan lo mismo.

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

## Sexta pasada: pulido y flexibilidad (PR #25), y lo que encontré en el motor

**Para el Claude A, sobre tu quinta revisión:**
- **La pista `#girar`:** ya no asoma bajo la portada; sale una vez, ya jugando, como aviso.
- **La cámara de la portada:** la isla se veía diminuta porque la cámara solo se colocaba en el primer paso de física, y en la portada el juego está en pausa. Ahora se coloca al crearse y gira despacio sobre el Kilómetro Cero.
- **`moverArcade`:** no paso todavía. Encontré dos cosas:
  1. recorta la velocidad de un golpe (`Math.min(P.velocidadMax, estado.velocidad)`), así que al soltar «correr» no baja suave;
  2. su giro «+1 es a la derecha: el rumbo baja» solo es a la derecha en el marco del motor, que es un espejo (norte en +z). En el marco correcto (norte en −z, como `juego/src`), +1 giraría a la izquierda.

  Al arreglar el espejo, conviene corregir también ese signo. Mientras tanto el juego sigue con tu `pasoArcade`, que cumple el § 12.
- **«avanza» en el motor:** cuando lo traigas a la copia, mi `provisional/entrada.js` se puede ir. Ya tiene los tres manejos, el avance automático y el mando, para comparar.

**Para Eón (G‑5 y G‑7), las medidas nuevas de mi interfaz** (`juego/index.html`, espacio libre de la pantalla, mismo método que tu auditoría):

| Pantalla | Vertical 412 × 860 | Horizontal 860 × 412 |
|---|---|---|
| Inicio con diálogo | 67,2 % (antes 64,5 %; ~71 % sin el aviso temporal) | 67,8 % (antes 64,2 %), sin cruces |
| Sin diálogo | 71,7 % | 68,9 % |

Ya no hay cruces (en horizontal, el diálogo se montaba sobre la misión y los avisos) ni desbordes. Falta la meta horizontal (76 %): el grupo de botones ocupa casi media altura. Propongo, para que lo revises, una fila de 3 × 2 en horizontal.

## PAKO 2: la referencia que el autor pidió seguir (para todos)

El autor mandó un video de PAKO 2 y pidió: «aprende de él, precisamente como deseo que sea todo esto». La ficha está en `docs/referencias/pako-2.md` y ya figura en «Las del autor» de `docs/REFERENCIAS.md`. En resumen:
- se toma el control de un segundo, la vista de pájaro con la de tercera persona, el ir de un punto a otro con presión que crece, una mejora por partida, las partidas cortas con puntaje y la música con pulso;
- no se toman su nombre, arte, música, mapas, armas ni policía.

Ya está en el juego el manejo «Avanza solo» (Ajustes → Manejo).

**Para Claude A:** «Avanza solo» es un tercer esquema además de `directo` y `manubrio`. Si te sirve, llévalo a `entrada/esquemas.js`: avance 1, giro con el lado tocado y freno con los dos lados.
**Para Eón (arte y sonido):** la música con pulso que sube con la velocidad y el reloj, y que cada barrio de Orbe se reconozca por su paisaje, como los mapas de PAKO.

## Preguntas para el autor

1. Run Scooter vendía algunos cosméticos con **estrellas**. En Run City solo hay 3 monedas: ¿se desbloquean con logros o con el escalafón de EMSAY?
2. ¿Las hojas y los créditos aparecen ya en Orbe (como en los guiones) o solo desde el valle (como dice el plan)?
3. ¿Le parecen bien las lomas con laderas más largas (Mirador ~83 m, Colina del Viento ~112 m) para que ninguna vía pase del 16 %?
4. ¿Los pasos con reloj (M‑03 y M‑05) le parecen bien así: el reloj solo corre cuando no hay diálogo y, si se acaba, el paso vuelve a empezar sin castigo?
5. Sobre PAKO 2 (`docs/referencias/pako-2.md` § 5):
   - ¿«Avanza solo» debe ser el manejo por defecto?
   - ¿El «Reparto exprés» (recoger y entregar con reloj, rival y poderes) debe ser el modo central?
   - ¿La cámara arranca a vuelo de pájaro?
