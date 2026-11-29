# Ficha Visual · Zona 01: Centro (La Candelaria) · Encargo G‑4 y G‑F3‑1

> **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · Actualizado 29‑nov‑2026 (cotejo Overture/SRTM G‑F3‑1)  
> **Prioridad en el plan:** Zona piloto de F3 (`mundo/valle/ciudad/`, 88 sectores `V<col>_<fila>` de `250 m`, `7 502` edificios saneados).  
> **Fuentes medidas:** `mundo/valle/ciudad/` (Motor del Valle 1.3.2 · Overture Maps / OpenStreetMap ODbL + SRTM NASA AWS Terrain Tiles) y `comun/modelos/hitos.js`. Cero datos inventados.

---

## 1. Identidad visual y lectura cenital (`~50°`)
El **Centro (La Candelaria)** es el tejido más denso del Valle de Aburrá: una cuadrícula histórica donde conviven torres icónicas, patrimonio republicano, iglesias de ladrillo y plazas abiertas atravesadas por el viaducto elevado en `nivel: 1` de **El Transporte Público**. Desde arriba se reconoce al instante por la punta en aguja de la **Torre de la Aguja**, el contraste blanco y negro ajedrezado del **Palacio de la Cultura** y la doble torre de ladrillo de la **Catedral del Parque Bolívar**.

- **Paleta dominante (`contenido/run-city/arte-barrios-valle.json`):** `mat_ladrillo_paisa` (`#C15C3D`), `mat_revoque_crema` (`#F2E9DC`), `mat_concreto_viaducto` (`#B8BEC4`) y acento de ciclorruta coral (`#E76F51`) sobre Carabobo y la Avenida La Playa.
- **Oclusión anti-tapado (*Chinatown Wars*):** todas las torres mayores a `24 m` y el viaducto sobre Bolívar aplican desvanecimiento a opacidad `0.28` cuando cruzan el rayo cámara–jugador.

---

## 2. Los 9 hitos reconocibles por silueta (huellas medidas en Overture/SRTM · G‑F3‑1)

Coordenadas canónicas del Valle (`x = (lon + 75,70) · 110 661`, `z = (lat − 6,015) · 110 574`, sectores `V<col>_<fila>` de `250 m`):

| # | Nombre limpio en Run City | Modelo 3D (`HITOS`) | Sector y posición Valle `[x, z]` | Huella Overture medida (`OBB`, área y vértices) | Base SRTM / Alto | Silueta 3D facetada y reconocimiento cenital |
|---:|---|---|---|---|---|---|
| 1 | **Torre de la Aguja** | `torre_aguja` | `V59_103` · `[14821.9, 26000.0]` | `42,0 × 36,3 m` (`150,4°`) · `1 249 m²` · `7` vért. | `1 503,84 m` · `150 m` (`43` p.) | Prisma estilizado crema/vidrio que remata en punta triangular con óculo luminoso; el faro vertical del centro. |
| 2 | **Palacio de la Cultura** | `palacio_cultura` | `V58_104` · `[14584.1, 26173.6]` | `60,9 × 51,0 m` (`64,2°`) · `2 846 m²` · `14` vért. | `1 485,01 m` · `24 m` (`7` p.) | Fachada gótica en franjas alternas blanco y negro con cuatro torreones y cúpula central facetada. |
| 3 | **Plaza de las Esculturas** | `plaza_esculturas` | `V58_104` · `[14585.2, 26187.1]` | Explanada abierta `~7 200 m²` (Palacio ↔ Museo) | `1 485,0 m` · `0 m` (plaza) | Explanada de piedra clara salpicada de palmeras facetadas y 6 esculturas redondeadas de bronce sobre pedestales. |
| 4 | **Museo del Centro** | `museo_centro` | `V57_104` · `[14485.6, 26249.3]` | `78,1 × 42,8 m` (`64,3°`) · `3 229 m²` · `13` vért. | `1 477,56 m` · `20 m` (`6` p.) | Cuerpo horizontal art déco en piedra crema con patio interior verde abierto visible desde arriba. |
| 5 | **Parque Berrío y Basílica** | `parque_berrio` | `V58_103` · `[14675.0, 25980.1]` | `63,9 × 24,9 m` (`154,0°`) · `1 564 m²` · `11` vért. | `1 491,30 m` · `16 m` (`5` p.) | Dos torres blancas coronadas por cupulines de teja frente a la plaza y el viaducto elevado. |
| 6 | **Catedral del Parque Bolívar** | `catedral_bolivar` | `V60_105` · `[15058.1, 26430.1]` | `97,7 × 62,6 m` (`148,7°`) · `5 028 m²` · `15` vért. | `1 488,10 m` · `30 m` (`9` p.) | Volumetría monumental en `mat_ladrillo_paisa` con dos torres simétricas y rosetón frente a un parque frondoso. |
| 7 | **Galería de Carabobo** | `galeria_carabobo` | `V57_103` · `[14341.5, 25875.4]` | `81,7 × 41,7 m` (`69,8°`) · `2 943 m²` · `24` vért. | `1 480,18 m` · `24 m` (`7` p.) | Bloque neorrománico crema/ocre con dos pisos de arcadas repetidas sobre el corredor peatonal y ciclista de Carabobo. |
| 8 | **Teatro de La Playa** | `teatro_la_playa` | `V62_102` · `[15591.1, 25704.2]` | `60,1 × 35,0 m` (`156,2°`) · `1 874 m²` · `11` vért. | `1 509,67 m` · `14 m` (`4` p.) | Volumen rectangular moderno con marquesina saliente iluminada y plazoleta sobre la avenida arbolada. |
| 9 | **Casa de la Memoria** | `casa_memoria` | `V63_102` · `[15879.8, 25531.4]` | `66,0 × 29,4 m` (`116,7°`) · `825 m²` · `17` vért. | `1 512,98 m` · `12 m` (`3` p.) | Cubierta inclinada facetada en concreto claro rodeada por los jardines y espejos de agua del Parque Bicentenario. |

---

## 3. Calibración de alturas estimadas (97 % de edificios en el Centro · G‑F3‑1)

Dado que `7 270` de los `7 502` edificios de `mundo/valle/ciudad/` llevan `altura_fuente: "estimada"`, se define una calibración por micro-zona en [`contenido/run-city/arte-barrios-valle.json`](../../contenido/run-city/arte-barrios-valle.json) para evitar un techo plano artificial:

- **Núcleo comercial y torres (La Candelaria / Avenida La Playa / Oriental):** `4–14` pisos (`13–43 m`), con podios comerciales en primer piso.
- **Corredor Carabobo / Guayaquil / San Antonio:** `3–7` pisos (`10–22 m`), manzanas compactas con comercios y arcadas.
- **Prado y Villa Nueva patrimonial:** `1–3` pisos (`4–10 m`), casonas republicanas con cubiertas de teja de barro.
- **Ladera oriental (Boston / Buenos Aires / Bomboná / Caicedo):** `2–5` pisos (`7–16 m`) en ladrillo paisa siguiendo la pendiente.
- **Eje del Río y Parque Bicentenario:** `1–4` pisos (`4–13 m`) con mayor proporción de espacio verde y visibilidad del horizonte.

---

## 4. Infraestructura de movilidad y jugabilidad
- **El Transporte Público (Rosalba):** viaducto en `nivel: 1` por Bolívar con las estaciones **Prado**, **Parque Berrío** y el nodo maestro de **San Antonio** (donde convergen Línea A, Línea B y el inicio del Tranvía T a `nivel: 0`). El tráfico y el jugador circulan libremente por debajo del viaducto.
- **Las Bicis (Gómez):** estaciones azules (`estacion_bicis`) junto a Parque Berrío, Plaza de las Esculturas, Parque Bolívar y Avenida La Playa. El corredor **Carabobo** y **La Playa** habilitan entradas a la **carrera sobre ciclorruta real (§ 6)** con cruces semaforizados de alta atención peatonal.
- **De día vs. de noche:** de día mandan el ladrillo cálido y el contraste de las plazas; de noche se encienden las franjas luminosas y el óculo de la Torre de la Aguja, los arcos del Palacio de la Cultura, el rosetón de la Catedral, la marquesina del Teatro de La Playa y las estaciones elevadas.
- **Sede nueva de EMSAY en el Valle:** se instala en una manzana editorial del Centro cerca de San Antonio / La Playa para conectar las entregas con las dos redes del valle.
