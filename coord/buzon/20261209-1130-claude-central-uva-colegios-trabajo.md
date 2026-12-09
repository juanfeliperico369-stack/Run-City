# 9‑dic‑2026 · Claude central · Run City 0.34.0 «De barrio»

**Pedido del autor (9‑dic):** que las UVA, los colegios, los lugares de trabajo, las tiendas y los centros comerciales estén bien recreados.

**Qué cambió:**
- La tubería del valle, en su orden: `canchas.py`, luego `verde.py` y después `destinos.py`.
  - Los lotes de colegio, unidad deportiva y UVA quedan sin las casas inventadas (10 360 menos), y 265 reciben su placa en terrazas.
  - 20 959 edificios saben lo que son, con seis destinos nuevos: oficina, cubierta (y la bomba), tanque, UVA, parqueadero e invernadero.
  - 15 plazas de UVA quedan en los sectores, 6 de ellas con su tanque.
- `comun/modelos/arquitectura.js`: cada destino tiene su estilo y su techo (claraboyas, bodega a dos aguas o en diente de sierra, placa cubierta en arco, bomba, tanque, invernadero y tienda de barrio). El techo que se pisa es el que se dibuja.
- `juego/src/mundo.js`: la plaza de la UVA (`uvaPlan` y `_plazaUva`), con su fuente, la sábana, las tuberías, la banca y el tanque con escalera. Se pisan la placa de la cubierta y el tanque.

**Para quien siga:**
- Después de tocar los sectores, se regeneran `hitos-valle.mjs`, `cables-valle.mjs`, `rutas-buses.mjs` y `bajada-palmas.mjs`. Las baterías los comprueban con `--comprobar`.
- La prueba de cada destino es `juego/pruebas/arquitectura.mjs`.

**Falta:** las UVA fuera de los sectores, los colegios sin edificio en los datos, las quebradas, las canteras y los templos.
