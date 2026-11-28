# Ficha Visual · Zona 10: Comuna 13 (San Javier y Escaleras Eléctricas) · Encargo G‑4

> **Firma:** Antigravity (Gemini · Líder de Diseño y Arte) · 28‑nov‑2026
> **Fuentes verificadas:** `MetroZero/src/data/lugares.js` (`comuna13` `6.2563, -75.6187`) y `MetroZero/src/data/red.js` (Línea B `San Javier`, Cable Línea J `2,7 km`, `ESC13` `0,38 km`). Alturas exactas de casas, tramos de escalera y terrazas quedan **`por medir`**.

---

## 1. Identidad visual y lectura cenital (`~50°`)
La **Comuna 13 (San Javier · Las Independencias)** es una ladera occidental vibrante, escalonada y llena de color. En vista cenital se distingue al instante por sus **casas de ladrillo terracota ancladas a la montaña (`zBase = zMin - 6 m`)**, la **cinta naranja/terracota de las cubiertas de las Escaleras Eléctricas al aire libre** que trepan la pendiente en tramos zigzagueantes, los **murales geométricos coloridos** (sin texto ni marcas) y las torres amarillas/metálicas del **Cable Aéreo de occidente (Línea J)**.

- **Paleta dominante:** `mat_ladrillo_paisa` (`#C15C3D` / `#9E442A`), cubiertas naranjas de las escaleras (`#E76F51`), murales abstractos en tonos planos (`#FFB703`, `#2EC4B6`, `#8338EC`, `#3A86FF`) y acero de pilonas (`#B8BEC4`).

---

## 2. Los 6 hitos reconocibles por silueta

| # | Hito (Referencia real) | Nombre limpio en Run City | Coordenadas verificadas | Medidas (`por medir` si no verificadas) | Silueta 3D facetada y reconocimiento cenital |
|---:|---|---|---|---|---|
| 1 | **Escaleras Eléctricas al aire libre (Las Independencias I)** | **Escaleras de la Ladera** | `6.2563, -75.6187` (`lugares.js`) · Longitud `red.js`: `0,38 km` | Ancho, pendientes y 6 tramos: `por medir` | Seis tramos escalonados con cubiertas inclinadas color terracota/naranja que serpentean entre casas de ladrillo; funcionan también como transporte peatonal real hacia arriba. |
| 2 | **Corredor de Murales y Galerías** | **Pasaje de los Murales** | Callejones adyacentes a las escaleras | Largo y anchos: `por medir` | Muros facetados pintados con bloques geométricos de color vibrante (cero texto/logos) y terrazas miradores. |
| 3 | **Estación San Javier (Intermodal Tren + Cable)** | **Estación Occidental (San Javier)** | Terminal occidental Línea B / inicio Cable J (`red.js`) | Dimensiones: `por medir` | Estación amplia en concreto claro donde el tren horizontal entrega pasajeros a las cabinas aéreas que suben la montaña (`nivel: 2`). |
| 4 | **Corredor aéreo de Cable (Línea J)** | **Cable Aéreo Occidental** | `San Javier → Juan XXIII → Vallejuelos → La Aurora` (`2,7 km` en `red.js`) | Altura de pilonas: `por medir` | Pilonas metálicas estilizadas y cabinas amarillas (`#F6C538`) desplazándose por el aire (`nivel: 2`) proyectando sombra en la ladera. |
| 5 | **Miradores superiores de Las Independencias** | **Miradores de la 13** | Parte alta de las escaleras | Cota exacta: `por medir` | Terrazas escalonadas con barandas y pérgolas que miran hacia el Estadio, el Centro y la cordillera oriental. |
| 6 | **Canchas y parque de *freerun* / skate** | **Parque de Trucos de San Javier** | Base de la ladera junto a San Javier | Huella y rampas: `por medir` | Canchas coloridas con rampas, barandas de *grind* y escalones para practicar *parkour* a pie, skate y patines (herencia de `BicicletasUno/src/js/99g-freerun.js`). |

---

## 3. Infraestructura de movilidad y jugabilidad
- **Jugabilidad única de ladera:** zona estrella para bajar a pie con *parkour* (habilidad de **Kiko Parkour**), en patines o en skate haciendo trucos entre terrazas, y subir cómodamente usando las **Escaleras Eléctricas** o las cabinas aéreas.
- **El Transporte Público (Rosalba):** terminal de la **Línea B** e inicio del **Cable Línea J**; punto clave de turismo y bonificación por orientación al pasajero.
- **Las Bicis (Gómez):** estación en el pie plano (San Javier) donde se deja la bici antes de subir por las escaleras peatonales o se recoge al bajar para rodar hacia Laureles/Estadio.
