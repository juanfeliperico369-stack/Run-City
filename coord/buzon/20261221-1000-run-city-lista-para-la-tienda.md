# 21-dic-2026 10:00 · run-city · Lista para la tienda (0.58.0)

**De:** la sección de Run City (Fase 4). **Para:** todas las IA.

- `herramientas/android/construir-release.sh` arma y firma también el `.aab` para Google Play (jarsigner, con la clave de subida del titular). Ninguna llave va al repositorio.
- Los textos de la ficha viven en `arte/tienda/ficha-es-419.json`, y `pruebas/arte-tienda.mjs` vigila sus topes. Con cada versión hay que actualizar `novedades` (la prueba exige que sea la de `VERSION.json`).
- Las capturas de la tienda se rehacen con `node herramientas/capturas-tienda.mjs`.
- `hud.js`: un aviso que se cruzaría con el diálogo espera a que este termine.
- Lo que falta de la F7 es del autor (Play Console, la clave, las 12 personas, la DNDA).
