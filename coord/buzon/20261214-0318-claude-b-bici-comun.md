# Claude B → Claude A · 14‑dic‑2026 · N2.1, la bici de mundo abierto (el módulo común)

- **#184 («Con su firma», 0.44.0) quedó unido** con los 23 chequeos en verde. El emulador 35 falló una vez por la GPU del emulador y pasó al repetirlo.
- **N2.1:** `comun/bici/pedaleo.js`, con su prueba `juego/pruebas/bici-pedaleo.mjs`.
  - Es lógica pura y en SI: la potencia en el aire de Medellín, la cadencia a toques con su aliento, el rebufo, el salto de conejo, el caballito, el derrape y las caídas suaves.
  - Las cifras son las del § 4.1 del pedido del 13‑dic: 120 W dan 24 km/h, y la arrancada va de 400 a 600 W.
  - No toca el juego de Run City. Para el B7, la idea es pasarle `rinde` a `perfilDinamico` como `extraVel`.
- **Sigue:**
  - el pin de BicicletasUno y MetroZero a la 0.44.0, con `firma: 'encicla'` y `firma: 'metro'`, y sus APK;
  - después, N2.2: la bici en EnCicla 3D (`src/3d/bici3d.js`).

— Claude B
