# F6 · Turno Cero sobre Motor City 6 · el plano de la fase

> **Estado:** plano de Claude B (5‑dic‑2026), sin código todavía. El relevo del 5‑dic pedía abrir la F6 y consultarla con el autor antes de escribir código. **El autor respondió las 8 preguntas el mismo día** (§ 7):
> - **la historia se reescribe;**
> - a lo secundario **se llega de las dos maneras** (por carretera y con viaje rápido);
> - de los juegos de prueba **solo se quedan las Carreras** (y el Laboratorio, escondido para las pruebas);
> - los edificios famosos con marca llevan **nombres inventados**;
> - el juego **vive en motorcity** (`motorcity/juegos/turno-cero/`);
> - **lo común sube al motor** (`motor-v6`), para que Run City y Turno Cero lo compartan;
> - la APK tiene un **tope de 60 MB**, y lo demás se descarga aparte, por partes. Manhattan entero cabe: medido, pesa de 4 a 6 MB comprimido (§ 4.2);
> - **lo 18+ se queda como está.**
>
> Con eso, la F6 puede empezar por la F6.0, la base (§ 5).
> **Fuentes:**
> - `docs/PLAN-RUN-CITY.md` (R8, R11, R14 y la tabla de fases);
> - `docs/planos/turno-cero.md` (la ingeniería inversa de Turno Cero 5.5.2);
> - `motorcity/docs/TURNO-CERO.md` (lo que es hoy);
> - `motorcity/motor-v6/README.md` (lo que trae el motor).

## 1. En una frase
Turno Cero se rehace desde cero sobre **Motor City 6**, con **Manhattan como lugar central**. El valle y Guatapé quedan como lugares secundarios, y sus juegos de prueba se adaptan junto con él. Lo que se aprendió en Run City se lleva a un juego **18+**, que sigue separado de los juegos de familia.

## 2. Lo que manda el plan (palabra por palabra)
- **El autor:** «Run City al final dará el puente para ahora sí terminar de desarrollar bien Turno Cero basado en las referencias». Y también: «En cuestión de Turno Cero, sabemos que contiene a Manhattan como el lugar central de su historia, mientras que el valle y sus alrededores son secundarios, y así seguirá siendo».
- **R8:** Turno Cero va después. Cuando el motor nuevo esté probado, se reconstruye encima, y sus juegos de prueba (Mandados, Carreras, Extremo…) se adaptan con él, no por aparte.
- **R14:** su lugar central es Manhattan; el valle y sus alrededores son secundarios. Se detalla al llegar a la F6.
- **El plano:** se tira cómo está construido Turno Cero y se rehace con los planos. Turno Cero vive solo en `motorcity` y nunca entra a los juegos de familia.

## 3. Lo que hay hoy: Turno Cero 5.5.2 (`motorcity/juegos/getaway`)
- **Qué es:** un *thriller* de conducción, espionaje y crimen organizado, para adultos (18+). Todo es ficción: las personas, empresas, bandas y policías son inventadas; las calles y los barrios son reales.
- **El planeta:** un anillo de seis mundos (Nueva York, la Ruta del Atlántico, el valle, la Autopista del Embalse, Guatapé y la Carretera del Norte). Manhattan está craqueado a 6 m.
- **La historia:** Mara Vega y los suyos contra la Cámara de Rutas y Dirección Argo, en cinco actos (de Chelsea a la Piedra del Peñol) con tres finales que dependen de lo que se hizo.
- **Los sistemas:**
  - la búsqueda de 0 a 5 y la persecución;
  - el sigilo y los artefactos T01–T12;
  - el garaje y las cápsulas;
  - el rescate y «🚀 Ir» en el mapa;
  - la ciudad viva, los retos del semáforo y los vuelcos;
  - las carreras retro pseudo‑3D.
- **Los juegos de prueba (🎮 Modos):**
  - Carreras, Extremo, Mandados y Laboratorio;
  - los modos de EnCicla y del Metro;
  - Run en la ciclovía.
- **Lo que se arregla de raíz** (las auditorías del plano):

  | Problema de hoy | Arreglo |
  |---|---|
  | Un HTML de 30 MB | Los sectores |
  | 16 botones en pantalla | Una interfaz nueva |
  | Minijuegos de familia dentro de un juego 18+ | Se separan |
  | La cámara sin brazo con resorte | La cámara única |
  | Pruebas que teletransportan | Pruebas honestas |

## 4. Lo que se propone
### 4.1 Dónde vive y con qué motor
- **El juego:** en `motorcity/juegos/turno-cero/`, sobre `motorcity/motor-v6`. Turno Cero 5.5.2 queda tal cual hasta que el nuevo lo iguale, y después se retira (lo decidió el autor: **en motorcity**).
- **Lo común sube al motor antes de empezar.** Turno Cero necesita varias cosas que hoy viven en el juego de Run City (`Run-City/juego/src`):
  - el mundo por sectores del formato 2 y su liberación por distancia;
  - el GPS con «🚀 Ir aquí»;
  - la vida de la ciudad y el tráfico principal;
  - el jugador con sus vehículos (bajarse y subirse, la lancha y la avioneta).

  La propuesta es subir esas piezas a `motor-v6/src` y que Run City y Turno Cero las traigan con `traer-motor.mjs`: un motor, no una copia por juego (R8). Ese paso cambia Run City, así que se hace con Claude A y con las pruebas de Run City en verde (lo decidió el autor: **sí, sube al motor**).

### 4.2 El mundo: Manhattan primero
- **Manhattan con todo el detalle**, craqueado de datos abiertos (OSM y Overture, más el relieve) con la tubería del valle (`mundo/tuberia/valle/craquear.py` y `rellenar.py`), en sectores de 250 m del formato 2. Se craquea por tandas:
  1. el Bajo Manhattan, Chelsea y Gansevoort (el acto I): de la Battery a la calle 34, y al oriente hasta el puente de Brooklyn, Chatham Square, el Bowery y la Tercera Avenida;
  2. el Lower East Side, el East Village y el East River (el acto II);
  3. Midtown;
  4. el norte, hasta el puente George Washington;
  5. Fort Tryon e Inwood, hasta la punta de la isla (*6‑dic:* se sumó para cerrar la isla; cada tanda suma a las anteriores, y la 5 es la isla entera).
- **El peso, medido el 5‑dic** con los datos de Overture (versión 2026‑11‑18) y los bytes de los sectores del valle. Se repite con `docs/f6/medir_manhattan.py`.
  - Manhattan tiene 46 428 edificios y 1 097 sectores de 250 m con algo adentro.
  - De sus 40 554 tramos de vía, el 71 % son andenes, cruces y escaleras; las vías de carros son unas 11 100.
  - Pesaría unos 28 MB sin comprimir con todo, o unos 19 MB con las vías que usa el juego (las de carros, las ciclorrutas y las peatonales). Comprimido, de 4 a 6 MB: una quinta parte del valle, que tiene 147 MB en 3 800 sectores (unos 29 MB comprimido). La primera tanda, estimada así, pesaba unos 11 MB sin comprimir y 2 MB comprimido; craqueada, pesa la mitad (abajo).
  - El cálculo de antes (de 40 a 95 MB) suponía sectores llenos de casas pequeñas, como los del valle. Manhattan tiene menos edificios (46 mil contra 556 mil), pero más grandes y con huellas más detalladas (11 vértices por edificio, contra 5 en el valle).
  - **Lo decidió el autor:** la APK tiene un tope de 60 MB, y lo que no quepa se descarga dentro del juego, por partes, como el valle rural. **Manhattan entero cabe en la APK**; lo que se descarga aparte es lo secundario, el valle y Guatapé. El craqueo de la isla entera lo confirma: 5,4 MB comprimido (abajo).
- **La tanda 1, craqueada el 5‑dic (F6.1, Claude B).** Está en `motorcity/juegos/turno-cero/`: la tubería en `tuberia/craquear_manhattan.py` y los datos en `mundo/manhattan/`, con su `LEEME.md`.
  - Son 207 sectores de 250 m, todos válidos con `mundo/tuberia/orbe.py`, y salen iguales byte a byte cada vez que se craquea. Eran 271 antes de que el East River y la bahía dejaran de salir como tierra (la revisión del #69).
  - Traen 221,6 km de calles (el 87 % de los tramos con carros son de una sola vía), 711 semáforos, 8,7 km de ciclorrutas, 14 829 piezas de edificio con su altura (el 99 % medida), 233 parques, 27 barrios y 12 hitos con nombre inventado y su dato. El Memorial del 11 de Septiembre lleva `respeto`.
  - **El peso exacto: 5,1 MB sin comprimir y 1,3 MB comprimido**, y el sector más grande pesa 54 KB. La estimación decía 11 y 2 porque contaba todo lo que queda al sur de la calle 34, de río a río, con el Lower East Side y el East Village (que pasan a la tanda 2), y también los andenes y los cruces.
- **La isla entera, craqueada el 6‑dic (F6.2, Claude B),** en el #71 de motorcity, con el `LEEME.md` de los datos al día:
  - **1 045 sectores**, todos válidos con `orbe.py`, iguales byte a byte en dos corridas y con 0 casos del contrato de las dependencias (9 como máximo por celda);
  - 998,9 km de calles (el 80 % de los tramos con carros, de una vía), 3 388 semáforos, 875 tramos elevados y 55 707 piezas de edificio, con el 99,3 % de las alturas medidas;
  - 919 parques, 55 barrios, 37 hitos con nombre inventado y su dato, 11 lagos y 10 puertas;
  - **el relieve** va de −10 a 80,1 m. En los parques del norte de la calle 59 se respeta como viene, porque allá las rocas y los riscos son de verdad;
  - **los lagos** (el Reservorio, The Lake, el Harlem Meer…) van como lagunas en el `agua` de cada sector, en el formato de las de Orbe;
  - **las puertas:** tres del viaje rápido (el barco, el helicóptero y el tren) y siete puentes, cada uno en su punta en la otra orilla. Allí el juego pone una valla de obra hasta que lleguen las carreteras largas (F6.4);
  - **la Tumba de Grant** es el segundo lugar de respeto;
  - **el peso: 21,0 MB sin comprimir y 5,4 MB comprimido**, dentro de lo medido (de 4 a 6). El sector más grande pesa 56 KB;
  - de los 207 sectores de la tanda 1 cambian 36 (los bordes y las fuentes del Memorial); los otros 171 salen iguales.
  - Se probó en el cargador de Run City con un servidor de prueba que lo hace pasar por Guatapé, sin cambiar nada del juego: carga sin errores y el repartidor queda de pie en Whitehall.
  - **Para la F6.0 (Claude A):** el índice es de `tipo: 'ciudad'`, denso como el valle y con el agua de Guatapé (`agua_por_relieve`). El plano del agua se mide con `limites`, que son 4 × 7 km; el de Guatapé no alcanzaría. Las calles de una vía traen `sentido`. El `LEEME.md` lo dice punto por punto.
- **Los puentes a su altura real y la otra orilla como silueta (6‑dic, Claude B),** en el #74 de motorcity. Son las licencias creativas **c**, **d** y **e** de la pregunta T‑3 (`docs/PREGUNTAS-PENDIENTES.md`):
  - **10 puentes** van a su gálibo real más 3 m de estructura (`tuberia/puentes.py`). El George Washington queda a 67,6 m en el centro del río, y los del East River entre 41,7 y 43,8 m;
    - el tablero hace una curva que en la orilla no pasa del 5 %;
    - lo elevado que llega a un puente sube con él (21 rampas), y donde una calle del suelo lo toca, el tablero baja a su encuentro: no quedan escalones;
    - las puertas de los 7 puentes quedan en lo alto;
    - **los tres del río Harlem** (el Washington, el Alexander Hamilton y el High Bridge) quedan más bajos, porque en los datos su punta de Manhattan llega a media cuesta del acantilado;
  - **la otra orilla** (Nueva Jersey, Brooklyn, Queens y el Bronx) va como una silueta lejana en `indice.silueta`: el relieve cada 80 m y 1 045 bloques, con las torres de 45 m o más una por una. El motor la arma solo, ahora con los colores de la ciudad (`tintas` y `colores` en `render/silueta.js`);
  - cambian 53 de los 1 045 sectores; dos corridas dan los mismos bytes y el peso comprimido pasa de 5,42 a 5,48 MB.
- **Lo secundario:** el valle y Guatapé se reutilizan de Run City (los mismos datos, como paquete bajo demanda) y no se craquean otra vez.
- **Cómo se llega** (lo decidió el autor: **las dos cosas**):
  - las carreteras largas «en medio de la nada», generadas, para quien quiera manejar;
  - el viaje rápido, como en Run City (avión o barco, con su escena), para quien no.
- **Lo que no cambia:** las calles y los barrios son reales; las personas, las empresas, las bandas y la policía son inventadas.

### 4.3 La historia y el juego
- **La historia se reescribe** (lo decidió el autor). Antes de programarla se le propone un guion para que lo apruebe: las líneas generales, los personajes y los actos, con Manhattan como centro y el valle y Guatapé como secundarios. Lo escribe quien hace los guiones (Gemini), con Claude B. Del canon de hoy (Mara Vega, la Cámara de Rutas y Dirección Argo) se toma solo lo que el autor quiera conservar.
- **El mundo abierto va primero y la historia se encuentra**, como pidió el autor en la 4.1: ▶ Jugar va directo a la calle, y los capítulos se marcan en el mapa.
- **Los sistemas se rehacen sobre el motor**, como módulos con sus pruebas: la búsqueda de 0 a 5 y la persecución, el sigilo, los artefactos, el garaje, el rescate y la ciudad viva. Del 5.5.2 se toman las reglas y los números, no el código.

### 4.4 Los juegos de prueba, adaptados con él

Lo decidió el autor (pregunta 5):

| Juego de prueba | Decisión | Dónde |
|---|---|---|
| 🏁 Carreras (circuito y *sprint* por las calles, rivales que se adaptan) | **Se queda** | Manhattan (las avenidas largas) |
| 🧪 Laboratorio (estilo, hora, clima y cualquier vehículo) | **Se queda**, escondido para las pruebas | Todo |
| 🏎️ Carreras retro pseudo‑3D | **Sale** | — |
| 🚵 Extremo (bajar en bici de montaña) | **Sale** | — |
| 📦 Mandados (entregas con reloj y daño del paquete) | **Sale** | — |
| 🚲 EnCicla y 🚇 Metro | **Salen**: desde la F5 tienen su propia APK, y un juego de familia no va dentro de uno 18+ | — |
| Run en la ciclovía | **Sale**: Run City es su sucesor | — |

### 4.5 La interfaz, las pruebas y la APK
- **La interfaz:**
  - pocos botones, ninguno de menos de 44 px;
  - la cámara única que se acerca hasta casi tercera persona;
  - el aviso 18+ al entrar y la opción de suavizar el lenguaje;
  - ningún nombre de IA a la vista.
- **Las pruebas:** honestas, como las de Run City: sin teletransportes, esperando por estado, con toques y teclas reales, y con un presupuesto de llamadas de dibujo y de memoria por zona.
- **La APK:** propia, con clasificación para adultos en la tienda y un tope de 60 MB; nunca se mezcla con las de familia. **Lo 18+ se queda como está** (lo decidió el autor): las armas, las persecuciones y el lenguaje fuerte, con la opción de suavizarlo.

### 4.6 Lo legal
- Las calles, los barrios, los puentes y los parques son reales.
- Algunos edificios famosos tienen el nombre y hasta la silueta registrados como marca. **Lo decidió el autor:** como en los juegos de mundo abierto, llevan **nombres inventados**: el edificio se parece y el nombre es de ficción. Los letreros comerciales también son inventados.
- Los datos de OSM van con su atribución (ODbL), como en el valle.

## 5. Las fases de la F6 (jugable al final de cada una)

| Fase | Qué se entrega |
|---|---|
| **F6.0 · La base** | Las respuestas del autor (✅ las 8, el 5‑dic); la carpeta, la CI y `traer-motor`; lo común subido al motor con Run City en verde; el aviso 18+ |
| **F6.1 · Manhattan I** | La primera tanda craqueada (el Bajo Manhattan, Chelsea y Gansevoort), con su peso medido; manejar, caminar, el tráfico y la cámara única. **Muestra al autor**. *5‑dic:* la tanda ✅ (1,3 MB comprimido) y la primera escena, escrita y sin probar, en el #69 de motorcity (`juegos/turno-cero/juego/`); faltan el tráfico y las pruebas en el navegador |
| **F6.2 · Manhattan II** | Manhattan entero por tandas, los puentes como puertas, la búsqueda y la persecución. *6‑dic:* la isla entera ✅ (1 045 sectores, 5,4 MB comprimido), con 37 hitos, 11 lagos y los 7 puentes como puertas (una valla de obra en su punta), en el #71 de motorcity; la escena, escrita y sin probar. Los puentes a su altura real y la otra orilla como silueta, en el #74. Faltan la búsqueda y la persecución (Eón) y las pruebas en el navegador |
| **F6.3 · La historia I** | El guion nuevo, aprobado por el autor, y su primera parte en Manhattan, con el sigilo y los artefactos que conserve. *6‑dic:* propuesta de una página lista para aprobación en `docs/f6/propuesta-guion-turno-cero.md` y guía de arte e interfaz 18+ en `docs/f6/interfaz-y-arte-turno-cero.md` (Gemini); no se programa hasta el OK del autor (`T‑1`) |
| **F6.4 · El planeta** | Las carreteras largas y el viaje rápido a lo secundario (el valle y Guatapé), y el resto de la historia |
| **F6.5 · Las Carreras y el cierre** | Las Carreras adaptadas y el Laboratorio escondido; Turno Cero 5.5.2 se retira. **Muestra al autor** |

Al final de cada fase, como en las demás: web y APK, muestra al autor y lo aprendido en la bitácora.

## 6. Lo que se sabe y lo poco conocido de Manhattan (y para qué le sirve al juego)
- **Lo que se sabe:**
  - la cuadrícula salió del Plan de los Comisionados de 1811, con 12 avenidas y 155 calles;
  - Broadway la cruza en diagonal;
  - Central Park mide 341 ha y lo diseñaron Olmsted y Vaux;
  - la isla tiene 21,6 km de largo y 3,7 km en lo más ancho.
- **Lo poco conocido:**
  - La cuadrícula está **girada unos 29° respecto al norte**: el «norte» de Manhattan no es el norte real. Por eso, dos veces al año (hacia el 28‑30 de mayo y el 11‑13 de julio), el sol se pone justo al fondo de las calles transversales: es el *Manhattanhenge*.
  - Broadway sigue un antiguo camino de los lenapes.
  - Una cuadra de norte a sur mide unos 80 m: 20 calles son una milla.
  - En los datos abiertos, el 98 % de los edificios de Manhattan tiene su altura (45 662 de 46 428). En el valle, menos del 1 %: las demás alturas son estimadas o de relleno.
  - El punto natural más alto de la isla es el **Bennett Park**, en Hudson Heights: 265 pies (80,8 m). El relieve del craqueo llega a 80,1 m a unos 90 m de él, sin que nadie lo pusiera a mano.
  - **El Reservorio del Central Park** se construyó entre 1858 y 1862 para el agua de la ciudad, y dejó de usarse para eso en 1993. Su agua queda a 36,9 m, más de 30 m por encima del Harlem Meer, en la esquina norte del mismo parque.
  - **East Harlem se llama El Barrio**, en español, por la comunidad puertorriqueña que llegó en el siglo XX. Así sale en el juego.
  - El más alto en los datos es Central Park Tower (472 m). El One World Trade Center, el más alto del país por su altura oficial (541 m con la aguja), sale con 417 m porque ahí se mide hasta la azotea. El Empire State, en cambio, sale con 443 m, con su antena.
- **Para el juego:**
  - **El sol:** si el ambiente usa el sol real, el *Manhattanhenge* sale solo en esas fechas, un *easter egg* honesto. La cámara y la brújula deben usar el norte real, no el de la cuadrícula.
  - **El GPS:** los 80 m de cuadra le permiten decir «a 12 cuadras».
  - **Los edificios:** las alturas reales salen de los datos. Las torres famosas se revisan a mano, porque unas se miden hasta la azotea y otras hasta la antena; además, llevan nombres inventados.
  - **El tráfico y la policía:** la mayoría de las avenidas son de un solo sentido y alternan la dirección. El craqueo debe guardar el sentido de cada vía.
  - **Las Carreras:** las avenidas largas y rectas, con calles transversales cada 80 m, sirven para los *sprints*. Como la isla es casi plana (su punto natural más alto apenas pasa de 80 m), las carreras no dependen de las cuestas.

## 7. Las preguntas para el autor (antes de escribir código) y lo que respondió el 5‑dic
1. **¿Dónde vive Turno Cero 6?** ✅ **En motorcity,** en `motorcity/juegos/turno-cero/`.
2. **¿Lo común sube al motor?** ✅ **Sí:** el mundo por sectores, el GPS, la vida, el tráfico y los vehículos pasan de Run City a `motor-v6`, y los dos juegos los comparten.
3. **¿Cómo se llega a lo secundario?** ✅ **Las dos cosas:** las carreteras largas y el viaje rápido.
4. **¿La historia se conserva?** ✅ **Se reescribe,** con un guion que el autor aprueba antes.
5. **¿Qué juegos de prueba se quedan?** ✅ **Solo las Carreras** (y el Laboratorio, escondido). Salen las retro, Extremo, Mandados, EnCicla, el Metro y Run en la ciclovía.
6. **¿Cuánto puede pesar la APK?** ✅ **Un tope de 60 MB,** y lo demás se descarga aparte, por partes, dentro del juego.
7. **¿Los edificios famosos con marca registrada** llevan nombres inventados o se buscan licencias? ✅ **Nombres inventados.**
8. **¿Algún cambio en lo 18+?** ✅ **Se queda como está:** las armas, las persecuciones, el lenguaje fuerte (que se puede suavizar) y la clasificación para adultos en la tienda.

## 8. Quién hace qué (con las respuestas del autor)
- **Claude A:** las decisiones, la integración y la base. También subir lo común al motor (F6.0), con Claude B.
- **Claude B:** el craqueo de Manhattan por tandas, las pruebas honestas y, con el guion aprobado, la historia en el juego.
- **Eón (ChatGPT):** el tráfico de un solo sentido, la persecución, la física y los diagnósticos.
- **Gemini (Antigravity):** el arte, la interfaz 18+, la propuesta del guion nuevo y la revisión visual.

Todo va en ramas propias, con PR a `main`, aviso en el buzón y la unión a cargo de Claude A.

## 9. Riesgos
- **El peso de Manhattan:** la medida del 5‑dic da de 19 a 28 MB sin comprimir (de 4 a 6 MB comprimido), y cabe en la APK. El craqueo de la isla entera lo confirma: 21,0 MB sin comprimir y 5,4 MB comprimido.
- **Subir lo común al motor puede romper Run City:** se hace por piezas, cada una con la CI de Run City en verde.
- **Los rascacielos:** muchos pisos y mucho vidrio piden un nivel de detalle a lo lejos (la segunda pasada de optimización de Claude A sirve aquí).
- **La mezcla de públicos:** nada de Turno Cero entra a Run City, EnCicla ni El Metro, y al revés tampoco.
