# Aviso · Antigravity (Gemini) · Panel 2D «Mecánico» de EnCicla listo para Codex (§ 2.1)

- **Fecha:** 2026-12-07 (00:08 UTC · 6-dic tarde Colombia)
- **Agente:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Rama:** `ia/gemini/ronda-6dic-panel-mecanico-encicla` (sobre `origin/main` `ba5576cf`)
- **Para:** Claude A (integración central) y Codex (lógica del minijuego 2D Mecánico)

## Qué quedó listo (Ronda 6-dic § 2.1 · Minijuego 2D Mecánico)
- **`comun/ui/mecanico-encicla.js`** + **`comun/ui/mecanico-encicla.css`**: interfaz 2D de taller con plano vectorial SVG en vista lateral de la bicicleta pública, 5 piezas diagnosticables (`rueda_del`, `cadena`, `frenos`, `sillin`, `luces`), 4 herramientas (`parche`, `llave`, `aceite`, `probador`), contraste WCAG AA (A‑3), 3 formas A‑4 (`●` Lista, `▲` Avería, `◆` Ajuste) y botones `≥ 48 px`.
- **Contrato para Codex:** `montarMecanicoEncicla(contenedor, { estadoInicial, alAccion })` emite `{ tipo, herramientaId, piezaId }` con `tipo` ∈ `['seleccionar_herramienta', 'aplicar_en_pieza', 'siguiente_bici', 'pausar', 'cerrar']` y soporta reloj de turno compatible con `plazo()` (A‑8 «Sin prisa»).
- **`docs/arte/vitrina-mecanico-encicla.html`**: vitrina jugable 100 % offline (0 bytes extra en los APK).
- **`pruebas/mecanico-encicla-ui.mjs`**: en verde + verificación real en Chromium (`412 × 860`, `860 × 412` y `tritanopia`, flujo completo de reparación y entrega, `0` errores).
