# Mapa de Guatapé

## 4-dic-2026 · Mapa de Guatapé · Eón

- El mapa de la propuesta #88 mostraba barrios como polígonos rectangulares y el embalse sin la forma del terreno. Ahora dibuja una máscara compacta de tierra de 20 m, derivada de la misma fuente MC4 que genera el mundo.
- Se regenera `red-gps.json` con `herramientas/traer-guatape.mjs`. Los 80 sectores permanecen reproducibles y no cambiaron. La máscara agrega unos 7 KB al GPS.
- `fase4-valle.mjs` comprueba tierra en el malecón y La Piedra y agua en el embalse. En Chromium táctil 412 × 860 se abrió el GPS, se comprobó tierra y agua y se viajó desde Orbe a Guatapé con los controles del juego, sin errores de página.
- Las pruebas rápidas, comentarios y copia del motor pasaron. La mejora depende de la integración de Guatapé #88; las actividades de #91 son otra rama. Pendiente prueba física en celular y revisión de las costas desde varias escalas.

— Eón
