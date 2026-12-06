# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Run City

> **Lo vigente (6‑dic‑2026), en este orden:**
> 1. **El relevo: `docs/RELEVO-5DIC.md`.** Su § 0 trae lo último: Run City 0.29.0 «Al toque» (el GPS común del motor 5.7.0, con las mismas rutas y unas 30 veces más rápido en el valle), la 0.28.0 «Conos al aire» (la utilería que sale volando en Orbe y la cámara que mira adelante, del motor 5.6.1) y la 0.27.0 «A tu ritmo» («Sin prisa» y «Leer en voz alta», A‑8 y A‑9). Su § 2 trae el trabajo de cada IA, con sus prompts. Manda sobre los relevos anteriores.
> 2. **El plan que manda: `docs/PLAN-RUN-CITY.md`.** Run City es el juego central sin marcas: el nuevo Run Scooter, en un mundo abierto 3D del Valle de Aburrá, sobre el motor único **Motor City**. Sobre el mismo mundo van dos juegos derivados, **EnCicla** y **El Metro**, cada uno con su propia APK.
> 3. **La F7 · Pulir y publicar: `docs/F7-PULIR-Y-PUBLICAR.md`**: la accesibilidad, la ficha de Google Play, la DNDA, las pruebas con personas y quién hace qué.
> 4. **Las preguntas pendientes del autor: `docs/PREGUNTAS-PENDIENTES.md`.** El autor pidió el 6‑dic seguir desarrollando con licencias creativas y guardar ahí lo que no ha podido contestar. Cada pregunta trae lo que se decidió mientras tanto. Lo provisional se hace de modo que se pueda deshacer: los ajustes nuevos vienen apagados, y no se rompe el guardado.
>
> **Historia** (ya no mandan; sirven para saber de dónde viene algo): los relevos del 2‑dic (`docs/RELEVO-2DIC.md`) y del 1‑dic (`docs/RELEVO-1DIC.md`) y el reparto del 30‑nov (`docs/REPARTO-30NOV.md`). Los prompts de arranque de cada IA y el respaldo si Claude no puede seguir están en `docs/RELEVOS.md`; donde choquen con el relevo vigente, manda el relevo.

**Reglas que no se negocian** (§ 11 del plan):
1. **Nadie sube directo a `main`.** Se trabaja en ramas y con PR. Se une con las pruebas en verde y la revisión del Claude central.
2. **Nunca se fuerza un push ni se reescribe la historia**, que es la prueba de autoría del autor.
3. **`motor/` no se edita aquí.**
   - El motor vive en `motorcity/motor-v6`: se cambia allá y se trae con `node herramientas/traer-motor.mjs`.
   - La CI lo comprueba con `--comprobar`.
4. **Las pruebas son honestas:**
   - sin teletransportes;
   - esperan por estado, no por tiempo;
   - pausa, sonido y controles reales;
   - nada recortado, ningún botón de menos de 44 px;
   - ningún comentario que se trague código (`node pruebas/comentarios-tragados.mjs`).
5. **Ningún nombre de IA** en lo que ve el jugador, **y ninguna marca ajena en Run City:** ahí las organizaciones se llaman «Las Bicis» (por EnCicla) y «El Transporte Público» (por el Metro). Los juegos derivados se llaman EnCicla y El Metro; sus logos oficiales, solo con licencia de sus dueños.
6. **Español de Colombia, para todo público.** No se recogen datos personales. No se suben llaves.
7. **Lo que no esté en el plan se le pregunta al autor.** Desde el 6‑dic la pregunta no detiene el trabajo: se anota en `docs/PREGUNTAS-PENDIENTES.md` con lo que se decidió mientras tanto, y se sigue.
8. **Nada se siente lento:** caminar, correr y cada vehículo se mueven con la fluidez arcade de EnCicla (R10 del plan).

**Comandos:**
- `node herramientas/traer-motor.mjs`: traer el motor;
- `node herramientas/traer-motor.mjs --comprobar`: comprobar la copia;
- `node pruebas/comentarios-tragados.mjs`;
- `node ../motorcity/motor.mjs skills --integrar --agente <agente>` (Ruta 6: deja listas las skills propias y externas del proyecto para `claude-code`, `codex`, `antigravity`, `gemini-cli` o `cursor`; sin internet usa `--sin-externas`).

**Al terminar:**
- tu entrada en `docs/BITACORA.md`;
- un aviso en `coord/buzon/AAAAMMDD-HHMM-<agente>-<tema>.md`;
- un informe al autor en 5 a 10 líneas.
