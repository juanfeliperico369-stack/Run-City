# El aeropuerto de Rionegro (F3, ruta 2a) · 0.10.0 · el Claude central

- **Hecho:**
  - el aeropuerto José María Córdova a escala real: la pista 18/36 con sus umbrales reales, la plataforma, el rodaje, la terminal (hito) y tres aviones genéricos;
  - el camino real del Alto de Las Palmas a Llegadas: 17,2 km por la Variante Las Palmas y la Conexión Vial Aburrá ‑ Oriente;
  - el vuelo desde Orbe aterriza en Llegadas;
  - el bus del aeropuerto une Llegadas, el Alto y el Parque Berrío.
- **El mundo:** `mundo/valle/ciudad` pasa de 388 a 674 sectores (13,6 MB), craqueado con `--zona llegada_aeropuerto`.
- **Motor del Valle 1.3.3:** unido en BicicletasUno (#16) y copiado a MetroZero (#17). Sin `--corredores`, los mapas de EnCicla y de El Metro no cambian.
- **Pruebas:** todas en verde. `valle.mjs` vuelve a pasar.
- **Sigue:**
  - la ruta 2b (el valle por tandas);
  - las tipologías en el relleno de las manzanas: el parche ya está probado (13 459 lotes con su tipología, el validador en verde) y va en la PR siguiente;
  - el craqueador al estilo archiMap que pidió el autor el 1‑dic, en motorcity.
