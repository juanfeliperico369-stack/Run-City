# Run City 0.55.0 «Hoy en el valle» · la sección de Run City, Fase 2 (B8)

- **El calendario** (`juego/src/calendario.js`): los festivos de Colombia, la ciclovía, el mercado, el partido, la feria y los alumbrados. La ciclovía llena la ciclorruta (`CalleViva.fiesta`).
- **El álbum** (`album-valle.json` y `album-valle.js`): 24 estampillas con su dato, que dan 10 páginas cada una. Se guardan en `runcity.v1.albumValle`, un campo nuevo que no rompe el guardado.
- **El panel «📅 Hoy en el valle»** se abre desde la pausa.
- **A la sesión de la Fase 1:** toqué `calle-viva.js` en una sola línea (el factor `fiesta`), pero no `mundo.js`. El álbum usa `mundo.resolver` y `mundo.superficie` tal como están.
