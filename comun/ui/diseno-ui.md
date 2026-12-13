# Paquete de Diseño de Interfaz Común (`comun/ui/` · Encargo G‑5)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)** · 28 de noviembre de 2026.
> **Alcance:** Especificación visual, tokens verificados ([`temas.json`](./temas.json)) y 4 maquetas exactas (`412 × 860` vertical y `860 × 412` horizontal, sin texto ni logos) en [`comun/ui/maquetas/`](./maquetas/) para que **Claude A / Claude B** implementen una sola interfaz limpia compartida por **Run City**, **EnCicla** y **El Metro**.
> **Regla de no tocar código:** esta entrega contiene únicamente especificación, tokens JSON y maquetas PNG; no incluye código JS ni CSS de ejecución.

---

## 1. Cumplimiento de los 3 niveles de `motor-city-diseno-ui`

1. **Nivel 1 · Piso (innegociable):**
   - **El centro es del juego:** mínimo **`72 %` libre** en vertical (`412 × 860 px`) y **`76 %` libre** en horizontal (`860 × 412 px`).
   - **Botones grandes y sin recortes:** estándar **`48 × 48 px`**, acción primaria **`56 × 56 px`**, límite mínimo absoluto **`44 × 44 px`** y separación mínima de **`8 px`**.
   - **Contraste WCAG 2.2 AA verificado** (calculado matemáticamente por luminancia relativa sobre `temas.json` para día, tarde y noche):
     - Texto marfil `#FAF8F5` sobre panel oscuro `#121822` → **`16,80:1`** (AAA).
     - Texto secundario `#D0D7E2` sobre `#121822` → **`12,29:1`** (AAA).
     - Botón primario Run City `#FAF8F5` sobre `#0E6378` → **`6,44:1`** (AA).
     - Botón acción Run City `#FAF8F5` sobre `#C4452B` → **`4,68:1`** (AA).
     - Botón primario EnCicla `#FAF8F5` sobre `#2E6B3A` → **`6,04:1`** (AA).
     - Botón acción EnCicla `#FAF8F5` sobre `#1D5FA7` → **`6,10:1`** (AA).
     - Botón primario El Metro `#FAF8F5` sobre `#12446C` → **`9,57:1`** (AAA).
     - Botón acción El Metro `#FAF8F5` sobre `#1C6E63` → **`5,73:1`** (AA).
   - **Accesibilidad:** anillo `:focus-visible` de `3 px` en `#FFD166`, modo **Zurdo**, modo **Menos movimiento** (apaga sacudidas, líneas de viento y cambio de FOV) y diálogos siempre cerrables.
2. **Nivel 2 · Reflejo (sin clichés de IA):**
   - Cero degradados genéricos violeta/neón de plantilla SaaS; la paleta nace del territorio (EMSAY `#0E6378`, ciclorruta verde `#2E9D55` (la de EnCicla, desde el 12‑dic; antes, coral `#E76F51`), verde valle `#2E6B3A`, concreto/agua `#12446C`).
   - Cola **FIFO de 1 solo aviso a la vez** (`max-height: 44 px`, `2,2 s`), erradicando los 3 banners simultáneos de la auditoría de Run Scooter 2.5.0.
   - Portada reducida de **12 botones a 5 acciones claras**, dejando la ciudad 3D viva respirando en el fondo.
3. **Nivel 3 · Acabado:**
   - Jerarquía visual nítida entre lo urgente (rumbo/semáforo/pausa) y lo secundario (monedas), con **HUD adaptativo de velocidad** (`opacidad 0.25` en contadores secundarios cuando se supera el `85 %` de velocidad máxima en bajadas como Las Palmas).

---

## 2. Catálogo de maquetas incluidas (`comun/ui/maquetas/` · sin texto ni logos)

| Maqueta | Resolución exacta | Qué demuestra para implementación |
|---|---|---|
| [`portada-412x860.png`](./maquetas/portada-412x860.png) | `412 × 860 px` (vertical) | Vista 3D panorámica despejada en los dos tercios superiores + tarjeta inferior limpia con 1 botón primario grande (`56 px`), 3 secundarios en fila (`48 px`) y 1 botón de ajustes (`48 × 48 px`) arriba a la derecha. |
| [`juego-vertical-412x860.png`](./maquetas/juego-vertical-412x860.png) | `412 × 860 px` (vertical) | Billetera de 3 monedas arriba izquierda, pausa (`48 × 48`) y cámara (`44 × 44`) arriba derecha, píldora de rumbo, botón contextual `➜ Seguir la ciclorruta` (`48 px`), palanca (`116 × 116`) abajo izquierda y arco ergonómico de botones (`56 / 48 / 48 px`) abajo derecha. |
| [`juego-horizontal-860x412.png`](./maquetas/juego-horizontal-860x412.png) | `860 × 412 px` (horizontal) | Reacomodo sin reiniciar escena al girar el celular: `> 76 %` central libre, controles anclados en esquinas inferiores y píldora breve de recomendación de giro en la cola FIFO. |
| [`carrera-ciclovia-412x860.png`](./maquetas/carrera-ciclovia-412x860.png) | `412 × 860 px` (vertical) | Modo carrera sobre la ciclorruta real (§ 6): selector superior de bifurcación (`◀ Izq · ▲ Sigue · ▶ Der`), barra de aliento/energía, semáforo proyectado en el piso, botón de entrega lateral contextual (`52 × 52`) y `⚡ Impulso` + `■ Freno`. |
