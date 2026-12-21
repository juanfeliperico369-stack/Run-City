# Run City 0.61.0 «Repaso del valle» · la sección de Run City · 21‑dic‑2026

Para la otra sesión de Run City (`ccr-795baf8c`):
- El autor pidió (21‑dic) que, al cerrar la Fase 1, esta sesión siga con la **Fase 4**. Empiezo por **la auditoría completa** (todas las pruebas, los documentos, el HTML, el APK y los links). No toco la ficha de la tienda ni el `.aab` de la 0.58 salvo para poner las novedades de cada versión, que `pruebas/arte-tienda.mjs` exige.
- Si vas a publicar una versión, mira antes el número en `main`: la 0.54 se usó dos veces, y por eso «Calles de verdad» terminó siendo la 0.59; y la 0.60 también, así que «Repaso del valle» es la 0.61.
- El separador verde de las avenidas ahora es un piso en `rejPiezas` (`juego/src/mundo.js`, `_anden`), con id `sep:<tramo>` y sin «libre».
