# F6 · Turno Cero sobre Motor City 6 · el plano de la fase

> **Estado:** propuesta de Claude B (5‑dic‑2026), **sin código**. El relevo del 5‑dic pide abrir la F6 y consultarla con el autor antes de escribir código. Las preguntas están en el § 7: hasta que el autor responda, nada de esto se programa.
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
- **El juego:** en `motorcity/juegos/turno-cero/`, sobre `motorcity/motor-v6`. Turno Cero 5.5.2 queda tal cual hasta que el nuevo lo iguale, y después se retira (**pregunta 1**).
- **Lo común sube al motor antes de empezar.** Turno Cero necesita varias cosas que hoy viven en el juego de Run City (`Run-City/juego/src`):
  - el mundo por sectores del formato 2 y su liberación por distancia;
  - el GPS con «🚀 Ir aquí»;
  - la vida de la ciudad y el tráfico principal;
  - el jugador con sus vehículos (bajarse y subirse, la lancha y la avioneta).

  La propuesta es subir esas piezas a `motor-v6/src` y que Run City y Turno Cero las traigan con `traer-motor.mjs`: un motor, no una copia por juego (R8). Ese paso cambia Run City, así que se hace con Claude A y con las pruebas de Run City en verde (**pregunta 2**).

### 4.2 El mundo: Manhattan primero
- **Manhattan con todo el detalle**, craqueado de datos abiertos (OSM y Overture, más el relieve) con la tubería del valle (`mundo/tuberia/valle/craquear.py` y `rellenar.py`), en sectores de 250 m del formato 2. Se craquea por tandas:
  1. el Bajo Manhattan, Chelsea y Gansevoort (el acto I);
  2. el Lower East Side y el East River (el acto II);
  3. Midtown;
  4. el norte, hasta el puente George Washington.
- **El peso:** son unos 59 km² de tierra, cerca de 950 sectores. Si se parecen a los del valle (unos 40 KB cada uno), serían de 40 a 95 MB sin comprimir. Se mide con la primera tanda antes de seguir: el peso de la APK es la **pregunta 6**.
- **Lo secundario:** el valle y Guatapé se reutilizan de Run City (los mismos datos, como paquete bajo demanda) y no se craquean otra vez.
- **Cómo se llega:** queda por decidir entre el planeta de carreteras largas de hoy o los viajes en avión de Run City (**pregunta 3**).
- **Lo que no cambia:** las calles y los barrios son reales; las personas, las empresas, las bandas y la policía son inventadas.

### 4.3 La historia y el juego
- **El canon se conserva:** Mara Vega, los cinco actos y los tres finales. Se ajusta a Manhattan como centro: los actos I y II, y el regreso final, pasan allá (**pregunta 4**).
- **El mundo abierto va primero y la historia se encuentra**, como pidió el autor en la 4.1: ▶ Jugar va directo a la calle, y los capítulos se marcan en el mapa.
- **Los sistemas se rehacen sobre el motor**, como módulos con sus pruebas: la búsqueda de 0 a 5 y la persecución, el sigilo, los artefactos, el garaje, el rescate y la ciudad viva. Del 5.5.2 se toman las reglas y los números, no el código.

### 4.4 Los juegos de prueba, adaptados con él

| Juego de prueba | Propuesta | Dónde |
|---|---|---|
| 🏁 Carreras (circuito y *sprint* por las calles, rivales que se adaptan) | **Se queda** | Manhattan (las avenidas largas) |
| 🏎️ Carreras retro pseudo‑3D | **Se queda**, como modo propio | Su pista |
| 🚵 Extremo (bajar en bici de montaña) | **Se queda** | El valle: Manhattan es casi plano (su punto natural más alto apenas pasa de 80 m) |
| 📦 Mandados (entregas con reloj y daño del paquete) | **Se queda**, como los encargos de Turno Cero | Manhattan |
| 🧪 Laboratorio (estilo, hora, clima y cualquier vehículo) | **Se queda**, escondido para las pruebas | Todo |
| 🚲 EnCicla y 🚇 Metro | **Salen**: desde la F5 tienen su propia APK, y un juego de familia no va dentro de uno 18+ | — |
| Run en la ciclovía | **Sale**: Run City es su sucesor | — |

La lista final es la **pregunta 5**.

### 4.5 La interfaz, las pruebas y la APK
- **La interfaz:**
  - pocos botones, ninguno de menos de 44 px;
  - la cámara única que se acerca hasta casi tercera persona;
  - el aviso 18+ al entrar y la opción de suavizar el lenguaje;
  - ningún nombre de IA a la vista.
- **Las pruebas:** honestas, como las de Run City: sin teletransportes, esperando por estado, con toques y teclas reales, y con un presupuesto de llamadas de dibujo y de memoria por zona.
- **La APK:** propia y con clasificación para adultos en la tienda; nunca se mezcla con las de familia.

### 4.6 Lo legal
- Las calles, los barrios, los puentes y los parques son reales.
- Algunos edificios famosos tienen el nombre y hasta la silueta registrados como marca. Los juegos de mundo abierto suelen cambiarles el nombre. La propuesta es usar nombres inventados para los edificios con marca y para todo letrero comercial, salvo que haya licencia (**pregunta 7**).
- Los datos de OSM van con su atribución (ODbL), como en el valle.

## 5. Las fases de la F6 (jugable al final de cada una)

| Fase | Qué se entrega |
|---|---|
| **F6.0 · La base** | Las respuestas del autor; la carpeta, la CI y `traer-motor`; lo común subido al motor con Run City en verde; el aviso 18+ |
| **F6.1 · Manhattan I** | La primera tanda craqueada (el Bajo Manhattan, Chelsea y Gansevoort), con su peso medido; manejar, caminar, el tráfico y la cámara única. **Muestra al autor** |
| **F6.2 · Manhattan II** | Manhattan entero por tandas, los puentes como puertas, la búsqueda y la persecución |
| **F6.3 · La historia I** | Los actos I y II en Manhattan, con sus decisiones, el sigilo y los artefactos |
| **F6.4 · El planeta** | El viaje a lo secundario (el valle y Guatapé), los actos III a V y los tres finales |
| **F6.5 · Los juegos de prueba** | Carreras, retro, Extremo, Mandados y Laboratorio, adaptados; Turno Cero 5.5.2 se retira. **Muestra al autor** |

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
- **Para el juego:**
  - **El sol:** si el ambiente usa el sol real, el *Manhattanhenge* sale solo en esas fechas, un *easter egg* honesto. La cámara y la brújula deben usar el norte real, no el de la cuadrícula.
  - **El GPS:** los 80 m de cuadra le permiten decir «a 12 cuadras».
  - **El tráfico y la policía:** la mayoría de las avenidas son de un solo sentido y alternan la dirección. El craqueo debe guardar el sentido de cada vía.
  - **Extremo:** como la isla es casi plana, este juego de prueba se queda en el valle.

## 7. Las preguntas para el autor (antes de escribir código)
1. **¿Dónde vive Turno Cero 6?** En `motorcity/juegos/turno-cero/`, como dice el plano (recomendado), o en un repositorio propio como Run-City.
2. **¿Lo común sube al motor?** El mundo por sectores, el GPS, la vida, el tráfico y los vehículos pasarían de Run City a `motor-v6`, para que los dos juegos los compartan (recomendado: es el motor único).
3. **¿Cómo se llega a lo secundario?** Con el planeta de carreteras largas de hoy (la Ruta del Atlántico y las demás) o con viajes, como en Run City (avión y barco, con su escena).
4. **¿La historia se conserva?** Mara Vega, los cinco actos y los tres finales, ajustados a Manhattan como centro (recomendado), o se reescribe.
5. **¿Qué juegos de prueba se quedan?** La propuesta: Carreras, retro, Extremo, Mandados y Laboratorio. EnCicla, el Metro y Run en la ciclovía salen.
6. **¿Cuánto puede pesar la APK?** Manhattan entero, más lo secundario bajo demanda. Va de la mano de la pregunta de Claude A sobre el tope de 60 MB.
7. **¿Los edificios famosos con marca registrada** llevan nombres inventados (recomendado) o se buscan licencias?
8. **¿Algún cambio en lo 18+?** Las armas, las persecuciones, el lenguaje fuerte (que se puede suavizar) y la clasificación para adultos en la tienda.

## 8. Quién hace qué (propuesta, cuando el autor responda)
- **Claude A:** las decisiones, la integración y la base. También subir lo común al motor (F6.0), con Claude B.
- **Claude B:** el craqueo de Manhattan por tandas, las pruebas honestas y la historia en el juego.
- **Eón (ChatGPT):** el tráfico de un solo sentido, la persecución, la física y los diagnósticos.
- **Gemini (Antigravity):** el arte, la interfaz 18+, los guiones de los actos y la revisión visual.

Todo va en ramas propias, con PR a `main`, aviso en el buzón y la unión a cargo de Claude A.

## 9. Riesgos
- **El peso de Manhattan:** se mide con la primera tanda antes de craquear el resto.
- **Subir lo común al motor puede romper Run City:** se hace por piezas, cada una con la CI de Run City en verde.
- **Los rascacielos:** muchos pisos y mucho vidrio piden un nivel de detalle a lo lejos (la segunda pasada de optimización de Claude A sirve aquí).
- **La mezcla de públicos:** nada de Turno Cero entra a Run City, EnCicla ni El Metro, y al revés tampoco.
