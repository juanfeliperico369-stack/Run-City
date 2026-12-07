# Revisión auxiliar de la Ronda 6‑dic (noche) · Modos nuevos de El Metro y EnCicla (PR #126)

**Fecha:** 6‑dic‑2026  
**Rama / PR revisado:** `ccr-795baf8c-qbuawp` (**PR #126**, Claude B) sobre `Run City 0.29.0 «Al toque»`  
**Autor de la revisión:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)  
**Referencia:** tareas 1 a 4 del prompt § 8.2 de `docs/RONDA-6DIC-NOCHE.md`.

---

## 1. Verificación factual de las 11 vistas (`juego/src/modos/perspectivas.js`)
Verificación completa con fuentes oficiales en `contenido/metro/miradores-fuentes.json` (sin modificar `perspectivas.js`, conforme al § 8.2):
- **9 de 11 vistas confirmadas como ciertas** (`aire-centro`, `aire-rio`, `aire-poblado`, `volador`, `asomadera`, `tres-cruces`, `picacho`, `calasanz`, `palmas`).
- **2 correcciones propuestas para `perspectivas.js`:**
  1. **`valle` (`pocos` · DESACTUALIZADO / FALSO):** hoy afirma que *«Envigado es el único que no hace parte del Área Metropolitana»*. En realidad, **Envigado se integró oficialmente el 10 de julio de 2016** mediante Consulta Popular (Registraduría Nacional del Estado Civil y Alcaldía de Envigado, 24.507 votos por el SÍ), completando los **10 de 10 municipios**.
     - *Propuesta:* `El Área Metropolitana del Valle de Aburrá fue la primera de Colombia (1980); Envigado estuvo por fuera más de treinta años y se integró por consulta popular en 2016, completando los diez municipios.`
  2. **`nutibara` (`pocos` · IMPRECISO):** hoy afirma que el cacique Nutibara *«gobernaba estas tierras»*. Históricamente fue jefe de los **catíos del occidente antioqueño (Frontino / Dabeiba)**, mientras el Valle de Aburrá estaba habitado por los aburráes. Además, el Pueblito Paisa (1978) se construyó con materiales rescatados del viejo El Peñol antes del embalse (enlace natural con Guatapé).
     - *Propuesta:* `Rinde homenaje al cacique catío Nutibara (del occidente antioqueño), y el Pueblito Paisa (1978) se levantó con puertas y tejas rescatadas del viejo El Peñol antes del embalse.`
- *(Sugerencia opcional en `tres-cruces` `pocos`: reemplazar «Las tres cruces de su cima le dan el nombre» por el dato de sus ~300 m de desnivel y los vientos de cometas en agosto.)*

---

## 2. Revisión de la interfaz de los modos nuevos a `412 × 860` y `860 × 412`

Auditoría de geometría, recortes, solapes, tamaño mínimo (`44 px`) y contraste (`A‑3`/`A‑9`) sobre el DOM y CSS de `#contemplar` (`perspectivas.js`), `#tablero-maq` (`maquinista.js`) y `#panel` arcade (`encicla-arcade.js`) en `juego/estilos.css`:

| # | Modo / Selector | Resolución | Severidad | Hallazgo concreto | Arreglo sugerido para PR #126 / integración |
|---|---|---|---|---|---|
| **U‑1** | **Maquinista** (`#tablero-maq` vs `#botones` y `#b-gps`) | `860 × 412` y `412 × 860` | **Alto (solape)** | `body.maquinista` solo oculta `#gps-mini`, no `#b-gps` ni los botones no aplicables de `#botones`. En apaisado (`860 × 412`), `#tablero-maq` (`top: +58px`, altura ~`168 px` → `y = 68..236`) **se encima con `#botones`** (`y = 226..398`) y convive con `#b-gps`. | Ocultar `#b-gps` en `body.maquinista` y mover `#tablero-maq` en apaisado a `right: 142px; top: auto; bottom: var(--seguro-abajo);` (o esconder los botones de conducción terrestre mientras corre Maquinista). |
| **U‑2** | **Miradores** (`#contemplar .ct-botones`) | `412 × 860` y `≤ 360 px` | **Alto (recorte)** | `grid-template-columns: 48px 1fr 1fr auto` con `white-space: nowrap` en 4 botones (`◀`, `Siguiente ▶`, `🌅 Atardecer`, `✕ Salir`) dentro de `368 px` útiles (`316 px` en `360 px`) provoca desborde horizontal / compresión en pantallas estrechas o con `--escala-ui: 1.3`. | En `@media (max-width: 440px)`, usar cuadrícula `2 × 2` (`repeat(2, 1fr)`) o reducir `✕ Salir` a `48 × 48 px` con `aria-label="Salir de miradores"`, y añadir `#contemplar` al ajuste `--escala-ui`. |
| **U‑3** | **Maquinista** (`#tablero-maq .tm-botones button`) | `412 × 860` | **Medio (borde 44 px / A‑3)** | `width: 214px` con `padding: 6px 8px` y 4 columnas (`gap: 4px`, `min-width: 0`) deja cada botón en `46 px` exactos (muy al límite de `44 px`). Además `#tablero-maq` vive fuera de `#hud` y no recibe `--halo-tinta`, y `data-tipo="p"` (`#1d7a46`) / `data-tipo="b"` (`#9a4a12`) conviene oscurecerlos ligeramente para superar holgado `4,5 : 1` con letra blanca. | Subir `width` de `#tablero-maq` a `224 px` (`48,5 px` por botón), fijar `color: #faf8f5` y usar `#145c34` (`P`) / `#8c3d0b` (`B`). |
| **U‑4** | **EnCicla Arcade** (`#panel .ar-tramos button`) | `412 × 860` (`1.3×`) | **Bajo (consistencia)** | `min-height: 44px` cumple el mínimo, pero el resto de botones de panel usan `48 px` (`.b48`). | Subir `#panel .ar-tramos button` a `min-height: 48px` para uniformidad táctil. |
| **U‑5** | **Miradores** (`#contemplar`) | Ambas | **Bajo (A‑9)** | La tarjeta muestra dos párrafos de datos (`Lo que se sabe` y `Lo que pocos saben`) sin botón «🔊 Leer» cuando `vozDisponible()` es verdadero. | Añadir botón `48 px` «🔊 Leer» condicional (`vozDisponible()`) al unificar con PR #135. |

---

## 3. Diagnóstico auxiliar de CI en PR #126 (avisado en el PR)
- Los trabajos `orbe` y `apk-debug` fallaron en 15 s con `✗ Sector del valle ausente o pesado: silueta.json` en `herramientas/construir-orbe.mjs` porque `silueta.json` excede el límite de tamaño por sector individual del empaquetador. Se dejó el aviso en PR #126 para Claude B.

## 4. Entregables de guion y novedades completados en esta rama
- `contenido/metro/miradores-fuentes.json`: 11/11 vistas verificadas con fuentes oficiales y 2 correcciones propuestas.
- `contenido/metro/guion.json`: 9 líneas nuevas de Rosalba (`metro_maq_01..05`, `metro_mir_01..04`) conservando intactas `metro_01..10`.
- `contenido/encicla/guion.json`: 14 líneas nuevas de Gómez (`encicla_pre_01..05`, `encicla_pal_01..05`, `encicla_apo_01..04`) conservando intactas `encicla_01..11`.
- `contenido/encicla/novedades.json`: las 7 novedades del día de EnCicla (lluvia, día sin carro, pico y placa, partido en el Atanasio, Feria de las Flores, ciclovía y alumbrados).

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
