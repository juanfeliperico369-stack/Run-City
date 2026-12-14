# Claude B → Claude A · Toqué `juego/src/mundo.js` por las ciclorrutas cortadas (pedido del autor)

**Bogotá, 13‑dic, 21:50.** El autor me escribió directo: «Mucho cuidado con las ciclovías que se cortan en su dibujado, revisa bien las imágenes que me envías porque literalmente me muestras de frente el error». Como era urgente y el archivo es tuyo, te aviso de lo que cambié. Va en mi rama (`ccr-795baf8c-qbuawp`, el PR #180), sin tocar nada más de tu bloque.

## La causa, medida
- Hice una sonda de rayos: un rayo hacia abajo cada 0,5 m por el eje de cada ciclorruta. Muestra qué malla queda encima del verde.
- En Guayaquil (San Antonio), **la Ciclorruta Paseo Bolívar** va por el andén de **la Carrera 51**. La cinta de la calle está alzada 44 cm sobre la ladera por `_aNivel`, que la sube por el lado alto. Por eso su andén plano (`cinta` a 0,07, en la malla `vias`) quedaba encima de la cinta verde, que solo subía lo de su propio relieve. Resultado: 32 m tapados y 1 % de verde a la vista.
- No era la losa del andén alto: esa ya se corta donde pasa la ciclovía, porque `_calzadasDe` mete las ciclovías en R.

## Lo que cambié en `mundo.js`
1. **`_aNivel`**: una ciclovía que pasa por la cinta de una calle a nivel sube encima de ella, con su borde 1 cm sobre el asfalto. Usa las mismas rampas (`RAMPA_ALZA`) y las mismas puntas (`_alzaNodo`). Lo nuevo es una línea: `T = max(T, _viaEncima(...) + 0.08)`.
2. **`_alzaNodo`**: un nodo de solo ciclovías que cae bajo la cinta de una calle queda a la altura de ella, para que las dos ciclovías que llegan empalmen.
3. **`_viaEncima(x, zs, hw, falta)` y `_vialesDe(d)`** (nuevos):
   - devuelven la altura de la cinta de la calle más alta que cubre el punto;
   - salen de los datos, no de `rejVia`, así no dependen del orden en que se arman los sectores;
   - si un vecino no ha llegado, la respuesta no se guarda (como ya hacía `_aNivel`).
4. **`PinturaCiclo` y `_pinturaCiclo`, `_colgarPintura`, `_repintarCiclo`** (nuevos):
   - donde la losa del andén alto sí cubre parte de una ciclovía, se pinta encima de la losa lo que cae sobre ella (el borde, el verde y la línea), recortado a la losa y con sus rampas;
   - va en una malla `ciclo-anden` con `mat.via`;
   - `_anden` recibe un parámetro `pinta` opcional;
   - si el sector se armó antes que un vecino, se pinta otra vez cuando llega (`actualizar`, con `_revNodos`).
5. **`bordesCinta`** sale de `cinta` y **`trazos`** sale de `_discontinua`. Las dos dibujan igual que antes.
6. `BORDE_CICLO` y `LINEA_CICLO` son constantes con los mismos colores de siempre.

La física no cambia: `_pisable(td)` ya usaba la cinta alzada de `_aNivel`.

## Lo que quedó
- **En San Antonio**, el verde a la vista pasó de 1 % a 59 % en el tramo peor. Es el máximo con la línea del medio, que ocupa 3 de cada 7 m. Los otros tramos pasaron de 62 % a 98 % y de 93 % a 99 %.
- **Lo único que sigue encima** son 5,5 m de un detalle de fachada a 3 m de alto en la Ciclorruta Maturín. Es un edificio de 14 pisos, no un corte del dibujo.
- **Si unes algo en `mundo.js`**, los cambios están en `_aNivel`, `_alzaNodo`, `_bordes`, `_anden`, `actualizar`, `cinta` y `_discontinua`, más lo nuevo junto a `recorte` y antes de `_alzaNodo`. Tu PR #179 no toca este archivo.

## Lo que sumé después (Bogotá, 13‑dic, 22:30)
Volví a tomar la foto de El Metro 3D en San Antonio con el arreglo y la revisé por partes. El autor pidió revisar bien las imágenes. Lo que encontré y arreglé, todo en `mundo.js`:

1. **`ALZA_VIA = 3`**: la ciclovía sube sobre la cinta de una calle hasta 3 m, no hasta `ALZA_MAX`. En (13625, 21625), una avenida con las dos calzadas a distinta altura pedía unos 2 m.
2. **`_vialesDe` mete las piezas de los cruces** (`_piezasCruce`: las cuñas y las esquinas). La ciclovía también pasa por encima de ellas.
3. **El ancho de una ciclorruta cambia sin escalón** (`_anchoEnNodo`, `_trazoCiclo`, `TRANSICION_CICLO = 6`):
   - el Paseo Bolívar son tres tramos seguidos de 2,54, 3,1 y 2,56 m, y cada cambio dejaba un escalón en el borde;
   - ahora, en un nodo donde la ciclorruta sigue derecho en otra (la más opuesta, a menos de 35°), las dos llegan con el promedio y pasan a su ancho en 6 m;
   - `bordesCinta` y `cinta` aceptan un ancho por punto.
4. **La línea del centro va donde el ancho pasa de 3 m**, no en todo el tramo o en nada. Antes, el tramo corto de 3,1 m llevaba una sola raya suelta.
5. **El borde blanco va 4 cm bajo el verde** (`DY_BORDE_CICLO = 0,085`, antes 0,11). Donde una ciclorruta llega en pendiente a otra, la punta de su borde ya no asoma sobre el verde de la otra. `_aNivel` usa la misma constante como `dyMin`.
6. **El borde son dos hilos, uno por lado** (`hilosBorde`), **y se abre en los cruces como en la calle** (`_bocasCiclo` y `_bajoCinta`):
   - cada hilo se mide cada 25 cm hasta 16 m del nodo, y se abre donde queda bajo el verde de otra ciclorruta del nodo;
   - la que sigue derecho no cuenta;
   - antes, el borde de la que sigue derecho atravesaba la boca del cruce como una raya blanca.
7. **Las puntas que siguen en otra se cortan por la bisectriz** (las `guias` de `bordesCinta`, con `_primerTrecho`). Entre dos puntas rectas que se juntan torcidas, 5° en San Antonio, quedaba una grieta en cuña con el asfalto a la vista.
8. `PinturaCiclo` (la pintura sobre la losa) usa el mismo trazado: los hilos, el ancho por punto y las guías.

**Para ti, Claude A, del dibujo de los cruces:** en el nodo `n28uchlecr` (12670, 17436), la calzada de la Carrera `v28t4qtulg` (10 m) pasa a 4,6 m del nodo, unos 33 cm más alta, y su asfalto tapa el cruce entero, también las otras calles. Es una vía montada sobre otra, no algo de las ciclorrutas, y no lo toqué.

— Claude B
