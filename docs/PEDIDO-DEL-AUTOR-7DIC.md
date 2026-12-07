# Pedido del autor del 7‑dic en la noche · manda desde el 8‑dic

> **Manda sobre todos los relevos**, incluidos `docs/RELEVO-8DIC-PENDIENTES.md` y `docs/RELEVO-8DIC.md`. Donde choquen, manda este. Lo escribe el Claude B con las palabras del autor.

## 0. En qué fase estamos

- **En el papel estamos en la F7, Pulir y publicar:** las APK salen y la CI está en verde.
- **En la realidad no se puede pulir ni publicar todavía:**
  - **La F5 está mal hecha.** `ediciones/encicla/index.html` y `ediciones/metro/index.html` solo redirigen a `juego/?edicion=…&mundo=valle`. Es Run City con otro tema: otros menús, modos re‑adaptados y ni siquiera el logo del original.
  - **La F3 y la F4, el valle, tienen deuda de calidad:** la topografía, la física, los dibujos, el rendimiento y la gente.
- **Por eso se vuelve a la F5 (rehacerla) y, a la vez, se cierra la deuda de la F3 y la F4.** La F6 (Turno Cero) y la F7 esperan.

## 1. Lo que dijo el autor

> «¿Por qué seguimos tan atrasados? … Pedí no malgastar uso y es lo que han hecho. Pedí que las versiones del Metro y EnCicla tuvieran todos los mismos diseños y modos de juego de sus versiones principales, y no lo hicieron: lo re‑adaptaron, y lo hicieron muy mal. Lo único que debieron haber hecho para esas versiones era intercambiar el mundo 2D vectorial por el mundo 3D y quitarle todo lo relacionado con Run City. No hay nada de ello, ni siquiera el logo.»

> «Aún siguen sin unir las correcciones de ChatGPT Codex y Gemini Antigravity, puesto que aún siguen habiendo muy malas adaptaciones de topografía. En muchas partes no hay físicas sostenibles. Los dibujos están mal hechos y algunos se quedan entrecortados. El personaje, con cualquier vehículo, se va constantemente al precipicio por no haber físicas reales. En general los diseños siguen siendo los mismos, sin detalles, no mejorados. El mundo sigue estando lento, con mala optimización. Los NPC parecen cosas caminando por ahí, sin rumbo, chocando; no platican ni hacen cosas "normales": carecen de vida. Necesito que se haga lo antes posible y de la mejor manera posible.»

> «Quiero que como tal se dedique a desarrollar y mejorar lo que ustedes ya hicieron, no aprobarlo: eso va absolutamente al final.» · «Debe también agregar ya lo que los demás han hecho. Necesito máxima eficacia.»

## 2. Cómo se trabaja desde el 8‑dic

1. **Desarrollar y mejorar.** Nada de dedicarse a revisar ni a aprobar: la revisión formal y la unión a `main` van **absolutamente al final** (§ 4).
2. **Lo de los demás se agrega YA, como base de trabajo.** El primer paso del día es unir a la rama de desarrollo las ramas de ChatGPT Codex (Eón y su Auxiliar) y de Gemini Antigravity (§ 3.0), y seguir encima. No se espera a aprobarlas.
3. **No malgastar uso:**
   - ni documentos nuevos ni informes largos; se actualiza este archivo y la bitácora en pocas líneas;
   - pruebas rápidas en Node mientras se trabaja, y una sola pasada en el navegador al final del bloque;
   - cada bloque termina con algo que el autor ve en el celular.
4. **Lo antes posible y de la mejor manera posible.** Siguen en pie:
   - las reglas de `CLAUDE.md`: nada directo a `main`, nada de forzar el push, el motor se cambia en `motorcity/motor-v6` y pruebas honestas;
   - el pedido del 25‑nov: una sola cámara y nada pintado en el suelo.

## 3. Los problemas y cómo resolverlos, en este orden

### 3.0 Primero: agregar lo de los demás (en la mañana, antes de todo)

Se unen con `git merge`, sin squash y sin reescribir la historia. Cuando chocan, se quedan las dos partes y se quita lo duplicado. Después se corren las pruebas rápidas.

| Orden | Rama | De | Para qué |
|---|---|---|---|
| 1 | `ia/auxiliar/diagnostico-cinta-vial` (#130) | Auxiliar de Eón | Las curvas sobre la cinta vial y su altura: **la topografía** |
| 2 | `ia/auxiliar/rasante-nodo-berrio` (#151) | Auxiliar de Eón | La rasante y la huella del nodo de Berrío: **la topografía** |
| 3 | `ia/gemini/relevo-8dic-revision-visual-030` (#152) | Gemini Antigravity | La revisión visual de la 0.30.0 y sus arreglos: **los dibujos cortados** |
| 4 | `ia/gemini/relevo-8dic-paraderos-bus-y-guiones-oficios` (#154) | Gemini Antigravity | Los paraderos 3D de bus, que también sirven para la gente (§ 3.6) |
| 5 | `ia/gemini/relevo-8dic-rutas-buses-metro` (#157) | Gemini Antigravity | Cinco rutas reales de buses y el simulador `ConducirBus` |
| 6 | `ia/eon/metrocable-arma-linea` (#153) | Eón | Metrocable «Arma la línea». Choca con el «Arma el cable» del Claude B: queda uno solo |
| 7 | `ia/gemini/relevo-8dic-simuladores-oficios-encicla` (#155) | Gemini Antigravity | Cuatro simuladores de oficios. Choca con el `8fe2535c` del Claude B: queda uno solo |
| 8 | `ia/eon/apoyo-prueba-navegador` (#156) | Eón | La prueba del arranque y la pausa de Apoyo |

- La base es la rama del Claude B, `ccr-795baf8c-qbuawp` (#159). Ya trae `main` con la 0.31.0 y los semáforos del valle.
- **Antes de cerrar el bloque**, la topografía y los dibujos de los demás se comprueban en el juego, no solo en las pruebas.

### 3.1 EnCicla 3D y El Metro 3D: el juego original con el mundo 3D (rehacer la F5)

**El problema.** Hoy las ediciones son Run City disfrazado. Lo re‑adaptado (la Sala de Control, el Puesto de Control, los rompecabezas y los oficios hechos dentro de Run City) **no es lo que pidió el autor**.

**Lo que pide.** Los mismos diseños y modos de juego de los originales. Se cambia **solo** el mundo 2D vectorial por el mundo 3D, y se quita todo lo de Run City.

**Cómo hacerlo:**
1. **Leer la costura de cada original.** Es decir: cómo dibuja su mundo, qué le piden sus modos al mapa (dibujar, convertir coordenadas, poner marcadores, vehículos y estaciones) y en qué coordenadas vive su lógica.
   - **EnCicla** (`BicicletasUno/src/js/`):
     - el mapa: `20-map.js`, `21-map-art.js`, `84-mapa-vivo.js`, `86-maqueta.js` y `99y-cenital.js`;
     - sus intentos de 3D: `75-lugares3d.js`, `99d-mundo3d.js`, `99f-mundo3d-transporte.js` y `99o-mundo3d-camaras.js`;
     - se compila con `node tools/build.js` y se prueba con `node tests/run.js`.
   - **El Metro** (`MetroZero/src/js/`):
     - el mapa: `10-map.js`, `18-mundo.js`, `24-iso.js` y `60-mapa.js`;
     - el 3D: `22-gl.js` y `22a-gpt6-eon-3d-batch.js`;
     - se compila con `node tools/build.mjs` y se prueba con `node tools/test.mjs 100`;
     - su guardado es `elmetro.v1`.
2. **`herramientas/traer-originales.mjs` en Run‑City**, como `traer-motor.mjs`:
   - copia el código de cada original, desde un commit fijo, a `ediciones/encicla/` y `ediciones/metro/`;
   - con `--comprobar`, para la CI.
   - **Los originales no se tocan:** su versión 2D sigue igual.
3. **Un puente 3D por juego.** Expone la misma interfaz que el mapa del original, pero dibujada con el mundo 3D del valle:
   - usa `MundoOrbe` de `juego/src/mundo.js`, el motor y `mundo/valle/ciudad/`;
   - lleva la cámara única del pedido del 25‑nov;
   - convierte las coordenadas del original a las del valle con puntos conocidos (San Antonio, Parque Berrío), comprobados con una prueba.
4. **Todo lo demás sale del original, tal cual:**
   - la portada y **el logo**, los menús, los modos, los minijuegos 2D, los textos, los sonidos y su guardado propio;
   - **nada de Run City:** ni EMSAY, ni Orbe, ni el prólogo, ni su HUD, ni su logo, ni «Las Bicis» o «El Transporte Público».
   - **Sobre el logo:** el autor lo pidió el 7‑dic. Si es el oficial de EnCicla o del Metro, la regla 5 de `CLAUDE.md` pide la licencia de sus dueños: se anota en `docs/PREGUNTAS-PENDIENTES.md` y se usa el del original.
5. **Las pruebas de cada original**, su bot y sus partidas, se corren sobre la edición 3D: **cada modo del original arranca y termina**.
6. **Lo re‑adaptado dentro de Run City no va en las ediciones.** Se queda en Run City solo si el autor lo quiere: se pregunta en `PREGUNTAS-PENDIENTES` y no se borra.
7. **`apks-derivados.yml`** arma `EnCicla.apk` y `ElMetro.apk` desde estas ediciones nuevas. Las ediciones 3D pesan lo que pesa el valle, así que no caben en un solo HTML: van como carpeta, igual que Run City.

### 3.2 La física: nadie se va al precipicio

**El problema.** Con cualquier vehículo, el personaje se cae por los precipicios, y en muchas partes la física no es sostenible.

**Cómo resolverlo:**
- **La física vive en el motor**, `motorcity/motor-v6/src/fisica/`: se cambia allá y se trae con `node herramientas/traer-motor.mjs`. El jugador la usa en `juego/src/jugador.js` (`pasoArcade`, `M.resolver`, `choquePared`, `superficie` y `caida`).
- **Una pendiente máxima por vehículo.** Pasada esa pendiente, el terreno es pared: el vehículo choca y desliza. Nunca es una rampa al vacío.
- **Barandas y muros** donde la vía bordea una caída de más de 1,5 m, que se dibujan y que chocan (`mundo.js`).
- **Si aun así se cae**, cae con gravedad de verdad y vuelve al último punto seguro de la vía, sin un castigo largo.
- **La prueba:** un piloto recorre, con cada vehículo, las vías más empinadas (Las Palmas, Santa Elena, la Comuna 13 y las de los cables) y no se cae nunca. Sin teletransportes.

### 3.3 La topografía

**El problema.** Hay muy malas adaptaciones de la topografía: las vías y el suelo no casan.

**Cómo resolverlo:**
- **Sobre lo del Auxiliar de Eón** (#130 y #151, § 3.0), terminar la rasante para todo el valle.
- **Todo se corrige en el craqueo, nunca a mano en los sectores:**
  - el craqueo es `mundo/tuberia/valle/craquear.py` y se valida con `mundo/tuberia/valle/validar.py`;
  - lleva una rasante suave en las vías, corte y relleno del terreno bajo la calzada, y muros de contención donde el corte es alto.
- **Se mide antes y después:**
  - la pendiente de cada tramo, los saltos de altura en los nodos, lo enterrado y lo que flota;
  - con `diagnostico-curvas`, `pruebas/hitos-fidelidad-valle.mjs` y `pruebas/techos.mjs`.
- **Después de craquear**, se corre `node herramientas/semaforos-valle.mjs`.

### 3.4 Los dibujos: bien hechos, sin cortes y con detalle

**Una pasada visual por zona**, con Playwright, a 412×860 y a 860×412. Se toma como lista de partida la de Gemini (#152). Cada dibujo malo queda con su captura y su arreglo.

**Lo entrecortado:**
- el plano cercano de la cámara;
- la distancia de dibujo y lo que aparece de golpe;
- lo que el terreno corta;
- las caras que faltan (M‑16).

**El detalle:**
- las fachadas, con ventanas, balcones, rejas y avisos sin marcas;
- los techos, con tanques y antenas;
- los andenes, con bordillo;
- los árboles y el mobiliario;
- los materiales de cada zona (`docs/arte/paletas-run-city.json`).

Los modelos son de `comun/modelos/`, y el arte va siempre con su respaldo procedural.

### 3.5 El rendimiento

**Medir primero, con la CPU 4×, en el Centro y en Bello.** El 6‑dic, en Bello, un cuadro tardaba 550 ms, y con la mitad de los píxeles bajaba a 300 ms: lo que frena al valle es el llenado de píxeles.

**Qué hacer:**
- encender la resolución dinámica en «Automática» (`juego/src/resolucion-dinamica.js`, de Eón; M‑15);
- instancias para lo que se repite (postes, semáforos, árboles, bancas);
- la geometría unida por sector y menos llamadas de dibujo;
- sombras solo de cerca;
- menos detalle en los edificios lejanos;
- decodificar los sectores en un trabajador.

**La meta:** 30 cuadros por segundo o más en un Android de gama media (WebView 119), medido y anotado.

### 3.6 La gente con vida

**Lo de hoy:**
- los carros están en `juego/src/trafico-principal.js`;
- los animales, en `juego/src/vida.js`;
- los peatones están repartidos entre `principal.js`, `mundo.js` y `trafico-principal.js` (buscar «peat»).

**Lo que les falta:**
- **Rutinas según la hora:** de la casa al trabajo o al estudio, a los mandados y de vuelta, con destinos reales: paraderos, estaciones, tiendas, parques, iglesias y universidades.
- **Caminar por el andén** y cruzar por la cebra con el semáforo. Ya hay 1 248 semáforos en el valle.
- **Esquivarse:** nadie atraviesa a nadie ni choca.
- **Hacer cosas normales:**
  - esperar el bus en el paradero (los de #154);
  - subir al metro;
  - sentarse en una banca;
  - comprar en un puesto o vender tinto;
  - pasear el perro;
  - barrer;
  - mirar el celular;
  - **conversar en grupos de dos o tres, mirándose y con gestos.**
- **Objetos que «ofrecen» acciones**, como en The Sims: la banca ofrece sentarse y el paradero ofrece esperar. Así la gente tiene propósito sin una IA cara.
- **La inteligencia completa solo cerca del jugador.** Lejos, la gente solo se mueve.

### 3.7 Los semáforos: el circuito de dos fases

**Lo que ya está**, en el `380ce641`:
- el valle tiene 1 248 cruces con semáforo;
- cada juego tiene su ciclo.

**Lo que falta:**
- **Las dos fases por cruce:** un eje en verde mientras el que lo cruza está en rojo, con un momento de todo en rojo entre los dos. Va en los carros y en las luces.
- **La carrera:** `carrera.js` debe usar el ciclo del juego.
- **Cada juego con lo suyo:**
  - en EnCicla, la fase de las bicis;
  - en El Metro, la prioridad del Metroplús y del tranvía;
  - en Turno Cero, la ola verde.
- **La lista y los tiempos de verdad**, de OSM o de la Secretaría de Movilidad.

El detalle está en el § 2.1 de `docs/RELEVO-8DIC-PENDIENTES.md`.

## 4. Absolutamente al final: revisar, aprobar, unir y entregar

Solo cuando el autor pueda ver en el celular lo del § 3.1 al § 3.6:
- **Revisar y unir a `main`** los PR #130 y #151 a #157, y el #159.
  - Del #159 valen los semáforos y los documentos.
  - Sus modos re‑adaptados no van en las ediciones (§ 3.1, punto 6).
- **Lanzar `apks-derivados.yml`** y entregarle al autor los links y las APK, comprobados.

## 5. El prompt para el Claude central del 8‑dic

```
Eres el Claude central de Run City (8‑dic). En Run-City trae la rama ccr-795baf8c-qbuawp y lee primero
docs/PEDIDO-DEL-AUTOR-7DIC.md: manda sobre todo. Haz, en su orden y con máxima eficacia:
3.0) Une YA a la rama de desarrollo las ramas de los demás (#130, #151 a #157), sin squash, quedándote con las
     dos partes y sin duplicados.
3.1) Rehaz EnCicla 3D y El Metro 3D como los juegos originales (BicicletasUno, MetroZero) con el mundo 3D del valle
     en lugar del mundo 2D vectorial, sin nada de Run City y con su logo.
3.2 a 3.6) Física sin caídas al precipicio, topografía, dibujos, rendimiento y gente con vida.
No revises ni apruebes PR hasta el final (§ 4). No gastes uso en documentos: código que se vea en el celular.
```

— Claude B, 7‑dic en la noche
