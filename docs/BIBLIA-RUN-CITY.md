# La biblia de Run City

> **Versión 0.72.0 «El cielo abierto» · 29‑dic‑2026.** El Claude central la escribió al entregarle Run City a su propia sección (`docs/RELEVO-SECCION-RUN-CITY.md`), con la 0.47.0, y la puso al día con la 0.48.0 y la 0.49.0. La sección de Run City le sumó la historia de la 0.50 a la 0.67 (§ 13).
> Aquí está el juego entero en un solo documento: qué es, cómo se juega, cómo está hecho, cómo se publica, las reglas y lo que falta.
> **Todo junto, con el código:** `node herramientas/biblia.mjs` arma un MD y un HTML únicos en `build/biblia/`. Cada publicación los deja como artefacto de su corrida en GitHub Actions («biblia-run-city»); la página del juego lleva solo el juego.
> Si algo de aquí choca con un pedido del autor, manda el pedido (la lista «Lo vigente» de `CLAUDE.md`).

---

## 0. En una página

**Run City** es un juego de mundo abierto en 3D para celulares Android y la web. El jugador es el mensajero de **EMSAY**, una editorial de revistas. Empieza en la isla inventada de **Orbe**, baja por Las Palmas al **Valle de Aburrá**, que está entero y a escala real de Caldas a Barbosa, y llega hasta **Guatapé**. Se mueve a pie o en 17 vehículos de ciudad (de los patines a la bici, la moto y el jetpack), además de la avioneta, el parapente y las embarcaciones. También puede tomar el Metro, el tranvía, los cables y los buses. Mientras tanto rescata las 112 páginas perdidas de la revista.

Es **el nuevo Run Scooter**: la misma alma de repartidor y su carrera sin fin, ahora en un mundo que se recorre. **No lleva marcas ajenas.** Las bicis públicas se llaman «Las Bicis» y el sistema de transporte «El Transporte Público».

| | |
|---|---|
| **Autor y dueño** | Juan Felipe Rico (dirección, idea y decisiones). Las IA trabajan por encargo suyo |
| **Público** | Todo público, español de Colombia |
| **Plataformas** | Web (GitHub Pages) y APK de Android 7 en adelante (WebView 119+), con Android 16 (API 36) probado |
| **Motor** | Motor City 6 (`motorcity/motor-v6`, copiado en `motor/`) sobre three.js |
| **Guardado** | `runcity.v1` en el teléfono, sin cuenta y sin recoger datos |
| **Versión** | 0.72.0, del 29‑dic‑2026 (`VERSION.json`) |
| **Segunda versión** | **Run City Directo**: el mismo juego con otra app, otra firma y otro guardado (§ 10) |

**Los enlaces** (siempre la última versión):

| | Web | APK |
|---|---|---|
| Run City | https://juanfeliperico369-stack.github.io/Run-City/ | https://github.com/juanfeliperico369-stack/Run-City/releases/latest/download/RunCity.apk |
| Run City Directo | https://juanfeliperico369-stack.github.io/Run-City/directo/ | https://github.com/juanfeliperico369-stack/Run-City/releases/latest/download/RunCityDirecto.apk |

---

## 1. La idea

El autor lo pidió el 28‑nov‑2026 (`docs/PLAN-RUN-CITY.md` § 1, palabra por palabra). Quería un juego central sin marcas: el nuevo Run Scooter, en un mundo abierto 3D del Valle de Aburrá y sobre el motor único Motor City. Sobre ese mismo mundo irían los juegos derivados, EnCicla y El Metro, cada uno con su APK.

Después lo fue afinando con sus pedidos:

| Fecha | Pedido | Qué trajo |
|---|---|---|
| 25‑nov | `motorcity/docs/PEDIDO-DEL-AUTOR-2026-11-25.md` | **Una sola cámara**, que se acerca hasta casi tercera persona, y **nada pintado en el suelo** |
| 7‑dic | `docs/PEDIDO-DEL-AUTOR-7DIC.md` | Terminar Run City de verdad: la topografía, la física, la vida, Orbe como isla, el valle entero y el rendimiento |
| 9‑dic | `docs/RELEVO-SABADO-12DIC.md` | Ciclorrutas continuas, la estación sobre la cancha, las canchas y los cerramientos, y los controles |
| 12‑dic | `docs/PEDIDO-DEL-AUTOR-12DIC.md` | Las calles aplanadas, las ciclorrutas verdes, el mapa, la ciudad desde los cerros, el tráfico, el sin fin y el rendimiento |
| 13‑dic | `docs/PEDIDO-DEL-AUTOR-13DIC.md` | La bici de mundo abierto, el manejo y las carreras, y el mapa minimalista |
| 14‑dic | `docs/RELEVO-15DIC.md` | «Ir aquí» a cualquier punto, todo el mapa jugable, el jetpack sin techo y una estética más propia |
| 15‑dic | este relevo | Más velocidad y respuesta, la segunda versión, la seguridad, la biblia y la sección propia de Run City |

**El sentimiento (R10 del plan):** nada se siente lento. Caminar, correr y cada vehículo se mueven con la fluidez arcade de EnCicla. **La vibra:** la tarde de Medellín vista desde una maqueta. El mundo es real, pero se juega como un juguete.

---

## 2. La familia de juegos

| Juego | Qué es | Repositorio | Quién lo lleva desde el 15‑dic |
|---|---|---|---|
| **Run City** | El juego central, sin marcas | `Run-City` | Su sección propia (el prompt está en `docs/RELEVO-SECCION-RUN-CITY.md`) |
| **Run City Directo** | La segunda versión: otra app y otra firma | `Run-City` (`juego/src/variante.js`) | La misma sección |
| **EnCicla 3D** | Juega EnCicla entero, con su mapa cambiado por el valle 3D | `BicicletasUno` (`src/3d/`) | La sección de EnCicla |
| **El Metro 3D** | El Metro entero, con su mapa cambiado por el valle 3D | `MetroZero` | La sección de El Metro |
| **Run Scooter** | El juego original de la carrera sin fin | `RunRunZero` | Es la fuente; Run City lo importa |
| **Motor City** | El motor común y su demo | `motorcity` | El Claude central |
| **Turno Cero** | El juego de carreras en Medellín, en preparación | `motorcity` (`docs/turno-cero/`) | Su sección, cuando se abra |

**El contrato con las ediciones.** EnCicla 3D y El Metro 3D toman de Run City el motor three.js, el mundo (`juego/src/mundo.js` y sus vecinos), el acabado, los modelos y los datos del valle. Los toman en un commit fijo, anotado en `src/3d/run-city.json` de cada repositorio, y su `tools/build-3d.mjs` busca Run City en `../run-city` o en `$RUN_CITY`. Run City no edita esos repositorios. Cuando algo cambia aquí, se les avisa en `coord/buzon/` y cada sección decide cuándo sube su commit fijo.

**Lo que no se cruza:**
- Orbe y el nombre «Run City» no aparecen en las ediciones.
- Turno Cero nunca entra en ellas.
- Las ediciones conservan su GPS, sus interfaces y sus logos.

---

## 3. Los mundos

| Mundo | Id | Qué es | Datos |
|---|---|---|---|
| **Orbe I** | `orbe` | La isla inventada de EMSAY, donde empieza la historia: el Kilómetro Cero, el Malecón, la Plaza de la Rotativa, la Terminal del Este, Pequeña Lagos, Avenida Neón y Barrio Sakura | `mundo/orbe/` (los cuadrantes A1 a D4 y lo demás), 5 MB |
| **Orbe II** | `orbe-ii` | «La República Insular de Orbe», la isla grande, con fachadas y decorado por cuadrantes | `mundo/orbe/` |
| **Valle de Aburrá** | `valle` | Medellín y los nueve municipios del valle, a escala real, de Caldas a Barbosa | `mundo/valle/`, 202 MB: 5 780 sectores, el índice, la red del GPS, los rieles, los cables, los semáforos y 454 teselas de lejos |
| **Guatapé** | `guatape` | El embalse navegable (6,10 km²), la Piedra del Peñol y el malecón | `mundo/guatape/`: 80 sectores |

**Cómo se hizo el valle.** Se craqueó con la tubería (`mundo/tuberia/` y `herramientas/*-valle.mjs`) a partir de datos abiertos: Overture Maps y OpenStreetMap para las huellas, las vías y los usos; SRTM para el relieve; y las capas oficiales de la Alcaldía de Medellín para las comunas, el ancho de las vías y los barrios. Nada se pone a mano en el juego. Si algo se ve mal, se arregla en la tubería y se vuelve a craquear. La tubería hace todo esto:
- **Aplana las calles** (`aplanar-valle.mjs`): cada calzada queda plana de lado a lado, el cruce a una sola altura y el relieve cortado o rellenado debajo, con sus muros de contención. Antes había lomos de hasta 1,5 m en 53 616 de las 63 773 vías; ahora en ninguna.
- **Arma los cruces** como en osm2streets: cada vía se recorta en su esquina más lejana, la cebra va de través y el andén va en dos franjas.
- **Deja las ciclorrutas enteras** y verdes (`#2e9d55`) con su borde blanco: 120 km por pedazos, sobre el relieve y encima de la calle cuando pasan por ella.
- **Arma la ciudad de lejos** (`lejos-valle.mjs`): 454 teselas de 1 km, cada una con su relieve, su foto desde arriba y una caja por edificio. Así se ve la ciudad entera desde los cerros.
- **Deja rural lo rural** (`rural-valle.mjs`): las veredas, como La Veta, El Noral, Piedras Blancas o Las Palmas, llevan monte y no piso de ciudad.
- **El monte alrededor del jugador** (`juego/src/monte.js`, 0.49): fuera de los sectores, sobre el relieve de las teselas, crecen manchas de bosque y potreros con arbustos, árboles sueltos y piedras. En lo empinado hay más piedra, en las cañadas más bosque y en lo urbano de lo lejano solo algún arbusto. Nada crece dentro de un sector ni de un edificio de lo lejano.
- **Hace la base del mapa** (`mundo/tuberia/mapa_base.py`): el relieve, las huellas en ladrillo liso, los verdes y el agua, con 91 teselas de 5 m donde hay ciudad.
- **Viste lo genérico** con las 20 tipologías de Medellín: ladrillo, azoteas de concreto, balcones, rejas y antenas. Lo que es cada edificio sale de los datos: colegios, templos, salud, industria y los locales del primer piso.
- **Pone las canchas en sus terrazas** sobre la montaña, con su muro, la malla alta y los cerramientos de colegios, universidades, hospitales, cementerios y unidades deportivas: la reja, el portón, la portería y la talanquera.
- **Pone los emblemáticos** con su modelo: la Torre de la Aguja (175 m), el Estadio Atanasio Girardot, la plaza de las luces, la biblioteca de la pirámide invertida, el Monumento a la Raza, el Planetario, el Teatro Metropolitano, la Biblioteca España, el Pueblito Paisa y los aeropuertos (Rionegro con la pista 18/36 y el Olaya Herrera con la 02/20).
- **Pone el transporte:** el viaducto de las líneas A y B, el tranvía, los cables J, K, P, H y M con sus torres, estaciones y cabinas, y desde la 0.48 los buses de verdad: las tres líneas del bus de carril exclusivo (1, 2 y O) y quince alimentadores, con sus 135 paradas y sus paraderos (`buses.json`, de `herramientas/transporte-valle.mjs`).

**Todo el mapa se juega** (el autor, 14‑dic). Fuera de los sectores, donde está la tesela del relieve, hay tierra que se camina (`mundo.agua()`, 15‑dic). «Ir aquí» lleva a cualquier punto del mapa, aunque no haya una calle cerca.

---

## 4. La historia

**El jugador** es el mensajero de EMSAY. Un domingo a las seis de la mañana, la rotativa amanece en blanco con una nota: «Las palabras se fueron a rodar». Una brisa regó media edición por la isla. Hay que rescatar las **112 páginas perdidas** (`contenido/run-city/paginas.json`), repartidas en seis secciones: Historia, Farándula, Noticias, Libros, Eventos y Editorial.

| Parte | Dónde | Misiones (cortas, de 3 a 5 minutos) |
|---|---|---|
| **Prólogo** | Orbe | M‑01 Tinta fresca en el Malecón · M‑02 Pulso del Puente · M‑03 Atajo entre contenedores · M‑04 Bajada de la Colina del Viento · M‑05 Último llamado en la Terminal del Este |
| **Acto 1 · El recién llegado** | Las Palmas y el valle | M‑06 La bajada por Las Palmas · M‑07 Estación por estación · M‑08 Como relojito · M‑09 Doble pulso del valle |
| **Acto 2 · La vida en la ciudad** | El valle | M‑10 Sede nueva de EMSAY · M‑11 Ruedas seguras por el valle · M‑12 Del cable al pulso del barrio |
| **Acto 3 · La Gran Vuelta al Valle** | El valle | M‑13 Escalafón norte y sur · M‑14 La Gran Vuelta al Valle |
| **Guatapé** | El embalse | «Páginas sobre el agua» (en `misiones-prologo.json` lleva el número M‑10, igual que la del acto 2: se distinguen por la región, y conviene renumerarla) |

**Los personajes:**
- **La Editora de EMSAY**, que manda las misiones.
- **Doña Correo**: «Una carta a tiempo vale por dos, mijo».
- **El Señor Lugares**, que deja las pistas de las páginas (`pistas-senor-lugares.json`).
- **El Relámpago de la Tinta**, el rival (`prestigio-y-rival-orbe.json`).
- **Los 8 mentores**, cada uno con su barrio, su vehículo, su frase y una habilidad que enseña por un favor o por una clase pagada (`mentores.json`, con su agenda en `agenda-mentores-orbe.json`):

| Mentor | Barrio | Enseña |
|---|---|---|
| Kiko Parkour | Pequeña Lagos | Parkour (el doble salto) |
| La Patinadora | Avenida Neón | Derrape |
| Doña Correo | Centro de Orbe | Brazo de cartero |
| Entrenador Tito | Sabana Dorada | Pulmón de acero |
| Maestra Freno | Puente del Río Mundo | Freno fino |
| Ollie | Barrio Sakura | Trucos de calle |
| Don Gustavo | Kilómetro Cero | Ojo de editor |
| Capitana Cometa | Puerto Nórdico | Te regala su jetpack |

**La gente del valle** combina 20 personalidades (`personalidades-valle.json`). Los compañeros de EMSAY y los comercios del barrio dan **encargos al paso** (`vida-ciudad.json`). Los guiones están en `guion.json` (59 líneas), `guion-acto1-valle.json`, `guion-actos-2-3-valle.json` y `guion-valle-guatape-extendido.json`.

---

## 5. Cómo se juega

### 5.1 Los controles

En el táctil se juega con una palanca y estos botones: **Saltar**, **Correr**, **Frenar**, **Bajarse del vehículo**, **Cambiar de vehículo**, **Avance automático**, **Centrar la cámara**, **Cambiar la perspectiva**, **Pausa**, **Ajustes** y **Monedas**. También hay teclado y mando, que se conecta solo. En los ajustes se escogen tres maneras de manejar:

| Manejo | Cómo |
|---|---|
| **Libre** (de fábrica) | La palanca apunta adonde vas |
| **Manubrio** | La palanca de lado gira y hacia arriba acelera |
| **Avanza solo** | Se toca a la izquierda o a la derecha para girar, y los dos lados a la vez frenan |

**La cámara es una sola** (el pedido del 25‑nov). Es la de la maqueta: el 3D cenital, que se acerca hasta casi tercera persona en tres distancias (maqueta, justa y cercano). Al ir rápido mira más adelante y se abre un poco. Desde los cerros ve el valle entero. Lo que tapa la vista se oculta entero.

### 5.2 Los vehículos

Los 17 de la ciudad (`contenido/run-city/vehiculos.json`, con la física en `juego/src/dinamica.js`):

> A pie · Patines quad · Patines en línea · Skate · Longboard · Monopatín · Monociclo · **Bicicleta** · Triciclo de carga · Bicicleta eléctrica · Monopatín eléctrico · Monociclo eléctrico · Scooter eléctrico · Moto de reparto · Auto de prensa · Camión EMSAY · **Jetpack**

Además están la **avioneta** (con combustible, planeo y salto en parapente), el **parapente** y la flota del agua: la **lancha**, la moto de agua, el kayak y el bote de pedales. Se puede **nadar**.

**La física:**
- Las velocidades son reales, en km/h. La bici va hasta 35 km/h y llega a 25 en 5,8 s; el carro y la moto, hasta 110 km/h.
- El agarre es de 0,8 g y la gravedad hace subir y bajar las pendientes de verdad: la bici sube el 26 % a 11–16 km/h.
- El **choque de refilón desliza** (motor 5.8): contra una pared a menos de 60° se conserva el 70 % de la velocidad. De frente y a más de 8,5 m/s, el golpe tumba al jugador.
- El jugador ya no queda metido entre dos fachadas: el choque se repite hasta que ya no mueve.
- El **jetpack** no tiene techo, sube rápido, recarga planeando y se ve vacío antes de recargarse. Aterriza en las azoteas, porque los techos se pisan.

### 5.3 Lo que hay que hacer

- **La historia:** las misiones y las 112 páginas (§ 4).
- **El sin fin de Run Scooter sobre la ciclorruta real** (`comun/sin-fin`): la lógica del original entera, con sus cuatro carriles, las esquinas, los semáforos del valle y las entregas a cada lado. Los poderes son el Imán, el Turbo, los Puntos ×2, el Escudo, el Paraguas planeador, el Regalo, la Página perdida, la Letra de EMSAY y el Impulsor (`poderes.json`), con mejoras en el taller.
- **Las carreras** (`juego/src/circuitos.js` y `modos/carreras.js`): en Orbe y Orbe II, «Carreras» en la pausa y «Circuito» en la portada arman un circuito cerrado sobre las calles cercanas. Lleva vallas, pórtico, semáforo de cinco luces y cinco rivales. Hay tres perfiles de manejo: callejera (con derrape y nitro), gran premio (con llantas, pits y zona de adelantar) y rueda a rueda (con rebufo). Los récords quedan guardados.
- **Los oficios y los modos** (`juego/src/modos/`): el anfitrión, la bodega, el maquinista, el panel y el rompecabezas, las perspectivas (los Miradores), el puesto de control, las rutas de buses, la sala de control, el supervisor del turno, el taller mecánico, y el arcade y el campo de EnCicla.
- **Los encargos al paso** y **la racha editorial** (`racha-editorial.json`).
- **Los interiores**: uno de cada cinco edificios con puerta se visita a pie. Puede ser una tienda, una panadería, un café, un taller de bicis, una casa o una bodega, con sus muebles, quien atiende y, a veces, páginas escondidas.
- **El transporte público:** el paseo en Metro y en tranvía por el viaducto o la calle, en cable viendo el valle, y en bus por su ruta. En cada estación el viaje se detiene y se elige seguir, devolverse, transbordar (también caminando de una línea a otra cercana) o bajarse; cada llegada es un Crédito.
- **Mirar:** los Miradores de los cerros y los barrios, el estudio de postales con sus filtros y la vitrina de logros.
- **Coleccionar:** los 30 logros (`logros.json`), las mascotas, las estelas, los cosméticos, el skatepark y los implementos de seguridad (casco, luz LED y chaleco), que tienen un efecto real.

### 5.4 Las monedas

| Moneda | De quién | Se gana | Sirve para |
|---|---|---|---|
| **Páginas de revista** | EMSAY | Recogiéndolas y en las entregas | Avanzar en la historia y comprar los vehículos del garaje |
| **Hojas** | Las Bicis | Rodando en bici, con Las Bicis y en los oficios | Los implementos de seguridad y los accesorios de la bici |
| **Créditos** | El Transporte Público | Con el transporte | Los pasajes, los atajos y los diseños del transporte |
| **Estrellas** | Orbe | Los logros | El prestigio |

**El negocio (25‑dic):** el juego es gratis y todo se gana jugando. En el teléfono y en la web sale un aviso por nivel subido, nunca en medio de una carrera o una misión; en el teléfono se podrán comprar piezas sueltas, la versión desbloqueada (US$ 3) o dejar un apoyo. En las tiendas de PC se paga una vez y todo queda abierto. **Hoy está apagado:** los avisos son clasificados inventados del juego y no se cobra nada. El detalle, en `docs/PLAN-DE-LANZAMIENTO.md`.

### 5.5 El mapa, el radar y el GPS

- **El radar** siempre está en pantalla y muestra la ruta, como en los juegos de mundo abierto.
- **El mapa grande** es minimalista, como el GPS de EnCicla (el autor, 13‑dic). Va a pantalla completa, con la base de la tubería, las calles oscuras, las avenidas claras, las carreteras amarillas, el río, las ciclorrutas verdes, el Transporte Público y la ruta rosada. Muestra los municipios de lejos y los barrios de cerca.
- **El GPS** es el común del motor (5.7). En el valle calcula cada ruta en 8 ms.
- **El buscador y «Ir aquí»** llevan a cualquier punto del mapa: el toque, al punto exacto; un lugar de la lista, a la calle de su frente.

### 5.6 La vida

- **El tráfico vivo** (`trafico-vivo.js`): carros, taxis y motos en todas las vías. Respetan los semáforos de dos fases, las cebras, al de adelante y a la gente. Hay más carros en las horas pico (de 6 a 9 y de 17 a 19:30) y más taxis de noche. Los buses van por sus rutas y paran en sus paraderos.
- **La gente** con sus personalidades, las palomas, la utilería que sale volando (conos, cajas y materas, por ahora solo en Orbe) y los trenes y cabinas que corren solos.
- **El cielo:** la hora y el clima se pueden cambiar. De noche se encienden las calles y las ventanas, también las de lejos.

---

## 6. La accesibilidad

Viene de la F7 (`docs/F7-PULIR-Y-PUBLICAR.md`):

| | |
|---|---|
| A‑1 | Los paneles son diálogos para el teclado y TalkBack |
| A‑2 | «Menos movimiento», encendido desde el principio si el sistema lo pide |
| A‑3 | El contraste del HUD, con halos |
| A‑4 | Cada fase del semáforo tiene su forma, la ruta lleva flechas y cada línea su letra en el mapa |
| A‑5 | Se vuela sin sostener, en el jetpack y en la avioneta |
| A‑6 | Las luces no destellan |
| A‑8 | «Sin prisa»: el doble de tiempo en los encargos, la racha, los mentores y los actos |
| A‑9 | «Leer en voz alta»: la voz del teléfono, sin internet |
| | La escala de la interfaz y ningún botón de menos de 44 px |

Lo que se agregó por licencia creativa viene apagado mientras el autor no conteste (`docs/PREGUNTAS-PENDIENTES.md`).

---

## 7. El aspecto

La guía completa está en `docs/DIRECCION-VISUAL.md` y en la skill `run-city-estilo-e-interfaz`.

- **El acabado híbrido** (`juego/src/acabado.js`) es uno solo para todos y siempre está encendido. Lleva la tinta donde salta la profundidad, el color de la tarde de Medellín y la viñeta. Cada juego le pone **su firma**: Run City, la tarde del valle en flor; EnCicla, su mapa vectorial; El Metro, su plano. Todo va en el mismo pase **y sin tocar el suelo**.
- **La paleta del valle en flor:** el verde del cerro, el ladrillo, el guayacán, el rosado de la tarde y la niebla.
- **La marca:** el logo es la manzana del valle en la isla, con un lado de ladrillo, y cada pieza de la interfaz es una pieza de la maqueta. El HUD es translúcido.
- **El mundo redondeado:** abajo se curva y desde los cerros se abre.
- **Lo prohibido:** nada pintado en el suelo, ninguna marca ajena, ningún nombre de IA en lo que ve el jugador y ningún arte de otro juego.

---

## 8. El sonido

Los efectos de Run Scooter se sintetizan con WebAudio a partir de sus recetas (`contenido/run-city/sonidos.json`), más los propios de Run City (`sonidos-run-city.json`). El rodar sube con la velocidad y suena según la clase del vehículo: humano, de motor, eléctrico o de ruedas. La utilería suena al golpearla. La voz del teléfono lee los diálogos. Todo se calla al salir de la app y en la pausa.

---

## 9. Cómo está hecho

**La arquitectura:**

| Parte | Dónde | Qué hace |
|---|---|---|
| El motor | `motor/` (la copia de `motorcity/motor-v6`, no se edita aquí) | La cámara, el GPS común, la física de los choques, el tráfico cercano y la utilería |
| Lo común | `comun/` | three.js, los modelos, la bici, el sin fin, la interfaz y el formato de los sectores |
| El juego | `juego/src/` (unos 60 módulos) | `principal.js` lo arma todo; `mundo.js` el suelo, los sectores y el agua; `jugador.js` el cuerpo y los vehículos; `dinamica.js` la física; `hud.js` la interfaz; `lejos.js` y `valle-lejano.js` la ciudad de lejos; `trafico-vivo.js` el tráfico; `guardado.js` el guardado; `variante.js` las dos versiones |
| Los modos | `juego/src/modos/` | Los oficios y los modos (§ 5.3) |
| El contenido | `contenido/run-city/` | La historia, los vehículos, las monedas, los logros y los sonidos, todo en JSON |
| Los mundos | `mundo/` | Orbe, el valle, Guatapé y la tubería que los craquea |
| Las herramientas | `herramientas/` | El armado (`construir-orbe.mjs`), la tubería del valle, las medidas, Android y esta biblia |
| Las pruebas | `pruebas/` y `juego/pruebas/` | En Node y en el navegador, honestas (§ 11) |

**El rendimiento.** El celular de referencia es un Android modesto, y se mide con la CPU a 4×.
- Los sectores se arman en varios cuadros: entre vía y vía, entre cruce y cruce y por partes. Al cruzar de sector no hay saltos.
- La memoria queda acotada: lo que quedó lejos se suelta.
- La resolución es dinámica (con la calidad «Automática»), los edificios se dibujan por una cara, las medianeras no se dibujan y las fachadas llegan al acercarse.
- Las teselas de lejos no se dibujan donde ya hay un sector armado.
- La medida está en `herramientas/medir-tirones-valle.mjs` y `docs/informes/`.

**El guardado.** Va en `runcity.v1`, con una ranura por mundo (por ejemplo, `.orbe-ii`). Directo usa `runcity-directo.v1`, que no toca el original. **No se rompe nunca:** lo nuevo se agrega con un valor de fábrica.

**Android.** Va en `herramientas/android/`, con Capacitor 8.6.3 y la API 36. El original es `com.runcity.orbe` y Directo `com.runcity.directo`. Cada uno tiene su propia llave, que la CI guarda cifrada (`SECURITY.md`). El versionCode sube con cada versión, para que el APK se instale encima del anterior. El APK lleva el valle entero, con un tope de 60 MB (decisión del autor). La CI también arma el `.aab` para la tienda.

---

## 10. Run City Directo, la segunda versión

El autor la pidió el 15‑dic: «con firmas diferentes pero compartiendo lo mismo que las hace el mismo videojuego con la mejoras y como crees que sería mejor el videojuego». El detalle está en `docs/SEGUNDA-VERSION.md`.

- **Lo mismo:** el código, los mundos, la historia y las pruebas. Es un solo juego (`juego/src/variante.js`).
- **Lo distinto:**
  - otra app (`com.runcity.directo`) con otra firma;
  - su propio guardado (`runcity-directo.v1`);
  - empieza directo en el valle, en bici, con la cámara más cerca;
  - su página es `/directo/`.
- **Por qué:** para probar con personas qué arranque engancha más, sin tocar la versión del autor. Lo que gane se puede llevar al original si el autor lo decide.

---

## 11. Probar y publicar

**Las pruebas son honestas:**
- sin teletransportes;
- esperan por estado y no por tiempo;
- la pausa, el sonido y los controles son los de verdad;
- nada recortado y ningún botón de menos de 44 px;
- ningún comentario que se trague código (`node pruebas/comentarios-tragados.mjs`).

No se aflojan para que pasen: si una falla, se arregla el juego.

| Para | Comando |
|---|---|
| Traer el motor y comprobar la copia | `node herramientas/traer-motor.mjs` y `--comprobar` |
| Armar la web | `node herramientas/construir-orbe.mjs build/publicar --publicar` |
| Probar lo publicado | `node pruebas/publicado.mjs` |
| Las pruebas del juego | `juego/pruebas/*.mjs` (en el navegador, con Playwright) |
| La biblia | `node herramientas/biblia.mjs` |

**La CI** (`.github/workflows/`) se encarga de esto:
- `pruebas.yml` y `juego.yml` prueban cada push en modo de solo lectura.
- `publicar.yml` publica la web en `gh-pages` al unir a `main`, y también la biblia.
- `apk-publicar.yml` arma los dos APK firmados en una sola entrega por versión (`v{versión}-{sha}`, con `RunCity.apk`, `RunCityDirecto.apk` y sus `.sha256`). No publica un APK con otra firma.

**Nadie sube directo a `main`.** Se trabaja en una rama, se abre un PR y se une con las pruebas en verde.

---

## 12. Las reglas que no se negocian

1. Nadie sube directo a `main`. Nunca se fuerza un push ni se reescribe la historia, que es la prueba de autoría del autor.
2. `motor/` no se edita aquí: se cambia en `motorcity/motor-v6` y se trae.
3. Las pruebas son honestas (§ 11).
4. No hay ningún nombre de IA en lo que ve el jugador ni ninguna marca ajena: «Las Bicis» y «El Transporte Público».
5. Español de Colombia, para todo público. No se recogen datos personales y no se suben llaves.
6. Lo que no esté en el plan se le pregunta al autor. Mientras tanto se anota en `docs/PREGUNTAS-PENDIENTES.md` con lo que se decidió y se sigue, de modo que se pueda deshacer.
7. Nada se siente lento.
8. Una sola cámara y nada pintado en el suelo.
9. De los juegos que el autor da como referencia solo se toman mecánicas: ningún nombre, arte, música ni nivel.
10. Nada se reporta como hecho sin jugarlo en el navegador a 412 × 860 (y en la APK cuando aplique), con capturas, comparado contra lo que pidió el autor.

---

## 13. La historia de las versiones

| Versión | Lo que trajo |
|---|---|
| 0.3 a 0.9 | La llegada al valle, el Centro con su arte, la libertad desde el principio, el mapa, el agua, el jetpack, la lancha, los techos y el radar |
| 0.10 a 0.25 | El aeropuerto de Rionegro y las tandas del craqueo hasta tener el valle entero, de Caldas a Barbosa; los cables; el formato 2 de los sectores; los actos 2 y 3 y Guatapé |
| 0.26 a 0.31 | Android 16, la accesibilidad, la utilería, el GPS común y el choque que desliza |
| 0.32 a 0.36 | Los interiores, el valle como es (las canchas, las UVA y los colegios), los emblemáticos y los cruces de esquina a esquina |
| 0.37 a 0.40 | El mapa, las calles aplanadas, la ciudad desde los cerros y el mapa minimalista |
| 0.41 a 0.46.1 | Las carreras, el tráfico vivo, las ediciones en sus repositorios, la firma de cada juego, sin tirones, «a todas partes» y la misma firma del APK |
| 0.47 | Más rápido (todos los vehículos de la ciudad), la seguridad, Run City Directo, todo el mapa jugable y el jetpack que se ve vacío |
| 0.48 y 0.49 | Las ciclorrutas por la cebra, el Metrocable que no se traba, los buses del valle y el monte |
| 0.50 a 0.57 | La superficie de las calles; la bici a pedal, la bajada de Las Palmas, el rebufo, el calendario del valle y el álbum de 24 lugares, y los ocho mentores con su agenda en el valle |
| 0.58 | Lista para la tienda: el `.aab` firmado, la ficha y las capturas |
| 0.60 | El tráfico sin tirones: la red del tráfico vivo por partes |
| **0.59 y 0.61** | Las calles de verdad: las avenidas con su separador, que se pisa, las ciclorrutas junto al bordillo y el relieve cortado otra vez bajo las calles |
| **0.62** | El valle sin tirones: la obra de los sectores (el decorado, los bordes y el relieve) por partes, y el proyecto estabilizado (fase 3) |
| **0.63** | Listo desde la portada: los sombreadores de lo oculto se preparan antes de jugar (fase 3) |
| **0.64** | La isla de Orbe (A6): una costa con cabos, bahías y acantilados, crestas en la cordillera, tres ríos con su puente y un validador que comprueba que a pie se llega a toda la isla |
| **0.65** | Pisos de verdad: 16 058 edificios del valle con los pisos del catastro de Medellín y la verificación por zonas |
| **0.66** | La primera edición: gratis, 100 niveles en 10 temporadas, 12 idiomas, banda sonora propia y la misión de Guatapé |
| **0.68** | La ciudad moderna: una fachada y una cubierta por tipo de edificio, vidrios que reflejan, la historia para leer (`docs/HISTORIA-RUN-CITY.md`) y el plan de lanzamiento |
| **0.69** | Hecho a mano: letras, dibujos, retratos y marcos propios, los menús en los 12 idiomas y el valle de lejos en trozos |
| **0.70** | La luz del valle: relieve en el suelo y las fachadas, oclusión, agua que refleja, resplandor de noche, piso mojado y la historia en 12 idiomas |
| **0.71** | En doce idiomas: todos los textos en los doce, también el GPS, los avisos y la postal |
| **0.72** | El cielo abierto: cielo y nubes con volumen, el agua que refleja, la luz con volumen y los materiales físicos; la auditoría del 26‑dic aplicada |

El detalle, versión por versión, está en `VERSION.json` y en `docs/BITACORA.md`, que es el diario de cada sesión.

---

## 14. Lo que falta

Desde el 20‑dic, lo que falta vive en `docs/PLAN-VIVO.md`, por fases y con el estado de cada pedido del autor. Lo grande:
- las calles, lo que falta del mundo y la verificación del craqueo (los puntos 4 a 6 de la lista del autor);
- tirarse por un barranco con más física de caída (el monte ya tiene vegetación desde la 0.49);
- el rendimiento en el teléfono de referencia;
- el resto de la F7 (la ficha de la tienda, la DNDA y las pruebas con personas);
- renumerar la misión de Guatapé.

---

## 15. El negocio y los derechos

- **El mercado, el futuro y el lanzamiento:** `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md`, una copia; la fuente vive en `motorcity`. Trae la simulación (`motorcity/herramientas/simular-mercado.mjs`) y el plan de 2027.
- **La propiedad intelectual:** `motorcity/docs/propiedad-intelectual/`. Allí están el inventario de obras, el registro en la DNDA, las patentes posibles (07) y cómo reclamar los derechos (08), con la carta de cese y desista y el aviso a las plataformas. El aviso legal está en `motorcity/AVISO-LEGAL.md`.
- **La privacidad:** `juego/privacidad.html`. No se recogen datos.

---

## 16. El mapa de los documentos

| Para | Lee |
|---|---|
| Lo vigente, en orden | `CLAUDE.md` |
| Tomar el mando de Run City | `docs/RELEVO-SECCION-RUN-CITY.md` |
| Lo que falta y el estado de cada pedido | `docs/PLAN-VIVO.md` |
| La forma de trabajar del autor (20‑dic) y cómo instalar las skills en cada IA | `.claude/skills/plan-vivo-y-relevo/` (`SKILL.md` e `INSTALAR.md`) |
| El plan de fondo | `docs/PLAN-RUN-CITY.md` |
| Los pedidos del autor | `docs/PEDIDO-DEL-AUTOR-*.md` |
| El estado | `docs/ESTADO-DEL-PROYECTO.md` y `docs/BITACORA.md` |
| El aspecto | `docs/DIRECCION-VISUAL.md` |
| Publicar y pulir | `docs/F7-PULIR-Y-PUBLICAR.md` |
| Las preguntas abiertas | `docs/PREGUNTAS-PENDIENTES.md` |
| La segunda versión | `docs/SEGUNDA-VERSION.md` |
| La seguridad | `SECURITY.md` |
| Las referencias | `docs/REFERENCIAS.md` |
| Coordinarse con las otras secciones | `coord/buzon/` |
