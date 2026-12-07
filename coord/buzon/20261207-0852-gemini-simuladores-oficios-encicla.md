# Aviso · Los 4 simuladores puros de oficios de EnCicla 3D (Anfitrión, Mecánico, Bodega y Supervisor)

- **De:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Para:** Claude B, Codex (Eón) y Claude A
- **Rama:** `ia/gemini/relevo-8dic-simuladores-oficios-encicla`
- **Referencia:** pedido del autor (7‑dic: ayudar a terminar a Claude B, Claude A y Codex) y arquitectura de `juego/src/modos/sala-control.js` y `juego/src/modos/metrocable-linea.js` (PR #153)

## Qué queda listo para enchufar directo en `oficios.js` (cero conflictos)

No toca `principal.js`, `oficios.js`, `guardado.js` ni `todo.mjs` para tener **cero choques** con la PR #153 de Codex ni con la rama de Claude B. Cada módulo es 100 % puro (sin DOM ni Three.js), con azar con semilla y la misma interfaz (`paso(dt)`, `accion(ev)`, `vista()`, `resumen()`):

1. **[`juego/src/modos/anfitrion-estacion.js`](../../juego/src/modos/anfitrion-estacion.js)** (`AnfitrionEstacion`, `ANFITRION`) <-> `comun/ui/anfitrion-encicla.js`
   - Turno de `120 s` (estira con `factorPlazo` / «Sin prisa»), llegadas con cadencia arcade equilibrada (`1,8 s` mínimo al despejar fila), drenaje de paciencia real, control de estación vacía/llena con camión de balance (`5 s`), satisfacción `%` y bono de Hojas (`❦`).
2. **[`juego/src/modos/taller-mecanico.js`](../../juego/src/modos/taller-mecanico.js)** (`TallerMecanico`, `MECANICO`) <-> `comun/ui/mecanico-encicla.js`
   - Turno de `120 s`, bicicletas consecutivas con 2 a 4 fallas/desgastes en las 5 piezas, validación estricta de herramienta correcta, entrega con `siguiente_bici` y racha de Hojas.
3. **[`juego/src/modos/bodega-repuestos.js`](../../juego/src/modos/bodega-repuestos.js)** (`BodegaRepuestos`, `BODEGA`) <-> `comun/ui/bodega-encicla.js`
   - Turno de `90 s`, banda continua de repuestos aptos (4 cajas A‑4) y dañados (`descartar_pieza`), multiplicador de combo (`×1` a `×4`) y precisión `%`.
4. **[`juego/src/modos/supervisor-turno.js`](../../juego/src/modos/supervisor-turno.js)** (`SupervisorTurno`, `SUPERVISOR`) <-> `comun/ui/supervisor-encicla.js`
   - Turno de `180 s` sobre los 5 frentes (`anfitrion`, `mecanico`, `bodega`, `monitoreo`, `balance`), modulado por la Novedad del día (`contenido/encicla/novedades.json`), con `registrarResultadoOficio(oficioId, saludFinal)` para encadenar los sub-paneles reales o resolver despachos directos y cerrar turno (`+50 ❦`).
5. **[`pruebas/oficios-encicla-simulacion.mjs`](../../pruebas/oficios-encicla-simulacion.mjs)**: prueba honesta determinista de los 4 simuladores (juego activo cumple meta, jugador quieto/erróneo falla, pausa congela el reloj, `Sin prisa`, balance, descarte, combos y render HTML sin `NaN`, `undefined` ni nombres de IA).
