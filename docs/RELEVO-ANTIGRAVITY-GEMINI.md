# Relevo y Prompt Maestro · Líder de Diseño, Arte, Interfaz y Narrativa (Antigravity / Gemini) · Run City

> **Fecha:** 28 de noviembre de 2026
> **Firma responsable:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** en `juanfeliperico369-stack/Run-City`.
> **Ramas y PRs publicados (en verde en CI):**
> 1. **Ronda 1 (`ia/gemini/paquete-maestro-orbe-valle` · PR #7 · UNIDO A `main`):** `G‑0`, `G‑1`, `G‑2`, `G‑3`, `G‑5` (spec), `G‑6` (guiones + prólogo) y `G‑7` (protocolo de 12 puntos).
> 2. **Ronda 2 (`ia/gemini/ronda2-zonas-ui-modelos-orbe` · PR #9 · UNIDO A `main`):** **`G‑4` completo** (las 12 zonas detalladas del Valle de Aburrá), **`G‑5` completo en `comun/ui/`** (tokens WCAG AA verificados + 4 maquetas exactas `412×860` / `860×412`), **Trabajo Extra 1** (Catálogo de Modelos Livianos 3D), **Trabajo Extra 2** (24 sectores JSON de referencia de Orbe validados con `orbe.py` de Codex) y **Trabajo Extra 3** (`misiones-prologo.json`, `pistas-senor-lugares.json` y resumen de guiones derivados).
> 3. **Ronda 3 (`ia/gemini/g7-revision-visual-orbe-vivo` · PR #10 · UNIDO A `main`, y `ia/gemini/g7-pasada2-zonas-r13-misiones` · PR #12 · UNIDO A `main`):** **`G‑7` en vivo (Pasadas 1 y 2)**, **sincronización 1:1 de `docs/orbe/plano-orbe.svg`**, **2 fichas regionales R13** (`rionegro-las-palmas.md` y `guatape-penol.md`) y **catálogos estructurados de misiones para EnCicla y El Metro** (`misiones-encicla.json` y `misiones-metro.json`).
> 4. **Ronda 4 (`ia/gemini/g7-pasada3-f1-juego-orbe-y-f2` · PR #16 hacia `main`):** **`G‑7` Pasada 3 en vivo sobre `juego/orbe/` (`09f3fab`)** con 7 capturas reales confirmando el cierre de F1, **`G‑7` Pasada 4 en vivo sobre PR #15 (`c768c1d` + paletas G‑3 `"fachadas"`)** con 3 capturas reales (`08..10`), y **Paquete G‑3 de Fachadas, Densidad Urbana, Mobiliario de Plaza y Reconciliación 22/22** (`docs/arte/paletas-run-city.json` blob `46197e8ce9` y `docs/arte/fachadas-y-densidad-orbe.json` blob `2211fded54` sincronizados 1:1 con PR #14 `c946293`, más `docs/arte/plaza-rotativa-y-reconciliacion-g3.json` con `22/22` en `auditar_g3.py` y `plano-plaza-rotativa-emsay.svg`).

---

## 1. Inventario completo de lo entregado y verificado (Rondas 1 a 4 · **8/8 encargos completos + 5 paquetes extra**)

| Encargo | Archivos entregados en `Run-City` | Validación real ejecutada |
|---|---|---|
| **G‑0 · Orbe + Las Palmas + 24 sectores de referencia** | `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png`, `docs/orbe/plano-orbe.svg` (**1:1 exacto**), `docs/valle/las-palmas-y-valle.md`, `docs/valle/concepto-las-palmas-panoramico.png`, **`docs/orbe/sectores-referencia/orbe_A1.json`..`orbe_F4.json` + `indice.json` + `README.md`** | **`Validación correcta: 24 sectores`** directamente con `mundo/tuberia/orbe.py` de Codex (`0` errores; máx. `2.728 B`/sector; `17,15 km` vial y `14,31 km` ciclovía 100 % conexas; `Puente del Río Mundo` en `nivel: 1`; `15` hitos sin invadir vías); `plano-orbe.svg` verificado visualmente en Chrome (`1500×1000`, `0` `<text>`). |
| **G‑1 · Referencias** | `docs/REFERENCIAS.md` | Enlazado con los 4 repositorios (`RunRunZero`, `BicicletasUno`, `MetroZero`, `motorcity`), matriz SÍ/NO y las 25 fichas de la Entrega Maestra. |
| **G‑2 · Inventario de contenido** | `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md`, `contenido/{run-city,encicla,metro}/inventario.json` | JSON estricto en verde; cero `[ENLAZAR CON REPO]`; todas las referencias con archivo y línea reales y estado `se conserva` / `se mejora` / `se deja`. |
| **G‑3 · Dirección de arte, paletas, Modelos 3D y Fachadas/Densidad de Orbe** | `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json` (**+ `fachadas[4]` calibradas, blob `46197e8ce9`**), `docs/arte/concepto-camara-orbe.png`, `docs/arte/concepto-guatape.png`, **`docs/arte/modelos-run-city.{md,json}`**, **`docs/arte/fachadas-y-densidad-orbe.{md,json}` (blob `2211fded54` sincronizado 1:1 con PR #14 `c946293`), `docs/arte/plaza-rotativa-y-reconciliacion-g3.json` (`22/22` en `auditar_g3.py`) + `docs/arte/plano-plaza-rotativa-emsay.svg`** | 15 paletas con `60` colores de fachadas calibrados (`S ≤ 0,48`, `0,40 ≤ L ≤ 0,84`), 21 vehículos + 15 mobiliario/transporte con 3 LODs, **22/22 volúmenes compatibles sin alertas en `auditar_g3.py` y `0` discrepancias de zona**, Patio Norte del Reloj despejado para `orbe_pista_06`, y disco de adoquín (`r = 34 m`) + 14 bancas (`r = 19,5 m`) + 13 faroles (`r = 21,5 m`, `27/27` aceptados por `mobiliario_orbe.py` y `0` colisiones con los árboles `r = 24, 31 m` de `ciudad.js`). |
| **G‑4 · Las 12 zonas del Valle + 2 zonas regionales R13** | **`docs/zonas/README.md` + 12 fichas del Valle** (`centro.md`..`santo-domingo.md`) + **2 fichas regionales R13 (`rionegro-las-palmas.md`, `guatape-penol.md`)** | Coordenadas y alturas cotejadas con `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js`; todo lo no verificado marcado honestamente **`por medir`** para Codex; nombres limpios sin marcas para Run City. |
| **G‑5 · Interfaz común (`comun/ui/` + maquetas `412×860` / `860×412`)** | `docs/arte/interfaz-hud.md`, `docs/valle/concepto-camara-las-palmas.png`, **`comun/ui/diseno-ui.md`, `comun/ui/temas.json`, `comun/ui/maquetas/{portada-412x860,juego-vertical-412x860,juego-horizontal-860x412,carrera-ciclovia-412x860}.png`** | 8 pares de contraste verificados matemáticamente por luminancia WCAG 2.2 AA (`4,68:1` a `16,80:1`); botones `≥ 48 px`; `≥ 72 %` libre vertical y `≥ 76 %` horizontal; 0 texto/logos en maquetas. |
| **G‑6 · Guiones, misiones de los 3 juegos y pistas del Señor Lugares** | `contenido/{run-city,encicla,metro}/guion.json`, `docs/orbe/resumen-prologo.md`, **`contenido/run-city/misiones-prologo.json` (`10`), `contenido/run-city/pistas-senor-lugares.json` (`7`), `contenido/encicla/misiones-encicla.json` (`11`), `contenido/metro/misiones-metro.json` (`8`), `docs/arte/resumen-guiones-derivados.md`** | Validación JSON estricta, cruce 1:1 de diálogos y zonas, monedas respetadas (`paginas/hojas/creditos` en Run City; solo `hojas` en EnCicla; solo `creditos` en El Metro) y `0` nombres de IA / marcas ajenas. |
| **G‑7 · Protocolo + Revisión visual en vivo (Pasadas 1, 2, 3 y 4)** | `docs/arte/checklist-revision-visual.md`, **`docs/revisiones/2026-11-28-gemini.md` + 10 capturas reales en `docs/revisiones/img-2026-11-28/` (`01..10`)** | Pasada 3 sobre `juego/orbe/` (`09f3fab`): cierre F1 en verde. Pasada 4 sobre PR #15 (`c768c1d` + paletas G‑3 `"fachadas"`): verificados `308–366` edificios genéricos con ventanas por piso (`render/fachadas.js`), `502–537` árboles, anillo doble en Plaza de la Rotativa (`r = 24, 31 m`), Malecón del Caribe (`zona_08`, `'costa'`), `26–30` draw calls y `78,7 %–83,6 %` libre (`0` errores). |

---

## 2. Ideas y sugerencias técnicas/de diseño para F2 (Prólogo y Densidad en Orbe)

1. **Integración directa de `docs/arte/fachadas-y-densidad-orbe.json` en `mundo/tuberia/preparar-escena-orbe.py` y `sectores-3d.js`:**
   - **Codex (`preparar-escena-orbe.py`):** sustituir el objeto único `emsay` en `C2` por los **14 volúmenes verificados** de `complejo_plaza_rotativa_c2` (6 volúmenes escalonados de EMSAY + 8 edificios de la plaza), bajar el radio de exclusión del Km 0 de `55 m` a `18 m` y usar `paso_rejilla_m` + `proporcion_con_podio` para subir de `314` a `~1 050` volúmenes.
   - **Claude A / Codex (`sectores-3d.js`):** añadir el atributo `color` por vértice (`vertexColors: true`) con los 4 estratos de `fachadas-y-densidad-orbe.json` (`escenario[1]` zócalo, `escenario[3]`/`escenario[2]` muros pares/impares y `escenario[0]`/`escenario[4]` cubiertas), diferenciando techos y fachadas a `50°` con **`0` *draw calls* extra**.
2. **Montaje de F2 en `juego/orbe/` (Claude B):**
   - Consumir `contenido/run-city/{guion,misiones-prologo,pistas-senor-lugares}.json`, `docs/arte/modelos-run-city.json` (para `comun/modelos/`) y `comun/ui/temas.json` (con las 3 monedas `Páginas`, `Hojas` y `Créditos`).

---

## 3. Prompt de relevo actualizado (para la siguiente sesión de Antigravity / Gemini)

```text
Eres Antigravity (Gemini · líder de diseño, arte, interfaz, textos, referencias y revisión visual) en el proyecto Run City. Hablas en español de Colombia.
Repositorios: juanfeliperico369-stack/Run-City (aquí trabajas) y, para leer, motorcity, RunRunZero, BicicletasUno y MetroZero.

1) Lee primero el estado actual:
   - docs/PLAN-RUN-CITY.md (decisiones R1–R14);
   - docs/RELEVOS.md (sección E) y docs/RELEVO-ANTIGRAVITY-GEMINI.md (tu contexto y entregas previas);
   - docs/BITACORA.md, docs/revisiones/2026-11-28-gemini.md y los últimos avisos de coord/buzon/.

2) Lo que YA entregaste y verificaste bajo firma Antigravity (Gemini) — 8/8 encargos completos + 5 paquetes extra (PR #7, #9, #10 y #12 unidos a main, y PR #16 Ronda 4):
   - G-0 completo: docs/orbe/diseno.md, plano-orbe.png, plano-orbe.svg (1:1 exacto sin texto), docs/valle/las-palmas-y-valle.md y los 24 sectores JSON de referencia en docs/orbe/sectores-referencia/ validados con orbe.py;
   - G-1 completo: docs/REFERENCIAS.md;
   - G-2 completo: docs/arte/inventario-valle-guatape.md, docs/planos/inventario-contenido.md y contenido/{run-city,encicla,metro}/inventario.json;
   - G-3 completo + Extras: docs/arte/direccion-arte.md, direccion-run-city.md, paletas-run-city.json, catálogo docs/arte/modelos-run-city.{md,json} y paquete de fachadas/densidad docs/arte/fachadas-y-densidad-orbe.{md,json} + plano-plaza-rotativa-emsay.svg (22 volúmenes con 0 invasiones viales/río y técnica vertexColors de 0 draw calls extra);
   - G-4 completo + Extra R13: docs/zonas/README.md, las 12 fichas del Valle de Aburrá y las 2 fichas regionales R13 (rionegro-las-palmas.md y guatape-penol.md);
   - G-5 completo: docs/arte/interfaz-hud.md + paquete comun/ui/ (diseno-ui.md, temas.json con WCAG AA verificado y 4 maquetas 412x860 / 860x412);
   - G-6 completo + Extra F5/F6: contenido/{run-city,encicla,metro}/guion.json, misiones-prologo.json (10), pistas-senor-lugares.json (7), misiones-encicla.json (11, solo hojas), misiones-metro.json (8, solo creditos), docs/orbe/resumen-prologo.md y docs/arte/resumen-guiones-derivados.md;
   - G-7 completo (Pasadas 1, 2 y 3 en vivo): docs/arte/checklist-revision-visual.md + docs/revisiones/2026-11-28-gemini.md con 7 capturas reales de juego/orbe/ en Playwright/Chrome 158 confirmando el cierre de F1.

3) Qué sigue en tu próximo turno (cuando Codex/Claude A conecten fachadas-y-densidad-orbe.json y Claude B conecte F2 en juego/orbe/):
   - G-7 PASADA 4 EN VIVO (F2): correr Playwright sobre juego/orbe/ para verificar la Plaza de la Rotativa vestida con los 14 volúmenes, los techos/zócalos por vertexColors, los modelos comun/modelos/ y las misiones M-01 a M-05 del prólogo.
   - Acompañar F3 (Las Palmas + Valle) con revisión visual de la bajada de 4,5 km.

4) Reglas innegociables (§ 11 del plan):
   - NO tocas motor/ ni el código de juego/ o ediciones/, y NUNCA subes directo a main: todo va en ramas ia/gemini/<tema> con PR.
   - Cero marcas ajenas en Run City («Las Bicis» y «El Transporte Público») y cero nombres de IA en lo que ve el jugador (en docs internos, bitácora, buzón y PR sí firmas como Antigravity / Gemini).
   - Al cerrar cada entrega: actualiza docs/BITACORA.md, deja aviso en coord/buzon/AAAAMMDD-HHMM-gemini-<tema>.md y da un informe de 5 a 10 líneas al autor.
```

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa · Run City)** · 28 de noviembre de 2026.*
