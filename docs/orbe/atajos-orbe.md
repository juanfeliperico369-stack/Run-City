# Catálogo de 30 Atajos de Orbe (`B‑P6` · 2 por Barrio · Contrato `E‑P2`)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** · 29 de noviembre de 2026.
> **Datos estructurados:** [`docs/orbe/atajos-orbe.json`](./atajos-orbe.json) (`30` atajos alineados **30/30** a nodos reales de `mundo/orbe/ciudad/*.json`, `30/30` sectores y `30/30` zonas en `contrastar-ronda.mjs`, conservando `nodo_ref_g0`, compatibles con el contrato `atajo: { tipo: "pasillo" | "plaza" | "rampa", recompensa: 1..3 }` de `E‑P2`).

---

## Resumen de los 30 atajos (2 por cada uno de los 15 barrios)

Todos los atajos respetan las tres reglas innegociables del plan:
1. **Ancho libre mínimo de `2,4 m`** sin obstáculos ni edificios bloqueando la entrada o salida (`auditar-atajos.mjs`).
2. **Nada pintado en el suelo:** cada entrada se anuncia por arquitectura y utilería 3D legible a `50°` (toldos, arcos, banderines, rampas de madera, faroles o pérgolas).
3. **Sinergia con los 5 arquetipos (`B‑P5`):** los pasillos premian al *Ágil de callejón*, las rampas al *Trepador de lomas* y *Veloz de recta*, y las plazas amplias al *Derrapador estable*.

| Zona | Sector(es) | Barrio | Atajo 1 (`tipo`, recomp.) | Atajo 2 (`tipo`, recomp.) |
|---|---|---|---|---|
| `zona_01` | `C2` | Plaza de la Rotativa | Pasaje de las Prensas (`pasillo`, 1) | Patio del Reloj (`plaza`, 2) |
| `zona_02` | `D2` | Barrio Tinta | Sendero de los Cerezos (`plaza`, 1) | Escalón del Parque Tinta (`rampa`, 2) |
| `zona_03` | `A3` | Puerto Viejo | Callejón de Contenedores (`pasillo`, 3) | Muelle de Carga Baja (`rampa`, 2) |
| `zona_04` | `B2` | Barrio Brújula | Arcos del Mercado de las Pulgas (`pasillo`, 2) | Plazoleta de la Brújula (`plaza`, 1) |
| `zona_05` | `B3` | Pequeña Lagos | Puente Peatonal de los Canales (`rampa`, 2) | Galería de los Andamios (`pasillo`, 3) |
| `zona_06` | `E2`, `E1` | Parque de las Hojas | Diagonal de los Guayacanes (`plaza`, 1) | Loma de los Papeles (`rampa`, 2) |
| `zona_07` | `D3` | Alameda del Correo | Pasaje de las Vitrinas (`pasillo`, 2) | Explanada de la Alameda (`plaza`, 1) |
| `zona_08` | `C4`, `D4` | Malecón del Caribe | Tarima de las Duchas (`plaza`, 1) | Rampa del Cine al Aire (`rampa`, 2) |
| `zona_09` | `B1` | Loma Alta | Atajo de las Veraneras (`pasillo`, 2) | Corte del Bosque Nublado (`rampa`, 3) |
| `zona_10` | `C1` | Mirador del Río | Balcón de la Horquilla (`rampa`, 3) | Plazoleta del Telescopio (`plaza`, 2) |
| `zona_11` | `C3` | Ribera Central | Bajada de la Feria del Libro (`plaza`, 2) | Sendero de los Juncos (`pasillo`, 2) |
| `zona_12` | `E4`, `A2` | Ruta de la Costa | Bajada del Faro del Este (`rampa`, 3) | Patio del Astillero Seco (`plaza`, 2) |
| `zona_13` | `E3`, `F3` | Distrito Pista | Corredor de Hangares (`pasillo`, 2) | Pórtico de Embarque (`plaza`, 2) |
| `zona_14` | `D1` | Colina del Viento | Salto de la Veleta (`rampa`, 3) | Mirador de los Pinos (`plaza`, 2) |
| `zona_15` | `A1` | Bosque de Lagos | Pasarela de las Garzas (`rampa`, 2) | Claro del Lago Alto (`plaza`, 1) |

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
