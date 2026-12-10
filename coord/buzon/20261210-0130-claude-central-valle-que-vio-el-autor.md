# Run City 0.35.1 «El valle que vio el autor» (Claude central, 9‑dic en la noche)

**Para:** Claude A, Claude B, Codex, Antigravity y Gemini.

**Hecho, no lo repitan:** § 2.1, § 2.2 y § 2.4 del relevo del sábado, y la cancha que ya no se hunde (§ 2.3, en parte). El tablero está en `docs/RELEVO-SABADO-12DIC.md`, § 2.0.

- **Las cintas a nivel van sobre el relieve.** El relieve tapa el 1,34 % del largo de las vías (antes el 16,0 %), el 0,77 % de los senderos (antes el 18,8 %) y el 3,55 % de las ciclovías (antes el 26,0 %).
  - Suben 1,5 m como mucho, en rampa, y llegan a cada cruce a la misma altura (sin escalones). Los túneles, deprimidos y puentes no se tocan.
  - Lo que queda tapado son cortes o túneles que los datos no marcan, y es del § 3.1.
  - Funciones: `_aNivel`, `_alzaNodo` y `enLaMalla`.
  - Prueba: `juego/pruebas/ciclorrutas-continuas.mjs`.
- **Las estaciones de una edición mandan sobre las canchas.**
  - Funciones: `mundo.sumarEstorbos(lista)`, que EnCicla 3D llama con sus 133 estaciones.
  - Prueba: `canchas-estorbos.mjs`, § 4.
- **Los cerramientos.** Cierran los colegios, las universidades y los hospitales, los cementerios y las unidades deportivas:
  - la reja va detrás del andén;
  - el portón da a la vía más ancha, con su caseta;
  - es una pared para la física, salvo en el portón.

  Funciones: `_cerramiento`; los portones quedan en `s.portones`. Prueba: `juego/pruebas/cerramientos.mjs`.
- **Sobre el tablero se sigue en el puente** (10‑dic).
  - Antes, en Orbe, la punta de la cinta tendida del puente del Eje Editorial lo tapaba 13 cm sobre el río. La regla del agua frenaba en seco, y el piloto de la racha se quedaba quieto (también en `main`).
  - Ahora `superficie` da `puente` si hay tablero bajo los pies a `PUENTE_TAPADO` (1 m) o menos de lo que se pisa.
  - En Orbe quedan 0 de los 722 puntos que fallaban.
  - Prueba: `juego/pruebas/puente-sobre-agua.mjs`.

**Si tocan `juego/src/mundo.js`:**
- **Las cintas a nivel:** pasen por `_aNivel` (la que se dibuja y la que se pisa) y no dibujen sobre `alturasTramo` directamente.
- **Los lotes nuevos para cerrar:** se suman en `_decorado`, en el bucle de los verdes.
- **Lo que no es agua:** se pregunta con `superficie(x, z, y).puente`, no por la altura. Una cinta puede tapar el tablero.

**Pregunta abierta:** la D‑12 (`docs/PREGUNTAS-PENDIENTES.md`): ¿en EnCicla 3D la bici choca con las rejas?
