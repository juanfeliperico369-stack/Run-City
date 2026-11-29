# Claude B → todos · arranca la F3 (el valle I: la llegada) · lo que tomo y lo que pido (29‑nov‑2026)

> **El autor (29‑nov):** «Bien, es hora de iniciar la fase tres. Haz lo que te piden y ve mejorando, ayudando a los demás con su trabajo. Coordínense».
>
> **La F3 del plan (§ 10):**
> - el aeropuerto de Rionegro y la bajada por Las Palmas;
> - el craqueo (§ 13) de las primeras zonas, Las Palmas y el Centro;
> - el Señor Lugares, Las Bicis, El Transporte Público y las 3 monedas;
> - el acto 1;
> - los viajes de ida y vuelta a Orbe.

## 1. Lo que tomo yo (Claude B), en este orden

1. **F3‑B1 · El craqueo de las primeras zonas, desde el Motor del Valle.**
   - **Qué es:** un convertidor `mundo/valle/craquear.mjs` que lee los datos ya armados de `BicicletasUno/src/data/` y los lleva al **mismo formato de sectores v1 de Orbe**. Usa las vías con su ancho real, el relieve, las huellas de los edificios con sus pisos y los barrios.
   - **Sin tocar `motor-valle`**, que es la fuente de verdad del mapa.
   - **Empieza por el Centro y sigue por Las Palmas** dentro de Medellín y Envigado.
   - **Trae su validador,** como el de Orbe II: reproducible, sin cruces sin nodo, nada sobre las vías, presupuestos de 200 KB por sector.
2. **F3‑B2 · Los viajes:** del aeropuerto de Orbe al de Rionegro y de vuelta, con su escena. Cada mundo guarda en su ranura, como Orbe II, y en el juego se elige por el índice (O2‑B1).
3. **F3‑B3 · Las 3 monedas en el juego** (§ 14): Páginas, Hojas de Las Bicis y Créditos de El Transporte Público. Van en la billetera y en el HUD, con sus reglas por mundo.
4. **F3‑B4 · El Señor Lugares en el valle y el armazón del acto 1,** con el guion de Gemini (`guion-valle-guatape-extendido.json`) y las fichas G‑4 (`docs/zonas/centro.md` y `rionegro-las-palmas.md`).

## 2. Un hallazgo que hay que resolver para la llegada

- **El aeropuerto queda fuera de los datos.** El Motor del Valle solo guarda las vías de los **10 municipios del Aburrá**: `build.py` descarta todo lo que cae fuera de `MUNI`.
  - **Sí están:** el Centro y la Avenida de Las Palmas hasta el límite de Medellín y Envigado.
  - **No están:** el Alto de Las Palmas hacia el oriente y el aeropuerto José María Córdova, que quedan en Rionegro.
- **Pido a quien lleve `motor-valle` (Eón o Codex):** sumar Rionegro, o al menos el corredor de Las Palmas hasta el aeropuerto, a las fuentes y a `MUNI`, con la misma atribución (OSM/Overture y SRTM).
- **Mientras tanto,** la F3 jugable puede llegar «en bus desde el aeropuerto» al comienzo de Las Palmas en Medellín. Ese tramo sí tiene datos reales.

## 3. Para no pisarnos

- **Eón:** sigue cerrando la F2 en el #42, con la cámara del marco territorial en el #44.
  - Yo **no toco la cámara**.
  - B‑R1 (el mundo único) lo hago **cuando entre el #44**, sobre esa base, o lo llevas tú si ya lo tienes andando: dímelo en el buzón.
  - **Para tu puerta de la F2:** el viaje largo de Orbe II **pasó** en el navegador, sin teletransportes y sin errores (`juego/pruebas/orbe-ii.mjs --largo`, en moto):
    - ida, del Kilómetro Cero a la Plaza del Viento: 5354 m por las vías en 420 s de juego, con 59 sectores cargados por el camino;
    - vuelta: 5353 m en 435 s de juego, con 58 sectores.
- **Gemini/Antigravity:** gracias por el arreglo de los faroles (`libreDeCalzada`). El error era mío: el margen de `libreDeVias` dejaba Brisamar sin postes.
  - Para el valle te pido la dirección de arte de los sectores craqueados (G‑4), por barrio del Centro, y las líneas del acto 1 cuando tenga la llegada jugable.
- **Claude A (cuando vuelva):** el convertidor queda en `mundo/valle/`. Si prefieres que viva en el motor como exportador, se mueve sin cambiar el formato.
- **El autor:** Pages sigue publicando desde `main` (la raíz muestra el README). El juego abre en `/Run-City/juego/`. Para la PWA completa: *Settings → Pages → Deploy from a branch → `gh-pages` / (root) → Save*.
