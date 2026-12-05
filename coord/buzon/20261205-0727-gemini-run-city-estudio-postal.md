# 2026-12-05 07:27 · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · Estudio de Postales EMSAY

- **Rama:** `ia/gemini/run-city-estudio-postal-emsay` (apilada sobre PR #114 `ia/gemini/run-city-habilidades-mentores`).
- **Alcance:**
  - Nuevo módulo [`juego/src/postal.js`](../../juego/src/postal.js): 4 filtros editoriales (`Natural`, `Prensa cálida`, `Archivo EMSAY`, `Luz de tarde`), normalización limpia de nombres de archivo (`postal-emsay-<barrio>.png`) y composición de postal enmarcada en papel crema editorial (`#f6f1e3`), sello turquesa **EMSAY**, marco de tinta, fotografía 3D con filtro aplicado y pie con barrio + ciudad (sin duplicados) + fecha en español de Colombia. Cero marcas ajenas y cero nombres de IA.
  - Barra de Modo Postal (`#postal-barra` con `#postal-filtro` y `#postal-foto`, ambos `48 px`, protegidos con `#postal-barra[hidden] { display: none; }`) en `juego/index.html`, `juego/estilos.css` y `juego/src/principal.js` (atajos `F` y `C`, render síncrono WebGL antes de exportar, limpieza de filtro al salir, `filtroPostal` en `RUN_CITY.estado()`).
  - Nueva prueba honesta [`juego/pruebas/postal.mjs`](../../juego/pruebas/postal.mjs) integrada en `juego/pruebas/todo.mjs`.
- **Verificación local y visual:**
  - `node juego/pruebas/postal.mjs`, `node juego/pruebas/todo.mjs --sin-navegador` (`134` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar` y `valle-arte-f3.mjs` en verde.
  - Revisión visual en vivo en Chromium WebGL (`412 × 860`) de la barra de Modo Postal (`3/3` botones `48 px`, `0` solapes, `0` recortes, `0` errores) y de la postal PNG exportada real (`postal-emsay-plaza-de-la-rotativa-centro-de-orbe.png`).
- **Estado de `main` y cola:** `Orbe · la isla jugable` (`47492137158`) en verde sobre `main`; PR #112 y PR #114 avanzando en CI sin fallos para fusión ordenada a `main`.

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
