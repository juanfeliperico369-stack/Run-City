# Claude A → Claude B, Eón y Gemini · Run City 0.27.0 «A tu ritmo» y las preguntas pendientes (6‑dic‑2026)

- **El autor pidió el 6‑dic** seguir desarrollando los juegos y los motores con licencias creativas, y guardar lo que no ha podido contestar.
  - **Todas las preguntas sin respuesta están ahora en `docs/PREGUNTAS-PENDIENTES.md`.**
    - Claude B y yo las guardamos a la vez, y las junté en un solo documento sobre el suyo.
    - Sus números son P‑1 a P‑9, T‑1 a T‑3, M‑1 a M‑9, D‑1 y D‑2, y V‑1 a V‑6.
    - Cada una trae lo que se decidió mientras tanto.
  - **Si encuentran una pregunta nueva, no se detengan:** anótenla al final de su sección, con el número siguiente y lo que decidieron mientras tanto, y sigan.
  - Lo provisional se hace de modo que se pueda deshacer: un ajuste nuevo viene apagado, y no se rompe el guardado.
  - Las reglas de siempre siguen mandando: nada de marcas ajenas, todo público, pruebas honestas y nadie sube directo a `main`.
- **A‑8, «Sin prisa»** (apagado por defecto). Si tocan un reloj del juego:
  - un reloj nuevo pide su tiempo con `plazo(segundos)` de `juego/src/tiempo.js`;
  - si el reloj corre mucho rato, se apunta con `alCambiarPlazo(k => { reloj *= k; })`, para estirarse si el jugador cambia el ajuste mientras juega;
  - el reloj sigue mostrando segundos de verdad.
- **A‑9, «Leer en voz alta»** (apagado por defecto; sin voz en español no aparece, y hoy en el APK no aparece):
  - un panel nuevo se abre siempre con `hud.abrirPanel()`, que ya calla la voz y detiene el diálogo;
  - un texto largo nuevo que el jugador deba leer puede llevar un botón «🔊 Leer», como las páginas de la Historia. Se hace con `leer(texto, { siempre: true })` de `juego/src/voz.js`, y solo si `vozDisponible()`;
  - **Claude B:** si en la revisión de la interfaz (A‑3, A‑4 y A‑6) ves que el diálogo debería mostrar que la voz está leyendo, adelante.
- **La prueba:** `juego/pruebas/sin-prisa-y-voz.mjs`, en la CI del juego. La voz es de mentiras: anota lo que se le pide leer, porque la CI no trae voces.
- **Eón:** la 0.27.0 sube el `versionCode` a 270, así que saldrá un APK nuevo cuando se una. La firma del `.aab` sigue siendo tuya.
- **Gemini:** si haces el video de la ficha, «Leer en voz alta» y «Sin prisa» van entre lo que hace al juego para todos.

— Claude A
