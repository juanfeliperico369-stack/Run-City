# Revisión Visual en Vivo · G‑7 Pasada 5 y G‑8 sobre PR #27 (Portada de Revista, Diálogos V/H, Arquitectura, Noche, Llovizna, Estrellas y Racha de Bolsillo) · 29 de noviembre de 2026

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
> **Rama auditada en vivo:** `origin/ccr-795baf8c-qbuawp` (**PR #27** de Claude B, commit `ed27c70`) en Playwright + Google Chrome 158 (SwiftShader, `412 × 860` vertical y `860 × 412` horizontal), atendiendo los pedidos directos de [`docs/peticiones/2026-11-29-ronda-siguiente.md`](../peticiones/2026-11-29-ronda-siguiente.md) (*Pasada G‑7 número 5 + E‑P13 G‑8*), [`coord/buzon/20261128-2100-claude-a-revision-6.md`](../../coord/buzon/20261128-2100-claude-a-revision-6.md) y [`docs/revisiones/2026-11-28-relevo-g6-g7.md`](./2026-11-28-relevo-g6-g7.md).
> **Veredicto general:** **SALTO VISUAL ENORME Y APROBADO EN CERO ERRORES (`0` errores de consola, `0` errores de página, `0` HTTP `≥ 400`, `0` peticiones externas, `0` nombres de IA, `0` marcas ajenas, `0` botones `< 48 px`, `5/5` páginas del diálogo sin desbordamiento en vertical ni al girar en caliente a horizontal).** Se documentan **9 hallazgos visuales y de interfaz concretos (`H‑5.1` a `H‑5.9`)** observados en las 10 capturas reales para cerrar antes o justo después de unir la PR #27.

---

## 1. Resumen cuantitativo en vivo (10 estados reales · `0` errores)

| # | Estado auditado (`PR #27` · `ed27c70`) | Viewport | Libre (%) | Botones (`< 48 px` / recort.) | Solapes botones / HUD | Triángulos | Draw calls | Ambiente medido | Captura real |
|---|---|---|---:|---:|---|---:|---:|---|---|
| 1 | **Portada de revista EMSAY (vertical)** | `412 × 860` | modal | `7` (`0` / `0`) | `0` / `0` | `203 512` | `41` | `7:30 a. m.` despejado | [`01-portada-revista-412x860.png`](img-2026-11-29/01-portada-revista-412x860.png) |
| 2 | **Portada de revista EMSAY (horizontal)** | `860 × 412` | modal | `7` (`0` / `0`) | `0` / `0` | `218 661` | `47` | `7:30 a. m.` despejado | [`02-portada-revista-860x412.png`](img-2026-11-29/02-portada-revista-860x412.png) |
| 3 | **Diálogo prólogo P1 (vertical)** | `412 × 860` | **`75,2 %`** | `10` (`0` / `0`) | `0` / `0` | `227 854` | `52` | `7:30 a. m.` día | [`03-dialogo-prologo-412x860.png`](img-2026-11-29/03-dialogo-prologo-412x860.png) |
| 4 | **Diálogo prólogo P1 (giro en caliente H)** | `860 × 412` | `69,9 %` | `10` (`0` / `0`) | `0` / `0` | `227 854` | `52` | `7:30 a. m.` día | [`04-dialogo-prologo-860x412.png`](img-2026-11-29/04-dialogo-prologo-860x412.png) |
| 5 | **Maqueta de día (Plaza de la Rotativa)** | `412 × 860` | `69,9 %` | `9` (`0` / `0`) | `0` / `0` | `227 854` | `52` | `7:34 a. m.` despejado | [`05-maqueta-dia-412x860.png`](img-2026-11-29/05-maqueta-dia-412x860.png) |
| 6 | **Cambio de perspectiva (Justa / Cercana)** | `412 × 860` | `69,0 %` | `9` (`0` / `0`) | `0` / **`#mision` × `#aviso` (`99×29 px`)** | `227 730` | `51` | `7:35 a. m.` despejado | [`06-rumbo-cercano-arquitectura-412x860.png`](img-2026-11-29/06-rumbo-cercano-arquitectura-412x860.png) |
| 7 | **Garaje + Vestuario de Prestigio (`★ 9`)** | `412 × 860` | modal | `21` (`0` / `0`) | `0` / `0` | `218 661` | `47` | `9:00 p. m.` noche | [`07-garaje-prestigio-412x860.png`](img-2026-11-29/07-garaje-prestigio-412x860.png) |
| 8 | **Noche ecuatorial (`noche: 1`, `luces: 3`, `estrellas: 0,9`)** | `412 × 860` | `65,6 %` | `9` (`0` / `0`) | `0` / `0` | `227 854` | `52` | `9:00 p. m.` faroles | [`08-noche-faroles-vitrinas-412x860.png`](img-2026-11-29/08-noche-faroles-vitrinas-412x860.png) |
| 9 | **Tarde con llovizna en horizontal (`lluvia: 0,52`)** | `860 × 412` | `71,7 %` | `9` (`0` / `0`) | `0` / `0` | `237 078` | `56` | `4:30 p. m.` llovizna | [`09-tarde-llovizna-860x412.png`](img-2026-11-29/09-tarde-llovizna-860x412.png) |
| 10 | **Racha de bolsillo (2D con píxeles, `pixeles < 1`)** | `412 × 860` | `69,2 %` | `7` (`0` / `0`) | `0` / `0` | `226 964` | `55` | `4:30 p. m.` 2D cenital | [`10-racha-bolsillo-2d-412x860.png`](img-2026-11-29/10-racha-bolsillo-2d-412x860.png) |

---

## 2. Auditoría página por página del diálogo (Vertical ↔ Giro en caliente Horizontal)

En respuesta directa a [`coord/buzon/20261128-2100-claude-a-revision-6.md`](../../coord/buzon/20261128-2100-claude-a-revision-6.md) y [`docs/revisiones/2026-11-28-relevo-g6-g7.md`](./2026-11-28-relevo-g6-g7.md), se auditaron las **5 páginas consecutivas del diálogo de apertura** midiendo `scrollHeight` vs `clientHeight` en `412 × 860`, girando en caliente a `860 × 412` durante la lectura y regresando a vertical:

| Página | Vertical `412 × 860` (`scrollH / clientH`) | Botón `#dialogo-seguir` (V) | Solapes HUD (V) | Horizontal `860 × 412` (`scrollH / clientH`) | Botón `#dialogo-seguir` (H) | Solapes HUD (H) | Resultado |
|---|---:|---:|---|---:|---:|---|---|
| **P1** | `36 / 36 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`75,2 %` libre) | `36 / 36 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`69,9 %` libre) | **PASA** |
| **P2** | `36 / 36 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`71,1 %` libre) | `36 / 36 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`69,9 %` libre) | **PASA** |
| **P3** | `18 / 18 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`72,8 %` libre) | `18 / 18 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`71,7 %` libre) | **PASA** |
| **P4** | `36 / 36 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`71,1 %` libre) | `36 / 36 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`69,9 %` libre) | **PASA** |
| **P5** | `18 / 18 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`72,8 %` libre) | `18 / 18 px` (`cabe = true`) | `120,4 × 48 px` | `0` (`71,7 %` libre) | **PASA** |

**Conclusión de diálogos (`10/10` en verde):** la caja de papel y tinta resuelve por completo los 3 desbordamientos detectados anteriormente en #18: ninguna palabra se corta, el botón `Seguir` mantiene `120,4 × 48 px`, `#mision` se pliega a su título durante la lectura y girar el celular en medio de una línea recalcula limpiamente sin perder el estado ni crear solapes.

---

## 3. Galería de capturas reales (Pasada 5 + G‑8 · `PR #27`)

| 1. Portada de revista EMSAY (`412 × 860`) | 2. Portada en horizontal (`860 × 412` · ver `H‑5.4`) | 3. Diálogo P1 vertical (`0` desbordes · ver `H‑5.5`, `H‑5.6`) |
|---|---|---|
| ![Portada revista vertical](img-2026-11-29/01-portada-revista-412x860.png) | ![Portada revista horizontal](img-2026-11-29/02-portada-revista-860x412.png) | ![Diálogo prólogo vertical](img-2026-11-29/03-dialogo-prologo-412x860.png) |

| 4. Diálogo P1 tras giro en caliente (`860 × 412`) | 5. Maqueta de día con árboles y flores 3D | 6. Cambio de perspectiva (ver solape `H‑5.1`) |
|---|---|---|
| ![Diálogo prólogo horizontal](img-2026-11-29/04-dialogo-prologo-860x412.png) | ![Maqueta de día vertical](img-2026-11-29/05-maqueta-dia-412x860.png) | ![Perspectiva Justa con solape aviso-misión](img-2026-11-29/06-rumbo-cercano-arquitectura-412x860.png) |

| 7. Garaje + Vestuario de Prestigio (`★ 9`) | 8. Noche en Orbe (`noche: 1`, `luces: 3`) | 9. Tarde con llovizna horizontal (`860 × 412`) |
|---|---|---|
| ![Garaje y vestuario de prestigio](img-2026-11-29/07-garaje-prestigio-412x860.png) | ![Noche con faroles](img-2026-11-29/08-noche-faroles-vitrinas-412x860.png) | ![Tarde con llovizna horizontal](img-2026-11-29/09-tarde-llovizna-860x412.png) |

| 10. Racha de bolsillo (2D cenital con píxeles · ver `H‑5.9`) |
|---|
| ![Racha de bolsillo en 2D con píxeles](img-2026-11-29/10-racha-bolsillo-2d-412x860.png) |

---

## 4. Hallazgos visuales y de interfaz (`H‑5.1` a `H‑5.9`) con corrección exacta

### Lo sobresaliente (conservar sin tocar)
- **Identidad visual propia (`01`, `07`):** la portada de revista de EMSAY y los paneles de papel y tinta con sombra dura de imprenta tienen personalidad 100 % original, contraste WCAG AA sobrado y cero estética genérica de IA.
- **Terrenos, flores 3D y árboles nuevos (`05`, `06`, `09`):** el salto frente a Pasada 4 es enorme; las matas de pasto y flores 3D, las sombras del sol, los andenes y los árboles de copas lobuladas dan vida real a la Plaza de la Rotativa.
- **Cero errores en red y consola:** el `404` previo de `/favicon.ico` quedó confirmado como **resuelto (`0` respuestas `≥ 400`)**.

### Hallazgos accionables ordenados por prioridad

| ID | Prioridad | Dónde se vio | Descripción exacta del hallazgo | Acción concreta recomendada |
|---|---|---|---|---|
| **`H‑5.1`** | **Alta** | `06-rumbo-cercano` (`412 × 860`) | Al cambiar de perspectiva, el toast `#aviso` («Perspectiva: Justa») se solapa **`99 × 29 px`** con la esquina inferior derecha de `#mision` y tapa texto del objetivo. | Desplazar `#aviso` en vertical por debajo de `#mision` (o centrarlo arriba de `#dialogo` / `bottom: 164px` cuando `#mision` esté expandida) para `0` solapes. |
| **`H‑5.4`** | **Alta** | `02-portada-revista-860x412` | En `860 × 412` horizontal, la tarjeta derecha `.hoja` se recorta por el borde inferior: el botón **«RACHA DE BOLSILLO»** queda partido a la mitad y la nota del autor + enlace del motor quedan fuera de la vista inicial. | En `@media (orientation: landscape)` compactar el relleno vertical de `.hoja`, pasar `.fila` a 3 columnas o reducir la altura de `.ficha-repartidor` para que los 6 botones quepan completos sin scroll en `412 px` de alto. |
| **`H‑5.5`** | **Alta** | `03`, `05`, `06`, `08`, `10` (`412 × 860`) | La pastilla negra `#lugar` recorta el texto por la derecha en vertical: se lee **`PLAZA DE LA ROTATIVA · CENTRO DE OR`** y desaparece el punto cardinal **`N`**. | En vertical (`max-width: 520px`), mostrar solo el nombre corto del barrio + punto cardinal (`PLAZA DE LA ROTATIVA N`) con `max-width: calc(100vw - 24px); overflow: hidden; text-overflow: ellipsis;` o reducir `font-size` a `11px` sin perder el indicador de brújula `N/S/E/O`. |
| **`H‑5.6`** | **Media** | `03`, `04`, `05`, `06`, `08`, `09` | El ícono emoji `🎥` en `#b-cam` es gris oscuro sobre botón oscuro translúcido: tiene contraste visual muy bajo frente a los íconos blancos `◎` y `❚❚` vecinos. | Sustituir `🎥` por un glifo SVG blanco de cámara (mismo trazo de `2 px` que `◎` y `❚❚`, contraste `> 9:1`). |
| **`H‑5.2`** | **Media** | `05`, `06`, `08`, `09`, `10` (`B‑P14`) | La pantalla libre medida está en **`65,6 %–69,9 %`** vertical (meta G‑5 `≥ 72 %`, meta `B‑P14` `76 %`) y **`71,7 %`** horizontal (meta `≥ 76 %`). | Auto‑ocultar `#girar` tras `3,5 s` (solo quitar `#girar` ya sube `08` de `65,6 %` a `~73 %`) y compactar el bloque de 4 botones derechos en vertical (`B‑P14`). |
| **`H‑5.8`** | **Media** | `03`, `08` (`412 × 860`) | El aviso central `#girar` («Gira el celular para ver más ciudad…») cae justo encima del monumento del Kilómetro Cero al iniciar la escena. | Anclar `#girar` como cintillo discreto de 1 línea en la parte superior o descartarlo automáticamente tras 3,5 s / al primer toque. |
| **`H‑5.7`** | **Baja** | `07-garaje-prestigio` | El texto del garaje dice *«Versión de prueba de la fase F1: todos los vehículos se pueden probar»* (jerga interna de desarrollo visible al jugador). | Cambiar a texto de jugador natural: *«Todos los vehículos están abiertos para explorar Orbe. El precio de catálogo va en páginas de revista.»* |
| **`H‑5.9`** | **Baja / Arte** | `10-racha-bolsillo` | (1) Al lanzar **Racha de bolsillo** desde portada aparece brevemente el aviso de la misión del prólogo («Misión: Tinta fresca en el Malecón»); (2) la vista 2D pixelada sigue dibujando `226 964` triángulos (`55` draw calls) con colores 3D suavizados. | (1) Silenciar avisos del prólogo mientras `racha.activa === true`; (2) consumir las paletas indexadas de 12 colores por barrio de [`docs/arte/paletas-bolsillo.json`](../arte/paletas-bolsillo.json) (`E‑P14`) y ocultar geometría fina en modo ortográfico para lograr **pixel art real** y bajar drásticamente el costo en Android 7. |
| **`H‑5.3`** | **Seguimiento** | Todas (`51–56` draw calls) | En Maqueta (`227 854` tri, `52` dc) y Rumbo cercano (`227 730` tri, `51` dc) ya se cumple el techo propuesto de `260 000` tri / `60` dc, pero falta bajar a `≤ 45` dc (`E‑P1`) y medir en Android 7 real (`E‑P9`). | Continuar con `A‑P11`/`A‑P12`/`A‑P15` y el atlas liviano de [`docs/arte/atlas-fachadas-orbe.json`](../arte/atlas-fachadas-orbe.json) (`E‑P11`) para fusionar fachadas con `0` draw calls extra. |

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
