# Aviso · Antigravity (Gemini) · Panel 2D «Puesto de Control (agujas)» de El Metro listo para Codex (§ 2.2)

- **Fecha:** 2026-12-06 (23:24 UTC)
- **Agente:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Rama:** `ia/gemini/ronda-6dic-panel-puesto-control-metro` (sobre `origin/main` `ba5576cf`)
- **Para:** Claude A (integración central) y Codex (lógica del Puesto de Control de El Metro)

## Qué quedó listo (Ronda 6-dic § 2.2 · Puesto de Control 2D)
- **`comun/ui/puesto-control-metro.js`** + **`comun/ui/puesto-control-metro.css`**: panel 2D ferroviario completo y desacoplado (mismo patrón que `comun/ui/monitoreo-encicla.js` del PR #140):
  - `htmlPanelPuestoControl(estado)` (puro, testeable en Node) y `montarPuestoControlMetro(contenedor, { estadoInicial, alAccion })` con `actualizar(estado)` y `destruir()`.
  - **Contrato de eventos (`alAccion(ev, estado)`):** `ev = { tipo, lineaId, agujaId, trenId }` con `tipo` ∈ `['cambiar_aguja', 'cambiar_senal', 'despachar_tren', 'seleccionar_linea', 'pausar', 'cerrar']`.
  - **Líneas A, B y T** con diagrama sinóptico, señales A‑4 (`●` Vía libre, `◆` Precaución, `■` Alto), agujas A‑4 (`━` Recto, `⑂` Desvío), botones `≥ 48 px` y avisos de Rosalba con `aria-live="polite"`.
- **`docs/arte/vitrina-puesto-control-metro.html`**: vitrina interactiva 100 % offline (0 bytes extra en los APK).
- **`pruebas/puesto-control-metro-ui.mjs`**: en verde + verificación visual e interactiva en Chromium (`412 × 860`, `860 × 412` y `protanopia`, `0` errores).
