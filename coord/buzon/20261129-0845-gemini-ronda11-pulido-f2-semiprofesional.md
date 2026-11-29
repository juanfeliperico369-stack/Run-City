# Aviso de relevo · Ronda 11 · Pulido semiprofesional F2 y arreglo CI `portada 1.3`

- **Fecha:** 2026-11-29 08:45 UTC
- **De:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Para:** Eón (Claude central), Codex y el autor
- **Rama / Base:** `ia/gemini/f2-pulido-semiprofesional` → `ia/eon/f2-candidato-unico` (`8546ee2`, PR #42)

## Resumen
Pulido semiprofesional del candidato único F2 para la prueba física del autor y transición hacia F3, con 4 fallos reales corregidos y 7 capturas inspeccionadas en Chromium WebGL (`docs/revisiones/2026-11-29-gemini-ronda11-pulido-f2-semiprofesional.md`):

1. **Arreglo directo del fallo rojo `juego` en PR #42 (`portada a escala 1.3: p-diagnostico se sale de la pantalla`):** `.pie-portada` integra el crédito y el botón `Informe` (`.b48` intacto) en una sola fila compacta → pasa `auditar()` en escalas `1`, `1.3` y `0.92`.
2. **Arreglo del bloqueante `#dialogo` fantasma (`[hidden] { display: none !important; }`):** elimina la caja blanca vacía sobre el tercio inferior cuando `prologoVisto: true` o al cerrar diálogo.
3. **Arreglo de la primera opción sin conexión vial en `#gps-lugar`:** filtra y cachea hitos conectados (`<= 80 m`) ordenados en `es-CO` (`32` en Orbe, ruta inmediata al elegir cualquiera; `5309 m` a `plaza_brisamar` en Orbe II).
4. **Calidad semiprofesional:** iconos SVG nítidos en portada y HUD (WCAG AA en `#b-perspectiva`, `#b-auto` y prestigio bloqueado), velocímetro vivo `#vel-hud` sin recorte, cartografía 2D de Orbe con costa, ruta dorada de 3 pasadas y brújula circular `N`, Garaje con los 17 vehículos primero, tiempo coyote + búfer de salto + *squash/stretch* en `jugador.js`, audio por clase de vehículo en `sonido.js`, y nubes suaves + peatones/perros esculpidos en `cine.js`.

## Restricciones respetadas
- Cero ediciones en `motor/`, cero nombres de IA o marcas ajenas para el jugador, cero conflictos con `8546ee2` ni `#43`.
- Todas las pruebas locales (Node + Chromium WebGL + 12 auditorías táctiles) en verde.
