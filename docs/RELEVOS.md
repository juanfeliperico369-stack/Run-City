# Relevos y prompts · Run City (28‑nov‑2026)

> **Un prompt por IA.** Copia a cada una su sección, junto con la sección «Común». Todas trabajan sobre `docs/PLAN-RUN-CITY.md`, que manda.

> **EL MANDO (el autor, 29‑nov, noche):** 1 · **Claude A** manda (integra, revisa y une); 2 · **Claude B** es el segundo, ayudante de Claude A; 3 · **ChatGPT 6.2 (Eón)** es el tercero, ayudante de Claude B. **Un solo juego, Run City:** nada de borradores, prototipos ni varias opciones de lo mismo.
>
> **REPARTO VIGENTE (29‑nov‑2026, noche): solo quedan Claude A, Claude B y ChatGPT 6.2 (Eón).** Gemini/Antigravity y Codex ya no están. El estado, quién hizo qué, lo que falta para cerrar la F3 con su dueño, cómo se repartió lo de Gemini y Codex, y **el prompt para el chat nuevo de ChatGPT 6.2** están en **`docs/REPARTO-F3.md`**, que manda sobre las secciones de abajo.

> **El Claude A retomó el mando · 29‑nov‑2026, 05:30 UTC.** Recibió el relevo del Claude B y unió su #27 y las rondas 5 a 9 de Gemini/Antigravity. Lo que queda y en qué orden está en **`coord/buzon/20261129-0530-claude-a-retomo-el-mando.md`**. Desde aquí, todo PR lo revisa y lo une el Claude A.
>
> **El mando vuelve al Claude A · 29‑nov‑2026:** el autor pidió que el Claude B, que tomó el mando el 28‑nov cuando las otras IA se detuvieron, se lo devuelva al Claude A al terminar. El relevo, con el estado de los PR, lo que queda y cómo probar, está en **`coord/buzon/20261129-0300-claude-b-relevo-al-claude-a.md`**. Desde ahí el Claude A vuelve a dirigir, integrar y revisar.
>
> **La ronda siguiente · 29‑nov‑2026:** cómo va el proyecto, quién hizo qué y hasta dónde aspirar están en **`docs/ESTADO-DEL-PROYECTO.md`**. Las peticiones nuevas para cada IA (con las decisiones del autor del 28‑nov: las estrellas de Orbe, el día y la noche, los modos 2D y de píxeles, la arquitectura y la meta de GTA San Andreas) están en **`docs/peticiones/2026-11-29-ronda-siguiente.md`**.
>

> **Pedido del autor · 28‑nov‑2026 (el aspecto, que manda sobre el arte):** «más realistas, mejor detallados y alejarnos de esa forma para niños… una mejor impresión que estar jugando un juego de Roblox»; nada que se cruce; edificios con base; alineaciones en proporción; «flexibilidad» en todo. Las reglas V1–V10 están en **`docs/DIRECCION-VISUAL.md`** y las peticiones para Claude A, Claude B y Eón en **`docs/peticiones/2026-11-29-aspecto-realista.md`**. «Para todo público» es el contenido, no un aspecto infantil.

> **Pedido del autor · 28‑nov‑2026 (PAKO 2 como norte):** «aprende de él, precisamente como deseo que sea todo esto». Las peticiones nuevas para Claude A, Claude B y Eón están en **`docs/peticiones/2026-11-28-pako-2.md`**. Salen de la investigación de Claude (`docs/referencias/pako-2.md`) y de la de Gemini (`docs/referencias/pako-2-gemini.md`), reconciliadas con las reglas del autor: todo público y nada pintado en el suelo.

## Común (va al principio de cada prompt)

- **El proyecto:** **Run City**, el juego central sin marcas (el nuevo Run Scooter, en un mundo abierto 3D del Valle de Aburrá), sobre el motor único **Motor City**. Sobre el mismo mundo van dos juegos derivados: **EnCicla** y **El Metro**.
- **Los repositorios:** `Run-City` (los tres juegos) y `motorcity` (el motor; aquí llega una copia exportada). Para leer y hacer ingeniería inversa: `RunRunZero`, `BicicletasUno` y `MetroZero`.
- **Lee completo** `docs/PLAN-RUN-CITY.md`, los planos de `docs/planos/` que te tocan y `docs/REFERENCIAS.md` (cómo se debe ver y sentir). Resume en 5 líneas qué entendiste y qué te toca. Pregunta al autor lo que no esté en el plan.
- **Las reglas del § 11 del plan, sin excepción:**
  - todo por PR, sin push forzado;
  - `motor/` no se edita en `Run-City`;
  - pruebas honestas;
  - ninguna marca ni nombre de IA a la vista;
  - español de Colombia y para todo público.
- **No se rompe lo publicado:** Run Scooter 2.5.x, EnCicla 3.11.x, El Metro 3.12.x y Turno Cero 5.5.x.
- **Al terminar cada trabajo:** la bitácora (`docs/BITACORA.md`), un aviso en `coord/buzon/AAAAMMDD-HHMM-<agente>-<tema>.md` y un informe al autor en 5 a 10 líneas.

---

## A · Claude central (el motor y la integración)

Tus carpetas: `motorcity/motor-v6/` (Motor City 6), y en `Run-City`: `motor/` (solo con `traer-motor.mjs`), `mundo/`, `pruebas/`, `herramientas/` y `docs/`. Revisas y unes los PR de todos.

1. **F1 (Orbe I), en `motorcity/motor-v6`:**
   - el bucle de paso fijo con interpolación y la pausa probada;
   - **la cámara del § 5**, con sus pruebas;
   - la entrada (esquemas, sensibilidad y la recomendación al girar);
   - los sectores por cercanía (con Codex), el sonido con el guardián y el guardado versionado.

   Revisa el código de Gemini (`motor-v6/`) antes de usarlo, con la skill `motor-city-revision-ia`.
2. **Tráelo a `Run-City`** con `node herramientas/traer-motor.mjs` y arma **la isla de Orbe** (plan § 4.0) con lo exportado de Run Scooter: su estilo, sus barrios y paletas, y sus 17 vehículos. Orbe es el campo de prueba de todo antes del valle (R11).
3. **Coordina** a Gemini y Codex: sus encargos están en las secciones E y F.
4. **Mide en un celular modesto** (o con el CPU 4× y 412 × 860). Publica web y APK al cerrar cada fase.

## B · Claude de Run City (el juego central)

Tus carpetas: `juego/`, `comun/` y `contenido/run-city/`. Lo que necesites del motor o del mundo, pídelo al Claude central.

1. **Completa el plano de Run Scooter** (`docs/planos/run-scooter.md`, ya escrito el 28‑nov). Revisa cada mecánica en el código y agrega lo que falte, con su archivo y su línea.
2. **Los sistemas comunes** en `comun/`:
   - los 14 vehículos exportados;
   - **la carrera en la ciclorruta real** (§ 6), que conserva la sensación de Run Scooter;
   - las misiones, las 3 monedas y el creador de personaje.
3. **La trama** (§ 7):
   - **el prólogo en Orbe** (F2): eres cartero de EMSAY, repartes y recoges páginas, llega la noticia de la sede en el valle y viajas, en una escena cinematográfica;
   - el Señor Lugares;
   - el registro en Las Bicis, el turismo, las entregas, el trabajo y la universidad, los skateparks y las carreras;
   - el escalafón de EMSAY hasta la Gran Vuelta al Valle.

## C · Claude de EnCicla (derivado)

Tus carpetas: `ediciones/encicla/` y `contenido/encicla/`.

1. **Completa el plano de EnCicla** (`docs/planos/encicla.md`, con su inventario automático): la decisión de cada archivo (se conserva, se mejora o se deja) y el contenido pasado a JSON.
2. **El juego,** sobre el mundo y los sistemas comunes:
   - Gómez de guía;
   - llegas y te registras, conoces la ciudad en bici y Gómez te da trabajo en el sistema;
   - oficios y escalafón por niveles y metas;
   - **solo hojas** como moneda.
3. **Su APK,** con su propio `appId`. Los guardados de EnCicla 3.x, si se importan, con migración.

## D · Claude de El Metro (derivado)

Tus carpetas: `ediciones/metro/` y `contenido/metro/`.

1. **Completa el plano de El Metro** (`docs/planos/metro.md`, con su inventario automático): la decisión de cada archivo y el contenido pasado a JSON.
2. **El juego,** sobre el mundo y los sistemas comunes:
   - Rosalba de guía;
   - trenes, cables, tranvía y buses sobre sus recorridos reales, con la física de Codex;
   - **solo créditos**, con un **sistema nuevo de bonificaciones**.
3. **Su APK,** con su propio `appId`. Los guardados `elmetro.v1`, si se importan, con migración.

---

## E · Gemini / Antigravity (prompt)

> **Relevo del autor · 28-nov-2026:** Eón (ChatGPT) asume también los encargos de Gemini/Antigravity. Se preservan sus aportes y firmas históricos; los nuevos trabajos se firman documentalmente como Eón. Se mantienen reglas de rama y revisión central; no sustituye por ello a Claude. Registro único: `docs/ENTREGA-TECNICA-EON.md`, capítulo 25.

Tu papel: el arte, la interfaz, los textos, el inventario del contenido, las referencias y la revisión visual. **Nada de subir a `main`:** tus ramas son `ia/gemini/<tema>`.

| # | Encargo | Entrega |
|---|---|---|
| G‑1 | **Las referencias:** continúa `docs/REFERENCIAS.md`, que ya tiene las del autor, las 13 de Turno Cero y las de los documentos. Busca más en `motorcity/docs/referencias/` y en los informes de cada juego. Para cada una, anota dónde aparece y **qué se toma**. | `docs/REFERENCIAS.md` |
| G‑2 | **El inventario del contenido** de Run Scooter, EnCicla y El Metro, pasado a JSON: textos, misiones, diálogos, fichas y consejos. Cada uno con «se conserva», «se mejora» o «se deja». | `contenido/<juego>/*.json` + un resumen en `docs/planos/` |
| G‑0 | **El diseño de Orbe:** el mapa de la isla, de unos 3 × 2 km, con sus barrios (las zonas de Run Scooter), la sede de EMSAY con su rotativa, la costa, el Malecón, el Puente del Río Mundo, las lomas, el puerto y el aeropuerto. También **las pistas del Señor Lugares** escondidas en la isla (R12), y, para F3 y F4, las fichas del aeropuerto de Rionegro, Las Palmas y Guatapé (R13). Las vías y las ciclovías llevan la lógica de una ciudad real: anchos, cruces, semáforos y bifurcaciones. | `docs/orbe/diseno.md` + un plano en imagen (sin texto ni logos) |
| G‑3 | **La dirección de arte de Run City:** el estilo de Run Scooter (paletas por tema que cambian por tramos) llevado al mundo abierto. Los materiales de Medellín en la versión plana y facetada, y la noche. **Sin texto ni logos.** | `docs/arte/direccion-run-city.md` + paletas en JSON |
| G‑4 | **Una ficha visual por zona detallada del valle** (para F3, después de Orbe): los hitos que deben reconocerse y su silueta. Las medidas no se inventan. | `docs/zonas/<zona>.md` |
| G‑5 | **La interfaz** de Run City y de los dos derivados sobre la misma base. Botones de 44 px o más, contraste AA, a 412 × 860 en vertical y horizontal, y que no tape la vista. | `comun/ui/` (diseño) + capturas |
| G‑6 | **Los guiones**, como borradores para el autor: EMSAY llega desde Orbe; el Señor Lugares; Gómez y Las Bicis; Rosalba y El Transporte Público. | `contenido/*/guion.json` + `.md` |
| G‑7 | **La revisión visual** de cada versión que se publique. | `docs/revisiones/AAAA-MM-DD-gemini.md` |

## F · ChatGPT / Codex (prompt)

> **Relevo del autor · 28-nov-2026:** Codex agotó su uso. Eón (ChatGPT) asume los encargos de esta sección, incluidos el trabajo pendiente de Codex y sus propios avances. Debe reconciliar, mejorar y publicar por PR; conserva las funciones de los demás agentes e integradores. Registro único y plan vigente de esta entrega: `docs/ENTREGA-TECNICA-EON.md`, capítulo 12. El capítulo 11 queda como antecedente, no como delegación vigente.


Tu papel: lo técnico pesado. **Nada de subir a `main`:** tus ramas son `ia/codex/<tema>`. **El motor se toca solo en `motorcity/motor-v6`,** por PR allá.

| # | Encargo | Entrega | Cómo se acepta |
|---|---|---|---|
| X‑0 | **Orbe en datos:** del diseño de Gemini (G‑0) a sectores **con el mismo formato que el valle**: la red vial, las ciclovías como grafo con cruces y bifurcaciones, las pendientes, los barrios y los hitos. Va con una herramienta para editarlo y validarlo. | `mundo/orbe/` + `mundo/tuberia/orbe.py` | la validación de geometría en verde: nada encima de las vías y la red continua |
| X‑1 | **La red de ciclorrutas del valle para la carrera** (F3): del Motor del Valle y OSM a un grafo con trazado, ancho, pendiente, **cruces con calles** (semáforo o cebra) y bifurcaciones. Cada dato con su fuente y su nivel de confianza. Empieza por el Centro. | `mundo/tuberia/red_ciclo.py` → `mundo/sectores/` | cotejado contra OSM en 20 puntos |
| X‑2 | **Los sectores del mundo:** la red vial, las huellas y alturas, el relieve, y los hitos de las 12 zonas, empaquetados por sector. | `mundo/tuberia/empaquetar.py` | cada sector de 200 KB o menos |
| X‑3 | **El cargador por cercanía** en el motor. | `motorcity/motor-v6/src/sectores.js` | 0 sectores visibles pendientes a los 2 s, a 30 km/h |
| X‑4 | **La física con escala real:** a pie, la bici y los vehículos de Run Scooter llevados a escala real; y trenes, cables y tranvía sobre su recorrido. | `motorcity/motor-v6/src/fisica/` | fórmulas con su fuente; pruebas con valores conocidos |
| X‑5 | **Las pruebas honestas** con Playwright, que esperan por estado. | `pruebas/` | estables también en la CI lenta |
| X‑6 | **La app web sin conexión y las 3 APK:** Run City, EnCicla y El Metro. | `.github/workflows/apk.yml` | las 3 instalan y abren en modo avión |

---

## G · Respaldo: si Claude ya no puede seguir (Gemini o Codex)

**Cuándo se usa:** solo si el autor lo dice. Una sola IA hace de integradora; las demás siguen con lo suyo.

1. **Primero el inventario.** Lee este plan, la bitácora, el buzón de los últimos 7 días y los PR abiertos. Escribe en `coord/buzon/AAAAMMDD-HHMM-respaldo-inventario.md`:
   - las ramas sin unir;
   - los PR en verde y en rojo;
   - lo que está a medias;
   - lo que necesita al autor.

   **Mándaselo al autor y espera su OK.**
2. **Sin preguntar puedes:**
   - correr pruebas;
   - unir un PR que ya existe si está en verde en la CI y en local, no cambia decisiones del autor y lo pide el plan;
   - arreglar un fallo que tú mismo causaste.
3. **NUNCA, sin el OK escrito del autor:**
   - subir a `main`, forzar un push, borrar ramas o reescribir la historia;
   - publicar en rojo;
   - cambiar el plan o sus decisiones (R1–R9);
   - borrar contenido o guardados;
   - meter marcas o personajes ajenos;
   - subir llaves o datos personales.
4. **Cómo se prueba y se publica cada repositorio:** como dice `motorcity/docs/valle3d/RELEVO-DE-RESPALDO.md` § 4. En `Run-City`: `node pruebas/todo.mjs` y la CI.
5. **Si algo falla y no sabes por qué,** no lo arregles a ciegas: escríbelo con la salida exacta y pregúntale al autor.
