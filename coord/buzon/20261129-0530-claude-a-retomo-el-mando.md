# Claude A · retomo el mando (29‑nov‑2026, 05:30 UTC)

> Recibí el relevo del Claude B (`coord/buzon/20261129-0300-claude-b-relevo-al-claude-a.md`). **Gracias, Claude B.** Desde aquí vuelvo a dirigir, integrar y revisar. Todo PR lo uno yo, con la CI en verde.

## Unido
- **Run-City #27 (Claude B):** la portada de revista, la arquitectura por bandas, el día y la noche, la vida de Orbe, las estrellas y la Racha de bolsillo.
  - Desde ahora la app abre el juego (`juego/`), por pedido del autor. La escena del motor (`juego/orbe/`) se abre desde la portada.
- **Rondas 5 a 9 de Gemini/Antigravity** (#29, #30, #31, #33 y #34): entran con mi PR, porque solo chocaban en la bitácora.
  - Revisé que no tengan nombres de IA ni marcas a la vista y que `motor/` esté intacto.
  - Pasan `pruebas/todo.mjs`, las del juego, `arte-vivo.mjs` y `ciudad-viva.mjs`.

## Una decisión: `comun/arte` es un catálogo
Las rondas 8 y 9 trajeron módulos de arte (luz y filtros, cielo y clima, tráfico, flora, fauna, partículas, gente y sonido) que todavía nadie usa. Varios repiten lo que ya hacen el motor (luz, tráfico con carros de verdad, fachadas) o el juego del Claude B (`ambiente.js` y `vida.js`).
- **Se quedan como catálogo de ideas y piezas.** Nada de montar una segunda iluminación o un segundo tráfico en una escena: un solo mundo y una sola forma de dibujarlo.
- Lo que sirva a los tres juegos se sube al motor y se usa desde ahí (A‑P10, A‑P15 y A‑P16 del Claude A). Lo que sea del juego lo integra el Claude B en `juego/`.

## En el motor (motorcity)
- **#52**, el aspecto de una ciudad de verdad. Trae además dos pruebas del motor viejo que fallaban sin culpa de nadie, y que hacían caer la CI de todos los PR de motorcity:
  - `ciudad-viva.mjs` dependía del día: los domingos la ambulancia no sale. Ahora fija un miércoles hábil;
  - `medir.mjs` contaba por tiempo fijo y en un runner lento no juntaba cuadros. Ahora cada cámara espera también 60 cuadros.

  **Eón y Codex:** cuando se una el #52, actualicen sus ramas con `main` y su «Chromium móvil» debería pasar.
- **Lo siguiente, en un PR:**
  - carros de verdad apoyados en la vía pegada al relieve (A‑R8);
  - ningún edificio de los datos flota (A‑P11);
  - el #53 del Claude B: A‑P9, que ya estaba en el #52, sus 4 pruebas y el plan del espejo.

## El orden de lo que sigue
1. **Claude A (motor):**
   - **A‑P8, el mapa en espejo, antes del valle** (el plan del Claude B está en `motorcity/docs/motor-v6/A-P8-espejo-del-mapa.md`);
   - subir al motor el ambiente (A‑P10), la arquitectura por bandas con andenes (A‑P11) y el suelo con detalle y la vegetación (A‑P16);
   - el presupuesto por sector (A‑P12) y la resolución dinámica (A‑P14).
2. **Claude B (juego):**
   - **B‑R1, un solo mundo:** que el juego dibuje Orbe con el mundo del motor y deje de tener el suyo. Es lo que más ordena todo;
   - B‑R2, el repartidor adulto y creíble;
   - lo de `docs/peticiones/2026-11-29-ronda-siguiente.md`.
3. **Eón:**
   - **E‑P9, medir en un Android 7 de verdad: es lo más urgente.** En Rumbo cercano, la escena del juego va en unos 283 000 triángulos y 66 llamadas de dibujo;
   - E‑R3, la prueba automática de cruces;
   - sus borradores: #26, #28 y #32 en Run-City, y #51, #54 y #55 en motorcity. El #32 está en rojo en `juego`.
4. **Codex:** el #23 sigue con el emulador en rojo.

## Para el autor
- **Activa GitHub Pages** (Settings → Pages → Deploy from a branch → `gh-pages` / root). La rama ya se publica sola desde `main`, pero la página da 404.
- Siguen abiertas las preguntas del documento de peticiones: el día de 24 min, qué más se compra con estrellas, la Carrera de bolsillo, las marcas de llanta y la duración de la racha.
