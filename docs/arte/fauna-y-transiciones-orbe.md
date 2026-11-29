# Dirección de Arte · Fauna Reactiva (`B‑P11`) y Transiciones de Terreno (`B‑P15`)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** · 29 de noviembre de 2026.
> **Datos estructurados:** [`docs/arte/fauna-y-transiciones-orbe.json`](./fauna-y-transiciones-orbe.json) · **Lámina visual sin texto (`0` `<text>`):** [`docs/arte/muestrario-fauna-y-orillas.svg`](./muestrario-fauna-y-orillas.svg).

![Muestrario visual de fauna reactiva low-poly y transiciones de orillas, playa y caminos](./muestrario-fauna-y-orillas.svg)

---

## 1. Fauna reactiva con piscinas de objetos (`B‑P11` + `A‑P15`)

Siguiendo la regla de `juego/src/vida.js` (`3` llamadas de dibujo para palomas, gaviotas y papelitos), las cuatro especies nuevas suman como máximo **`4` llamadas de dibujo** mediante `InstancedMesh` reciclados, sin huesos y con reacciones 100 % amables para todo público:

| Especie | Hábitat en Orbe | Piscina | Triángulos máx. | Reacción al repartidor |
|---|---|---:|---:|---|
| **Perro de barrio** | Plazas y bulevares (`C2`, `B2`, `D2`, `D3`) | `8` | `48` | Trota alegre en paralelo (`≥ 1,4 m` de margen) por `40–60 m` moviendo la cola y regresa tranquilo a su esquina. |
| **Gato de pretil** | Techos bajos (`≤ 8 m`) y bardas (`B2`, `C2`, `D2`, `C4`, `D4`) | `12` | `36` | Sigue al jugador con la cabeza desde el pretil y se estira al verlo pasar debajo. |
| **Pez del Río Mundo** | Río Mundo (`A3` a `E3`) | `10` | `24` | Salta en arco parabólico (`1,4 m` de alto) cada `4–9 s` generando `4` gotas poliédricas de la piscina de `vida.js`. |
| **Garza blanca** | Canales y lagunas (`B3`, `A1`, `B1`, `E1`, `F1`) | `8` | `44` | Camina lento en la orilla; al acercarse a `< 13 m`, despega en pareja con aleteo pausado (`2,8 Hz`) y se posa a `45 m`. |

---

## 2. Los lugares que se unen bien (`B‑P15`)

1. **Caminos peatonales:** conectan los andenes de `1,3 m` (`comun/modelos/arquitectura.js`) con entradas, plazas y parques usando adoquín arena (`#D9D2B0`, `2,2 m`) en zona cívica y sendero de tierra (`#B89974`, `1,6 m`) en parques y lomas.
2. **Orillas de piedra y juncos:** una franja de `2,5 m` con cantos facetados (`#8D9399`/`#6F767D`) y grupos de juncos altos (`0,7–1,3 m`) elimina cualquier corte brusco entre césped y agua en el Río Mundo y Pequeña Lagos.
3. **Playa y Malecón del Caribe:** transición en tres bandas (`malecón de piedra #DED5BC` con baranda `#0E6378` → `arena seca #EFE2BF` → `arena húmeda #C9B78E`), equipada con duchas de playa low-poly (`≤ 28` tri) y sombrillas facetadas.
4. **Ronda de vegetación urbano–rural:** arbustos con veraneras (`#C94A6A`, `#E76F51`, `#F4C95D`), cercos vivos y matas de loma suavizan la frontera entre barrios construidos y colinas.

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
