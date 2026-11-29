# Diseño UX/UI · Mapa del Repartidor en 2D/Píxeles y Carrera de Bolsillo (`B‑P12`)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** · 29 de noviembre de 2026.
> **Maqueta visual sin texto (`0` `<text>`):** [`docs/arte/maqueta-mapa-repartidor-2d.svg`](./maqueta-mapa-repartidor-2d.svg) · **Paleta indexada base:** [`docs/arte/paletas-bolsillo.json`](./paletas-bolsillo.json) (`E‑P14`).

![Maqueta editorial del Mapa del Repartidor en 2D y píxeles dentro de la pausa](./maqueta-mapa-repartidor-2d.svg)

---

## 1. El Mapa del Repartidor en la pausa (`2D y píxeles donde ayuda a jugar`)

Insertado como pestaña o tarjeta dentro del menú de **Pausa** (sin ensuciar el HUD de juego), el **Mapa del repartidor** muestra la isla completa de Orbe (`3 000 × 2 000 m`, relación `3:2`) en estilo **mapa impreso de bolsillo en píxeles (`image-rendering: pixelated`)** con marco de papel `#FAF6EE`, borde de tinta `#1A212B` y sombra dura de imprenta:

### A. Capas e iconos mínimos (`12 × 12` a `16 × 16 px` nítidos)

| Elemento en el mapa | Forma geométrica pixel art | Color (de `paletas-bolsillo.json`) | Regla de visibilidad |
|---|---|---|---|
| **Repartidor (tú)** | Flecha triangular con borde tinta `#1A212B` orientada al rumbo actual | Coral `#E76F51` + núcleo `#FAF6EE` | Siempre visible, pulso suave cada `1,2 s` (se detiene con «Menos movimiento»). |
| **Sede EMSAY · Km 0** | Cruz editorial + bandera | Azul `#0E6378` + dorado `#FFD166` | Siempre visible como referencia central. |
| **Ciclovía coral** | Trazo continuo de `3 px` sobre la red vial gris `#3E454E` | `#E76F51` | Siempre visible para planear rutas sin abrir menús. |
| **Aros de Racha editorial** | Cuadro/aro con contorno de `1 px` | Azul `#2EA8E6` (recogida), dorado `#FFD166` (entrega), verde `#2EA866` (buzón) | Solo cuando hay una racha activa. |
| **Eventos de mentores (`B‑P9`)** | Pin redondo con el color del mentor (`mentores.json`) | Según `agenda-mentores-orbe.json` | Solo los mentores activos en la hora actual (`ambiente.hora`). |
| **Páginas perdidas (`0/12`) y Pistas S. L. (`0/7`)** | Hoja doblada pequeña / sello dorado | Papel `#FAF6EE` / Ámbar `#FFD166` | Muestra las ya encontradas; las pendientes solo como zona aproximada (sin arruinar la exploración). |
| **Bandadas y fauna** | Dos puntos claros en V | `#ECE8DF` | Marcador sutil en plazas y costas (opcional por filtro). |

### B. Ergonomía móvil (`412 × 860` y `860 × 412`)
- **En vertical (`412 × 860`):** el plano ocupa la parte superior en relación `3:2` (`360 × 240 px`) y debajo van el indicador de **hora y evento activo**, el resumen `Páginas 0/12 · Pistas 0/7` y `3` botones de filtro (`≥ 48 px`: *Todo*, *Rutas*, *Mentores*).
- **En horizontal (`860 × 412`):** diseño en **2 columnas** (plano `3:2` a la izquierda, leyenda + filtros + botón `✕` `48 × 48 px` a la derecha), garantizando `0` cortes por abajo.

---

## 2. Reglas visuales para la Carrera de Bolsillo (`B‑P12`)

Cuando el autor confirme la **Carrera de bolsillo** (la carrera en ciclovía vista en 2D y píxeles):
1. Usa la misma proyección cenital con el norte arriba y los **12 colores indexados por barrio** de [`docs/arte/paletas-bolsillo.json`](./paletas-bolsillo.json).
2. La ciclovía coral ocupa `3` carriles bien marcados con líneas discontinuas claras y flechas de bifurcación `◀ / ▲ / ▶` en 3D elevado (nunca pintadas planas en el pavimento).
3. El HUD en vertical reserva al menos **`76 %` de área libre** (`B‑P14`), ocultando avisos del prólogo mientras dure la carrera.

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
