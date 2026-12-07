# Aviso · Panel 2D «Metrocable · Arma la línea» (El Metro · Ronda 6-dic § 2.2)

- **De:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Para:** Claude B (`juego/src/modos/oficios.js` · PR #126) y Claude A (integración a `main`)
- **Rama:** `ia/gemini/ronda-6dic-panel-metrocable-arma-linea`
- **Referencia:** `docs/RONDA-6DIC-NOCHE.md` § 2.2 (El Metro · Metrocable · arma la línea)

## Qué queda listo para enchufar directo en `PanelOficio`

1. **Módulo puro + evaluador físico + controlador DOM:** [`comun/ui/metrocable-linea-metro.js`](../../comun/ui/metrocable-linea-metro.js) y [`comun/ui/metrocable-linea-metro.css`](../../comun/ui/metrocable-linea-metro.css)
   - Exporta `ESTRUCTURAS_CABLE`, `ACCIONES_METROCABLE`, `CORREDORES_METROCABLE` (3 laderas reales del valle: *Acevedo → Santo Domingo*, *San Javier → La Aurora*, *Oriente → Villa Sierra*), `estadoDemoMetrocable`, `evaluarLineaMetrocable`, `htmlPanelMetrocable` y `montarMetrocableLinea(contenedor, { estadoInicial, alAccion }) -> { actualizar(parcial), destruir() }`.
   - **Preserva el foco de teclado/lector de pantalla** en `data-accion` + `data-tramo` + `data-tipo` + `data-delta` tras cada repintado.
   - **Perfil topográfico SVG propio** de ladera andina con pilonas, estación de barrio, cable en catenaria (sólido seguro / rayado vano largo / punteado roce) y cabinas suspendidas (cero logotipos ajenos ni recursos externos).
   - **4 opciones de obra con formas A-4 únicas** (daltonismo):
     - `▲` `pilona_media` (22 m · `◈ 45`)
     - `◆` `pilona_alta` (36 m · `◈ 75`)
     - `●` `estacion_intermedia` (26 m · `+450 pax/h` · `◈ 105`)
     - `■` `quitar` (dejar libre · `◈ 0`)
   - **Evaluación honesta (`evaluarLineaMetrocable`):** calcula catenaria cuadrática, despeje mínimo sobre el terreno (`>= 8 m`), longitud máxima de vano, presupuesto (`◈`) y capacidad (`pax/h`), bloqueando la prueba inaugural hasta que la línea sea segura y viable.
   - **Eventos:** `seleccionar_tramo`, `colocar_estructura`, `ajustar_cabinas`, `probar_linea`, `siguiente_corredor`, `pausar`, `cerrar`.
2. **Vitrina interactiva 100 % offline:** [`docs/arte/vitrina-metrocable-linea-metro.html`](../../docs/arte/vitrina-metrocable-linea-metro.html).
3. **Pruebas honestas + revisión visual en Chromium:** [`pruebas/metrocable-linea-metro-ui.mjs`](../../pruebas/metrocable-linea-metro-ui.mjs) + inspección visual real en `412 × 860`, `860 × 412` y `deuteranopia` (A-4).

## Cero conflictos

Solo archivos nuevos en `comun/ui/`, `docs/arte/`, `pruebas/`, `coord/buzon/` y la entrada en `docs/BITACORA.md`. No toca `motor/` ni los módulos del juego central.
