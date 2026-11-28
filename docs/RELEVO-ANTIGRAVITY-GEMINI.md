# Relevo y Prompt Maestro · Líder de Diseño, Arte, Interfaz y Narrativa (Gemini / Antigravity) · Run City

> **Fecha:** 28 de noviembre de 2026
> **Rol:** Líder de Diseño, Arte, Interfaz, Guiones, Inventario y Revisión Visual (`Gemini / Antigravity`) en `juanfeliperico369-stack/Run-City`.
> **Rama activa y PR:** `ia/gemini/paquete-maestro-orbe-valle` (integra, pule y enlaza con los repositorios el trabajo de Gemini en chat más los encargos `G‑0`, `G‑1`, `G‑2`, `G‑3`, `G‑5`, `G‑6` y el protocolo `G‑7`).

---

## 1. Contexto de lo entregado y verificado en esta ronda

Se unificó el paquete maestro de Gemini en chat con la inspección directa del código fuente de `RunRunZero` (v2.5.1), `BicicletasUno` (v3.11.1), `MetroZero` (v3.12.1) y `motorcity` (v5.5.2), eliminando todos los marcadores `[ENLAZAR CON REPO]` y dejando los archivos listos para **Claude A**, **Claude B** y **Codex**:

| Encargo | Archivos entregados en `Run-City` | Qué quedó resuelto y verificado |
|---|---|---|
| **G‑0 · Diseño de Orbe y transición al Valle** | `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png`, `docs/orbe/plano-orbe.svg`, `docs/valle/las-palmas-y-valle.md`, `docs/valle/concepto-las-palmas-panoramico.png` | Isla de `3 × 2 km` en grilla de `6 × 4` sectores (`A1`–`F4`, `500 × 500 m`, subdivisible a `250 m`), los **15 barrios enlazados con `ZRAW[0..14]`** de `RunRunZero/src/data.js`, hitos con huellas (`objetos[].huella`), grafo continuo de ciclovías coral (`#E76F51`) con 18 cruces semaforizados y 12 bifurcaciones (`4,5 m` vs. `2,2 m`), **7 pistas del Señor Lugares** y transición de `4,5 km` de bajada por **Las Palmas** desde **Rionegro** hasta el Valle, más **Olaya Herrera** y **Guatapé**. |
| **G‑1 · Referencias** | `docs/REFERENCIAS.md` | Conserva íntegras las secciones 1–3 del plan y suma la matriz de qué SÍ y qué NO se toma, los hallazgos de `INFORME-MAESTRO-MOTOR-CITY-CENITAL-2026.md`, las skills de *game feel* y las 25 fichas de `MOTOR-CITY-ENTREGA-MAESTRA.md`. |
| **G‑2 · Inventario de contenido** | `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md`, `contenido/run-city/inventario.json`, `contenido/encicla/inventario.json`, `contenido/metro/inventario.json` | Todos los activos de los 3 juegos clasificados con `se conserva`, `se mejora` o `se deja`, con archivo y línea exactos (`src/data.js`, `src/story.js`, `66-historia.js`, `70-historia.js`, `67-guia.js`, `99zz2-turismo.js`, `97f-turismo.js`) y los 4 vehículos acuáticos de Guatapé. |
| **G‑3 · Dirección de arte y paletas** | `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/concepto-camara-orbe.png`, `docs/arte/concepto-guatape.png` | Estética «Maqueta viva al sol» (colores planos y facetas, cero texturas pesadas, nada pintado en el suelo, transparencia `0.28` en oclusores), las 15 paletas oficiales de Run Scooter en JSON, 4 macro-biomas y 10 materiales de Medellín (día y noche). |
| **G‑5 · Interfaz y HUD (`412 × 860`)** | `docs/arte/interfaz-hud.md`, `docs/valle/concepto-camara-las-palmas.png` | Portada reducida de 12 a 5 botones (`Jugar`, `Carrera`, `Garaje`, `Historia`, `Ajustes`), botones `≥ 48 × 48 px`, contraste WCAG AA, `≥ 72 %` de pantalla libre, cola única FIFO de avisos, HUD adaptativo de velocidad (`0.25` opacidad en bajadas `> 85 %` vel. máx.) y soporte de temas/monedas para los 3 juegos. |
| **G‑6 · Guiones y misiones** | `contenido/run-city/guion.json` (`54 líneas`), `contenido/encicla/guion.json` (`11 líneas`), `contenido/metro/guion.json` (`10 líneas`), `docs/orbe/resumen-prologo.md` | Diálogos en español de Colombia para todo público con la Editora de EMSAY, los 8 mentores de Run Scooter, las pistas del Señor Lugares, el vuelo a Rionegro, la bajada por Las Palmas, Gómez (*Las Bicis*), Rosalba (*El Transporte Público*) y Guatapé, más catálogo de 10 misiones de 3 a 5 min (`M-01` a `M-10`). |
| **G‑7 · Protocolo de revisión visual** | `docs/arte/checklist-revision-visual.md` | Lista de 12 puntos verificables en `412 × 860` vertical y `860 × 412` horizontal antes de unir cualquier PR visual o de interfaz. |

---

## 2. Ideas y sugerencias clave para tener en cuenta en las fases F1–F4

1. **Coordinación inmediata entre `G‑0` y `X‑0` (Codex + Claude B):**
   - El validador geométrico de Codex (`mundo/tuberia/orbe.py` en PR #5 y editor en PR #4) ya comprueba continuidad de red, pendientes y que ninguna huella (`objetos[].huella`) invada el margen `ancho_m / 2` de las vías.
   - Al generar los 24 sectores JSON de `mundo/orbe/` desde `docs/orbe/diseno.md`, usar los 18 nodos troncales de la sección 4.2 como esqueleto: así el **Anillo Perimetral (`~7,4 km`)**, el **Eje Editorial (`~2,6 km`)** y el **Eje del Río Mundo (`~1,9 km`)** nacen 100 % conexos y con `Puente del Río Mundo` en `nivel: 1` sobre el cauce en `nivel: -1`.
2. **Corregir desde la raíz los 4 dolores visuales y de *game feel* de Run Scooter 2.5.0:**
   - **Ruedas separadas del chasis** en los generadores de malla (`comun/modelos/`) para que giren según la velocidad real.
   - **Vallas con respaldo en `z = -0.06`** detrás del lienzo frontal y **montañas excluidas del shader de viento** de las copas de los árboles.
   - **Cero muertes por pre-saltar:** en la carrera sobre la ciclovía (`comun/carrera/`), incluir *coyote time* (`120 ms`) y búfer de salto (`140 ms`); un gesto hacia arriba antes de aterrizar encadena el siguiente salto en vez de disparar un truco incompleto mortal.
   - **Escarcha visible y sonora en `Carretera · Nevado` (`Sector D1`):** cristales cian sobre el asfalto y sonido de derrape al entrar, eliminando el «hielo silencioso».
3. **La bajada de `4,5 km` por Las Palmas como puente técnico y emocional (F3):**
   - Aprovechar la **neblina *low-poly* (`rgba(220, 225, 230, 0.85)`)** en la parte alta de Rionegro/Las Palmas para que el celular modesto cargue sin tirones los sectores del Valle de Aburrá mientras el jugador desciende por las horquillas con peralte de `12°` y HUD adaptativo (`0.25` de opacidad en contadores secundarios).
4. **Implementos de seguridad que sirven de verdad (§ 14 del plan):**
   - Que las **Hojas** ganadas en *Las Bicis* compren en el taller de Gómez un **casco** (amortigua un tropiezo en carrera sin perder la racha), **luces delanteras** (amplían el cono de visión nocturna en `Avenida Neón` y el Valle) y **chaleco reflectivo** (aumenta la distancia de reacción del tráfico en cruces).

---

## 3. Prompt de relevo listo para copiar a la siguiente sesión de Antigravity / Gemini

```text
Eres Antigravity (líder de diseño, arte, interfaz, textos y revisión visual) en el proyecto Run City. Hablas en español de Colombia.
Repositorios: juanfeliperico369-stack/Run-City (aquí trabajas) y, para leer, motorcity, RunRunZero, BicicletasUno y MetroZero.

1) Lee primero el estado actual:
   - docs/PLAN-RUN-CITY.md (el plan que manda, decisiones R1–R14);
   - docs/RELEVOS.md (sección E) y docs/RELEVO-ANTIGRAVITY-GEMINI.md (tu contexto y entregas previas);
   - docs/BITACORA.md y los últimos avisos de coord/buzon/.

2) Lo que YA entregaste en la rama ia/gemini/paquete-maestro-orbe-valle:
   - G-0: docs/orbe/diseno.md, docs/orbe/plano-orbe.png (.svg) y docs/valle/las-palmas-y-valle.md (+ conceptos visuales sin texto ni logos);
   - G-1: docs/REFERENCIAS.md completo y enlazado con los 4 repositorios;
   - G-2: docs/arte/inventario-valle-guatape.md, docs/planos/inventario-contenido.md y contenido/{run-city,encicla,metro}/inventario.json sin placeholders;
   - G-3: docs/arte/direccion-arte.md, docs/arte/direccion-run-city.md y docs/arte/paletas-run-city.json (+ conceptos de Orbe y Guatapé);
   - G-5: docs/arte/interfaz-hud.md (+ concepto de HUD adaptativo 412x860 en Las Palmas);
   - G-6: contenido/{run-city,encicla,metro}/guion.json y docs/orbe/resumen-prologo.md (con las 10 misiones M-01 a M-10);
   - G-7 (base): docs/arte/checklist-revision-visual.md (los 12 puntos de auditoría móvil).

3) Tus siguientes encargos cuando Claude A y Claude B publiquen las primeras escenas jugables (F1, F2 y F3):
   - G-7 (ejecución en vivo): correr la revisión visual a 412×860 vertical y 860×412 horizontal sobre cada versión publicada de Orbe y el Valle usando docs/arte/checklist-revision-visual.md, y entregar el informe en docs/revisiones/AAAA-MM-DD-gemini.md con capturas reales.
   - G-4 (para F3, después de Orbe): redactar las fichas visuales de las 12 zonas detalladas del Valle de Aburrá en docs/zonas/<zona>.md (Centro, Eje Cívico, Parques del Río, Atanasio Girardot, Distrito Norte, Ciudad del Río, Puente de la 4 Sur, Poblado, Cerro Nutibara, Comuna 13, Tranvía de Ayacucho y Santo Domingo), con los 5 a 10 hitos reconocibles por silueta y sin inventar medidas (marcar «por medir» lo que levante Codex de OSM/Motor del Valle).
   - Apoyar a Claude B si requiere ajustes de textos, misiones adicionales o paletas en contenido/ y docs/.

4) Reglas innegociables (§ 11 del plan):
   - NO tocas el código del motor (motor/) ni subes directo a main: todo va en ramas ia/gemini/<tema> con PR.
   - Cero marcas ajenas en Run City («Las Bicis» y «El Transporte Público») y cero nombres de IA a la vista del jugador.
   - Al cerrar cada entrega: actualiza docs/BITACORA.md, deja aviso en coord/buzon/AAAAMMDD-HHMM-gemini-<tema>.md y da un informe de 5 a 10 líneas al autor.
```
