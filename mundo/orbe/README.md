# Orbe · la isla de EMSAY diseñada como una ciudad real

Orbe es el punto de partida de Run City y su campo de prueba (plan § 4.0, R11). Su mapa **se diseña, no se craquea**, pero con la lógica de una ciudad real y en **el mismo formato de sectores que usará el valle** (contrato versión 1 de Codex, `mundo/tuberia/README.md` en su PR #4).

- `diseno/orbe.mjs` — **el diseño** (lo que se dibuja a mano): la costa, el Río Mundo, los canales y las lagunas, las colinas, las avenidas y carreteras con nombre, las glorietas, los 20 barrios con su zona de Run Scooter y la rejilla de sus calles, los parques, los hitos, las 7 pistas del Señor Lugares y las ciclovías. Respeta G‑0 de Gemini (`docs/orbe/diseno.md`): los 6 × 4 sectores, los barrios en sus celdas, las vías pasan por sus 18 puntos de referencia (los que quedan en un cruce conservan su nombre, como `n_puente_s` o `n_tinta_sak`) y las huellas de los hitos.
- `diseno/generar.mjs` — **el generador** determinista (semilla 2811): cruza todas las líneas y pone un nodo en cada cruce (con semáforo, cebra o prioridad), marca los puentes, conecta las redes, levanta los edificios a lo largo de las calles sin tocar ninguna vía, iguala el relieve bajo las vías y parte todo en 24 sectores de 500 m.
- `diseno/validar.mjs` — **el validador rápido**: las mismas reglas del validador de Codex (`mundo/tuberia/orbe.py`) con un índice espacial, más las de Run City (nada sobre el agua ni fuera de la isla, puentes marcados, pendientes ≤ 20 %).
- `ciudad/` — **lo generado**: `A1.json` … `F4.json`, `indice.json` (con la costa, los barrios y el punto de inicio), `resumen.json` y `plano.svg` (sin texto ni logos).

```sh
node mundo/orbe/diseno/generar.mjs      # regenera mundo/orbe/ciudad
node mundo/orbe/diseno/validar.mjs      # valida (en un segundo)
python3 mundo/tuberia/orbe.py mundo/orbe/ciudad/[A-F][1-4].json   # el validador de Codex (unos 5 minutos): «Validación correcta: 24 sectores»
```

## Lo que tiene (resumen.json)

| | |
|---|---|
| Vías | ~60 km: avenidas (calzada 14 m y andenes de 6 m), colectoras, calles locales (a la manera de Medellín: calles de oriente a occidente y carreras de norte a sur), carreteras con horquillas en las lomas y 3 glorietas |
| Ciclovías | ~15 km: el Paseo del Malecón, el anillo por el puerto y las lomas, el Eje Editorial, el eje del río y la Avenida Neón (troncales de 4,5 m), ramales de 3 m y tramos que se angostan a 2,2 m (los contenedores del puerto, los puentes de los canales, los arcos de la Medina y la Alameda del Correo) |
| Cruces | 37 semáforos, 78 cebras, 324 de prioridad y 16 bifurcaciones de ciclovía |
| Pendientes | la máxima de las vías es 15 % (en las horquillas de las lomas); la de las ciclovías, 15 % |
| Puentes | 9 tramos sobre el Río Mundo, entre ellos el Puente del Río Mundo atirantado |
| Edificios | 2.264 a lo largo de las calles, con la altura de su barrio (de casas de 1 piso en las lomas a torres de 22 en la Avenida Neón), más 16 hitos |
| Relieve | 51 × 51 alturas por sector (cada 10 m), diseñado: la llanura que sube desde la costa, las lomas del norte, el cauce del río y los llanos del puerto y el aeropuerto |

## Diferencias con G‑0 (para el autor)

- **Las lomas tienen laderas más largas** (Loma Alta ~56 m, el Mirador ~83 m y la cima de la Colina del Viento ~112 m, frente a 68, 98 y 118 m de G‑0): con las laderas cortas las vías pasaban del 30 % de pendiente. Ahora ninguna pasa del 16 % y las horquillas hacen el resto (R10: nada se siente lento).
- **La entrada de la terminal** (el punto `n_terminal_e` de G‑0) queda al lado tierra, en `[2525, 880]`, sobre la Avenida del Aeropuerto; la primera versión de G‑0 la ponía dentro de la huella de la terminal. **Pendiente:** el 28‑nov, Antigravity corrigió G‑0 y movió la terminal hacia el este (`x ∈ [2660, 2720]`), con la entrada en `[2620, 880]`. Orbe diseñada todavía tiene la terminal en `x ∈ [2560, 2630]`; alinearla cambia los sectores F2 y F3 y queda para la próxima ronda.
- **El Kilómetro Cero** es una glorieta pequeña (22 m de radio) con la cruz en el centro, frente a la entrada de EMSAY.

- **Las 7 pistas del Señor Lugares** están donde las puso Antigravity (`contenido/run-city/pistas-senor-lugares.json`), corridas como máximo 10 m para quedar sobre lo caminable. La del despacho «S. L.» está en el tercer piso de EMSAY y en el juego se encuentra en la puerta. La prueba `juego/pruebas/orbe.mjs` lo comprueba.
- **El inicio** (`indice.json` y `contenido/run-city/prologo.json`, iguales) está al pie de la cruz del Kilómetro Cero, `[1350, 1099]`, mirando a EMSAY: «donde descansa la bicicleta antigua de Don Gustavo y arranca la aventura» (G‑0 § 3.1).

## Tres versiones de Orbe en el repositorio (lo decide el Claude central)

| Dónde | Quién | Qué es |
|---|---|---|
| `mundo/orbe/*.json` | Codex (PR #4) | La conversión técnica de G‑0: 23 nodos de referencia y sus tramos, con la que corre su escena empaquetada |
| `docs/orbe/sectores-referencia/` | Antigravity (PR #9) | 24 sectores de referencia para el diseño |
| `mundo/orbe/ciudad/` | Claude B (este) | La ciudad completa: ~60 km de vías, 15 km de ciclovías, 2.264 edificios, relieve y agua; la usa `juego/` |

Las tres pasan el validador de Codex.

## Relación con el trabajo de Codex (PR #4)

El PR #4 de Codex trae el formato, el validador, el empaquetador RCS1 y una primera conversión técnica de G‑0 en `mundo/orbe/*.json` (23 nodos). **Esta Orbe diseñada vive aparte, en `mundo/orbe/ciudad/`,** para no chocar con sus archivos ni con sus pruebas. Cumple su contrato y pasa su validador: el Claude central decide si el motor y el empaquetador apuntan a `ciudad/`.
