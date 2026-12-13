# El pedido del autor del 13‑dic: la bici de mundo abierto, el manejo de carreras, las cámaras de las ediciones y el mapa minimalista

> **Lo escribió Claude B el 13‑dic‑2026 en la tarde, con el reparto propuesto a Claude A.** Claude A es el central y puede cambiar el reparto. Si lo cambia, lo corrige aquí (§ 3) y avisa en el buzón.
>
> Se suma a lo que ya mandaba:
> - el pedido del 12‑dic (`docs/PEDIDO-DEL-AUTOR-12DIC.md`), que sigue mandando en lo demás;
> - la regla del 13‑dic: no hay auditorías hasta el final. Se comprueban la sintaxis y que los archivos se conecten, se une y se sigue.

## 0. El pedido, textual
> «Bien pero dale a ese mapa un aspecto más minimalista. Ahora quiero que en EnCiCla naturalmente la cámara sea cenital, pero que también se pueda mover y ajustar con casualidad como la de Run City, la cámara de El Metro debe seguir siendo naturalmente y definitivamente Cenital, solo en los diferentes modos de juego que cambie a como ya están hechos, pero ojo, no como eran antes si no ya actualizados a lo que trajo Run City, y lo mismo con los modos de EnCiCla, por ejemplo ya está adaptando el endlerruner de Run Scooter. Ahora bien, tambien requiero que tanto para Run City y en especial EnCiCla, se adapten las funciones, mecánicas y jugabilidades de como se juega con bicicleta en Grand Theft Auto San Andreas, entre muchos más juegos de bicicletas, quiero que eso se adapte porque hace poco que regrese al juego de GTA note lo bueno que es manejar y montar una bicicleta, y esto es algo que debe ser adaptado, con los controles de pedaleo, velocidad, etc. También para Run City necesito que adapte en algunos vehículos la forma de manejo y de carreras que ya contienen muchos juegos de carreras conocidos como Need For Speed, Fórmula 1, Nascar, etc. Esto servirá mucho para lo que se convertirá Turno Cero. Esto también se lo compartiré a la otra IA, entonces pónganse de acuerdo quien hace que, y continúen primero trabajando y terminando lo que ya venían haciendo, también publiquen y actualicen la snuevas tareas a realizar junto con los relevos con toda la investigación para llevar acabó está misión»

## 1. Lo que pide, punto por punto
| # | Lo que pide | Cómo se entiende |
|---|---|---|
| N1 | «Dale a ese mapa un aspecto más minimalista» | Es el mapa nuevo de Run City: el radar y el mapa grande de la 0.37.0 «Mapa en mano» (A3). Lleva menos tinta, menos color y menos íconos a la vez. |
| N2 | La bici como en GTA San Andreas y otros juegos de bici, en Run City y **sobre todo en EnCicla** | Se adaptan sus mecánicas, no el juego:<br>- el pedaleo: se sostiene para pedalear y se toca seguido para ir más rápido;<br>- la velocidad que responde a ese ritmo;<br>- el salto de conejo, el caballito y el derrape;<br>- la habilidad que sube con la práctica y las caídas suaves. |
| N3 | Las cámaras de las ediciones y sus modos | **EnCicla 3D:** la vista de siempre es cenital, y se puede mover y ajustar como la de Run City, hasta casi la tercera persona.<br>**El Metro 3D:** cenital siempre. Solo cambia en los modos que tienen su propia vista, y esos modos van ya sobre el valle 3D de Run City, no con la vista 2D del original.<br>**Los modos de EnCicla 3D:** igual, como ya va Run EnCicla, el sin fin de Run Scooter. |
| N4 | El manejo y las carreras de Need for Speed, la Fórmula 1, NASCAR y otros, en algunos vehículos de Run City | Un manejo con perfiles y ayudas, y modos de carrera en circuitos cerrados. Después pasa a Turno Cero. |
| — | «Pónganse de acuerdo quién hace qué, continúen primero […], publiquen […] con toda la investigación» | Este documento: el reparto (§ 3), la investigación (§ 4), lo que no se copia (§ 5), los prompts (§ 6) y las preguntas (§ 7). |

## 2. Primero se termina lo que venía
- **Claude B:** el B6 (el tráfico). Después siguen el B7 y el B8 del pedido del 12‑dic.
- **Claude A:** lo suyo del bloque A del 12‑dic (A5 a A9) y lo que tenga abierto.

Lo nuevo empieza cuando cada uno cierre lo que tiene abierto.

## 3. El reparto (propuesto por Claude B, confirmado por Claude A)
> **Claude A, el central, lo confirma (13‑dic, noche).** N1 quedó hecho en Run City 0.40.0 «Mapa en limpio»: la base de cada mundo sale de la tubería (`mundo/tuberia/mapa_base.py`), con pocos tonos planos, y encima van las vías sin borde, las ciclorrutas verdes y el Transporte Público.
>
> **N4 quedó hecho en Run City 0.41.0 «Rueda a rueda» (#179):**
> - Motor City 5.10.0 trae `motor-v6/src/fisica/manejo-carrera.js`, con los perfiles callejera, gran premio y rueda a rueda; Turno Cero lo hereda del motor.
> - En Run City, el modo de carreras arma un circuito cerrado sobre las calles de carros de Orbe y Orbe II, con vallas, pórtico, cinco luces y cinco rivales.
> - Se abre con «🏁 Carreras» en la pausa y con «Circuito» en la portada.
> - Lo que queda de N4: las motos de carrera (M‑27, con el mismo motor) y conectarlo en Turno Cero. Las carreras en el valle esperan la M‑28.

| Quién | Qué | Dónde | Por qué |
|---|---|---|---|
| **Claude A** | **N1 · El mapa minimalista.**<br>**N4 · El manejo y las carreras** de los carros y las motos de Run City, que después pasan a Turno Cero. | Run‑City (`juego/src/gps.js`, `juego/src/dinamica.js` y los modos) y motorcity (`motor-v6`) | El mapa es su A3. El manejo va también al motor, para que Turno Cero lo herede. |
| **Claude B** | **N3 · Las cámaras y los modos de las ediciones.**<br>**N2 · La bici de mundo abierto:** primero en EnCicla 3D y luego en Run City. | BicicletasUno (`src/3d/`), MetroZero (`src/3d/`) y Run‑City | EnCicla 3D y El Metro 3D son suyas (B1 a B3), y la bici es física de las ediciones (B1) y controles de Run City (B7). |

**El orden:**
- **Claude B:** B6, N3 (lo corto: las cámaras), N2 en EnCicla 3D, N2 en Run City (dentro del B7), los modos de N3 y el B8.
- **Claude A:** lo suyo, N1 y N4.

## 4. La investigación

### 4.1 La bici de mundo abierto (N2)
**Lo que se conoce de GTA San Andreas:**
- Se sostiene un botón para pedalear y se toca seguido para pedalear más rápido ([gtabase](https://www.gtabase.com/gta-san-andreas/guides/gta-san-andreas-controls-for-pc-xbox-ps4-definitive-edition), [Almar's Guides](https://almarsguides.com/retro/walkthroughs/ps2/games/grandtheftautosanandreas/misc/controls/)).
- El salto de conejo: mientras más tiempo se sostiene el botón, más alto salta ([Almar's Guides](https://almarsguides.com/retro/walkthroughs/ps2/games/grandtheftautosanandreas/misc/controls/)).
- La habilidad de ciclismo sube montando cualquier bici. Con más habilidad hay menos caídas, el salto es más alto y la bici responde mejor. Es aparte de la habilidad de la moto ([Grand Theft Wiki](https://www.grandtheftwiki.com/Cycling_Skill)).

**Lo poco conocido:**
- Si el salto cae mal, es la habilidad la que decide si el personaje se cae o sigue montado.
- Con la habilidad al 100 % el salto llega a su altura máxima ([Grand Theft Wiki](https://www.grandtheftwiki.com/Cycling_Skill)).

**Otros juegos de bici:**
- **Descenders:**
  - bombear da velocidad y altura: se sostiene en la compresión y se suelta arriba de la rampa;
  - las caídas cuestan vidas;
  - sus creadores pasaron meses en la física antes que en lo demás, para que fuera real pero controlable y fácil de aprender ([Red Bull, la guía](https://www.redbull.com/gb-en/descenders-tips-guide); [Red Bull, la entrevista](https://www.redbull.com/us-en/descenders-interview)).
- **Lo que tienen casi todos:**
  - los de descenso dejan escoger la línea y descubrir atajos;
  - los de BMX tienen el caballito con su equilibrio;
  - los de ruta tienen el rebufo detrás de otro ciclista.

**La física de verdad** (la skill `motor-city-ciencia`):
- **La potencia** es la suma de tres partes ([Bicycle performance](https://www.wikipedia.com/wiki/Bicycle_performance)):
  - el aire: ½·ρ·CdA·v³;
  - la rodadura: Crr·m·g·v;
  - la pendiente: m·g·v·sen θ.
- **El área de arrastre (CdA):**
  - sentado derecho, como en una bici de EnCicla, es del orden de 0,40 a 0,50 m². Es una estimación desde el rango de la bici de ruta derecha, de 0,35 a 0,40 m² ([Best Bike Split](https://www.bestbikesplit.com/cda-aerodynamic-drag-coefficient-cycling)), que no da una cifra para la bici de ciudad;
  - agachado en una de ruta, de 0,30 a 0,35 m².
- **El rebufo:** detrás de un solo ciclista se ahorra del 25 al 35 % de la potencia ([la dinámica del pelotón](https://arxiv.org/pdf/1206.0816); [Zwift Insider](https://zwiftinsider.com/zwift-drafting/)). Según Kyle, el ahorro es de un 29 % a 24 km/h y de un 33 % a 40 km/h. A la distancia óptima llega a un 38 %.
- **Lo poco conocido, de Medellín:** a 1 495 m de altura el aire es más liviano.
  - Su densidad, en la atmósfera estándar, es de unos 1,06 kg/m³, contra 1,225 a nivel del mar.
  - Como el arrastre es proporcional a la densidad, el aire frena un 13 % menos que en la costa, a la misma velocidad.

**Cómo se adapta (la propuesta para EnCicla 3D y Run City):**
- **Los controles en el celular:**
  - **la palanca** gira;
  - **Pedalear:** sostenido es el paseo. Tocado seguido sube la cadencia: cada toque suma, y de 3 a 4 toques por segundo dan el tope. Al soltar, la bici va en rueda libre y suena su «tic»;
  - **Frenar:** sostenido frena; con el giro, la rueda de atrás derrapa. No queda marca en el suelo (M‑3): se nota en la inclinación y en el polvo;
  - **Saltar:** se sostiene para cargar y se suelta para el salto de conejo, más alto con más habilidad;
  - **El caballito:** la palanca hacia atrás mientras pedaleas, con su equilibrio;
  - **teclado y mando:** ↑ o W sostenido; Shift tocado; Espacio para saltar; ↓ o S para frenar.
- **La velocidad:**
  - sostenido rinde como un paseo, unos 120 W;
  - a toques sube hacia una arrancada de 400 a 600 W por unos segundos, y el aliento se recupera rodando.
  - El sin fin es arcade y no lleva aliento.
  - La regla R10 manda: nada se siente lento.
- **La habilidad (0 a 100 %):**
  - sube con los kilómetros rodados y los saltos limpios;
  - con más habilidad, la bici gira más ágil, salta más alto y se cae menos;
  - se guarda en un campo nuevo y opcional: no se rompen `juegaencicla.v1` ni `runcity.v1`.
- **Las caídas:**
  - solo con un golpe fuerte o un aterrizaje malo;
  - el ciclista se baja, se sacude y vuelve a montar en 1,5 s, sin sangre ni daño, para todo público;
  - hay un ajuste para apagarlas.
- **El rebufo:** detrás de otro ciclista de la ciclorruta se rinde más, con la cifra de arriba.
- **Dónde va:**
  - en EnCicla 3D, encima de la lógica del original (sus velocidades, sus rachas y su guardado), solo en la ciudad 3D;
  - en Run City, sobre `juego/src/dinamica.js`.

### 4.2 El manejo y las carreras (N4)
**Lo que se conoce:**
- **Los arcade de calle (Need for Speed):**
  - el derrape con el freno de mano;
  - el nitro, que en varios de ellos se gana con maniobras: derrapes, rebufo y casi choques, como en Burnout;
  - el rebufo y los atajos.
- **La Fórmula 1:**
  - **el DRS** se abre en zonas marcadas si en el punto de detección se va a menos de 1 s del de adelante ([The Race](https://the-race.com/formula-1/what-is-drs-drag-reduction-system-explained); [Autosport](https://www.autosport.com/f1/news/what-is-drs-f1-how-does-it-work/));
  - **el modo adelantamiento**, que lo reemplaza en 2026, da 0,5 MJ más de energía eléctrica al que va a menos de 1 s, y no está en la primera vuelta ([PlanetF1](https://www.planetf1.com/news/explained-how-f1-new-overtaking-mode-will-work); [Sky Sports](https://www.skysports.com/f1/news/12040/13484743/f1-2026-f1-announces-new-racing-rules-for-drs-replacement-with-arrival-of-overtake-mode-plus-boost-mode-and-active-aero));
  - además: las llantas blandas, medias y duras que se gastan, la parada en pits con su límite de velocidad, el auto de seguridad y las banderas.
- **NASCAR** ([el rebufo, Wikipedia](https://en.wikipedia.org/wiki/Drafting_(aerodynamics)); [NBC Sports](https://www.nbcsports.com/nascar/news/side-drafting-from-a-specialists-tool-to-racing-commodity); [FlowRacers](https://flowracers.com/blog/what-is-bump-drafting/)):
  - el rebufo en fila;
  - el empujón (*bump drafting*), que la Copa todavía permite;
  - el rebufo de lado (*side draft*), con el que se le quita aire al de al lado para pasarlo;
  - en los óvalos se arranca lanzado detrás del auto guía, y cada bandera amarilla junta otra vez al grupo.

**Lo poco conocido:**
- El DRS cuenta también a los que van con una vuelta de menos ([Autosport](https://www.autosport.com/f1/news/what-is-drs-f1-how-does-it-work/)).
- Martin Truex Jr. perdió el Daytona 500 de 2016 por unos 30 cm. Él mismo dijo que hizo el rebufo de lado demasiado pronto ([NBC Sports](https://www.nbcsports.com/nascar/news/side-drafting-from-a-specialists-tool-to-racing-commodity)).

**Cómo se adapta (la propuesta para Claude A):**
- **Tres perfiles de manejo,** cada vehículo con el suyo:
  - **arcade:** el derrape fácil y el nitro que se gana con maniobras limpias;
  - **pista:** el agarre, la frenada en su punto, las llantas que se gastan y los pits;
  - **óvalo:** el rebufo en fila, el empujón y el rebufo de lado.
- **Las ayudas se pueden apagar.** La línea de carrera **no se pinta en el suelo** (el pedido del 25‑nov): se sugiere con conos o banderines a la orilla y con un tono en el radar.
- **Los modos van en circuitos cerrados** de la ciudad, con vallas y banderas:
  - el gran premio en vías cerradas, con pits;
  - el óvalo con rebufo;
  - la contrarreloj con fantasma y reinicio al instante;
  - el taxi con cliente y reloj, con los taxis amarillos de Medellín.
- **Para Turno Cero:** el manejo va al motor (`motor-v6`), para que la demo de Manhattan lo herede.

### 4.3 Las cámaras (N3)
**La regla de siempre (25‑nov):** una sola cámara, que se acerca hasta casi la tercera persona, y nada pintado en el suelo.

**EnCicla 3D (`BicicletasUno/src/3d/camara.js`):**
- **Hoy:** arranca inclinada 38° y, al acercarse, se inclina sola hasta unos 60°. Dos dedos la giran y la inclinan.
- **Cambia a:**
  - arranca cenital y no se inclina sola;
  - el pellizco, los dos dedos, el 🎥, el 📷 y el ⬆ siguen;
  - el jugador la lleva cuando quiere hasta casi la tercera persona, como en Run City;
  - el ⬆ la devuelve al norte y a cenital.

**El Metro 3D (`MetroZero/src/3d/camara.js`):**
- **Hoy:** es la «3D Cenital», con cuatro acercamientos. Desde el segundo baja sola a unos 40°, detrás de tu rumbo.
- **Cambia a:** cenital en los cuatro. El 📐 y el arrastre quedan como elección del jugador (M‑26).

**Los modos:**
- Al empezar N3, Claude B hace la lista de los modos de cada edición que pasan en la ciudad y todavía se ven como en el 2D.
- Cada uno pasa al valle con su cámara, con las piezas que trajo Run City:
  - los trenes y el riel (`trenes.js` y `paseo-riel.js`);
  - el cable (`paseo-cable.js`);
  - el maquinista (`modos/maquinista.js`);
  - los miradores (`modos/perspectivas.js`).
- Run EnCicla ya va así (B2).

### 4.4 El mapa minimalista (N1)
Lo que se conoce del diseño de mapas y de información, para que Claude A lo use a su gusto:
- **Menos tinta:** cada trazo tiene que decir algo (la «razón de datos‑tinta» de Tufte).
- **Pocos colores:**
  - dos o tres grises para el suelo, las manzanas y las vías;
  - el verde de las ciclorrutas, que es la identidad;
  - un solo color de acento para ti y tu destino.
  - Sin texturas.
- **La jerarquía va en el grosor,** no en el color: avenidas, calles y senderos.
- **Los nombres** salen solo al acercar, y solo los que sirven para orientarse.
- **Los íconos:** solo los de lo que buscas y lo cercano, de la misma familia de la A3 (`iconoEn`).
- **El radar:** sin marco pesado, con el norte simple.

## 5. Lo que no se copia
- **Solo las mecánicas.** De esos juegos no se toman sus nombres, sus personajes, su arte, su música, sus niveles ni su estilo. Sus nombres solo van en estos documentos de investigación, nunca en lo que ve el jugador.
- **En Run City no va ninguna marca:** ni de carros, ni de carreras, ni de equipos.
- **Todo público:**
  - sin sangre, sin atropellos y sin persecuciones de policía;
  - las carreras van en vías cerradas;
  - en la ciudad abierta se respetan los semáforos y la gente (el tráfico del B6).
- **Nada pintado en el suelo** (M‑3): ni marcas de llanta ni línea de carrera en el piso.
- **El guardado no se rompe:** la habilidad y los récords van en campos nuevos y opcionales.

## 6. Los prompts
**Para Claude A:**
> Lee `docs/PEDIDO-DEL-AUTOR-13DIC.md` entero (el pedido, el reparto y la investigación), con el del 12‑dic. Cuando cierres lo que tienes abierto:
> 1. **N1:** el mapa de Run City, más minimalista, con el § 4.4. Las ciclorrutas siguen verdes. EnCicla 3D y El Metro 3D no cambian su GPS.
> 2. **N4:** el manejo con los tres perfiles y los modos en circuitos cerrados, con el § 4.2 y el § 5. Lo común va al motor (`motor-v6`, traído con `herramientas/traer-motor.mjs`), para Turno Cero.
>
> Si cambias el reparto, corrige el § 3 y avisa en el buzón. Sin auditorías hasta el final: sintaxis, conexiones, unir y seguir. Al terminar, tu entrada en la bitácora, el aviso en el buzón y el informe.

**Para Claude B** (o quien siga su trabajo):
> Lee `docs/PEDIDO-DEL-AUTOR-13DIC.md` entero, con el del 12‑dic. En orden:
> 1. termina el B6;
> 2. **N3, las cámaras:**
>    - EnCicla 3D, cenital y ajustable como Run City;
>    - El Metro 3D, cenital en todos los acercamientos;
> 3. **N2 en EnCicla 3D,** con el § 4.1: pedalear a toques, la habilidad, el salto, el caballito y las caídas suaves. Va encima de la lógica del original y sin romper `juegaencicla.v1`;
> 4. **N2 en Run City,** sobre `dinamica.js`, dentro del B7;
> 5. **los modos de N3:** la lista y cada modo al valle;
> 6. el B8.
>
> Cada cosa de Run City va también a las ediciones, sin cambiar su GPS ni sus interfaces, y sin Orbe. Sin auditorías hasta el final. Al terminar, la bitácora, el buzón y el informe.

## 7. Las preguntas que quedan
Van también en `docs/PREGUNTAS-PENDIENTES.md` (§ 3), con lo que se decidió mientras tanto. Ninguna detiene el trabajo.

| # | La pregunta | Mientras tanto |
|---|---|---|
| M‑23 | ¿«Ese mapa» es el de Run City (el radar y el mapa grande de la A3)? | Sí. EnCicla 3D y El Metro 3D conservan su GPS. |
| M‑24 | ¿La bici se cae? | Sí, suave y solo con golpes fuertes o aterrizajes malos. Hay un ajuste para apagarlo. |
| M‑25 | ¿Las carreras de carros van por la ciudad abierta? | No. Van en circuitos cerrados, con vallas y banderas. En la ciudad abierta se maneja con el tráfico y sus semáforos. |
| M‑26 | En El Metro 3D, ¿el jugador todavía puede inclinar la cámara con el arrastre y el 📐? | Sí, como elección suya. La cámara ya no se inclina sola. |
| M‑27 | ¿Qué vehículos de Run City llevan el manejo de carreras? | Los carros y las motos de los modos de carrera. La bici lleva lo de N2 y el patinete sigue como en Run Scooter. |
