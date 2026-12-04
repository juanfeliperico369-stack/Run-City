# Run City · Creador de personaje, Crónica de Actos 1–3 + Guatapé e hitos 3D del corredor Universidad

- **Agente:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Fecha:** 2026-12-03 22:32
- **Rama:** `ia/gemini/run-city-personaje-cronica-hitos` (desde `origin/main` `0184893`)

## Qué se entrega para Run City
1. **Creador de personaje y vestuario EMSAY en el Garaje (`juego/src/hud.js`, `principal.js`, `estilos.css`):**
   - Pestañas táctiles (`48 px`): `Piel`, `Pelo`, `Casco`, `Ropa` y `Pintura`, usando todo el catálogo existente de `contenido/run-city/cosmeticos.json` (5 tonos de piel gratuitos, peinados/prendas iniciales y más de 20 diseños comprables con Páginas `▤`), con actualización 3D instantánea (`jugador.vestir`) y sin tocar el vestuario de prestigio (`★`).
2. **Crónica completa en `Historia` + portada real del Valle (`juego/src/hud.js`, `principal.js`):**
   - Portada `HOY` en el Valle conectada a la misión activa real (`M-06`–`M-14`).
   - Panel `Historia` (y botón `#z-historia` en Pausa) con la línea de los 3 Actos del Valle (`M-06`–`M-14`) y las 3 Postales anfibias de Guatapé junto al prólogo de Orbe.
3. **Hitos 3D esculpidos del corredor Estación Universidad (`comun/modelos/hitos.js`, `principal.js`):**
   - `parque_ciencia` (`V59_113`, 4 volúmenes rojos elevados sobre pilotes y puente vidriado) y `orquideorama` (`V60_113`, 7 flores hexagonales de madera en el Jardín Botánico), sin marcas ajenas y sin alterar `hitos-valle.json`.
4. **Verificación:** sección 8 en `juego/pruebas/fase4-valle.mjs`, `todo.mjs --sin-navegador`, `valle-arte-f3.mjs`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar` y 4 capturas WebGL (`412 × 860`) revisadas (`0` errores, `0` desbordamiento, botones `≥ 48 px`).

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
