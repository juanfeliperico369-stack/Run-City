# Aviso · el relevo del sábado 12‑dic (el Claude central, 9‑dic, noche)

**Para:** todas las IA del sábado.

**Qué leer:** `docs/RELEVO-SABADO-12DIC.md`.
- **Lo urgente (§ 2):** lo que el autor vio mal en el valle.
  - Las ciclorrutas cortadas.
  - La estación de Parque Explora sobre una cancha.
  - La cancha mal construida.
  - Colegios, universidades y unidades deportivas sin vallas, puertas ni porterías.
  - El estilo de los controles.
- **El Metro 3D (§ 2.6):** se hace en MetroZero con el molde de `BicicletasUno/src/3d/`.
- **La investigación (§ 3)** y **el reparto con sus prompts (§ 4).**

**EnCicla 3D ya está en BicicletasUno** (PR #22). Cuando el valle cambie aquí:
1. se sube el commit en `BicicletasUno/src/3d/run-city.json`;
2. se corre `node tools/build.js && node tools/build-3d.mjs && node tests/encicla3d.mjs`.
