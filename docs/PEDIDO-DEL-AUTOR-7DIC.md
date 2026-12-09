# Pedido del autor del 7‑dic en la noche · manda desde el 8‑dic

> **Manda sobre todos los relevos**, incluidos `docs/RELEVO-8DIC-PENDIENTES.md` y `docs/RELEVO-8DIC.md`. Donde choquen, manda este. Lo escribe el Claude B con las palabras del autor.
>
> **Desde el 8‑dic, el Claude central se encarga de entregar los videojuegos definitivos:** Run City (Orbe y el valle), EnCicla 3D y El Metro 3D, y después Turno Cero. Lo que es «definitivo» está en el § 4.

## 0. En qué fase estamos

- **En el papel estamos en la F7, Pulir y publicar:** las APK salen y la CI está en verde.
- **En la realidad no se puede pulir ni publicar:**
  - **La F5 está mal hecha.** `ediciones/encicla/index.html` y `ediciones/metro/index.html` solo redirigen a `juego/?edicion=…&mundo=valle`: es Run City con otro tema, sin los modos ni los diseños de los originales y sin su logo.
  - **La F2, la F3 y la F4 tienen deuda.** En Orbe y en el valle fallan la forma del mapa, lo que se puede explorar, la topografía, la física, los dibujos, el rendimiento, el tráfico y la vida.
- **Por eso, primero se termina Run City:** se cierra la deuda de la F2 a la F4.
- **Al final, con el mundo del valle ya terminado, se corrige la F5.** No se rehace ni se reconstruye desde cero: se toman los juegos ya establecidos y solo se intercambia su mundo 2D por el 3D.
- La F6 (Turno Cero) y la F7 esperan.

## 1. Lo que dijo el autor

> «¿Por qué seguimos tan atrasados? … Pedí no malgastar uso y es lo que han hecho. Pedí que las versiones del Metro y EnCicla tuvieran todos los mismos diseños y modos de juego de sus versiones principales, y no lo hicieron: lo re‑adaptaron, y lo hicieron muy mal. Lo único que debieron haber hecho para esas versiones era intercambiar el mundo 2D vectorial por el mundo 3D y quitarle todo lo relacionado con Run City. No hay nada de ello, ni siquiera el logo.»

> «Aún siguen sin unir las correcciones de ChatGPT Codex y Gemini Antigravity, puesto que aún siguen habiendo muy malas adaptaciones de topografía. En muchas partes no hay físicas sostenibles. Los dibujos están mal hechos y algunos se quedan entrecortados. El personaje, con cualquier vehículo, se va constantemente al precipicio por no haber físicas reales. En general los diseños siguen siendo los mismos, sin detalles, no mejorados. El mundo sigue estando lento, con mala optimización. Los NPC parecen cosas caminando por ahí, sin rumbo, chocando; no platican ni hacen cosas "normales": carecen de vida. Necesito que se haga lo antes posible y de la mejor manera posible.»

> «Quiero que como tal se dedique a desarrollar y mejorar lo que ustedes ya hicieron, no aprobarlo: eso va absolutamente al final.» · «Debe también agregar ya lo que los demás han hecho. Necesito máxima eficacia.»

> «Se tiene validez de que todo funciona cuando se sabe que la sintaxis del código y la buena conexión de los archivos están correctas. Necesito bastante que escaneen todo el mapa para buscar esos errores de las físicas y falsas topografías.»

> «Y falta mucho tráfico; en general falta mucha vida. Todas esas cosas que aparecen en Run Scooter, de las personas haciendo deporte, o los diferentes puestos o kioscos, no están: todo está vacío, sin vida. ¿Qué pasó en verdad? Eso debió haber estado resuelto hace mucho rato. Y es más: el mapa de Orbe, cuando lo cambiaron, me lo dejaron muy horrible, con círculos pegados uno tras otro; eso no tiene forma de mapa ni de isla. Y los puntos remotos eran imposibles de explorar si no hacían parte directamente de la ciudad. Todo eso en Orbe, y el mapa del valle copia todo eso y más.»

> «Actualiza esas peticiones: Claude central ya se debe encargar de entregar los videojuegos definitivos.»

> «Al fin. Pero ojo: eso se debe hacer al final, cuando al fin se haya completado en verdad Run City. Recuerda que ese mundo del valle es el que se va a exportar; entonces mejor esperar a que esté terminado, en vez de exportarlo como está y volver a tener que hacer los detalles. ¿Entendido?»

> «Rehacer no. Simplemente deben tomar las versiones ya establecidas, tomar todo eso para otra versión y solamente cambiar el mundo 2D por el 3D, ya. No hace falta reconstruir desde cero: solo sería adaptar o concertar bien los modos de juego ya escritos con el mundo 3D. Solamente editar, exportar, intercambiar y pulir.»

## 2. Cómo se trabaja desde el 8‑dic

1. **Se entregan los juegos definitivos, no prototipos, y en este orden:**
   - primero, Run City terminado de verdad, con su mundo del valle;
   - al final, EnCicla 3D y El Metro 3D, exportando ese mundo ya terminado (§ 3.8).
   El § 4 dice cuándo está terminado cada uno.
2. **Desarrollar y mejorar.** La revisión formal y la unión a `main` van **absolutamente al final**.
3. **Lo de los demás se agrega YA, como base de trabajo** (§ 3.0). No se espera a aprobarlo.
4. **No malgastar uso:**
   - ni documentos nuevos ni informes largos: se actualiza este archivo y la bitácora en pocas líneas;
   - lo que vale para saber que algo funciona, mientras se trabaja: la sintaxis (`node --check` de cada archivo tocado), que cada `import` y cada `export` casen, y las pruebas rápidas en Node;
   - una sola pasada en el navegador al final del bloque;
   - cada bloque termina con algo que el autor ve en el celular.
5. **Lo antes posible y de la mejor manera posible.** Siguen en pie:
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
| 4 | `ia/gemini/relevo-8dic-paraderos-bus-y-guiones-oficios` (#154) | Gemini Antigravity | Los paraderos 3D de bus, que también sirven para la vida (§ 3.3) |
| 5 | `ia/gemini/relevo-8dic-rutas-buses-metro` (#157) | Gemini Antigravity | Cinco rutas reales de buses y el simulador `ConducirBus`: **el tráfico** |
| 6 | `ia/eon/metrocable-arma-linea` (#153) | Eón | Metrocable «Arma la línea». Choca con el «Arma el cable» del Claude B: queda uno solo |
| 7 | `ia/gemini/relevo-8dic-simuladores-oficios-encicla` (#155) | Gemini Antigravity | Cuatro simuladores de oficios. Choca con el `8fe2535c` del Claude B: queda uno solo |
| 8 | `ia/eon/apoyo-prueba-navegador` (#156) | Eón | La prueba del arranque y la pausa de Apoyo |

La base es la rama del Claude B, `ccr-795baf8c-qbuawp` (#159). Ya trae `main` con la 0.31.0, los semáforos del valle y el escáner del § 3.1.

### 3.1 La topografía falsa y la física: el escaneo del valle entero

`node herramientas/escanear-valle.mjs` mide los 5 780 sectores, las 62 554 vías (3 729 km) y 1,9 millones de puntos de vía en 5 s, con las mismas cuentas del juego. Escribe `mundo/valle/fidelidad/escaneo-fisica-topografia.json`, con los peores casos de cada tipo, sus coordenadas y los 60 sectores con más errores.

**El resultado del 7‑dic:**

| Error | Cuántos | El peor | Qué hacer |
|---|---|---|---|
| Costura entre sectores | 0 | — | Nada: los bordes casan |
| Escalón en el nodo | 0 | — | Nada: las pendientes de las vías casan con sus nodos |
| Pico u hoyo falso (más de 6 m) | 2 750 | 17,9 m en V53_101 (Los Conquistadores) | Filtrar el relieve en el craqueo (mediana o quitar picos). Ver la nota de abajo |
| Acantilado (más del 150 % en 10 m) | 9 575 | 56 m en V51_127 | El mismo filtro. Los de verdad (canteras, cerros) llevan roca que choca |
| **Vía flotando** (más de 1 m sobre el relieve) | 6 242 vías | 29,5 m en la Calle 70 (V71_110) | Corte y relleno bajo la calzada. Los puentes de verdad se marcan con `nivel` |
| **Vía enterrada** (más de 0,7 m bajo el relieve) | 8 485 vías | 34,5 m en V79_168 | Lo mismo, y las vías con alturas intermedias en vez de una recta entre nodos lejanos |
| **Borde con caída** (más de 1,5 m a 1 o 2 m de la calzada) | 5 774 vías, **83 km de borde** | 17,6 m en Girardota‑Cabildo‑Hatillo (V133_175) | Barandas y muros que se dibujan y chocan, y un talud en el terreno |
| Pendiente imposible (más del 40 %) | 35 vías | La Calle 59A (V70_104): 60,7 m de desnivel | Revisar las alturas de sus nodos |

**Por qué se cae el jugador:**
- Las vías se dibujan rectas entre sus nodos (`alturasTramo`: la altura del nodo inicial más la pendiente por la distancia), mientras que el relieve va por celdas de 10 m.
- Entre dos nodos lejanos, la recta flota en las hondonadas y se entierra en las lomas.
- La física (`superficie()`) toma lo más alto. Así el jugador sale volando, se hunde o se va por un borde de varios metros.
- Además, ninguna vía tiene baranda donde el terreno cae.

**Nota sobre el relieve:** viene de teselas Terrarium del SRTM. El SRTM es un modelo de superficie: mide techos y copas de árboles, no solo el suelo. Por eso salen picos y hoyos en la ciudad. Un modelo del terreno desnudo, o un filtro en el craqueo, lo arregla.

**Cómo se arregla:**
- **En el craqueo, nunca a mano en los sectores.** El craqueo es `mundo/tuberia/valle/craquear.py` y se valida con `mundo/tuberia/valle/validar.py`.
  - Se parte de lo del Auxiliar de Eón (#130 y #151).
  - Lleva rasante suave, corte y relleno, muros de contención y barandas.
  - Después: `node herramientas/semaforos-valle.mjs`.
- **En la física**, que vive en `motorcity/motor-v6/src/fisica/` y se trae con `traer-motor.mjs`:
  - una pendiente máxima por vehículo: más allá es pared que desliza (`choquePared`), nunca una rampa al vacío;
  - si aun así cae, vuelve al último punto seguro de la vía.
- **La prueba:** un piloto recorre, con cada vehículo, las vías más empinadas (Las Palmas, Santa Elena, la Comuna 13 y las de los cables) y no se cae nunca. Sin teletransportes.
- **La meta:** el escaneo en cero, o cada caso justificado. Se corre después de cada craqueo.
- **Lo mismo para Orbe:** el escáner lee el valle; falta darle el índice de Orbe.

**Lo hecho el 8‑dic (Claude central):**
- El craqueo nuevo (rasante suave con la cota de cada punto, corte y relleno bajo las vías, tope del 30 %, orillas y suelo junto a los altos) y el escaneo después: picos y hoyos junto a las vías 2 750 → 378; acantilados junto a las vías 9 575 → 365; vías flotando 6 242 → 1 000; enterradas 8 485 → 385; **bordes con caída 5 774 → 0** (77 km de borde con 85 km de baranda y 1 264 km de muros); pendientes imposibles 35 → 36. En la montaña, lejos de las vías, quedan 1 347 picos y 8 998 acantilados: son de verdad, el escáner los justifica.
- Orbe con el mismo escáner (`--orbe`): 0 bordes con caída y 0 pendientes imposibles; 26 vías flotando, la peor de 15,6 m en la Carretera de las Lomas (D1).
- La física (motor 5.9.0): la ladera más empinada que el vehículo es pared que desliza, y quien queda atascado o cae vuelve al último punto seguro de la vía.
- 24 vías quedaban cruzándose a sí mismas (puntos de la rasante en glorietas y retornos): `craquear.py` ya no las deja, y las escritas se arreglaron con la misma regla. Otras 49 tenían puntos de otra calle: volvieron a su trazo.
- El piloto sigue el camino, frena antes de las curvas cerradas y sale si se atasca. Una baranda cerraba la boca de una calle del 43 % bajo el cable de El Pinal: ya no. **Resultado del piloto:** bajo el cable, cuatro de cinco sin caídas. En la Comuna 13 llegan todos, pero la moto se cayó a 81 km/h, y la bici y el monopatín se apartaron 30 m de la ruta. El piloto ya frena en las bajadas fuertes, y la prueba se repite.
- **Falta:** las 1 000 flotando y las 385 enterradas (la peor, 8,8 m en la Calle 77 Sur de Sabaneta), las 36 pendientes imposibles y rehacer la silueta del valle (`silueta.py`, que necesita bajar el SRTM).

### 3.2 Los dibujos: bien hechos, sin cortes y con detalle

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
- los materiales de cada zona.

Los modelos son de `comun/modelos/`, siempre con su respaldo procedural.

**Lo hecho el 8‑dic (Claude central):**
- Lo que tapa la vista se oculta entero (pedido del autor): el edificio, el tablero y las pilas del viaducto y las piezas de la fidelidad, con una silueta tenue que se apaga cerca de la cámara. Ya no hay círculo en el Parque Berrío.
- Las fachadas con balcones (losa con baranda o con muro), rejas en las ventanas bajas y antenas en los techos, por tipología (+1 056 triángulos en el Centro).
- Lo que se pisa de las piezas (la cancha del estadio, la terraza de los miradores) y el zócalo de los miradores (V‑6 de Gemini).
- **Los interiores** (pedido del autor, `juego/src/interiores.js`): uno de cada cinco edificios con puerta se puede visitar a pie (tienda de barrio, panadería, café, taller de bicis, casa o bodega), con sus muebles hechos por semilla, quien atiende con su saludo y, en uno de cada tres, Páginas escondidas.
- **El plano primero** (pedido del autor del 8‑dic, con los mapas 2D de El Metro y EnCicla de referencia):
  - `mundo/tuberia/valle/plano.py` dibuja a escala cada zona con las manzanas, el espacio público y la malla vial oficiales de la Alcaldía, el mapa 2D de El Metro y lo del juego, y mide dónde no coinciden (`mundo/valle/plano/`);
  - con él, `al_plano.py` dejó el relleno dentro de su manzana oficial: fuera de ella, del 20–32 % al 0 %;
  - lo que sigue, sobre el plano: el andén con bordillo, los hitos con planta y alzado, y el occidente de la Comuna 13, que el plano tiene y el juego no.
- **Falta:** los puentes y el decorado todavía con el círculo, el bordillo de los andenes, la pasada visual por las demás zonas y V‑7 (el zoom de `#oficio`).

### 3.3 La vida: el tráfico y la gente, como en Run Scooter

**Hoy:**
- `TraficoPrincipal` pone como mucho **8 carros con la calidad baja y 16 con las demás** (`this.tope` en `juego/src/trafico-principal.js`). Por eso las calles se ven vacías.
- Los peatones están repartidos entre `principal.js`, `mundo.js` y `trafico-principal.js`, y caminan sin rumbo.
- Los animales están en `juego/src/vida.js`.

**Traer de Run Scooter todo lo que da vida.** Está en `RunRunZero/src/`: `game.js`, `models.js`, `render.js`, `story.js` y `ui.js`. Ahí aparecen los kioscos, los puestos, los vendedores y la gente haciendo deporte. Se hace la lista exacta y se lleva entera.

**El tráfico:**
- cerca, los carros con la física de la red de tráfico del motor;
- lejos, cientos de carros instanciados que siguen su carril sin física;
- buses en sus rutas (#157), motos y taxis;
- más tráfico en las horas pico;
- todos respetan los semáforos.

**La gente:**
- **Rutinas según la hora**, con destinos reales: paraderos, estaciones, tiendas, parques e iglesias.
- **Por el andén**, cruzando por la cebra con el semáforo.
- **Se esquivan:** nadie choca ni atraviesa a nadie.
- **Hacen cosas normales:**
  - esperan el bus y suben al metro;
  - se sientan en las bancas;
  - compran en los puestos y kioscos, y venden tinto;
  - pasean el perro y barren;
  - **conversan en grupos, mirándose y con gestos.**
- **Hacen deporte:** trotan en los parques y en las ciclovías, montan en bici y patinan.
- **Los objetos ofrecen acciones**, como en The Sims: la banca ofrece sentarse, el paradero esperar y el kiosco comprar.
- **La inteligencia completa solo cerca del jugador.**

**La meta, medida:**
- en el Centro al mediodía, 40 carros o más y 60 personas o más a la vista;
- cada parque con deportistas;
- cada plaza y cada estación con sus puestos.

### 3.4 Orbe con forma de isla, y todo explorable

**El problema.** Con Orbe II, el mapa quedó hecho de círculos pegados uno tras otro: no tiene forma de mapa ni de isla. Además, lo que no era ciudad no se podía explorar.

**Cómo resolverlo:**
- **Una isla dibujada como un todo:**
  - una costa irregular, con cabos, bahías, playas y acantilados;
  - un relieve con montañas, valles y ríos.
  - Se rehace el generador de `mundo/orbe/expansion-v2/` con ruido fractal sobre una silueta de isla dibujada, nunca con círculos.
- **Sectores para toda la isla, no solo para la ciudad:**
  - el campo, el bosque, los caminos, los miradores y las playas, livianos y cargados igual que la ciudad;
  - un validador que compruebe que se puede llegar a pie o en vehículo a cada punto de la isla, sin vacíos.
- **Desde Orbe se pasa al valle**, que es el destino del juego.

### 3.5 El valle entero explorable

Hoy el valle repite los problemas de Orbe, y más.

**Lo que falta:**
- Que haya terreno, vegetación y caminos en las montañas y en lo rural (los corregimientos), no solo en la ciudad. Todo punto dentro del valle se puede explorar.
- Que el borde sean las montañas, nunca un vacío.
- Cubrir lo genérico de Barbosa a Caldas, como dice la F4 del plan.

### 3.6 El rendimiento

**Medir primero, con la CPU 4×, en el Centro y en Bello.** El 6‑dic, en Bello, un cuadro tardaba 550 ms, y con la mitad de los píxeles bajaba a 300 ms: lo que frena es el llenado de píxeles.

**Qué hacer:**
- encender la resolución dinámica en «Automática» (`juego/src/resolucion-dinamica.js`, de Eón; M‑15);
- instancias para lo que se repite (carros, gente, postes, árboles, bancas, kioscos);
- la geometría unida por sector;
- sombras solo de cerca;
- menos detalle de lejos;
- decodificar los sectores en un trabajador.

**La meta:** 30 cuadros por segundo o más en un Android de gama media (WebView 119), aun con la vida del § 3.3.

### 3.7 Los semáforos: el circuito de dos fases

**Lo que ya está**, en el `380ce641`: el valle tiene 1 248 cruces con semáforo, y cada juego tiene su ciclo.

**Lo que falta:**
- **Las dos fases por cruce:** un eje en verde mientras el otro está en rojo, con un momento de todo en rojo entre los dos.
- **La carrera:** `carrera.js` debe usar el ciclo del juego.
- **Cada juego con lo suyo:**
  - en EnCicla, la fase de las bicis;
  - en El Metro, la prioridad del Metroplús y del tranvía;
  - en Turno Cero, la ola verde.
- **La lista y los tiempos de verdad.**

El detalle está en el § 2.1 de `docs/RELEVO-8DIC-PENDIENTES.md`.

### 3.8 Al final, con Run City terminado: EnCicla 3D y El Metro 3D (editar, exportar, intercambiar y pulir)

**Esto va al final, cuando Run City esté terminado de verdad (del § 3.1 al § 3.7).** El mundo del valle es lo que se exporta a las ediciones. Si se exporta como está hoy, habría que volver a hacer los detalles en cada edición. Por eso primero se termina el mundo en Run City y después se exporta una sola vez.

**Nada se rehace ni se reconstruye desde cero.** Se toma la versión establecida de cada juego, entera, y se exporta a otra versión, la 3D. Ahí se intercambia el mundo 2D vectorial por el mundo 3D del valle, y se conectan bien con él los modos de juego que ya están escritos. Después se pule. Los modos, las reglas, los menús y los diseños no se reescriben: se adaptan donde tocan el mundo.

**Lo que pide el autor.** Los mismos diseños y modos de juego de los originales. Se cambia **solo** el mundo 2D vectorial por el mundo 3D, y se quita todo lo de Run City. Lo re‑adaptado dentro de Run City (la Sala de Control, el Puesto de Control, los rompecabezas y los oficios) **no es lo que pidió**.

**Cómo hacerlo:**
1. **Ubicar la costura de cada original:** Es decir: cómo dibuja su mundo, qué le piden sus modos al mapa (dibujar, convertir coordenadas, poner marcadores, vehículos y estaciones) y en qué coordenadas vive su lógica.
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
3. **Intercambiar el mundo: un puente 3D por juego.** El puente expone la misma interfaz que el mapa del original, así los modos ya escritos no cambian, pero dibuja con el mundo 3D del valle. Solo se edita lo que un modo necesite para casar con el 3D:
   - usa `MundoOrbe` de `juego/src/mundo.js`, el motor y `mundo/valle/ciudad/`;
   - lleva la cámara única del 25‑nov;
   - convierte las coordenadas del original a las del valle con puntos conocidos (San Antonio, Parque Berrío), comprobados con una prueba.
4. **Todo lo demás sale del original, tal cual:**
   - la portada y **el logo**, los menús, los modos, los minijuegos 2D, los textos, los sonidos y su guardado propio;
   - **nada de Run City:** ni EMSAY, ni Orbe, ni el prólogo, ni su HUD, ni su logo, ni «Las Bicis» o «El Transporte Público».
   - **Sobre el logo:** si es el oficial de EnCicla o del Metro, la regla 5 de `CLAUDE.md` pide la licencia de sus dueños. Se anota en `docs/PREGUNTAS-PENDIENTES.md` y se usa el del original, como pidió el autor.
5. **Las pruebas de cada original**, su bot y sus partidas, se corren sobre la edición 3D: cada modo arranca y termina.
6. **Lo re‑adaptado no va en las ediciones.** Se queda en Run City solo si el autor lo quiere: se pregunta y no se borra.
7. **`apks-derivados.yml`** arma las APK desde las ediciones nuevas. Son carpetas, como Run City, porque el valle no cabe en un solo HTML.

## 4. Los videojuegos definitivos: cuándo está terminado cada uno, y lo último de todo

**Run City (Orbe y el valle), EnCicla 3D y El Metro 3D** están terminados cuando cumplen todo esto, comprobado:
1. **Arrancan sin errores**, en la web y en la APK (Android 7 o más, WebView 119), y cada modo arranca y termina.
2. **EnCicla 3D y El Metro 3D** tienen todos los modos y los diseños de sus originales, con su logo, y nada de Run City.
3. **Run City** tiene todo lo de Run Scooter: sus modos, su gente, sus kioscos y su deporte.
4. **El escaneo del § 3.1**, del valle y de Orbe, está en cero o con cada caso justificado, y ningún vehículo se cae en el recorrido de prueba.
5. **Orbe tiene forma de isla**, y Orbe y el valle se pueden explorar enteros.
6. **La vida y el tráfico** llegan a las metas del § 3.3, y el juego va a 30 cuadros por segundo o más en gama media.
7. **El código está comprobado:** la sintaxis de cada archivo, cada `import` con su archivo y su `export`, y las pruebas rápidas en verde.

Después va Turno Cero, con la misma vara.

**Absolutamente al final:**
- revisar y unir a `main` los PR #130, #151 a #157 y #159 (del #159 valen los semáforos, el escáner y los documentos);
- lanzar `apks-derivados.yml` y `apk-publicar.yml`;
- entregarle al autor los links y las APK, comprobados.

## 5. El prompt para el Claude central del 8‑dic

```
Eres el Claude central de Run City (8‑dic) y te encargas de entregar los videojuegos definitivos. En Run-City trae
la rama ccr-795baf8c-qbuawp y lee primero docs/PEDIDO-DEL-AUTOR-7DIC.md: manda sobre todo. Hazlo en su orden y con
máxima eficacia:
3.0) Une YA a tu rama las ramas de los demás (#130, #151 a #157), sin squash y sin duplicados.
3.1 a 3.7) Termina Run City de verdad: la topografía falsa y la física (node herramientas/escanear-valle.mjs, las
     barandas y la pendiente máxima por vehículo), los dibujos, la vida y el tráfico de Run Scooter, Orbe con forma de
     isla y explorable, el valle explorable entero, el rendimiento y los semáforos de dos fases.
3.8) AL FINAL, con el mundo del valle terminado: EnCicla 3D y El Metro 3D. No se rehacen: toma los juegos ya
     establecidos (BicicletasUno, MetroZero) enteros, expórtalos a la versión 3D, intercambia solo su mundo 2D por el
     mundo 3D terminado, conecta sus modos ya escritos y pule. Sin nada de Run City y con su logo.
Lo que vale mientras trabajas: la sintaxis, que los imports casen y las pruebas rápidas. Revisar y aprobar PR, al
final (§ 4). No gastes uso en documentos: código que se vea en el celular.
```

— Claude B, 7‑dic en la noche
