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

## 5. Lo que el autor decide

1. ¿«Avanza solo» debe ser el manejo **por defecto** en los vehículos? Hoy es «Libre», como en EnCicla.
2. ¿Hacemos el **Reparto exprés** como el modo central de Run City, con el reloj, el rival y los poderes por partida?
3. ¿La cámara arranca **más lejos y más desde arriba**, a vuelo de pájaro, o se queda en la «justa» del § 5 (36 m a 50°)?

## Fuentes

- El video: [«HOY JUGAMOS A... "PAKO 2" | GAMEPLAY ESPAÑOL PC» (elcano)](https://www.youtube.com/watch?v=VipZwd1jEgo)
- [PAKO 2 en Wikipedia](https://en.wikipedia.org/wiki/PAKO_2) y [Tree Men Games en Wikipedia](https://en.wikipedia.org/wiki/Tree_Men_Games)
- [PAKO 2 en Steam](https://store.steampowered.com/app/612370)
- [Reseña de Android Police (2018)](https://www.androidpolice.com/2018/04/04/make-quick-getaway-pako-2-long-awaited-arcade-racing-sequel-tree-men-games/)
- [Reseña de PocketGamer](https://www.pocketgamer.com/pako-2/review/) y [reseña de 148Apps](https://148apps.com/pako/pako-2-review)
- [Entrevista sobre PAKO Caravan (PocketGamer.biz)](https://www.pocketgamer.biz/how-snake-inspired-tree-men-games-pako-caravan)
- [«pako» en Wiktionary](https://en.wiktionary.org/wiki/pako)
