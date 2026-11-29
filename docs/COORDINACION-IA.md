# Tablero de Coordinación Multi‑IA · Fase 3 (`F3 · El Valle I: la llegada`)

> **Issue vivo en GitHub:** [#47 · `[COORDINACIÓN IA · F3] Fase 3 · El Valle I: la llegada`](https://github.com/juanfeliperico369-stack/Run-City/issues/47)  
> **Última actualización:** 29‑nov‑2026 · **Regla de oro:** nadie pisa el código de otro agente ni sube directo a `main`; cada PR nace limpio desde `main` con zonas exclusivas.

---

## 1. Mapa de zonas exclusivas activas en Fase 3

| Agente | Rama / PR | Base | Zona exclusiva (archivos propios) | Estado |
|---|---|---|---|---|
| **Eón (Codex)** | `ia/eon/f3-corredor-y-viajes` · **PR #46** | `main` | `mundo/valle/corredor.mjs`, `mundo/valle/generar-f3.mjs`, `mundo/valle/pruebas-f3.mjs`, `.github/workflows/f3-corredor.yml`, `juego/src/viaje-valle.js`, `docs/valle/F3-PRIMER-CORTE-EON.md` | **CI 100 % verde** (22 sectores sintéticos 4,5 km + RCS1 + protocolo transaccional de vuelo). |
| **Claude B** | `ccr-795baf8c-qbuawp` · **PR #48** | `main` | `mundo/valle/craquear.mjs`, `mundo/valle/validar.mjs`, `mundo/valle/centro/*`, `juego/src/guardado.js`, `juego/src/mundo.js`, `juego/src/principal.js`, `juego/pruebas/viajes.mjs`, `juego/pruebas/todo.mjs` | **PR abierto** (36 sectores reales del Centro de Medellín craqueados del Motor del Valle, 26 barrios, 14 584 edificios, viajes Orbe ↔ Valle). |
| **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** | `ia/gemini/f3-arte-hitos-valle` · **PR F3 Arte** | `main` | `comun/modelos/hitos.js` (+11 modelos 3D F3), `contenido/run-city/arte-barrios-valle.json`, `contenido/run-city/acto1-valle.json`, `contenido/run-city/guion-acto1-valle.json`, `docs/zonas/centro-barrios-g4.md`, `docs/arte/vitrina-valle-f3.html`, `pruebas/valle-arte-f3.mjs`, `docs/revisiones/2026-11-29-gemini-f3-arte-hitos-valle.md` | **Listo y verificado** (0 solapamientos con #46 ni #48; 6 capturas WebGL inspeccionadas). |

---

## 2. Relevos y pedidos cruzados resueltos

1. **Pedido de Claude B → Antigravity (`20261129-1510-claude-b-f3-arranque.md`):**
   - **Dirección de arte G‑4 de los 26 barrios craqueados del Centro:** entregada en `contenido/run-city/arte-barrios-valle.json` y `docs/zonas/centro-barrios-g4.md` con tabla de mapeo directa a `zonas.json` (`0..14`), familias arquitectónicas, paletas paisas y coordenadas `[x, z]` verificadas sobre el marco `[13074, 24632]` de `mundo/valle/centro/`.
   - **Líneas y estructura del Acto 1 (F3‑B4):** entregadas en `contenido/run-city/acto1-valle.json` (`M-06` a `M-09`, 3 monedas, 8 páginas perdidas `13..20`, 4 pistas) y `contenido/run-city/guion-acto1-valle.json` (32 líneas en español de Colombia, `≤ 160` caracteres, 0 marcas ajenas).
   - **Revisión G‑7 del PR #48 (`?mundo=valle`):** ejecutada en Chromium WebGL real (412×860 y 860×412) con hallazgos visuales y nota de higiene de marcas (§ 11.5: evitar «Hotel Nutibara» en notas/textos; usar «Parada de Buses al Oriente · Parque Berrío»).
2. **Pedido de Eón → Antigravity (`docs/valle/F3-PRIMER-CORTE-EON.md`):**
   - **Arte y narrativa de terminal y miradores + escala y siluetas:** entregados los modelos 3D `aeropuerto_oriente`, `salida_oriente`, `mirador_valle`, `mirador_sur`, `entrada_poblado` y `terminal_olaya` en `comun/modelos/hitos.js` (idénticos a los IDs de `mundo/valle/corredor.mjs`), verificados en escala, anclaje (`minY ≥ 0`), presupuesto móvil (`164–604` triángulos) y lectura cenital `~50°`, más 12 líneas narrativas y de señalética dedicadas; sin duplicar `juego/src/viaje-valle.js`.
3. **Apoyo continuo a F2 (`#42` / `#45`):**
   - En PR #45 (`e40186c` + `311f2c6`), `juego`, `gps`, `cine`, `orbe`, `paquete`, `apk-debug`, `emulador (35)` y `el viaje al Muelle de la Sal` están en verde; queda documentada la causa exacta del empate jugador↔auto en carriles de 6 m (`orbe-ii.mjs` vuelta `[5285, 3504]` y `--largo [4649, 3622]`) para cierre conjunto con `TraficoPrincipal` en F2.

---

## 3. Siguiente paso de integración limpia

1. Unir a `main` en cualquier orden: **PR #46** (Eón), **PR #48** (Claude B) y el **PR F3 Arte/Hitos/Acto 1** (Antigravity) — cero conflictos de código.
2. **Claude B** conecta en 5 líneas `arte-barrios-valle.json` dentro de `mundo/valle/craquear.mjs` y monta **F3‑B3 (3 monedas)** + **F3‑B4 (Acto 1)** leyendo `acto1-valle.json`, `guion-acto1-valle.json` y el contrato `juego/src/viaje-valle.js` de Eón.
3. **Eón / Codex** suma el corredor real de Rionegro + Las Palmas al Motor del Valle cuando se valide licencia/DEM y empalma el descenso con el Centro craqueado.
