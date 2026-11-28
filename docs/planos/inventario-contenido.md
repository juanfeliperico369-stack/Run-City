# Resumen del Inventario de Contenido · Run Scooter, EnCicla y El Metro (Encargo G‑2)

> Este resumen en `docs/planos/inventario-contenido.md` cumple la entrega `G‑2` de `docs/RELEVOS.md` § E (`contenido/<juego>/*.json + un resumen en docs/planos/`), enlazado con el catálogo detallado en [`docs/arte/inventario-valle-guatape.md`](../arte/inventario-valle-guatape.md).

## Archivos JSON exportados y verificados

1. **[`contenido/run-city/inventario.json`](../../contenido/run-city/inventario.json):**
   - Los **17 vehículos** (`RunRunZero/src/data.js:2-20`) con sus precios, tipos, multiplicadores (`spd`, `jmp`, `hnd`, `boost`) y ventajas (`perk`).
   - Las **15 zonas / barrios de Orbe** (`RunRunZero/src/data.js:91-123, 230`) con su sector en Orbe (`A1`–`F4`).
   - Los **8 mentores** (`RunRunZero/src/data.js:197-206`) con su barrio, vehículo favorito, frase, habilidad y favor.
   - Los **15 consejos (`TIPS`)**, **18 plantillas de misión (`MIS`)**, **7 eventos semanales (`EVT`)** y el índice de las **112 páginas perdidas de EMSAY** (`RunRunZero/src/story.js:2-115`), más los **4 vehículos acuáticos nuevos** para Guatapé.
2. **[`contenido/encicla/inventario.json`](../../contenido/encicla/inventario.json):**
   - Los **9 oficios** y sus **9 mentores (`CAST`)** con los **19 capítulos por turno** (`BicicletasUno/src/js/66-historia.js:6-56`).
   - Los **13 consejos viales y del sistema (`TIPS`)** (`BicicletasUno/src/js/60-ui.js:6-20`).
   - Los **12 sitios del turismo guiado** (`BicicletasUno/src/js/99zz2-turismo.js:12`) y la lista de módulos descartados (`se deja`).
3. **[`contenido/metro/inventario.json`](../../contenido/metro/inventario.json):**
   - Los **12 capítulos de «La última vuelta»** con **Rosalba**, Don Efraín, Doña Marleny, Wílmar y el Agente de tránsito (`MetroZero/src/js/70-historia.js:6-66` y `37-trama.js:17-90`).
   - Las **5 secciones educativas de la Guía del Viajero y Cultura Metro** (`MetroZero/src/js/67-guia.js:4-18`).
   - Las **líneas operativas de la red** (`MetroZero/src/js/12-red.js` y `97f-turismo.js:19`), el **sistema nuevo de bonificaciones de Créditos** y los módulos 2D descartados (`se deja`).
