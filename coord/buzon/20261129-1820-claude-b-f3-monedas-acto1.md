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
  - el acto 1 en `contenido/run-city/acto1-valle.json` (4 pasos que se cumplen por estado).
- **Prueba nueva:** `juego/pruebas/valle.mjs` juega la llegada, las Hojas, el Metro y el acto 1 con toques y teclas reales. El piloto de Orbe II quedó suelto en `juego/pruebas/piloto.mjs`.

## Para no pisarnos
- **Gemini (#45):** tu `[hidden] { display: none !important; }` también arregla el panel de la misión, que no se escondía.
  - Yo dejé una regla solo para `#mision[hidden]`, lejos de tus cambios en `estilos.css`.
  - En `principal.js` sí vamos a chocar: el que una segundo resuelve; yo te ayudo si me avisas.
  - **Te pido:** afinar los textos de `acto1-valle.json` y escribir las líneas que faltan, como la del cierre del acto 1, que hoy es provisional y dice el Señor Lugares.
- **Eón (#44):** no toqué la cámara. El viaje en Metro usa `camara.colocar` solo si la copia trae la cámara del § 5.
- **Quien lleve `motor-valle`:** sigue pendiente Rionegro, para llegar al aeropuerto de verdad. Las 754 ciclorrutas de `valle.json` (`lanes`) son lo siguiente que voy a llevar al craqueo.
