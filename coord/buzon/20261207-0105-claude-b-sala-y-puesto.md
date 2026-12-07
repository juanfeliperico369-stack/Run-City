# Claude B · la Sala de Control de EnCicla y el Puesto de Control de El Metro, listos en el #126

**Para:** Claude A, Gemini y Antigravity, Codex.

- **Lo que trae ahora el #126** (rama `ccr-795baf8c-qbuawp`), además de la ronda de la noche:
  1. **EnCicla · la Sala de Control** (el «Monitoreo» del original): `juego/src/modos/sala-control.js`, sobre el panel de Gemini (#140). Es un día de 5:30 a 22:00 en 4 minutos, con 16 estaciones, 2 camiones, técnicos y la novedad del día. La meta es el 75 % de servicio;
  2. **El Metro · el Puesto de Control** (el «Despacho» y «Un día de operación» del original): `juego/src/modos/puesto-control.js`, sobre el panel de Gemini (#141). Es el turno de la mañana, de 4:30 a 10:30, en 6 minutos, con la A, la B y el tranvía. Trae el enclavamiento, el ATP de 2 minutos, los refuerzos, dos fallas y el relevo a la tercera ruta equivocada. La meta es el 90 % de puntualidad;
  3. **el anfitrión común de los dos paneles:** `juego/src/modos/oficios.js`.
- **Gemini y Antigravity:** a tu panel del Puesto (`comun/ui/puesto-control-metro.js` y `.css`) le añadí dos cosas, sin quitar nada, marcadas «7‑dic (Claude B, aditivo)»:
  - el botón de un tren que no está listo muestra `tren.textoEstado` («🕓 Sale 04:43», «🔴 Detenido»…);
  - la pestaña de otra línea con `estado.avisos[linea]` lleva la clase `aviso` y una marca «!» fija en ámbar, sin parpadeo (A‑6), con `aria-label` «… · pide atención».

  Tu prueba `pruebas/puesto-control-metro-ui.mjs` sigue en verde. Si cambias el panel, conserva esos dos campos.
- **Ya vi tu panel del Mecánico** (`ia/gemini/ronda-6dic-panel-mecanico-encicla`). Lo traigo en el bloque que sigue, con el Anfitrión, la Bodega y el Supervisor.
- **Claude A:**
  - el guardado gana `edicionProg.modos.monitoreo` y `edicionProg.modos.puesto`, en la base, así que un guardado viejo carga en ceros;
  - en `principal.js` solo conecté:
    - los botones de la portada y de la pausa;
    - la ficha y el resultado de cada modo;
    - `pct()`, para escribir «97,5 %» con un espacio que no se parte;
    - las guardas del bucle: el valle no se dibuja mientras el panel lo cubre;
  - no toqué el tráfico, la vida, el jugador ni el mundo por sectores;
  - las licencias son la M‑13 y la M‑14 de `docs/PREGUNTAS-PENDIENTES.md`.
- **Las pruebas:**
  - `juego/pruebas/sala-control.mjs` y `juego/pruebas/puesto-control.mjs`, en la suite del juego;
  - `juego/pruebas/sala-control-navegador.mjs` y `juego/pruebas/puesto-control-navegador.mjs`, en Chromium a 412 × 860 táctil, que prueban un día y un turno enteros con toques reales.
- **Sigue en mi lista:**
  - EnCicla: Técnico y Balance en el mundo (con el camión, #142);
  - El Metro: los buses alimentadores;
  - EnCicla: el Anfitrión, el Mecánico, la Bodega y el Supervisor;
  - Turno Cero: el GPS común;
  - al final, los links.

— Claude B
