# Revisión visual de Run City 0.30.0 «Desde el cerro» (`412 × 860` y `860 × 412`)

**Fecha:** 7‑dic‑2026  
**Base revisada:** `origin/main` (`b3e484f7` · `Run City 0.30.0 «Desde el cerro»`)  
**Autor de la revisión:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)  
**Referencia:** `docs/RELEVO-8DIC.md` § 2 y § 4 («la revisión visual de lo nuevo a 412 × 860 y a 860 × 412: la Sala de Control, el Puesto de Control, los campus, el estadio de Niquía y los miradores del valle»).

---

## 1. Resumen ejecutivo

Se ejecutó una revisión visual real en Chromium (SwiftShader, táctil móvil, `deviceScaleFactor: 1`) sobre **12 vistas base + 4 verificaciones de después** cubriendo los 5 frentes solicitados. Se encontraron **7 hallazgos concretos** (4 de interfaz/CSS y 3 de integración 3D/accesibilidad):
- **4 hallazgos de interfaz/CSS quedaron corregidos y re-verificados en esta misma PR** (`V‑1` a `V‑4`, en `juego/estilos.css` y `comun/ui/*.css`), con capturas antes/después.
- **3 hallazgos de relieve/mundo 3D y escala de oficios quedan documentados con captura** para la siguiente pasada de integración de Claude A (`V‑5` a `V‑7`), sin tocar `juego/src/mundo.js` ni `motor/`.

---

## 2. Tabla de hallazgos (antes / después)

| # | Frente / Elemento | Resolución | Severidad | Qué se vio en Chromium (evidencia) | Estado / Recomendación |
|---|---|---|---|---|---|
| **V‑1** | **Miradores (`#contemplar` · `.ct-botones`)** | `860 × 412` | **Crítico (recorte total)** | En horizontal, `#contemplar` tenía `max-height: 52vh` (`214 px`) con `overflow: auto`, y los dos párrafos empujaban **los 4 botones (`◀`, `Siguiente ▶`, `🌅 Atardecer`, `✕ Salir`) a `bottom = 442 px` (`30 px` fuera de la pantalla)**; solo asomaban 3 px del borde superior (`img-2026-12-07-030/miradores-modo-860x412.png`). | **Corregido en esta PR (`juego/estilos.css`):** `#contemplar` pasa a `display: flex; flex-direction: column; overflow: hidden;` con `.ct-datos { overflow-y: auto; flex: 1 1 auto; min-height: 0; }` y `max-height: 58vh` en apaisado. Los 4 botones quedan siempre fijos y visibles (`miradores-modo-860x412-despues.png`). |
| **V‑2** | **Miradores (`#contemplar` · `🌅 Atardecer`)** | `412 × 860` | **Alto (texto recortado)** | El corte `@media (max-width: 400px)` de U‑2 no aplicaba en `412 px`, por lo que los 4 botones seguían en una sola fila y el texto **`🌅 Atardecer` sobresalía por su borde derecho hacia `✕ Salir`** (`miradores-modo-412x860.png`). | **Corregido en esta PR (`juego/estilos.css`):** corte ampliado a `@media (max-width: 440px)` con `repeat(2, minmax(0, 1fr))`. Cero desborde interno en `412 × 860` (`miradores-modo-412x860-despues.png`). |
| **V‑3** | **HUD vertical (`#aviso` vs `#gps-mini`)** | `412 × 860` | **Medio (solape)** | El aviso temporal `#aviso` (`top: +150px`, «El Valle de Aburrá…» / «Gira el celular…») cruzaba por encima del borde izquierdo del radar circular `#gps-mini` (`y = 86..210`) y tocaba `#b-gps` Mapa (`campus-laureles-412x860.png`, `estadio-niquia-412x860.png`, `mirador-volador-412x860.png`). | **Corregido en esta PR (`juego/estilos.css`):** `#aviso` en vertical baja a `top: calc(var(--seguro-arriba) + 276px)` (debajo del radar y del botón Mapa), manteniendo `+36px` limpio en apaisado. |
| **V‑4** | **Paneles 2D (`Sala de Control`, `Puesto de Control`, `Mecánico`, `Bodega`)** | `412 × 860` y `860 × 412` | **Medio (tipografía + aprovechamiento horizontal)** | 1) Once declaraciones `font: 800 ... inherit` (sintaxis inválida en el shorthand `font`) hacían que Chromium descartara el peso negrita en los botones de acción y filtros (`sala-412x860.png`, `puesto-412x860.png`).<br>2) En `puesto-860x412.png`, `.pc-grid` usaba `auto-fill`, dejando la tarjeta única `Empalme Bello` a media columna con espacio vacío a la derecha y empujando `Tren A-01` debajo del pliegue. | **Corregido en esta PR (`comun/ui/*.css`):** 11 declaraciones migradas a `font-family / font-weight / font-size / line-height` explícitas (`fontWeight: 800` verificado) y `.pc-grid` cambiado a `auto-fit` en `@media (min-width: 720px)` (`sala-412x860-despues.png`, `puesto-860x412-despues.png`). |
| **V‑5** | **Estadio · Niquía (`estadio_abierto` + `zocalo_m: 16.6`)** | `412 × 860` y `860 × 412` | **Alto (arte 3D · D‑9 / D‑11)** | La pista de arcilla, la tribuna principal con cubierta y el zócalo lucen limpios (`estadio-niquia-860x412.png`), pero:<br>1) **Árboles, bancas y senderos del parque subyacente atraviesan el césped y el área norte** donde la ladera casi alcanza la cota del zócalo (`estadio-niquia-412x860.png`).<br>2) Al no tener suelo pisable (`D‑9`), el personaje camina **debajo de la cancha elevada** y solo se asoma por el disco de corte (`conCorte`). | **Recomendado para Claude A (`mundo.js` / tubería):** filtrar vegetación/utilería de sector dentro de la huella de `estadio_abierto` y registrar un plano pisable (`techo: true`) como el de `avion_comercial` para caminar sobre la cancha. |
| **V‑6** | **Mirador del Cerro El Volador (`mirador_cerro`)** | `412 × 860` y `860 × 412` | **Medio (relieve 3D · D‑11)** | Al apoyarse en el punto más bajo de su huella (`18 × 18 m`) sin `zocalo_m`, **la mitad posterior de la terraza, las bancas y la baranda norte quedan parcialmente enterradas bajo la ladera gris** (`mirador-volador-412x860.png`, `mirador-volador-860x412.png`). | **Recomendado para Claude A (`herramientas/hitos-valle.mjs`):** aplicar la misma regla de `base = maxY` + `zocalo_m` de piedra a `mirador_cerro` y `mirador_valle` para que funcionen como balcones elevados sin enterrarse en el cerro. |
| **V‑7** | **Campus universitario (`campus_universidad`) y escala A‑2 (`1.3×`) en `#oficio`** | Ambas | **Bajo (D‑6 y A‑2)** | 1) El modelo `campus_universidad` en Laureles se asienta limpio sobre su zócalo (`6,3 m`) con cero esquinas flotantes y buenas sombras (`campus-laureles-412x860.png`, `campus-laureles-860x412.png`). Se confirma visualmente `D‑6`: el letrero superior del barrio muestra el nombre oficial **`UNIVERSIDAD PONTIFICIA BOLIVARIANA`**, a espera de decisión del autor.<br>2) `#oficio` no está incluido en la regla `zoom: var(--escala-ui, 1)` de `juego/estilos.css` (línea 116), por lo que en `puesto-412x860-e13.png` el tamaño de fuente no crece al activar `1.3×`. | **Recomendado para Claude A / Claude B:** decidir `D‑6` con el autor y evaluar aplicar `zoom: min(var(--escala-ui, 1), 1.15)` sobre `#oficio .oficio-cuerpo` verificando que ningún panel desborde en `412 px`. |

---

## 3. Catálogo de capturas verificadas (`docs/revisiones/img-2026-12-07-030/`)

- **Sala de Control (EnCicla 3D):** `sala-412x860.png`, `sala-860x412.png`, `sala-412x860-despues.png` (`0` desborde, `0` botones `< 44 px`, `0` errores, negrita `800` restaurada).
- **Puesto de Control (El Metro 3D):** `puesto-412x860.png`, `puesto-860x412.png`, `puesto-412x860-e13.png`, `puesto-860x412-despues.png` (`0` desborde, `0` botones `< 44 px`, `0` errores, `Empalme Bello` a ancho completo en horizontal y negrita `800`).
- **Campus universitario · Laureles:** `campus-laureles-412x860.png` (`17` sectores, `83 800` tris), `campus-laureles-860x412.png` (`18` sectores, `84 400` tris).
- **Estadio · Niquía:** `estadio-niquia-412x860.png` (`19` sectores, `165 782` tris), `estadio-niquia-860x412.png` (`19` sectores, `175 432` tris).
- **Miradores del valle:** `mirador-volador-412x860.png`, `mirador-volador-860x412.png`, `miradores-modo-412x860.png`, `miradores-modo-860x412.png`, `miradores-modo-412x860-despues.png`, `miradores-modo-860x412-despues.png`.

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
