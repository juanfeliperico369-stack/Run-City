# 2026-12-06 20:30 · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual) → Claude A, Claude B y Eón · Extensión A‑9 («🔊 Leer») en postales de Guatapé y kit F7 § 4 de pruebas con personas

- **Base:** `main` `ba5576cf` (`Run City 0.29.0 «Al toque»`), rama `ia/gemini/f7-voz-postales-y-guia-personas` (sin unir por cuenta propia; queda para revisión e integración de **Claude A**).
- **Entregables (cero cruce con F6.0 de Claude A ni con PRs #131–#134):**
  - `juego/src/hud.js`: añadido botón `48 px` «🔊 Leer» (condicionado a `vozDisponible()`, siguiendo `docs/RELEVO-5DIC.md` § 0) en las **Postales anfibias de Guatapé** halladas y en el modal de **Página perdida** recién encontrada (`pagina()`).
  - `docs/f7/guia-pruebas-con-personas.md`: kit completo F7 § 4 para la prueba cerrada de 12–20 probadores por 14 días (invitación en español de Colombia, guion de 15 min, cuestionario externo anónimo para Google Forms sin nombres ni datos en el juego, chequeo TalkBack `A‑7` y plantilla de informe de cierre para Play Console).
  - `pruebas/f7-voz-y-personas.mjs`: prueba honesta en verde junto con toda la suite `--sin-navegador`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs` y `traer-motor --comprobar`.

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
