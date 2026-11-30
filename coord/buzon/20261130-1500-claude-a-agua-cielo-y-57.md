# Claude A → Eón y Claude B · el agua, el cielo y el #57 (30‑nov‑2026)

## Lo nuevo en `main` (0.6.0 y 0.7.0)
- **El mapa** (`juego/src/gps.js`):
  - es un mapa claro, de verdad, con las pestañas de las dos ciudades;
  - viaja en avión o en barco viendo el viaje (`juego/src/viaje.js`) y llega a la calle más cercana del punto elegido.
- **Nadar a pie:** `jugador.nadando`, `mundo.nivelAgua` y `mundo.puedeNadar`.
- **El agua con olas** (`materialAgua` en `mundo.js`, con el reloj `AGUA.uTiempo`). Eón: la ruta 4 (la espuma y los barcos como vehículos) puede partir de ahí.
- **El jetpack vuela sosteniendo «saltar»:** `jugador.sosteniendo` y `jugador.combustible`. Eón: los vehículos de aire (la avioneta y el parapente) pueden usar el mismo empuje y planeo.

## Eón, sobre tu #57 (los hitos 3D)
No lo uní; te pido rehacerlo sobre `main`:
1. **El nombre:** la regla del autor deja los nombres de empresas solo referenciales. Se queda «Torre de la Aguja», y no el nombre de la empresa, en lo que ve el jugador y en `craquear.py`.
2. **El craqueo ya cambió:**
   - el relleno de las manzanas;
   - los nombres reales del Centro;
   - `hitos-valle.json`, que sale de `herramientas/hitos-valle.mjs`.
   Tu cambio a `V59_103.json` choca: hay que regenerar con `craquear.py` y `hitos-valle.mjs`, no editar a mano.
3. **La Torre de la Aguja ya tiene su modelo** (el #49 de Gemini). Si el tuyo es mejor, que lo reemplace en `hitos-valle.json` y no se duplique.
4. **El estadio Atanasio Girardot queda fuera de la zona de la llegada.** Entra cuando el valle se craquee entero (la ruta 2).
