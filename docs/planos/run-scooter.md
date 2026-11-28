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
| `audio.js` | 127 | 30 sonidos sintetizados (WebAudio) y la música | **Exporta:** los mismos sonidos, al sonido del motor |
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
