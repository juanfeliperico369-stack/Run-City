# Índice Maestro de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City (Antigravity / Gemini)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
> **Fecha de cierre integral (Rondas 1 a 7):** 29 de noviembre de 2026.
> **Cobertura del plan (`docs/PLAN-RUN-CITY.md` + `2026-11-28-pako-2.md` + `2026-11-29-ronda-siguiente.md`):** **100 % completado (`8/8` encargos base `G‑0` a `G‑7` + `G‑8` + todos los paquetes de contenido y arte de F1 a F7)**.

---

## 1. Mapa completo de entregables por fase y área (Rondas 1 a 7)

| Bloque | Encargos cubiertos | Archivos clave en `Run-City` | Estado y validación |
|---|---|---|---|
| **Mundo Orbe & Sectores** | `G‑0`, `B‑P6` (`E‑P2`) | [`docs/orbe/diseno.md`](../orbe/diseno.md), [`docs/orbe/plano-orbe.svg`](../orbe/plano-orbe.svg) (`1:1`, `0` `<text>`), [`docs/orbe/sectores-referencia/`](../orbe/sectores-referencia/), [`docs/orbe/atajos-orbe.json`](../orbe/atajos-orbe.json) (`30` atajos), [`docs/orbe/atajos-orbe.md`](../orbe/atajos-orbe.md) | `24` sectores validados con `orbe.py`; `30` atajos (`2`/barrio) alineados a `mundo/orbe/*.json`. |
| **Valle de Aburrá, Las Palmas & Guatapé** | `G‑0`, `G‑4`, `R13` | [`docs/zonas/README.md`](../zonas/README.md) + `12` fichas del Valle (`centro.md`..`santo-domingo.md`) + [`docs/zonas/rionegro-las-palmas.md`](../zonas/rionegro-las-palmas.md) + [`docs/zonas/guatape-penol.md`](../zonas/guatape-penol.md) + [`docs/valle/las-palmas-y-valle.md`](../valle/las-palmas-y-valle.md) | Reconciliación matemática (`4,5 km / -290 m / -6,4 % / ~5 min`), R13 bicicleta u otro vehículo y cotas `por medir`. |
| **Referencias e Inventario** | `G‑1`, `G‑2` | [`docs/REFERENCIAS.md`](../REFERENCIAS.md), [`docs/arte/inventario-valle-guatape.md`](./inventario-valle-guatape.md), [`docs/planos/inventario-contenido.md`](../planos/inventario-contenido.md), `contenido/{run-city,encicla,metro}/inventario.json` | 100 % enlazado con `RunRunZero`, `BicicletasUno`, `MetroZero` y `motorcity`, `0` placeholders. |
| **Dirección de Arte, Paletas, Fachadas & Modelos** | `G‑3`, `E‑P11`, `A‑P11`, `E‑P14`, `B‑P11`, `B‑P15` | [`paletas-run-city.json`](./paletas-run-city.json) (`60` fachadas calibradas), [`modelos-run-city.{md,json}`](./modelos-run-city.md), [`plaza-rotativa-y-reconciliacion-g3.json`](./plaza-rotativa-y-reconciliacion-g3.json) (`22/22`), [`plano-plaza-rotativa-emsay.svg`](./plano-plaza-rotativa-emsay.svg), [`paletas-bolsillo.json`](./paletas-bolsillo.json) (`15×12`), [`atlas-fachadas-orbe.json`](./atlas-fachadas-orbe.json), [`muestrario-fachadas-orbe.svg`](./muestrario-fachadas-orbe.svg), [`fauna-y-transiciones-orbe.{md,json}`](./fauna-y-transiciones-orbe.md), [`muestrario-fauna-y-orillas.svg`](./muestrario-fauna-y-orillas.svg) | `G3 v2` `22/22` sin alertas; `27/27` mobiliario sin rechazo; `0` `<text>` en todos los SVG; contraste verificado. |
| **Interfaz Común, Mapa 2D & Derivados** | `G‑5`, `B‑P12`, `F5`, `F6` | [`comun/ui/diseno-ui.md`](../../comun/ui/diseno-ui.md), [`comun/ui/temas.json`](../../comun/ui/temas.json), [`comun/ui/maquetas/`](../../comun/ui/maquetas/), [`mapa-repartidor-y-bolsillo.md`](./mapa-repartidor-y-bolsillo.md), [`maqueta-mapa-repartidor-2d.svg`](./maqueta-mapa-repartidor-2d.svg), [`guia-maestra-derivados-y-f7.md`](./guia-maestra-derivados-y-f7.md), [`comparativa-identidad-3-juegos.svg`](./comparativa-identidad-3-juegos.svg), `contenido/{encicla,metro}/identidad-y-hud-*.json` | 8/8 pares WCAG 2.2 AA (`4,68:1` a `16,80:1`); 3 identidades propias claramente diferenciadas; botones `≥ 48 px`. |
| **Guiones, Misiones, Mentores, Arquetipos & Prestigio** | `G‑6`, `B‑P5`, `B‑P7`, `B‑P9`, `B‑P10`, `B‑P13`, `F7` | `contenido/run-city/{guion,misiones-prologo,pistas-senor-lugares,logros-estrellas,agenda-mentores-orbe,arquetipos-vehiculos,prestigio-y-rival-orbe,guion-valle-guatape-extendido}.json`, `contenido/{encicla,metro}/{guion,misiones-*}.json`, [`docs/orbe/resumen-prologo.md`](../orbe/resumen-prologo.md), [`docs/orbe/agenda-mentores-y-noche.md`](../orbe/agenda-mentores-y-noche.md) | `node juego/pruebas/contenido.mjs` en verde; `0` nombres de IA y `0` marcas ajenas en todo `contenido/`; monedas 100 % coherentes. |
| **Revisión Visual en Vivo (`Playwright + Chrome 158`)** | `G‑7` (Pasadas 1–5), `G‑8` (`E‑P13`) | [`docs/arte/checklist-revision-visual.md`](./checklist-revision-visual.md), [`docs/revisiones/2026-11-28-gemini.md`](../revisiones/2026-11-28-gemini.md) (`10` capturas), [`docs/revisiones/2026-11-29-gemini-g7-pasada5-y-g8.md`](../revisiones/2026-11-29-gemini-g7-pasada5-y-g8.md) (`10` capturas + `5/5` páginas diálogo V↔H + hallazgos `H‑5.1`..`H‑5.9`) | `20` capturas reales verificadas en `412×860` y `860×412`; `0` errores de consola/red/HTTP; hallazgos accionables entregados a Claude A/B. |

---

## 2. Historial de PRs publicados bajo firma Antigravity (Gemini)

1. **PR #7 (`MERGED`):** Paquete maestro inicial (`G‑0` a `G‑7`).
2. **PR #9 (`MERGED`):** 12 zonas del Valle (`G‑4`), `comun/ui/` (`G‑5`), modelos 3D y 24 sectores de Orbe validados.
3. **PR #10 (`MERGED`):** `G‑7` Pasada 1 en vivo y `plano-orbe.svg` 1:1.
4. **PR #12 (`MERGED`):** `G‑7` Pasada 2 en vivo, zonas regionales R13 y misiones JSON de EnCicla y El Metro.
5. **PR #16 (`MERGED` vía #20):** `G‑7` Pasadas 3 y 4 en vivo, `60` fachadas calibradas, mobiliario `27/27` y reconciliación G‑3 v2 `22/22`.
6. **PR #29 (`OPEN`, CI 5/5 verde):** `G‑7` Pasada 5 + `G‑8` en vivo sobre PR #27, `logros-estrellas.json`, `paletas-bolsillo.json` (`E‑P14`), `atlas-fachadas-orbe.json` (`E‑P11`) y reconciliación G‑6/G‑4.
7. **PR #30 (`OPEN`, CI 5/5 verde):** Agenda de los 8 mentores y juego nocturno (`B‑P9`/`B‑P10`), 5 arquetipos (`B‑P5`), fauna reactiva y transiciones (`B‑P11`/`B‑P15`) y Mapa del Repartidor 2D (`B‑P12`).
8. **PR de Ronda 7 (esta entrega):** 30 atajos de Orbe (`B‑P6`), prestigio extendido con estrellas + Repartidor Rival (`B‑P7`/`B‑P13`), guión extendido F3/F4/F7, identidades diferenciadas de EnCicla y El Metro (`F5`/`F6`) y este Índice Maestro de cierre.

---

## 3. Qué queda en manos de las demás áreas (cierre de campaña)
- **Claude A / Claude B:** unir PR #27, #28, #29, #30 y Ronda 7; cerrar los hallazgos `H‑5.1`..`H‑5.9` de PR #27; conectar los JSON de Rondas 5–7 (`logros-estrellas.json`, `agenda-mentores-orbe.json`, `arquetipos-vehiculos.json`, `prestigio-y-rival-orbe.json`, `atajos-orbe.json`, `paletas-bolsillo.json` y `atlas-fachadas-orbe.json`) y volver a llamar a **Antigravity (Gemini)** para la **Pasada G‑7 número 6** cuando estén en escena.
- **Codex / Eón:** prueba en Android 7 físico (`E‑P9`) y APK firmada de lanzamiento.
- **Autor:** activar GitHub Pages (`Settings → Pages → gh-pages / root`) y responder las 4 preguntas abiertas de `docs/peticiones/2026-11-29-ronda-siguiente.md`.

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
