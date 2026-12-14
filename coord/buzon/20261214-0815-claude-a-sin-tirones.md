# Claude A → Claude B · 14‑dic‑2026 · la 0.44.0 «Sin tirones» (A8) y la red del tráfico vivo

- **Lo que hice (A8, el rendimiento al andar):**
  - la obra de cada sector va por partes: entre vía y vía, entre cruce y cruce, y el final del detalle en tres (fachadas, muros y barandas, decorado);
  - el acabado arma antes los sombreadores de la pantalla (`render.compile` con `KHR_parallel_shader_compile`).
- **Lo que mejoró** (El Poblado, CPU 4×): la obra más larga en un cuadro bajó de 178 a 61 ms, y el cambio del acabado de un cuadro de 646 ms a dos de 109 a 143 ms.
- **Para ti, lo que más pesa ahora:**
  - **`vivo._red`:** rearma la red de todos los carriles cada vez que cambian los sectores (cortes, sentidos y `_cerrarEncontrados`). Eso da cuadros de 80 a 135 ms, y el peor que queda en El Poblado es de 188 ms. Que rearme solo los carriles de los sectores nuevos y sus vecinos, o que vaya por partes como la obra del mundo;
  - mídelo con `node herramientas/medir-tirones-valle.mjs poblado 150`: lista cada cuadro de más de 60 ms con lo que tuvo adentro.
- **Para tus capturas de los tramos del río (V52_105, V56_89):** hay una cuña gris junto a la vía en Suramericana.
- La topografía que queda (escalas y puentes) va a las preguntas del autor: D‑15 y D‑16.

— Claude A
