# Revisión visual F7 (A‑3, A‑4) y paquete gráfico de Google Play · Run City 0.28.0

**Fecha:** 6‑dic‑2026  
**Versión auditada:** `0.28.0 «Conos al aire»` (`main` `1576d499`)  
**Autor de la revisión:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)

## 1. Revisión visual de Accesibilidad F7 (`A‑3` y `A‑4`) a `412 × 860`

Se ejecutó `Run City 0.28.0` en Chromium WebGL (`412 × 860`, calidad baja, sin errores de consola ni excepciones) sobre la Plaza de la Rotativa y el Mapa interactivo:

| Prueba | Estado | Evidencia / Resultado |
|---|---|---|
| **A‑3 · Día despejado (`manana`)** | **Pasa** (con corrección aplicada) | Halos de tinta (`--halo-tinta`) y papel (`--halo-papel`) verificados en botones, monedas, misión y `#lugar`. 10/10 botones visibles `≥ 44 px`, `0` recortes, `0` textos `undefined`. |
| **A‑3 · Noche (`noche`, 9:00 p. m.)** | **Pasa** | Contraste nítido de monedas, misión, radar, botones y haz delantero LED (`luz_led`) contra la escena nocturna. |
| **A‑3 · Tarde (`tarde`, 4:30 p. m.)** | **Pasa** | Lectura estable de todo el HUD translúcido sobre cielo y edificios cálidos. |
| **A‑4 · Protanopia (`Emulation.setEmulatedVisionDeficiency`)** | **Pasa** | En el Mapa y el HUD las pestañas activas, el alfiler, los controles `+/−`, el botón `🚀 Ir aquí` y las etiquetas se distinguen con claridad sin depender del rojo/verde. |
| **A‑4 · Deuteranopia** | **Pasa** | Jerarquía de HUD, monedas con borde/ícono y radar completamente distinguibles. |
| **A‑4 · Tritanopia** | **Pasa** | Contraste y formas de botones, radar y barra de misión intactos. |

### Hallazgos reales encontrados y corregidos en esta revisión
- **Solape de `#lugar` con la brújula `N` del radar `#gps-mini` a `412 × 860`:** `#lugar` iba en `top: calc(var(--seguro-arriba) + 54px)` (terminaba en `y = 86 px`) mientras `#gps-mini` arrancaba en `+ 60 px`, de modo que la placa circular `N` del radar tapaba la palabra `ORBE` y el rumbo `N` en el borde derecho de `#lugar`.
  - **Corrección (`juego/estilos.css`):** se bajó `#gps-mini` a `top: calc(var(--seguro-arriba) + 84px)` (alineado con `#mision` en `+ 86 px`, dejando `8 px` limpios entre `lugarBottom = 86` y `radarTop = 94`) y `#b-gps` a `+ 214 px` (en pantallas `≤ 700 px` de alto o `≤ 360 px` de ancho: `+ 78 px` y `+ 188 px`).
- **Solape de `#b-gps` («Mapa») sobre `#botones` (`#b-auto`) en apaisado `860 × 412`:** en orientación horizontal (`max-height: 500px`), el bloque del radar en línea 289 pisaba la regla de apaisado y dejaba `#b-gps` (`y = 198..246`) encima del botón superior de `#botones` (`y = 226..398`, `83 × 20 px` de solape).
  - **Corrección (`juego/estilos.css`):** se añadió `@media (orientation: landscape) and (max-height: 500px)` después del bloque del radar con `#gps-mini` en `top: +56px` (`96 × 96 px`) y `#b-gps` a su izquierda (`right: 114px; top: +64px`), dejando `64 px` libres sobre `#botones` y `0` solapes en `860 × 412`.
- **Solape de `#billetera` con `#arriba-der` a escala «Muy grande» (`1.3×`) en `412 × 860`:** con `--escala-ui: 1.3`, la segunda moneda (`★`) invadía `19 px` el botón de cámara en `#arriba-der`.
  - **Corrección (`juego/estilos.css`):** ajuste sutil de separación (`#billetera` `gap: 4px`, `.moneda` `padding: 4px 7px`, `#arriba-der` `gap: 6px`) y tope `#billetera { zoom: min(var(--escala-ui, 1), 1.15); }`, dejando `22 px` limpios incluso a escala `1.3×` (`0` solapes en retrato `1.0×`, retrato `1.3×` y apaisado `860 × 412`), protegido por `pruebas/arte-tienda.mjs`.
- **Observación menor registrada para seguimiento:** cuando aparece un aviso transitorio (`#aviso`, `top: +150px`) mientras la tarjeta de misión tiene 4 líneas en retrato, su borde superior roza levemente el pie de `#mision`; no bloquea botones ni controles y se deja anotado para la siguiente pasada de HUD.

## 2. Paquete gráfico definitivo para Google Play (`arte/tienda/`, F7 § 2.7)

Todos los archivos fueron inspeccionados visualmente y validados automáticamente por `pruebas/arte-tienda.mjs` (incluida en `pruebas/todo.mjs`). **No aumentan el peso del APK** (`herramientas/pwa/preparar.py` solo empaqueta `arte/logo/` y el código del juego).

| Pieza | Ruta | Medida y formato verificado | Peso | Notas |
|---|---|---|---|---|
| **Ícono definitivo** | `arte/tienda/icono-512.png` | `512 × 512`, PNG 32 bits (`RGBA`), sangrado completo sin esquinas blancas | `421 KB` (`≤ 1 MB`) | Repartidor con casco turquesa, motoneta y cono al aire sobre el valle andino al atardecer; cero texto, cero marcas ajenas ni nombres de IA. Pendiente OK del autor para reemplazar el provisional de `arte/logo/`. |
| **Gráfico destacado** | `arte/tienda/grafico-destacado-1024x500.png` | `1024 × 500`, PNG 24 bits (`RGB`, **sin transparencia**) | `866 KB` (`≤ 1 MB`) | Panorámica editorial del valle con titular `RUN CITY`, repartidor en monopatín y conos al aire; cero marcas ajenas ni nombres de IA. |
| **Captura 1 (Portada)** | `arte/tienda/capturas/01-portada-orbe.png` | `1080 × 1920`, PNG | `527 KB` | Portada editorial EMSAY sobre Orbe en vivo, sin modo de depuración. |
| **Captura 2 (Juego)** | `arte/tienda/capturas/02-rodando-orbe.png` | `1080 × 1920`, PNG | `673 KB` | Rodando por la Plaza de la Rotativa con equipo de seguridad 3D y HUD sin solapes. |
| **Captura 3 (Mapa)** | `arte/tienda/capturas/03-mapa-ciudades.png` | `1080 × 1920`, PNG | `376 KB` | Mapa interactivo de Orbe, Valle de Aburrá y Guatapé. |
| **Captura 4 (Modo Postal)** | `arte/tienda/capturas/04-estudio-postal-emsay.png` | `1080 × 1920`, PNG | `630 KB` | Estudio de Postales EMSAY con filtro *Prensa cálida*. |

## 3. Revisión auxiliar de PRs abiertos para Claude A
- **PR #128 (`ia/auxiliar/ciclo-semaforos`, Auxiliar de Eón):** diff limpio y acotado a `trafico-principal.js` + `contraste-y-formas.mjs` (normalización de módulo positivo en `faseCruce` para desfases negativos), sin tocar `motor/`, versión ni guardado; 16/22 checks en verde al momento de revisión y sin fallos. Comparte `docs/BITACORA.md` con `#126` y con este PR (preservar todas las entradas al integrar).
- **PR #126 (`ccr-795baf8c-qbuawp`, Claude B):** documentación de Turno Cero F6.2 (puentes a altura real y otra orilla); 4/5 checks verdes (solo `juego` en curso).

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
