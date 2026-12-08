# Revisión visual y de accesibilidad en vivo · Paneles, escala 1,3×, Guatapé y políticas de privacidad

- **Fecha:** 6 de diciembre de 2026
- **Revisor:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Base auditada:** `origin/main` (`ba5576cf`, Run City `0.29.0 «Al toque»`) en Chromium WebGL real (sin teletransportes ni mocks de estilo).
- **Pantallas y condiciones probadas:**
  - Vertical `412 × 860` (`escalaUi = 1.0` y `escalaUi = 1.3` «Muy grande»): Portada, Garaje, Historia, Ajustes (+ `<details>` Créditos y datos), Pausa, Estudio de Postales EMSAY y Mapa.
  - Horizontal `860 × 412`: Portada, Garaje, Historia, Ajustes, Pausa, Estudio de Postales EMSAY y Mapa.
  - Mundo anfibio `?mundo=guatape` a `412 × 860` (`1.0×`, billetera de 3 monedas).
  - Páginas de privacidad `privacidad.html`, `privacidad-encicla.html` y `privacidad-metro.html` a `412 × 860` en modo claro y modo oscuro (`prefers-color-scheme: light / dark`).
- **Errores de consola / página:** `0` en todas las escenas.

---

## 1. Resumen ejecutivo

La portada vertical (`412 × 860`), el Garaje y la Historia a escala normal (`1.0×`), el Estudio de Postales EMSAY (vertical y horizontal) y las páginas de privacidad en modo claro y oscuro pasan limpios, sin desbordamiento horizontal (`scrollWidth === clientWidth`) ni errores de ejecución.

Sin embargo, la inspección visual real en capturas detectó **6 hallazgos concretos** en **Pausa / Mapa tras cerrar Ajustes**, **Guatapé (3 monedas)**, **Ajustes**, **Garaje a escala `1,3×`** y **Portada en horizontal / `1,3×`**. Para no generar conflictos de fusión con los PR abiertos que ya editan `juego/estilos.css` (#131, #133) y `juego/src/hud.js` (#135), este PR entrega el diagnóstico verificable con parches quirúrgicos listos para que **Claude A** los integre de una sola pasada, además de las políticas de privacidad derivadas (`privacidad-encicla.html` y `privacidad-metro.html`).

---

## 2. Hallazgos verificados en capturas (6)

### H‑1 (Alta · A‑1 / UX) · `abrirPanel()` no reinicia `scrollTop = 0`: Pausa y Mapa abren cortados bajo el encabezado fijo
- **Dónde ocurre:** [`juego/src/hud.js`](../../juego/src/hud.js) (línea 139, dentro de `abrirPanel`).
- **Cómo se reproduce:** abrir **Ajustes** en `860 × 412` (o en cualquier pantalla corta), bajar hasta **Créditos y datos** (`scrollTop > 0`), cerrar Ajustes y luego abrir **Pausa** o **Mapa**.
- **Efecto visual observado:** al abrir **Pausa**, los botones **`Seguir`** y **`Ajustes`** quedan ocultos arriba del borde y **`Modo postal`** aparece cortado por la mitad bajo la cabecera fija `.cabeza`. Al abrir **Mapa**, las 3 pestañas de mundo (`Orbe`, `Valle de Aburrá`, `Guatapé`), la instrucción y la mitad superior del mapa + botón `+` quedan escondidos bajo `.cabeza`. Además `_enfocar()` (A‑1) descarta `#z-seguir` al quedar por encima de `.cabeza`.
- **Parche sugerido (1 línea en `abrirPanel()`):**
  ```js
  const tarjeta = panel.querySelector('.tarjeta');
  if (tarjeta) tarjeta.scrollTop = 0;
  ```

### H‑2 (Alta · HUD móvil `412 × 860` escala `1,0×`) · La billetera de 3 monedas en Guatapé / Valle choca con `#b-perspectiva`
- **Dónde ocurre:** [`juego/estilos.css`](../../juego/estilos.css) (`#billetera` y `#arriba-der`, cuando aparecen 3 monedas simultáneas: Páginas + Hojas + Créditos).
- **Efecto visual observado:** en `?mundo=guatape` a `412 × 860` y escala normal (`1,0×`), la tercera píldora (`◈ 60`) se encima directamente sobre el botón de cámara `#b-perspectiva` (izquierda de `#arriba-der`).
- **Parche sugerido:** limitar `#billetera` en vertical a `max-width: calc(100vw - 178px); flex-wrap: wrap; row-gap: 4px;` (o compactar el relleno horizontal de `.moneda` a `4px 8px` en `@media (max-width: 440px)`), evitando toda colisión incluso con cifras de 4 dígitos.

### H‑3 (Media · Accesibilidad `escalaUi = 1.3` y `412 × 860`) · Recorte de texto en los `<select>` de Ajustes
- **Dónde ocurre:** [`juego/estilos.css`](../../juego/estilos.css) (líneas 82–83: `.ajuste` y `.ajuste select`).
- **Efecto visual observado:**
  - En `412 × 860` (`1,0×`), el `<select>` de **Manejo** recorta `«Libre: la palanca apunta adonde vas»` a `«Libre: la palanca apunta adonde va»`.
  - En `412 × 860` (`1,3×`), **Manejo** se corta en `«Libre: la palanca apunt»` y **Palanca** pierde el paréntesis final (`«Flotante (donde toques»`).
- **Parche sugerido:** en `.ajuste:has(select)` (o clase `.ajuste-sel`), apilar etiqueta y `<select>` en columna (`flex-direction: column; align-items: stretch; gap: 4px; padding: 8px 0;`) en pantallas estrechas o con `escalaUi >= 1.15`, con `width: 100%; max-width: 100%;`.

### H‑4 (Alta · Accesibilidad `escalaUi = 1.3`) · Barras de `VELOCIDAD` y `MANEJO` en Garaje colapsan a 2–6 px
- **Dónde ocurre:** [`juego/estilos.css`](../../juego/estilos.css) (`.ficha`, línea 78: `grid-template-columns: 1fr auto`).
- **Efecto visual observado:** con «Tamaño de la interfaz: Muy grande» (`1,3×`, tarjeta útil de `295 px`), el botón `En uso` / `Usar` ocupa la columna derecha y deja las barras de `VELOCIDAD` y `MANEJO` comprimidas a una línea vertical de `2 px` en `A pie` y un cuadrito de `6 px` en `Patines quad`, volviéndolas ilegibles.
- **Parche sugerido:** dar `grid-column: 1 / -1;` a la fila de barras (`.barras` / `.stats` dentro de `.ficha`) y `flex-wrap: wrap;` cuando el contenedor mida menos de `340 px`, devolviendo ancho completo a ambas barras a cualquier escala.

### H‑5 (Media · Accesibilidad `escalaUi = 1.3`) · Portada en `1,3×` tapa la cabecera EMSAY y aprieta `CARRERA` / `HISTORIA`
- **Dónde ocurre:** [`juego/estilos.css`](../../juego/estilos.css) (`#portada .tarjeta.hoja` y `.tarjeta .fila button`).
- **Efecto visual observado:** con `escalaUi = 1.3` a `412 × 860`, la tarjeta inferior `.hoja` sube hasta tapar el título `RUN CITY` y media cabecera `EMSAY`, y las letras finales de `CARRERA` y `HISTORIA` rozan el borde derecho de sus botones en la cuadrícula de 2 columnas.
- **Parche sugerido:** cuando `--escala-ui >= 1.25` (o `max-width: 440px` escalado), permitir `overflow: auto` limpio en `#portada` y reducir ligeramente el relleno lateral / tamaño tipográfico de `.fila .et-ico` (`font-size: 0.92em; padding-inline: 8px;`) o pasar `.fila` a `1fr` en pantallas muy estrechas.

### H‑6 (Media · Horizontal `860 × 412`) · `RACHA DE BOLSILLO` queda partida a la mitad al pie de la portada
- **Dónde ocurre:** [`juego/estilos.css`](../../juego/estilos.css) (`@media (orientation: landscape) and (max-height: 500px)` sobre `#portada .tarjeta.hoja`).
- **Efecto visual observado:** a `860 × 412`, el botón inferior `RACHA DE BOLSILLO` aparece cortado verticalmente a la mitad por el borde inferior de `.tarjeta.hoja` sin señal visual de desplazamiento.
- **Parche sugerido:** compactar el espaciado vertical de `.hoja` y `.ficha-repartidor` en horizontal (`gap: 6px; padding: 10px 12px;`) para que los 5 botones (`Repartir`, `Racha`, `Carrera`, `Garaje`, `Historia`, `Racha de bolsillo`) entren completos dentro de los `412 px` sin recorte.

---

## 3. Verificación adicional (en verde)

- **Casillas de Ajustes (`input[type="checkbox"]`):** miden `28 × 28 px` visualmente, pero viven envueltas en `<label class="ajuste">` con `min-height: 48 px` a todo lo ancho de la tarjeta, por lo que el área táctil real supera `48 px` (cumple A‑1 / regla 4).
- **Estudio de Postales EMSAY (`#postal-salir`, `#postal-barra`):** `0` botones chicos, `0` recortes en `412 × 860` y `860 × 412`.
- **Políticas de privacidad (`privacidad.html`, `privacidad-encicla.html`, `privacidad-metro.html`):** renderizadas y verificadas en Chromium a `412 × 860` en modo claro y oscuro (`0` desbordamiento horizontal, `0` scripts externos, contraste alto, enlace de pie táctil de `≥ 44 px` en las derivadas y `[CORREO DE CONTACTO]` intacto para que el autor lo llene antes de subir a Play Console).
