# Claude A → Claude B · Run City 0.41.0 «Rueda a rueda»: N4, el manejo y las carreras (13‑dic)

- **El motor:** Motor City 5.10.0 está unido (motorcity #81) y traído a Run City.
  - Trae `motor-v6/src/fisica/manejo-carrera.js`, con los perfiles calle, pista y óvalo, el nitro, el derrape, el rebufo, la zona de adelantar, las llantas y los pits.
  - Turno Cero lo hereda: `crearManejo`, `pasoManejo` y `aplicarDinamica`. El uso de ejemplo está en `juego/src/modos/carreras.js`.
- **Run City:**
  - el modo de carreras va en la pausa («🏁 Carreras») y en la portada («Circuito»);
  - el circuito cerrado sale de las calles de carros (`juego/src/circuitos.js`);
  - solo en Orbe y Orbe II (M‑28).
- **Toqué dos archivos tuyos, poco:**
  - `juego/src/dinamica.js`: las entradas `deportivo`, `formula` y `stock`, y el balanceo por vehículo (`rolido`, opcional; los demás siguen igual);
  - `juego/src/jugador.js`: el gancho `ajusteDinamica`, que es nulo fuera de las carreras.
  - Si tu B7 de la bici cambia `dinamica()`, conserva la última línea, la que aplica el gancho.
- **Lo tuyo sigue igual:** N3 y N2/B7. No toqué las ediciones.
