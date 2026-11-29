# PAKO 2 · la referencia que el autor pidió seguir (28‑nov‑2026)

> **El pedido del autor** (28‑nov‑2026, con el video «HOY JUGAMOS A... "PAKO 2" | GAMEPLAY ESPAÑOL PC» del canal elcano): «Haz una investigación de este videojuego, y aprende de él, precisamente como deseo que sea todo esto».
> **Sala limpia** (como en `docs/REFERENCIAS.md`): se toman ideas, sensaciones y mecánicas; **nunca** su nombre, sus personajes, su arte, su música ni sus niveles. Run City es para todo público: la persecución con disparos y la policía se quedan fuera (en todo caso serían de Turno Cero, que es para mayores de 18).

## 1. Qué es (lo que se sabe en general)

- **Un arcade de huida en carro visto desde arriba.** Eres el conductor de la huida: recoges a la banda en un punto, la llevas a otro y escapas de la policía. Cada entrega paga y da una mejora para esa partida.
- **Estudio:** Tree Men Games, de Helsinki (Finlandia). Lo fundaron en 2013 Jussi Pullinen, Toni Enström y Heikki Sillanpää, estudiantes de la Universidad Aalto. Su primer juego fue *Picnic Rumble*, un proyecto de verano.
- **Fechas y plataformas:** PC (Windows y Mac) el 16‑nov‑2017, iOS en enero de 2018 y Android el 4‑abr‑2018. Linux llegó en 2024 con una actualización sorpresa, el mapa *Suburbia*, cinco años después. Está hecho en Unity.
- **Recepción:** 80/100 en Metacritic (iOS) y «Muy positivas» en Steam (94 %). Rock, Paper, Shotgun lo eligió «Indie Pick of the Week». Las reseñas alaban su estilo, su ritmo y su música.
- **La serie:** PAKO (2014), PAKO 2 (2017), PAKO Forever (2018), PAKO Caravan (2020, una mezcla con el clásico *Snake*), PAKO 3 (2021), PAKO Highway (2022) y PAKO 4 (acceso anticipado en 2025). PAKO 3 y PAKO Highway ganaron el premio finlandés *Small Screen Game of the Year*.

## 2. Cómo se juega

| Qué | Cómo es en PAKO 2 |
|---|---|
| **El bucle** | Recoger a la banda en un punto al azar, llevarla a otro punto al azar y repetir mientras se aguante. Cada entrega da dinero y una mejora que cambia esa partida; las partidas no se parecen. |
| **La presión** | Entre más tiempo sobrevives, más policías y más duros. Los golpes y los disparos bajan la salud; en cero, el carro explota. |
| **El final** | En celular la partida no termina sola: dura lo que aguantes y va a la tabla de puntajes. En PC hay metas por cumplir y la opción de escapar: si escapas te llevas todo el dinero; si explotas, pierdes una parte. |
| **El control** | En celular el carro avanza solo. Se gira tocando el lado izquierdo o el derecho de la pantalla, y los dos a la vez frenan y dan reversa. El compañero dispara solo. En PC se puede apuntar el arma. |
| **La cámara** | Dos vistas: a vuelo de pájaro, desde arriba, o en tercera persona detrás del carro. La actualización de 2024 agregó una cámara de mapa. |
| **Los mapas** | Ocho, hechos a mano y cada uno con su paisaje: llanuras, campos con niebla, costa soleada, valle, bahía, arenas doradas, una isla y un suburbio. Hay además una arena de supervivencia. |
| **La progresión** | Carros que se desbloquean, mejoras con puntos de habilidad, logros, modo foto y tablas de puntajes. |
| **El sonido** | Una banda sonora con mucho pulso (DKSTR), que se vende aparte. «Hay un buen ritmo en el juego», dice PocketGamer. |

## 3. Lo poco conocido

- **«Pako» en finés quiere decir huida o fuga.** Viene de *paeta*, huir: *pakotie* es la vía de escape y *vankilapako*, la fuga de una cárcel. El nombre del juego es su mecánica.
- **El primer PAKO (2014) solo se manejaba girando**, sin acelerador ni freno: el carro siempre avanzaba. Esa idea de controlar todo con dos toques es el corazón de la serie.
- **El estudio es diminuto.** PAKO Caravan lo hizo un equipo de tres personas en tres o cuatro meses: dos en Finlandia y una en Canadá. Era su séptimo juego juntos.
- **Su lema:** «nada es imposible en los juegos de PAKO». Esconden guiños para quien jugó los anteriores, como lugares que se repiten.
- **Lo que no les funcionó:** la repetición. «Llegar a A, llegar a B, tratar de no explotar», resume PocketGamer, y un jugador dice que le duró dos noches. En Android, los anuncios entre partidas molestaban.

## 4. Lo que aprendemos para Run City

| Lo de PAKO 2 | Cómo se vuelve Run City (para todo público) | Dónde |
|---|---|---|
| Un control de un segundo: avanza solo y dos toques giran | **«Avanza solo», ya en el juego** (Ajustes → Manejo): se avanza solo, se gira tocando la mitad izquierda o la derecha y los dos lados a la vez frenan. En la carrera, los toques cambian de carril. «Libre» sigue por defecto. | `juego/src/provisional/entrada.js` y `jugador.js`; probado con toques reales en `juego/pruebas/navegador.mjs` |
| A vuelo de pájaro o en tercera persona | **Ya lo tenemos en una sola cámara**, la del § 5: de lejos es la vista de pájaro y de cerca casi la tercera persona (el pedido del autor del 25‑nov). La carrera usa la persecución de esa misma cámara. | `juego/src/camara-seccion5.js` y la `Camara` del motor |
| Recoger en un punto al azar y entregar en otro | **«Reparto exprés»** (propuesta): un paquete de EMSAY en un quiosco o un buzón al azar, la entrega en otro punto al azar y una flecha que guía. | Propuesta para el autor |
| La presión que crece | **El reloj y la ciudad, no la policía:** cada entrega da tiempo, cada vez hay menos tiempo y más tráfico, y hay un repartidor rival (sin armas ni choques a propósito). | Propuesta |
| Una mejora distinta en cada partida | **Los poderes de Run Scooter** (imán, escudo, turbo, ×2…) se eligen entre entrega y entrega. | `contenido/run-city/poderes.json` |
| Disparar mientras se maneja | **Lanzar la entrega mientras se rueda**, como en Run Scooter: la revista al buzón con el aro verde, que es lo que pide Doña Correo en el guion. | Siguiente paso de la carrera |
| Ocho mapas con su paisaje | **Los barrios de Orbe**, cada uno con su paleta de Run Scooter, y después los tramos del valle, Las Palmas y Guatapé. | `mundo/orbe/ciudad/` |
| Una partida corta, puntaje y volver a empezar ya | Partidas de 3 a 5 minutos, un resumen de una línea, «otra vez» con un toque y el mejor puntaje guardado en el celular (sin datos personales). | Propuesta |
| La música con pulso | Una pista con ritmo que sube con la velocidad y con el reloj; el guardián del sonido del motor la controla. | Propuesta |
| El modo foto | Una foto de la cámara sin la interfaz, para compartir. | Propuesta |
| **Lo que falló: la repetición** | Run City la evita con la historia: las 112 páginas perdidas, los personajes, el viaje al valle y los oficios. | El plan, § 7 |

**Lo que no se toma:** el nombre, los personajes, el arte, la música, los mapas, las armas, la policía y la destrucción (todo esto queda para Turno Cero, si el autor lo quiere allá), y los anuncios.

## 5. Lo que el autor decidió (28‑nov‑2026)

1. **El manejo:** la palanca sigue como está (avanza y dirige), y **se agrega un botón de avance automático**. Con el botón activo se avanza solo y la palanca dirige; al desactivarlo, frena solo. Hay que conservar **varios controles y mandos**, incluido el original de PAKO («Avanza solo»).
2. **El Reparto exprés** (la «Racha editorial» de Gemini) está bien **como un modo de juego agregado**.
3. **La cámara:** «así precisamente quiero que sea todo esto». La vista de maqueta, combinada con lo que ya está hecho y con **varias perspectivas que se cambian mientras se juega**.
4. **La investigación de Gemini** se suma a esta y a los documentos de ChatGPT (Eón) para encontrar la forma correcta de hacerlo, y de ahí salen las peticiones nuevas: `docs/peticiones/2026-11-28-pako-2.md`.

## 6. La investigación de Gemini y cómo se reconcilia

La de Gemini (`docs/referencias/pako-2-gemini.md`) aporta lo que esta ficha no tenía:
- los **10 pilares** que hacen brillar a PAKO 2;
- las **7 debilidades** que Run City debe evitar: el retraso de la cámara trasera y el celular que se calienta, los carros que se atascan, la progresión lenta, los vehículos clonados, las mejoras confusas, la falta de exploración tranquila y la estética oscura;
- una **traducción uno a uno** al mundo de EMSAY: la *Racha editorial*, el buzón seguro, el reloj de cierre de edición y las herramientas del repartidor;
- especificaciones por equipo.

Se adopta, con estos ajustes:

| Lo que dice Gemini | Cómo queda | Por qué |
|---|---|---|
| Aros luminosos **pintados** sobre la calle, una flecha **en el piso**, franjas de semáforo **pintadas en el pavimento** | **Aros en 3D** de pie sobre la calle, con una columna de luz que se ve de lejos; la **flecha flota** alrededor del vehículo; los semáforos son postes en 3D | El pedido del autor del 25‑nov: **nada pintado en el suelo** |
| «Imán de **Hojas**» y hojas en Orbe | En Orbe es **«Imán de páginas»**; las hojas aparecen en el valle | R5 y § 7 del plan: en Orbe solo hay páginas |
| Inclinación de 50–58°, vista cercana de 32–38°, zoom que crece con la velocidad | **Perspectivas de la cámara única del motor**: *Maqueta* (por defecto, ~66 m a 56°), *Justa* (36 m a 50°) y *Rumbo cercano* (~15 m a 35°), más el pellizco y la rueda libres y el *Modo Postal* | Es lo que el autor confirmó; el motor ya interpola entre esas distancias e inclinaciones |
| Reemplazar `docs/REFERENCIAS.md` con un bloque nuevo | **No se reemplaza.** PAKO 2 ya está primero en «Las del autor», y su texto se suma sin borrar las demás referencias | Reemplazarlo borraría las referencias que ya están |
| Las adendas de `docs/arte/interfaz-hud.md` y las líneas de `guion.json` | Las líneas de la racha van primero en `contenido/run-city/racha-editorial.json`, sin aros pintados ni hojas en Orbe. Eón las lleva a `guion.json` y la adenda al HUD | Son archivos de Eón (que hoy hace lo de Gemini) |
| Marcas de llanta en el pavimento | **Las decide el autor** | Pueden chocar con «nada pintado en el suelo» |

**Lo que no se pudo verificar** con las fuentes de esta ficha (Wikipedia, Steam y las reseñas), y por eso no se repite como un hecho:
- que tenga más de 5 millones de descargas;
- que la cámara trasera llegara en la versión 1.0.8;
- el filtro VHS;
- la utilería que sale volando;
- las marcas de llanta;
- las quejas de los carros clonados y del «turbo suicida».

Steam sí confirma la vista de pájaro y la de tercera persona, el modo foto, los 8 mapas más la arena y la música de DKSTR.

## Fuentes

- El video: [«HOY JUGAMOS A... "PAKO 2" | GAMEPLAY ESPAÑOL PC» (elcano)](https://www.youtube.com/watch?v=VipZwd1jEgo)
- [PAKO 2 en Wikipedia](https://en.wikipedia.org/wiki/PAKO_2) y [Tree Men Games en Wikipedia](https://en.wikipedia.org/wiki/Tree_Men_Games)
- [PAKO 2 en Steam](https://store.steampowered.com/app/612370)
- [Reseña de Android Police (2018)](https://www.androidpolice.com/2018/04/04/make-quick-getaway-pako-2-long-awaited-arcade-racing-sequel-tree-men-games/)
- [Reseña de PocketGamer](https://www.pocketgamer.com/pako-2/review/) y [reseña de 148Apps](https://148apps.com/pako/pako-2-review)
- [Entrevista sobre PAKO Caravan (PocketGamer.biz)](https://www.pocketgamer.biz/how-snake-inspired-tree-men-games-pako-caravan)
- [«pako» en Wiktionary](https://en.wiktionary.org/wiki/pako)
