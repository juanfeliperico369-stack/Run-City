# Las preguntas pendientes para el autor

> **Las guardó Claude B el 6‑dic‑2026, como pidió el autor:** «guarda todas las preguntas que no he podido contestar para hacerlo después; por ahora tómate licencias creativas y sigue trabajando».
>
> Cada pregunta trae:
> - su contexto y las opciones;
> - **lo que se hace mientras tanto**, que es la licencia creativa: lo que el autor no ha decidido no frena el trabajo, pero tampoco se vuelve definitivo.
>
> **Cuando el autor responda:**
> - se marca ✅ con su respuesta y la fecha;
> - quien la aplique lo anota en la bitácora.
>
> **Cualquier IA puede sumar preguntas** al final de su sección, con el mismo formato. Ninguna se borra: una que ya no aplique se marca ⏹ con la razón.

## 1. Para publicar Run City (la F7)
Son las más urgentes: sin ellas no se sube nada a Google Play. El detalle está en `docs/F7-PULIR-Y-PUBLICAR.md`, § 2.

| # | La pregunta | Las opciones | Mientras tanto |
|---|---|---|---|
| P‑1 | **¿Cuál es el nombre del paquete definitivo?** En Google Play no se cambia después de publicar. | Hoy es `com.runcity.orbe`, que es provisional. Se propone uno corto y propio, como `co.runcity.juego`. EnCicla y El Metro tendrían cada uno el suyo. | Se queda `com.runcity.orbe` en los APK de prueba. |
| P‑2 | **¿Qué tipo de cuenta de Play Console?** | **Personal:** 25 USD una sola vez, pide la cédula y exige la prueba cerrada con 12 personas durante 14 días.<br>**De organización:** pide una empresa con número D‑U‑N‑S.<br>Una cuenta personal no se convierte después en una de organización. | Nada: la cuenta la abre el autor. |
| P‑3 | **¿Para qué público?** | **«Todo público», con menores de 13 años:** hay que cumplir la política de Familias. Sin anuncios ni datos se puede, pero la revisión es más estricta.<br>**«13 años o más»,** con el contenido apto para todos. | El contenido sigue apto para todos. |
| P‑4 | **¿El precio?** | Gratis, sin anuncios y sin compras, como hoy. | Gratis. |
| P‑5 | **¿En qué países?** | Colombia primero, o toda Latinoamérica. | Colombia. |
| P‑6 | **¿Qué correo de contacto público?** Lo piden la ficha y la política de privacidad. | Uno que el autor quiera hacer público. | `privacidad.html` dice `[CORREO DE CONTACTO]`. Ninguna IA pone un correo por su cuenta. |
| P‑7 | **¿Se cambia «el aguardiente con los amigos»?** Es el pasatiempo de una personalidad de la gente del valle (`contenido/run-city/personalidades-valle.json`). | Cambiarla por «el tinto con los amigos», para la clasificación más baja (PEGI 3), o dejarla como está. | Queda como está. El cambio es de una línea. |
| P‑8 | **A‑8, «Sin prisa»:** ¿un ajuste que quite el reloj de los encargos y de la carrera, o que les dé más tiempo? | Quitarlo, alargarlo o no hacerlo. | No se programa, porque cambia el juego. |
| P‑9 | **A‑9, «Leer en voz alta»:** ¿las páginas perdidas y los diálogos se leen con la voz del teléfono? | Sí: sin internet, y si el teléfono no tiene la función, el botón no aparece. O no. | No se programa. |

**No son preguntas, son cosas que solo puede hacer el autor:**
- abrir la cuenta de Play Console y verificarse como desarrollador **antes de 2027**: sin la verificación, el APK de GitHub dejará de instalarse en los teléfonos certificados de Colombia;
- crear la clave de subida (ninguna llave va al repositorio);
- probar el APK 0.26.0 en un teléfono con Android 16, con el gesto de «atrás» predictivo y en una tableta.

## 2. Turno Cero (la F6)
El plano está en `docs/F6-TURNO-CERO.md`. Las 8 preguntas del 5‑dic ya están respondidas (su § 7).

| # | La pregunta | Las opciones | Mientras tanto |
|---|---|---|---|
| T‑1 | **¿Cómo quiere revisar el guion nuevo (F6.3)?** Lo propone Gemini con Claude B, y el autor lo aprueba antes de programarlo. | Una página con la idea, los personajes y los actos, o el guion completo por escenas. | La historia no se programa. El mundo abierto de Manhattan sigue creciendo, porque no depende de ella. |
| T‑2 | **¿Cuándo «probemos»?** Las pruebas honestas de la escena de Manhattan en el navegador, a 412 × 860 y a 860 × 412, esperan su palabra. | Cuando diga el autor. | Se revisan la sintaxis, los enlaces y la lógica en Node. Claude A ya abrió la escena el 6‑dic: queda lista en 2 s, una partida abre en el Central Park y el jugador no entra al Reservorio. |
| T‑3 | **¿Le sirven las licencias creativas de Manhattan?** Se pueden cambiar sin tocar nada más. | Sí o no, una por una:<br>**a.** los 7 puentes cerrados por obras en la otra orilla, hasta que llegue el viaje de la F6.4;<br>**b.** el Memorial del 11 de Septiembre y la Tumba de Grant como zonas de respeto, donde se entra a pie y en silencio;<br>**c.** los puentes con su altura real sobre el agua, de unos 40 m (65 m en el George Washington);<br>**d.** la otra orilla (Nueva Jersey, Brooklyn, Queens y el Bronx) como una silueta lejana, sin calles;<br>**e.** los tres puentes del río Harlem (el Washington, el Alexander Hamilton y el High Bridge) más bajos de lo real. En los datos, su punta de Manhattan llega a media cuesta del acantilado y no arriba, y una calle del suelo no se levanta. El High Bridge queda entre 9 y 14 m sobre el río, cuando en la realidad pasa a 43 m. La otra opción es subir a mano su punta de Manhattan. | Se hacen así. La **c**, la **d** y la **e** son del 6‑dic, en el #74 de motorcity: los otros 7 puentes ya van a su altura real (el George Washington, a 67,6 m) y la silueta está en el índice. |

## 3. Motor City y los juegos de antes
| # | La pregunta | Las opciones | Mientras tanto |
|---|---|---|---|
| M‑1 | **¿Cuándo se agrega «Un día en EnCicla»** (la apertura y el cierre de estaciones, P12, la fase F del pedido del 25‑nov)? Además falta el permiso de la lámina. | Cuando diga el autor. | Es solo un plan (`motorcity/docs/PEDIDO-DEL-AUTOR-2026-11-25.md`, § 4). Nadie lo programa. |
| M‑2 | **¿Las fases C, D y E del pedido del 25‑nov quedan cubiertas por Run City?** Son los controles, «nada pintado en el suelo» y un solo mundo 3D. | Darlas por cerradas, porque Run City y sus derivados ya son ese mundo, o seguirlas en los juegos viejos. | Se tratan como cubiertas por Run City. Nadie las programa en los juegos viejos. |
| M‑3 | **¿Las marcas de llanta cuentan como «pintado en el suelo»?** Están en A‑P4 de Pako 2 (`docs/referencias/pako-2.md`). | Sí, y no se dibujan; o no, y quedan unos segundos y se borran. | No se dibujan. |
| M‑4 | **¿Se completa el aeropuerto de Rionegro?** | La torre de control, las mangas de los muelles, los números de la pista («18» y «36»), las luces de la pista de noche y un avión que despega. | Queda como está (`docs/RELEVO-2DIC.md`). |
| M‑5 | **¿Se amplía alguna zona detallada del valle?** | Las que diga el autor (`docs/valle/F3-DOCUMENTO-MAESTRO.md`). | Quedan las de hoy. |

## 4. Preguntas de antes que quedaron sin respuesta
Son del 28 y el 29‑nov. Muchas otras de esos días sí se respondieron, como lo de las estrellas, las lomas, «Avanza solo», el Reparto exprés y la cámara.

| # | La pregunta | Mientras tanto |
|---|---|---|
| V‑1 | **¿El día de 24 minutos está bien?** GTA San Andreas usa el mismo: un minuto del juego es un segundo de verdad. ¿O lo prefiere más largo? | Un día dura 24 minutos. En los ajustes se puede dejar fijo de mañana, de tarde o de noche. |
| V‑2 | **¿Qué más se compra con estrellas en Orbe?** ¿Pinturas, mascotas, estelas o algún vehículo especial? | Lo de hoy: las estrellas son prestigio y se gastan en Orbe. |
| V‑3 | **¿Quiere también una «Carrera de bolsillo»**, la ciclovía en 2D? ¿O basta la Racha de bolsillo? Gemini ya tiene su diseño (`docs/arte/mapa-repartidor-y-bolsillo.md`). | Basta la Racha de bolsillo. |
| V‑4 | **¿Cuánto debe durar una racha?** | La de hoy. |
| V‑5 | **¿Le parecen bien los relojes de M‑03 y M‑05**, los encargos del prólogo? | Se quedan como están. |
| V‑6 | **¿Quiere que una IA vigile los PR** hasta que Claude A los una? | No hace falta: Claude A revisa y une. |
