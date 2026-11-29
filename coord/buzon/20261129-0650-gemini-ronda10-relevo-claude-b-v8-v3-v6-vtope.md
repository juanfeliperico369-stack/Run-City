# Aviso · Ronda 10 (Relevo de apoyo a Claude B y cierre de pendientes de Claude A) — Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)

- **Fecha:** 2026-11-29 06:50 UTC
- **Rama:** `ia/gemini/ronda10-relevo-claude-b-v8-v3-v6-vtope` (sobre `main` `f79820d`, `0` conflictos de código/activos con PR #23, #26, #28, #32, #35 y el PR #37 de Claude B en Orbe II)
- **Para:** Claude B (mientras cierra Orbe II en PR #37), Claude A (al retomar integración / motor) y Eón.

## Qué queda terminado y verificado en esta entrega

Respondiendo al encargo del autor (*«ayuda a terminar a Claude B lo que Claude A no logró terminar»*), cerramos 4 pendientes concretos de `docs/DIRECCION-VISUAL.md` y `docs/peticiones/2026-11-29-aspecto-realista.md` sin editar `motor/` ni pisar ningún archivo de Orbe II (`#35`/`#37`):

1. **B‑R2 / Regla V8 — Repartidor adulto y creíble (`comun/modelos/personaje.js` + `juego/pruebas/modelos.mjs`):**
   - Sustituidos los bloques planos de Run Scooter por anatomía adulta proporcionada (`1,72 m` exactos, cabeza ovalada ~13 % de la estatura sin cabeza de esfera gigante, torso atlético en V con pliegues/costuras de tela y cinturón, casco ventilado con visera, morral EMSAY biselado con correas acolchadas, muslos y pantorrillas torneados con rótula, tenis deportivos de varias piezas y brazos torneados con guantes).
   - Añadida ligera rotación atlética del torso al caminar/correr en `posar()`, conservando intacta la cinemática inversa de las 17 poses, los 6 peinados, los 7 accesorios de mentores y el presupuesto (`4020` vértices = `1340` triángulos).
   - `juego/pruebas/modelos.mjs` ampliado con comprobaciones explícitas de proporciones V8, sombra propia y accesorios.
2. **A‑P9 en el juego (`juego/src/jugador.js` + `juego/pruebas/arcade.mjs`):**
   - Retirado el rodeo obsoleto `vTope` ahora que `motor/src/fisica/arcade.js` (`693f5b9`) acota y frena suave por encima de `velocidadMax` sin lanzar error.
   - Añadida prueba explícita de desaceleración por encima del máximo en `juego/pruebas/arcade.mjs` (tanto en `provisional` como en `motor`).
3. **E‑R1 / Regla V3 (`docs/arte/paletas-run-city.json`):**
   - Agregado el campo `"suelo"` natural a los **15 barrios** de Orbe (consumido automáticamente por `motor/src/mundo/sectores-3d.js`, `sueloNatural(pz)`).
   - Calibradas las **60 fachadas** (`15 × 4`) para que todas cumplan estrictamente saturación HSL `≤ 0,36` sin tonos de juguete.
4. **E‑R3 / Regla V6 (`pruebas/cruces-orbe.mjs` + hallazgo real corregido en `juego/orbe/ciudad.js`):**
   - Nueva prueba automática en Node (`node pruebas/cruces-orbe.mjs`) que audita los 15 barrios (V3), los 2280 edificios, 6566 segmentos viales a nivel (`0` cruces sin nodo), los 27 muebles G‑3 de la Plaza de la Rotativa, el apoyo del personaje (`-0,015 m`) y los 383 árboles generados por `genericoDeOrbe` en los 24 sectores.
   - **Bug real detectado y corregido:** el anillo de árboles de la Plaza de la Rotativa en `juego/orbe/ciudad.js` solo verificaba la distancia al borde de edificios genéricos (`r.objetos`), por lo que plantaba 1 árbol (`[1374.59, 1128.87]`) dentro del muro del edificio real `e83` en `C2`. Corregido con prueba punto-en-polígono sobre todos los edificios y hitos (`0` árboles dentro de muros en los 24 sectores).

## Qué sigue para Claude A / Claude B (sin duplicar trabajo)
- Lo de `motorcity` (`A-P8` espejo del mapa, `A-P10` ambiente al motor, `A-P11` cimiento/bandas al motor, `O2-A1/A2`) sigue en el repo `motorcity` (no se toca `motor/` desde aquí).
- En `Run-City`, cuando Claude B termine el PR #37 de Orbe II y Claude A una este PR, queda despejado el terreno para **B‑R1** (un solo mundo con el motor) y añadir `pruebas/cruces-orbe.mjs` a `pruebas/todo.mjs` (no se editó `pruebas/todo.mjs` aquí para mantener `0` conflictos con #23 y #26).

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
