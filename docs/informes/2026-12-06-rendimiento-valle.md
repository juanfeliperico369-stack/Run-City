# El rendimiento del valle: la pasada medida del 6‑dic

**Quién:** Claude A, con la ronda del 6‑dic en la noche (`docs/RONDA-6DIC-NOCHE.md` § 6 y § 8.3).
**Sobre:** Run City 0.29.0 «Al toque» (motor 5.7.0). Lo que se cambió entra en la 0.30.0.
**El pedido:** medir antes de tocar, cambiar lo que más rinde y medir otra vez, con los números de antes y de después.

## 1. Cómo se midió

- **La herramienta:** `node herramientas/medir-cuadro-valle.mjs <calidad> <vista> [salida.json] [--resolucion=fija|auto] [--puntos=centro,bello]`. No es una prueba: es un banco de medida.
- **La máquina:**
  - Chromium sin pantalla, con SwiftShader (el 3D se pinta con la CPU);
  - la CPU 4 veces más lenta (CDP), como un celular modesto;
  - 412 × 860 y densidad 1.
- **Los puntos:** el Centro (la estación Parque Berrío), El Poblado, Bello y la bajada de Las Palmas.
  - El repartidor llega por el guardado, como al abrir el juego: no hay teletransportes.
  - Se mide cuando el juego deja jugar y ya cargó sus sectores.
- **Qué se toma en cada punto:**
  - el tiempo hasta poder jugar;
  - 60 cuadros quieto y 60 andando con la W;
  - las llamadas de dibujo y los triángulos;
  - la memoria de JavaScript;
  - el cuadro: la mediana (p50), el p95 y el peor, en milisegundos.
- **Lo que hay que saber para leer los números:**
  - Sirven para comparar en la misma máquina. No son los de un celular: el celular tiene GPU de verdad, y aquí todo lo pinta la CPU.
  - Los cuadros salen en pasos de 16,7 ms (el reloj de `requestAnimationFrame`).
  - **Entre una sesión y otra la máquina cambia.** El mismo código midió entre 20 y 30 % más rápido después de reiniciar el contenedor. Por eso lo que vale es la comparación alternada (sección 5): antes y cada variante, una detrás de otra, en dos rondas de orden inverso.

## 2. Antes: Run City 0.29.0, calidad media, resolución fija

**Vista maqueta** (la cámara de siempre, alta):

| Punto | Cuadro p50 / p95 / peor (ms) | Triángulos (p95) | Llamadas (p95) | Memoria JS (MB) | Listo para jugar (s) |
|---|---|---|---|---|---|
| El Centro | 333 / 467 / 533 | 128 865 | 40 | 88 | 12,3 |
| El Poblado | 183 / 250 / 350 | 92 259 | 47 | 84 | 11,6 |
| Bello | 317 / 433 / 467 | 72 581 | 33 | 73 | 12,2 |
| Las Palmas | 133 / 167 / 200 | 38 252 | 23 | 56 | 8,5 |

**Vista cercana** (casi tercera persona, la del pedido del autor del 25‑nov):

| Punto | Cuadro p50 / p95 / peor (ms) | Triángulos (p95) | Llamadas (p95) | Memoria JS (MB) | Listo para jugar (s) |
|---|---|---|---|---|---|
| El Centro | 467 / 583 / 733 | 119 940 | 37 | 92 | 16,5 |
| El Poblado | 150 / 183 / 233 | 93 173 | 49 | 80 | 9,6 |
| Bello | 533 / 633 / 733 | 74 157 | 34 | 73 | 17,6 |
| Las Palmas | 150 / 183 / 217 | 42 220 | 31 | 44 | 8,0 |

Lo peor son el Centro y Bello: los dos tienen edificios altos muy cerca de la cámara.

## 3. A dónde se va el cuadro

- **El juego no es el que tarda.** En el perfil de Bello, el hilo de JavaScript gasta unos 10 ms por cuadro en `render()`, y entre un cuadro y el siguiente pasan 320 ms. Lo demás es pintar.
- **Las llamadas de dibujo son pocas:** entre 23 y 49 por cuadro. Juntarlas más no cambiaría el cuadro.
- **Lo que pesa es cuántos píxeles se pintan.** Se quitó una capa a la vez y se midió (p50, en ms):

| Qué se quitó | Bello, vista cercana | El Centro, maqueta |
|---|---|---|
| Nada (todo) | 550 | 333 |
| Los edificios | **300** (−45 %) | **250** (−25 %) |
| La mitad de los píxeles | **300** (−45 %) | **233** (−30 %) |
| La sombra (quieta, sin volver a pintarla) | 500 (−9 %) | 300 (−10 %) |
| El relieve | 517 (−6 %) | 267 (−20 %) |
| Los árboles, la gente, los carros, el decorado, el cielo o el agua | entre 0 y −4 % cada uno | entre 0 y −10 % cada uno |

- **Por qué pesan los edificios:** sus volúmenes se pintaban por las dos caras. Desde la calle, la pared de atrás de cada edificio se pinta y después la tapa la de adelante: se paga el píxel dos veces.
  - Con todo pintado por una cara, Bello bajó de 567 a 417 ms (−26 %).
  - Pero eso dejaba ver a través de lo que no es un volumen cerrado (el alero, el pretil, las barandas, los cables).

## 4. Lo que se cambió

### 4.1 La resolución dinámica, encendida con la calidad «Automática»

- Ya existía (`juego/src/resolucion-dinamica.js`), pero venía apagada.
- Ahora se enciende sola cuando la calidad es «Automática», que es la de siempre. En el celular, «Automática» es la media.
- Baja los píxeles del 3D cuando el celular no alcanza y los vuelve a subir cuando sobra. Nunca toca el HUD: los botones y las letras se ven igual de nítidos.
- Tiene memoria contra el vaivén: si sube y tiene que volver a bajar enseguida, espera más antes de intentar subir otra vez.
- Se apaga con `?resolucion=fija` o escogiendo una calidad fija (baja, media o alta).
- La pregunta para el autor es la M‑15 de `docs/PREGUNTAS-PENDIENTES.md`.

### 4.2 Los edificios por una cara

- **Qué se cambió (la variante V2):**
  - El volumen de los edificios (la malla `edificios` de cada sector) se pinta solo por la cara de afuera (`FrontSide`, el material `volumen` de `juego/src/mundo.js`).
  - La sombra sigue por las dos caras (`shadowSide: DoubleSide`): las sombras quedan iguales.
  - Lo que no es un volumen cerrado (el alero, el pretil, las barandas, las cubiertas de los modelos) lleva su cara de atrás, y solo eso.
    - Un triángulo está abierto si alguno de sus bordes no tiene, en la misma pieza, la pareja que lo recorre al revés.
    - En los hitos del valle son 716 de 20 638 triángulos (3,5 %).
  - En `comun/modelos/arquitectura.js`, el pretil y los techos inclinados traen su cara de atrás dibujada: antes la ponía el «DoubleSide».
- **Las variantes que se compararon** (el Centro y Bello, calidad media, resolución fija, dos rondas en orden inverso):
  - **Antes:** todo por las dos caras;
  - **V1:** todo por una cara, y los modelos con toda su cara de atrás (sus triángulos se duplican);
  - **V2:** por una cara, y solo lo abierto con su cara de atrás;
  - **V3:** la V2, con la sombra también por una cara (three.js pinta entonces la sombra con la cara de atrás).

**Vista cercano** (p50 / p95 del cuadro en ms; ronda 1 · ronda 2; y la media de las dos rondas contra «antes»):

| Variante | El Centro · ronda 1 | El Centro · ronda 2 | El Centro · media | Bello · ronda 1 | Bello · ronda 2 | Bello · media | Triángulos (Centro / Bello) |
|---|---|---|---|---|---|---|---|
| Antes (las dos caras) | 367 / 433 | 367 / 517 | **367 / 475** | 400 / 500 | 417 / 533 | **408 / 517** | 119 940 / 74 157 |
| V1 · todo por una cara, y los modelos con su cara de atrás | 433 / 550 | 450 / 617 | **442 / 583** (+20 % / +23 %) | 483 / 633 | 483 / 633 | **483 / 633** (+18 % / +23 %) | 138 442 / 83 394 |
| V2 · por una cara, y solo lo abierto con su cara de atrás | 333 / 450 | 317 / 433 | **325 / 442** (−11 % / −7 %) | 350 / 450 | 333 / 467 | **342 / 458** (−16 % / −11 %) | 134 598 / 83 082 |
| V3 · la V2, con la sombra por una cara | 317 / 433 | 317 / 417 | **317 / 425** (−14 % / −11 %) | 350 / 467 | 333 / 417 | **342 / 442** (−16 % / −15 %) | 134 598 / 83 082 |

**Vista maqueta** (p50 / p95 del cuadro en ms; ronda 1 · ronda 2; y la media de las dos rondas contra «antes»):

| Variante | El Centro · ronda 1 | El Centro · ronda 2 | El Centro · media | Bello · ronda 1 | Bello · ronda 2 | Bello · media | Triángulos (Centro / Bello) |
|---|---|---|---|---|---|---|---|
| Antes (las dos caras) | 267 / 333 | 267 / 333 | **267 / 333** | 233 / 300 | 233 / 317 | **233 / 308** | 128 865 / 74 157 |
| V1 · todo por una cara, y los modelos con su cara de atrás | 283 / 367 | 267 / 350 | **275 / 358** (+3 % / +8 %) | 266 / 350 | 250 / 317 | **258 / 333** (+11 % / +8 %) | 149 525 / 83 394 |
| V2 · por una cara, y solo lo abierto con su cara de atrás | 267 / 350 | 267 / 367 | **267 / 358** (+0 % / +8 %) | 250 / 317 | 233 / 300 | **242 / 308** (+4 % / +0 %) | 145 609 / 83 082 |
| V3 · la V2, con la sombra por una cara | 283 / 367 | 267 / 350 | **275 / 358** (+3 % / +7 %) | 250 / 333 | 250 / 317 | **250 / 325** (+7 % / +5 %) | 145 609 / 81 184 |

- **La lectura:**
  - **V2 gana en la vista cercana:** la mediana baja un 11 % en el Centro (367 → 325 ms) y un 16 % en Bello (408 → 342 ms); el p95, un 7 y un 11 %.
  - **En la maqueta queda igual:** 0 y +4 % en la mediana, menos que el paso de 16,7 ms del reloj. Desde arriba casi no se ve la espalda de los edificios, así que no había nada que ahorrar.
  - **V1 pierde:** duplicar los modelos cuesta más de lo que ahorra la cara de atrás (+18 a +20 % de cerca).
  - **V3 da lo mismo que V2 de cerca y un poco peor en la maqueta**, y cambia las sombras. **Se queda V2.**
  - V2 suma unos 15 000 triángulos en el Centro y 9 000 en Bello: las caras de atrás de lo abierto. No pesan, porque lo que frena es el llenado de píxeles.
- **Lo que cambia a la vista:** por fuera, nada. Por el corte de la cámara (lo que tapa al jugador se corta), dentro del edificio ya no se ven sus paredes por dentro: se ve hacia el otro lado, donde está el jugador. La pregunta para el autor es la M‑16 de `docs/PREGUNTAS-PENDIENTES.md`; se devuelve en una línea.

### 4.3 El descarte del corte, solo donde corta, y la textura de la luz de las ventanas, solo cuando hay luz

- **Lo que se halló (el experimento 4):** con el juego abierto, se quitaron en vivo, una a la vez y alternando, dos cosas que el sombreador de los edificios hace en cada píxel aunque no se vean:
  - **El descarte del corte.** El corte (lo que tapa al jugador se corta) pone un `discard` en el sombreador de los edificios, los hitos y el decorado. Con un `discard`, la GPU ya no puede saltarse antes de pintarlos los píxeles que quedan tapados (la prueba de profundidad temprana), y los pinta todos. Pero el corte solo corta cerca del tramo de la cámara al jugador.
  - **La luz de las ventanas de día.** Donde de día su intensidad vale 0, el sombreador igual lee su textura en cada píxel.

| Qué se quitó (p50 en ms, dos rondas) | Bello, vista cercana | El Centro, maqueta |
|---|---|---|
| Nada | 333 · 333 · 367 | 300 · 283 · 300 |
| El descarte | 267 · 267 (**−22 %**) | 250 · 283 (−9 %) |
| La luz de las ventanas | 300 · 300 (**−13 %**) | 250 · 250 (**−15 %**) |
| Los dos | 233 · 233 (**−32 %**) | 233 · 233 (**−21 %**) |

- **Qué se cambió (la variante V5):**
  - **Los materiales «lejos»** (`juego/src/mundo.js`): los mismos de los edificios, los hitos y el decorado, sin el `discard`.
    - Un sector usa los de siempre solo si lo toca la caja del tramo de la cámara al jugador. Es la caja que ya decidía dónde van los fantasmas, pero aquí el sector se mide con lo que sobresale de él: un estadio o un campus grande en su borde también puede tapar al jugador. Los fantasmas siguen como antes, con el cuadrado del sector.
    - Los demás sectores usan los «lejos». Se cambian solo cuando un sector entra o sale de esa caja.
    - Lo que se ve es igual: fuera de esa caja, el corte nunca cortaba.
  - **La luz de las ventanas:** su textura se quita cuando la intensidad llega a cero y vuelve a ponerse al atardecer. three.js guarda los dos programas, así que solo compila la primera vez.
    - De día la intensidad vale 0 en 5 de las 15 zonas del valle (la 01, la 02, la 08, la 10 y la 12; Bello está entre ellas). En las otras 10 queda un brillo leve, de 0,02 a 0,72, y la textura se sigue leyendo.
  - **De paso, un arreglo.** `conCorte` reemplazaba lo que el material ya traía en `onBeforeCompile`. Así, lo que se arma con `materialPlano` (los hitos, los puentes y el decorado) perdía su luz propia: las ventanas y los focos de los modelos no brillaban de noche, ni en Orbe ni en el valle. Ahora se conserva.
- **La prueba de humo** (`humo-lejos`, una revisión aparte, no una prueba del juego):
  - **de día, en Bello y con la vista cercana:** 3 de las 26 mallas de los sectores quedaron con el descarte y ninguna leía la textura de las ventanas;
  - **de noche, en el Centro y con la maqueta:** 3 de 29 con el descarte, y 24 leían la textura;
  - las demás mallas usaban los «lejos», y los sombreadores no dieron errores.

**Vista cercana** (p50 / p95 del cuadro en ms; ronda 1 · ronda 2; y la media de las dos rondas contra V2):

| Variante | El Centro · ronda 1 | El Centro · ronda 2 | El Centro · media | Bello · ronda 1 | Bello · ronda 2 | Bello · media | Triángulos (Centro / Bello) | Llamadas (Centro / Bello) |
|---|---|---|---|---|---|---|---|---|
| V2 · los edificios por una cara | 317 / 417 | 300 / 417 | **308 / 417** | 317 / 433 | 333 / 367 | **325 / 400** | 134 598 / 83 082 | 37 / 34 |
| V5 · la V2, con el descarte solo donde corta y sin la textura de las ventanas cuando no hay luz | 283 / 367 | 283 / 383 | **283 / 375** (−8 % / −10 %) | 300 / 400 | 300 / 400 | **300 / 400** (−8 % / 0 %) | 134 598 / 83 082 | 37 / 34 |

**Vista maqueta** (p50 / p95 del cuadro en ms; ronda 1 · ronda 2; y la media de las dos rondas contra V2):

| Variante | El Centro · ronda 1 | El Centro · ronda 2 | El Centro · media | Bello · ronda 1 | Bello · ronda 2 | Bello · media | Triángulos (Centro / Bello) | Llamadas (Centro / Bello) |
|---|---|---|---|---|---|---|---|---|
| V2 · los edificios por una cara | 250 / 300 | 267 / 350 | **258 / 325** | 217 / 267 | 217 / 267 | **217 / 267** | 145 609 / 81 184 | 40 / 33 |
| V5 · la V2, con el descarte solo donde corta y sin la textura de las ventanas cuando no hay luz | 217 / 283 | 233 / 317 | **225 / 300** (−13 % / −8 %) | 217 / 267 | 233 / 317 | **225 / 292** (+4 % / +9 %) | 145 609 / 81 184 | 40 / 33 |

- **La lectura** (V2 contra V5, de día, en el mismo rato y alternando: V2, V5 y luego V5, V2):
  - **De cerca, −8 % en el Centro y en Bello:** 308 → 283 ms y 325 → 300 ms. El p95 baja un 10 % en el Centro y queda igual en Bello.
  - **En la maqueta, −13 % en el Centro:** 258 → 225 ms.
  - **En Bello, en la maqueta, +4 %:** 217 → 225 ms. Tres de las cuatro medidas dieron lo mismo (217 ms), y la cuarta, de la V5, salió un paso del reloj más lenta (233 ms). Es ruido: medio paso de 16,7 ms.
  - **Rinde menos que en el experimento**, que de cerca en Bello dio −32 %. Lo más probable: en la vista cercana casi todos los píxeles son del sector del jugador, y ese conserva el descarte, porque ahí sí corta. En el experimento se quitó en todos.
  - Los triángulos y las llamadas no cambian: solo cambia lo que hace el sombreador. **Se queda la V5.**

## 5. Después

Las dos comparaciones alternadas se hicieron en sesiones distintas, y entre una sesión y otra la máquina cambia (sección 1). Por eso «después» no es una medida nueva: se encadenan los cambios relativos. Se toma el cambio de antes a V2 (sección 4.2) y el de V2 a V5 (sección 4.3), y se aplican a los números de antes.

| Vista · punto | Antes (0.29.0) p50 / p95 | Antes → V2 | V2 → V5 | Después (0.30.0) p50 / p95 | En total |
|---|---|---|---|---|---|
| Cercana · El Centro | 367 / 475 | −11 % / −7 % | −8 % / −10 % | **299 / 398** | **−19 % / −16 %** |
| Cercana · Bello | 408 / 517 | −16 % / −11 % | −8 % / 0 % | **316 / 458** | **−23 % / −11 %** |
| Maqueta · El Centro | 267 / 333 | 0 % / +8 % | −13 % / −8 % | **233 / 330** | **−13 % / −1 %** |
| Maqueta · Bello | 233 / 308 | +4 % / 0 % | +4 % / +9 % | **251 / 337** | **+8 % / +9 %** |

- **De cerca, la vista de jugar, el cuadro baja un 19 % en el Centro y un 23 % en Bello.** El p95 baja un 16 y un 11 %.
- **En la maqueta, −13 % en el Centro.** En Bello sale +8 %, pero son dos cambios de medio paso del reloj cada uno (+4 % y +4 %), los dos dentro del ruido. Desde arriba casi no se ve la espalda de los edificios, y Bello de día tenía poco que ahorrar.
- **Con la calidad «Automática»** (la de siempre, sección 4.1), la resolución dinámica baja los píxeles cuando el cuadro se pasa de su meta. Esto se suma a lo de arriba: con la mitad de los píxeles, Bello bajaba de 550 a 300 ms (sección 3).
- En un celular con GPU de verdad los números son otros, y más bajos. Lo que se mantiene es la proporción, porque allá también lo que frena es pintar píxeles.

## 6. Lo que no se hizo, y por qué

- **`InstancedMesh` para los árboles, los postes y la utilería:** las llamadas ya son pocas (entre 23 y 49), y quitar los árboles o el decorado mueve el cuadro menos del 5 %.
- **El LOD de los edificios lejanos:** ya está desde la segunda pasada del 5‑dic (las paredes ciegas y la silueta lejana). Lo que frena es lo cercano.
- **`dispose`:** la geometría de los sectores que salen ya se libera (`juego/src/mundo.js`). La memoria de JavaScript se queda entre 44 y 92 MB.
- **El presupuesto de sombras por distancia:** la sombra quieta solo gana un 9 o 10 %, y volverla a pintar cada pocos cuadros haría que la sombra del repartidor y de los carros se quedara atrás. Queda para después, como «sombra a saltos» medida con la herramienta.

## 7. Cómo repetirlo

```bash
# una medida (los cuatro puntos, unos 6 minutos)
node herramientas/medir-cuadro-valle.mjs media cercano /tmp/antes.json --resolucion=fija
# solo dos puntos, para comparar más rápido
node herramientas/medir-cuadro-valle.mjs media cercano /tmp/a.json --resolucion=fija --puntos=centro,bello
# la resolución dinámica: la calidad «Automática»
node herramientas/medir-cuadro-valle.mjs auto cercano /tmp/auto.json
# a dónde se va el cuadro: quitar una capa a la vez
node herramientas/costo-capas-valle.mjs
```

Para comparar dos versiones del código, mide en el mismo rato y alternando: A, B y luego B, A. Una medida de otra sesión no sirve para comparar.
