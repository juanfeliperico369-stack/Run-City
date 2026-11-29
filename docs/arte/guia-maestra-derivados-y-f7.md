# Guía Maestra de Identidad de los 3 Juegos (Run City, EnCicla y El Metro) y Horizonte F3–F7

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** · 29 de noviembre de 2026.
> **Archivos enlazados:**
> - [`contenido/run-city/prestigio-y-rival-orbe.json`](../../contenido/run-city/prestigio-y-rival-orbe.json) (`B‑P7` + `B‑P13`: `15` ítems de prestigio con estrellas, Repartidor Rival y lanzamiento de sobres rodando);
> - [`contenido/run-city/guion-valle-guatape-extendido.json`](../../contenido/run-city/guion-valle-guatape-extendido.json) (`F3`, `F4` y `F7`: diálogos extendidos de Las Palmas, Gómez/Hojas, Rosalba/Créditos, retorno aéreo y 3 postales de *Turno Cero* en Manhattan);
> - [`contenido/encicla/identidad-y-hud-encicla.json`](../../contenido/encicla/identidad-y-hud-encicla.json) (`F5`: identidad propia de EnCicla, solo Hojas);
> - [`contenido/metro/identidad-y-hud-metro.json`](../../contenido/metro/identidad-y-hud-metro.json) (`F6`: identidad propia de El Metro, solo Créditos);
> - [`docs/arte/comparativa-identidad-3-juegos.svg`](./comparativa-identidad-3-juegos.svg) (lámina visual comparativa sin texto ni logos: `0` `<text>`).

![Comparativa visual de identidad de interfaz de los 3 juegos: Run City, EnCicla y El Metro](./comparativa-identidad-3-juegos.svg)

---

## 1. Tres identidades distintas sobre el mismo motor (**Motor City**)

| Juego / APK | Metáfora visual de portada y HUD | Paleta principal | Monedas | Regla de marcas (§ 11.5) |
|---|---|---|---|---|
| **Run City** (juego central) | **Revista editorial EMSAY** en papel crema `#FAF6EE`, tinta `#1A212B` y sombras duras de imprenta | Azul editorial `#0E6378`, coral `#E76F51`, dorado `#FFD166` | Orbe: **Páginas** + **Estrellas**; Valle: suma **Hojas** y **Créditos** | Cero marcas ajenas: «Las Bicis» (Gómez) y «El Transporte Público» (Rosalba). |
| **EnCicla** (`F5` derivado) | **Guía ciclista fresca al aire libre** con estaciones pulsando en el mapa del valle | Azul ciclovía `#1E88E5`, verde hoja `#2E9E5B`, fondo `#F4FAF7` | Solo **Hojas** | Logos oficiales solo con licencia expresa de su titular. |
| **El Metro** (`F6` derivado) | **Tablero ferroviario de estación** con diagrama sinóptico de línea y puntualidad | Verde línea `#00875A`, ámbar `#F2B705`, tablero grafito `#16202A` | Solo **Créditos** | Logos oficiales solo con licencia expresa de su titular. |

---

## 2. Prestigio extendido con estrellas (`B‑P13`) y Repartidor Rival (`B‑P7`)

- **15 nuevos ítems para gastar estrellas en Orbe (`prestigio-y-rival-orbe.json`):** `6` pinturas editoriales (`4–10 ★`), `5` estelas 3D recicladas en `vida.js` sin pintar el suelo (`5–9 ★`) y `4` mascotas acompañantes enlazadas a `fauna-y-transiciones-orbe.json` (`8–14 ★`). Total de economía de prestigio: `110 ★` de catálogo frente a `> 50 ★` ganables en logros + rachas repetibles.
- **El Relámpago de la Tinta (`B‑P7`):** aparece desde la entrega `2` de la Racha editorial con velocidad adaptativa (`0,92–1,06×`) y competencia deportiva amable; ganarle una entrega suma `+25 páginas` y `+4 s`.
- **Lanzamiento de entrega rodando (`B‑P7`):** arco parabólico 3D de `0,42 s` (`radio 6,5 m` base; `10,0 m` con *Brazo de cartero* de Doña Correo) que multiplica `×1,25` la entrega sin frenar en seco.

---
*Firmado: **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual · Run City)** · 29 de noviembre de 2026.*
