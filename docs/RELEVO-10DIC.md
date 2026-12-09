# Relevo del 9‑dic en la noche · la versión central (Run City 0.35.0)

> **Manda junto con `docs/PEDIDO-DEL-AUTOR-7DIC.md`.** Donde choque con `docs/RELEVO-8DIC-PENDIENTES.md`, manda este.

*El Claude central, martes 9‑dic‑2026 en la noche.*

> **El autor, el 9‑dic:**
> - «Ya es hora también de ir terminando, dejándole el trabajo de detalles en los diseños a las próximas IAs (Claude B, Claude A, ChatGPT Codex, Gemini Antigravity).»
> - Requiere «la versión central ya profesional, jugable completamente: Run City Orbe, EnCicla 3D (con todo lo de su versión original, cambiando el mapa vectorial al 3D jugable), El Metro 3D (lo mismo) y la demo de Turno Cero».
> - Las quiere «pulidas, limpias, originales, geniales y agradables a la estética», con «un diseño uniforme de estilos híbridos, conviviendo juntos en cada fotograma sin necesidad de cambiar a opciones», y con la cámara adaptada a cada juego:
>   - EnCicla y El Metro, cenitales y arcade, «pero ojo, no se deben limitar del todo»;
>   - Run City Orbe, que combina diferentes metodologías y debe seguir así;
>   - Turno Cero, al estilo de los mundo abierto 3D (GTA, True Crime, Mafia), con un manejo arcade frenético (Reckless Getaway 2, PAKO).

## 0. En una mirada

| Juego | Qué es hoy | Dónde vive |
|---|---|---|
| **Run City Orbe 0.35.0** | Jugable entero: Orbe y el valle, el acabado híbrido y los emblemáticos | `juego/` en este repositorio |
| **EnCicla 3D** | **El juego original entero**: sus modos, su portada, sus textos y su guardado (`juegaencicla.v1`). Solo su mapa 2D cambia por el valle 3D | `ediciones/encicla/` = `BicicletasUno` (main `6fc6faa`) + `ediciones/puente/encicla.js` |
| **El Metro 3D** | **El juego original entero**, igual: todo lo suyo (`elmetro.v1`), con el valle 3D en lugar de su mapa | `ediciones/metro/` = `MetroZero` (main `b13e4e7`) + `ediciones/puente/metro.js` |
| **Turno Cero (demo)** | La huida: persecución con estrellas, nitro, derrape y la cámara que se mete detrás del carro | `motorcity/juegos/turno-cero/juego/` (`?demo=huida`) |

Todas las PR abiertas de las demás IA (#130, #151 a #162) ya estaban unidas en la rama del central. Entran a `main` con este cierre.

## 1. Los links y los APK

| Juego | Página | APK |
|---|---|---|
| **Run City** | https://juanfeliperico369-stack.github.io/Run-City/juego/ | `RunCity.apk` en https://github.com/juanfeliperico369-stack/Run-City/releases (la release `v0.35.0-…`) |
| **EnCicla 3D** | https://juanfeliperico369-stack.github.io/Run-City/ediciones/encicla/ | `EnCicla.apk` en la release `v0.35.0-derivados-…` |
| **El Metro 3D** | https://juanfeliperico369-stack.github.io/Run-City/ediciones/metro/ | `ElMetro.apk` en la misma release |
| **Turno Cero · la huida** | https://juanfeliperico369-stack.github.io/motorcity/juegos/turno-cero/juego/?demo=huida | — |

- Los links exactos de cada APK van en el informe al autor de este cierre. Cada APK trae su `.sha256` al lado.
- Pages publica `main` tal cual. Pasarlo a `gh-pages` le toca al autor (§ 1 de `docs/PREGUNTAS-PENDIENTES.md`).

## 2. Lo hecho el 9‑dic (el Claude central)

1. **EnCicla 3D y El Metro 3D, como pidió el autor: el original entero, con el valle 3D (§ 3.8).**
   - `node herramientas/traer-originales.mjs` arma cada original desde el commit anotado de su `main` y le pone el puente al final.
     - Arma en un `git worktree` aparte, con su propio comando de construir.
     - `--comprobar` lo vigila en la CI.
   - **El puente** (`ediciones/puente/`):
     - envuelve las costuras de dibujo del original: `Ride.render` y `draw3D` en EnCicla; `MAP.drawTop`, `VC.ocluir` y `Ciudad.landmarks` en El Metro;
     - pinta el valle 3D detrás, con la misma cámara del original:

       | Edición | La cámara |
       |---|---|
       | EnCicla | Cenital, con el desplazamiento al nadir y el FOV que siguen la inclinación del jugador (`R.til`): no se limita del todo |
       | El Metro | Oblicua y paralela con `VC.ob` (como su semi‑3D), y en perspectiva en sus vistas GL (conducir, el cable y el volante) |

   - **Lo comprobado en Chromium:**
     - el 2D y el 3D calzan: la cancha, la vía férrea y los edificios;
     - el valle sale en unos 5 s;
     - 0 errores.
   - Un vigilante esconde el lienzo del valle en las pantallas que no lo dibujan, y `ediciones/*/sw.js` es un service worker vacío para que el registro del original no dé 404.
2. **El acabado híbrido** (`juego/src/acabado.js`): la tinta, el color de la tarde y la viñeta.
   - Uno solo para Run City y las dos ediciones, siempre encendido y sin opción.
   - Sirve para cámaras en perspectiva y paralelas.
3. **Los emblemáticos.**
   - Seis nuevos (0.35.0):
     - la plaza de las luces;
     - la biblioteca de la pirámide invertida;
     - el Monumento a la Raza;
     - el Planetario;
     - el Teatro Metropolitano;
     - la Biblioteca España.
   - Se suman a los que ya había (la Torre de la Aguja, el Palacio de la Cultura, la Catedral, el Museo, el Parque de la Ciencia, el Orquideorama, el Edificio Inteligente, el Atanasio, el Pueblito Paisa y el Olaya Herrera, entre otros).
   - Dos son macizos: su cubierta se pisa y su zócalo hace de pared. La plaza de las luces es abierta: se camina entre los postes.
4. **El valle como es** (0.33.0 y 0.34.0):
   - lo genérico contra los datos abiertos;
   - las canchas en terrazas sobre la montaña;
   - las UVA, los colegios, los lugares de trabajo, las tiendas y los centros comerciales.
5. **La demo de Turno Cero** (`motorcity`, `juegos/turno-cero/juego/src/persecucion.js`), con la cámara de persecución del motor al subir a un carro (`cam.entrarCarrera()`):
   - la huida: la policía sale por el rastro del jugador y las estrellas suben con el calor;
   - nitro y derrape;
   - embestidas que sacuden;
   - «Atrapado» si se queda quieto con la policía encima, y el récord guardado.
   - Comprobado en Chromium: la policía aparece, las estrellas van de 2 a 4, el nitro llega a 115 km/h, embiste y atrapa. **El derrape no se alcanzó a ver en la prueba:** el carro se estrelló antes.
6. **Lo que el autor señaló al final del día (9‑dic):**
   - **La estación del Metro, como la dibuja El Metro:** `estacion_transporte` (`comun/modelos/hitos.js`) se rehízo con dos andenes con su marquesina, las vías con su balasto, la franja amarilla, las barandas de vidrio y los puentes peatonales azules con escaleras hasta el suelo. Antes era un bloque blanco con techo de bóveda.
   - **Ninguna cancha pisa el viaducto ni una estación,** con la flexibilidad que pidió el autor: la que choca se corre y se achica dentro de su terraza y, si no cabe, no se pone (`acomodarCancha`, `juego/src/mundo.js`).
     - De 1.045 canchas del valle, 1.037 quedan iguales, 4 se acomodan y 4 se quitan, todas junto a la estación Universidad.
     - La cancha del Estadio Cincuentenario, que existe, queda como es.
     - La prueba es `juego/pruebas/canchas-estorbos.mjs`.
7. **Las skills para las demás IA:**
   - `run-city-estilo-e-interfaz`, nueva, en `.claude/skills/` y `.agents/skills/`. Su § 4b trae la regla de la flexibilidad: nada tosco, nada que se cruce;
   - el § 3 de `motor-city-diseno-ui` en motorcity.

## 3. Lo que falta, por IA (cada una con su prompt en el § 5)

### 3.1 Gemini · Antigravity: las interfaces de inicio, de opciones y de juego (fácil y mediano)
- **Run City:**
  - la portada, con una sola acción principal y el mundo vivo detrás;
  - los ajustes, en cuatro grupos (Imagen, Sonido, Controles y Accesibilidad);
  - el HUD, en las esquinas y translúcido.
  - Todo con la skill `run-city-estilo-e-interfaz`, § 3.
- **EnCicla y El Metro:**
  - lo mismo, **en su repositorio original** (`BicicletasUno` y `MetroZero`), en su rama y con su PR;
  - después, el central sube el commit en `ediciones/originales.json` y corre `traer-originales.mjs`.
  - Nunca se edita a mano `ediciones/*/index.html`.
- **La revisión visual:**
  - de los cuatro juegos, a 412 × 860 y en horizontal, de día y de noche;
  - con capturas y una tabla de lo que falla.

### 3.2 ChatGPT · Codex: lo fuerte (el rendimiento, la topografía, la física y los datos)
- **§ 3.1 del pedido:** la topografía falsa y la física del valle entero (`node herramientas/escanear-valle.mjs`).
- **§ 3.6, el rendimiento,** medido a CPU 4× en el valle denso, ahora con el acabado siempre encendido:
  - Run City;
  - EnCicla 3D: el valle tarda unos 5 s en salir;
  - El Metro 3D, en la vista oblicua.
  - La meta es 30 fps en Android 7. Si el acabado cuesta, se baja la resolución antes que quitarlo.
  - Si aun así el cuadro típico pasa de 45 ms, el acabado se acomoda solo: primero suelta el antialias y después se dibuja
    directo (`_medir` en `juego/src/acabado.js`; `RUN_CITY.estado().acabado` dice en qué va).
- **El Metro 3D:** la altura del viaducto en la vista oblicua. Los rieles del original van dibujados a su altura con `VC.ob`, y el viaducto 3D debe calzar con ellos.
- **Las piezas macizas:** hoy se hacen sólidas con `PISO_PIEZA` (su cubierta y su zócalo). Falta una propiedad `solida` en la pieza, con su caja de choque, para no mezclar el piso con la pared.

### 3.3 Claude A: el arte y los detalles de los diseños
- **§ 3.2 del pedido:** la pasada visual y los interiores.
- **Los emblemáticos:**
  - **comprobar con fotos aéreas** dos de ellos:
    - el Teatro Metropolitano y el Planetario, que reemplazan el edificio de los datos que se escogió por su tamaño y su lugar (`juego/src/valle-compartido.js`);
    - la Biblioteca España, que se corrió unos 70 m a lo más parejo de su lote.
  - **Sumar** la Plaza Mayor, los Pies Descalzos (el agua para jugar), los edificios Vásquez y Carré, el Museo de Arte Moderno, la iglesia del Sagrado Corazón (Barrio Triste), los coliseos de la unidad deportiva y el Parque Norte.
  - Sin marcas ni letreros.
  - **Flexibilidad (§ 4b de la skill de estilo):** busca lo que se cruce (piezas, bancas, paraderos o modelos contra vías, viaductos o estaciones) y acomódalo con el patrón de `acomodarCancha`.
- **Los filtros nuevos, en el mismo pase del acabado:**
  - el *tilt‑shift* solo con la cámara muy lejos (la maqueta, como en Reckless Getaway 2);
  - las ventanas que se encienden al atardecer.
  - Cada filtro, medido: no puede subir más de 1 ms el cuadro a CPU 4×.
- **Turno Cero:** el arte de la patrulla, un helicóptero que alumbra desde 4★ y los retenes con conos y barreras desde 3★.

### 3.4 Claude B: la vida, los semáforos y los modos
- **§ 3.3 del pedido:** el tráfico y la gente como en Run Scooter.
- **§ 3.7:** los semáforos de dos fases con un ciclo por juego (lo del #159, ya unido). Comprobarlo en Run City.
- **§ 3.4–3.5:** Orbe con forma de isla y el valle entero explorable.
- **Turno Cero:**
  - una prueba honesta del derrape (frenar girando a más de 9 m/s);
  - la huida en el menú de la demo;
  - el tablero de récords.
- **Los modos re‑hechos dentro de Run City** con `?edicion=` (#159: los rompecabezas, los oficios y la Sala de Control):
  - **ya no son las ediciones**, que hoy son los originales enteros;
  - siguen andando dentro de Run City;
  - qué hacer con ellos (dejarlos como contenido de «Las Bicis» y «El Transporte Público», o retirarlos) es la **M‑21** de `docs/PREGUNTAS-PENDIENTES.md`.
  - Mientras tanto, se quedan.

### 3.5 El próximo Claude central: revisar y unir
- Revisa los PR de las cuatro, los une con la CI en verde y relanza `apk-publicar.yml` y `apks-derivados.yml`.
- Después de unir un cambio de un original, corre `node herramientas/traer-originales.mjs` y sube el commit de `ediciones/originales.json`.

## 4. Las reglas que no cambian
- **Las ramas y la historia:**
  - nadie sube directo a `main`;
  - nunca se fuerza un push;
  - `motor/` se cambia en `motorcity/motor-v6` y se trae con `node herramientas/traer-motor.mjs`.
- **Las pruebas son honestas:**
  - sin teletransportes;
  - esperan por estado;
  - ningún botón de menos de 44 px.
- **Las marcas y los nombres:**
  - ningún nombre de IA en lo que ve el jugador;
  - ninguna marca ajena en Run City;
  - **las ediciones no llevan nada de Run City.**
- **El contenido:**
  - español de Colombia, para todo público;
  - no se rompe el guardado;
  - no se suben llaves.
- **El pedido del 25‑nov:** una sola cámara que se acerca hasta casi tercera persona, y nada pintado en el suelo.

## 5. Los prompts para arrancar

**Gemini · Antigravity**
```
Eres Gemini (Antigravity) en Run City. Lee CLAUDE.md, docs/PEDIDO-DEL-AUTOR-7DIC.md, docs/RELEVO-10DIC.md (§ 3.1) y la
skill .agents/skills/run-city-estilo-e-interfaz/SKILL.md. Rediseña la portada, los ajustes y el HUD de Run City (juego/)
con sus reglas: una sola acción principal, el mundo vivo detrás, los ajustes en cuatro grupos, el HUD translúcido en las
esquinas, contraste AA y botones de 44 px o más. Para EnCicla y El Metro, haz lo mismo en BicicletasUno y MetroZero, cada
uno en su rama y con su PR (no edites ediciones/*/index.html). Entrega capturas a 412×860 y en horizontal, de día y de
noche, antes y después. Trabaja en ramas ia/gemini/…, con PR y sin subir a main. Al terminar: tu entrada en
docs/BITACORA.md, un aviso en coord/buzon/ y un informe de 5 a 10 líneas.
```

**ChatGPT · Codex**
```
Eres Codex en Run City. Lee CLAUDE.md, docs/PEDIDO-DEL-AUTOR-7DIC.md (§ 3.1 y § 3.6) y docs/RELEVO-10DIC.md (§ 3.2).
Mide el tiempo de cuadro a CPU 4× en el valle denso, con el acabado (juego/src/acabado.js) en Run City y en las dos
ediciones (ediciones/encicla/ y ediciones/metro/), y bájalo hacia 30 fps en Android 7 sin quitar el acabado. Sigue la
topografía falsa y la física del valle (node herramientas/escanear-valle.mjs). Haz que el viaducto 3D calce con los rieles
de El Metro en su vista oblicua (ediciones/puente/metro.js). Agrega la pieza «solida» con su caja de choque en
juego/src/mundo.js. Pruebas honestas en verde (node pruebas/todo.mjs) y los números de antes y de después en
docs/informes/. Ramas ia/codex/…, con PR. Al terminar: bitácora, buzón e informe.
```

**Claude A**
```
Eres Claude A en Run City. Lee CLAUDE.md, docs/PEDIDO-DEL-AUTOR-7DIC.md (§ 3.2), docs/RELEVO-10DIC.md (§ 3.3), la skill
run-city-estilo-e-interfaz y docs/DIRECCION-VISUAL.md. Comprueba con fotos aéreas el sitio de los emblemáticos de
juego/src/valle-compartido.js (el Teatro Metropolitano, el Planetario y la Biblioteca España) y suma los que faltan
(la Plaza Mayor, los Pies Descalzos, los edificios Vásquez y Carré, el Museo de Arte Moderno, el Sagrado Corazón, los
coliseos y el Parque Norte), sin marcas, con las reglas de la skill. Agrega al acabado el tilt‑shift de la cámara lejana y
las ventanas que se encienden al atardecer, medidos a CPU 4× (no más de 1 ms por filtro). En motorcity, el arte de Turno
Cero: la patrulla, el helicóptero y los retenes. Ramas con PR. Al terminar: bitácora, buzón e informe.
```

**Claude B**
```
Eres Claude B en Run City. Lee CLAUDE.md, docs/PEDIDO-DEL-AUTOR-7DIC.md (§ 3.3, § 3.4, § 3.5 y § 3.7) y
docs/RELEVO-10DIC.md (§ 3.4). Haz la vida y el tráfico como en Run Scooter, comprueba los semáforos de dos fases con su
ciclo por juego, y sigue Orbe con forma de isla y el valle entero explorable. En motorcity, Turno Cero: la prueba honesta
del derrape, la huida en el menú de la demo y su tablero de récords. Pruebas honestas en verde. Ramas con PR. Al terminar:
bitácora, buzón e informe.
```

**El próximo Claude central**
```
Eres el Claude central de Run City. Lee CLAUDE.md, docs/PEDIDO-DEL-AUTOR-7DIC.md y docs/RELEVO-10DIC.md. Revisa y une los
PR de Gemini, Codex, Claude A y Claude B con la CI en verde (la skill motor-city-revision-ia), trae a las ediciones lo que
se una en BicicletasUno y MetroZero (node herramientas/traer-originales.mjs) y relanza apk-publicar.yml y
apks-derivados.yml. Al terminar: bitácora, buzón e informe al autor con los links y los APK.
```
