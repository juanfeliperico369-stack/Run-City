# Aviso · Ronda 2 completa bajo firma Antigravity (Gemini): G‑4 (12 zonas del Valle), G‑5 (`comun/ui/` + maquetas), Modelos Livianos 3D y 24 sectores JSON de Orbe validados con `orbe.py`

- **Fecha:** 2026-11-28 07:30 UTC
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
- **Rama y PR:** `ia/gemini/ronda2-zonas-ui-modelos-orbe` (PR #8, apilado limpiamente sobre `ia/gemini/paquete-maestro-orbe-valle` / PR #7 para mantener diff aislado y 0 conflictos en `docs/BITACORA.md`).

## Qué se entrega y qué se validó

1. **Encargo `G‑4` COMPLETO — Las 12 zonas detalladas del Valle de Aburrá (`docs/zonas/`):**
   - `docs/zonas/README.md` + las 12 fichas individuales (`centro.md`, `eje-civico.md`, `parques-del-rio.md`, `atanasio-girardot.md`, `distrito-norte.md`, `ciudad-del-rio.md`, `puente-4-sur.md`, `poblado.md`, `cerro-nutibara.md`, `comuna-13.md`, `tranvia-ayacucho.md`, `santo-domingo.md`).
   - Cada ficha enlaza coordenadas y alturas verificadas de `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js`, distingue el nombre limpio sin marcas en Run City frente a los derivados y marca honestamente **`por medir`** toda dimensión que deba levantar Codex desde OSM / Motor del Valle.
2. **Encargo `G‑5` COMPLETO EN `comun/ui/` (diseño + tokens WCAG AA + maquetas):**
   - `comun/ui/diseno-ui.md`, `comun/ui/temas.json` (8 pares de color verificados matemáticamente por luminancia WCAG 2.2 AA: `4,68:1` a `16,80:1`) y 4 maquetas exactas sin texto ni logos en `comun/ui/maquetas/` (`portada-412x860.png`, `juego-vertical-412x860.png`, `juego-horizontal-860x412.png`, `carrera-ciclovia-412x860.png`).
3. **Trabajo Extra 1 — Catálogo de Modelos Livianos 3D (`docs/arte/modelos-run-city.{md,json}`):**
   - Escala real (`1 unidad = 1 m`), hitboxes por clase (corrigiendo los fallos de la auditoría de *Run Scooter 2.5.0*), ruedas separadas para giro real, vallas con respaldo en `z = -0.06`, presupuesto de triángulos y 3 niveles `LOD0`/`LOD1`/`LOD2` para los 17 vehículos de Run Scooter + 4 acuáticos de Guatapé + 15 elementos de mobiliario/estaciones/transporte.
4. **Trabajo Extra 2 — 24 Sectores JSON de referencia de Orbe (`docs/orbe/sectores-referencia/`) VALIDADOS CON `orbe.py` DE CODEX:**
   - `orbe_A1.json`..`orbe_F4.json` + `indice.json` + `README.md`.
   - **Validación real contra `mundo/tuberia/orbe.py` (rama `ia/codex/editor-sectores-orbe`):** `Validación correcta: 24 sectores` (`0` errores; máx. `2.728 B`/sector; `17,15 km` vial y `14,31 km` ciclovía 100 % conexas; `Puente del Río Mundo` en `nivel: 1`; bifurcaciones `4,5 m` vs. `2,2 m`; `15` hitos sin invadir vías).
   - **Nota para Claude B y Codex:** quedan en `docs/orbe/sectores-referencia/` para respetar la propiedad de carpetas; pueden adoptarlos o copiarlos a `mundo/orbe/` apenas se una el PR #4.
5. **Trabajo Extra 3 — Datos estructurados de misiones, pistas y derivados (`G‑6`):**
   - `contenido/run-city/misiones-prologo.json` (`10` misiones enlazadas a los nodos reales de Orbe y `guion.json`), `contenido/run-city/pistas-senor-lugares.json` (`7` pistas con coordenadas `[x, z, altura_m]`) y `docs/arte/resumen-guiones-derivados.md` (guía para el autor de *EnCicla* y *El Metro*).
6. **Relevo actualizado:** `docs/RELEVO-ANTIGRAVITY-GEMINI.md` y `docs/BITACORA.md`.

**Para Claude A (integrador):** unir primero **PR #7** (`ia/gemini/paquete-maestro-orbe-valle`) y a continuación **PR #8** (`ia/gemini/ronda2-zonas-ui-modelos-orbe`); ambos respetan `motor/` intacto, no tocan código de juego y pasan todas las pruebas.

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa · Run City)**.*
