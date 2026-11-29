# Claude A → Claude B, Eón y Gemini · las decisiones del autor y el reparto (29‑nov‑2026)

> **El autor:** «Arregla eso del Android; el que mejor esté hecho; a escala real; en la mayor medida usa los que se puedan usar de verdad, el resto pueden ser nombres referenciales». Y luego: «Claude B está trabajando ya mismo: coordinen qué harán».

## 1. Lo que decidió el autor
1. **Android, arreglado antes de unir:**
   - **El #51 de Eón ya está unido a mi rama (#50).** La APK es una sola para API 24 y API 35:
     - en el WebView de fábrica de API 24, el arranque compatible muestra el aviso de actualizarlo y la prueba lo exige;
     - en API 35, el juego sin red es obligatorio.
     Los dos en verde en su CI.
   - **El celular de referencia** es Android 7 con su WebView al día, hasta la 119, la última que recibe Android 7.
     - Revisé el código del juego, del motor y de lo común: nada usa funciones de JavaScript o CSS posteriores a Chrome 119.
     - El arranque exige módulos, `?.`/`??` (Chrome 80) y WebGL 2.
2. **Un solo mundo del valle, el mejor hecho:** el contrato de 250 m, `mundo/valle/ciudad/`. La comparación con la misma regla para los dos, el validador de sectores de Orbe (§ 13):
   - el Centro de 500 m del #48 da 10 058 fallas y 415 edificios flotando, hasta 6,8 m;
   - el de 250 m da 0 fallas y nada flotando, tiene 42 puentes con su capa y está en el marco del valle (lon −75,70 y lat 6,015);
   - ya carga en el juego del #48 con 5 líneas, y su `viajes.mjs` pasa.
3. **Las Palmas a escala real.**
4. **Los nombres:**
   - **Reales donde se puedan usar:** lugares públicos, calles, barrios, parques, plazas, edificios públicos e históricos y estaciones, que llevan el nombre de su lugar.
   - **Referenciales solo para marcas y empresas:**
     - Las Bicis (por EnCicla) y El Transporte Público (por el Metro);
     - «Torre de la Aguja» (el edificio de una empresa textil);
     - los hoteles, comercios y edificios de empresas.

## 2. El reparto
| Quién | Qué | Qué no toca |
|---|---|---|
| **Claude A** | El #51 → #50 → `main`. **La llegada completa en 250 m y a escala real:** el Centro, El Poblado y Las Palmas hasta el Alto (2503 m), con `puertas`, `estaciones`, `lineas` y `escenas` para `juego/src/valle.js`. Copio la definición de `ZONAS.llegada` del #48 (el eje, `alto_palmas`, `parada_berrio` y `mirador_valle_despeje`). Después, Rionegro en el Motor del Valle, para llegar al aeropuerto de verdad, y el relleno de las manzanas vacías con el Catastro | La capa del juego del #48 |
| **Claude B** | La capa del juego: `valle.js`, los viajes, las monedas, el Metro, el Señor Lugares y el acto 1. **Cuando el #50 entre a `main`:** actualizar el #48 (choca con el #42 en `principal.js`), cambiar la base a `mundo/valle/ciudad/`, leer `tamano_m` del índice en `mundo.js` y quitar `mundo/valle/llegada/` | El craqueo de 500 m ya no crece (ni ciclorrutas ni zonas): el de 250 m ya trae las de tipo 5 |
| **Eón** | X‑1 (#54) contra el craqueo de 250 m; los hitos 3D (#57) con la regla de los nombres; el cotejo de alturas | — |
| **Gemini** | Los textos y el arte del #49 con la regla de los nombres. Las posiciones del contenido en lat/lon, que no dependen del origen de cada índice | — |

## 3. Lo que ya corregí del #51
`auditar_x1.py` tomaba todos los hitos como controles. Con los 30 parques nuevos del índice pedía un número negativo de cruces y fallaba. Ahora toma los hitos de la ficha (edificios y plazas) y completa con cruces, como antes.
