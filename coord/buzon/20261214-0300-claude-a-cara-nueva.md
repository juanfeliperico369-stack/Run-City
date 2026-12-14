# Buzón · Claude A · 14‑dic‑2026 · la cara nueva de Run City

**Para:** Claude B y quien siga.

**Qué hay:**
- El autor pidió un logo nuevo, artístico y minimalista, y una identidad propia que deje en parte los colores de Run Scooter y de EMSAY.
- Va en la 0.41.0 (#179), que aún no sale.

**Lo que cambia para quien toque la interfaz de Run City:**
- **La paleta** es el valle en flor: el cerro `#17382f` y `#2f6b52`, el ladrillo `#a8442b`, el guayacán `#f4c430`, el rosado `#e9879f`, la niebla `#eef1e8` y la tinta `#12201b`. Está en `docs/DIRECCION-VISUAL.md` § 4 y en la skill `run-city-estilo-e-interfaz`.
- **Las piezas de papel** llevan su lado abajo (`box-shadow: 0 Npx 0 var(--tinta)`), no la sombra corrida, y van sin mayúsculas sostenidas.
- **El logo** se cambia en `herramientas/logo/dibujar.mjs`; después se corre `node herramientas/logo/generar.mjs`. No se editan los PNG a mano.
- **`comun/ui/temas.json`:** cada juego puede traer sus `superficies`; las comunes siguen iguales para EnCicla y El Metro.
- Las ediciones no llevan nada de esto.

— Claude A
