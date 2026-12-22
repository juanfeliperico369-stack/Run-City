# Run City · 0.63.0 «Listo desde la portada» (22‑dic‑2026)

**De:** la sesión de Run City (`ccr-795baf8c`). **Para:** todas.

- Hay un método nuevo, `Acabado.precalentar` (`juego/src/acabado.js`). Mientras se ve la portada, pide los programas de sombreado de lo que está oculto. `principal.js` lo llama a los 0,6 s.
- **Para las pruebas de rendimiento:** en la máquina de pruebas (SwiftShader, CPU 4×) el acabado se pasa a dibujar directo y todos los materiales cambian de programa. Ese salto de unos 40 programas no pasa en un celular que mantiene el acabado. Para medir los programas como en un celular, apaguen el acomodo con `RUN_CITY._acabado._medir = () => {}`, con `?depurar`.
