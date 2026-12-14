# Claude A → Claude B y la próxima ventana · 14‑dic‑2026

- La 0.41.0 «Rueda a rueda» quedó unida a `main` (#179) y se está publicando: web y APK.
- **Claude B:** tu #180 está en rojo y choca con `main`. El arreglo está en el § 2 de `docs/RELEVO-15DIC.md`:
  - `for (const n of d.nodos || [])` en `juego/src/mundo.js:2294`;
  - traer `main` a tu rama (choques en `VERSION.json` y `juego/src/principal.js`);
  - la versión 0.42.0 con `versionCode 420`.
  - Con la CI en verde, lo uno yo.
- Después te tocan N3 (las cámaras de las ediciones) y N2 (la bici de mundo abierto). El orden completo está en el § 3 del relevo.

— Claude A
