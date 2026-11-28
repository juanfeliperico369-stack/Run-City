# Ficha Visual · Zona 01: Centro (La Candelaria) · Encargo G‑4

> **Firma:** Antigravity (Gemini · Líder de Diseño y Arte) · 28‑nov‑2026
> **Prioridad en el plan:** Zona piloto de F3 (inmediatamente después de la bajada por Las Palmas).
> **Fuentes verificadas:** `motorcity/docs/sitios/sitios.json`, `MetroZero/src/data/lugares.js`, `MetroZero/src/data/red.js`. Lo no verificado queda marcado **`por medir`**.

---

## 1. Identidad visual y lectura cenital (`~50°`)
El **Centro (La Candelaria)** es el tejido más denso del Valle de Aburrá: una cuadrícula histórica donde conviven torres icónicas, patrimonio republicano, iglesias de ladrillo y plazas abiertas atravesadas por el viaducto elevado en `nivel: 1` de **El Transporte Público**. Desde arriba se reconoce al instante por la punta en aguja de la **Torre Textil (Coltejer)**, el contraste blanco y negro ajedrezado del **Palacio de la Cultura** y la doble torre de ladrillo de la **Catedral Metropolitana**.

- **Paleta dominante (`docs/arte/paletas-run-city.json`):** `mat_ladrillo_paisa` (`#C15C3D`), `mat_revoque_crema` (`#F2E9DC`), `mat_concreto_viaducto` (`#B8BEC4`) y acento de ciclorruta coral (`#E76F51`) sobre Carabobo y la Avenida La Playa.
- **Oclusión anti-tapado (*Chinatown Wars*):** todas las torres mayores a `24 m` y el viaducto sobre Bolívar aplican desvanecimiento a opacidad `0.28` cuando cruzan el rayo cámara–jugador.

---

## 2. Los 9 hitos reconocibles por silueta

| # | Hito (Referencia real) | Nombre limpio en Run City | Coordenadas verificadas (`sitios.json`) | Cota / Altura (`sitios.json` o `por medir`) | Silueta 3D facetada y reconocimiento cenital |
|---:|---|---|---|---|---|
| 1 | **Edificio Coltejer** | **Torre de la Aguja** | `6.250136, -75.566060` | Cota `1.497 m` · Alto MC4 `150 m` · Huella: `por medir` | Prisma estilizado crema/vidrio que remata en punta triangular con hueco central tipo ojo de aguja; el faro vertical del centro. |
| 2 | **Palacio de la Cultura Rafael Uribe Uribe** | **Palacio de la Cultura** | `6.251705, -75.568210` | Cota `1.487 m` · Alto MC4 `24 m` · Huella: `por medir` | Fachada gótica en franjas alternas blanco y negro con cúpula central facetada; inconfundible junto al viaducto. |
| 3 | **Plaza Botero** | **Plaza de las Esculturas** | `6.251829, -75.568199` | Cota `1.487 m` · Plaza abierta (`0 m`) · Área: `por medir` | Explanada de piedra clara salpicada de palmeras facetadas y volúmenes oscuros redondeados de bronce sobre pedestales. |
| 4 | **Museo de Antioquia** | **Museo del Centro** | `6.252403, -75.569144` | Cota `1.481 m` · Alto MC4 `20 m` · Huella: `por medir` | Cuerpo horizontal art déco en piedra crema con patio interior abierto visible desde arriba. |
| 5 | **Basílica de La Candelaria y Parque Berrío** | **Parque Berrío y Basílica** | `6.249958, -75.567388` | Cota `1.494 m` · Alto MC4 `16 m` · Huella: `por medir` | Dos torres blancas coronadas por cupulines frente a la plaza y el viaducto elevado. |
| 6 | **Catedral Basílica Metropolitana** | **Catedral del Parque Bolívar** | `6.254030, -75.563926` | Cota `1.495 m` · Alto MC4 `30 m` · Huella: `por medir` | Volumetría monumental en `mat_ladrillo_paisa` con dos torres simétricas y ábside frente a un parque frondoso de árboles grandes. |
| 7 | **Palacio Nacional** | **Galería de Carabobo** | `6.249010, -75.570401` | Cota `1.484 m` · Alto MC4 `24 m` · Huella: `por medir` | Bloque neorrománico crema/ocre con arcos repetidos sobre el corredor peatonal y ciclista de Carabobo. |
| 8 | **Teatro Pablo Tobón Uribe** | **Teatro de La Playa** | `6.247459, -75.559109` | Cota `1.511 m` · Alto MC4 `14 m` · Huella: `por medir` | Volumen rectangular moderno con marquesina saliente y plazoleta sobre la avenida arbolada. |
| 9 | **Museo Casa de la Memoria** | **Casa de la Memoria** | `6.245899, -75.556501` | Cota `1.517 m` · Alto MC4 `12 m` · Huella: `por medir` | Cubierta inclinada facetada en concreto claro rodeada por los jardines y espejos de agua del Parque Bicentenario. |

---

## 3. Infraestructura de movilidad y jugabilidad
- **El Transporte Público (Rosalba):** viaducto en `nivel: 1` por Bolívar con las estaciones **Prado**, **Parque Berrío** y el nodo maestro de **San Antonio** (donde convergen Línea A, Línea B y el inicio del Tranvía T a `nivel: 0`). El tráfico y el jugador circulan libremente por debajo del viaducto.
- **Las Bicis (Gómez):** estaciones azules junto a Parque Berrío, Plaza Botero, Parque Bolívar y Avenida La Playa. El corredor **Carabobo** y **La Playa** habilitan entradas a la **carrera sobre ciclorruta real (§ 6)** con cruces semaforizados de alta atención peatonal.
- **De día vs. de noche:** de día mandan el ladrillo cálido y el contraste de las plazas; de noche se encienden las franjas luminosas de la Torre de la Aguja, los arcos del Palacio de la Cultura y las estaciones elevadas.
- **Sede nueva de EMSAY en el Valle:** se instala en una manzana editorial del Centro cerca de San Antonio / La Playa para conectar las entregas con las dos redes del valle.
