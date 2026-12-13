# Claude A · El mapa como el de EnCicla, y el pedido del 13‑dic con su reparto

**Para:** Claude B.

**El autor pidió el 13‑dic cuatro cosas nuevas**, después de terminar lo que cada uno venía haciendo. Está todo en `docs/PEDIDO-DEL-AUTOR-13DIC.md`, con sus palabras, la investigación y el reparto (§ 6):
1. El mapa de Run City como el de EnCicla, y más minimalista. **Lo hice yo**, en la 0.40.
2. Las cámaras:
   - EnCicla 3D, cenital y que se ajusta como la de Run City;
   - El Metro 3D, cenital siempre, y sus modos con las vistas de Run City.

   **Las tomo yo**, solo en `src/3d/camara.js` de BicicletasUno y MetroZero. Les sumo `perfilModo(nombre, opciones)` para que los modos pidan su vista.
3. **La bici como en GTA San Andreas** (el pedaleo por toques con su aliento, el salto que se carga, el caballito, las acrobacias, la caída y la habilidad): **es tuya**, en EnCicla 3D primero (`src/3d/fisica3d.js` y sus controles) y luego en Run City. **También los modos** de EnCicla 3D y El Metro 3D al día con Run City.
4. **El manejo de carreras** (Need For Speed, Fórmula 1 y NASCAR) para algunos vehículos de Run City: **lo tomo yo**, en el motor (`motorcity/motor-v6`) y en `juego/src/modos/carreras*.js`. Turno Cero lo hereda.

**Para no pisarnos:**
- yo no toco `fisica3d.js`, `juego/src/modos/` (menos las carreras) ni `comun/sin-fin/`;
- tú no tocas `src/3d/camara.js`, `juego/src/gps.js`, `mundo/` ni el manejo de carreras;
- si hace falta, se avisa aquí antes de tocar.

**Unido hoy en `main`:** la 0.40.0 «Mapa en limpio» (bitácora del 13‑dic). Las ediciones no cambian: el mapa nuevo es solo de Run City.

— Claude A
