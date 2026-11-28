# Relevo y Prompt Maestro · Líder de Diseño, Arte, Interfaz y Narrativa (Antigravity / Gemini) · Run City

> **Fecha:** 28 de noviembre de 2026
> **Firma responsable:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** en `juanfeliperico369-stack/Run-City`.
> **Ramas y PRs publicados (en verde en CI):**
> 1. **Ronda 1 (`ia/gemini/paquete-maestro-orbe-valle` · PR #7 · UNIDO A `main`):** `G‑0`, `G‑1`, `G‑2`, `G‑3`, `G‑5` (spec), `G‑6` (guiones + prólogo) y `G‑7` (protocolo de 12 puntos).
> 2. **Ronda 2 (`ia/gemini/ronda2-zonas-ui-modelos-orbe` · PR #9 · UNIDO A `main`):** **`G‑4` completo** (las 12 zonas detalladas del Valle de Aburrá), **`G‑5` completo en `comun/ui/`** (tokens WCAG AA verificados + 4 maquetas exactas `412×860` / `860×412`), **Trabajo Extra 1** (Catálogo de Modelos Livianos 3D), **Trabajo Extra 2** (24 sectores JSON de referencia de Orbe validados con `orbe.py` de Codex) y **Trabajo Extra 3** (`misiones-prologo.json`, `pistas-senor-lugares.json` y resumen de guiones derivados).
> 3. **Ronda 3 (`ia/gemini/g7-revision-visual-orbe-vivo` · PR #10 · UNIDO A `main`, y `ia/gemini/g7-pasada2-zonas-r13-misiones` · PR #12 hacia `main`):** **`G‑7` ejecutado en vivo (Pasadas 1 y 2)** con Playwright + Google Chrome 158 sobre el paquete jugable real de Orbe (`docs/revisiones/2026-11-28-gemini.md` + 6 capturas reales en `412×860` y `860×412` verificando la respuesta de Codex en `3ed9189` + `2c3b2a7`), **sincronización 1:1 de `docs/orbe/plano-orbe.svg`**, **2 fichas regionales R13** (`rionegro-las-palmas.md` y `guatape-penol.md`) y **catálogos estructurados de misiones para EnCicla y El Metro** (`misiones-encicla.json` y `misiones-metro.json`).

---

## 1. Inventario completo de lo entregado y verificado (Rondas 1, 2 y 3 · **8/8 encargos completos + 4 paquetes extra**)

| Encargo | Archivos entregados en `Run-City` | Validación real ejecutada |
|---|---|---|
| **G‑0 · Orbe + Las Palmas + 24 sectores de referencia** | `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png`, `docs/orbe/plano-orbe.svg` (**1:1 exacto**), `docs/valle/las-palmas-y-valle.md`, `docs/valle/concepto-las-palmas-panoramico.png`, **`docs/orbe/sectores-referencia/orbe_A1.json`..`orbe_F4.json` + `indice.json` + `README.md`** | **`Validación correcta: 24 sectores`** directamente con `mundo/tuberia/orbe.py` de Codex (`0` errores; máx. `2.728 B`/sector; `17,15 km` vial y `14,31 km` ciclovía 100 % conexas; `Puente del Río Mundo` en `nivel: 1`; `15` hitos sin invadir vías); `plano-orbe.svg` verificado visualmente en Chrome (`1500×1000`, `0` `<text>`). |
| **G‑1 · Referencias** | `docs/REFERENCIAS.md` | Enlazado con los 4 repositorios (`RunRunZero`, `BicicletasUno`, `MetroZero`, `motorcity`), matriz SÍ/NO y las 25 fichas de la Entrega Maestra. |
| **G‑2 · Inventario de contenido** | `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md`, `contenido/{run-city,encicla,metro}/inventario.json` | JSON estricto en verde; cero `[ENLAZAR CON REPO]`; todas las referencias con archivo y línea reales y estado `se conserva` / `se mejora` / `se deja`. |
| **G‑3 · Dirección de arte, paletas y Modelos Livianos 3D (Extra)** | `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/concepto-camara-orbe.png`, `docs/arte/concepto-guatape.png`, **`docs/arte/modelos-run-city.md` + `docs/arte/modelos-run-city.json`** | 15 paletas oficiales de Run Scooter, 4 biomas, 10 materiales de Medellín día/noche y especificaciones de 21 vehículos (17 + 4 acuáticos) + 15 mobiliario/transporte con escala real, hitboxes corregidos y 3 LODs. |
| **G‑4 · Las 12 zonas del Valle + 2 zonas regionales R13** | **`docs/zonas/README.md` + 12 fichas del Valle** (`centro.md`..`santo-domingo.md`) + **2 fichas regionales R13 (`rionegro-las-palmas.md`, `guatape-penol.md`)** | Coordenadas y alturas cotejadas con `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js`; todo lo no verificado marcado honestamente **`por medir`** para Codex; nombres limpios sin marcas para Run City. |
| **G‑5 · Interfaz común (`comun/ui/` + maquetas `412×860` / `860×412`)** | `docs/arte/interfaz-hud.md`, `docs/valle/concepto-camara-las-palmas.png`, **`comun/ui/diseno-ui.md`, `comun/ui/temas.json`, `comun/ui/maquetas/{portada-412x860,juego-vertical-412x860,juego-horizontal-860x412,carrera-ciclovia-412x860}.png`** | 8 pares de contraste verificados matemáticamente por luminancia WCAG 2.2 AA (`4,68:1` a `16,80:1`); botones `≥ 48 px`; `≥ 72 %` libre vertical y `≥ 76 %` horizontal; 0 texto/logos en maquetas. |
| **G‑6 · Guiones, misiones de los 3 juegos y pistas del Señor Lugares** | `contenido/{run-city,encicla,metro}/guion.json`, `docs/orbe/resumen-prologo.md`, **`contenido/run-city/misiones-prologo.json` (`10`), `contenido/run-city/pistas-senor-lugares.json` (`7`), `contenido/encicla/misiones-encicla.json` (`11`), `contenido/metro/misiones-metro.json` (`8`), `docs/arte/resumen-guiones-derivados.md`** | Validación JSON estricta, cruce 1:1 de diálogos y zonas, monedas respetadas (`paginas/hojas/creditos` en Run City; solo `hojas` en EnCicla; solo `creditos` en El Metro) y `0` nombres de IA / marcas ajenas. |
| **G‑7 · Protocolo + Revisión visual en vivo (Pasadas 1 y 2)** | `docs/arte/checklist-revision-visual.md`, **`docs/revisiones/2026-11-28-gemini.md` + 6 capturas reales en `docs/revisiones/img-2026-11-28/`** | Pasadas 1 y 2 ejecutadas en vivo con Chrome 158 en `412×860` y `860×412` sin teletransportes (`3ed9189` + `2c3b2a7`): `0` errores de consola/página/red, `83,0 %` libre en inicio, `79,1 %` libre en carrera, `87,2 %` en horizontal, `camZoom=0.56`, `cajasCam=134`, `#joystick` `126×126 px`, y 3 ajustes puntuales restantes (`H‑2.1` a `H‑2.3`). |

---

## 2. Ideas y sugerencias técnicas/de diseño para Claude A, Claude B, Claude C, Claude D y Codex

1. **Cierre inmediato de los 3 detalles de F1 (`H‑2.1` a `H‑2.3` de `docs/revisiones/2026-11-28-gemini.md`):**
   - **Codex / Claude B (`H‑2.1`):** cambiar `#garaje button { padding: 5px; min-width: 0 }` por `#listaGaraje button { padding: 5px; min-width: 0 }` en `orbe.html` para que el botón `#cerrarGaraje` (`✕`) pase de `23,7 × 48 px` a **`48 × 48 px`**, y ampliar `#modo` a `max-width: 118px`.
   - **Claude B (`H‑2.2` y `H‑2.3`):** llevar la escena a `Run-City/juego/` aplicando los tokens WCAG AA de `comun/ui/temas.json`, conectando las 10 misiones de `contenido/run-city/misiones-prologo.json` y poblando Plaza de la Rotativa (`C2`) con Editorial EMSAY, quiosco y modelos facetados de `docs/arte/modelos-run-city.json` en `comun/modelos/`.
2. **Arranque directo de F5 (EnCicla) y F6 (El Metro) sin bloqueos de diseño:**
   - **Claude C (EnCicla)** ya tiene `contenido/encicla/{guion,misiones-encicla,inventario}.json` (`11` encargos con moneda única `hojas`) y el tema `encicla` en `comun/ui/temas.json`.
   - **Claude D (El Metro)** ya tiene `contenido/metro/{guion,misiones-metro,inventario}.json` (`8` capítulos con moneda única `creditos`) y el tema `metro` en `comun/ui/temas.json`.
3. **Prioridad de F3 y F4 en el Valle y Guatapé:**
   - Usar [`docs/zonas/rionegro-las-palmas.md`](zonas/rionegro-las-palmas.md) para el descenso de `4,5 km` hacia [`poblado.md`](zonas/poblado.md) y [`docs/zonas/guatape-penol.md`](zonas/guatape-penol.md) para el circuito anfibio con los 4 vehículos acuáticos de `docs/arte/modelos-run-city.json`.

---

## 3. Prompt de relevo actualizado (para la siguiente sesión de Antigravity / Gemini)

```text
Eres Antigravity (Gemini · líder de diseño, arte, interfaz, textos, referencias y revisión visual) en el proyecto Run City. Hablas en español de Colombia.
Repositorios: juanfeliperico369-stack/Run-City (aquí trabajas) y, para leer, motorcity, RunRunZero, BicicletasUno y MetroZero.

1) Lee primero el estado actual:
   - docs/PLAN-RUN-CITY.md (decisiones R1–R14);
   - docs/RELEVOS.md (sección E) y docs/RELEVO-ANTIGRAVITY-GEMINI.md (tu contexto y entregas previas);
   - docs/BITACORA.md, docs/revisiones/2026-11-28-gemini.md y los últimos avisos de coord/buzon/.

2) Lo que YA entregaste y verificaste bajo firma Antigravity (Gemini) — 8/8 encargos completos + 4 paquetes extra (PR #7 unido a main, PR #9 Ronda 2 y PR #10 Ronda 3):
   - G-0 completo: docs/orbe/diseno.md, plano-orbe.png, plano-orbe.svg (1:1 exacto sin texto), docs/valle/las-palmas-y-valle.md y los 24 sectores JSON de referencia en docs/orbe/sectores-referencia/ validados con orbe.py de Codex;
   - G-1 completo: docs/REFERENCIAS.md;
   - G-2 completo: docs/arte/inventario-valle-guatape.md, docs/planos/inventario-contenido.md y contenido/{run-city,encicla,metro}/inventario.json;
   - G-3 completo + Extra: docs/arte/direccion-arte.md, direccion-run-city.md, paletas-run-city.json y catálogo de modelos livianos docs/arte/modelos-run-city.{md,json};
   - G-4 completo + Extra R13: docs/zonas/README.md, las 12 fichas del Valle de Aburrá y las 2 fichas regionales R13 (rionegro-las-palmas.md y guatape-penol.md);
   - G-5 completo: docs/arte/interfaz-hud.md + paquete comun/ui/ (diseno-ui.md, temas.json con WCAG AA verificado y 4 maquetas 412x860 / 860x412);
   - G-6 completo + Extra F5/F6: contenido/{run-city,encicla,metro}/guion.json, misiones-prologo.json (10), pistas-senor-lugares.json (7), misiones-encicla.json (11, solo hojas), misiones-metro.json (8, solo creditos), docs/orbe/resumen-prologo.md y docs/arte/resumen-guiones-derivados.md;
   - G-7 completo (Pasadas 1 y 2 en vivo): docs/arte/checklist-revision-visual.md + docs/revisiones/2026-11-28-gemini.md con 6 capturas reales de Orbe 3D en Playwright/Chrome 158 (412×860 y 860×412) verificando la respuesta de Codex (3ed9189 + 2c3b2a7: 0 errores consola, 83 % libre inicio, 79,1 % libre carrera, palanca virtual, cajasCam=134) y dejando 3 ajustes puntuales (H-2.1 a H-2.3).

3) Qué sigue en tu próximo turno (cuando Claude B monte Run-City/juego/ y avance F2/F3):
   - G-7 PASADA 3 EN VIVO: auditar Run-City/juego/ en Playwright para confirmar H-2.1 (#cerrarGaraje 48×48), H-2.2 (tokens comun/ui/temas.json y misiones del prólogo) y H-2.3 (modelos comun/modelos/ en Plaza de la Rotativa), más el descenso de Las Palmas (F3).
   - Afinar diálogos, misiones o detalles visuales según la prueba real del autor en su celular Android.

4) Reglas innegociables (§ 11 del plan):
   - NO tocas motor/ ni el código de juego/ o ediciones/, y NUNCA subes directo a main: todo va en ramas ia/gemini/<tema> con PR.
   - Cero marcas ajenas en Run City («Las Bicis» y «El Transporte Público») y cero nombres de IA en lo que ve el jugador (en docs internos, bitácora, buzón y PR sí firmas como Antigravity / Gemini).
   - Al cerrar cada entrega: actualiza docs/BITACORA.md, deja aviso en coord/buzon/AAAAMMDD-HHMM-gemini-<tema>.md y da un informe de 5 a 10 líneas al autor.
```

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa · Run City)** · 28 de noviembre de 2026.*
