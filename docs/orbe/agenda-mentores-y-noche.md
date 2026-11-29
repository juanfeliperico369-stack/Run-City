# Agenda de los 8 Mentores, Juego Nocturno y 5 Arquetipos de Manejo en Orbe (`B‑P9`, `B‑P10`, `B‑P5`)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** · 29 de noviembre de 2026.
> **Datos estructurados listos para consumir en `juego/`:**
> - [`contenido/run-city/agenda-mentores-orbe.json`](../../contenido/run-city/agenda-mentores-orbe.json) (horarios del día de 24 min, `4` eventos de ciudad, `8` actividades de mentores con diálogos cortos y recompensas solo en páginas + estrellas);
> - [`contenido/run-city/arquetipos-vehiculos.json`](../../contenido/run-city/arquetipos-vehiculos.json) (`5` arquetipos de manejo y `3` barras claras de garaje para los `17` vehículos + `4` acuáticos de Guatapé).

---

## 1. Orbe como ciudad viva por horas (`B‑P9` + `B‑P10`)

Aprovechando el ciclo real de 24 minutos (`juego/src/ambiente.js`), Orbe cambia de ritmo a lo largo del día sin pantallas de carga:

| Franja (`ambiente.hora`) | Evento editorial en Orbe | Mentores activos (`mentores.json`) | Barrios principales | Mecánica y atmósfera |
|---|---|---|---|---|
| **`06:00 – 11:00`** | **Mañana de entrenamiento** | **Entrenador Tito** (`tito`) · **Maestra Freno** (`freno`) | Sabana Dorada (`E2`), Puente del Río Mundo (`C3`) | Carreras de ritmo en subidas y pruebas de frenado limpio en semáforos con luz dorada del oriente. |
| **`10:00 – 16:00`** | **Feria del Libro** | **Doña Correo** (`correo`) · **Don Gustavo** (`gus`) | Plaza de la Rotativa (`C2`), Puente (`C3`) | Reparto exprés de sobres a casetas y rescate de páginas con notas al margen en el Kilómetro Cero. |
| **`14:00 – 19:00`** | **Mercado de las Pulgas** | **Kiko Parkour** (`kiko`) · **Ollie** (`ollie`) | Pequeña Lagos (`B3`), La Medina (`B2`), Barrio Sakura (`D2`) | Saltos, encadenamiento de atajos estrechos (`E‑P2`) y líneas por plazoletas bajo luz de tarde. |
| **`19:00 – 05:00`** | **Edición nocturna (`B‑P10`)** | **La Patinadora** (`pati`) · **Capitana Cometa** (`cometa`) | Avenida Neón (`D3`), Puerto Nórdico (`A3`), Malecón (`C4/D4`) | Faroles y vitrinas encendidos, **farola del vehículo activa** y **papeles que brillan en la oscuridad** (en 3D flotando, nunca pintados en el suelo). |

### Reglas de economía y diálogo
- **Solo páginas y estrellas en Orbe (R5):** cada actividad premia entre `55` y `85` **páginas** más **`+1 ★` estrella** la primera vez que se completa (y al completar las 8 se dispara el logro `mentores-orbe-agenda` de `logros-estrellas.json`).
- **Diálogos listos para `412 × 860` y `860 × 412`:** las 32 líneas (`saludo`, `inicio`, `victoria`, `reintento`) tienen longitud acotada (`≤ 110` caracteres) para evitar desbordes y respetar la caja de papel y tinta verificada en G‑7 Pasada 5.

---

## 2. Los 5 arquetipos de manejo y las 3 barras del garaje (`B‑P5`)

Para que ninguno de los 17 vehículos se sienta clonado en el garaje ni al rodar, cada vehículo pertenece a un arquetipo visible con **3 barras en escala `1..10`** (`Velocidad`, `Giro`, `Estabilidad`) y una frase táctil de 1 línea en [`contenido/run-city/arquetipos-vehiculos.json`](../../contenido/run-city/arquetipos-vehiculos.json):

| Arquetipo | Vehículos asignados (`vehiculos.json`) | Inclinación visual (`A‑P4`) | Identidad en calle |
|---|---|---:|---|
| **Ágil de callejón** | `foot`, `quad`, `skate`, `uni`, `euc` | `12°` | Quiebre cerrado, aceleración viva y dominio de atajos de `2,2 m`. |
| **Veloz de recta** | `inline`, `scooter`, `escooter`, `moto`, `jetpack` | `14°` | Punta alta en avenidas, malecón y puentes; pide frenar antes de horquillas. |
| **Trepador de lomas** | `bike`, `trike`, `ebike`, `camion` | `10°` | Tracción firme (`empuje_loma: 1,24`) en Colina del Viento, Mirador y Las Palmas. |
| **Derrapador estable** | `long`, `moped`, `auto` | `8°` | Curva larga controlada (`factor_derrape: 0,72`) y salida limpia en rectas. |
| **Acuático (F4)** | `lancha_editorial`, `moto_agua`, `kayak_editorial`, `bote_pedales` | `11°` | Deriva suave con estela blanca en el embalse de Guatapé. |

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
