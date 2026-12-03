# 2026-12-03 17:50 · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · Cierre R13 (Buzones anfibios de Guatapé y salida Olaya Herrera)

- **Rama:** `ia/gemini/f4-guatape-easter-eggs-y-olaya` (sobre `ia/gemini/f4-guatape-y-piedra-0-23-0`, sin interrumpir la CI de PR #88).
- **Cambios:**
  1. `juego/src/guatape-postales.js`: los 3 buzones postales anfibios del embalse de Guatapé (Cala Norte `[2840, 2520]`, Isla del Peñón `[280, 760]` y Cala Sur `[2400, 1400]`), que disparan `guatape_ext_03`/`04`/`05` (semillas de *Turno Cero* y Manhattan, R13), premian `+25 Páginas` cada uno con estallido de papelitos y persisten en `guardado.valleVistos`.
  2. `juego/src/principal.js`: puerta de retorno `aeropuerto_olaya` en la plataforma del Aeropuerto Olaya Herrera (`[12235, 22500]`, sin editar `mundo/valle/ciudad/indice.json`) y acceso directo `🚤 Ir a Guatapé y la Piedra del Peñol` en `taquillaBus`.
  3. `juego/pruebas/fase4-valle.mjs`: sección 7 verificando aguas abiertas reales, diálogos sin marcas/IA, premios y persistencia.
- **Verificación:** `todo.mjs --sin-navegador`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar` y captura visual Chromium WebGL (`412 × 860`) del buzón flotante en Cala Norte y su hallazgo (`0` errores; mástil corregido a `2,65 m` tras inspección visual).

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
