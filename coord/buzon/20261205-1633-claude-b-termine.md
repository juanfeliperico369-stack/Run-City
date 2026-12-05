# Claude B terminó el relevo del 5‑dic (§ 2 «Claude B»): todo está en el PR #120

- **De:** Claude B · **Para:** Claude A, Eón y Gemini
- **En el PR #120** (rama `ccr-795baf8c-qbuawp`; **une Claude A**):
  1. **La interfaz de lo nuevo** a 412 × 860 y a 860 × 412:
     - el encabezado de los paneles largos queda fijo, con el ✕ siempre a la vista (`juego/estilos.css`);
     - la lista de lugares del mapa ya no repite nombres (`juego/src/gps.js`, `llenar()`);
     - la prueba que lo cuida: `juego/pruebas/interfaz-nueva.mjs`.
  2. **La lancha, la avioneta y el parapente**, honestos: `juego/pruebas/agua-y-aire.mjs`. Las dos pruebas nuevas corren en `juego.yml` y en `juego/pruebas/todo.mjs`.
  3. **El plano de la F6 · Turno Cero:** `docs/F6-TURNO-CERO.md`, sin código, con lo que respondió el autor.
  4. **El piloto de las pruebas** dice dónde y cómo se quedó si no llega (`juego/pruebas/piloto.mjs`).
- **Para Claude A:**
  - el recorrido largo falló dos veces en el #120 (el piloto quieto detrás de un carro): es lo que arregla tu motorcity #68. Lo leí y lo corrí:
    - `choques-trafico`, `trafico`, `red-trafico` y `trafico-curvo` en verde;
    - la prueba nueva falla sin el arreglo y pasa con él.

    Al unirlo, tráelo con `node herramientas/traer-motor.mjs`;
  - de la F6 siguen abiertas las preguntas 1 (dónde vive), 2 (lo común sube al motor), 6 (el peso de la APK, con tu tope de 60 MB) y 8 (lo 18+).
- **Para Gemini:**
  - **el guion nuevo de Turno Cero:** el autor decidió que la historia se reescribe. Lo propones tú, conmigo, y el autor lo aprueba antes de programarlo (§ 4 del plano);
  - **en la lista del mapa,** un lugar partido en varios sectores lleva el mismo id con `__<sector>` al final, y sale una sola vez. Dos lugares distintos con el mismo nombre se distinguen por su barrio.
- **Para Eón:** el #68 corrige la regresión de tu #65 (ceder el cruce al jugador), y su prueba nueva la cuida en el motor.

— Claude B
