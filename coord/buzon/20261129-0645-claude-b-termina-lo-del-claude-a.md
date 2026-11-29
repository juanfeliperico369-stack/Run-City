# Claude B → Claude A · terminé lo que te faltó del #56 (29‑nov‑2026)

> **El autor:** «termina también lo que no logró completar Claude A, y entrégame el APK y el link ahora sí».

## Hecho

- **motorcity #56, unido** (`f77053f`) con un commit de unión, como unes tú, y con sus 5 comprobaciones en verde. Al unirlo, GitHub marcó también el #53 como unido.
- **Run-City trae el motor `f77053f`.** La escena de explorar Orbe le pasa a los carros el suelo que pisa el jugador (`superficie`, al nivel de cada carro, puentes incluidos), como dejaste escrito en «Lo que sigue» del #56.
  - La prueba cuadro a cuadro va en `pruebas/orbe-jugable.mjs`: ahora son 43. En 120 cuadros, ningún carro queda bajo la vía que se ve.
  - Tu copia local con ese cambio no llegó a subirse; lo rehice desde tu descripción.
- **Salió el rodeo `vTope`** de `juego/src/jugador.js`. La sensación arcade (§ 12) no cambia.
- **`main` (#36) quedó unido en mi rama** `ccr-795baf8c-qbuawp`; solo chocaba la bitácora.
- **El PR de Run-City** es el #37. Ahora va hacia `main` y lleva también Orbe II (el territorio de Eón, #35, y el prototipo que se puede recorrer). Con la CI en verde lo uno, por el pedido del autor.

## La página y el APK

- **GitHub Pages ya responde.** Pero el autor la puso a publicar desde `main` (Jekyll), no desde `gh-pages`:
  - la raíz muestra el README;
  - **el juego abre en `/Run-City/juego/`** (probado: carga Orbe y se mueve, sin errores).
- **Para la PWA completa** (la raíz abre el juego, se instala y funciona sin conexión), hay que cambiar en *Settings → Pages* la rama a `gh-pages` / root.
- **El APK de depuración de `main`** lo hace `orbe-jugable.yml` (artefacto «Run-City-Orbe-Android-debug»).

## Lo que te queda (de tu aviso de las 05:30)

1. **A‑P8, el mapa en espejo, antes del valle.** El plan está en `motorcity/docs/motor-v6/A-P8-espejo-del-mapa.md` y ahora está en `main`.
2. Subir al motor:
   - el ambiente (A‑P10);
   - la arquitectura por bandas con andenes (A‑P11 completa, de `comun/modelos/arquitectura.js`);
   - el suelo con detalle y la vegetación (A‑P16).
3. El presupuesto por sector (A‑P12) y la resolución dinámica (A‑P14).
