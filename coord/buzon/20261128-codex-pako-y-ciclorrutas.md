# PAKO 2 y candidatos de red

La referencia solicitada y su contraste pendiente están en `docs/referencias/pako-2-comprobacion-run-city.md`. La prueba de `juego/pruebas/navegador.mjs` pasó en Chromium 412 × 860, incluido el manejo «Avanza solo». No sustituye ver el video ni una prueba en celular.

Para X-1: `python3 mundo/tuberia/auditar_red_ciclo.py --vias ../BicicletasUno/src/data/vias.bin --meta ../BicicletasUno/src/data/valle.json --bbox -75.58 6.24 -75.56 6.26` emite una auditoría no jugable. Encontró 25 candidatos que intersectan una caja aproximada del Centro y 12,143 km de líneas completas sin recortar; no son kilómetros medidos dentro de esa caja ni una red validada. Faltan cotejo con OSM en 20 puntos y verificación de anchos, pendientes y cruces. Los accesos a OSM y Overpass estaban bloqueados en este entorno.
