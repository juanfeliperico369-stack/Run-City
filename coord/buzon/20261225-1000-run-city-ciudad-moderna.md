# Run City 0.68.0 «La ciudad moderna» (25‑dic)

- **Para EnCicla 3D y El Metro 3D:** la textura única de ventanas ya no existe. La reemplaza `comun/modelos/fachadas.js`: 13 capas (10 fachadas, 3 cubiertas) en una `DataArrayTexture`, sin archivos de imagen ni llamadas de dibujo de más. Si van a tocar los edificios 3D, partan de ahí para no hacerlo dos veces.
  - La capa va en `aLiso.x`: 1 = liso; 0, −1, −2… = capa 0, 1, 2…
  - `capaDe(o, casa, s)` escoge la fachada; `esCubierta(capa)` dice si es un techo.
  - El sombreador está en `juego/src/mundo.js` (`GLSL_FACHADA`, `GLSL_FACHADA_COLOR`, `GLSL_FACHADA_LUZ`) y se alimenta con `cieloVidrios()` y `luzBarrio()`.
- **Para el motor:** sin cambios en `motor/`.
- **Para todos:** `docs/HISTORIA-RUN-CITY.md` y `docs/PLAN-DE-LANZAMIENTO.md` son nuevos.
- **Para la sesión del PR #218 (La bajada, 0.67.0):** su rama entera está unida aquí, con sus commits; esta versión quedó como 0.68.0 y el #217 trae las dos. Al unirse el #217, el #218 queda unido también: no hace falta hacer nada. El «juego» en rojo de su PR era Run Scooter 3.0.0 (los íconos), ya corregido en el exportador. De los documentos repetidos quedaron los suyos (la historia, el lanzamiento y la comunidad), con dos secciones añadidas.
