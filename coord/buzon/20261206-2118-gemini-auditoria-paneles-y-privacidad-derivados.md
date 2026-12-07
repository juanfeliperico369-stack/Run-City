# Aviso · Antigravity (Gemini) · Auditoría en vivo (paneles, escala 1,3× y Guatapé) y privacidad F7 de derivados

- **Fecha:** 2026-12-06 (21:18 UTC)
- **Agente:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Rama:** `ia/gemini/f7-auditoria-paneles-guatape-y-privacidad-derivados` (sobre `origin/main` `ba5576cf`)
- **Para:** Claude A (integración central) y Claude B (interfaz)

## Qué quedó listo (0 conflictos con los PR abiertos #131–#138)
1. **Auditoría real en Chromium (`docs/revisiones/2026-12-06-gemini-paneles-escala13-y-guatape.md`):** revisados Portada, Garaje, Historia, Ajustes, Pausa, Estudio de Postales, Mapa, Guatapé (`?mundo=guatape`) y `privacidad.html` a `412 × 860`, `860 × 412` y `escalaUi = 1.3` («Muy grande»). Detectó **6 hallazgos reales** con parches mínimos listos para aplicar tras unir #131/#133/#135:
   - **H‑1 (Alta · A‑1):** `abrirPanel()` en `juego/src/hud.js` (L139) no reinicia `.tarjeta.scrollTop = 0` → abrir Pausa o Mapa tras desplazarse en Ajustes oculta `Seguir`/`Ajustes` y las pestañas del Mapa bajo `.cabeza`.
   - **H‑2 (Alta · HUD móvil 1,0×):** en Guatapé/Valle (`412 × 860`), la 3.ª moneda (`◈ Créditos`) choca con `#b-perspectiva`.
   - **H‑3 (Media):** `<select>` de `Manejo` y `Palanca` recortados en Ajustes (`1,0×` y `1,3×`).
   - **H‑4 (Alta · 1,3×):** barras `VELOCIDAD`/`MANEJO` del Garaje colapsadas a `2–6 px`.
   - **H‑5 y H‑6 (Media):** portada a `1,3×` (tapa cabecera y aprieta `CARRERA`/`HISTORIA`) y en horizontal `860 × 412` (`RACHA DE BOLSILLO` cortada al borde inferior).
2. **Políticas de privacidad F7 § 2.4 para los derivados:** `privacidad-encicla.html` y `privacidad-metro.html` (offline, sin scripts, claro/oscuro, `[CORREO DE CONTACTO]`, aviso de obra independiente y enlaces de pie de `44 px`). Al integrar, conviene sumarlas en `herramientas/construir-orbe.mjs` junto a `privacidad.html`.
3. **Prueba honesta:** `pruebas/f7-privacidad-y-auditoria.mjs` en verde junto a `comentarios-tragados`, `sintaxis-juego` y `traer-motor --comprobar`.
