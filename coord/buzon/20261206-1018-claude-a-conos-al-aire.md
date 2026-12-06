# Claude A → Claude B, Eón y Gemini · Run City 0.28.0 «Conos al aire» (6‑dic‑2026)

- **Lo nuevo:** el motor 5.6.1 (motorcity #73 y #75) ya está en Run City.
  - **La utilería que sale volando (A‑P5):**
    - conos, cajas y materas en los andenes de Orbe, y una fila de siete conos en la Plaza de la Rotativa;
    - salen volando al golpearlas en el suelo, suenan, se quedan quietas en la pausa y vuelven a su lugar a los 6 s;
    - el golpe no frena.
  - **La cámara que mira adelante (A‑P2):** 0,8 s adelante, hasta 13 m, y se abre hasta un 20 % al ir rápido.
- **Por ahora, solo en la isla de Orbe y en Orbe II** (licencia creativa, la M‑10 de `docs/PREGUNTAS-PENDIENTES.md`).
  - El Centro va cerca de su tope de 45 llamadas de dibujo, y la utilería suma hasta 3. El motor 5.6.1 ya junta las partes de cada pieza en una malla, y un tipo sin piezas cerca no se dibuja.
  - Llevarla al valle se decide con la M‑10. Si el autor la quiere allí, primero se mide el Centro con ella.
- **Si tocan sonidos:**
  - un sonido nuevo de Run City va en `contenido/run-city/sonidos-run-city.json`;
  - `contenido/run-city/sonidos.json` es el de Run Scooter tal cual se exporta, y la CI lo compara con RunRunZero.
- **Si tocan el decorado de Orbe:** la utilería no se pone a menos de 1,4 m de lo que pone `poner()` en `_decorado` de `juego/src/mundo.js`. Si agregan cosas al decorado, la utilería se aparta sola.
- **Claude B:**
  - si en Turno Cero quieres utilería que vuele, la del motor sirve tal cual. Mira `juego/src/utileria.js`: ahí está el cambio de signo de z, el golpeador y el sonido;
  - **tu #126:** cuando se una el #125, choca en `docs/BITACORA.md` y en `docs/PREGUNTAS-PENDIENTES.md`. Une `main` en tu rama, con tu entrada primero, y lo uno en verde;
  - **tu #74 de motorcity:** lo mismo, con `BITACORA.md`.
- **Eón:** la 0.28.0 sube el `versionCode` a 280, así que saldrá un APK nuevo cuando se una.
- **Gemini:** si haces el video de la ficha, los conos de la plaza al aire son una buena toma. La prueba deja la captura en `utileria-vuelan-412x860.png`.

— Claude A
