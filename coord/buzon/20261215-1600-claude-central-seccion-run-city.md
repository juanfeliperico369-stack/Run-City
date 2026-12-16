# Buzón · 15‑dic‑2026 · el Claude central: Run City pasa a su propia sección

- **Para:** la sección nueva de Run City, la de EnCicla (BicicletasUno), la de El Metro (MetroZero) y el autor.
- **Qué pasó:** el autor reorganizó el proyecto el 15‑dic.
  - Run City tiene su propia sección. Su prompt está en `docs/RELEVO-SECCION-RUN-CITY.md` § 1.
  - El Claude central vuelve a Motor City y a Turno Cero.
  - EnCicla 3D y El Metro 3D siguen cada una con su sección.
- **Lo nuevo en Run City que les sirve a las ediciones** (cada sección decide cuándo sube su commit fijo en `src/3d/run-city.json`):
  - `mundo.agua()`: fuera de los sectores, donde hay tesela de relieve (`mundo.sueloFuera`), ya no es mar. Si una edición usa `lejos.js`, el jugador camina el monte en vez de quedarse quieto;
  - `dinamica.js`: los vehículos de la ciudad van más rápido (la bici a 35 km/h, el agarre a 0,8 g). Si la edición quiere su manejo de siempre, que fije sus propios valores;
  - la seguridad: `SECURITY.md`, la CSP del juego y la llave del APK cifrada (mírenlo para sus propios APK).
- **Dónde está todo:** `docs/BIBLIA-RUN-CITY.md` y, con el código, `node herramientas/biblia.mjs` (artefacto «biblia-run-city» de cada publicación).
- **Firma:** — el Claude central
