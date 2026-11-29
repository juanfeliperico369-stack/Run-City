# Dirección de Arte G‑3 · Paletas de Bolsillo (`E‑P14`) y Atlas de Fachadas por Barrio (`E‑P11` / `A‑P11`)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** · 28 de noviembre de 2026.
> **Archivos de datos listos para código:**
> - [`docs/arte/paletas-bolsillo.json`](./paletas-bolsillo.json) (`E‑P14` · `15` barrios × `12` colores indexados + `3` paletas de atmósfera bolsillo: señales 3D, noche y llovizna);
> - [`docs/arte/atlas-fachadas-orbe.json`](./atlas-fachadas-orbe.json) (`E‑P11` + `A‑P11` · atlas `512 × 512 px` de `4` materiales × `4` bandas arquitectónicas y máscara emisiva nocturna);
> - [`docs/arte/muestrario-fachadas-orbe.svg`](./muestrario-fachadas-orbe.svg) (lámina de referencia visual sin texto ni logos: `0` etiquetas `<text>`).

![Muestrario visual de las 4 bandas de fachada día/noche y las 15 paletas de bolsillo](./muestrario-fachadas-orbe.svg)

---

## 1. Paletas de bolsillo (`E‑P14` · Racha de bolsillo 2D y Mapa del repartidor)

La **Racha de bolsillo** (`PR #27`) ya proyecta la isla en cámara ortográfica cenital con pocos píxeles (`image-rendering: pixelated`). Para que se lea como **pixel art editorial auténtico** y no solo como 3D reescalado, [`docs/arte/paletas-bolsillo.json`](./paletas-bolsillo.json) define **12 colores indexados por barrio** (`zona_01` a `zona_15`) bajo 4 reglas visuales:

1. **Separación instantánea figura/fondo desde arriba:** el asfalto (`#3E454E`), el andén (`contraste ≥ 3,95:1` contra la vía) y la ciclovía coral (`#E76F51`, `contraste 3,13:1` contra el asfalto) mantienen la lectura de ruta en menos de `0,4 s` incluso a `160 px` de ancho lógico.
2. **Señales 3D y protagonista sin pintura en el suelo:** aro azul de recogida (`#2EA8E6`), aro dorado de entrega (`#FFD166`), buzón seguro verde (`#2EA866`) y flecha papel (`#FAF6EE`) con sombra dura de tinta (`#1A212B`) de `1 px`.
3. **Paletas atmosféricas propias:** cuando el ciclo entra en **noche** o **llovizna**, el modo bolsillo conmuta hacia `noche_bolsillo` (ventanas `#FFE3A3`, vitrinas `#FFF0C2`, halos de farol `#FFD166`) o `llovizna_bolsillo` (asfalto húmedo `#2D3640`, bruma `#C4D3DC`) sin perder la lectura del corredor coral.
4. **Dithering controlado:** trama *Bayer 2×2* únicamente en transiciones de agua, pasto y noche; nunca sobre textos ni botones del HUD.

---

## 2. Atlas liviano de fachadas por barrio (`E‑P11` + `A‑P11`)

Alineado 1:1 con [`comun/modelos/arquitectura.js`](../../comun/modelos/arquitectura.js) (`PR #27`) y con la subida al motor (`A‑P11` en `motor/src/mundo/sectores-3d.js` y `motor/src/render/fachadas.js`), [`docs/arte/atlas-fachadas-orbe.json`](./atlas-fachadas-orbe.json) organiza un único atlas compartido de **`512 × 512 px`** (`albedo`, `≤ 36 KB`) más un mapa emisivo nocturno de **`256 × 256 px`** (`≤ 12 KB`, **`0` *draw calls* extra**):

### A. Las 4 columnas de material (coordenada `U`)

| Columna `U` | Material | Tono base neutro | Barrios principales en Orbe |
|---|---|---|---|
| `0,00 – 0,25` | **Ladrillo a la vista** | `#D6A692` | `zona_03` (Puerto), `zona_09` (Bosque Nublado), `zona_10` (Alto Andino), `zona_14` (Colina del Viento) |
| `0,25 – 0,50` | **Pañete colombiano** | `#E6E1D6` | `zona_01` (Centro), `zona_02` (Sakura), `zona_04` (Medina), `zona_06` (Sabana Dorada), `zona_11` (Puente) |
| `0,50 – 0,75` | **Azulejo / baldosín** | `#DCE2E8` | `zona_05` (Pequeña Lagos), `zona_07` (Avenida Neón), `zona_13` (Terminal del Este) |
| `0,75 – 1,00` | **Madera y estuco costero** | `#E5D8C0` | `zona_08` (Malecón del Caribe), `zona_12` (Ruta de la Costa), `zona_15` (Bosque de Lagos) |

### B. Las 4 bandas verticales estrictas (coordenada `V`)

| Banda vertical | Altura sobre `base_m` | Regla arquitectónica y de iluminación nocturna |
|---|---|---|
| **0. Cimiento + andén** | `min(terreno_huella) − 0,40 m → base_m` | Cierra todos los edificios en lomas (`0` flotantes) y añade andén con sardinel de `1,3 m`. |
| **1. Zócalo pluvial** | `0,00 → 0,85 m` (`V: 0,00–0,14`) | Piedra o baldosa oscura (`#4D4740` / `fachadas[2]` oscurecido). **Sin ventanas.** |
| **2. Planta baja sin ventanas** | `0,85 → 3,60 m` (`V: 0,14–0,42`) | **Nunca lleva ventanas residenciales.** Alterna 5 variantes: vitrina con toldo (`emissive #FFF0C2`), cortina metálica, portón con escalón y aplique (`#FFD166`), garaje con jardinera o mural geométrico sin letras. |
| **3. Cornisa divisoria** | `3,60 → 3,90 m` (`V: 0,42–0,48`) | Franja horizontal limpia que separa el comercio de calle de los pisos altos. |
| **4. Pisos altos + remate** | `≥ 3,90 m` (`V: 0,48–1,00`) | **Ventanas exclusivamente por encima de la cornisa** (vidrio `#243445` de día; `42 %` encendidas en ámbar cálido `#FFE3A3` de noche), rematadas con pretil + tanque/cuarto de máquinas o tejado de barro a cuatro aguas (`#B35C44`). |

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 28 de noviembre de 2026.*
