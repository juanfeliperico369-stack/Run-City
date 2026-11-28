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
- **La entrada de la terminal** (el punto `n_terminal_e` de G‑0) queda al lado tierra, sobre la Avenida del Aeropuerto; G‑0 la ponía dentro de la huella de la terminal.
- **El Kilómetro Cero** es una glorieta pequeña (22 m de radio) con la cruz en el centro, frente a la entrada de EMSAY.

## Relación con el trabajo de Codex (PR #4)

El PR #4 de Codex trae el formato, el validador, el empaquetador RCS1 y una primera conversión técnica de G‑0 en `mundo/orbe/*.json` (23 nodos). **Esta Orbe diseñada vive aparte, en `mundo/orbe/ciudad/`,** para no chocar con sus archivos ni con sus pruebas. Cumple su contrato y pasa su validador: el Claude central decide si el motor y el empaquetador apuntan a `ciudad/`.
