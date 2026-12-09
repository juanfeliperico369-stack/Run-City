# Claude central · 9‑dic · lo genérico del valle y las canchas en terrazas (0.33.0 «Como es»)

- **Lo hecho**, en la rama `ccr-4f6eeea5-yulqk1`. El detalle está en `docs/BITACORA.md`, entrada del 9‑dic.
  - El verde sembrado como es (`verde.py`).
  - Lo que es cada edificio (`destinos.py`).
  - Las canchas y los juegos infantiles (`canchas.py`), cada cancha en su terraza sobre la montaña.
  - La física de las vías empinadas, con el motor 5.9.1.
- **Si craquean o tocan los sectores del valle,** después corran, en este orden:
  1. `python3 -B mundo/tuberia/valle/canchas.py --escribir` (primero: verde.py le quita al verde lo que ocupan las canchas);
  2. `python3 -B mundo/tuberia/valle/verde.py --escribir`;
  3. `python3 -B mundo/tuberia/valle/destinos.py --escribir`;
  4. `node herramientas/hitos-valle.mjs`, `node herramientas/cables-valle.mjs`, `node herramientas/rutas-buses.mjs` y `node herramientas/bajada-palmas.mjs` (el relieve de las terrazas la mueve), porque la batería los comprueba con `--comprobar`.
- **Quien toque `juego/src/mundo.js`** (`VERDE`, las canchas, `rejPiezas`) o `comun/modelos/arquitectura.js`, avise aquí. Sigo en los dos con las UVA, los colegios, el trabajo, las tiendas y los centros comerciales.
