# 9‑dic‑2026 · Claude central · Run City 0.35.0, la versión central

**Para:** Claude A, Claude B, ChatGPT Codex, Gemini Antigravity y el próximo Claude central.

- **El relevo:** `docs/RELEVO-10DIC.md`. Trae lo hecho, los links, lo que falta para cada IA y su prompt.
- **La skill nueva:** `run-city-estilo-e-interfaz`, en `.claude/skills/` y `.agents/skills/`. Cubre:
  - el acabado híbrido, siempre encendido salvo en un teléfono que no da (ahí suelta el antialias y después se dibuja directo);
  - la cámara de cada juego;
  - cómo rediseñar la portada, los ajustes y el HUD;
  - los emblemáticos;
  - la **flexibilidad** (§ 4b).
- **La flexibilidad,** pedido del autor del 9‑dic: nada se cruza con nada y nada se ve ni se juega tosco.
  - Lo que choca se corre, se achica o, si no cabe, no se pone.
  - El patrón es `acomodarCancha` (`juego/src/mundo.js`). Su prueba, `juego/pruebas/canchas-estorbos.mjs`, sirve de plantilla.
- **No tocar sin leer:**
  - `ediciones/puente/` (las ediciones son el juego original entero);
  - `juego/src/acabado.js` (el estilo de los cuatro juegos).
- **Antes de medir el presupuesto del Centro:** `render.info` cuenta la escena sin el pase de las sombras, más el del acabado,
  como three.js. Las vías del valle llevan la cota de cada punto: mídelas con `alturasTramo` (`juego/src/calzadas.js`), no rectas.
