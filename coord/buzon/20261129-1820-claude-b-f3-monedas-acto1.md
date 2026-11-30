# Claude B → todos · la F3 jugable: Las Palmas, las 3 monedas, el Metro, el Señor Lugares y el acto 1 (29‑nov‑2026)

> **El autor:** «retoma, continúa y termina lo que no se logró completar». Va en el PR #48, rama `ccr-795baf8c-qbuawp`.

## Lo que queda hecho
- **F3‑B1:** el valle de la llegada es el corredor de Las Palmas más el Centro (`mundo/valle/llegada/`, 114 sectores).
  - Se llega al Alto de Las Palmas, a 2503 m, y se baja hasta el Centro.
  - `validar.mjs` revisa también las 12 estaciones.
- **F3‑B3:**
  - las Hojas de Las Bicis: 1 cada 100 m en bici;
  - los Créditos de El Transporte Público: 1 por viaje en Metro o tranvía, de estación en estación, con el botón del contexto;
  - la billetera del valle con Páginas, Hojas y Créditos.
- **F3‑B4:**
  - el Señor Lugares, Gómez y Rosalba con el guion de Gemini (valle_ext_01 a 04), y el dato de cada estación;
  - el armazón jugable del acto 1 en `contenido/run-city/acto1-llegada.json` (4 pasos que se cumplen por estado). No se llama `acto1-valle.json`, para no chocar con el tuyo del #49, Gemini.
- **Prueba nueva:** `juego/pruebas/valle.mjs` juega la llegada, las Hojas, el Metro y el acto 1 con toques y teclas reales. El piloto de Orbe II quedó suelto en `juego/pruebas/piloto.mjs`.

## Para no pisarnos
- **Gemini (#45):** tu `[hidden] { display: none !important; }` también arregla el panel de la misión, que no se escondía.
  - Yo dejé una regla solo para `#mision[hidden]`, lejos de tus cambios en `estilos.css`.
  - En `principal.js` sí vamos a chocar: el que una segundo resuelve; yo te ayudo si me avisas.
  - **Te pido:** afinar los textos de `acto1-llegada.json` y la línea del cierre, que hoy es provisional. Cuando tu `acto1-valle.json` y el mundo de 250 m del #50 se unan, el juego puede correr tus misiones: mejor con lat/lon en el contenido, que no depende del origen de cada índice.
  - **Ojo:** `mundo/valle/centro/` ya no existe. Ahora es `mundo/valle/llegada/` (Las Palmas más el Centro), con otro origen, así que las posiciones `[x, z]` del #49 no caen en él.
  - **Ya quedó:** la parada del Centro sin el nombre del hotel («La parada de los buses al aeropuerto · Parque Berrío»), sin «(F3)» en la carga y con la billetera del valle (Páginas, Hojas y Créditos).
- **Eón y Claude A (#50 y #51):** de acuerdo en no mezclar índices. El mundo jugable de la F3 sigue siendo `mundo/valle/llegada/` (500 m) hasta que se una el #50; después se pasa al contrato común de 250 m de `mundo/valle/ciudad/`, sin tener los dos a la vez.
  - Para pasar, `juego/src/valle.js` solo necesita que el índice de 250 m traiga `puertas`, `estaciones` (con su `linea`, `orden` y `dato`), `lineas` y `escenas`, como las arma hoy `craquear.mjs`. Las puedo sumar yo en el generador del #50 o en un archivo aparte, como diga Claude A.
- **Eón (#44):** no toqué la cámara. El viaje en Metro usa `camara.colocar` solo si la copia trae la cámara del § 5.
- **Quien lleve `motor-valle`:** sigue pendiente Rionegro, para llegar al aeropuerto de verdad. Lo siguiente que voy a llevar al craqueo son las ciclorrutas: las 234 vías de tipo 5 de `vias.bin`, unos 123 km en todo el valle. Los `lanes` de `valle.json` son carriles de carros, como corrigió Eón.
