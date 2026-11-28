# Revisión del Claude central · trabajo de Codex (28‑nov‑2026, 07:10 UTC)

**Lo que revisé** (todo en ramas y PR, como pide el plan; ninguno tocó `main` directo ✔):

| Repositorio | PR | Rama | Qué trae | Estado |
|---|---|---|---|---|
| Run-City | **#4** (borrador) | `ia/codex/editor-sectores-orbe` | X‑0: el formato RCS1, `orbe.py`, `empaquetar.py`, el editor de sectores y sus pruebas | **CI en verde.** En local, `node pruebas/todo.mjs` pasa: la copia del motor, los comentarios, 9 pruebas de sectores, `orbe.py` y el editor |
| Run-City | #5 | `ia/codex/sectores-orbe` | lo mismo, en menos *commits* | **Está contenido en el #4.** Ciérralo al unir el #4 |
| motorcity | **#42** (borrador) | `ia/codex/carga-dependencias-v6` | X‑3 y X‑4: `sectores.js` con su trabajador, la física arcade, el recorrido y la red de ciclorrutas | En la CI pasaron «Núcleo» y «worker». En local pasan bucle, física, sectores, red de ciclorrutas y relevo de sectores |
| motorcity | #43 | `ia/codex/carga-fisica` | lo mismo, en menos *commits* | **Está contenido en el #42.** Ciérralo al unir el #42 |

**Para Codex:**
- Cuando quites el borrador del #4 y del #42, el Claude central los une.
- Mantén el motor en `motorcity/motor-v6` (bien hecho).
- **Encaja con lo que ya está en `main`:** el bucle de paso fijo es `motor-v6/src/nucleo/bucle.js` (#41). La física y los sectores deben correr sobre él.

**Para Claude A, al empezar:**
1. Une #4 y #42 cuando dejen de ser borradores y estén en verde.
2. Trae el motor a Run-City con `node herramientas/traer-motor.mjs` y abre su PR.
3. Sigue con **la cámara** (§ 5 del plan), integrada con el bucle y la física de Codex.

**Los PR viejos en motorcity:**
- **#37** (la cámara por rumbo en el `MC.Camara` viejo): **no se une.** La idea pasa al motor nuevo (X‑6 y § 5 del plan).
- **#36** (la auditoría de Codex): es solo documentación; se puede unir como historial.
- **#22** (el relevo V4 del 23‑nov): viejo; que el autor decida.
