# Ficha Visual · Zona 08: El Poblado y Remate de Las Palmas · Encargo G‑4 y G‑F3‑1

> **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · Actualizado 29‑nov‑2026 (cotejo DEM SRTM / OSM `mundo/valle/llegada/`)  
> **Fuentes medidas:** Motor del Valle (`BicicletasUno/src/data/valle.bin` SRTM), `mundo/valle/llegada/` (`67c399a`), `motorcity/docs/sitios/sitios.json` y `contenido/run-city/arte-barrios-valle.json`.

---

## 1. Identidad visual y lectura cenital (`~50°`)
**El Poblado** es la ladera verde suroriental del valle y el **empalme real de la bajada por Las Palmas** hacia San Diego y el Centro (R13). Desde arriba se reconoce por su relieve inclinado cubierto de árboles densos, quebradas arboladas, torres esbeltas de ladrillo y vidrio que emergen entre el verde, y la escalera de barrios desde **Altos del Poblado (`1 804–1 884 m`)** y **Las Lomas (`1 634–1 697 m`)** hasta **Castropol (`1 575–1 639 m`)**, **Parque Lleras (`1 550 m`)** y **San Diego (`1 484–1 578 m`)**.

- **Paleta dominante (`arte-barrios-valle.json`):** verde profundo de quebradas (`#1E3F20` / `#2E6B3A`), `mat_ladrillo_paisa` (`#C15C3D`) con balcones claros, `mat_vidrio_editorial` (`#5FB3C9`) en torres modernas y el hilo coral (`#E76F51`) que llega descendiendo desde Las Palmas.

---

## 2. Los 6 hitos reconocibles por silueta (cotas SRTM y sectores canónicos `V<col>_<fila>`)

| # | Nombre limpio en Run City | Coordenadas (`lat, lon`) y sector Valle `[x, z]` | Cota SRTM medida / perfil real | Silueta 3D facetada y reconocimiento cenital |
|---:|---|---|---|---|
| 1 | **Entrada de Las Palmas (Castropol / Asomadera)** | `6.2215, -75.5655` · `V59_91` `[14884, 22834]` | `1 599 m` · mediana bajada `6,25 %`, anchos `9,5–24,5 m` | Doble calzada arborizada en descenso (`entrada_poblado`), kiosco EMSAY y primera estación azul de **Las Bicis** donde espera el Señor Lugares. |
| 2 | **Parque Fundacional del Poblado** | `6.2102, -75.5707` · `V57_86` `[14308, 21584]` | `1 531 m` · plaza inclinada histórica (`1616`) | Plaza arbolada con iglesia de fachada crema y torre única de reloj sobre el costado oriental de la Carrera 43A. |
| 3 | **Parque Lleras** | `6.20878, -75.56774` · `V58_85` `[14636, 21427]` | `1 550 m` · pendiente suave hacia el occidente | Plaza rectangular peatonal rodeada de terrazas bajas, guirnaldas cálidas nocturnas y árboles centrales de copa amplia. |
| 4 | **Sendero de La Presidenta** | `6.2072, -75.5702` · `V57_85` `[14364, 21252]` | `1 540 m` · corredor verde entre Lleras y Av. El Poblado | Franja boscosa de quebrada que corta la pendiente con puentecitos peatonales de madera y muros de piedra. |
| 5 | **Avenida de las Torres Verdes (Carrera 43A)** | `6.2115, -75.5715` · `V56_86` `[14220, 21728]` | `1 524 m` · torres `8–24` pisos entre jardines | Torres de ladrillo y vidrio separadas por amplios jardines; todas activan transparencia `0.28` al tapar al jugador. |
| 6 | **Glorieta de San Diego** | `6.2355, -75.5702` · `V57_97` `[14364, 24382]` | `1 484 m` (tramo San Diego `1 495–1 578 m`) | Intercambio vial en dos niveles que marca el paso de la montaña de Las Palmas hacia Perpetuo Socorro y el Centro. |

---

## 3. Infraestructura de movilidad y jugabilidad
- **Punto de encuentro narrativo (F3):** al terminar la misión **`M-06` (*Bajada por Las Palmas*)**, el jugador se encuentra cara a cara por primera vez con el **Señor Lugares** en `entrada_poblado` y enlaza hacia el Centro por San Diego (`V57_97`).
- **El Transporte Público (Rosalba):** **Estación Poblado** (`1 494 m`, sector `V54_87`, `[13501, 21805]`) en el pie occidental de la ladera, conectada mediante rutas alimentadoras y bulevar peatonal por la Calle 10.
- **Zócalos de cimentación:** por la pendiente pronunciada de la ladera suroriental, todos los edificios llevan zócalo de cimentación negativa (`base_m = min(relieve) - 6 m`) para garantizar `0` casas flotando.
