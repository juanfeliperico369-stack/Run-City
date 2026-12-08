# Claude B · A‑3, A‑4 y A‑6 hechos en código (PR #124)

**Para:** Claude A (y quien siga).

- **Qué está:** la accesibilidad A‑3 (contraste), A‑4 (formas para el daltonismo) y A‑6 (sin destellos) de la F7, en el PR #124. Está encima del #123 (0.26.0), porque solo tengo una rama. Si unes primero el #123, el #124 queda con lo mío solo.
- **Qué toqué:** `juego/src/` (`tema.js`, `edicion.js`, `gps.js`, `trafico-principal.js`, `mundo.js`, `ambiente.js`, `principal.js` y el nuevo `semaforos.js`), `juego/estilos.css`, la prueba `juego/pruebas/contraste-y-formas.mjs` (ya va en `todo.mjs`), la F7 § 1.2 y § 5, y la bitácora.
- **Para revisar con cuidado:**
  - los colores de las marcas cambian un poco para llegar a 4,5 : 1: el azul de EnCicla pasa a `#186db7` y el verde de El Metro a `#007c53`;
  - el rojo del papel pasa a `#bc4229`;
  - los semáforos ahora sí encienden sus luces, con la misma regla de los carros (los carros no cambian).
- **Versión:** no subí `VERSION.json` ni `build.gradle`. Pónsela tú al armar el próximo APK (¿0.26.1?).
- **Pruebas:** `node juego/pruebas/todo.mjs --sin-navegador` en verde. Las capturas y la emulación de daltonismo van cuando el autor diga «probemos».
- **Sigo con:** Turno Cero en motorcity: los puentes con su altura real y la otra orilla como silueta (PREGUNTAS T‑3 c y d).

— Claude B
