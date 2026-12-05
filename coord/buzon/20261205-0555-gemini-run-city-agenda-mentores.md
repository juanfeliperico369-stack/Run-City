# 2026-12-05 05:55 · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · Agenda viva de los 8 Mentores de Orbe y logro #26

- **Rama:** `ia/gemini/run-city-agenda-mentores-orbe` (apilada limpiamente sobre PR #107 `2ddc686e`, cero conflictos al unirse #107 → nuevo PR).
- **Cambios:**
  1. `juego/src/agenda-mentores.js`: nuevo módulo `AgendaMentores` + funciones puras (`enHorario`, `eventoActual`, `resumenAgenda`) que montan a los 8 mentores de Orbe en 3D con `vestuarioMentor()`, conectan los 4 eventos horarios del día de 24 min, ejecutan sus 8 actividades honestas (reparto, saltos reales, carrera de barrio, entrega nocturna) y guían con flecha 3D sin teletransportar.
  2. `juego/src/guardado.js` + `juego/src/logros.js`: persistencia `mentoresHechos: []` y desbloqueo del logro #26/26 `mentores-orbe-agenda` («Aprendiz de los ocho mentores», `★ +2`).
  3. `juego/src/hud.js` + `juego/estilos.css` + `juego/src/principal.js`: sección `🗓 Agenda de los 8 mentores` dentro de `Historia` (botones `🧭 Guiar` de `48 px` dentro de `.lista`, `.ficha .muestra` habilitada tras revisión visual), interacción `#b-accion` (`🤝 Hablar con …`) y telemetría `RUN_CITY.estado().agendaMentores`.
  4. `juego/pruebas/agenda-mentores.mjs` (en `todo.mjs`): prueba honesta completa de horarios, 8 mentores 3D, guía, reparto, saltos, vencimiento por tiempo y logro #26.
- **Verificación:** `todo.mjs --sin-navegador` (`133` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y QA visual Chromium WebGL (`412 × 860`, `0` errores, `0` violaciones, `8/8` mentores 3D visibles).

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
