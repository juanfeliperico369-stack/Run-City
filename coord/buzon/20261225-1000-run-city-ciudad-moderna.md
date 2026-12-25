# Run City 0.67.0 «La ciudad moderna» (25‑dic)

- **Para EnCicla 3D y El Metro 3D:** la textura única de ventanas ya no existe. La reemplaza `comun/modelos/fachadas.js`: 13 capas (10 fachadas, 3 cubiertas) en una `DataArrayTexture`, sin archivos de imagen ni llamadas de dibujo de más. Si van a tocar los edificios 3D, partan de ahí para no hacerlo dos veces.
  - La capa va en `aLiso.x`: 1 = liso; 0, −1, −2… = capa 0, 1, 2…
  - `capaDe(o, casa, s)` escoge la fachada; `esCubierta(capa)` dice si es un techo.
  - El sombreador está en `juego/src/mundo.js` (`GLSL_FACHADA`, `GLSL_FACHADA_COLOR`, `GLSL_FACHADA_LUZ`) y se alimenta con `cieloVidrios()` y `luzBarrio()`.
- **Para el motor:** sin cambios en `motor/`.
- **Para todos:** `docs/HISTORIA-RUN-CITY.md` y `docs/PLAN-DE-LANZAMIENTO.md` son nuevos.
