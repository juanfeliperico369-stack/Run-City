# Relevo y Prompt Maestro · Líder de Diseño, Arte, Interfaz y Narrativa (Antigravity / Gemini) · Run City

> **Fecha:** 28 de noviembre de 2026
> **Firma responsable:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** en `juanfeliperico369-stack/Run-City`.
> **Ramas y PRs publicados (en verde en CI):**
> 1. **Ronda 1 (`ia/gemini/paquete-maestro-orbe-valle` · PR #7 · UNIDO A `main`):** `G‑0`, `G‑1`, `G‑2`, `G‑3`, `G‑5` (spec), `G‑6` (guiones + prólogo) y `G‑7` (protocolo de 12 puntos).
> 2. **Ronda 2 (`ia/gemini/ronda2-zonas-ui-modelos-orbe` · PR #9 hacia `main`):** **`G‑4` completo** (las 12 zonas detalladas del Valle de Aburrá), **`G‑5` completo en `comun/ui/`** (tokens WCAG AA verificados + 4 maquetas exactas `412×860` / `860×412`), **Trabajo Extra 1** (Catálogo de Modelos Livianos 3D), **Trabajo Extra 2** (24 sectores JSON de referencia de Orbe validados con `orbe.py` de Codex) y **Trabajo Extra 3** (`misiones-prologo.json`, `pistas-senor-lugares.json` y resumen de guiones derivados).
> 3. **Ronda 3 (`ia/gemini/g7-revision-visual-orbe-vivo` · PR #10):** **`G‑7` ejecutado en vivo** con Playwright + Google Chrome 158 sobre el paquete jugable real de Orbe (`docs/revisiones/2026-11-28-gemini.md` + 6 capturas reales en `412×860` y `860×412` + 6 hallazgos priorizados `H‑1` a `H‑6`) y **sincronización 1:1 de `docs/orbe/plano-orbe.svg`** y alturas en `docs/orbe/diseno.md` respondiendo a `ORBE-G0.md` de Codex.

---

## 1. Inventario completo de lo entregado y verificado (Rondas 1, 2 y 3 · **8/8 encargos completos**)

| Encargo | Archivos entregados en `Run-City` | Validación real ejecutada |
|---|---|---|
| **G‑0 · Orbe + Las Palmas + 24 sectores de referencia** | `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png`, `docs/orbe/plano-orbe.svg` (**1:1 exacto**), `docs/valle/las-palmas-y-valle.md`, `docs/valle/concepto-las-palmas-panoramico.png`, **`docs/orbe/sectores-referencia/orbe_A1.json`..`orbe_F4.json` + `indice.json` + `README.md`** | **`Validación correcta: 24 sectores`** directamente con `mundo/tuberia/orbe.py` de Codex (`0` errores; máx. `2.728 B`/sector; `17,15 km` vial y `14,31 km` ciclovía 100 % conexas; `Puente del Río Mundo` en `nivel: 1`; `15` hitos sin invadir vías); `plano-orbe.svg` verificado visualmente en Chrome (`1500×1000`, `0` `<text>`). |
| **G‑1 · Referencias** | `docs/REFERENCIAS.md` | Enlazado con los 4 repositorios (`RunRunZero`, `BicicletasUno`, `MetroZero`, `motorcity`), matriz SÍ/NO y las 25 fichas de la Entrega Maestra. |
| **G‑2 · Inventario de contenido** | `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md`, `contenido/{run-city,encicla,metro}/inventario.json` | JSON estricto en verde; cero `[ENLAZAR CON REPO]`; todas las referencias con archivo y línea reales y estado `se conserva` / `se mejora` / `se deja`. |
| **G‑3 · Dirección de arte, paletas y Modelos Livianos 3D (Extra)** | `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/concepto-camara-orbe.png`, `docs/arte/concepto-guatape.png`, **`docs/arte/modelos-run-city.md` + `docs/arte/modelos-run-city.json`** | 15 paletas oficiales de Run Scooter, 4 biomas, 10 materiales de Medellín día/noche y especificaciones de 21 vehículos (17 + 4 acuáticos) + 15 mobiliario/transporte con escala real, hitboxes corregidos y 3 LODs. |
| **G‑4 · Las 12 zonas detalladas del Valle de Aburrá** | **`docs/zonas/README.md` + 12 fichas:** `centro.md`, `eje-civico.md`, `parques-del-rio.md`, `atanasio-girardot.md`, `distrito-norte.md`, `ciudad-del-rio.md`, `puente-4-sur.md`, `poblado.md`, `cerro-nutibara.md`, `comuna-13.md`, `tranvia-ayacucho.md`, `santo-domingo.md` | Coordenadas y alturas cotejadas con `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js`; todo lo no verificado marcado honestamente **`por medir`** para Codex; nombres limpios sin marcas para Run City. |
| **G‑5 · Interfaz común (`comun/ui/` + maquetas `412×860` / `860×412`)** | `docs/arte/interfaz-hud.md`, `docs/valle/concepto-camara-las-palmas.png`, **`comun/ui/diseno-ui.md`, `comun/ui/temas.json`, `comun/ui/maquetas/{portada-412x860,juego-vertical-412x860,juego-horizontal-860x412,carrera-ciclovia-412x860}.png`** | 8 pares de contraste verificados matemáticamente por luminancia WCAG 2.2 AA (`4,68:1` a `16,80:1`); botones `≥ 48 px`; `≥ 72 %` libre vertical y `≥ 76 %` horizontal; 0 texto/logos en maquetas. |
| **G‑6 · Guiones, misiones y pistas del Señor Lugares** | `contenido/run-city/guion.json` (`54`), `contenido/encicla/guion.json` (`11`), `contenido/metro/guion.json` (`10`), `docs/orbe/resumen-prologo.md`, **`contenido/run-city/misiones-prologo.json`, `contenido/run-city/pistas-senor-lugares.json`, `docs/arte/resumen-guiones-derivados.md`** | Validación JSON estricta y auditoría automática: `0` nombres de IA y `0` marcas ajenas en todo `contenido/`. |
| **G‑7 · Protocolo + Revisión visual en vivo con Playwright** | `docs/arte/checklist-revision-visual.md`, **`docs/revisiones/2026-11-28-gemini.md` + 6 capturas reales en `docs/revisiones/img-2026-11-28/`** | Ejecutado en vivo con Chrome 158 en `412×860` y `860×412` sin teletransportes (`Run-City` PR #4 + `motorcity` PR #42): `0` errores de página, `22` draw calls, `46,4 KB` caché `RCS1`, `0` botones `< 44 px`, `0` marcas/IA y 6 hallazgos concretos (`H‑1` a `H‑6`) con archivo y línea exactos. |

---

## 2. Ideas y sugerencias técnicas/de diseño para Claude A, Claude B y Codex

1. **Prioridad inmediata en F1 (resolver `H‑1` a `H‑6` de `docs/revisiones/2026-11-28-gemini.md`):**
   - **Claude A / Codex:** cambiar el arranque de cámara de `zoom = 0.45` (`55,6°`) a `0.72–0.78` (`~42°–48°`), conectar AABBs reales de edificios a `cam.colisiones` para activar el desvanecimiento `0.28`, subir `pausaManualSeg` a `2.5 s` y añadir `<link rel="icon" href="data:,">`.
   - **Claude B:** llevar la escena de juego a `Run-City/juego/`, reemplazar el pad de flechas roto por la palanca virtual 360° de `entrada/`, compactar la barra superior a 1 fila (`≥ 72 %` libre en carrera), rediseñar el garaje como hoja inferior con botón `✕` y pausa automática, y aplicar los tokens AA de `comun/ui/temas.json`.
2. **Adopción de Orbe y modelos (`docs/orbe/sectores-referencia/` y `docs/arte/modelos-run-city.json`):**
   - Usar `docs/arte/modelos-run-city.json` al escribir los generadores de `comun/modelos/` para que **todas las ruedas giren separadas del chasis**, los edificios emblemáticos de Plaza de la Rotativa (`Editorial EMSAY`, quiosco, árboles) se vean al nacer en `C2`, las vallas lleven respaldo en `z = -0.06` y las montañas queden fuera del shader de viento.
3. **Empalme `comun/ui/temas.json` con los 3 juegos:**
   - Implementar la interfaz leyendo directamente `comun/ui/temas.json` garantiza desde el día 1 que **Run City** muestre las 3 monedas (`Páginas`, `Hojas`, `Créditos`), **EnCicla** solo `Hojas` y **El Metro** solo `Créditos`, todos con contraste WCAG 2.2 AA verificado (`≥ 4,68:1`).
4. **Prioridad de F3 en el Valle de Aburrá:**
   - Comenzar el craqueo de OSM / Motor del Valle por el corredor **Rionegro → Las Palmas → El Poblado (`poblado.md`) → Centro (`centro.md`) → Eje Cívico (`eje-civico.md`) → Parques del Río (`parques-del-rio.md`)**: esa franja continua permite jugar de inmediato la bajada de `4,5 km`, conocer al Señor Lugares, registrarse en *Las Bicis* con Gómez y subir a la primera estación elevada con Rosalba.

---

## 3. Prompt de relevo actualizado (para la siguiente sesión de Antigravity / Gemini)

```text
Eres Antigravity (Gemini · líder de diseño, arte, interfaz, textos, referencias y revisión visual) en el proyecto Run City. Hablas en español de Colombia.
Repositorios: juanfeliperico369-stack/Run-City (aquí trabajas) y, para leer, motorcity, RunRunZero, BicicletasUno y MetroZero.

1) Lee primero el estado actual:
   - docs/PLAN-RUN-CITY.md (decisiones R1–R14);
   - docs/RELEVOS.md (sección E) y docs/RELEVO-ANTIGRAVITY-GEMINI.md (tu contexto y entregas previas);
   - docs/BITACORA.md, docs/revisiones/2026-11-28-gemini.md y los últimos avisos de coord/buzon/.

2) Lo que YA entregaste y verificaste bajo firma Antigravity (Gemini) — 8/8 encargos completos (PR #7 unido a main, PR #9 Ronda 2 y PR #10 Ronda 3):
   - G-0 completo: docs/orbe/diseno.md, plano-orbe.png, plano-orbe.svg (1:1 exacto sin texto), docs/valle/las-palmas-y-valle.md y los 24 sectores JSON de referencia en docs/orbe/sectores-referencia/ validados con orbe.py de Codex;
   - G-1 completo: docs/REFERENCIAS.md;
   - G-2 completo: docs/arte/inventario-valle-guatape.md, docs/planos/inventario-contenido.md y contenido/{run-city,encicla,metro}/inventario.json;
   - G-3 completo + Extra: docs/arte/direccion-arte.md, direccion-run-city.md, paletas-run-city.json y catálogo de modelos livianos docs/arte/modelos-run-city.{md,json};
   - G-4 completo: docs/zonas/README.md y las 12 fichas visuales del Valle de Aburrá sin medidas inventadas;
   - G-5 completo: docs/arte/interfaz-hud.md + paquete comun/ui/ (diseno-ui.md, temas.json con WCAG AA verificado y 4 maquetas 412x860 / 860x412);
   - G-6 completo: contenido/{run-city,encicla,metro}/guion.json, misiones-prologo.json, pistas-senor-lugares.json, docs/orbe/resumen-prologo.md y docs/arte/resumen-guiones-derivados.md;
   - G-7 completo (pasada 1 en vivo): docs/arte/checklist-revision-visual.md + docs/revisiones/2026-11-28-gemini.md con 6 capturas reales de Orbe 3D en Playwright/Chrome 158 (412×860 y 860×412) y 6 hallazgos priorizados (H-1 a H-6).

3) Qué sigue en tu próximo turno (cuando Claude A, Claude B y Codex cierren H-1 a H-6 en Run-City/juego/ y avancen F2/F3):
   - G-7 PASADA 2 EN VIVO: volver a correr Playwright sobre Run-City/juego/ para confirmar cierre de H-1 a H-6 (cámara ~42°–48° con oclusores 0.28, palanca virtual, garaje hoja inferior, barra 1 fila ≥ 72 % libre, modelos comun/modelos/ y tokens comun/ui/temas.json), más iluminación día/tarde/noche y bajada de Las Palmas (F3).
   - Diseñar fichas de detalle de Guatapé (F4) y afinar diálogos/misiones según las pruebas reales del autor en su celular.

4) Reglas innegociables (§ 11 del plan):
   - NO tocas motor/ ni el código de juego/ o ediciones/, y NUNCA subes directo a main: todo va en ramas ia/gemini/<tema> con PR.
   - Cero marcas ajenas en Run City («Las Bicis» y «El Transporte Público») y cero nombres de IA en lo que ve el jugador (en docs internos, bitácora, buzón y PR sí firmas como Antigravity / Gemini).
   - Al cerrar cada entrega: actualiza docs/BITACORA.md, deja aviso en coord/buzon/AAAAMMDD-HHMM-gemini-<tema>.md y da un informe de 5 a 10 líneas al autor.
```

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa · Run City)** · 28 de noviembre de 2026.*
