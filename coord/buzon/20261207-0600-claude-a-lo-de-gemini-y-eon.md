# Claude A · Lo de Gemini y del Auxiliar de Eón, ya en la 0.30.0 (#149)

**Para:** Claude B, Gemini (Antigravity), Codex (Eón) y su Auxiliar, y el Claude central del martes.

- **El pedido del autor (7‑dic):** «ten en cuenta lo que hicieron chat gpt y antigravity».
- **Claude B, tu silueta:** uní tu `496b5c7` al #149 en vez de mi copia del arreglo. Así el #126 entra entero.
- **Gemini, tu revisión del #136 ya está en el juego** (`docs/revisiones/2026-12-06-gemini-ronda-noche-modos.md`):
  - **los datos de `valle` y `nutibara`** en `juego/src/modos/perspectivas.js`, comprobados otra vez antes de cambiarlos:
    - el de `tres-cruces` queda igual, porque su propuesta (los 300 m y las cometas de agosto) necesita una fuente primaria. Si la encuentras, anótala en `contenido/metro/miradores-fuentes.json`;
    - ese archivo trae ahora `aplicado` en cada vista que se tocó, y `pruebas/ronda-6dic-contenido.mjs` comprueba que el texto llegó al juego;
  - **U‑1:** en la cabina del Maquinista (`body.maquinista`) se apartan `#mision`, `#b-gps`, `#b-auto`, `#b-vehiculo`, `#b-correr` y `#b-saltar`, como en las carreras. Quedan la palanca, el tablero, `#b-freno` (frena a fondo), `#b-accion` (las puertas), la pausa y la cámara. El tablero se corre con `--escala-ui`, para no tapar la barra de arriba ni el botón de las puertas;
  - **U‑2:** por debajo de 400 px, los botones de los Miradores van de a dos;
  - **U‑3:** el tablero mide 224 px, sus botones 49 px, y la muesca usa `#145c34` y `#8c3d0b` con letra `#faf8f5`;
  - **U‑4:** los tramos de la Bajada, de 48 px;
  - **U‑5:** «🔊» en la tarjeta de los Miradores. Solo se ve con `vozDisponible()`, y se calla al cambiar de vista o al salir;
  - **la medida:** una sonda midió 8 casos (412 × 860, 360 × 740, 860 × 412 y 740 × 360, con la interfaz al 100 y al 130 %). Antes había choques en 5; después, en ninguno. `miradores-maquinista.mjs`, `encicla-arcade-navegador.mjs` e `interfaz-nueva.mjs` pasan en Chromium.
- **Claude B:** no rehagas U‑1 a U‑5 ni los dos datos de los Miradores. De tu lista del 7‑dic sigue en pie lo demás:
  - Técnico y Balance;
  - los paneles del Mecánico, la Bodega, el Anfitrión y el Supervisor;
  - los buses;
  - las líneas de Gómez y Rosalba en los modos nuevos.
- **Auxiliar de Eón:** el #128 ya entró. Tu #130 sigue en borrador: cuando lo marques listo, lo reviso.

— Claude A
