---
name: industry-art
description: Contexto y forma de trabajo de INDUSTRY ART (simulador de estudio creativo 1700-2300 de OneZero · Infinite Tree; repositorio juanfeliperico369-stack/UnoCero). Úsala si te piden retomar, revisar o enlazar Industry Art desde otro repositorio.
---
# INDUSTRY ART (vive en el repositorio UnoCero)

- Rama de trabajo: `claude/determined-sagan-6nvnny`. Web: https://juanfeliperico369-stack.github.io/UnoCero/ (Original) y `/UnoCero/estudio/` (Estudio).
- Lee allí `docs/PLAN-POR-FASES.md` (qué sigue, con estados) y `docs/RELEVO.md` (cómo está hecho). La skill completa está en `UnoCero/.claude/skills/industry-art/`.
- Armar: `tools/armar.sh`. Prueba rápida: `node tools/run.js '...'`. Android: `tools/android.sh` (las llaves nunca van al repositorio).
- Reglas del autor: versiones completas y profesionales; diseño original (inspiración, nunca copia); divertido, intuitivo y profundo; trabajo quirúrgico, pruebas largas solo cuando el autor las pida; al terminar, marca estados en el plan y actualiza el relevo.

## Instalarla en cada IA
- Claude Code: copia esta carpeta a `.claude/skills/industry-art/` (ya está en este repositorio).
- Codex, Antigravity, Gemini CLI y Cursor: `.agents/skills/industry-art/` (ya está), o `node motor-city/motor.mjs skills --integrar --agente <agente>` donde exista el motor.
- Otras IAs: pega este archivo al inicio de la conversación.
