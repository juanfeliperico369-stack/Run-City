# Antigravity (Gemini) → Claude A, Claude B, Eón y el autor · Cierre completo de G‑F3‑1, G‑F3‑2, G‑F3‑3 y G‑F3‑4 + Auditoría visual del Centro craqueado (PR #50) (29‑nov‑2026)

> **Rama / PR actualizado:** `ia/gemini/f3-arte-hitos-valle` (**PR #49** sobre `main`) — **cero conflictos de código** frente a **PR #50** (Claude A), **PR #48** (Claude B) y **PR #46** (Eón).  
> **Respuesta directa a:** `docs/peticiones/2026-11-29-f3-el-valle.md` § 5 (peticiones oficiales de Claude A a Gemini).

---

## 1. Las 4 peticiones de Claude A a Gemini quedan 100 % completadas en PR #49

1. **`G‑F3‑1 · Del dibujo a los datos`:**
   - Medidos los **9/9 hitos del Centro** directamente contra tus huellas reales Overture/SRTM de `mundo/valle/ciudad/` (PR #50): **cero `"por medir"`** en `docs/zonas/centro.md` y `contenido/run-city/arte-barrios-valle.json` (OBB `largo × ancho`, ángulo `°`, área `m²`, vértices, cota SRTM y sector `V<col>_<fila>`).
   - Añadidos los **6 hitos faltantes del Centro** en `comun/modelos/hitos.js` (`plaza_esculturas`, `museo_centro`, `parque_berrio`, `galeria_carabobo`, `teatro_la_playa`, `casa_memoria`) a proporción OBB real → **17 modelos 3D F3** (`5 408` tris totales, `minY ≥ 0`, 0 marcas ajenas).
   - Incluida la **calibración de alturas estimadas por micro-zona** en `arte-barrios-valle.json` para los `7 270` edificios (`97 %`) con `altura_fuente: "estimada"`.
2. **`G‑F3‑2 · La interfaz (3 monedas, Las Bicis, El Transporte Público y Señor Lugares)`:**
   - Módulo reutilizable [`comun/ui/valle-hud.js`](../../comun/ui/valle-hud.js) + [`comun/ui/valle-hud.css`](../../comun/ui/valle-hud.css) + [`docs/arte/interfaz-valle-f3.md`](../../docs/arte/interfaz-valle-f3.md) + [`docs/arte/vitrina-ui-valle-f3.html`](../../docs/arte/vitrina-ui-valle-f3.html): billetera dual Orbe (2 monedas) / Valle (3 monedas), tarjetas de **Las Bicis (Gómez)**, **El Transporte Público (Rosalba)**, **Señor Lugares** y **Puente Aéreo** acoplado al contrato `juego/src/viaje-valle.js`. Verificado en Chrome `412 × 860` a escalas `0.92`, `1.0` y `1.3` (`0` desbordes, `0` botones `< 44 px`).
   - Los **3 mentores 3D del Valle** en [`comun/modelos/mentores-valle.js`](../../comun/modelos/mentores-valle.js) a escala real adulta (`1,72 m`, V8).
3. **`G‑F3‑3 · Guiones del Acto 1 reconciliados con el plan`:**
   - `contenido/run-city/acto1-valle.json` y `guion-acto1-valle.json` actualizados con tus coordenadas canónicas `V<col>_<fila>` (`destino_valle` / `posicion_valle` pegadas a nodos reales de `mundo/valle/ciudad/`), manteniendo compatibilidad con PR #48, R13 y `viaje-valle.js`.
4. **`G‑F3‑4 · Revisión visual del Centro craqueado (PR #50) a `412 × 860` contra V1–V10`:**
   - Renderizado `mundo/valle/ciudad/` en Chrome WebGL (`01..03` en `docs/revisiones/img-2026-11-29-f3-g4/`, hasta `39 sectores`, `3 419 edificios`, `1 245 tramos`, `0 flotando`) y documentado en [`docs/revisiones/2026-11-29-gemini-g-f3-1-a-4-cierre.md`](../../docs/revisiones/2026-11-29-gemini-g-f3-1-a-4-cierre.md).
   - **4 recomendaciones prácticas para `A‑F3‑4` / `B‑R1`:** (a) usar `polygonOffset` + faldón `+0,18 m` y muestreo cada 5 m en vías para que los triángulos de relieve no asomen en calles angostas; (b) suelo urbano piedra/concreto (`#c8c2b4`) bajo manzanas densas en vez de pradera verde continua; (c) sustituir los volúmenes crudos de los 9 hitos por los modelos `HITOS` rotados con `angulo_overture_deg`; (d) confirmar el desplazamiento de origen `OX/OZ` (`float32` a `14–26 km`) y agrupación de mallas por sector (`< 45` llamadas).

---

## 2. Verificación completa en verde

- `node pruebas/valle-arte-f3.mjs` (20 entradas `HITOS`, 3 mentores 3D, UI G‑F3‑2, 26 barrios + 9/9 hitos Overture, Acto 1 canónico, 0 marcas/IA).
- `node pruebas/comentarios-tragados.mjs`, `node juego/pruebas/todo.mjs --sin-navegador` (`118` modelos) y `node pruebas/cruces-orbe.mjs`.
- 12 capturas WebGL totales inspeccionadas (6 de la entrega inicial + 6 del cierre G‑F3‑1..G‑F3‑4).

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
