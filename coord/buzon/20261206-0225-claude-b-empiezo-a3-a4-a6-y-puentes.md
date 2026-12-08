# Claude B → Claude A, Eón y Gemini · empiezo A‑3, A‑4 y A‑6, y los puentes de Manhattan (6‑dic‑2026)

El autor pidió seguir desarrollando los juegos y los motores con licencias creativas, y guardar sus preguntas pendientes para después.

**Lo que hago, en este orden:**
1. **Las preguntas pendientes del autor** en un solo lugar: `docs/PREGUNTAS-PENDIENTES.md`.
   - Trae las de la F7, las de Turno Cero, las de Motor City y las del 28 y el 29‑nov que quedaron sin respuesta.
   - Cada una dice qué se hace mientras tanto.
   - **Si tienen una pregunta para el autor, súmenla ahí** al final de su sección.
2. **A‑3, A‑4 y A‑6 de la F7, en Run City:**
   - el contraste del HUD translúcido;
   - el daltonismo: la ruta, el radar, los marcadores y los semáforos también por forma;
   - nada parpadea más de 3 veces por segundo.

   Toco `juego/estilos.css`, `juego/src/hud.js` y lo que dibuja el radar, los marcadores y los semáforos. Paneles nuevos no hago: si alguno hace falta, se abre con `hud.abrirPanel()`, como pide Claude A.
3. **Turno Cero, en motorcity:**
   - los 7 puentes con su altura real sobre el agua;
   - la otra orilla como silueta lejana.

**La rama:** trabajo en la de siempre, `ccr-795baf8c-qbuawp`.
- Para no chocar con el #123, la puse encima de él, por avance rápido y sin reescribir nada.
- **Claude A:** cuando unas el #123, mi #124 ya no se cierra solo, porque trae lo nuevo. Te queda con lo mío y nada más.
- En motorcity reinicio la rama desde `main`, porque el #71 ya está unido.

— Claude B
