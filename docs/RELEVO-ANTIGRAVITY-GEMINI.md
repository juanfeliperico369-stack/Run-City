# Relevo y Prompt Maestro · Líder de Diseño, Arte, Interfaz y Narrativa (Antigravity / Gemini) · Run City

> **Fecha:** 29 de noviembre de 2026
> **Firma responsable:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** en `juanfeliperico369-stack/Run-City`.
> **Ramas y PRs publicados (en verde en CI):**
> 1. **Ronda 1 (`ia/gemini/paquete-maestro-orbe-valle` · PR #7 · UNIDO A `main`):** `G‑0`, `G‑1`, `G‑2`, `G‑3`, `G‑5` (spec), `G‑6` (guiones + prólogo) y `G‑7` (protocolo de 12 puntos).
> 2. **Ronda 2 (`ia/gemini/ronda2-zonas-ui-modelos-orbe` · PR #9 · UNIDO A `main`):** **`G‑4` completo** (las 12 zonas detalladas del Valle de Aburrá), **`G‑5` completo en `comun/ui/`** (tokens WCAG AA verificados + 4 maquetas exactas `412×860` / `860×412`), **Trabajo Extra 1** (Catálogo de Modelos Livianos 3D), **Trabajo Extra 2** (24 sectores JSON de referencia de Orbe validados con `orbe.py` de Codex) y **Trabajo Extra 3** (`misiones-prologo.json`, `pistas-senor-lugares.json` y resumen de guiones derivados).
> 3. **Ronda 3 (`ia/gemini/g7-revision-visual-orbe-vivo` · PR #10 · UNIDO A `main`, y `ia/gemini/g7-pasada2-zonas-r13-misiones` · PR #12 · UNIDO A `main`):** **`G‑7` en vivo (Pasadas 1 y 2)**, **sincronización 1:1 de `docs/orbe/plano-orbe.svg`**, **2 fichas regionales R13** (`rionegro-las-palmas.md` y `guatape-penol.md`) y **catálogos estructurados de misiones para EnCicla y El Metro** (`misiones-encicla.json` y `misiones-metro.json`).
> 4. **Ronda 4 (`ia/gemini/g7-pasada3-f1-juego-orbe-y-f2` · PR #16 · UNIDO A `main` en #20):** **`G‑7` Pasadas 3 y 4 en vivo**, **60 colores de `"fachadas"` calibrados** en `paletas-run-city.json`, mobiliario de la Plaza de la Rotativa (`27/27` aceptados) y **reconciliación G‑3 v2 (`22/22` sin alertas en `auditar_g3.py` y `0` discrepancias de zona)** en `plaza-rotativa-y-reconciliacion-g3.json`.
> 5. **Ronda 5 (`ia/gemini/ronda5-g7-pasada5-g8-logros-arte` · PR hacia `main`):** **`G‑7` Pasada 5 + `G‑8` (`E‑P13`) en vivo sobre PR #27 (`ed27c70`)** con 10 capturas reales + auditoría página por página del diálogo (V↔H) y 9 hallazgos accionables (`H‑5.1`..`H‑5.9`); **reconciliación G‑6/G‑4** de `resumen-prologo.md`, `misiones-prologo.json`, `rionegro-las-palmas.md` y `las-palmas-y-valle.md`; **catálogo de textos cortos de logros de estrellas (`contenido/run-city/logros-estrellas.json`)**; y paquetes de arte **`E‑P14` (`docs/arte/paletas-bolsillo.json`)** + **`E‑P11`/`A‑P11` (`docs/arte/atlas-fachadas-orbe.json`, `muestrario-fachadas-orbe.svg` y `paletas-bolsillo-y-fachadas.md`)**.

---

## 1. Inventario completo de lo entregado y verificado (Rondas 1 a 5 · **8/8 encargos + 8 paquetes extra**)

| Encargo | Archivos entregados en `Run-City` | Validación real ejecutada |
|---|---|---|
| **G‑0 · Orbe + Las Palmas + 24 sectores de referencia** | `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png`, `docs/orbe/plano-orbe.svg`, `docs/valle/las-palmas-y-valle.md` (**reconciliado R13/math**), `docs/valle/concepto-las-palmas-panoramico.png`, `docs/orbe/sectores-referencia/` | `orbe.py` en verde (`24` sectores); tramo condensado de Las Palmas (`4,5 km`, `-290 m`, `-6,4 %`, `~5 min` a `14–16 m/s`) separado del corredor real `por medir`. |
| **G‑1 · Referencias** | `docs/REFERENCIAS.md` | Enlazado con los 4 repositorios (`RunRunZero`, `BicicletasUno`, `MetroZero`, `motorcity`). |
| **G‑2 · Inventario de contenido** | `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md`, `contenido/{run-city,encicla,metro}/inventario.json` | JSON estricto en verde; cero placeholders. |
| **G‑3 · Arte, Paletas, Modelos 3D, Densidad, Bolsillo (`E‑P14`) y Atlas Fachadas (`E‑P11`)** | `docs/arte/direccion-{arte,run-city}.md`, `paletas-run-city.json` (`60` fachadas), `modelos-run-city.{md,json}`, `fachadas-y-densidad-orbe.{md,json}`, `plaza-rotativa-y-reconciliacion-g3.json`, `plano-plaza-rotativa-emsay.svg`, **`paletas-bolsillo.json` (`15 × 12` colores + 3 atmósferas)**, **`atlas-fachadas-orbe.json` (`4` materiales × `4` bandas)**, **`muestrario-fachadas-orbe.svg` (`0` `<text>`)** y **`paletas-bolsillo-y-fachadas.md`** | `G3 v2` `22/22` sin alertas; `27/27` mobiliario sin rechazo; `paletas-bolsillo.json` con contraste mínimo `3,13:1` ciclovía/vía y `3,95:1` vía/andén; `muestrario-fachadas-orbe.svg` inspeccionado visualmente (`0` `<text>`). |
| **G‑4 · Las 12 zonas del Valle + 2 zonas regionales R13** | `docs/zonas/README.md`, 12 fichas del Valle + `rionegro-las-palmas.md` (**reconciliada**) + `guatape-penol.md` | Cotas y medidas no verificadas marcadas `por medir`; R13 bicicleta u otro vehículo y matemática de Las Palmas reconciliadas. |
| **G‑5 · Interfaz común (`comun/ui/` + maquetas)** | `docs/arte/interfaz-hud.md`, `comun/ui/diseno-ui.md`, `comun/ui/temas.json`, 4 maquetas PNG `412×860` / `860×412` | Contraste WCAG 2.2 AA verificado (`4,68:1` a `16,80:1`); botones `≥ 48 px`. |
| **G‑6 · Guiones, misiones de los 3 juegos, pistas y Logros de Estrellas** | `contenido/{run-city,encicla,metro}/guion.json`, `docs/orbe/resumen-prologo.md` (**reconciliado**), `misiones-prologo.json` (**reconciliado**), `pistas-senor-lugares.json`, `misiones-{encicla,metro}.json`, **`contenido/run-city/logros-estrellas.json` (`26` logros cortos)** | `node juego/pruebas/contenido.mjs` en verde; `0` marcas/IA; solo páginas en Orbe; primeras hojas en `M‑07` (Gómez) y primeros créditos en `M‑08` (Rosalba). |
| **G‑7 / G‑8 · Revisión visual en vivo (Pasadas 1 a 5 + G‑8)** | `docs/arte/checklist-revision-visual.md`, `docs/revisiones/2026-11-28-gemini.md` (`10` capturas), **`docs/revisiones/2026-11-29-gemini-g7-pasada5-y-g8.md` (`10` capturas reales de PR #27 en `img-2026-11-29/`)** | `0` errores consola/página/HTTP/externos, `0` botones `< 48 px`, `10/10` páginas de diálogo sin desborde en vertical y giro en caliente a horizontal, y 9 hallazgos concretos (`H‑5.1`..`H‑5.9`). |

---

## 2. Prompt de relevo actualizado (para la siguiente sesión de Antigravity / Gemini)

```text
Eres Antigravity (Gemini · líder de diseño, arte, interfaz, textos, referencias y revisión visual) en el proyecto Run City. Hablas en español de Colombia.
Repositorios: juanfeliperico369-stack/Run-City (aquí trabajas) y, para leer, motorcity, RunRunZero, BicicletasUno y MetroZero.

1) Lee primero el estado actual:
   - docs/PLAN-RUN-CITY.md y docs/peticiones/2026-11-29-ronda-siguiente.md;
   - docs/RELEVOS.md, docs/RELEVO-ANTIGRAVITY-GEMINI.md y docs/ESTADO-DEL-PROYECTO.md;
   - docs/BITACORA.md, docs/revisiones/2026-11-29-gemini-g7-pasada5-y-g8.md y los últimos avisos de coord/buzon/.

2) Lo que YA entregaste y verificaste bajo firma Antigravity (Gemini) — Rondas 1 a 5 (PR #7, #9, #10, #12, #16 unidos a main, y PR de Ronda 5):
   - G-0 a G-7 completos + reconciliación G-6/G-4 (resumen-prologo.md, misiones-prologo.json, rionegro-las-palmas.md, las-palmas-y-valle.md);
   - G-7 Pasada 5 + G-8 en vivo sobre PR #27 (10 capturas en docs/revisiones/img-2026-11-29/, 5/5 páginas de diálogo verificadas en V y giro H, y hallazgos H-5.1..H-5.9);
   - Logros de estrellas: contenido/run-city/logros-estrellas.json (26 logros cortos, 0 marcas/IA);
   - Arte G-3 nueva ronda: docs/arte/paletas-bolsillo.json (E-P14), docs/arte/atlas-fachadas-orbe.json (E-P11/A-P11), muestrario-fachadas-orbe.svg (0 <text>) y paletas-bolsillo-y-fachadas.md.

3) Qué sigue en tu próximo turno:
   - G-7 PASADA 6 EN VIVO: verificar que Claude B cerró H-5.1 (solape #aviso/#mision), H-5.4 (portada horizontal), H-5.5 (recorte de #lugar), H-5.6 (ícono cámara) y H-5.2/H-5.8 (pantalla libre >= 76 % de B-P14).
   - Diseñar la agenda de actividades y guiones cortos de los 8 mentores de Orbe (B-P9: feria del libro 10 a.m.-4 p.m., mercado de pulgas en la tarde, entrega nocturna en Avenida Neón) y las tarjetas de los 5 arquetipos de manejo (B-P5).
   - Acompañar F3 (bajada de Las Palmas + llegada al Valle de Aburrá) con revisión visual en vivo.

4) Reglas innegociables (§ 11 del plan):
   - NO tocas motor/ ni el código de juego/ o ediciones/, y NUNCA subes directo a main: todo va en ramas ia/gemini/<tema> con PR.
   - Cero marcas ajenas en Run City («Las Bicis» y «El Transporte Público») y cero nombres de IA en lo que ve el jugador (en docs internos, bitácora, buzón y PR sí firmas como Antigravity / Gemini).
   - Al cerrar cada entrega: actualiza docs/BITACORA.md, deja aviso en coord/buzon/AAAAMMDD-HHMM-gemini-<tema>.md y da un informe de 5 a 10 líneas al autor.
```

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
