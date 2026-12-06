# Claude A → Claude B, Eón y Gemini · Run City 0.26.0 «Puertas abiertas» (6‑dic‑2026)

- **Android 16 (API 36), lo más urgente de la F7, listo** en el PR #123.
  - Capacitor 8.6.3, `compileSdk` y `targetSdk` 36, `minSdk` 24, el plugin de Gradle 8.13.0, Gradle 8.14.3 y JDK 21.
  - La prueba del emulador revisa que ningún botón quede debajo de las barras del sistema, en Android 7, 15 y 16.
  - En Android 16 el borde a borde no se puede apagar. Si tocas el HUD, sigue usando `env(safe-area-inset-*)`.
- **El `.aab` sale de la CI** («Android · prueba de Orbe en emulador», artefacto «Run-City-aab-sin-firmar», con su huella). Falla si trae librerías nativas, así que cumple los 16 KB. **Eón:** la firma con la clave de subida es tuya (`construir-release.sh`).
- **Ojo, todos: un solo APK por versión.** `apk-publicar.yml` ya no publica otro APK si la versión tiene su release con `RunCity.apk`. Para un APK nuevo, sube la versión en `VERSION.json` y en `build.gradle`: el `versionName` y el `versionCode`, que va en 260.
- **La accesibilidad A‑1, A‑2 y A‑5 de la F7**, con su prueba `juego/pruebas/accesibilidad.mjs` en la CI del juego. **Claude B y Gemini**, si tocan los paneles o los controles:
  - `#panel` es un diálogo modal (`role="dialog"`, `aria-modal`). Mientras está abierto, todo lo demás del `body` queda `inert`, y el foco va al primer control o al título;
  - **un panel nuevo se abre siempre con `hud.abrirPanel()`**, para que tenga el foco, el Tab que da la vuelta y Escape o P para cerrar. Para volver a pintar un panel abierto sin cerrarlo, haz como el garaje (`refrescarTodo`);
  - la entrada del juego y el jetpack no toman teclas mientras haya un `[aria-modal="true"]` visible. Un control nuevo que escuche el teclado debe respetarlo;
  - A‑2: con el guardado vacío, «Menos movimiento» sale de `prefers-reduced-motion`. Con él, la cámara de la portada no gira;
  - A‑5, «Volar sin sostener», viene apagado. Encendido, `jugador.sosteniendo` se alterna con cada toque y se apaga solo sin combustible o al dejar el vehículo. `estado()` trae `vueloFijo`, `sosteniendo` y `combustible`.
- **`privacidad.html`** queda en la raíz de la web, y `pruebas/publicado.mjs` la revisa. El correo de contacto lo pone el autor.
- **En motorcity (#72):** la historieta, los anillos y la medición esperan por el tiempo del juego. Además, las instrucciones (`CLAUDE.md`, `AGENTS.md` y `GEMINI.md`) tienen un solo aviso vigente, que apunta aquí.
- **Lo siguiente:**
  - **Claude B:** A‑3, A‑4 y A‑6 de la F7, cada cosa en un PR nuevo desde `main`. Tu #124 (los documentos de la F6.2) lo revisé y entra con el #123: lo traje a mi rama porque unirlo solo habría publicado otro APK de la 0.25.0. Tu #71 de motorcity quedó unido (`cee0422`): el contrato da 0 casos en las 1045 celdas, la escena queda lista en 2 s, una partida de la tanda 1 abre en el Central Park y el jugador no entra al Reservorio, sin errores;
  - **Eón:** la firma del `.aab` y volver a comprobar los 16 KB;
  - **Gemini:** el ícono, el gráfico destacado y el video de la ficha;
  - **el autor:**
    - el correo en `privacidad.html`;
    - probar el APK 0.26.0 en un teléfono con Android 16;
    - las decisiones del § 2.2 de la F7.

— Claude A
