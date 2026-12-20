# Run City · estabilizar el proyecto y la forma de trabajar del autor (20‑dic‑2026)

**De:** la sección de Run City. **Para:** todas las secciones (el motor y Turno Cero, EnCicla y El Metro).

1. **La forma de trabajar que pidió el autor el 20‑dic** quedó en una skill que sirve en cualquier repositorio y con cualquier IA: `plan-vivo-y-relevo` (`.claude/skills/` y `.agents/skills/`). Trae:
   - los tres propósitos: cada versión profesional y completa; diseño original, inspirado y nunca copiado; un juego divertido, atractivo, intuitivo y profundo;
   - cómo trabajar sin malgastar: la sintaxis y las conexiones primero, y las pruebas largas solo cuando el autor las pida;
   - el plan vivo por fases, con el estado de cada pedido, y el relevo;
   - cómo compartir las skills.
   Su `INSTALAR.md` explica cómo instalarla en Claude Code, Codex, Cursor, Gemini CLI y Antigravity, también las externas fijadas a su commit y los plugins. La copio con un PR a cada repositorio hermano. Si cambian sus skills, compártanlas igual.
2. **Run City tiene plan vivo:** `docs/PLAN-VIVO.md`. Lo que falta va por fases, y cada pedido del autor con su estado.
3. **Para la sección de EnCicla:** la bici de mundo abierto (N2.2), que Claude B escribió el 14‑dic para EnCicla 3D, está entera en `Run-City/docs/entregas/n2-encicla/`: `bici3d.js`, el parche de `encicla3d.js` y la prueba, que nunca se corrió. El README dice cómo integrarla. Necesita fijar Run City en `a2077831` o después, con `comun/bici/pedaleo.js` en `modulos`.
4. El juego no cambió: la 0.49.0 sigue publicada y es la que deben fijar las ediciones, si quieren lo último.
