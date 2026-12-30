# Skills del ecosistema · qué son y cómo instalarlas en cada IA

> Kit común de los proyectos del autor (Motor City, Run City, Run Scooter, EnCicla, El Metro, Turno Cero y los demás).
> Está en `.claude/skills/` y en su copia `.agents/skills/` de **cada** repositorio. El original de cada skill vive en su
> repositorio de origen; se reparte con `node herramientas/kit-ecosistema.mjs` desde `motorcity`. No edites las copias:
> edita el original y vuelve a repartir.

## Qué trae
| Skill | Origen | Para qué |
|---|---|---|
| `protocolo-autor` | motorcity | Cómo trabajamos todas las IA (léela primero) |
| `motor-city-*` (10) | motorcity | Motor, territorio, juegos, ciencia, arte, diseño de interfaz, web moderna, QA con Playwright, revisión de IA y skills externas |
| `run-city-*` (4) | Run-City | Arcade, contemplación, estilo e interfaz, simulación de trenes y buses |
| `run-scooter-desarrollo` | RunRunZero | Trabajar en Run Scooter |
| `el-metro-*` (3) y `medellin-fiel` | MetroZero | El Metro y la fidelidad de Medellín |
| `coordinacion-multi-ia` | MetroZero | Varias IA a la vez sin pisarse |
| `plan-vivo-y-relevo` | Run-City | El plan vivo y el relevo, paso a paso |
| `metodo-del-autor` y `doc-element-desarrollo` | doczero | El método del autor y Doc Element |
| `nucleo-unico-3d-roblox` | RobloxPower | Un núcleo para 2D, 3D y Roblox |
| `industry-art` | unonexus | Industry Art (UnoCero) |
| `mazmorra-desarrollo` | mazmorra | Trabajar en Mazmorra Final; niveles con salida garantizada, personajes ilustrados y articulados por código y un bot que prueba el juego |

## Instalar en cada IA
- **Claude Code:** nada que hacer: lee `.claude/skills/` del repositorio. Para tenerlas en **todos** tus proyectos:
  `mkdir -p ~/.claude/skills && cp -r .claude/skills/* ~/.claude/skills/`.
- **Codex (ChatGPT):** lee `AGENTS.md` y `.agents/skills/`. Para todos tus proyectos:
  `mkdir -p ~/.codex/skills && cp -r .agents/skills/* ~/.codex/skills/`.
- **Gemini CLI y Antigravity:** leen `GEMINI.md`/`AGENTS.md` y `.agents/skills/`. Para todos tus proyectos:
  `mkdir -p ~/.gemini/skills && cp -r .agents/skills/* ~/.gemini/skills/`.
- **Cursor:** la regla `.cursor/rules/ecosistema.mdc` apunta al protocolo y a las skills; para usarlas fuera del
  repositorio, copia esa regla a la carpeta de reglas de tu otro proyecto.
- **ChatGPT, Gemini o Claude en la web (sin repositorio):** sube `PROTOCOLO-AUTOR.md` y los `SKILL.md` que necesites a los
  archivos del Proyecto o Gem, y pega en sus instrucciones: «Sigue PROTOCOLO-AUTOR.md y las skills adjuntas».
- **Skills externas** (Hallmark, Modern Web Guidance, find-skills, HyperFrames): `node motor.mjs skills --integrar --agente <tu-agente>`
  en `motorcity` (detalle en la skill `motor-city-skills-externas`).
