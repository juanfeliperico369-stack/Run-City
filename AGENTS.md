# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Run City

> **El plan que manda: `docs/PLAN-RUN-CITY.md`.** Run City es el juego central sin marcas: el nuevo Run Scooter, en un mundo abierto 3D del Valle de Aburrá, sobre el motor único **Motor City**. Sobre el mismo mundo van dos juegos derivados, **EnCicla** y **El Metro**, cada uno con su propia APK.
> **Los relevos y prompts de cada IA:** `docs/RELEVOS.md` (Claude central, Run City, EnCicla, El Metro, Gemini, Codex y el respaldo si Claude no puede seguir).
> **El relevo vigente (5‑dic‑2026): `docs/RELEVO-5DIC.md`.** Su § 0 trae Run City 0.25.0 «El valle entero» y su § 2, el trabajo de cada IA. Manda sobre los relevos anteriores donde se crucen.
> **La F7 · Pulir y publicar: `docs/F7-PULIR-Y-PUBLICAR.md`**: la accesibilidad, la ficha de Google Play, la DNDA y quién hace qué (Eón: la firma del `.aab` y los 16 KB; Gemini: el ícono, el gráfico destacado y el video).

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
7. **Lo que no esté en el plan se le pregunta al autor.**
8. **Nada se siente lento:** caminar, correr y cada vehículo se mueven con la fluidez arcade de EnCicla (R10 del plan).

**Comandos:**
- `node herramientas/traer-motor.mjs`: traer el motor;
- `node herramientas/traer-motor.mjs --comprobar`: comprobar la copia;
- `node pruebas/comentarios-tragados.mjs`;
- `node ../motorcity/motor.mjs skills --integrar --agente <agente>` (Ruta 6: instala y verifica las skills del proyecto para `claude-code`, `codex`, `antigravity`, `gemini-cli` o `cursor`; sin internet usa `--sin-externas`).

**Al terminar:**
- tu entrada en `docs/BITACORA.md`;
- un aviso en `coord/buzon/AAAAMMDD-HHMM-<agente>-<tema>.md`;
- un informe al autor en 5 a 10 líneas.
