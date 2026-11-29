# Orbe II · el prototipo que se puede recorrer (Claude B, 29‑nov‑2026)

> **Pedido del autor (29‑nov):** «ayuda también a ChatGPT con la expansión que está haciendo para hacerlo más rápido y bien hecho».
>
> Esto arma el territorio de Eón (PR #35: `docs/orbe/ORBE-II-PLANO.md` y `mundo/orbe/expansion-v2/territorio.json`) como un mundo en el formato de sectores v1, con sus pruebas. Así cada decisión del plano se puede medir y recorrer.
>
> **No es el mundo del jugador.** El juego lo abre solo con `?mundo=orbe-ii` y guarda aparte. El Orbe de hoy sigue igual y la versión armada (web, PWA y APK) no lo trae. Integrarlo lo deciden el Claude A y el autor, como dice la condición de avance del plano.

## Cómo se prueba

```sh
node mundo/orbe/expansion-v2/generar.mjs        # arma mundo/orbe/expansion-v2/ciudad/ (determinista, unos 2 s)
node mundo/orbe/expansion-v2/validar-mundo.mjs  # reproducible, lo de hoy intacto, las vías, las playas, la tierra y el agua
node juego/pruebas/orbe-ii.mjs capturas         # en el navegador: el guardado aparte, Brisamar, el muelle y la vuelta
node juego/pruebas/orbe-ii.mjs capturas --largo # y además la capital y el pueblo, ida y vuelta (larga para la CI)
node juego/herramientas/servidor.mjs            # para jugarlo: http://localhost:8080/juego/?mundo=orbe-ii
```

La CI lo corre en el flujo de Eón (`.github/workflows/orbe-ii.yml`, con los trabajos `mundo` y `navegador`) y en `juego/pruebas/todo.mjs`.

## Lo que quedó, medido

| Qué | Medida |
|---|---|
| Sectores | 94 con tierra (los 24 de hoy y 70 nuevos). Las 5 celdas de mar puro no se arman. El más pesado pesa 115 KB (el tope es 200 KB) y todo el mundo, 2,6 MB |
| Tierra seca, medida en el relieve | **19,04 km²** (el mínimo es 15). Es el relieve sobre 0,2 m dentro de la costa y fuera de las lagunas, no la caja |
| Agua nueva | 0,09 km²: las tres lagunas de los Lagos Altos (el tope es 0,8) |
| Vías nuevas | 328 tramos y 1019 nodos en una sola red: ninguna calle suelta y ningún cruce sin nodo |
| Del Kilómetro Cero, por las vías | Brisamar 5,31 km · Punta Sal 5,22 km · Mirador de la Bruma 3,64 km · el muelle 5,63 km |
| Edificios nuevos | 309: Brisamar, el Paseo de la Brisa y 8 hitos con huella (mercado, Casa de la Radio, faro, estación, rotativa, mercado de las fincas, Casa de la Nación y observatorio) |
| Playas | La Playa de la Brisa (924 m) y la de Punta Sal (563 m): del 99 al 100 % de su franja es arena |
| Prueba de oclusión del plano | Brisamar **se ve** desde el Faro Mayor (desde su balcón) y desde el Mirador de los Farallones. Desde el Mirador de la Bruma **no**: la tapa una loma a 220 m, por 24 m |
| Lo de hoy | Intacto: 50 045 puntos del relieve iguales y ninguna vía de hoy partida. El Camino de Lagos Altos pasa en un puente corto sobre la Ciclovía de las Lomas |
| En el navegador (SwiftShader) | En el muelle, 29 000 triángulos y 27 llamadas de dibujo. Al muelle: 841 m en 87 s de juego en monopatín. La vuelta a la plaza: 848 m en 90 s |

## Cómo se arma

1. **El relieve.**
   - Dentro de la costa de hoy queda el relieve de hoy.
   - Lo que era mar y ahora es tierra sube suave desde la vieja orilla, en 140 m, como una antigua llanura costera.
   - Las celdas nuevas toman la altura de su región, interpolada entre los centros de las celdas para que no haya escalones, con un ruido suave.
   - No hay nieve: la biblia de Eón dice que en Orbe no nieva, así que la cordillera usa el bosque y no la cumbre.
2. **Las vías.**
   - La rasante va con pendiente de 11 % o menos (3 % en los 30 m de llegada a cada cruce, para que las vías que se encuentran lleguen casi planas), con curvas verticales y nodos cada 50 m.
   - El terreno se acomoda a la vía con una falda que crece con el corte o el terraplén: 8,5 m más 2,2 veces su altura, hasta 260 m. Así una carretera que cruza la cordillera pasa por un valle o un paso de montaña, y no por una zanja.
   - Junto a la vía queda una celda más de terreno plano: el juego arma el suelo con una rejilla de 10 m, y en una ladera el terreno asomaba por encima de la vía.
3. **Los cruces.**
   - Todo cruce a nivel tiene su nodo, como en la isla de hoy, que no tiene ni uno sin nodo.
   - Si la vía de hoy va a otra altura, la nueva pasa en un puente corto.
4. **Brisamar (O2‑B2).**
   - Una cuadrícula de 60 m alrededor de la Plaza del Viento.
   - Casas de 1 a 3 pisos con su retiro.
   - La mitad de las casas y todo el paseo van en **deco tropical**, un estilo original: pañete pastel (menta, coral, arena, cielo, hueso, guayaba y lima) y azotea con pretil. Las demás conservan el tejado de barro.
   - El muelle de madera tiene 55 m sobre el mar. También están el mercado, la Casa de la Radio y el faro.
5. **Las playas (O2‑B3).**
   - La arena es el relieve: baja de 1,5 m a 0,2 m en la orilla y sigue suave bajo el agua. El juego pinta la arena por la altura, así que no hay nada pintado en el suelo.
   - Cada playa es un hito `playa` con su franja, partida por sectores.
   - El juego pone ahí palmeras, sombrillas con su silla, gente sentada, duchas, torres de salvavidas y botes en la orilla. Las duchas, las torres y las sillas son modelos nuevos de `comun/modelos/ciudad.js`.
6. **El guardado (O2‑B1).**
   - Orbe II guarda en `runcity.v1.orbe-ii`.
   - La primera vez arranca de una copia del guardado de hoy: las mismas coordenadas valen en los dos mundos, porque lo de hoy no se movió.
   - El guardado de hoy nunca recibe una posición de la tierra nueva.
7. **El índice (O2‑B1).** `juego/src/indice-sectores.js`: el mundo del juego lee los sectores del índice (cualquier rejilla, como `J-N4`). Ya no supone 6 × 4 sectores.

## Lo que el prototipo decidió por su cuenta (para que Eón lo revise en el territorio)

1. **El RC‑01 no sale de la Colina del Viento.**
   - Al norte, la colina cae en acantilado hasta la vieja costa: 100 m de bajada en 100 m. Ninguna vía baja ahí sin horquillas.
   - El prototipo lo saca del RC‑02, en el valle del oriente, y sigue el trazado de Eón desde los llanos del norte.
   - La bajada de la colina queda como propuesta: horquillas, que además serían una bajada larga de las que pidió el autor, o un sendero.
2. **El RC‑02 sale de n84 hacia el nororiente**, para no cortar dos veces la cola en gancho de la Ciclovía de las Lomas, que termina a 4 m del nodo.
3. **El RC‑05 rodea Brisamar por el oriente y el sur.** No atraviesa las manzanas en diagonal y cruza la Bajada al Muelle y el RC‑02 en cruces de verdad.
4. **El muelle y Punta Sal estaban a unos 300 m del agua** en el territorio. El prototipo pone sus hitos en la orilla: el muelle donde arranca y Punta Sal arriba de su playa. También están lejos del agua Puerto Ligero (303 m) y el Faro Mayor (187 m).
5. **El Mirador de la Bruma no ve Brisamar:** una loma a 220 m al oriente la tapa por 24 m. Para que la vea, hay dos caminos:
   - correr el mirador unos 170 m al oriente, al alto de la Carretera de la República (137 m), desde donde sí se ve por poco;
   - o ponerle una torre mirador.
6. **Lo nuevo:**
   - el Paseo de la Brisa;
   - la Bajada de la Bahía;
   - la Bajada de la Playa;
   - la Bajada a Punta Sal;
   - las dos playas.

## Hallazgos sobre lo de hoy (para el Claude A)

- **La Ciclovía de las Lomas (`c879`) corre en una zanja de hasta 8 m junto a `n_loma_alta`.**
  - Su rasante es una sola recta de 810 m entre dos nodos, y el relieve de hoy se igualó a ella.
  - Puede pasar en otras vías largas con pocos nodos.
  - El arreglo es partirlas en nodos cada 50 m con la rasante del terreno, en `mundo/orbe/diseno/`.
- **La vieja costa del norte queda como un valle de unos 140 m de ancho, a 1 o 2 m de altura,** entre el acantilado de hoy y la tierra nueva (de 20 a 40 m).
  - Se lee como una antigua orilla.
  - Podría ser un canal con puentes, «el Canal de la Vieja Orilla», dentro del tope de agua.

## Lo que falta

- **O2‑B2:**
  - las actividades de Brisamar (el mercado, la radio y la pesca en el muelle);
  - las escenas de llegada y de regreso;
  - la agenda de los mentores en el pueblo.
- **O2‑B3:**
  - la gente con ropa de playa familiar, que va con B‑R2, el repartidor y la gente creíbles;
  - el clima costero;
  - la flora de cada región, como el manglar de la Marisma de Coral;
  - lo mismo en la playa del Malecón de hoy.
- **O2‑B4:**
  - el modo avión: cuando se integre, `herramientas/construir-orbe.mjs` copia también `expansion-v2/ciudad` (2,6 MB) y `pruebas/orbe-offline.mjs` lo cubre;
  - el amanecer y el anochecer en Brisamar;
  - la medida en un Android 7 de verdad (E‑P9).
- **Para integrarlo:** que el Claude A lleve la generación del relieve y la costa (O2‑A2) al motor, con este generador como punto de partida o como referencia, y que el motor lea el índice como el juego (O2‑A1).
