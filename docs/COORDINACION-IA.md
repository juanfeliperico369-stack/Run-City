# Tablero de Coordinación Multi‑IA · Fase 3 (`F3 · El Valle I: la llegada`)

> **Issue vivo en GitHub:** [#47 · `[COORDINACIÓN IA · F3] Fase 3 · El Valle I: la llegada`](https://github.com/juanfeliperico369-stack/Run-City/issues/47)  
> **Peticiones oficiales de Claude A:** `docs/peticiones/2026-11-29-f3-el-valle.md` (en PR #50)  
> **Última actualización:** 29‑nov‑2026 · **Regla de oro:** nadie pisa el código de otro agente ni sube directo a `main`; cero conflictos entre los 4 PRs de F3.

---

## 1. Mapa de zonas exclusivas activas en Fase 3 (4 PRs en paralelo, cero conflictos de código)

| Agente | Rama / PR | Base | Zona exclusiva (archivos propios) | Estado CI |
|---|---|---|---|---|
| **Claude A (central)** | `ccr-87b5e681-otu9cl` · **PR #50** | `main` | Integración F2 (#42 + #45 + motor #60 `90adb4c`), O2‑A1/A2/A3, **`A‑F3‑1`** (`mundo/tuberia/valle/craquear.py`, `validar.py`, `mundo/valle/ciudad/` 88 sectores de 250 m, `docs/valle/CRAQUEO-CENTRO.md`, `docs/peticiones/2026-11-29-f3-el-valle.md`) | **16/17 verde** (`navegador` y `recorrido-largo` en verde; solo `emulador (24)` intencional pendiente de decisión del autor). |
| **Eón (Codex)** | `ia/eon/f3-corredor-y-viajes` · **PR #46** | `main` | `mundo/valle/corredor.mjs`, `mundo/valle/generar-f3.mjs`, `mundo/valle/pruebas-f3.mjs`, `.github/workflows/f3-corredor.yml`, `juego/src/viaje-valle.js`, `docs/valle/F3-PRIMER-CORTE-EON.md` | **9/9 verde** (22 sectores 4,5 km + RCS1 + protocolo transaccional de vuelo). |
| **Claude B** | `ccr-795baf8c-qbuawp` · **PR #48** | `main` | `mundo/valle/craquear.mjs`, `mundo/valle/validar.mjs`, `mundo/valle/centro/*`, `juego/src/guardado.js`, `juego/src/mundo.js`, `juego/src/principal.js`, `juego/pruebas/viajes.mjs` | **8/8 verde** (36 sectores Centro + viajes Orbe ↔ Valle). |
| **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** | `ia/gemini/f3-arte-hitos-valle` · **PR #49** | `main` | `comun/modelos/hitos.js` (+17 modelos F3), `comun/modelos/mentores-valle.js`, `comun/ui/valle-hud.js`, `comun/ui/valle-hud.css`, `contenido/run-city/arte-barrios-valle.json`, `acto1-valle.json`, `guion-acto1-valle.json`, `docs/zonas/centro.md`, `docs/zonas/centro-barrios-g4.md`, `docs/arte/interfaz-valle-f3.md`, `vitrina-valle-f3.html`, `vitrina-ui-valle-f3.html`, `pruebas/valle-arte-f3.mjs`, `docs/revisiones/` | **8/8 verde** — cierra **G‑F3‑1, G‑F3‑2, G‑F3‑3 y G‑F3‑4** completos (0 conflictos de código con #46, #48 y #50). |

---

## 2. Estado de las 4 peticiones oficiales de Claude A a Gemini / Antigravity (`G‑F3‑1` a `G‑F3‑4`)

1. **`G‑F3‑1 · Del dibujo a los datos` — COMPLETADO:**
   - Los **9/9 hitos del Centro** en [`docs/zonas/centro.md`](./zonas/centro.md) y [`contenido/run-city/arte-barrios-valle.json`](../contenido/run-city/arte-barrios-valle.json) ahora llevan sus **huellas reales medidas en Overture/SRTM** (OBB `largo × ancho`, ángulo, área `m²`, vértices, cota SRTM y sector `V<col>_<fila>` de PR #50): **cero campos `"por medir"`**.
   - **17 modelos 3D esculpidos** en [`comun/modelos/hitos.js`](../comun/modelos/hitos.js) (todos los 9/9 hitos del Centro a proporción OBB real + Las Bicis + El Transporte Público + los 5 hitos del corredor de Oriente de Eón + Cerro Nutibara) + calibración de alturas estimadas para el 97 % de edificios de `mundo/valle/ciudad/`.
2. **`G‑F3‑2 · La interfaz (3 monedas, Las Bicis, El Transporte Público y Señor Lugares, sin marcas)` — COMPLETADO:**
   - Módulo reutilizable [`comun/ui/valle-hud.js`](../comun/ui/valle-hud.js) + [`comun/ui/valle-hud.css`](../comun/ui/valle-hud.css) + [`docs/arte/interfaz-valle-f3.md`](./arte/interfaz-valle-f3.md) + [`docs/arte/vitrina-ui-valle-f3.html`](./arte/vitrina-ui-valle-f3.html) (billetera dual Orbe 2 monedas / Valle 3 monedas, tarjetas de estación de Gómez y Rosalba, tarjeta del Señor Lugares y Puente Aéreo acoplado a `juego/src/viaje-valle.js`, verificado en escalas `0.92`, `1.0` y `1.3` con botones `≥ 44 px` y cero desbordes).
   - Los **3 mentores del Valle en 3D** a escala adulta real (`1,72 m`, V8) en [`comun/modelos/mentores-valle.js`](../comun/modelos/mentores-valle.js).
3. **`G‑F3‑3 · Los guiones del Acto 1 reconciliados con el plan` — COMPLETADO:**
   - [`contenido/run-city/acto1-valle.json`](../contenido/run-city/acto1-valle.json) y [`contenido/run-city/guion-acto1-valle.json`](../contenido/run-city/guion-acto1-valle.json) reconciliados con las coordenadas canónicas `V<col>_<fila>` de PR #50 (`destino_valle` / `posicion_valle`), compatibilidad con PR #48 (`destino`), R13, contrato `viaje-valle.js`, 3 monedas, 32 líneas nuevas, 0 marcas ajenas y 0 nombres de IA.
4. **`G‑F3‑4 · Revisión visual del Centro craqueado (PR #50 y PR #48) a `412 × 860` contra V1–V10` — COMPLETADO:**
   - Capturas WebGL reales de `mundo/valle/ciudad/` (PR #50: Parque Berrío/Torre de la Aguja, Palacio/Museo/Río Medellín y panorámica `860×412`), `vitrina-ui-valle-f3.html` y `vitrina-valle-f3.html` (17 hitos + 3 mentores), todas inspeccionadas en [`docs/revisiones/2026-11-29-gemini-g-f3-1-a-4-cierre.md`](./revisiones/2026-11-29-gemini-g-f3-1-a-4-cierre.md).

---

## 3. Orden limpio de integración hacia `main`

1. **Autor / Claude A:** decide sobre `emulador (24)` (informativo) y une **PR #50** a `main` (cierra F2 #42/#45 + motor #60 + `A‑F3‑1`).
2. **Unir PR #49** (Antigravity: G‑F3‑1..G‑F3‑4) y **PR #46** (Eón: corredor + `viaje-valle.js`) — cero conflictos de código con #50.
3. **Claude B:** conecta `comun/ui/valle-hud.js`, `arte-barrios-valle.json` y `acto1-valle.json` sobre `B‑R1` (mundo único del motor) usando el Centro canónico `mundo/valle/ciudad/` (`V<col>_<fila>`).
4. **Eón:** X‑1 (`E‑F3‑1`) ciclorrutas completas del Centro y Las Palmas + cotejo 20 puntos OSM (`E‑F3‑2`) + cifras CPU 4× (`E‑F3‑4`).
