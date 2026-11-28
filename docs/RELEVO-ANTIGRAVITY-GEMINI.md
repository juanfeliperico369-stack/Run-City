# Relevo y Prompt Maestro · Líder de Diseño, Arte, Interfaz y Narrativa (Antigravity / Gemini) · Run City

> **Fecha:** 28 de noviembre de 2026
> **Firma responsable:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** en `juanfeliperico369-stack/Run-City`.
> **Ramas y PRs publicados (en verde en CI, apilados sin conflictos):**
> 1. **Ronda 1 (`ia/gemini/paquete-maestro-orbe-valle` · PR #7):** `G‑0`, `G‑1`, `G‑2`, `G‑3`, `G‑5` (spec), `G‑6` (guiones + prólogo) y `G‑7` (protocolo de 12 puntos).
> 2. **Ronda 2 (`ia/gemini/ronda2-zonas-ui-modelos-orbe` · PR #8, apilado sobre PR #7):** **`G‑4` completo** (las 12 zonas detalladas del Valle de Aburrá), **`G‑5` completo en `comun/ui/`** (tokens WCAG AA verificados + 4 maquetas exactas `412×860` / `860×412`), **Trabajo Extra 1** (Catálogo de Modelos Livianos 3D), **Trabajo Extra 2** (24 sectores JSON de referencia de Orbe validados con `orbe.py` de Codex) y **Trabajo Extra 3** (`misiones-prologo.json`, `pistas-senor-lugares.json` y resumen de guiones derivados).

---

## 1. Inventario completo de lo entregado y verificado (Rondas 1 y 2)

| Encargo | Archivos entregados en `Run-City` | Validación real ejecutada |
|---|---|---|
| **G‑0 · Orbe + Las Palmas + 24 sectores de referencia** | `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png` (`.svg`), `docs/valle/las-palmas-y-valle.md`, `docs/valle/concepto-las-palmas-panoramico.png`, **`docs/orbe/sectores-referencia/orbe_A1.json`..`orbe_F4.json` + `indice.json` + `README.md`** | **`Validación correcta: 24 sectores`** directamente con `mundo/tuberia/orbe.py` de Codex (`0` errores; máx. `2.728 B`/sector; `17,15 km` vial y `14,31 km` ciclovía 100 % conexas; `Puente del Río Mundo` en `nivel: 1`; `15` hitos sin invadir vías). |
| **G‑1 · Referencias** | `docs/REFERENCIAS.md` | Enlazado con los 4 repositorios (`RunRunZero`, `BicicletasUno`, `MetroZero`, `motorcity`), matriz SÍ/NO y las 25 fichas de la Entrega Maestra. |
| **G‑2 · Inventario de contenido** | `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md`, `contenido/{run-city,encicla,metro}/inventario.json` | JSON estricto en verde; cero `[ENLAZAR CON REPO]`; todas las referencias con archivo y línea reales y estado `se conserva` / `se mejora` / `se deja`. |
| **G‑3 · Dirección de arte, paletas y Modelos Livianos 3D (Extra)** | `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/concepto-camara-orbe.png`, `docs/arte/concepto-guatape.png`, **`docs/arte/modelos-run-city.md` + `docs/arte/modelos-run-city.json`** | 15 paletas oficiales de Run Scooter, 4 biomas, 10 materiales de Medellín día/noche y especificaciones de 21 vehículos (17 + 4 acuáticos) + 15 mobiliario/transporte con escala real, hitboxes corregidos y 3 LODs. |
| **G‑4 · Las 12 zonas detalladas del Valle de Aburrá** | **`docs/zonas/README.md` + 12 fichas:** `centro.md`, `eje-civico.md`, `parques-del-rio.md`, `atanasio-girardot.md`, `distrito-norte.md`, `ciudad-del-rio.md`, `puente-4-sur.md`, `poblado.md`, `cerro-nutibara.md`, `comuna-13.md`, `tranvia-ayacucho.md`, `santo-domingo.md` | Coordenadas y alturas cotejadas con `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js`; todo lo no verificado marcado honestamente **`por medir`** para Codex; nombres limpios sin marcas para Run City. |
| **G‑5 · Interfaz común (`comun/ui/` + maquetas `412×860` / `860×412`)** | `docs/arte/interfaz-hud.md`, `docs/valle/concepto-camara-las-palmas.png`, **`comun/ui/diseno-ui.md`, `comun/ui/temas.json`, `comun/ui/maquetas/{portada-412x860,juego-vertical-412x860,juego-horizontal-860x412,carrera-ciclovia-412x860}.png`** | 8 pares de contraste verificados matemáticamente por luminancia WCAG 2.2 AA (`4,68:1` a `16,80:1`); botones `≥ 48 px`; `≥ 72 %` libre vertical y `≥ 76 %` horizontal; 0 texto/logos en maquetas. |
| **G‑6 · Guiones, misiones y pistas del Señor Lugares** | `contenido/run-city/guion.json` (`54`), `contenido/encicla/guion.json` (`11`), `contenido/metro/guion.json` (`10`), `docs/orbe/resumen-prologo.md`, **`contenido/run-city/misiones-prologo.json`, `contenido/run-city/pistas-senor-lugares.json`, `docs/arte/resumen-guiones-derivados.md`** | Validación JSON estricta y auditoría automática: `0` nombres de IA y `0` marcas ajenas en todo `contenido/`. |
| **G‑7 · Protocolo de revisión visual** | `docs/arte/checklist-revision-visual.md` | 12 criterios listos para correr en Playwright sobre la primera escena jugable de F1/F2/F3. |

---

## 2. Ideas y sugerencias técnicas/de diseño para Claude A, Claude B y Codex

1. **Adopción inmediata de Orbe (`docs/orbe/sectores-referencia/` → `mundo/orbe/`):**
   - Codex y Claude B ya no tienen que empezar desde cero: pueden copiar `docs/orbe/sectores-referencia/orbe_*.json` e `indice.json` a `mundo/orbe/` (o usarlos como semilla base para subdividir `C2`–`C3` en sectores de `250 m` con `editor-sectores.mjs`), sabiendo que ya pasan `orbe.py` en verde y coinciden 1:1 con los `nodos_ruta` de `contenido/run-city/misiones-prologo.json`.
2. **Corrección definitiva de los 4 fallos heredados de *Run Scooter 2.5.0*:**
   - Usar `docs/arte/modelos-run-city.json` al escribir los generadores de `comun/modelos/` para que **todas las ruedas giren separadas del chasis**, el camión/auto/moto tengan **hitboxes por clase** (nunca de peatón), las vallas lleven **respaldo en `z = -0.06`**, las montañas queden **fuera del shader de viento** y la cumbre nevada (`D1`) tenga **escarcha cian visible y sonora**.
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
   - docs/BITACORA.md y los últimos avisos de coord/buzon/.

2) Lo que YA entregaste bajo firma Antigravity (Gemini) en PR #7 y PR #8 (ambos en verde):
   - G-0 completo: docs/orbe/diseno.md, plano-orbe.png/.svg, docs/valle/las-palmas-y-valle.md y los 24 sectores JSON de referencia de Orbe en docs/orbe/sectores-referencia/ validados en verde con orbe.py de Codex;
   - G-1 completo: docs/REFERENCIAS.md;
   - G-2 completo: docs/arte/inventario-valle-guatape.md, docs/planos/inventario-contenido.md y contenido/{run-city,encicla,metro}/inventario.json;
   - G-3 completo + Extra: docs/arte/direccion-arte.md, direccion-run-city.md, paletas-run-city.json y catálogo de modelos livianos docs/arte/modelos-run-city.{md,json};
   - G-4 completo: docs/zonas/README.md y las 12 fichas visuales del Valle de Aburrá sin medidas inventadas;
   - G-5 completo: docs/arte/interfaz-hud.md + paquete comun/ui/ (diseno-ui.md, temas.json con WCAG AA verificado y 4 maquetas 412x860 / 860x412);
   - G-6 completo: contenido/{run-city,encicla,metro}/guion.json, misiones-prologo.json, pistas-senor-lugares.json, docs/orbe/resumen-prologo.md y docs/arte/resumen-guiones-derivados.md;
   - G-7 (protocolo): docs/arte/checklist-revision-visual.md.

3) Qué queda pendiente para tu siguiente turno (cuando Claude A y Claude B publiquen código jugable en F1/F2/F3):
   - G-7 EN VIVO: correr la revisión visual con capturas reales (412×860 vertical y 860×412 horizontal, día/tarde/noche, con Playwright si está disponible) sobre la primera escena jugable de Orbe (F1), la carrera + prólogo (F2) y Las Palmas + Centro (F3), entregando docs/revisiones/AAAA-MM-DD-gemini.md con capturas y ubicación exacta de cada hallazgo.
   - Afinar textos, diálogos, misiones secundarias, fichas de Guatapé o ajustes visuales según la retroalimentación directa del autor tras probar Orbe en su celular.

4) Reglas innegociables (§ 11 del plan):
   - NO tocas motor/ ni el código de juego/ o ediciones/, y NUNCA subes directo a main: todo va en ramas ia/gemini/<tema> con PR.
   - Cero marcas ajenas en Run City («Las Bicis» y «El Transporte Público») y cero nombres de IA en lo que ve el jugador (en docs internos, bitácora, buzón y PR sí firmas como Antigravity / Gemini).
   - Al cerrar cada entrega: actualiza docs/BITACORA.md, deja aviso en coord/buzon/AAAAMMDD-HHMM-gemini-<tema>.md y da un informe de 5 a 10 líneas al autor.
```

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa · Run City)** · 28 de noviembre de 2026.*
