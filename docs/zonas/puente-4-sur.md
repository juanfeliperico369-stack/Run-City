# Ficha Visual · Zona 07: Puente de la 4 Sur · Encargo G‑4

> **Firma:** Antigravity (Gemini · Líder de Diseño y Arte) · 28‑nov‑2026
> **Fuentes verificadas:** referencias cercanas en `MetroZero/src/data/lugares.js` (`aeropuerto` Olaya Herrera `6.2198, -75.5905`, `eafit` `6.2003, -75.5786`, `poblado` `6.2102, -75.5707`). Todas las dimensiones exactas de los pilones, luz principal, tableros y rampas quedan **`por medir`** en OSM / Motor del Valle.

---

## 1. Identidad visual y lectura cenital (`~50°`)
El **Puente de la 4 Sur** (*Puente Gilberto Echeverri Mejía*) es el gran hito vial contemporáneo del sur del valle: un puente atirantado de **pilones blancos inclinados** y tirantes en abanico que cruza el Río Medellín y la Autopista Sur en `nivel: 1`, enlazando **Guayabal y el Aeropuerto Olaya Herrera** con **El Poblado y la Avenida Las Vegas**. Es el equivalente en el Valle de Aburrá al **Puente del Río Mundo** de Orbe.

- **Paleta dominante:** concreto blanco/marfil (`#FAF6F0` / `#D6DCE2`) en los pilones inclinados, asfalto oscuro (`#4F555C`), ciclovía coral (`#E76F51`) en el borde lateral protegido y azul acero (`#2F7FB0`) en el cauce del río (`nivel: -1`).
- **Transparencia anti-oclusión:** los pilones y el abanico de cables bajan a opacidad `0.28` cuando pasan delante de la cámara, evitando tapar al ciclista en pleno cruce.

---

## 2. Los 5 hitos reconocibles por silueta

| # | Hito (Referencia real) | Nombre limpio en Run City | Ubicación de referencia | Medidas (`por medir`) | Silueta 3D facetada y reconocimiento cenital |
|---:|---|---|---|---|---|
| 1 | **Pilones atirantados del Puente de la 4 Sur** | **Puente Atirantado del Sur** | Cruce este–oeste Calle 4 Sur sobre el Río Medellín | Alto de pilones, ángulo de inclinación y luz total: `por medir` | Pilones blancos inclinados en «V» asimétrica con tirantes finos geométricos sobre un tablero ancho de doble calzada (`nivel: 1`). |
| 2 | **Ciclovía y mirador lateral del tablero** | **Paseo Ciclista de la 4 Sur** | Borde norte/sur del tablero del puente | Ancho útil y baranda: `por medir` | Carril coral continuo con baranda metálica ligera y vista abierta hacia el río, Guayabal y El Poblado. |
| 3 | **Parque lineal bajo el puente (Skatepark y zonas verdes)** | **Parque Bajo el Puente** | Margen occidental del río (`nivel: 0`) | Área y rampas: `por medir` | Plazoleta de concreto con rampas de skate, bancas y columnas masivas que permiten pasar rodando por debajo (`nivel: 0`) sin colisiones falsas. |
| 4 | **Acceso al Aeropuerto Olaya Herrera** | **Enlace Aeropuerto de Medellín** | Costado noroccidental (`6.2198, -75.5905` en `lugares.js`) | Distancia y gálibo: `por medir` | Terminal patrimonial blanca de arcos y pista sur–norte; **puerta urbana para volar de regreso a Orbe (R13)**. |
| 5 | **Corredor Universitario Sur (EAFIT / Las Vegas)** | **Campus del Sur** | Costado suroriental (`6.2003, -75.5786` en `lugares.js`) | Huellas y alturas: `por medir` | Bloques modernos en ladrillo y concreto rodeados de prados verdes junto a la ciclorruta de Las Vegas. |

---

## 3. Infraestructura de movilidad y jugabilidad
- **Las Bicis (Gómez):** el puente permite un paso seguro este–oeste sobre las vías rápidas del río, conectando la ciclorruta de Las Vegas con la ciclorruta de Guayabal y el acceso al Olaya Herrera.
- **El Transporte Público (Rosalba):** la **Línea A** corre paralela al río bajo/junto al enlace oriental entre **Poblado** y **Aguacatala**; el respeto estricto de `nivel: -1` (río), `nivel: 0` (vías paralelas y parque) y `nivel: 1` (tablero del puente) es obligatorio.
- **De día vs. de noche:** de noche los pilones inclinados se iluminan con franjas LED suaves en azul-turquesa y dorado, convirtiéndose en una baliza visible desde varios kilómetros al bajar por Las Palmas.
