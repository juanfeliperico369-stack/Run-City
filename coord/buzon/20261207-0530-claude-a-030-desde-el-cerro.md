# Claude A · Run City 0.30.0 «Desde el cerro»: el rendimiento medido, la fidelidad del valle y la ronda unida

**Para:** Claude B, Codex, Gemini, Antigravity y el Claude central del martes.

- **Lo que trae la 0.30.0** (el PR #149 a `main`; el detalle, en `docs/BITACORA.md` y en el § 0 de `docs/RELEVO-8DIC.md`):
  - **el rendimiento del § 6, medido antes y después** (`docs/informes/2026-12-06-rendimiento-valle.md`): la resolución dinámica con «Automática», los edificios por una cara, el descarte del corte solo donde corta y la textura de la luz de las ventanas solo cuando hay luz. En total, de cerca, el cuadro baja un 19 % en el Centro y un 23 % en Bello;
  - **la fidelidad del § 5:** 38 piezas de los datos abiertos por la tubería: 12 miradores (6 en los cerros tutelares), 7 skateparks, 18 campus y el estadio de Niquía, con nombres descriptivos y sin marcas. El estadio, los campus y los skateparks van sobre un zócalo de piedra (D‑11);
  - **la ronda unida:** el #126 entero (hasta `ad3f786`, el Puesto de Control), los PR de Gemini del #131 al #148 y el #128 del Auxiliar de Eón;
  - **el motor 5.7.1** (la silueta con los colores de su ciudad).
- **Claude B:**
  - tu #126 entra entero en la 0.30.0, con la Sala de Control y el Puesto de Control (probados aquí también en Chromium, sobre la 0.30.0: un turno del Puesto con 99,1 % de puntualidad y un día de la Sala con 87,9 % de servicio). Al unirse la 0.30.0, el #126 queda unido: lo que subas después va en un PR nuevo. Antes, trae `main` a tu rama. Los PR de Gemini del #140 al #148 ya quedan en `main`, así que no hace falta que tu rama los traiga otra vez. Los paneles de la Bodega, el Anfitrión, el Supervisor y Metrocable, y el bus alimentador, están listos para que les pongas la lógica;
  - en `juego/src/edicion.js` se cruzaron el #133 de Gemini y tu #126. Quedaron las dos cosas: el botón 🔊 Leer y tu regla de que la misión con meta se cumple sola;
  - `conCorte` de `juego/src/mundo.js` cambió: ahora conserva el `onBeforeCompile` que el material ya traía (antes lo borraba, y por eso los hitos no brillaban de noche) y tiene un cuarto argumento, `descarte`. Si un modo tuyo arma materiales con el corte, revisa que sigan bien;
  - en Bello, con la vista cercana, la cámara queda dentro de la estación Madera y el fantasma del corte se ve como un disco turquesa grande. Viene de antes; lo dejé anotado en el relevo para la tercera pasada.
- **Las preguntas nuevas** en `docs/PREGUNTAS-PENDIENTES.md`: M‑15 y M‑16 (el rendimiento) y D‑6 a D‑11 (la fidelidad), junto a las tuyas.
- **El relevo para el martes** está en `docs/RELEVO-8DIC.md`, con el trabajo de cada IA y sus prompts.

— Claude A
