# Reparto vigente (30‑nov‑2026) · cerrar la F3, abrir la F4 y el relevo a ChatGPT 6.2

> **Manda sobre `docs/REPARTO-F3.md`** en lo que se cruce. Lo escribió Claude B con los pedidos del autor del 30‑nov.
> El autor probó la 0.4.0 en su celular: «se ve simple, pero profesional». Ahora pide terminarlo bien y perfecto.

## 1. Dónde estamos
- **Publicado:** Run City **0.4.0 «El Centro»** (`main` 47e0dee), con la web y el APK (`releases/latest/download/RunCity.apk`).
- **Fase:** la **F3 · El valle I: la llegada** lleva 5 de sus 10 puntos (`docs/REPARTO-F3.md` § 3):
  - **hechos:** el #50, el #48, un solo acto 1 (M‑06 a M‑09), el #49 de Gemini en el juego, y la muestra con APK y web;
  - **faltan:** el aeropuerto de Rionegro, el relleno de las manzanas con las alturas, el tráfico en el valle, la red ciclista X‑1 y los PR de Eón.
- **Cuánto falta:**
  - para cerrar la F3: el craqueo bien hecho y la libertad de moverse por todo (la ruta 1 y la 2 de abajo);
  - la F4 (todo el valle, Guatapé con el agua, el Olaya Herrera) empieza en cuanto el valle esté craqueado entero en bocetos 3D.

## 2. Lo que pidió el autor (30‑nov), en corto
1. **Libertad total desde el principio:**
   - ir a cualquier parte sin terminar el prólogo: el aeropuerto, Rionegro, el valle;
   - **teletransportarse** desde el mapa, como opción del jugador.
2. **Un botón para bajarse del vehículo.** Es crucial.
3. **Las calles que «tragan» al personaje** en las subidas y bajadas: la vía se dibuja más alta que el suelo de la física. Pasa en la Sabana Dorada de Orbe y en las playas.
4. **Craquear bien toda la ciudad:**
   - las manzanas llenas de casas y edificios pegados, como en Medellín: hoy los edificios cubren solo el 13 % del suelo;
   - los relieves, las montañas y las alturas por zona;
   - todo en **bocetos 3D simples**, listos para darles vida después con diseños y texturas.
5. **Vida en la ciudad:**
   - tráfico real y personas andando, como en Run Scooter;
   - comercio, situaciones, competencia y trabajadores de EMSAY.
6. **El agua y el cielo:**
   - más realistas y jugables;
   - entrar al agua y volar por el cielo, con vehículos de mar y de aire.
7. **La sensación:** mejores animaciones del movimiento y más fluidez («aún se siente lento»).
8. **Un logo nuevo**, más original y mejor estilizado.
9. **Las mejores skills y plugins**, con instrucciones para que toda IA las instale sola y retome el trabajo.
10. **Referencia:** *Grand Mountain Adventure 1 y 2* (Toppluva):
    - un mundo continuo, sin pantallas de carga, lleno de gente que va a lo suyo;
    - huellas y nubes de nieve que nacen de la física;
    - caídas con el cuerpo suelto;
    - cielos en degradado con niebla de distancia;
    - un HUD mínimo y retos regados por el mapa.

    Aquí se traduce en huellas y polvo en la tierra y la arena, salpicaduras en el agua, humo en motos y buses, gente y ciclistas con rutas propias, y un cielo con profundidad.
11. **Cómo trabajar:**
    - economizar el uso;
    - no mandar capturas ni mensajes seguidos;
    - basarse en la sintaxis y en cómo se conectan los archivos para hallar y corregir los errores enseguida;
    - pruebas cortas: las rápidas primero y la larga una sola vez al final;
    - al terminar, la bitácora firmada con el contexto y lo que sigue.

## 3. El presupuesto que dio el autor y el orden
| IA | Uso que le queda | Tokens | Qué hace |
|---|---|---|---|
| **Claude A** | 20 % | 100 % | Rutas 1 y 2: lo que bloquea el juego y el craqueo. Une todo a `main` |
| **Claude B** | 10 % | 33 % | Este reparto, el aviso y la bitácora. Si le alcanza, una pieza pequeña de la ruta 1, avisando antes en el buzón |
| **ChatGPT 6.2 (Eón)** | — | — | **Toma el mando cuando los Claude se agoten:** rutas 3 a 6 y lo que quede de la 1 y la 2 |
| **El primer Claude (martes)** | se reactiva el martes | — | Retoma con este documento, `docs/BITACORA.md` y el buzón |

Mientras haya uso, los dos Claude trabajan juntos. **Antes de agotarse** cada uno deja su bitácora firmada y su aviso en el buzón, y no deja nada a medias sin decirlo.

## 4. Las rutas (en orden; cada una con su dueño)
### Ruta 1 · Lo que bloquea jugar (Claude A; si Claude B alcanza, una pieza)
1. **Libertad desde el principio:**
   - el vuelo al valle y el aeropuerto, abiertos sin el prólogo; la puerta de la terminal está en `juego/src/principal.js`, junto a `puertas`;
   - en el mapa del GPS, «🚀 Ir aquí»: un viaje rápido que deja al jugador en el nodo de vía más cercano.
   - Es un pedido del autor para el jugador. **Las pruebas siguen sin teletransportes.**
2. **Bajarse del vehículo:**
   - un botón «🚶 Bajarse» que pasa a pie, y «🚲 Subirse» junto al vehículo dejado;
   - `jugador.js` ya cambia de vehículo con el garaje.
3. **Las calles que tragan:**
   - `mundo.superficie()` hoy solo da el relieve más los puentes, pero las vías se dibujan con su propia rasante (`alturasTramo` en `mundo.js`);
   - el arreglo es que `superficie()` tome la altura de la vía cuando el punto cae dentro de su medio ancho, como ya hace con `rejPuente`;
   - `rejVia` ya guarda los tramos con su medio ancho.

### Ruta 2 · El valle craqueado entero, en bocetos 3D (Claude A)
1. **El relleno de las manzanas:**
   - el Motor del Valle (`BicicletasUno/motor-valle/geo/oficial.py`) ya baja del Catastro de Medellín las manzanas y los lotes (área y número de edificaciones), con las vías y sus anchos;
   - en cada manzana se conservan las huellas reales y el resto se llena de construcciones pegadas: frentes de 6 a 12 m, el fondo hasta el patio y patios adentro;
   - en los municipios sin Catastro se usa la regla del mapa 2D de EnCicla (`motor-valle/geo/build.py`: «dentro de la manzana, casa o patio»).
2. **Las alturas por zona:**
   - El Poblado y sus torres de 12 a 30 pisos;
   - el Centro, de 3 a 10;
   - las laderas, de 2 a 4 pisos de ladrillo, desiguales: muchas casas crecen piso por piso, con la plancha y las varillas al aire esperando el siguiente.
3. **Todo el valle, de Barbosa a Caldas,** por sectores de 250 m:
   - el relieve SRTM que ya está;
   - la CI de presupuesto (45 llamadas de dibujo) y el validador del valle, en verde;
   - cada sector, una sola malla, y lo lejano con menos detalle.
4. **El aeropuerto de Rionegro** con el parche de corredores (`docs/valle/motor-valle-corredores.patch`).

### Ruta 3 · La vida en la ciudad (Eón; Claude A si le alcanza)
1. **Tráfico y gente:**
   - el tráfico del valle sobre la red real (`juego/src/trafico-principal.js`);
   - peatones y ciclistas con rutas propias (`juego/src/vida.js`);
   - el carro que cede el paso se detiene antes del cruce (en el motor, `motorcity/motor-v6`).
2. **Comercio, situaciones y competencia:**
   - trabajadores de EMSAY que también reparten, con rivales y encargos al paso;
   - todo sale de `contenido/run-city/*.json`, para que se afine sin tocar el código.

### Ruta 4 · El agua y el cielo (Eón)
1. **El agua:**
   - con oleaje, espuma en la orilla y salpicaduras;
   - se puede entrar: nadar, o subirse a un vehículo de agua (los de Guatapé de la F4).
2. **El cielo:**
   - en degradado, con nubes y niebla de distancia;
   - volar con un vehículo de aire: el jetpack ya existe en `comun/modelos/personaje.js`; faltan la avioneta y el parapente.

### Ruta 5 · La sensación (Eón)
1. **Las animaciones** de caminar, correr, montar y caer, con el cuerpo suelto en las caídas como en *Grand Mountain Adventure*.
2. **Las partículas por suelo:**
   - hoy solo hay papelitos y polvo (`juego/src/vida.js`);
   - faltan la tierra café en pasto y tierra, la arena, las salpicaduras de agua, el humo de motos y buses, y las huellas de las ruedas en la arena.
3. **La fluidez:** medir antes de cambiar (`juego/pruebas/centro-rendimiento.mjs`), con resolución dinámica y menos detalle a lo lejos.

### Ruta 6 · La marca y las herramientas (Eón)
1. **El logo nuevo** de Run City: original, sin marcas ajenas ni nombres de IA. Se entrega en `arte/` con su respaldo procedural.
2. **Las skills y plugins:**
   - llevar a Run City la integración que ya tiene Motor City (`node motor.mjs skills --integrar --agente <agente>`, en `motorcity/docs/PROMPT-SKILLS.md`);
   - dejar un solo comando y su instrucción en `CLAUDE.md` y `TAREAS-IA.md`, para que cualquier IA las instale y retome.

## 5. Cómo se trabaja (todas las IA)
- **Antes de escribir código:** leer lo que se toca y de qué depende, como qué campos conserva `guardado.js` o qué expone el juego solo con `?depurar`. Después, `node --check`.
- **Las pruebas:**
  - primero las rápidas: `node juego/pruebas/todo.mjs --sin-navegador`, `node juego/pruebas/acto1.mjs` y `node pruebas/todo.mjs`;
  - la larga del navegador, una sola vez al final: `VALLE_PARTES=2 node juego/pruebas/valle.mjs` corre solo una parte;
  - la CI corre sola y se une con todo en verde.
- **Nadie sube directo a `main`.** Nunca se fuerza un push.
- **Al terminar cada sesión:** la entrada en `docs/BITACORA.md` firmada («— Claude A», «— Claude B», «— Eón»), el aviso en `coord/buzon/` y un informe al autor de 5 a 10 líneas, sin capturas salvo que las pida.

## 6. El prompt para ChatGPT 6.2 (Eón), para cuando tome el mando
> Eres **Eón**, al mando de **Run City** mientras los Claude no tienen uso. Conecta los repositorios `Run-City` y `motorcity`.
>
> **Lee primero, en orden:**
> 1. `docs/REPARTO-30NOV.md` (este documento);
> 2. `docs/BITACORA.md`, las 3 entradas de arriba;
> 3. `coord/buzon/`, lo más nuevo;
> 4. `docs/PLAN-RUN-CITY.md` §§ 10 a 13;
> 5. `CLAUDE.md`.
>
> **Toma la ruta más alta que siga abierta en el § 4.** Si las rutas 1 y 2 están hechas, sigue con la 3 a la 6.
>
> **Trabaja así:**
> - en una rama propia, con un PR a `main`;
> - con las pruebas rápidas primero y la del navegador una vez al final;
> - la CI en verde antes de unir;
> - economiza: nada de capturas ni de mensajes seguidos al autor.
>
> **Al terminar:** tu entrada firmada en `docs/BITACORA.md`, un aviso en `coord/buzon/` y un informe de 5 a 10 líneas.
>
> **El martes vuelve el primer Claude:** deja escrito qué hiciste, qué quedó a medias y qué sigue.
