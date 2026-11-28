# Plano de Run Scooter → Run City (ingeniería inversa, 28‑nov‑2026)

> **De dónde sale:** `RunRunZero` versión 2.5.1, con 3.380 líneas en 11 archivos (`src/`). Todo lo de aquí **pasa a Run City** (decisión R2 del plan): se exporta tal cual (datos, textos, reglas y números) o se rehace sobre Motor City 6 con el mismo comportamiento. **No se copia el código:** se rehace limpio.
> **Cómo se lee:**
> - **Exporta:** se pasa tal cual a `contenido/` o `comun/` (datos, textos o números);
> - **Rehace:** se programa de nuevo sobre Motor City 6, igual por fuera;
> - **Adapta:** cambia para el mundo abierto.

## 1. Los módulos de hoy

| Archivo | Líneas | Qué hace | En Run City |
|---|---:|---|---|
| `engine.js` | 252 | El motor WebGL 1 propio: `MB` arma las mallas (cajas, cilindros, icosaedros), con un sombreador de paleta por zona, la curva de la vía (`uBend`), las colinas (`uHill`) y el viento | **Rehace** en Motor City 6 (Three.js): las mismas mallas y un sombreador de paleta equivalente |
| `data.js` | 231 | Los vehículos, las 15 zonas o secciones y sus paletas, los precios y las tablas | **Exporta** → `contenido/run-city/*.json` |
| `story.js` | 115 | Las **112 «Páginas perdidas de EMSAY»** (título, texto y sección) | **Exporta** → la trama principal (§ 4) |
| `game.js` | 849 | La lógica de la carrera: generación, obstáculos, monedas, poderes, entregas, cruces, giros, persecución, rivales, combos, muerte y revivir, y el bot | **Rehace** como `comun/carrera/` sobre la vía real (§ 3) |
| `models.js` y `models2.js` | 408 y 265 | Los modelos de colores planos: personaje, 17 vehículos, árboles, edificios, vallas, kioscos y objetos | **Rehace** como generadores de malla en `comun/modelos/`, con las mismas formas y la escala real |
| `render.js` | 400 | El escenario por zona, la pista, los paneles, el clima y la cámara de persecución | **Adapta:** la persecución en la carrera; el mundo abierto es nuevo |
| `ui.js` | 301 | La portada, la tienda, el garaje, las misiones, los ajustes y los avisos | **Rehace** con la interfaz común (44 px, sin tapar la vista) |
| `main.js` | 380 | El bucle, la partida libre, las rutas, el reto diario, las misiones, el revivir, el fin de la carrera y las teclas | **Rehace** sobre el bucle fijo del motor |
| `audio.js` | 127 | 32 sonidos sintetizados (WebAudio) y la música | **Exporta:** los mismos sonidos, al sonido del motor |
| `sonido-guardian.js` | 52 | Al salir de la app todo calla | Ya está en el motor |

## 2. Los 17 vehículos (todos pasan a Run City)

| # | Vehículo | Precio | Tipo | Velocidad | Salto | Manejo | Impulso | Ventaja |
|---|---|---:|:---:|---:|---:|---:|---:|---|
| 1 | A pie | 0 | humano | 0,62 | 1,00 | 1,30 | 3,5 | Parkour: saltas solo rocas, vallas y bolardos |
| 2 | Patines quad | 600 | humano | 0,80 | 1,00 | 1,32 | 4,5 | Doble salto en el aire |
| 3 | Patines en línea | 1.400 | humano | 0,86 | 1,02 | 1,18 | 5,5 | Los charcos no te tumban |
| 4 | Skate | 2.000 | humano | 0,84 | 1,17 | 1,06 | 4,5 | Ollie alto y trucos ×2 |
| 5 | Longboard | 2.800 | humano | 0,88 | 0,95 | 0,96 | 5 | Bajadas más rápidas y sin perder el control |
| 6 | Monopatín | 3.500 | humano | 0,85 | 1,00 | 1,00 | 4,5 | El tambaleo dura 2,2 s, no 3 s |
| 7 | Monociclo | 4.200 | humano | 0,83 | 1,05 | 1,20 | 4 | Los roces laterales no te tambalean |
| 8 | Bicicleta | 5.500 | humano | 0,96 | 0,93 | 0,94 | 7 | +15 % de puntos |
| 9 | Triciclo de carga | 7.000 | humano | 0,88 | 0,86 | 0,90 | 5 | Entregas ×2 |
| 10 | Bicicleta eléctrica | 9.000 | eléctrico | 1,00 | 0,93 | 0,96 | 8 | Las subidas no te frenan |
| 11 | Monopatín eléctrico | 11.000 | eléctrico | 0,98 | 0,96 | 1,00 | 7 | Poderes +35 % de duración |
| 12 | Monociclo eléctrico | 13.000 | eléctrico | 1,00 | 1,05 | 1,12 | 7,5 | Mini imán |
| 13 | Scooter eléctrico | 16.000 | eléctrico | 1,06 | 0,90 | 0,98 | 8,5 | Batería +50 % |
| 14 | Moto de reparto | 22.000 | motor | 1,14 | 0,90 | 1,00 | 10 | Sale a la calle · entregas +25 % |
| 15 | Auto de prensa | 30.000 | motor | 1,18 | 0,92 | 0,92 | 10 | Aguanta un golpe cada 45 s |
| 16 | Camión EMSAY | 40.000 | motor | 1,05 | 0,86 | 0,82 | 7 | Las entregas se hacen solas |
| 17 | Jetpack | 60.000 | vuelo | 1,10 | 1,00 | 1,15 | 9 | 4 impulsos en el aire y caída lenta |

**En Run City:**
- Los multiplicadores **se exportan tal cual**, y cada vehículo se mueve también en el **mundo abierto**.
- Los de motor (14 a 16) van por la calle; los demás, por andenes, ciclorrutas y parques.
- El jetpack va con sus reglas de altura.
- La sensación cumple la R10 del plan: nada se siente lento.
- **Los vehículos acuáticos** para Guatapé (kayak, bote de pedales, lancha…) son **nuevos**: se diseñan con el mismo estilo (R13).

## 3. La carrera (lo que se conserva y cómo se lleva a la vía real)

| Mecánica de hoy | Dónde está | En la carrera sobre la ciclorruta real |
|---|---|---|
| **Los carriles y cambiarse de carril** (`input`, `laneOk`) | `game.js:100`, `437` | Igual; **cuántos carriles hay depende del ancho real** de la ciclorruta |
| **Saltar, agacharse, el *ollie* y los trucos, combos y estilo** (`style`) | `game.js:418` | Igual |
| **Lo que se angosta** (`nars`) y **las bifurcaciones de carril** (`forks`) | `game.js:98–100` | Salen del **trazado real**: donde la vía se angosta o se abre |
| **Las esquinas con desvíos** (`turnAt`, `corners`) | `game.js:199`, `507` | Son **las bifurcaciones reales** de la red de ciclorrutas: eliges por dónde seguir |
| **Los semáforos y los carros que cruzan** (`lightAt`, `crossCars`) | `game.js:111–113` | Son **los cruces reales con calles**, con semáforo y cebra (conciencia vial) |
| **Las lomas** (`hillK`, `uHill`) | `game.js:105` | Salen de **la pendiente real** (rasante del Motor del Valle) |
| **Los obstáculos:** separador, muro, rama, puesto, persona, barrera, andamio, alfombrilla, baranda, rampa de salto, rampa y camión | `OT`, `addOb` | Igual; se ubican según lo que hay de verdad en la vía (paraderos, bolardos…) |
| **Las monedas** (líneas y arcos) y **los poderes:** carta, pista, regalo, imán, turbo, ×2, escudo, moneda y estrella | `coinLine`, `pickup` | Igual. Las monedas pasan a ser **páginas de revista** (la moneda de EMSAY, decisión R5) |
| **Las entregas:** periódico, revista… (`DEL`, `deliver`) | `game.js:121`, `420` | Igual, a **direcciones reales** del valle |
| **La persecución** (`chase`) y **los rivales** (`rivalStep`) | `game.js:435`, `537` | Igual: carreras contra rivales en la ciclorruta |
| **El tambaleo** (`WOB`), **tropezar, caer y revivir** | `game.js:122`, `467–483` | Igual. El casco y los implementos lo suavizan (seguridad que sirve) |
| **La velocidad que sube con la distancia** (`vEst`) | `game.js:96` | Igual en la carrera (la sensación de Run Scooter) |
| **El bot** (`aiLane`, `aiThink`, `simulate`) | `game.js:756–831` | **Rehace:** el bot de pruebas que juega carreras reales para las pruebas honestas |

**La entrada y la salida** (plan § 6):
- desde el mundo abierto, sobre una ciclorruta, aparece «➜ Seguir la ciclorruta» y la cámara pasa a la persecución en ~0,8 s;
- al salir (frenando, en un cruce o donde termina la ciclorruta) vuelves al mismo punto del mundo abierto.

## 4. Las zonas, la historia y los textos

**Las 15 zonas o secciones**, con su paleta y su clima:
- Portada;
- Sesión 1 · Escuchar y oír;
- Sesión 2 · Oralidad;
- Sesión 3 · Desentrañar;
- Tipologías textuales;
- Sesión final · La ruta;
- Edición Neón · Doc Element;
- Malecón · Edición playa;
- Bosque nublado;
- Finca cafetera;
- Puente sobre el río;
- y las carreteras: Costa, Desierto, Nevado y Bosque de lagos.

**En Run City:**
- **son los barrios de Orbe**, la isla de EMSAY donde empieza el juego (plan § 4.0, decisión R11). Las de carretera son las afueras de la isla;
- en el valle, después, son **los temas que cambian por tramos** en lo genérico.

**Las 112 «Páginas perdidas de EMSAY»:** «La rotativa en blanco», «Las palabras se fueron a rodar»… **Son la trama principal de Run City** (R3):
- **la historia:** empieza en **Orbe** con el prólogo (la rotativa en blanco y las páginas perdidas). Sigue en el valle cuando EMSAY abre allí su sede nueva;
- **cómo se juegan:** recogerlas hace avanzar la historia, como en Run Scooter;
- **qué se exporta:** los textos tal cual a `contenido/run-city/paginas.json`. Los lugares de Orbe que nombran (el Malecón, Pequeña Lagos, la Avenida Neón, el Puente del Río Mundo) **son sitios de la isla que se pueden visitar**.

**Las misiones, el reto diario y los logros** (`checkMissions`, `claimDaily`): se exportan como el tablero de misiones de Run City.

## 5. La interfaz y los controles de hoy

- **La portada** tiene 12 botones, demasiados para un celular según la auditoría. En Run City se reducen a: **Jugar** (el mundo abierto), **Carrera** (la carrera directa), **Garaje**, **Historia** y **Ajustes**.
- **El garaje y la tienda:** comprar con monedas, probar el vehículo y verse con los trajes (`cosCfg`). Se exportan con las 3 monedas de Run City.
- **Los controles de la carrera:** deslizar o teclas para cambiar de carril, saltar y agacharse, más el impulso. **Se conservan en la carrera.** En el mundo abierto van la palanca y los botones personalizables (plan § 5).
- **La calidad:** `applyQuality` se pasa al regulador de calidad del motor.
- **El guardado** (`runscooter.v1`): se puede importar a Run City con su migración. Así se conservan los vehículos comprados y el progreso.

## 6. Lo que la auditoría pidió arreglar al exportar
- Las vallas tapadas y las montañas que se mecían (ya arreglado en 2.5.1; al rehacer, que no vuelva).
- La trampa del truco incompleto al saltar antes de tiempo (`game.js:448`, `606`): revisarla al rehacer la carrera.
- El «hielo silencioso» (`game.js:440`): avisar con sonido y efecto cuando el suelo resbala.
- La portada con demasiados botones: se reduce (§ 5).

## 7. Índice de mecánicas con su archivo y su línea (completado por Claude B, 28‑nov‑2026)

> **Fuente:** `RunRunZero` en el commit `89ed95f` (Run Scooter 2.5.1). Las líneas son de ese commit: si Run Scooter cambia, el exportador (`juego/herramientas/exportar-run-scooter.mjs`) vuelve a calcular las de las tablas y falla si una fórmula ya no coincide.
> **Columna «En Run City»:** dónde quedó (o queda) cada cosa. «Exportado» = dato en `contenido/run-city/`; «Rehecho» = código nuevo sobre Three.js y Motor City 6; «Pendiente» = todavía no.

### 7.1 Datos (`data.js`, `story.js`) → todo exportado

| Qué | Dónde | En Run City |
|---|---|---|
| Los 17 vehículos (`VEH`: precio, tipo, velocidad, salto, manejo, impulso, ventaja) | `data.js:2` | Exportado → `contenido/run-city/vehiculos.json` (con la velocidad del mundo abierto del § 12) |
| Cosméticos: casco, ropa, pintura, estela, piel, pelo y mascota (`COS`) | `data.js:23` | Exportado → `cosmeticos.json` (los de estrellas quedan para que el autor decida: § 14) |
| Los 30 logros (`ACH`) con su condición | `data.js:61` | Exportado → `logros.json` (con la regla original en texto) |
| Mejoras del taller (`UPG`) y sus costos (`UPC`) | `data.js:78`, `85` | Exportado → `poderes.json` |
| Las 15 zonas con sus paletas (`ZRAW`), el orden de la revista (`ZORD`) y la carretera (`ZRUTA`) | `data.js:91`, `125`, `128` | Exportado → `zonas.json`; son los barrios de Orbe (`mundo/orbe/diseno/orbe.mjs`, `BARRIOS`) |
| Los nombres de Orbe de cada zona (Centro de Orbe, Barrio Sakura…) | `data.js:230` | Exportado (`barrio_orbe`) |
| Retos de la zona libre (`DRILL`) y misiones (`MIS`, 18 × 5 niveles) | `data.js:132`, `145` | Exportado → `misiones.json` |
| El escalafón (`RANKS`, `RANKXP`) y el ranking de la ciudad (`CITY`) | `data.js:166–176` | Exportado → `ciudad.json` |
| Consejos (`TIPS`) | `data.js:178` | Exportado → `ciudad.json` |
| Los 8 mentores (`MENT`) con aspecto, barrio, favor y habilidad | `data.js:197` | Exportado → `mentores.json`; en 3D con `vestuarioMentor` (`comun/modelos/personaje.js`) |
| Los trucos por vehículo (`TRK`) | `data.js:208` | Exportado (dentro de `vehiculos.json`) |
| Los eventos de cada día (`EVT`) y los rivales (`RIV`) | `data.js:215`, `226` | Exportado → `ciudad.json` |
| Las 112 páginas perdidas (`STORY`) y sus secciones (`SECT`) | `story.js:2`, `data.js:228` | Exportado → `paginas.json` (con los lugares de Orbe que nombra cada una); las 12 primeras están escondidas en Orbe (`prologo.json`) |

### 7.2 La carrera (`game.js`)

| Mecánica | Dónde | En Run City |
|---|---|---|
| Carriles (4 de 1,6, los dos de la izquierda de frente) | `game.js:3` | Rehecho: los carriles salen del ancho real de la ciclovía (4,5 m = 4; 2,2 m = 2) en `juego/src/carrera.js` |
| Gravedad, alto del cuerpo, agachado, escalón | `game.js:4` | Exportado → `carrera.json`; la gravedad arcade (42) se usa en la carrera |
| Tabla de los 30 obstáculos (`OT`: necesita saltar, agacharse, rampa o esquivar) | `game.js:9` | Exportado → `obstaculos.json`; 7 rehechos en la carrera (cono, valla de obra, bache, charco, basura, bolardos y andamio) |
| Categorías por zona (`CAT`) y obstáculos por categoría (`POOL`) | `game.js:42`, `51` | Exportado (`zonas.json` y `obstaculos.json`) |
| Zonas por tramos de 1000 m (`zinfo`) | `game.js:44` | Adaptado: en Run City el barrio es el lugar real de Orbe (el cielo y la luz cambian al pasar) |
| Decorado por zona (`THRAW`/`THEMES`) | `game.js:70`, `83` | Exportado (`decorado` en `zonas.json`) y usado para sembrar árboles, postes, bancas y vallas en cada barrio (`juego/src/mundo.js`) |
| Tutorial con cámara lenta (`TUT`, `tutWait`) | `game.js:89`, `143`, `571` | Exportado (`carrera.json`); pendiente en la carrera nueva |
| Velocidad que sube con la distancia (`vEst`) | `game.js:96` | Rehecho igual en la carrera (fórmula comprobada por el exportador) |
| Bifurcaciones de carril (`forkAt`) y tramos angostos (`narAt`, `laneOk`) | `game.js:98–100` | Adaptado: salen del trazado real (las bifurcaciones de la red y los ramales de 2,2 m de Orbe); se elige con el carril |
| Las lomas (`HILL`, `HILLD`) y el costo de las subidas (`hillK`) | `game.js:102–105` | Adaptado: la pendiente real del relieve (carrera y mundo abierto) |
| Tráfico (`FLOW`), frecuencia de entregas (`DELK`) y dificultad (`diffAt`) | `game.js:106–108` | Exportado; la dificultad se usa para espaciar obstáculos |
| Semáforo verde 6,5 s, ámbar 1,3 s, rojo 4,6 s (`TG`, `lightAt`) y carros que cruzan en rojo (`crossCars`) | `game.js:110–113` | Rehecho en los cruces reales con semáforo (esperar el verde da «buen ciudadano»); los carros que cruzan, pendientes |
| Las entregas (`DEL`) y entregar (`deliver`, perfecta a 2–9,5 m) | `game.js:121`, `420` | Exportado → `entregas.json`; en el mundo abierto las misiones del prólogo entregan al llegar (falta el lanzamiento con botón) |
| Tambaleo, caída y revivir (`WOB`, `stumble`, `die`, `revive`) | `game.js:122`, `467–483` | Rehecho: dos golpes seguidos tumban y se sale de la carrera en el mismo punto (revivir, pendiente) |
| El estado de la partida (`newGame`): energía, impulso, frenos, duraciones de poderes | `game.js:124` | Exportado (`poderes.json`); la energía y el impulso, pendientes |
| Obstáculos, monedas en línea y en arco, gente y tráfico (`addOb`, `spotOk`, `coinLine`, `coinArc`, `addNpc`) | `game.js:149–184` | Rehecho: páginas en hilera sobre la ciclovía (mundo abierto y carrera) |
| Tramos especiales: esquina, bifurcación, cruce, angostamiento y zona libre (`genSeg`) | `game.js:187` (esquina `192`, cruce `204`, bifurcación `205`, angosto `216`) | Adaptado: ya no se generan, son los de Orbe (diseñados en `mundo/orbe/diseno/orbe.mjs`) |
| Filas de obstáculos y escenario (`genRow`, `genScen`) | `game.js:228`, `376` | Rehecho (sembrado delante del corredor en `carrera.js`) |
| Piso sobre lo que se sube (`groundAt`) | `game.js:404` | Pendiente (subirse a camiones y rampas) |
| Estilo y combos (`style`) | `game.js:418` | Pendiente |
| Persecución de la policía y del perro (`chase`, `chaseStep`) | `game.js:435`, `492` | Pendiente (para todo público: el Agente Pito da consejos) |
| Entrada: carril, saltar, doble salto, truco, impulso, freno, entregar, agacharse (`input`) | `game.js:437` (saltar `443`, impulso `449`, agacharse `456`) | Rehecho: carril, saltar y agacharse/frenar; impulso, trucos y entregas en carrera, pendientes |
| Romper objetos (`smash`) | `game.js:462` | Pendiente (objetos livianos que salen volando, Reckless Getaway 2) |
| Doblar en las esquinas (`turnAt`) | `game.js:507` | Adaptado: elegir rama en las bifurcaciones reales |
| La zona libre y sus retos (`drillStep`) | `game.js:527` | Pendiente |
| Rivales y duelos (`rivalStep`) | `game.js:537` | Pendiente |
| El paso de la carrera (`step`): energía `583`, descanso en el parque `585`, velocidad `587`, bajadas que se desbocan `592`, carril `596`, salto y aterrizaje `599–616`, truco incompleto `606`, barandas `619`, impulsores `628`, tráfico `629`, talanquera `634`, arena/hielo/resalto `657–659`, cruces `667`, animales `677`, policía `686`, monedas `691`, poderes `700`, el camión que entrega solo `709`, cambio de edición `714`, esquinas `715` | `game.js:566` | Rehecho lo básico (velocidad, carril, salto, cruces, golpes y páginas); lo demás queda listado aquí para la siguiente vuelta |
| Recoger poderes y regalos (`pickup`, `airCoins`) | `game.js:734`, `733` | Pendiente (los modelos ya están: `comun/modelos/objetos.js`) |
| El bot de pruebas (`aiLane`, `aiThink`, `simulate`) | `game.js:756–831` | Rehecho distinto: la prueba del navegador maneja con teclas reales (`juego/pruebas/navegador.mjs`) |

### 7.3 Modelos, dibujo, interfaz y sonido

| Qué | Dónde | En Run City |
|---|---|---|
| Constructor de mallas `MB` (caja, cilindro, icosaedro, domo, cuña) y el color de paleta (`PC`) | `engine.js:50`, `models.js:2` | Rehecho → `comun/modelos/malla.js` (Three.js, normales planas, emisivo y paleta por barrio) |
| Sombreador de paleta, curva y lomas (`VS`/`FS`, `uBend`, `uHill`) | `engine.js:116` | Reemplazado por el material plano de Run City (Lambert + emisivo) |
| Atlas con letreros (`makeAtlas`) | `models.js:8` | Fuera: sin texto ajeno; los avisos son bloques de color (`comun/modelos/ciudad.js`) |
| La ciudad: vía, árbol, pino, arbusto, poste, banca, loma, edificio, vallas, pórtico, roca, cono, valla de obra, bache, charco, rama, carreta, kiosco, camión, rampa, página, regalo, imán, escudo, turbo, ×2… | `models.js:78–407` | Rehecho con las mismas medidas → `comun/modelos/ciudad.js` y `objetos.js` |
| Los vehículos (`veh`, `veh2`, `m2Car`, `m2Moto`, `m2Rider`) | `models.js:191`, `models2.js:5–103` | Rehecho a escala real con ruedas que giran → `comun/modelos/vehiculos.js` |
| El repartidor articulado (`rider`) | `models.js:241` | Rehecho (1,72 m de pie) → `comun/modelos/personaje.js` |
| Las poses por vehículo y la pierna (`drawPlayer`, `ik`) | `render.js:103`, `396` | Rehecho igual (`pose`, `ik` en `personaje.js`) |
| Tráfico, tiendas, casetas, gente, semáforo, muro, baranda, afiches, cuarto de tubo (`models2.js`) | `models2.js:104–264` | Rehecho → `vehiculos.js` y `ciudad.js` |
| Cámara de persecución (`camera`) | `render.js:50` | Adaptado: la persecución de la carrera (`carrera.js`), con la transición de ~0,8 s del § 6 |
| Ambiente por zona (`zoneEnv`) y fauna (`wild`) | `render.js:39`, `158` | Adaptado: el cielo y la luz por barrio (`principal.js`); la fauna, pendiente |
| La portada de 12 botones, el garaje, misiones, ajustes y el HUD (`UI`) | `ui.js:91–270` | Rehecho con 5 acciones y el diseño G‑5 (`juego/index.html`, `hud.js`) |
| El guardado `runscooter.v1` (`SV`) | `ui.js:6–40` | Rehecho como `runcity.v1` (`juego/src/guardado.js`); importar el de Run Scooter, pendiente |
| La calidad automática (`applyQuality`) | `main.js:9` | Adaptado (calidad automática por pantalla y ajuste manual) |
| El bucle, la partida libre, las rutas, el reto diario y las teclas (`main.js`) | `main.js:20` (`startRun`), `46` (`checkMissions`), `193` (`claimDaily`), `288` (`key`), `314` (`tick`) | Rehecho sobre el bucle de paso fijo del motor; reto diario y misiones del tablero, pendientes |
| Los 32 efectos de sonido sintetizados (`AU.sfx`) y la música (`sched`) | `audio.js:27`, `96` | Exportado → `sonidos.json` (recetas por capas) y tocados por `juego/src/sonido.js`; la música, pendiente |
| El guardián del sonido | `sonido-guardian.js` | Rehecho en `sonido.js` (al salir de la app todo calla) |

## 8. Lo que ya existe en Run City (28‑nov‑2026, Claude B)

- **El contenido:** `contenido/run-city/` con 14 archivos exportados (y `prologo.json`, el prólogo de Orbe). Se regenera con `node juego/herramientas/exportar-run-scooter.mjs` y se comprueba con `--comprobar`.
- **Los modelos:** `comun/modelos/` (constructor, repartidor, 17 vehículos, ciudad, objetos e hitos). La vitrina: `juego/vitrina.html`.
- **Orbe:** `mundo/orbe/diseno/` (el diseño y su generador) → `mundo/orbe/ciudad/` (24 sectores versión 1, índice, resumen y plano).
- **El juego:** `juego/` (la primera escena jugable de la F1 y la primera carrera de la F2).
- **Las pruebas:** `juego/pruebas/` (contenido, modelos, sensación arcade, Orbe y el navegador).
