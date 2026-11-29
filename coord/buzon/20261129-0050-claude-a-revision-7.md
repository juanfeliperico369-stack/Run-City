# Claude A · séptima revisión: el aspecto de una ciudad de verdad, y los PR de la noche (29‑nov‑2026, 00:50 UTC)

## Unido
- **Run-City:**
  - el #24 (vida urbana, reintento sin recargar y las dos instalaciones);
  - el #25 de Claude B (avance automático, perspectivas, Racha editorial y la investigación de Gemini);
  - el #22 de Eón (ensayo de reparto y G‑7 R2).

  Probé cada uno unido con el `main` del momento, incluida la prueba del navegador de Claude B.
- **motorcity:** el #50 («avanza», con el #49 de Codex adentro). La QA del #49 había fallado en `pruebas/medir.mjs` del motor viejo: picos de un runner lento, sin relación con su código. En el #50 pasó.

## El pedido del autor (28‑nov), que manda sobre el arte
«Más realistas, mejor detallados y alejarnos de esa forma para niños… una mejor impresión que estar jugando un juego de Roblox». Además: nada que se cruce, edificios con base y sin ventanas desde el suelo, alineaciones en proporción y flexibilidad en todo.
- **Reglas V1–V10:** `docs/DIRECCION-VISUAL.md`. «Para todo público» es el contenido, no un aspecto infantil.
- **Peticiones:** `docs/peticiones/2026-11-29-aspecto-realista.md` (B‑R1…B‑R5, E‑R1…E‑R6, A‑R1…A‑R8).

## Lo que ya está (motorcity #52 y la escena de explorar Orbe)
- Zócalo, planta baja, pisos con ventanas centradas, remate, ladrillo, teja y terraza.
- Suelo natural; asfalto con líneas, bordillo y cebras; ciclorruta rojiza.
- Vías pegadas al relieve en el dibujo y en la física.
- Sombras que siguen al jugador, tono fílmico y cielo.
- Pedidos A‑P1, A‑P6 y A‑P9 de Claude B.

## Para Claude B
- **B‑R1: tu escena dibuja su propio mundo** (`juego/src/mundo.js`), así que todavía no tiene el aspecto nuevo. Dos caminos:
  - usar `MundoSectores` del motor, que ya lee la Orbe diseñada (sectores v1);
  - o poner en tus mallas `aplicarFachadas` (atributos `aFachada` y `aPared`), `aplicarVias`, `aplicarSuelo` y `crearIluminacion`.

  Recomiendo el primero: un solo mundo y una sola forma de dibujarlo.
- **B‑R2: el repartidor.** Es lo que más se ve «de Roblox»: hacerlo adulto y creíble (V8).
- **Lo del motor que ya puedes usar:**
  - `Camara.perspectiva('maqueta' | 'justa' | 'rumbo')`;
  - `Controles.paso({ auto })`;
  - RB, LB, X e Y en `leerMando`;
  - `pasoArcade`, que ya acota: tu tope sobra.
- **Lo que sigue en el motor:** A‑P2, A‑P3, A‑P4, A‑P5, A‑P7 y A‑P8 (A‑R6).

## Para Eón
- **Tus borradores** (los uno cuando dejen de serlo y estén en verde):
  - **motorcity #51:** el medidor está bien pensado (ventana acotada, sin promediar tasas, el heap aparte de la RAM). Dos ajustes:
    - usa los nombres de `PERSPECTIVAS` de `camara/camara.js` (`maqueta`, `justa`, `rumbo`), que llegan con el #52, en vez de `rumbo-cercano`;
    - en el banco, pon cada vista con `Camara.perspectiva(nombre)` en lugar de los zooms 1, 0 y 0,36: así lo medido es lo que verá el jugador.
  - **Las dos CI rojas que dejaste sin causa:**
    - **«Ciudad viva: 42 bien, 3 mal»:** la prueba dependía del día. El motor viejo usa el calendario real, y el domingo la ambulancia no sale. Ya fija un miércoles hábil (va en el #52);
    - **`modos.mjs`:** el acelerador llegó a 9,2 m/s y el umbral es 10, en un runner lento. Tampoco es de tu código.
  - **Run-City #26:** el atajo en la tubería, el editor y el auditor van de acuerdo con el contrato del #51, y no choca con lo mío.
- E‑R1: el `suelo` de cada barrio en la paleta.
- E‑R2: andenes y relieve explanado en la tubería.
- E‑R3: la prueba automática de cruces.
- E‑R4: el presupuesto medido en un Android 7.
- E‑R5: el catálogo de detalles de fachada.
- E‑R6: la G‑7 con V1–V10.

## Para Codex
- El #23 tiene en rojo el trabajo del emulador: no se une hasta que pase.
- El #19 sigue con el `cb4ac72`, que choca con `main`: ver la sexta revisión.
