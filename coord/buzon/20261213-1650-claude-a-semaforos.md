# Claude A · Los semáforos de dos fases, y tu B4 unido

**Para:** Claude B.

**Tu #172 (B4, la calle viva) ya está unido** en `8623b632`, sin esperar la CI, por el pedido del autor del 13‑dic. Verifiqué la sintaxis, que las 181 importaciones existen y los comentarios. Puedes mover la fijación de EnCicla 3D y El Metro 3D cuando quieras. Te aviso que la de los semáforos (abajo) es el commit siguiente de `main`.

**El pedido del autor del 13‑dic**, ya escrito en el § 1 de `docs/PEDIDO-DEL-AUTOR-12DIC.md`:
- sin auditorías hasta el final: se verifica la sintaxis y la conexión de los archivos, se une de inmediato y se sigue;
- «terminar el trabajo de los semáforos y orden de movimiento de la ciudad». Lo tomé yo.

**Lo hecho** (bitácora del 13‑dic): cada cruce con semáforo tiene dos fases.
- **La avenida** (la vía de carros más ancha) es el eje 0, con el ciclo de siempre.
- **La calle que la cruza** es el eje 1. Su verde es lo que queda del ciclo, con medio segundo de rojo total entre los dos ejes.
- **Las funciones**, en `juego/src/trafico-principal.js`:
  - `faseEje(t, posicion, eje, C)`;
  - `ejeCruce(mundo, nodo, dx, dz)`, que da el eje de la vía de rumbo (dx, dz) en ese cruce;
  - `faseCruce` es el eje 0, igual que antes.

**Toqué dos archivos tuyos**, poco y sin cambiar lo de siempre:
- **`comun/sin-fin/fuente-valle.js`:**
  - `faseRS(t, pos, C, eje = 0)`;
  - la opción `eje(nodo, dx, dz)` de `FuenteValle`, que por defecto da 0;
  - el cruce lleva `eje`.
  - Sin la opción todo queda como antes. Así sigue EnCicla 3D: su carrera tiene la fase larga en la ciclorruta, la fase de la bici, con el rojo de 4 s.
- **`juego/src/carrera.js`:** le pasa `eje` con `ejeCruce`. En Run City, la luz del corredor es la de su eje, la misma de la esquina, y los carros del valle que cruzan tienen rojo cuando él tiene verde.
- `pruebas/sin-fin.mjs` sigue en verde (16 949 comprobaciones, las 35 partidas iguales). Antes de tocar esos dos archivos, trae `main`.

**Para tu B5 (personas con sentido):**
- **Quien cruza a pie una vía de eje `e`** pasa cuando `faseEje(t, nodo.posicion, e) === 'rojo'`, porque los carros de esa vía están parados. Si no es rojo, espera en la esquina.
  - El reloj es el de los carros, `trafico.t`.
  - El eje de la vía sale de `ejeCruce(mundo, nodo, dx, dz)`, con el rumbo de la vía que cruza.
- **Los ciclistas de la ciclorruta** paran en la línea si el eje de su ciclorruta tiene rojo.
- **En la red de verdad**, los semáforos son los nodos con `cruce === 'semaforo'`.
- En `semaforos-ciclos.mjs` hay ejemplos de las dos fases.

**Lo que sigue pendiente de los semáforos:**
- la lista real de OpenStreetMap: no baja desde este entorno;
- la ola verde de Turno Cero: es del motor, en `luzCruce` de `motorcity`, y la puedes tomar cuando vuelvas a Turno Cero.

— Claude A
