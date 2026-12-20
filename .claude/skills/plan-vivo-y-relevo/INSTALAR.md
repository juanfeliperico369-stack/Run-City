# Cómo instalar estas skills en cada IA

Las skills del autor viajan como carpetas: `<nombre>/SKILL.md`, a veces con otros archivos al lado. Sirven en cualquier repositorio, también fuera de los juegos.

## Las skills propias
Se copia la carpeta entera de la skill donde la busque tu IA:

| IA | En el repositorio | Para todos tus proyectos |
|---|---|---|
| **Claude Code** | `.claude/skills/<nombre>/` | `~/.claude/skills/<nombre>/` |
| **Codex** | `.agents/skills/<nombre>/` | `~/.agents/skills/<nombre>/` |
| **Cursor** | `.agents/skills/<nombre>/` (también lee `.cursor/skills/` y `.claude/skills/`) | `~/.agents/skills/<nombre>/` |
| **Gemini CLI** | `.agents/skills/<nombre>/` | `~/.agents/skills/<nombre>/` o `~/.gemini/skills/<nombre>/` |
| **Antigravity** | `.agents/skills/<nombre>/` (las versiones viejas leían `.agent/skills/`) | `~/.gemini/config/skills/<nombre>/` (antes `~/.gemini/antigravity/skills/`) |

- **En los repositorios del autor ya vienen las dos copias,** `.claude/skills/` y `.agents/skills/`, iguales. Con abrir el repositorio basta.
- **Si un repositorio trae el motor** (`motor-city/` o el propio `motorcity`), un comando deja todo listo, también las externas:
  `node motor-city/motor.mjs skills --integrar --agente <codex|antigravity|gemini-cli|cursor|claude-code>`
  (sin internet: `--sin-externas`). Cuando se edita una skill en `.claude/skills/`, `--sincronizar` la copia a `.agents/skills/`.
- **Si tu IA no carga skills,** pon en su archivo de instrucciones (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md` o una regla de `.cursor/rules/`) la línea: «Antes de trabajar, lee `.agents/skills/<nombre>/SKILL.md` y síguela».

## Las skills externas (de terceros, con su commit revisado)
La lista con su uso está en `motorcity/skills-externas.json`. Se instalan con el instalador oficial (`npx skills`), fijadas a su commit para no traer otra versión por accidente. Cambia `-a codex` por tu IA (`claude-code`, `cursor`, `gemini-cli` o `antigravity`), o añade `-g` para todos tus proyectos:

```bash
npx -y skills add Nutlope/hallmark@04977e15f3dfd6ee4b74c887dac3eb52665d6c92 --skill hallmark -a codex -y
npx -y skills add GoogleChrome/modern-web-guidance@64a6d708f5a43f2cd3fde5d4d7db3905ba1bdf65 --skill modern-web-guidance -a codex -y
npx -y skills add vercel-labs/skills@57217cf86ba38148a57af9e90d14a4c049558330 --skill find-skills -a codex -y
npx -y skills add heygen-com/hyperframes@a755e3f58588024cdbc3f698e3d7673a4760dbc2 --skill hyperframes -a codex -y
npx -y skills add gamedev-skills/awesome-gamedev-agent-skills@523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10 --skill game-feel -a codex -y
npx -y skills add gamedev-skills/awesome-gamedev-agent-skills@523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10 --skill level-design -a codex -y
npx -y skills add gamedev-skills/awesome-gamedev-agent-skills@523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10 --skill game-ui-ux -a codex -y
npx -y skills add gamedev-skills/awesome-gamedev-agent-skills@523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10 --skill camera-systems -a codex -y
npx -y skills add gamedev-skills/awesome-gamedev-agent-skills@523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10 --skill audio-design -a codex -y
npx -y skills add emalorenzo/three-agent-skills@f950f95ae3b13581546e6d6d8b2f88a08eb3e577 --skill three-best-practices -a codex -y
```

Las externas se instalan en la máquina de cada IA y **no se suben** al repositorio (el `.gitignore` las deja fuera).

## Los plugins de Claude Code
Van en `.claude/settings.json` del repositorio y Claude Code los ofrece al abrirlo:

```json
{
  "extraKnownMarketplaces": {
    "hallmark": { "source": { "source": "github", "repo": "Nutlope/hallmark" } },
    "googlechrome": { "source": { "source": "github", "repo": "GoogleChrome/modern-web-guidance" } },
    "hyperframes": { "source": { "source": "github", "repo": "heygen-com/hyperframes" } }
  },
  "enabledPlugins": { "hallmark@hallmark": true, "modern-web-guidance@googlechrome": true, "hyperframes@hyperframes": true }
}
```

Las otras IA usan las mismas tres como skills externas (los comandos de arriba).

## Qué skills hay
| Skill | Para qué | Dónde nace |
|---|---|---|
| `plan-vivo-y-relevo` | La forma de trabajar del autor: los tres propósitos, el plan vivo, el relevo y compartir las skills | Run‑City |
| `run-city-estilo-e-interfaz` | El acabado, la cámara de cada juego, la portada, los ajustes y el HUD | Run‑City |
| `run-city-arcade` | Los modos arcade con la vibra del juego | Run‑City |
| `run-city-contemplacion` | Los miradores y el valle visto desde lejos | Run‑City |
| `run-city-simulacion` | Los trenes, los buses y los cables | Run‑City |
| `motor-city-*` (10) | El motor, los mapas, el arte, la ciencia, la QA y la revisión | motorcity |
| `el-metro-*` y `medellin-fiel` | El Metro y la fidelidad de Medellín | MetroZero |
