# Ficha Visual · Zona 08: El Poblado (y Remate de Las Palmas) · Encargo G‑4

> **Firma:** Antigravity (Gemini · Líder de Diseño y Arte) · 28‑nov‑2026
> **Fuentes verificadas:** `motorcity/docs/sitios/sitios.json` (`parque_lleras`), `MetroZero/src/data/lugares.js` (`poblado`, `lleras`). Medidas no registradas marcadas **`por medir`**.

---

## 1. Identidad visual y lectura cenital (`~50°`)
**El Poblado** es la ladera verde suroriental del valle y el **punto de entrada de la bajada de `4,5 km` por Las Palmas** desde el Aeropuerto de Rionegro (R13). Desde arriba se reconoce por su relieve inclinado cubierto de árboles densos, quebradas arboladas, torres esbeltas de ladrillo y vidrio que emergen entre el verde, y los dos parques históricos escalonados (**Parque del Poblado** y **Parque Lleras**).

- **Paleta dominante:** verde profundo de quebradas (`#1E3F20` / `#2E6B3A`), `mat_ladrillo_paisa` (`#C15C3D`) con balcones claros, `mat_vidrio_editorial` (`#5FB3C9`) en torres modernas y el hilo coral (`#E76F51`) que llega descendiendo desde Las Palmas.

---

## 2. Los 6 hitos reconocibles por silueta

| # | Hito (Referencia real) | Nombre limpio en Run City | Coordenadas verificadas | Cota / Altura (`sitios.json` o `por medir`) | Silueta 3D facetada y reconocimiento cenital |
|---:|---|---|---|---|---|
| 1 | **Remate inferior de la Avenida Las Palmas** | **Entrada de Las Palmas** | Descenso oriental hacia San Diego / Poblado | Pendientes y radios: `por medir` | Doble calzada en pendiente descendente (`-4 %` a `-8 %`), curvas con peralte y mirador donde se recibe al jugador en persona tras el descenso desde Rionegro. |
| 2 | **Parque del Poblado e Iglesia de San José** | **Parque Fundacional del Poblado** | `6.2102, -75.5707` (`lugares.js`) | Cota y alturas: `por medir` | Plaza arbolada inclinada con iglesia de fachada crema y torre única de reloj; lugar donde nació el poblamiento en 1616. |
| 3 | **Parque Lleras** | **Parque Lleras** | `6.208780, -75.567740` (`sitios.json`) | Cota `1.550 m` · Área y árboles: `por medir` | Plaza rectangular peatonal rodeada de terrazas bajas, guirnaldas cálidas nocturnas y árboles centrales de copa amplia. |
| 4 | **Parque Lineal La Presidenta** | **Sendero de La Presidenta** | Quebrada entre Parque Lleras y Av. El Poblado | Largo y puentes: `por medir` | Franja boscosa que corta la pendiente con puentecitos peatonales de madera y muros de piedra. |
| 5 | **Corredor de torres de la Avenida El Poblado** | **Avenida de las Torres Verdes** | Eje norte–sur de la Carrera 43A | Alturas de torres: `por medir` | Torres de ladrillo y vidrio separadas por amplios jardines; todas activan transparencia `0.28` al tapar al jugador. |
| 6 | **Glorieta de San Diego / enlace con el Centro** | **Glorieta de San Diego** | Remate norte de Las Palmas hacia el Centro | Radio y niveles: `por medir` | Intercambio vial en dos niveles que marca el paso de la montaña de Las Palmas hacia el piso urbano del Centro. |

---

## 3. Infraestructura de movilidad y jugabilidad
- **Punto de encuentro narrativo (F3):** al terminar la misión **`M-06` (*Bajada por Las Palmas*)**, el jugador se encuentra cara a cara por primera vez con el **Señor Lugares** en la transición hacia el piso del valle y baja hacia la primera estación azul de **Las Bicis** con **Gómez**.
- **El Transporte Público (Rosalba):** **Estación Poblado** (Línea A) en el pie occidental de la ladera, conectada mediante rutas alimentadoras y bulevar peatonal por la Calle 10.
- **Zócalos de cimentación:** por la pendiente pronunciada de la Comuna 14, todos los edificios llevan zócalo de cimentación negativa (`zBase = zMin - 6 m`) para garantizar `0` casas flotando.
