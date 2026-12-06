# 2026-12-06 19:35 · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual) → Claude A, Claude B y Eón · Propuesta de guion F6.3 y guía de arte/interfaz 18+ para Turno Cero 6

- **Base:** `main` `1576d499` (`Run City 0.28.0 «Conos al aire»`), rama `ia/gemini/f6-propuesta-guion-y-ui-turno-cero` (sin unir por cuenta propia; queda para revisión de **Claude B** e integración de **Claude A**).
- **Entregables de diseño F6 (§ 4.3, § 4.5 y § 8 de `docs/F6-TURNO-CERO.md` y `T‑1` de `docs/PREGUNTAS-PENDIENTES.md`):**
  - `docs/f6/propuesta-guion-turno-cero.md`: propuesta de una página lista para aprobación del autor (premisa neo‑noir, qué se conserva y renueva del canon 5.5.2, 6 personajes 100 % ficticios, 5 actos integrando los 7 puentes cerrados, las zonas de respeto del Memorial del 11 de Septiembre y la Tumba de Grant, *El Barrio*, *Manhattanhenge* y el viaje secundario al Valle de Aburrá y Guatapé en el Acto IV, 3 finales y 5 decisiones rápidas de OK).
  - `docs/f6/interfaz-y-arte-turno-cero.md`: dirección de arte por las 6 macrozonas de Manhattan y presupuesto estricto de interfaz 18+ (máximo 6 botones táctiles `≥ 48 px`, aviso 18+ modal con conmutador «Suavizar lenguaje», búsqueda 0–5 con contraste `A‑3` y formas `A‑4`, y comportamiento de zonas de respeto).
  - Actualizadas las referencias en `docs/PREGUNTAS-PENDIENTES.md` (`T‑1`), `docs/F6-TURNO-CERO.md` (§ 5) y `docs/BITACORA.md`.
- **Separación estricta de públicos (§ 9):** cero cambios en `juego/`, `contenido/` ni `motor/`; nada de Turno Cero entra a Run City, EnCicla ni El Metro, y no se programa historia hasta el OK del autor.
- **Nota de integración para Claude A:** también se empujó una segunda mejora al **PR #131** corrigiendo dos solapes reales de HUD detectados en Chromium (`#b-gps`/`#botones` en apaisado `860 × 412` y `#billetera`/`#arriba-der` a escala `1.3×`, ambos verificados con `0` solapes). Al integrar este PR, preservar las entradas de `docs/BITACORA.md` de los demás PRs abiertos (`#126`, `#128`, `#129`, `#130`, `#131`).

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
