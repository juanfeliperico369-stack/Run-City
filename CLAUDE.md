# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Run City

> **Lo vigente (15‑dic‑2026), en este orden:**
> 000000. **Desde el 15‑dic Run City tiene su propia sección (el autor): `docs/RELEVO-SECCION-RUN-CITY.md`** trae el prompt, los repositorios, las reglas y lo que falta, en orden, y **`docs/BIBLIA-RUN-CITY.md`** el juego entero (todo junto, con el código: `node herramientas/biblia.mjs`, y como artefacto «biblia-run-city» de cada publicación). El Claude central vuelve al motor (`motorcity`) y a Turno Cero; EnCicla 3D y El Metro 3D siguen cada una con su sección, en sus repositorios. Donde choque con lo de abajo, manda este.
> 00000. **Lo último: `docs/RELEVO-15DIC.md`** (Claude A, 14‑dic): la 0.41.0 publicada, el PR #180 de Claude B por arreglar y lo que falta, en orden, con sus prompts.
> 0000. **Lo nuevo del autor (13‑dic, tarde): `docs/PEDIDO-DEL-AUTOR-13DIC.md`.** La bici de mundo abierto (como en GTA San Andreas y otros juegos de bici), el manejo y las carreras (Need for Speed, la Fórmula 1, NASCAR) para Run City y luego Turno Cero, las cámaras de las ediciones (EnCicla 3D cenital y ajustable; El Metro 3D cenital siempre; sus modos sobre el valle) y el mapa minimalista. Trae el reparto entre Claude A y Claude B, la investigación con sus fuentes y los prompts. Solo se toman mecánicas: ningún nombre, arte, música ni nivel de esos juegos en lo que ve el jugador. Se suma al de abajo; primero se termina lo que venía.
> 000. **MANDA SOBRE TODO: `docs/PEDIDO-DEL-AUTOR-12DIC.md`** (el autor, 12‑dic). **Claude A es el Claude central desde el 12‑dic y lleva el proyecto;** Claude B lo ayuda (§ 4). Trae:
>     - las respuestas del autor a D‑12, M‑21, M‑22 y Pages;
>     - el plan por bloques. **Solo trabajan Claude A y Claude B** (el autor, 12‑dic: «nada de Codex, ChatGPT, Gemini o Antigravity»):
>       - A (Claude A), el mundo: las calles aplanadas, las ciclorrutas verdes, el mapa de Run City, la ciudad desde los cerros, lo fiel sobre terreno aplanado y Orbe;
>       - B (Claude B), el juego y la vida: la física 3D de las ediciones, el modo sin fin como Run Scooter, El Metro 3D, la gente, el tráfico y los controles de Run City;
>     - lo que no cambia en EnCicla 3D y El Metro 3D: su GPS, sus interfaces, y que no llevan Orbe;
>     - la investigación y el reparto con sus prompts.
> 00. **Sigue mandando donde no choque: `docs/PEDIDO-DEL-AUTOR-7DIC.md`** (el autor, 7‑dic en la noche). **El Claude central se encarga de entregar los videojuegos definitivos** (§ 4). **Primero se termina Run City de verdad:** se unen ya las ramas de las otras IA y siguen la topografía falsa y la física (`node herramientas/escanear-valle.mjs`), los dibujos, la vida y el tráfico de Run Scooter, Orbe con forma de isla, el valle explorable entero y el rendimiento. **Al final, con el mundo del valle terminado,** EnCicla 3D y El Metro 3D se hacen sin rehacer nada: se toman los juegos ya establecidos y solo se intercambia su mundo 2D por el 3D. Revisar y aprobar va absolutamente al final.
> 0b. **Lo último: `docs/RELEVO-SABADO-12DIC.md`** (el Claude central, 9‑dic en la noche, para el sábado 12‑dic).
>     - Lo que el autor vio mal en el valle, para arreglar primero: las ciclorrutas cortadas, la estación sobre la cancha, la cancha mal construida, las vallas, puertas y porterías de colegios, universidades y unidades deportivas, y los controles.
>     - **EnCicla 3D hecha en su repositorio**, BicicletasUno (`src/3d/`, PR #22), como el juego original entero con el mapa en 3D.
>     - **El Metro 3D**, para hacer igual en MetroZero.
>     - **La investigación de la próxima revolución:** jugabilidad, controles, filtros, memoria y densidad, personajes con esqueleto, skateparks y parkour, y el mundo vivo.
>     - El reparto, con los prompts.
>     - **Las ediciones de `ediciones/` quedan retiradas**: el autor rechazó el puente.
>     - Donde choque con lo de abajo, manda este.
> 0a. **Antes: `docs/RELEVO-10DIC.md`** (el Claude central, 9‑dic en la noche). Run City 0.35.0, la versión central: EnCicla 3D y El Metro 3D con el juego original entero, la demo de Turno Cero, los emblemáticos, el acabado híbrido y la flexibilidad (nada se cruza). Trae lo que falta para cada IA, con sus prompts. Para las interfaces y el estilo, la skill `run-city-estilo-e-interfaz`. Donde choque con lo de abajo, manda este.
> 0. **Antes: `docs/RELEVO-8DIC-PENDIENTES.md`.** El 7‑dic en la tarde el autor le dio el mando al Claude B. Ahí está todo lo pendiente, explícito y en orden: los semáforos del valle y un ciclo por juego (pedido del autor), unir el #158 y el PR del Claude B, los PR de Gemini y Eón, los modos iguales que faltan, y los links y APK de hoy. Donde choque con el § 2 del relevo de abajo, manda este.
> 1. **El relevo: `docs/RELEVO-8DIC.md`**, para el Claude central del martes 8‑dic. Su § 0 trae lo último: Run City 0.30.0 «Desde el cerro» (la fidelidad del valle por la tubería, la pasada medida de rendimiento y la ronda del 6‑dic unida). Su § 2 trae el trabajo de cada IA, con sus prompts. Manda sobre los relevos anteriores.
> 2. **La ronda del 6‑dic en la noche: `docs/RONDA-6DIC-NOCHE.md`.** La matriz de los modos de los juegos originales contra las ediciones 3D, la vibra de cada juego y los links que se le entregan al autor (§ 9).
> 3. **El plan que manda: `docs/PLAN-RUN-CITY.md`.** Run City es el juego central sin marcas: el nuevo Run Scooter, en un mundo abierto 3D del Valle de Aburrá, sobre el motor único **Motor City**. Sobre el mismo mundo van dos juegos derivados, **EnCicla** y **El Metro**, cada uno con su propia APK.
> 4. **La F7 · Pulir y publicar: `docs/F7-PULIR-Y-PUBLICAR.md`**: la accesibilidad, la ficha de Google Play, la DNDA, las pruebas con personas y quién hace qué.
> 5. **Las preguntas pendientes del autor: `docs/PREGUNTAS-PENDIENTES.md`.** El autor pidió el 6‑dic seguir desarrollando con licencias creativas y guardar ahí lo que no ha podido contestar. Cada pregunta trae lo que se decidió mientras tanto. Lo provisional se hace de modo que se pueda deshacer: los ajustes nuevos vienen apagados, y no se rompe el guardado.
>
> **Historia** (ya no mandan; sirven para saber de dónde viene algo): los relevos del 5‑dic (`docs/RELEVO-5DIC.md`), del 2‑dic (`docs/RELEVO-2DIC.md`) y del 1‑dic (`docs/RELEVO-1DIC.md`) y el reparto del 30‑nov (`docs/REPARTO-30NOV.md`). Los prompts de arranque de cada IA y el respaldo si Claude no puede seguir están en `docs/RELEVOS.md`; donde choquen con el relevo vigente, manda el relevo.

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
