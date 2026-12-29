---
name: space-no-limits-desarrollo
description: Trabajar en Space No Limits (repositorio Space-No-Limits), el juego espacial en forma de cómic - vuelo, colonias, historia de cien niveles, expediciones sin fin, nueve idiomas, APK y PC. Úsala al tocar su código, historia, arte, balance, traducciones, tiendas o relevo.
---

# Space No Limits

1. Lee `docs/RELEVO.md` (reglas, mapa y tropiezos conocidos) y `docs/PLAN-VIVO.md` (estado). El diseño está en `docs/BIBLIA.md`.
2. El juego es un solo HTML que se arma: `node tools/construir.mjs`. Nunca edites `dist/`.
3. Comprueba en segundos: `node pruebas/rapida.mjs`. Revisa sintaxis, textos y juega los cien niveles con el piloto automático. Verde significa que se puede ganar, no que sea divertido.
4. Al crear una fase nueva, escribe `paso`, `pinta`, `hud` y `bot`. El `bot` es también la ayuda para quien no puede usar los controles.
5. Cuenta en `paso` con el `dt` que llega. Nunca uses el reloj ni los cuadros por segundo para mover algo.
6. Todo texto nuevo va en los nueve idiomas (`src/34-idiomas.js`); los de historia, en todos los idiomas de `HIST` a la vez (la prueba avisa si falta uno).
7. Un dato real por nivel, comprobado con fuente. Lo inventado se limita al Hilo y a las Hilanderas.
8. Arte por código: tinta gruesa, puntos de imprenta y tres colores por temporada (`docs/ARTE.md`). Nada de terceros.
9. No rompas partidas (`sinlimites.v1`), no agregues conexiones, no metas llaves. Rama y PR; nunca `push --force`.
10. Al cerrar: estados del plan, bitácora, reporte, relevo, `node tools/historia.mjs` y `node tools/todo.mjs`.
11. La luz (`src/12-luz.js`) ilumina el dibujo sin tocar la tinta. Toda fase conserva su dibujo plano de respaldo (`Luz.on`); ver `docs/ARTE.md`.
