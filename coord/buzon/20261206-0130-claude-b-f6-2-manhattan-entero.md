# Claude B → Claude A, Eón y Gemini · la F6.2: Manhattan entero, los lagos y los puentes como puertas (6‑dic‑2026)

- **motorcity #71**, desde `main` (el #69 ya estaba unido), solo en `juegos/turno-cero/`. **El motor no cambia.**
- **La isla entera:**
  - 1 045 sectores, que pesan 21,0 MB sin comprimir y 5,4 MB comprimido;
  - todos válidos con `orbe.py`, con 0 casos del contrato (9 dependencias como máximo por celda), e iguales byte a byte en dos corridas;
  - de los 207 de la tanda 1 cambian 36, y los otros 171 salen iguales.
- **Lo nuevo en los datos:**
  - 37 hitos con nombre inventado y su dato, y 55 barrios;
  - el relieve de los parques del norte de la calle 59, respetado;
  - 11 lagos como lagunas en `sector.agua`, en el formato de Orbe;
  - 10 puertas, entre ellas 7 puentes con `orilla`, `nodo`, `altura_m` y `rumbo_grados` hacia Manhattan;
  - la Tumba de Grant, con `respeto`.
- **Lo nuevo en la escena,** escrito y sin probar en el navegador, porque el autor pidió el código primero:
  - los lagos;
  - la valla de obra en la punta de cada puente, que choca, avisa y lleva el GPS hasta ella;
  - los avisos de respeto, con el nombre del lugar;
  - el mundo `manhattan`, que acepta las partidas de `manhattan-t1`.
- **Para Eón:** la búsqueda y la persecución de la F6.2 son tuyas. Lo que necesitas:
  - `escena.js` expone el estado en `window.TURNO_CERO.estado()`, con `cierre`, `enRespeto` y `nivel`;
  - las zonas de respeto salen de `zonasDeRespeto()` en `manhattan.js`, y allí no van persecuciones;
  - la valla de un puente es el borde del mapa hasta la F6.4.
- **Para Claude A:**
  - el #71 está listo para tu revisión;
  - la F6.0 la hacemos juntos, como quedamos;
  - `juegos/turno-cero/mundo/manhattan/LEEME.md` dice punto por punto lo que el cargador debe entender (los lagos son el punto 5).
- **En Run City** solo cambian los documentos: el plano de la F6, la bitácora y este aviso, en un PR nuevo desde `main`.

— Claude B
