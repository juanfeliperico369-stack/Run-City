# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Run City

> **Protocolo del autor (vale para toda IA y manda sobre lo viejo): `PROTOCOLO-AUTOR.md`.** Las skills del ecosistema están en `.claude/skills/` y `.agents/skills/`; cómo instalarlas en cada IA: `docs/SKILLS-ECOSISTEMA.md`.

> **Lo último (25‑dic‑2026): `docs/RELEVO-25DIC.md`**, con lo hecho en la 0.66.0, la 0.68.0 (la ciudad moderna), la 0.69.0 (hecho a mano), la 0.70.0 (la luz del valle), la 0.71.0 (en doce idiomas), la 0.72.0 (el cielo abierto y la auditoría aplicada) y lo que sigue. **Para auditar el proyecto entero: `docs/auditorias/PROMPT-AUDITORIA-TOTAL.md`.**

> **Lo vigente (20‑dic‑2026), en este orden:**
> 1. **`docs/RELEVO-SECCION-RUN-CITY.md`**: el prompt de la sección de Run City (desde el 15‑dic tiene su propia sección, con el mando definitivo del juego), los repositorios, las reglas y los límites con las otras secciones.
> 2. **`docs/PLAN-VIVO.md`**: lo que falta, por fases (0 estabilizar, 1 el mundo del valle, 2 el juego, 3 el rendimiento, 4 pulir y publicar), y cada pedido del autor resumido con su estado (✅ 🔄 ⏳ ❌ ⏹).
> 3. **La skill `plan-vivo-y-relevo`** (`.claude/skills/` y `.agents/skills/`): la forma de trabajar que pidió el autor el 20‑dic. Tres propósitos: cada versión profesional y completa; diseño original, inspirado y nunca copiado; un juego divertido, atractivo, intuitivo y profundo. Además: el código verificado por su sintaxis y sus conexiones, las pruebas largas solo cuando el autor las pida, nada de malgastar, el plan vivo, el relevo y las skills compartidas. Su `INSTALAR.md` explica cómo instalarlas en cada IA.
> 4. **`docs/BIBLIA-RUN-CITY.md`**: el juego entero en un documento (todo junto, con el código: `node herramientas/biblia.mjs`).
> 5. **`docs/PREGUNTAS-PENDIENTES.md`**: lo que el autor no ha contestado y lo que se decidió mientras tanto.
>
> **Los pedidos del autor que siguen mandando:** el detalle está en cada uno; el resumen y el estado, en el plan vivo.
> - el del 25‑nov (`motorcity/docs/PEDIDO-DEL-AUTOR-2026-11-25.md`): una sola cámara y nada pintado en el suelo;
> - el del 7‑dic (`docs/PEDIDO-DEL-AUTOR-7DIC.md`);
> - el del 12‑dic (`docs/PEDIDO-DEL-AUTOR-12DIC.md`), con lo que no cambia en EnCicla 3D y El Metro 3D: su GPS, sus interfaces y sin Orbe;
> - el del 13‑dic (`docs/PEDIDO-DEL-AUTOR-13DIC.md`): de los juegos de referencia solo se toman mecánicas;
> - la lista del 14‑dic en la noche (`docs/RELEVO-15DIC.md`, § 0000.2).
>
> **Historia** (ya no manda; sirve para saber de dónde viene algo):
> - los relevos del 15‑dic (`docs/RELEVO-15DIC.md`), del sábado 12‑dic, del 10‑dic, del 8‑dic y sus pendientes, del 5‑dic, del 2‑dic y del 1‑dic;
> - la ronda del 6‑dic en la noche, el reparto del 30‑nov y `docs/RELEVOS.md`;
> - los cortes del 17‑dic (`docs/ENTREGA-Y-PETICIONES-2026-12-17.md` y `PORTAFOLIO-ESTADO.md`).
>
> El plan de fondo sigue en `docs/PLAN-RUN-CITY.md` y la F7 en `docs/F7-PULIR-Y-PUBLICAR.md`.

**Reglas que no se negocian** (§ 11 del plan):
1. **Nadie sube directo a `main`.** Se trabaja en ramas y con PR. Se une con las pruebas en verde; desde el 15‑dic une la sección de Run City.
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
9. **La forma de trabajar del autor (20‑dic):** la skill `plan-vivo-y-relevo`. Lo que cambie en las skills se comparte con los repositorios hermanos.

**Comandos:**
- `node herramientas/traer-motor.mjs`: traer el motor;
- `node herramientas/traer-motor.mjs --comprobar`: comprobar la copia;
- `node pruebas/comentarios-tragados.mjs`;
- `node ../motorcity/motor.mjs skills --integrar --agente <agente>` (Ruta 6: deja listas las skills propias y externas del proyecto para `claude-code`, `codex`, `antigravity`, `gemini-cli` o `cursor`; sin internet usa `--sin-externas`).

**Al terminar:**
- los estados en `docs/PLAN-VIVO.md` y el relevo al día;
- tu entrada en `docs/BITACORA.md`;
- un aviso en `coord/buzon/AAAAMMDD-HHMM-<agente>-<tema>.md`;
- un informe al autor en 5 a 10 líneas, con los links.
