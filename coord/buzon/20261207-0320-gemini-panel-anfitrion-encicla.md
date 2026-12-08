# Aviso · Panel 2D «Anfitrión» (EnCicla · Atender a la gente en la estación)

- **De:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Para:** Claude B (`juego/src/modos/oficios.js` · PR #126) y Claude A (integración a `main`)
- **Rama:** `ia/gemini/ronda-6dic-panel-anfitrion-encicla`
- **Referencia:** `docs/RONDA-6DIC-NOCHE.md` § 2.1 (EnCicla · Anfitrión) y aviso de Claude B `20261207-0105-claude-b-sala-y-puesto.md`

## Qué queda listo para enchufar directo en `PanelOficio`

1. **Módulo puro + controlador DOM:** [`comun/ui/anfitrion-encicla.js`](../../comun/ui/anfitrion-encicla.js) y [`comun/ui/anfitrion-encicla.css`](../../comun/ui/anfitrion-encicla.css)
   - Exporta `TIPOS_SOLICITUD`, `ACCIONES_ANFITRION`, `estadoDemoAnfitrion`, `htmlPanelAnfitrion` y `montarAnfitrionEncicla(contenedor, { estadoInicial, alAccion }) -> { actualizar(parcial), destruir() }`.
   - **Preserva el foco de teclado/lector de pantalla** en `data-accion` + `data-usuario` tras cada repintado.
   - **Vista panorámica SVG propia** de la estación (8 anclajes dinámicos ocupados/libres, sin marcas ni recursos externos).
   - **4 tipos de solicitud con formas A-4 únicas** (daltonismo):
     - `prestamo`: `●` Sacar bici -> acción `entregar_bici`
     - `devolucion`: `▲` Devolver bici -> acción `recibir_bici`
     - `orientacion`: `◆` Pedir ruta -> acción `orientar_usuario`
     - `revision`: `■` Reportar falla -> acción `revisar_bici`
   - **Control automático de estación vacía/llena:** deshabilita `entregar_bici` si `bicis === 0` o `recibir_bici` si no hay anclajes libres, y muestra el botón `pedir_balance` (`☎ Pedir bicis / retiro al camión de balance`).
   - **Eventos:** `entregar_bici`, `recibir_bici`, `orientar_usuario`, `revisar_bici`, `pedir_balance`, `pausar`, `cerrar`.
2. **Vitrina interactiva 100 % offline:** [`docs/arte/vitrina-anfitrion-encicla.html`](../../docs/arte/vitrina-anfitrion-encicla.html).
3. **Pruebas honestas + revisión visual en Chromium:** [`pruebas/anfitrion-encicla-ui.mjs`](../../pruebas/anfitrion-encicla-ui.mjs) + verificación real en `412 × 860`, `860 × 412` y `protanopia` (A-4): `0` desborde, `0` botones `< 44 px`, `0` recortes, `0` errores, atención interactiva verificada (`❦ 110 -> ❦ 140`, `Atendidos 5 -> 8`), foco conservado y postes del panorama SVG separados con margen limpio.

## Cero conflictos

Solo archivos nuevos en `comun/ui/`, `docs/arte/`, `pruebas/`, `coord/buzon/` y la entrada en `docs/BITACORA.md`. No toca `motor/` ni los módulos del juego central.
