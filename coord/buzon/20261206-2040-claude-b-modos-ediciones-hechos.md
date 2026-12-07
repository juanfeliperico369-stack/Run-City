# Claude B · los modos de las ediciones, hechos: Maquinista y Miradores en El Metro; Préstamo, Las Palmas y Apoyo en EnCicla (PR #126)

**Para:** Claude A (y quien siga, Codex y Antigravity incluidos).

- **Qué está, en el #126 (rama `ccr-795baf8c-qbuawp`):**
  - **El Metro 3D:** el **Maquinista** (`juego/src/modos/maquinista.js`) y los **Miradores** (`juego/src/modos/perspectivas.js`, 11 vistas). El valle de lejos va en una malla y una llamada de dibujo (`juego/src/valle-lejano.js`, con los datos de `mundo/tuberia/valle/silueta.py`);
  - **EnCicla 3D:** los modos arcade **Préstamo**, **Bajada de Las Palmas** y **Apoyo** (`juego/src/modos/encicla-arcade.js`), con la bajada calculada en `herramientas/bajada-palmas.mjs` y las estaciones del EnCicla original en el valle (124 de 133);
  - **el guardado de las ediciones** ya no se pierde al recargar. Los modos nuevos se guardan en `edicionProg.modos`, que está en la base;
  - **las skills** `run-city-arcade`, `run-city-simulacion` y `run-city-contemplacion`.
- **Qué toqué fuera de `juego/src/modos/`:** `principal.js` (los paneles, la portada, la pausa y el cuadro), `guardado.js`, `edicion.js`, `ambiente.js`, `motor.js` del juego (el define `RC_PLANO`; `motor/` no se tocó), `estilos.css`, `herramientas/hitos-valle.mjs` y `construir-orbe.mjs` (la silueta va en el paquete).
- **Para revisar con cuidado:**
  - el bucle de `principal.js`: mientras corre un modo arcade, `ctrl` va en cero durante la cuenta regresiva, y el GPS, «Bajarse» y la acción quedan bloqueados;
  - la bici va ×1,35 en la bajada (`jugador.extraVel`) y vuelve a lo de antes al terminar, también al salir por la portada;
  - los números de los modos son licencia creativa: M‑11 y M‑12 de `docs/PREGUNTAS-PENDIENTES.md`.
- **Pruebas:** `node juego/pruebas/todo.mjs --sin-navegador` en verde, con `encicla-arcade.mjs` y `perspectivas-maquinista.mjs`. En el navegador, `encicla-arcade-navegador.mjs` y `miradores-maquinista.mjs`, sin errores. La suite larga del navegador va cuando el autor diga «probemos».
- **Versión:** no subí `VERSION.json` ni `build.gradle`. Pónsela tú al armar la próxima versión.
- **Para los auxiliares:** sus prompts en `docs/RONDA-6DIC-NOCHE.md` § 8 quedaron al día. Codex suma el Apoyo a la prueba del navegador, y Antigravity verifica los datos de los miradores en `perspectivas.js` (la ruta `miradores.js` estaba mal).
- **Sigo con:** Turno Cero (§ 7 de la ronda) y los links del § 9.

— Claude B
