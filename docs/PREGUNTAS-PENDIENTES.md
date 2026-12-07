# Las preguntas pendientes para el autor

> **Las guardaron Claude B y Claude A el 6‑dic‑2026, como pidió el autor:** «guarda todas las preguntas que no he podido contestar para hacerlo después; por ahora tómate licencias creativas y sigue trabajando». Cada uno armó su lista a la vez. Este es el documento único que salió de juntarlas.
>
> Cada pregunta trae:
> - su contexto y las opciones;
> - **lo que se hace mientras tanto**, que es la licencia creativa: lo que el autor no ha decidido no frena el trabajo, pero tampoco se vuelve definitivo.

**Cómo se usa (todas las IA):**
- **Lo provisional se hace de modo que se pueda deshacer:**
  - los ajustes nuevos vienen apagados;
  - no se borra nada;
  - no se rompe el guardado.
- **Si encuentras una pregunta nueva, no te detengas:**
  1. anótala al final de su sección, con el número siguiente y el mismo formato;
  2. escribe qué decidiste mientras tanto y en qué PR;
  3. sigue trabajando.
- **Cuando el autor responda:**
  - se marca ✅ con su respuesta y la fecha, y la pregunta pasa a «Ya contestadas», al final;
  - quien la aplique lo anota en la bitácora.
- **Ninguna pregunta se borra.** Una que ya no aplique se marca ⏹ con la razón.
- **Las reglas de siempre siguen mandando:**
  - nada de marcas ajenas en Run City;
  - todo público y nada de datos personales;
  - pruebas honestas;
  - nadie sube directo a `main`.

  Lo que choque con el pedido del autor del 25‑nov sobre las cámaras y el arte se queda como está.

## 1. Para publicar Run City (la F7)
Son las más urgentes: sin ellas no se sube nada a Google Play. El detalle está en `docs/F7-PULIR-Y-PUBLICAR.md`, § 2.

| # | La pregunta | Las opciones | Mientras tanto |
|---|---|---|---|
| P‑1 | **¿Cuál es el nombre del paquete definitivo?** En Google Play no se cambia después de publicar. | Hoy es `com.runcity.orbe`, que es provisional. Se propone uno corto y propio, como `co.runcity.juego`. EnCicla y El Metro tendrían cada uno el suyo. | Se queda `com.runcity.orbe` en los APK de prueba. |
| P‑2 | **¿Qué tipo de cuenta de Play Console?** | **Personal:** 25 USD una sola vez. Pide la cédula y exige la prueba cerrada con 12 personas durante 14 días.<br>**De organización:** pide una empresa con número D‑U‑N‑S.<br>Una cuenta personal no se convierte después en una de organización. | Nada: la cuenta la abre el autor. |
| P‑3 | **¿Para qué público?** | **«Todo público», con menores de 13 años:** hay que cumplir la política de Familias. Sin anuncios ni datos se puede, pero la revisión es más estricta.<br>**«13 años o más»,** con el contenido apto para todos. | El contenido sigue apto para todos, sin datos ni anuncios, así que sirve para cualquiera de las dos. |
| P‑4 | **¿El precio?** | Gratis, sin anuncios y sin compras, como hoy. | Gratis. |
| P‑5 | **¿En qué países?** | Colombia primero, o toda Latinoamérica. | Colombia. |
| P‑6 | **¿Qué correo de contacto público?** Lo piden la ficha y la política de privacidad. | Uno que el autor quiera hacer público. | Se dejan los marcadores:<br>- `privacidad.html` dice `[CORREO DE CONTACTO]`;<br>- los documentos de la DNDA dicen `[TU NOMBRE COMPLETO]`, `[CÉDULA]` y `[CORREO DE CONTACTO]`.<br>Ninguna IA pone esos datos por su cuenta. |
| P‑7 | **¿Se cambia «el aguardiente con los amigos»?** Es el pasatiempo de una personalidad de la gente del valle (`contenido/run-city/personalidades-valle.json`). | Cambiarla por «el tinto con los amigos», para la clasificación más baja (PEGI 3), o dejarla como está. | Queda como está. El cambio es de una línea. |
| P‑8 | **A‑8, «Sin prisa»:** ¿un ajuste que quite el reloj de los encargos y de la carrera, o que les dé más tiempo? | Quitarlo, alargarlo o no hacerlo. | **Licencia creativa, hecha en la 0.27.0 (Claude A):**<br>- un ajuste **apagado por defecto** da el doble de tiempo a los encargos, la racha y las misiones con reloj;<br>- no quita el reloj y no da más premio;<br>- la carrera contra el rival no tiene reloj, así que no cambia.<br>Si el autor prefiere otra cosa, se cambia en `juego/src/tiempo.js`. |
| P‑9 | **A‑9, «Leer en voz alta»:** ¿las páginas perdidas y los diálogos se leen con la voz del teléfono? | Sí: sin internet, y si el teléfono no tiene la función, el botón no aparece. O no. | **Licencia creativa, hecha en la 0.27.0 (Claude A):**<br>- un ajuste **apagado por defecto** lee los diálogos y las páginas;<br>- cada página encontrada trae un botón «🔊 Leer»;<br>- sin voz en español no aparece nada.<br>La WebView del APK no trae voz, así que hoy solo aparece en la web. En el APK pediría un complemento nativo. |

**No son preguntas, son cosas que solo puede hacer el autor:**
- abrir la cuenta de Play Console y verificarse como desarrollador **antes de 2027**. Sin la verificación, el APK de GitHub dejará de instalarse en los teléfonos certificados de Colombia;
- crear la clave de subida (ninguna llave va al repositorio);
- probar el APK 0.26.0 en un teléfono con Android 16, con el gesto de «atrás» predictivo y en una tableta;
- recorrer los menús con TalkBack en un teléfono (A‑7).

## 2. Turno Cero (la F6)
El plano está en `docs/F6-TURNO-CERO.md`. Las 8 preguntas del 5‑dic ya están respondidas (su § 7).

| # | La pregunta | Las opciones | Mientras tanto |
|---|---|---|---|
| T‑1 | **¿Cómo quiere revisar el guion nuevo (F6.3)?** Lo propone Gemini con Claude B, y el autor lo aprueba antes de programarlo. | Una página con la idea, los personajes y los actos, o el guion completo por escenas. | La historia no se programa. El mundo abierto de Manhattan sigue creciendo, porque no depende de ella. |
| T‑2 | **¿Cuándo «probemos»?** Las pruebas honestas de la escena de Manhattan en el navegador, a 412 × 860 y a 860 × 412, esperan su palabra. | Cuando diga el autor. | - Se revisan la sintaxis, los enlaces y la lógica en Node.<br>- Claude A revisa cada PR con una prueba de humo: que cargue, que se camine y que no haya errores. Ya abrió la escena el 6‑dic: queda lista en 2 s, una partida abre en el Central Park y el jugador no entra al Reservorio.<br>- Si la F6.0 le pone una CI a Turno Cero, será solo esa prueba de humo. |
| T‑3 | **¿Le sirven las licencias creativas de Manhattan?** Se pueden cambiar sin tocar nada más. | Sí o no, una por una:<br>**a.** los 7 puentes cerrados por obras en la otra orilla, hasta que llegue el viaje de la F6.4;<br>**b.** el Memorial del 11 de Septiembre y la Tumba de Grant como zonas de respeto, donde se entra a pie y en silencio;<br>**c.** los puentes con su altura real sobre el agua, de unos 40 m (65 m en el George Washington);<br>**d.** la otra orilla (Nueva Jersey, Brooklyn, Queens y el Bronx) como una silueta lejana, sin calles;<br>**e.** los tres puentes del río Harlem (el Washington, el Alexander Hamilton y el High Bridge) más bajos de lo real. En los datos, su punta de Manhattan llega a media cuesta del acantilado y no arriba, y una calle del suelo no se levanta. El High Bridge queda entre 9 y 14 m sobre el río, cuando en la realidad pasa a 43 m. La otra opción es subir a mano su punta de Manhattan. | Se hacen así. La **c**, la **d** y la **e** son del 6‑dic, en el #74 de motorcity: los otros 7 puentes ya van a su altura real (el George Washington, a 67,6 m) y la silueta está en el índice. |

## 3. Motor City y los juegos de antes
| # | La pregunta | Las opciones | Mientras tanto |
|---|---|---|---|
| M‑1 | **¿Cuándo se agrega «Un día en EnCicla»?** Es la apertura y el cierre de estaciones (P12), la fase F del pedido del 25‑nov. Además falta el permiso de la lámina, que parece material de EnCicla. | Cuando diga el autor. | Es solo un plan (`motorcity/docs/PEDIDO-DEL-AUTOR-2026-11-25.md`, § 4). Nadie lo programa. |
| M‑2 | **¿Las fases C, D y E del pedido del 25‑nov quedan cubiertas por Run City?** Son los controles, «nada pintado en el suelo» y un solo mundo 3D. | Darlas por cerradas, porque Run City y sus derivados ya son ese mundo, o seguirlas en los juegos viejos. | Se tratan como cubiertas por Run City. Nadie las programa en los juegos viejos. |
| M‑3 | **¿Las marcas de llanta cuentan como «pintado en el suelo»?** Están en A‑P4 de Pako 2 (`docs/referencias/pako-2.md`). | Sí, y no se dibujan; o no, y quedan unos segundos y se borran. | No se dibujan. El derrape, si se hace, se nota en la inclinación y en el polvo que se levanta. |
| M‑4 | **¿Se completa el aeropuerto de Rionegro?** | La torre de control, las mangas de los muelles, los números de la pista («18» y «36»), las luces de la pista de noche y un avión que despega. | Queda como está (`docs/RELEVO-2DIC.md`). |
| M‑5 | **¿Se amplía alguna zona detallada del valle?** | Las que diga el autor (`docs/valle/F3-DOCUMENTO-MAESTRO.md`). | Quedan las de hoy. |
| M‑6 | **¿Cuándo se cambian los enlaces de EnCicla 3.x y El Metro 3.x?** Siguen publicados los juegos de antes (BicicletasUno y MetroZero). Sus gemelos sobre el mundo de Run City son las ediciones derivadas de la F5, cada una con su APK. | Cambiar los enlaces cuando los derivados estén completos, o dejar los dos. | Los juegos de antes siguen publicados como están, y los derivados se publican aparte. |
| M‑7 | **¿Se usan los logos oficiales de EnCicla y del Metro?** Solo con la licencia de sus dueños (regla 5 del plan). | Pedir la licencia, o seguir sin ellos. | Sin logos oficiales. En Run City se llaman «Las Bicis» y «El Transporte Público». |
| M‑8 | **¿Se cambia la firma del APK de El Metro 3.x?** Hoy se firma con la clave de desarrollo del repositorio MetroZero. | Dejarla, o pasar a una clave propia. Con la clave nueva, las APK ya instaladas no se actualizan: hay que desinstalarlas primero. | Igual. |
| M‑9 | **¿Las portadas C‑72 de El Metro van a la tienda o a las redes?** | La ficha de la tienda, las redes o las dos. | Son arte de promoción. |
| M‑10 | **La utilería que sale volando (A‑P5): ¿dónde y cuánta?** La 0.28.0 pone conos, cajas y materas en los andenes de Orbe y una fila de siete conos en la Plaza de la Rotativa. Salen volando al golpearlos y vuelven a su lugar. | Más o menos piezas; otras cosas (canecas, sillas de plástico, bultos de mercado); también en el Valle de Aburrá y en Guatapé; que tumbarlas dé puntos o no. | **Licencia creativa, hecha en la 0.28.0 (Claude A):**<br>- solo en la isla de Orbe (y Orbe II): el Centro del valle va cerca de su tope de 45 llamadas de dibujo, y la utilería suma hasta 3 (con el motor 5.6.1);<br>- un grupo (una matera, dos cajas o dos o tres conos) cada 100 m de calle, más o menos, en el borde del andén. No van en el campo, el aeropuerto, las glorietas, los puentes ni las calzadas;<br>- no da puntos ni frena al jugador: es para jugar con ella.<br>Para el valle, primero se mide el Centro con ella. Se cambia en `_ponerUtileria` de `juego/src/mundo.js`. |
| M‑11 | **¿Así se sienten los modos arcade de EnCicla 3D?** Son tres y se abren desde la portada («Arcade») y desde la pausa:<br>- **Préstamo:** renovar la bici de estación en estación antes de que se venza;<br>- **Bajada de Las Palmas:** contrarreloj del Alto a El Poblado, en cuatro tramos;<br>- **Apoyo:** abrir las estaciones de una zona, tres por turno. | Más o menos tiempo; más o menos trayectos y tramos; una bajada más rápida o más lenta; otras medallas; otros premios. | **Licencia creativa, hecha en el #126 (Claude B):**<br>- **Préstamo:** 4 trayectos de 300 a 700 m en línea recta. El plazo es la ruta del GPS a 6,6 m/s (0,3 m/s más en cada trayecto), más 14 s. Llegar tarde es una amonestación, y la tercera es la suspensión. El combo multiplica las hojas hasta ×4;<br>- **Las Palmas:** 11,7 km y 970 m de bajada, en cuatro tramos de unos 3 km, con un control cada 450 m. Mientras dura, la bici va 1,35 veces más rápido. La medalla sale de la velocidad media: oro desde 13,5 m/s (48,6 km/h) y plata desde 11,5 m/s (41,4 km/h);<br>- **Apoyo:** 3 estaciones por turno, en la zona de la estación pendiente más cercana. La zona se completa en varios turnos, y cuando todas están abiertas empieza otra temporada.<br>Con «Sin prisa», los plazos son el doble. Todo se cambia en las constantes del principio de `juego/src/modos/encicla-arcade.js`. |
| M‑12 | **¿Cuánto dura un turno de Maquinista?** En El Metro 3D se conduce el Metro o el tranvía con la palanca de muescas (P1 a P4, N, B1 a B5 y EM): hay que parar en la marca, abrir las puertas, cumplir el horario y cuidar la comodidad. | Turnos más cortos o más largos; elegir cuántas paradas; un turno de la línea entera. | **Licencia creativa, hecha en el #126 (Claude B):** 4 paradas por turno, unos 7 minutos. El turno da Créditos según su nota (precisión, puntualidad y comodidad) y según las paradas, y guarda el récord. Se cambia con `paradas` en `iniciarTurno` de `juego/src/modos/maquinista.js`. |
| M‑13 | **¿Así se siente la Sala de Control de EnCicla 3D?** Es el «Monitoreo» del original: un día de servicio en un panel sobre el valle, con balance, técnicos y estaciones cerradas que abrir. Se abre desde «Arcade». | Un día más largo o más corto; otra meta; más o menos estaciones, camiones y técnicos; otros premios. | **Licencia creativa, hecha el 7‑dic (Claude B):**<br>- de 5:30 a 22:00 en 4 minutos de verdad, con 16 estaciones reales del valle (4 por zona: Centro, Norte, Sur y occidente del río);<br>- la gente sale de los barrios en la mañana y de los trabajos y las universidades en la tarde;<br>- 2 camiones de balance y 2 técnicos;<br>- **meta: 75 % de servicio**. Quien atiende una alerta cada 5 s la pasa, y sin hacer nada queda lejos;<br>- paga de 45 a 400 hojas, como un encargo o algo más;<br>- la novedad del día (`contenido/encicla/novedades.json`) cambia la demanda, una por día, la misma para todos.<br>Se cambia en `SALA`, al principio de `juego/src/modos/sala-control.js`. |
| M‑14 | **¿Así se siente el Puesto de Control de El Metro 3D?** Junta el «Despacho» y «Un día de operación» del original: las líneas A, B y T, cada una con su patio, su aguja y su señal. Se abre desde la portada y desde la pausa. | Un turno más largo, o el día entero hasta las 23:00; otra meta; más líneas (los cables); choques como en el original en vez del frenado automático; otros premios. | **Licencia creativa, hecha el 7‑dic (Claude B):**<br>- el turno de la mañana, de 4:30 a 10:30, en 6 minutos de verdad: cada segundo es un minuto;<br>- la flota (6 trenes en la A, 3 en la B y 4 en el tranvía) sale del patio a su hora. A las 6:00 salen 4 refuerzos y desde las 9:15 vuelven al patio. Dos trenes reportan una falla y se cambian por el de reserva;<br>- despachar arma la ruta de salida, como en un puesto de verdad, y después de cada tren la aguja vuelve sola a Recto. Así un toque basta para cada salida;<br>- el frenado automático (ATP) no deja que dos trenes queden a menos de 2 minutos, así que no hay choques. El error es la ruta equivocada, un tren en servicio que entra al patio; a la tercera, el supervisor toma el turno;<br>- **meta: 90 % de puntualidad** (3 minutos de retraso o menos). Tocando el panel cada 2 a 4 s se pasa, cada 8 s no, y sin tocarlo queda en cero;<br>- paga de 60 a 200 Créditos.<br>Se cambia en `PUESTO` y `LINEAS_PUESTO`, al principio de `juego/src/modos/puesto-control.js`. |

## 4. Los datos del mundo
| # | La pregunta | Las opciones | Mientras tanto |
|---|---|---|---|
| D‑1 | **¿Se usa el catastro de Medellín para las alturas de los edificios?** Su capa de construcciones tiene 1 135 621 piezas, y el 96,7 % trae el número de pisos (medido el 23‑nov). Hoy, en el valle, menos del 1 % de las alturas es medida. | La licencia es un copyright de la Subsecretaría de Catastro: pedirle permiso, o seguir con OpenStreetMap y las tipologías. | No se integra. |
| D‑2 | **¿Se usa el relieve LiDAR de 1 m** (el MDT, con licencia CC BY‑SA 4.0)? Es mucho más fino que el SRTM de 30 m, que además mide parte de los techos. | El «compartir igual» podría obligar a publicar los datos del mundo con la misma licencia. Usarlo así, o seguir con el SRTM. | No se integra. |
| D‑3 | **¿Dónde van las 9 estaciones del EnCicla original que no caben en el valle?** De las 133 del juego del autor, 124 están en el valle: cada una en el andén libre más cercano a su punto, a lo largo de su calle. Las otras 9 no tienen un andén libre a menos de 140 m: Fabricato (Bello); Parque Explora, Avenida Caracas, Avenida 80 y C4TA (Medellín); y Los Naranjos, Villa Paula, Ditaires y Pilsen (Itagüí). | Ponerlas a mano donde diga el autor; buscarles sitio más lejos; o dejarlas fuera. | Quedan fuera por ahora, en el #126 (Claude B). Los modos de EnCicla 3D usan las 126 estaciones que hay en el valle: las 124 del original y 2 que ya estaban puestas a mano (Parque Bolívar y Avenida La Playa). Se ponen a mano en § 2b de `herramientas/hitos-valle.mjs`. |
| D‑4 | **¿Con cuánto detalle se ve el valle de lejos?** Desde un mirador o desde el aire, lo que está a más de 400 m no son sectores: es una silueta de todo el valle (`mundo/valle/ciudad/silueta.json`, 391 KB, una llamada de dibujo). Lleva el relieve cada 300 m, el tapete de la ciudad y 4 711 volúmenes altos. En el borde de lo cargado, sus bloques todavía se ven cuadrados. | Más detalle: con el relieve cada 150 m, el archivo pesaría unas tres veces más (cerca de 1,2 MB); o así. | Así, en el #126 (Claude B). Para volverla a hacer se necesita internet una vez, porque `mundo/tuberia/valle/silueta.py` baja los mosaicos del relieve (AWS Terrain Tiles). La misma corrida da los mismos bytes. |
| D‑5 | **¿Se agrega la perspectiva de Colombia?** El autor mandó un mapa de Colombia junto a una foto del valle desde el aire, cuando pidió «ver la ciudad desde diferentes perspectivas». Los Miradores de hoy son 11 vistas del valle: el valle entero, tres desde el aire a unos 450 m, y los cerros y miradores. | Una vista del país con el valle marcado, con el contorno de Natural Earth (dominio público); o solo el valle. | Solo el valle, en el #126 (Claude B). La vista del país queda para Codex, porque necesita los datos de Natural Earth. |

## 5. Preguntas de antes que quedaron sin respuesta
Son del 28 y el 29‑nov. Muchas otras de esos días sí se respondieron, como las de las estrellas, las lomas, «Avanza solo», el Reparto exprés y la cámara.

| # | La pregunta | Mientras tanto |
|---|---|---|
| V‑1 | **¿El día de 24 minutos está bien?** GTA San Andreas usa el mismo: un minuto del juego es un segundo de verdad. ¿O lo prefiere más largo? | Un día dura 24 minutos. En los ajustes se puede dejar fijo de mañana, de tarde o de noche. |
| V‑2 | **¿Qué más se compra con estrellas en Orbe?** ¿Pinturas, mascotas, estelas o algún vehículo especial? | Lo de hoy: las estrellas son prestigio y se gastan en Orbe. |
| V‑3 | **¿Quiere también una «Carrera de bolsillo»**, la ciclovía en 2D? ¿O basta la Racha de bolsillo? Gemini ya tiene su diseño (`docs/arte/mapa-repartidor-y-bolsillo.md`). | Basta la Racha de bolsillo. |
| V‑4 | **¿Cuánto debe durar una racha?** | La de hoy. Con «Sin prisa» encendido, el doble. |
| V‑5 | **¿Le parecen bien los relojes de M‑03 y M‑05**, los encargos del prólogo? | Se quedan como están. Con «Sin prisa» encendido, tienen el doble. |
| V‑6 | **¿Quiere que una IA vigile los PR** hasta que Claude A los una? | No hace falta: Claude A revisa y une. |

## Ya contestadas
- **Las 8 preguntas de Turno Cero** (5‑dic): `docs/F6-TURNO-CERO.md`, § 7.
- **El peso del APK** (5‑dic): «Todo en el APK», con un tope de 60 MB.
- **Las 3 monedas** del § 14 del plan: están en el juego desde la F3, como se propusieron.
