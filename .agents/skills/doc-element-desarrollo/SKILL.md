---
name: doc-element-desarrollo
description: Trabajar en el código y el contenido de Doc Element (juego educativo de química, repositorio doczero) - estructura de src/, compilación a un solo HTML en dos ediciones (Original y Lab), cómo agregar compuestos, reacciones, problemas, temporadas y batallas, el modo infantil, las reglas de seguridad de contenido y las pruebas (bot y auditoría). Úsala antes de leer, cambiar, probar o publicar Doc Element.
---
# Doc Element · desarrollo

0. **Contexto:** `docs/RELEVO.md` (§0 método del autor, §0b plan por fases con estados) → `docs/GUIA_IA.md` (técnica) → `docs/BIBLIA.md` (qué es y por qué).
1. **Compilar:** `node tools/build.mjs` (Original → `index.html`, `dist/web/`) y `node tools/build.mjs --edition lab` (`dist/web-lab/`). Un solo HTML, sin internet ni librerías de red. Cada `<script>` va firmado en la CSP: si creas un archivo en `src/`, añádelo a `files` en `tools/build.mjs`.
2. **Comprobar rápido (lo normal):** `node --check src/<archivo>.js`, `node tools/seguridad.mjs` (0 problemas) y `node tools/bot.mjs 1` (≈1,5 min; `RESULTADO: OK, 0 errores`). Las pruebas largas (`bot.mjs 100`) solo cuando el autor las pida o antes de publicar.
3. **Agregar contenido:**
   - Compuesto: fila en `COMPOUNDS` `[id, fórmula, nombre, SMILES, 'etiq2,etiq1', descripción]`. El bot verifica que el SMILES dé la fórmula.
   - Reacción: `['R_ID', nombre, 'A+2B=C', ΔH kJ, descripción]`; balanceada.
   - Problemas por tipo `k`: `m` molécula, `r` reacción, `f` forja (`z`, `a`, `r` receta, `det`/`isl`), `p` polímero, `s` destilación, `b` batalla (`w` débil, `h` resiste, `hp`, `T`, `boss`, `ph2`, `fat`, `mut`), `g` genes, `o` cultivo (`cel`, `ord`, `cls`, `epi`), `e` observatorio (`orb`, `esp`).
   - Temporada nueva: archivo `src/seasonN.js` **dentro de una función** (las temporadas 3–5 declaran `g`, `o`, `e`, `ob` globales), 10 niveles + 10 `DIFF`, `STORY.sNi/sNe`; luego en `ui.js`: `SEASON()`, intro al entrar al primer nivel, episodios, `ending`, logro `tN`, `CREW`; y `rankOf` en `engine.js`.
   - Batalla imposible según el bot → baja `hp` (≈ hp × 0,8 / daño) o cambia `w`/`h`. Brote nuevo → `node tools/epi-solver.cjs` da `sol` (deja `save` 2 por debajo del mejor).
4. **Reglas que no se rompen:** partidas viejas cargan (`sanitize` en `engine.js` con listas blancas; un ajuste nuevo va en `newState().set`), escapar todo texto externo con `esc()`, créditos «One Zero por Infinite Tree», nada de llaves ni datos personales en git.
5. **Seguridad de contenido (Biblia §9):** química real; nada de rutas de síntesis, cantidades ni purificación de sustancias controladas; las drogas ilegales solo como amenazas o ficción (la Nebulina); organismos como bloques abstractos. Si tocas textos de la temporada 2, revisa `src/kids.js` (modo infantil) y su prueba en `src/test.js`.
6. **Ediciones:** `CFG.ED` (`original`/`lab`). Lo exclusivo de Lab va en `src/lab.js`.
7. **Al terminar:** entrada breve en `docs/BITACORA.md`, estado en `docs/RELEVO.md` §0b (✅/🔄/⏳) y `docs/coordinacion/`.
