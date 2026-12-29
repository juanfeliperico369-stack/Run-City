# Bitácora · Run City

Formato: fecha · versión · qué cambió · qué se probó · qué falta.

## 29‑dic‑2026 · 0.72.0 «El cielo abierto» (las técnicas de render y la auditoría aplicada)
- **El pedido del autor:** aplicar su lista de 28 recursos de render «sin perder nuestra propuesta de arte» y las anotaciones de la auditoría de la otra IA.
- **El cielo** (`juego/src/cielo.js`): dispersión atmosférica, nubes con volumen que dan sombra al suelo, y un mapa de entorno que alumbra los materiales según la hora.
- **El agua** (`juego/src/espejo.js`): el reflejo planar de la ciudad, con cáusticas y borde de Fresnel. Solo se dibuja cerca del agua.
- **El aire** (`juego/src/aire-vivo.js`): polen y pétalos de día, luciérnagas de noche.
- **El acabado** (`juego/src/acabado.js`): luz con volumen a un cuarto de resolución, desenfoque al correr que no toca al jugador y color según la hora, sobre el ACES, la oclusión y el resplandor que ya estaban.
- **Los materiales** (`juego/src/mundo.js`, `comun/modelos/malla.js`): relieve y rugosidad por ruido, brillo físico y luz que atraviesa la piel. La tinta, la trama de imprenta y la paleta siguen mandando.
- **Entra por etapas:** el juego arranca como en la 0.71 y mide el equipo; si el cuadro típico es de 30 ms o menos, lo nuevo sube en segundo y medio. Si con eso pasa de 45 ms, es lo primero que se suelta.
- **El APK:** la entrada con parámetros (H20) se repetía sin fin dentro de la app; `preparar-entrada.py` la manda al archivo exacto. Lo cazó el emulador de la CI.
- **Publicada el 29‑dic** (v0.72.0-9eeeaf7). En `main`, `entradas.mjs` salió en rojo una vez: leía la misión un cuadro antes de que se escribiera. Ya espera por estado; el arreglo está en la rama y va con la próxima unión.
- **Cuándo se apaga:** con calidad baja, con «menos movimiento» (el desenfoque y las motas) o si el teléfono no sostiene el cuadro.
- **La auditoría** (`docs/auditorias/20261226-claude/RESPUESTA.md`): Carrera arranca desde cualquier parte; portada con lo principal y «Más modos»; cámara inicial más cerca; el tablero del Maquinista ya no tapa el diálogo y el viaducto tiene rieles; la partida con copia, aviso, una sola ventana y exportar e importar; y los textos y datos corregidos.
- **Probado:** los 12 idiomas (2.145 textos), el presupuesto del Centro (45 llamadas) y las pruebas del navegador, con tres nuevas: `luz-y-cielo.mjs`, `entradas.mjs` y `guardado-a-salvo.mjs`. En el computador, el cuadro sube entre 2 y 3 %.
- **Falta:** medir en un teléfono de verdad, y lo que decide el autor (correo de privacidad, qué abre la web gratis y la mudanza).

## 26‑dic‑2026 · 0.71.0 «En doce idiomas» (las traducciones completas y el prompt de auditoría)
- **El pedido del autor:** «termina las traducciones»; luego, «publica y actualiza todo» y «un prompt especial para que otra IA audite el proyecto».
- **Los textos:** los once diccionarios quedan completos, con 2.119 textos cada uno. Entraron las 112 páginas, el álbum, los logros, los vecinos y las agendas, y 528 textos que el código arma por partes y no estaban en ningún idioma: la portada, los avisos, el Maquinista, los buses, las carreras, los clasificados, la racha y las instrucciones del GPS («En 120 m, gira a la derecha»).
- **El traductor** (`juego/src/idioma.js`): traduce también lo que va dentro de una frase armada («te caíste: una rampa»). La postal y el aviso del mapa, que se dibujan en un lienzo, ya pasan por él.
- **Lo que se cortaba a 360 px:** los nombres largos del garaje y los botones de la portada (ruso y alemán).
- **La prueba** (`pruebas/idiomas.mjs`): ahora falla si a cualquier idioma le falta un texto del inglés, una instrucción del GPS o un obstáculo.
- **La auditoría:** `docs/auditorias/PROMPT-AUDITORIA-TOTAL.md`, listo para pegar.
- **La mudanza a privado:** la guía en `docs/MUDANZA-A-PRIVADO.md`. Los flujos que publican saben mandar la web y las descargas a otro repositorio (variable `REPO_PUBLICO`); sin ella, todo sigue igual. **Falta probarlos con el repositorio nuevo.**
- **Qué se probó:** 60 pruebas sin navegador; los once idiomas a 360 px en la portada, la Historia, el garaje y las temporadas, sin recortes; el recorrido en coreano (Orbe) y en ruso (el valle).
- **Qué falta:** que un hablante nativo lea cada idioma. Son traducciones hechas sin un nativo que las revise.

## 26‑dic‑2026 · 0.70.0 «La luz del valle» (las doce técnicas del video y la historia en 12 idiomas)
- **El pedido del autor:** «Puedes aplicar todo esto» (un video con doce técnicas para que un juego de three.js no parezca de plastilina). Del video se toma la idea; el código es propio.
- **Dónde quedó cada una:**
  1. *Ruido procedural:* el de las fachadas y el suelo, que ya estaba, ahora también da relieve y brillo.
  2. *Mapa de normales:* el relieve sale del mismo dibujo de la superficie (`rcRelieve`): pasto, asfalto, baldosa, ladrillo y ventanas hundidas. Sin texturas nuevas.
  3. *Rugosidad:* el sello y el aceite brillan más que el asfalto; con lluvia el piso se moja y queda el charco (`MOJADO`).
  4. *Oclusión ambiental:* en una imagen a media resolución (`FRAG_OCLUSION`).
  5. *Sombras direccionales suaves:* ya estaban; no cambiaron.
  6. *Dispersión bajo la superficie:* la versión barata, las hojas al trasluz (`GLSL_BORDE`, en `malla.js`).
  7. *Reflejo:* el agua refleja el color del cielo según el ángulo. **No es un reflejo planar:** no muestra edificios ni árboles, porque pide dibujar el mundo dos veces.
  8. *Cáusticas:* una red de luz propia sobre el agua, de cerca.
  9. *Luz de borde (Fresnel):* en la gente, los vehículos y los modelos.
  10. *Niebla volumétrica:* la versión barata, neblina baja que toma el color del sol. No hay rayos de luz.
  11. *Resplandor:* las ventanas y los faroles, solo al anochecer y de noche.
  12. *Tono ACES:* mezclado al 45 % con el color de la edición, para no perder el estilo.
- **El costo** (Chromium sin tarjeta gráfica, el Centro, dos vueltas alternadas): de 146–149 a 174 ms por cuadro, un 18 % más, y una llamada más de dibujo. Ahí todo lo hace el procesador; **falta medirlo en un teléfono**. Si el teléfono no da, lo primero que se suelta es la oclusión y el resplandor (`paso`: «sin detalle»); en calidad baja no van.
- **Los idiomas:** se unió el trabajo de la otra sección (misiones, objetivos, diálogos y avisos en ocho idiomas) y se hicieron turco e indonesio. Faltan 866 textos en cada uno de los diez (las 112 páginas, el álbum, los logros, los vecinos y las agendas), que salen en inglés, y la revisión de hablantes. El otro diseño de esa rama («tallado») no se tomó, para no mezclar dos estilos: queda en `docs/entregas/diseno-tallado/`.
- **El botón de la acción** ya no se monta sobre el de volar (vertical) ni sobre el diálogo (horizontal): `juego/pruebas/boton-accion.mjs`, 4 pantallas. La CI encontró que, en su sitio nuevo, la zona de la palanca le quitaba el toque: ahora va encima, y la prueba mira a quién toca el dedo.
- **El equipo muy lento** (lo mostró la CI, a menos de un cuadro por segundo): el acabado no contaba los cuadros de más de 1 s, así que justo ahí nunca soltaba nada. Cuatro seguidos ya cuentan. El relieve, el brillo, el borde y las cáusticas se apagan juntos con una perilla (`DETALLE`, en `malla.js`), en calidad baja y al primer paso del acabado. Con el acabado apagado, en Orbe (CPU 4×): unos 2,7 cuadros por segundo en la 0.69.0, 2,3 antes del arreglo y 2,5 después.
- **El contenido,** al día con Run Scooter 3.2.0 (`1865155`): cambian los íconos de las entregas.
- **Corrección:** la medida de la 0.69.0 decía «El Poblado» y era el Alto de Las Palmas: la posición de mi prueba no existía en el valle y el juego arrancó en su inicio.

## 25‑dic‑2026 · 0.69.0 «Hecho a mano» (el diseño propio y la optimización)
- **El pedido del autor:** «que no parezcan hechos por la IA, usa nuevas tipografías, haz de los dibujos un poco más original… termina lo que falte y haz optimización».
- **Las letras** (`juego/tipos/`, licencia OFL): Londrina para los títulos, Chivo para leer y Faustina para lo editorial. Van dentro del juego, sin pedir nada a internet.
- **Los dibujos** (`herramientas/tipos/tallar.py`): 110 íconos propios de corte recto, como tallados, en los botones y en vez de los emojis. Los 13 retratos se dibujaron de nuevo, cada uno con su cara.
- **Los marcos** (`juego/taller.css`): bordes, rótulos, casillas y deslizadores propios, también en la Página Oficial.
- **Los idiomas:** 131 textos de los menús que salían en inglés, traducidos a los otros diez idiomas. Falta la revisión de hablantes, y los textos largos de la historia en esos diez.
- **La optimización, medida en el Alto de Las Palmas** (Chromium sin tarjeta gráfica, CPU 4×): el cuadro pasa de 335.000 a 209.000 triángulos, porque el valle de lejos ya no se dibuja a la espalda (`valle-lejano.js`; 18 vistas comparadas, ningún píxel distinto). El tráfico vivo baja de 727 a 252 ms en 16 s y se mueve una sola vez por cuadro en los equipos lentos. La mediana del cuadro, de 133 a 100 ms. En pausa, el fondo quieto ya no se redibuja sin parar: el toque responde en 83 ms y no en 636.
- **Los diez repositorios del video del autor:** revisados en `docs/HERRAMIENTAS-DE-ESTUDIO.md`. No se agregó ninguna dependencia.
- **El carro atravesado:** si un carro paraba de lado y uno seguía derecho, el jugador se quedaba pegado a su costado para siempre (con una pared al lado o dos carros seguidos; en la CI, 4 minutos en Orbe II). Ahora, tras un segundo y medio, lo rodea (`jugador.js`; `juego/pruebas/carro-atravesado.mjs`, 24 casos: antes fallaban 8).
- **Run Scooter 3.1.0:** publicó hoy y cambió la sombra de los cinco íconos de las entregas; el contenido se volvió a exportar (`c08c243`). Lo publicado allá es su `main`: hay que exportar desde GitHub, no desde un clon local viejo.
- ⏳ Sin probar: un celular de verdad.

## 25‑dic‑2026 · 0.68.0, el cierre
- **Se quitó la bajada por Las Palmas** («Nada de palmas», el autor): el modo, su vía, sus textos en los 12 idiomas, su prueba y sus herramientas; también salió del lema de la portada y de la tienda, y de los planes de lanzamiento y comunidad. No alcanzó a publicarse. Una partida nueva empieza en Orbe, a pie y sin nada.
- Se unió la rama del PR #217 (la ciudad moderna) con lo que queda del #218.
- `herramientas/idiomas/armar.py` ya no borra lo traducido directo en los JSON.
- **Arrancar ya no se traba en equipos lentos:** los programas de sombreado se preparan de a uno por cuadro (`acabado.js`, `_avanzar`). Antes iban todos juntos: en el emulador era un cuadro de 15 s.
- En vertical, el nombre del lugar va al lado del nivel y no se monta con él.
- La prueba del emulador da 45 s a la respuesta del protocolo (dibuja sin tarjeta gráfica). Lo que comprueba del juego no cambió.
- ⏳ Sin probar: un celular modesto de verdad.

## 25-dic-2026 · 0.68.0 «La ciudad moderna» (fachadas, cubiertas, historia y lanzamiento)
- **Las fachadas** (`comun/modelos/fachadas.js`, el punto 1 de `docs/RELEVO-25DIC.md`): 13 capas en una sola textura (`DataArrayTexture`), con 10 fachadas y 3 cubiertas. Cada edificio toma la suya por su destino, su tipología o su altura (`capaDe`). El dibujo se hace en el teléfono, sin archivos de imagen.
- **Los vidrios** (`juego/src/mundo.js`): reflejan el cielo y el sol, unas ventanas tienen cortina, y de noche cada una se prende por su cuenta. Las oficinas llevan vidrio de espejo. Sobraron el `emissiveMap` y el cambio de programa al anochecer.
- **Los techos:** teja, terraza o zinc, y un tanque de agua en algunas terrazas de menos de 400 m².
- **Los pisos enteros:** en `arquitectura.js` las ventanas ya no quedan cortadas en la esquina ni en la cornisa; los balcones caen frente a la suya.
- **El costo** (Chromium sin tarjeta gráfica, CPU 4×, dos vueltas alternadas, 0.66 → 0.68): el Centro, de 433/450 a 400/400 ms de mediana y de 59 a 59 llamadas; El Poblado, 200 ms y 56 llamadas en los dos. No se vio más lento. **Falta medirlo en un celular de verdad.**
- **Orbe II:** al salir del puente del Río de las Fincas la vía daba un salto de 1,6 m, porque el piso de la orilla alta quedaba por encima del tablero. Arreglado en `generar.mjs`; solo cambió el sector H‑N1.
- **La falla intermitente de `navegador.mjs`:** la bici a veces quedaba a 6 m de Don Gustavo, y ahí el botón ofrece hablar con él, no correr. La prueba ahora lee el botón y sigue rodando hasta que ofrece la ciclorruta. El juego estaba bien.
- **Los documentos:** `docs/HISTORIA-RUN-CITY.md` (el relato y, en el anexo, todos los textos del juego), `docs/PLAN-DE-LANZAMIENTO.md` (con la comunidad), y al día con el modelo nuevo el mercado, la F7, la biblia y `SECURITY.md`. Preguntas nuevas: N‑3 y N‑4.
- **La M‑15 de Guatapé se jugó entera** en el navegador: del pueblo al agua, la lancha, las 8 páginas y la entrega, con teclas y botones (`juego/pruebas/mision-guatape-navegador.mjs`; tarda varios minutos y se corre a pedido, no en la CI).
- Probado, todo en verde: `juego/pruebas/todo.mjs --sin-navegador`, `pruebas/todo.mjs`, `navegador`, `orbe-ii`, `centro-rendimiento` (40 llamadas en el p95, tope 45), `cine-navegador`, `contraste-y-formas` y el validador de Orbe II. Capturas de antes y después en El Poblado, Las Palmas, el Centro y la ladera: `docs/revisiones/2026-12-25-ciudad-moderna-antes-y-despues.jpg`. Después de esas pruebas solo se subió la luz de las ventanas de las casas de noche, visto en capturas.
- **La web en pantallas pequeñas** (`juego/pruebas/web-pantallas.mjs`, nueva y en la CI): 360 × 640, 640 × 360 y 860 × 412 con toques reales, de la portada a «Abrir todo», que queda guardado al recargar. Encontró que en horizontal la ficha del nivel se montaba con la de la misión: corregido. La colección de la web ya no habla de comprar, porque ahí no se vende nada.
- **Idiomas:** la Historia, los logros, la agenda de los 8 mentores, el álbum del valle, las pistas, los vecinos y las 112 páginas salían en español aunque se jugara en otro idioma. Ahora están en inglés (de 809 a 1.584 textos), y los otros diez idiomas caen al inglés. En la portada, el Garaje, la Historia y los Ajustes ya solo quedan en español los nombres propios. `pruebas/idiomas.mjs` lo vigila. Falta que alguien que hable cada idioma lo revise, y pasar esos textos nuevos a los otros diez.
- **Leer en voz alta, en el idioma del juego:** en otro idioma, una voz en español leía el texto. Ahora la página se lee traducida y con una voz en inglés; sin esa voz, el botón no sale (`juego/pruebas/sin-prisa-y-voz.mjs`).
- **Run Scooter 3.0.0:** publicó hoy y movió los íconos de las entregas a `trazo.js`; nuestra copia dejó de coincidir y la CI quedó en rojo. El exportador ya los saca de ahí, trae los cinco dibujos nuevos y falla si alguno falta. `comun/sin-fin` sigue en la copia de `a4dcedc`.
- **Unida con «La bajada» (0.67.0, PR #218):** la rama de la otra sesión entra entera, con sus commits. Se quitaron 9 capturas de prueba que las dos ramas habían subido por error (`capturas-cine/`).
- **El paquete de Windows** no se armaba (en la 0.66.0 la CI quedó en rojo ahí): Node no importa rutas `D:\…` y el `tar` de Git no arma ZIP. Corregido en `herramientas/escritorio/construir.mjs`. Tampoco tenía el fabricante, que Windows exige: queda «Run City», sin nombre propio, hasta que el autor diga cuál va.
- **La pausa responde al toque:** con un panel abierto, la ciudad quieta de atrás se dibujaba a toda velocidad. Desde que el juego abre en Las Palmas eso atascaba a ratos el emulador de Android, en las dos ramas. Ahora ese fondo se dibuja a lo sumo 5 veces por segundo y nunca más de la quinta parte del tiempo (`FondoQuieto`, en `juego/src/acabado.js`). A CPU 4× sin tarjeta gráfica, el toque de «Seguir» bajó de 636 a 83 ms.
- **El letrero del barrio** ya no se monta sobre el nivel en pantallas de 360 px cuando el nombre es largo.
- **Falta:** medir en un celular de verdad y oír ahí la música; las 112 páginas y los vecinos en los otros idiomas.
## 25-dic-2026 · 0.67.0 «La bajada» (el juego arranca bajando en moto por Las Palmas)
- **El pedido:** «Sí, que arranque con la bajada por Las Palmas». Una partida nueva abre en el valle, a las 5:45 de la tarde, con una portada de un solo botón. Son 3 km de la vía real y unos 2 minutos, con El Poblado encendiéndose al fondo. Quien ya tenía partida sigue donde iba y la encuentra en la portada y en la pausa del valle («La bajada»).
- **Se juega así:** la palanca mueve la moto de lado; pasar raspando encadena; el botón grande levanta la rueda; hay páginas para recoger, derrape con empuje, récord y medalla. Se puede saltar en cualquier momento.
- **La historia:** es el futuro. La moto es prestada y al terminar se vuelve «meses antes, en una isla», a pie y sin nada: el prólogo de siempre.
- **Los archivos:** `juego/src/bajada.js` (el modo, con el mismo trato que las carreras), `herramientas/ruta-bajada.py` (saca la vía de los datos del valle) y `herramientas/medir-bajada.mjs` (mide dónde hay asfalto, entre el separador y el andén). Si se rehace el valle o cambia el dibujo de las vías, se corren las dos, en ese orden.
- Sin red y sin haber bajado el valle, la partida nueva empieza en la isla, como antes. Run City Directo no cambia.
- Los textos nuevos van en los 12 idiomas.
- Probado: `juego/pruebas/bajada.mjs --entera` (la bajada de punta a punta con teclas, la pausa, el paso a la isla y volver a abrir) y las pruebas que abrían el juego en la isla; capturas a 412 × 860 y 860 × 412.
- **Falta:** probarla en un celular modesto de verdad y compartir el clip.

## 25-dic-2026 · 0.66.0 «La primera edición» (temporadas, juego gratis, 12 idiomas, música y Guatapé)
- **El modelo nuevo** (pedido del autor del 25‑dic): gratis, 100 niveles en 10 temporadas y todo se gana jugando. La tienda vende cosas sueltas o la versión desbloqueada (US$ 3). Los anuncios (uno por nivel), las donaciones y los pagos están programados y **apagados**: faltan las cuentas del autor (`contenido/run-city/negocio.json`).
- **Las ediciones** (`RUN_CITY_NEGOCIO`: web, movil, descarga, completa), la Página Oficial (`sitio/`, sale en `/oficial/`) y el escritorio para Windows, Mac y Linux (`herramientas/escritorio/`, `.github/workflows/escritorio.yml`).
- **12 idiomas.** El inglés lleva la historia completa; siguen en español las 112 páginas, las frases de los vecinos y los datos de los lugares.
- **La banda sonora:** `herramientas/hacer-musica.py` (la partitura) → `contenido/run-city/musica.json` → `juego/src/musica.js` (la banda) y `musica-taller.js` (los instrumentos, en un hilo aparte). 13 temas propios. Para oírlos: `node herramientas/oir-musica.mjs <carpeta>`.
- **La misión M‑15** del embalse de Guatapé (`juego/src/guatape-mision.js`) y las postales de Guatapé, arregladas en el panel Historia.
- **La simulación del negocio:** `docs/negocio/`.
- Probado: `musica`, `mision-guatape`, `idiomas` y la música en el navegador a 412 × 860 (portada, jugando y rodando).
- **La portada en pantallas cortas:** con la letra «Muy grande», o en 360 × 640 y horizontal, el último botón se salía. Ahora se compacta (`portadaJusta`, `juego/src/principal.js`); medida en seis tamaños.
- **Sin probar:** la M‑15 jugada entera en el navegador, la música oída en un celular modesto, el escritorio en CI, «Abrir todo» en la web y el juego en horizontal (la portada sí se midió).
- **Falta:** la ciudad moderna (`docs/RELEVO-25DIC.md`, con el diseño listo), la historia para leer, el plan de lanzamiento y el de comunidad.

## 22-dic-2026 · 0.65.0 «Pisos de verdad» (la verificación del valle por zonas)
- El autor pidió estabilizar (✅: `main` en la 0.64.0 con la CI en verde, la copia del motor exacta, la sintaxis de `juego/src`, `comun` y `herramientas` sin errores, las skills iguales y la versión igual en `VERSION.json`, el APK y la ficha) y seguir con la verificación del craqueo (punto 6 del 14‑dic).
- `mundo/tuberia/valle/verificar_zonas.py` (10 s): por barrio, qué está medido y qué es estimado, y lo que no cuadra (alturas contra pisos, torres fuera de su barrio, casas enormes, huellas diminutas, carriles que no caben en la calzada, anchos y pendientes de más del 40 %). Deja `docs/VERIFICACION-VALLE.md` y `mundo/valle/fidelidad/verificacion-zonas.json`.
- `mundo/tuberia/valle/alturas_catastro.py` (50 s, con la caché en `.cache/`, fuera del repositorio): baja las construcciones del catastro de la Alcaldía (ArcGIS abierto: «3DConstruccciones» y «Construcciones», 57 138 con pisos) y, donde cubren la mitad de una huella, le pone los pisos de la más alta que cubra el 10 % (3 m por piso más 1). 16 058 huellas cambian (13 429 estimadas, 2 564 de relleno y 65 por pisos); 355 «casas» de 4 pisos o más pasan a edificio. Las torres de relleno de 85 a 91 m en El Poblado que el catastro da de 3 a 6 pisos bajan, y las de 30 pisos suben. Los créditos del juego nombran el catastro.
- Probado: `validar.py` del valle en verde (5 780 sectores, el más pesado de 147 KB), `arte-tienda` con las novedades de la 0.65.0, la sintaxis de `hud.js`.
- Falta: el catastro del resto del valle, cotejar con fotos lo demás (desde esta sesión no se llega a los servicios de fotos ni a Overpass), volver a armar las teselas de lo lejano con las alturas nuevas y aplicar lo cotejado al reconstruir.

## 22-dic-2026 · 0.64.0 «La isla de Orbe» (A6, fase 1)
- **La costa** (`mundo/orbe/expansion-v2/isla.mjs`): una silueta redibujada de 42 puntos, con la caleta del sur, Punta Sal, la bahía de las Fincas, el cabo del Faro, la bahía de Brisamar, los Farallones, la Ensenada del Norte, el Cabo de la Bruma y la caleta del oeste. Un fractal de punto medio (de 900 m a 50 m, con semilla) le pone cabos y entrantes. No se mueve donde están los hitos, los caminos, las playas ni la costa de la ciudad de hoy. Si la costa se cruzara consigo misma, el generador se detiene.
- **El relieve** (`generar.mjs`): el dominio deformado (nada de colinas redondas) y crestas en la cordillera. La orilla vieja de la capital ya no es un escalón: se funde con el campo en 450 m.
- **Tres ríos:** el de los Lagos (710 m), la Quebrada de la Bruma (525 m) y el de las Fincas (2,3 km). Tienen cauce con meandros y bajan siempre. El de las Fincas lleva un puente de 58 m donde lo cruza el Corredor Costero Oriental.
- **El validador** (`validar-mundo.mjs`, § 7): a pie (90 %, la pendiente del motor) se llega desde el Kilómetro Cero al 99,99 % de la tierra donde uno se para. Los ríos y las lagunas se nadan. Quedan 12 puntos sueltos en un hueco de la ciudad de hoy, que no se toca.
- **El mapa base** de Orbe II, repintado: la isla entera.
- **Las pruebas:**
  - `validar-mundo`, `validar` y `validar-relieve` pasan;
  - `juego/pruebas/todo.mjs --sin-navegador` y `pruebas/todo.mjs`, en verde;
  - `orbe-ii.mjs` en el navegador: Brisamar, el muelle, la vuelta y la noche, sin errores;
  - capturas a 412 × 860 de la quebrada, los lagos y la costa norte. (Corregido el 25‑dic: aquí decía también «del puente», y no se había visto. Al verlo apareció un salto en la vía, arreglado en la 0.68.)
- **Falta:** que el autor la juegue y diga si quiere más acantilados o más playas.

## 21-dic-2026 · la auditoría del APK (fase 4, sin cambiar la versión)
- Revisé los dos APK de la release `v0.61.0-9c7535b`.
  - Las sumas coinciden. No traen llaves ni `.map`, y solo piden `INTERNET`.
  - `RunCity.apk` va firmado con «CN=Android Debug», y Run City Directo con su propia llave.
  - Los dos son `debuggable` y tienen `allowBackup`.
- **Lo que decidí:** no cambiar nada.
  - Otra firma impediría instalar encima y haría perder las partidas.
  - La prueba del emulador necesita el WebView de depuración.
  - Para Google Play va el `.aab` de `bundleRelease`.
- Está en `SECURITY.md` § 3 y en la fila de la auditoría de `docs/PLAN-VIVO.md`, que queda hecha; falta publicar.
- Es solo documentación: sin versión nueva, para no rearmar el APK por esto.

## 22-dic-2026 · 0.63.0 «Listo desde la portada» · los sombreadores de lo oculto, antes de jugar (fase 3)

- **Lo que se midió:** al tocar «Jugar» se armaban 40 programas de sombreado, pero casi todos venían de la máquina de pruebas. Sin GPU, el acabado se pasa a dibujar directo y cada material cambia de programa (sRGB en vez de lineal); eso ya tenía su precompilación desde el 14‑dic. Con el acabado completo, como en un celular que da la talla, eran 5 al empezar, más uno por cada cosa oculta la primera vez que aparecía (la gente, la calle viva, la lluvia, la noche, la utilería).
- **Hecho:**
  - `Acabado.precalentar(escena, camara)` (`juego/src/acabado.js`) prende un instante lo oculto y pide sus programas con el mismo lienzo con que se dibujan, en paralelo donde el navegador tiene `KHR_parallel_shader_compile`. Después lo vuelve a ocultar en el mismo paso, sin dibujar nada;
  - `principal.js` lo llama a los 0,6 s de la portada;
  - `RUN_CITY.estado().precalentados` dice cuántos materiales pidió (46 en El Poblado).
- **Después** (con el acabado completo): al tocar «Jugar» quedan 3 programas nuevos en vez de 5, y otros 11 de lo que aparece después ya están listos.
- **Probado:** eslint; `navegador`, `interfaz-nueva` y `accesibilidad`; las pruebas sin navegador.

## 22-dic-2026 · 0.62.0 «El valle sin tirones» · la obra de los sectores por partes y el proyecto estabilizado (fase 3)

- **Lo pidió el autor (21‑dic):** «Continúa y estabiliza el proyecto».
- **Estabilizar:**
  - `main` traído a la rama, con la 0.61.0 de la otra sesión;
  - la copia del motor es exacta (`traer-motor.mjs --comprobar`);
  - las skills de `.claude/skills` y `.agents/skills` son iguales;
  - la versión cuadra en `VERSION.json`, el `build.gradle` y la ficha de la tienda;
  - `juego/pruebas/todo.mjs --sin-navegador`, `comentarios-tragados` y `arte-tienda` en verde;
  - el reparto del plan vivo al día: la sesión del motor tiene la Fase 1 y la auditoría de la Fase 4; esta, la Fase 3.
- **Lo que se midió** (`medir-tirones-valle.mjs poblado 150`, con una marca en cada pausa de la obra): los pedazos más largos de la obra de un sector eran:
  - el decorado de una vez, hasta 94 ms;
  - el arranque de los bordes (las calzadas, su rejilla y la pintura de las ciclorrutas), hasta 48 ms;
  - el cierre de los bordes, con sus mallas;
  - el relieve entero.
- **Hecho, en `juego/src/mundo.js`:**
  - `_decoradoPorPartes` es el mismo decorado, que se detiene cada ~6 ms entre calles, cruces, parques, canchas y zonas verdes. Mientras se arma no se suelta: si la obra se aborta, se termina, como los bordes. `_decorado` lo corre de una vez para quien no puede esperar;
  - los bordes se detienen entre lo que preparan y antes de cerrar;
  - el relieve se arma fila por fila.
- **Después:** el peor cuadro de la obra en El Poblado bajó de 89–95 a 56–70 ms. Se compararon dos corridas de cada versión en la misma máquina, que hoy va al doble de lento que la del 21‑dic. `medir-tirones-valle.mjs` ahora dice el peor cuadro de cada parte.
- **Probado:** eslint (sin errores); `fachadas-al-llegar`, `utileria-navegador`, `techos` y `trafico-valle-navegador`; las pruebas sin navegador.
- **Lo que queda de la Fase 3:**
  - los 40 sombreadores al tocar «Jugar»;
  - A8 en un celular de verdad;
  - D‑15 y D‑16, que esperan al autor.

## 21-dic-2026 · 0.61.0 «Repaso del valle» · el separador que se pisa y el escaneo al día (fase 1)

- **Lo pidió el autor (21‑dic):** «sigue y cuando completes sigues con fase 4».
- **Hecho:**
  - el separador verde de las avenidas (0.59) se dibuja a la altura del bordillo hasta la mitad entre las dos calzadas, pero la física solo subía hasta el ancho del andén: más allá, el jugador se hundía 15 cm en el pasto. Ahora cada corrida de separador es el piso de una pieza (`rejPiezas`, en `_anden` de `juego/src/mundo.js`), partida donde su altura cambia más de 0,2 m. No lleva «libre», así los postes y la gente siguen poniéndose en él;
  - el escaneo del valle (`herramientas/escanear-valle.mjs`) rehecho con el relieve de la 0.59: 0 costuras, 0 escalones en los nodos, 0 vías enterradas y 0 bordes con caída sin baranda. Cerca de las vías hay más picos y acantilados (de 450 a 614 y de 401 a 556): son los cortes del relieve bajo las calles, con su muro de contención. Quedan 36 calles de más del 40 %, como la Calle 59A (70 %), que hay que cotejar con fotos;
  - medido lo que pedía «lo que falta del mundo» (14‑dic, 5): ya está en los datos desde el 9‑dic (`mundo/tuberia/valle/destinos.py`), con 1 314 templos, 516 lugares de cultura, 5 072 colegios, 378 centros comerciales, 14 622 edificios con locales de primer piso, 1 045 canchas y 224 parques. Lo que falta es su diseño con fotos.
- **Los pasos peatonales sueltos** que anoté en la 0.59 no están en los datos: ningún tramo peatonal queda aislado.
- **Probado:** la sintaxis de `mundo.js`, `todo.mjs --sin-navegador` y `pruebas/todo.mjs`.
- **Falta (necesita al autor):** las fotos para la verificación del craqueo por zonas y para la ficha de cada lugar (A5). A6 (Orbe con forma de isla) y A9 (el arte procedural) siguen pendientes.

— la sección de Run City
## 21-dic-2026 · 0.60.0 «Tráfico sin tirones» · la red del tráfico vivo por partes (fase 3)

- **Lo pidió el autor (21‑dic):** «Bien inicia fase 3». La Fase 3 pasa a la sesión de Run City; su primera fila era la red del tráfico vivo.
- **Lo que se midió antes** (`node herramientas/medir-tirones-valle.mjs poblado 150`, CPU 4×): al cambiar de sector, `vivo._red` se llevaba de 138 a 184 ms en un solo cuadro. De eso, `_cerrarEncontrados` eran de 90 a 138 ms: rehacía la rejilla de todos los carriles y los muestreaba todos cada 6 m. Los recortes de los cruces (`_corte`) se recalculaban para todos los nodos: de 50 a 70 ms más.
- **Hecho, en `juego/src/trafico-vivo.js`:**
  - la rejilla de los segmentos se guarda de una vez a la siguiente: se quitan los carriles que se fueron y se ponen los que llegaron;
  - cada carril y cada ruta de bus guarda sus muestras y los encuentros con los carriles en contra. Se rehace solo si cambian su `s0` o su `s1`. Si no, solo se buscan los carriles nuevos, y solo si caen cerca;
  - lo que depende de cómo quedan los demás (si ya están cerrados, si la muestra cae dentro de un cruce) se mira al decidir, como antes, y en el mismo orden;
  - los recortes de los cruces se guardan por nodo, y se borran solo los de los nodos de los sectores que llegaron o se fueron.
- **Después:** en El Poblado, la red pasó de 325 a 49 ms en los 150 cuadros y `_cerrarEncontrados` de 228 a 17 ms. En el Centro, el peor cuadro de la red fue de 54 ms. El JS por cuadro (p95) bajó de 78 a 62 ms.
- **Igual que antes:** `medir-tirones-valle.mjs` ahora rehace al final la red entera y la compara carril por carril con la que se armó por partes: recortes, inicio y fin, cruces interiores y cerrados. Dio lo mismo en El Poblado (1 403 carriles, 49 cerrados) y en el Centro (1 800 carriles, 34 cerrados, 6 por los buses).
- **Probado:** eslint; `node juego/pruebas/todo.mjs --sin-navegador`; `trafico-valle-navegador.mjs`; `comentarios-tragados`; `arte-tienda`.
- **Lo que queda de la Fase 3:**
  - la obra de los sectores, de 15 a 46 ms en cuadros sueltos. Es de `mundo.js` y se coordina con la sesión del motor;
  - los 40 sombreadores al tocar «Jugar»;
  - A8 en un celular de verdad;
  - D‑15 y D‑16, que esperan al autor.
  - Un perfil de la CPU al andar dice que el JavaScript no llega al 25 % del cuadro: lo demás es el dibujo.

## 21-dic-2026 · 0.59.0 «Calles de verdad» · las calles rehechas donde no conectaban con la realidad (fase 1)

- **Lo pidió el autor (20‑dic):** «volver a crear las calles… para evitar errores como edificios invisibles o lugares que no conectan o simplemente no son sólidos», con «un diseño más original, moderno y fiel a la realidad». Y: «hazlo todo, no tengo tiempo para pilotos o demos». Se hizo en todo el valle a la vez, con números.
- **Lo que estaba mal y se midió:**
  - las dos calzadas de una misma avenida venían montadas una en la otra: el craqueo le ponía a cada calzada de un solo sentido el ancho de toda la calle. En Laureles, la Calle 39D llevaba 16 m por calzada con los ejes a 9 m. El andén de cada calzada caía en medio del asfalto de la otra y quedaban franjas de baldosa sueltas. En el valle eran **4 789 calzadas**;
  - **35 de los 120 km de ciclorrutas** iban por encima de los carriles de los carros;
  - el separador de las avenidas era una cinta verde pintada en el asfalto, que en las laderas se hundía y asomaba;
  - el asfalto gris medio y el andén crema se confundían, y los parches cuadrados de la 0.50 se veían como manchas.
- **Hecho:**
  - `comun/calles-reales.js` corre al leer cada sector (`decodificar`), así que el dibujo, el piso, el GPS, el mapa y el tráfico leen lo mismo:
    - `gemelasSinSolape` angosta las calzadas montadas a lo que cabe (2 109 en el valle), deja 1 m de separador y ajusta los carriles. El angostamiento sigue la misma avenida tramo a tramo para que no queden escalones, y no toca una avenida que llega al borde del sector: cada sector se lee solo y el vecino no se enteraría (así no se rompe el empalme de Las Palmas que vigila `auditar-empalmes-valle.mjs`);
    - `cicloAlBorde` lleva la ciclorruta junto al bordillo, del lado por donde iba y a la altura de la calle. Sus nodos se corren con ella, así la red sigue entera; los del borde del sector, que comparte con el vecino, no se corren;
  - en `juego/src/mundo.js`:
    - donde va la otra calzada a menos de 14 m, el andén alto (`_anden`) es el **separador verde con su bordillo** hasta la mitad;
    - el separador central de las avenidas ya no es pintura: es elevado (`murete`), con bordillo, y se recorta bajo cualquier otra calzada a nivel;
    - la paleta de la calle: el asfalto carbón (`ASFALTO`) y el andén de concreto claro (`CONCRETO`), cada uno con el matiz de su barrio;
    - el asfalto, sin celdas: grano fino y manchas grandes y suaves;
  - el relieve se volvió a cortar bajo el trazo nuevo con `herramientas/aplanar-valle.mjs`.
- **Probado:**
  - capturas a 412 × 860 en Laureles y el Centro: las dos calzadas con su separador, sin baldosas sueltas, y el asfalto se lee contra el andén;
  - `ciclorrutas-continuas.mjs` y `calles-planas.mjs`;
  - `auditar-empalmes-valle.mjs --pruebas`, y los `--comprobar` de los hitos, las rutas de los buses y la bajada de Las Palmas;
  - `todo.mjs --sin-navegador`;
  - `comentarios-tragados.mjs`.
- **Falta:**
  - comparar zona por zona contra fotos;
  - los pasos peatonales sueltos de los datos;
  - que el separador ancho entre dos calzadas también se pise, a la altura del bordillo.

— la sección de Run City

## 20-dic-2026 · 0.50.0 «Calles con oficio» · la superficie de las calles (fase 1, primera parte)

- **Lo pidió el autor (14‑dic, punto 4):** «pulir bien las calles en su dibujado y pavimentación».
- **Hecho:** cada vértice de las vías lleva su clase (`claseHasta` en `juego/src/mundo.js`: 1 asfalto, 2 andén, 3 pintura, 4 ciclorruta). El material de las vías (`materialVia`) le da a cada clase su superficie:
  - el asfalto, su grano y los parches de repavimentación;
  - el andén, baldosas de 40 cm con su junta. La losa del andén alto va en su propia malla (`losas`) con el mismo material;
  - la pintura, gastada;
  - la ciclorruta, un grano fino;
  - junto al bordillo del andén alto, la cuneta de concreto con un sumidero cada 30 m, y en la calzada una tapa de alcantarilla cada 45 m, nunca dentro de un cruce.
  El color de cada barrio se conserva y el detalle se apaga con la distancia. No hay piezas nuevas ni llamadas de más: una sola malla más por sector, la de las losas.
- **Probado:** jugado a 412 × 860 en el Parque Berrío y en Laureles, de cerca y de lejos. Las pruebas rápidas del juego y `comentarios-tragados` en verde.
- **Falta (fase 1, sigue):** comparar zona por zona con fotos (Centro, Laureles, El Poblado). Después, lo que falta del mundo y la verificación del craqueo.
## 21-dic-2026 · Run City 0.58.0 «Lista para la tienda» · la sección de Run City: la Fase 4, lo que no espera al autor

- **El `.aab` firmado para Google Play.** `herramientas/android/construir-release.sh` armaba y firmaba solo el APK. Ahora arma también el `.aab` (`bundleRelease`) y:
  - comprueba que no traiga librerías nativas (las páginas de 16 KB);
  - lo firma con la clave de subida del titular con `jarsigner` (SHA‑256), que es como se firma un `.aab`;
  - lo verifica y deja `run-city-release.aab` y su suma SHA‑256 junto al APK. El flujo manual «Android · lanzamiento firmado manual» lo sube en su artefacto.
  - La verificación es sin `-strict`: una clave de subida siempre es autofirmada, y `-strict` la toma por error. Se probó con una clave de prueba fuera del repositorio: el firmado pasa y uno sin firmar falla. Ninguna llave va al repositorio.
- **La ficha de la tienda, en un archivo:** `arte/tienda/ficha-es-419.json` (nombre, descripción corta y completa al día con el valle, los mentores, el calendario y el álbum, las novedades de la versión, la categoría y las etiquetas). `pruebas/arte-tienda.mjs` vigila los topes de Google Play (30, 80, 4000 y 500), que no nombre marcas ajenas, IA ni «el mejor», y que las novedades sean de la versión de `VERSION.json`.
- **Cinco capturas nuevas** a 1080 × 1920, del juego de hoy y sin `?depurar`: la portada del valle, la bici en el Centro, el mapa, «Hoy en el valle» y Orbe. Las hace `node herramientas/capturas-tienda.mjs`, que pasa los diálogos con su botón. El tráiler (`herramientas/trailer-tienda.html`) usa las nuevas.
- **Lo que mostraron las capturas, arreglado:**
  - en un celular bajito (360 × 640) un aviso largo («En la bici: toca seguido el pedal…») crecía hasta meterse debajo del diálogo del Señor Lugares y quedaba cortado. Su sitio ya es el más alto libre, así que ahora espera a que el diálogo termine (`hud.js`, `_avisoChoca`, una medida por aviso). Probado: en 60 muestras, 0 cruces; los avisos cortos salen junto al diálogo y el largo, después;
  - el emoji 📅 se dibuja con la fecha en inglés («July 17», en Android «JUL 17»): «Hoy en el valle» usa 🗓, que no lleva texto.
- **Probado:** `pruebas/arte-tienda.mjs`, eslint sin errores en lo tocado y `bash -n` del script.
- **Falta, del autor:** la cuenta de Play Console y su verificación, la clave de subida en los secretos del entorno `android-release`, las decisiones del § 2.2 de la F7, la prueba cerrada con 12 personas durante 14 días, el correo de contacto de `privacidad.html` y el registro en la DNDA.

## 21-dic-2026 · Run City 0.57.0 «Los ocho en el valle» · la sección de Run City: B4, todo Run Scooter en el valle

- **Los 8 mentores de EMSAY bajan al valle.** Hasta ahora su agenda era solo de Orbe; en el valle no había ninguno.
  - `contenido/run-city/agenda-mentores-valle.json`: las mismas 8 actividades, con el mismo id, tipo, horario y premio que en Orbe. **Lo cumplido en un mundo cuenta en el otro**, y el logro de los ocho también.
  - Cada uno en un lugar real: Correo en el Jardín Botánico y Gus en el Parque de los Deseos (la Fiesta del Libro, de 10 a 16); Kiko en el Parque Berrío y Ollie en la plaza de los postes de luz (la tarde de mercado, de 14 a 19); Tito en el estadio y Freno en Pies Descalzos (la mañana de entrenamiento, de 6 a 11); Pati en el Parque Lleras y Cometa en el Cerro Nutibara (la edición nocturna).
  - Sus textos son del valle y sin marcas ajenas; las rutas salen de la red de calles del valle (`grafoVial`), como en Orbe.
- **`agenda-mentores.js`:** si un punto de encuentro cae dentro de un edificio, el mentor se corre a la calle con `mundo.resolver` (lo mismo que el álbum de la 0.55). El resumen dice el lugar, que sale del archivo: «Ahora en el valle…» y «Encuentra a los 8 mentores en sus barrios del valle».
- **`principal.js`:** carga la agenda del valle cuando el mundo es el valle y crea la agenda en todos los mundos menos Guatapé. Con `?depurar`, `RUN_CITY._agenda`.
- **Probado:** `juego/pruebas/agenda-valle.mjs` (nueva: los 8, los mismos id que Orbe, cada punto en un sector del valle que existe, sin Orbe ni marcas en los textos, el resumen con el lugar); `juego/pruebas/todo.mjs --sin-navegador` en verde; eslint sin errores en `juego/src`, `comun` y las pruebas. En el navegador, en el valle a 14 m de Pies Descalzos: Freno y Ollie aparecen, Freno se encuentra y su actividad arranca con 3 aros por las calles reales, la Historia dice «Ahora en el valle: Mañana de entrenamiento · Estadio, Pies Descalzos», sin errores.
- **El repaso de la Fase 2, cerrado.** Lo que queda espera al autor: medir en un teléfono la arrancada de la bici, la vibración y el barranco, y las preguntas M‑27 y M‑28 (las carreras del valle siguen solo en las islas).
- **Falta:** la Fase 4 (pulir y publicar).

## 21-dic-2026 · Run City 0.56.0 «Calle despejada» · la sección de Run City: el repaso de la Fase 2

- **El código que dejaron las ediciones, fuera.** Desde la 0.54 (A7) `?edicion=` no activaba nada, pero el código seguía ahí.
  - En `principal.js` salen la edición derivada y los modos de EnCicla (el arcade, la Sala de Control, los oficios y los rompecabezas) y de El Metro (el Puesto de Control y su arcade): unas 360 líneas.
  - Salen `juego/src/edicion.js` y 11 módulos de `juego/src/modos/`: `encicla-arcade`, `encicla-campo`, `oficios`, `panel-rompecabezas`, `puesto-control`, `rompecabezas`, `sala-control`, `taller-mecanico`, `bodega`, `anfitrion` y `supervisor-turno`. Con ellos van sus 10 pruebas.
  - Viven en sus juegos: EnCicla en `BicicletasUno` y El Metro en `MetroZero`. Ninguno de los dos los importaba de aquí.
  - Se quedan el Maquinista, los Miradores y las carreras de Orbe.
  - **El guardado no cambia:** `edicionProg` y los récords de esos modos siguen en `runcity.v1`, así un guardado viejo carga igual.
- **Lo que se aprendió:** `node --check` no revisa los módulos ES en este Node, y dejó pasar un `else` sin su `if` mientras quitaba la edición.
  - Ahora la sintaxis se revisa con eslint (`no-undef`), con los nombres globales del navegador. Pasó limpio en todo `juego/src`, `comun` y las pruebas.
- **Se probó:**
  - `todo.mjs --sin-navegador` en verde (`semaforos-ciclos`, `perspectivas-maquinista` y `contraste-y-formas` ajustadas);
  - `miradores-maquinista.mjs` en el navegador: los Miradores y el Maquinista desde Parque Berrío, sin errores.
- **Falta (Fase 2):** B4, todo Run Scooter en el valle.

## 21-dic-2026 · Run City 0.55.0 «Hoy en el valle» · la sección de Run City: la Fase 2 sigue (B8, el calendario y el álbum)

- **El calendario del valle** (`juego/src/calendario.js`). Va con la fecha del teléfono y la hora del juego.
  - Los 18 festivos de Colombia: los fijos, los que la ley Emiliani corre al lunes y los que dependen de la Pascua (el cálculo anónimo gregoriano).
  - Los eventos: la ciclovía (domingos y festivos, 7 a 13), el mercado campesino (sábados), el concierto (viernes de noche), el partido (miércoles y domingos), la feria de las flores (1 al 10 de agosto) y los alumbrados (diciembre a Reyes, de noche).
  - La ciclovía de verdad cambia el valle: multiplica por 2,5 a los deportistas de la ciclorruta (`CalleViva.fiesta`), hasta el tope de la calidad. Los demás se anuncian cuando empiezan.
- **El álbum del valle** (`contenido/run-city/album-valle.json` y `juego/src/album-valle.js`): 24 lugares con un dato corto cada uno (esculturas, arte de la calle, miradores y sitios con historia).
  - Sobre cada sitio gira una estampilla (nada pintado en el suelo). A menos de 9 m se recoge, suena, da 10 páginas y cuenta su dato. Se guarda en `runcity.v1` (`albumValle`).
  - Si el punto cae dentro de una huella (la Plaza Botero caía dentro del museo), la estampilla se acomoda al borde libre más cercano con `mundo.resolver`.
- **El panel «📅 Hoy en el valle»** (desde la pausa): lo de hoy con sus horas y si ya empezó, el álbum por tipo, la pista a la estampilla más cercana que falta y los datos recogidos.
- **Se probó:**
  - `calendario.mjs`: la Pascua 2026 y 2027, 18 festivos, los Reyes corridos al 12 de enero, la ciclovía del domingo y del lunes festivo, los alumbrados pasada la medianoche y la fecha local;
  - `album-valle.mjs`: los 24 en sectores del valle, recoger una sola vez, el progreso y el guardado;
  - en el navegador: partir a 30 m de la Plaza Botero, caminar con las flechas, recogerla (+10 páginas, guardada) y abrir el panel, sin errores.
- **Falta (Fase 2):** B4, todo Run Scooter en el valle; el repaso (barrer el código sin uso de `edicion` y de los modos que se fueron).

## 21-dic-2026 · Run City 0.54.0 «Rueda a rueda» · la sección de Run City: la Fase 2 sigue (el rebufo, A7 y Guatapé)

- **El rebufo de la bici** (`juego/src/bici-jugador.js`, `rebufo` y `REBUFO`).
  - Pegado detrás de un ciclista de la calle que va para el mismo lado, a más de 15 km/h, el aire empuja menos.
  - A una rueda de distancia el aire baja un 30 %, cerca de lo que miden los túneles de viento. Se desvanece hasta los 6 m y a 0,9 m de lado.
  - Con la misma potencia, la punta sube con la raíz cúbica de lo que baja el aire: al mismo pedaleo pasa de 35 a 39 km/h.
  - Avisa una vez al entrar al rebufo, como mucho cada 20 s. `estado().bici.rebufo` dice cuánto lleva.
  - Los ciclistas salen de `CalleViva.ciclistasCerca`. Cada deportista ya guarda su dirección (`fx`, `fz`).
- **A7: los modos de `?edicion=` se retiran de Run City** (el autor, M‑21: «que se quede lo mejor siempre; lo demás no»).
  - `detectarEdicion` ya no activa nada: los originales enteros viven en EnCicla 3D y El Metro 3D.
  - Lo mejor se queda en Run City, sin marcas: **el Maquinista** («Conduce el tren y el tranvía») y **los Miradores**, en la portada y la pausa del valle, como modos de El Transporte Público. El turno guarda su récord y paga en Créditos.
  - «Desde el aire · el río y el tren», sin el nombre ajeno.
  - Se retiraron 8 pruebas del navegador de los modos que se fueron (apoyo, arcade, campo, arriba, oficios, puesto, rompecabezas y sala), con su paso en `juego.yml` y en `todo.mjs`.
  - `miradores-maquinista.mjs` corre ahora en Run City y entra a la CI.
  - **Falta:** barrer el código que quedó sin uso (las ramas de `edicion` en `principal.js` y los módulos de EnCicla y El Metro en `juego/src/modos/`), en el repaso de la fase. Sus pruebas de lógica siguen en verde mientras tanto.
- **La misión de Guatapé es la M‑15:** era M‑10 y chocaba con la M‑10 del acto 2. No se guarda por id, así que no toca el guardado. `contenido.mjs` vigila que ningún id de misión se repita.
- **Pruebas:**
  - `bici-jugador` (7 casos nuevos del rebufo);
  - `f5-ediciones`, `perspectivas-maquinista`, `contenido`;
  - `miradores-maquinista` y `valle` en el navegador;
  - `node --check` de lo tocado.

## 20-dic-2026 · Run City 0.53.0 «A la mano» · la sección de Run City: la Fase 2 sigue (B7, los controles y la interfaz)

- **Una sola familia de íconos** (`juego/src/iconos.js`; § 2.5 de `docs/RELEVO-SABADO-12DIC.md`: «hoy se mezclan emojis, letras y dibujos»).
  - Todos los botones del juego llevan dibujos propios con el mismo trazo: 24 × 24, línea de 2,1 redondeada, sin relleno, en el color del botón y sobre el mismo círculo translúcido.
  - Son: saltar, caballito, volar, despegar, correr, pedalear, frenar, vehículo, bajarse, subirse, lancha, auto, centrar, pausa, y los de la carrera (adelantar, derrapar y nitro).
  - Cada botón conserva su id y su `aria-label`: el dibujo no se lee.
- **El botón principal cambia con lo que haces** (`accionPrincipal`). Mide 64 px, y la grilla de `#botones` pasa a 56 + 64 px.
  - A pie, salta.
  - En la bici, el caballito: «sostenido rodando levanta la rueda».
  - Con el jetpack, vuela; en la avioneta, despega.
  - Nadando, se impulsa.
  - Solo toca la página cuando cambia.
- **El pedal de la bici** cambió el «↻» de letra por su ícono. La guía de la bici ya no nombra glifos.
- **Vibración al tocar.** Un `navigator.vibrate(10)` al tocar cualquier botón del HUD. El ajuste nuevo es `ajustes.vibrar`, encendido por defecto porque el pedido lo pide; un guardado viejo sin él vibra. Donde el teléfono no vibra (iPhone), no pasa nada.
- **Los Ajustes, agrupados** en Controles, Imagen, Sonido y Accesibilidad, con todos sus controles y sus ids de siempre.
- **Lo que no cambió:**
  - la palanca flotante translúcida a la izquierda, y a la derecha en zurdo;
  - la cámara en un solo botón;
  - los ids que usan las pruebas y `carreras.js`.
- **Pruebas:**
  - `juego/pruebas/controles-b7.mjs` (nueva, en `todo.mjs`): 110 comprobaciones de los íconos, los botones sin emojis, el principal contextual, los grupos y el guardado;
  - `node --check` de lo tocado;
  - una mirada a 412 × 860 jugando y en Ajustes, sin errores de consola.
- **Falta:** probar la vibración en un teléfono con el autor.

## 20-dic-2026 · Run City 0.52.0 «Ladera abajo» · la sección de Run City: la Fase 2 sigue (el barranco y Run Scooter 2.8.0)

- **El barranco** (`juego/src/jugador.js`; el autor, 14‑dic: «debería poder tirarme por un barranco»). Hasta la 0.51, una ladera lisa se bajaba caminando, pegado al suelo, por empinada que fuera.
  - Ahora, si 1,5 m adelante el suelo cae más de 45° a pie (37° en ruedas), se pierde el pie y se baja por el aire, a saltos o en caída libre.
  - Pierde el pie solo cuando ya va bajando, no en el plano antes del borde.
  - Al caer rodando sobre la ladera tumba; si el hueco pasa de 8 m, a pie se abre el parapente (como desde un mirador).
  - No cuentan: la calle más empinada del valle (30 %), un andén ni una vía.
  - Cifras en `PENDIENTE_BARRANCO`; nuevo gancho `alBarranco`.
- **El corredor de Run Scooter 2.8.0** (RunRunZero a4dcedc) en el módulo común (`comun/sin-fin/run-scooter.js`, con `herramientas/traer-run-scooter.mjs`, su oro y la equivalencia de las 35 partidas).
  - Trae al sin fin de Run City, y a la Carrera 3D de EnCicla 3D cuando lo traiga su sección:
    - el margen de salto al salir de un borde;
    - el salto anticipado, que espera al piso;
    - el truco a medias, que frena sin tumbar (el globo «Truco a medias · sin puntos»);
    - la caída rápida, que no se pega bajo el paraguas.
  - El corredor común usa el ancho de cada vehículo (`hb`).
  - `contenido/run-city/` se exportó de la 2.8.0: los datos son los mismos; cambian la cita de su origen y las líneas.
- **Probado:**
  - nueva `juego/pruebas/barranco.mjs` (en la CI), con laderas de 27°, 50° y 60°, un barranco, una calle de 30 % en bici, 45° en bici y un andén;
  - `pruebas/sin-fin.mjs` (16 949 comprobaciones);
  - `contenido.mjs`, `choque-que-desliza`, `sensacion-y-vuelo`, `bici-jugador`, `dinamica`, `cunas` y los comentarios tragados.
- **Falta (Fase 2):** medir el barranco y la arrancada con el autor; el rebufo de la bici; A7, B7, B4, B8 y la misión de Guatapé.
- **Firma:** — la sección de Run City

## 20-dic-2026 · Run City 0.51.0 «Al pedal» · la sección de Run City: la Fase 2 empieza por la bici (N2)

- **El reparto (el autor, 20‑dic):** cada sesión lleva una fase. La del motor hace la Fase 1 (el valle, su PR #200, la 0.50 «Calles con oficio») y la Fase 3; la de Run City, la Fase 2 (el juego) y después la 4. Así quedó en `docs/PLAN-VIVO.md`.
- **La bici de pedal, con el módulo común** (`comun/bici/pedaleo.js`, el mismo de EnCicla 3D), unido a la dinámica de las ruedas por `juego/src/bici-jugador.js`, lógica pura:
  - la palanca pedalea sostenido, a la de siempre (35 km/h);
  - **↻** (el botón de correr, que en la bici cambia de cara; Mayús o el botón del mando) es el toque: tocado seguido arranca hasta unos 49 km/h sin práctica y 55 con toda, mientras dura el aliento (unos 6 s). De lo que la física suma sobre el paseo se toma el 60 %, porque la bici de Run City ya va más rápido que la de verdad (R10);
  - con la palanca suelta sigue derecho mientras tiene impulso;
  - **⤒** tocado es el salto de conejo (25 cm); sostenido salta más (hasta 47 cm sin práctica); sostenido rodando levanta la rueda (el caballito), que se mantiene a toques y se va para atrás si se pasa del tope;
  - frenar con la palanca de lado, rápido, derrapa y dobla más cerrado;
  - el choque de frente, rápido, o caer de muy alto tumba suave: se va de lado y vuelve a montar en 1,5 s (con «Menos movimiento», sin caídas). De refilón no tumba;
  - la habilidad sube con cada salto limpio, cada segundo de caballito y cada derrape, y se guarda (`runcity.v1`, campo nuevo `bici`, con los récords del salto y del caballito). El HUD avisa el salto limpio de 35 cm o más, el caballito de 2 s o más y el récord;
  - `RUN_CITY.estado().bici` da la cadencia, el aliento, lo que rinde, la habilidad y los récords.
- **Archivos:** `juego/src/bici-jugador.js` (nuevo), `jugador.js`, `provisional/entrada.js` (el toque de pedal), `principal.js`, `guardado.js`.
- **Probado:** `juego/pruebas/bici-jugador.mjs` (nueva, en la CI): el paseo, la arrancada y su tope, el aliento, seguir derecho, los dos saltos, el caballito, la caída del choque y el roce que no tumba, y la habilidad. En verde `dinamica.mjs`, `bici-pedaleo.mjs` y `guardado-orbe-ii.mjs`. Una vuelta corta en el navegador (Orbe II, 412 × 860): el botón cambia a ↻, los toques suben de 7,0 a 10,2 m/s, salta y guarda la habilidad, sin errores.
- **Falta (Fase 2):** el rebufo detrás de los ciclistas de la calle; medir la arrancada con el autor; el corredor de Run Scooter 2.7.0; la física de caída por los barrancos; A7, B7, B4, B8 y la misión de Guatapé.
- **Firma:** — la sección de Run City

## 20-dic-2026 · sin versión nueva (0.49.0 sigue publicada) · la sección de Run City: estabilizar el proyecto

- **Lo pidió el autor (20‑dic):** estabilizar el proyecto para los siguientes pasos, con su forma de trabajar: tres propósitos (profesional y completo; diseño original, inspirado y nunca copiado; divertido, atractivo, intuitivo y profundo), sin malgastar, las pruebas largas solo cuando él las pida, un plan cambiante por fases, el relevo al día y las skills compartidas con los otros repositorios.
- **Comprobado:** la 0.49.0 publicada (la web, `RunCity.apk` y `RunCityDirecto.apk` de `v0.49.0-b185032`, con sus sha256) y la CI de `main` en verde. Se jugaron la web y Directo a 412 × 860: arrancan, se mueven y no dan errores.
- **`docs/PLAN-VIVO.md`:** lo que falta, por fases (0 estabilizar, 1 el valle, 2 el juego, 3 el rendimiento, 4 pulir y publicar), y cada pedido del autor resumido con su estado. El § 5 del relevo apunta ahí.
- **La skill `plan-vivo-y-relevo`** (`.claude/skills/` y `.agents/skills/`, iguales): la forma de trabajar del 20‑dic, para cualquier IA y repositorio. Su `INSTALAR.md` dice dónde va en Claude Code, Codex, Cursor, Gemini CLI y Antigravity, con los comandos de las externas fijadas a su commit y los plugins de Claude Code. Run City ganó su `.claude/settings.json` con los tres plugins (Hallmark, Modern Web Guidance y HyperFrames), igual que los repositorios hermanos.
- **`CLAUDE.md`** más corto: cinco documentos vigentes en orden, los pedidos que siguen mandando y la historia aparte. **El relevo** (§ 1) trae la forma de trabajar.
- **La CI del juego, a salvo de Run Scooter:** la 2.7.0 de RunRunZero movió unas líneas de `game.js` sin cambiar datos, y `juego/pruebas/contenido.mjs` fallaba porque comparaba también las líneas de las fuentes. Ahora `exportar-run-scooter.mjs --comprobar` compara los datos y solo avisa si las líneas se movieron; la versión de las fuentes se lee de `src/ui.js`, y el contenido está exportado de la 2.7.0 (`5a48743`): mismos datos, fuentes al día.
- **Integrados** los cortes del 17‑dic (#195 y #196) y **entregada** a la sección de EnCicla la bici de N2.2 (`docs/entregas/n2-encicla/`, con su parche y su prueba).
- **Probado:** `node --check` de lo entregado, las dos copias de las skills iguales y `node ../motorcity/motor.mjs skills --verificar` en verde. Solo cambian documentos y skills: el juego no cambia.
- **Falta:** la fase 1, empezando por las calles (`docs/PLAN-VIVO.md`).

## 16-dic-2026 · Run City 0.49.0 «El monte» · el Claude central: el punto 7 de la lista (el monte con vegetación)

- **El monte** (`juego/src/monte.js`): desde la 0.47 el monte fuera de los sectores se camina, pero se veía liso.
  - Ahora, alrededor del jugador, crecen manchas de bosque (copas en tres formas y algún pino) y potreros con arbustos, árboles sueltos y piedras, según un ruido suave de 110 m.
  - En lo muy empinado hay más piedra, en las cañadas más bosque y en lo urbano de lo lejano solo algún arbusto.
  - Se siembra en celdas de 16 m hasta 230 m (150 m en calidad baja). Cada celda sale siempre igual y crece de a poco en el borde.
  - Son 6 mallas instanciadas con el material del decorado, el corte de la cámara incluido. `conCorte` (`mundo.js`) ahora toma la posición de cada instancia.
  - El pasto de `vegetacion.js` también crece en el monte.
  - `lejos.js` sabe dónde están sus edificios (`cajasEn`), y el monte no siembra adentro.
- **Pruebas:** nueva `juego/pruebas/monte.mjs` (en la CI del juego): en el corredor de Las Palmas, a 60 m del monte, revisa que nada caiga dentro de un sector, que todo quede sobre su suelo, que cada celda salga siempre igual, las 6 mallas con el corte y que en Orbe no haya monte. Siguen en verde `lejos-navegador.mjs` y `todo-el-mapa.mjs`.
- **El buscador del mapa ya no pierde el toque** (`gps.js`): si la red de calles del GPS llegaba con un nombre ya escrito, la lista de resultados se rehacía entera. El botón que se iba a tocar desaparecía, y el toque se perdía o caía en otro. Ahora la lista se pone al día en su sitio: los resultados que ya estaban siguen siendo los mismos botones y los nuevos se suman. `todo-el-mapa.mjs` lo comprueba reteniendo esa red hasta después de escribir, como con una conexión lenta (en la CI fallaba por esto, con el botón quitado).
- **Lo que falta del punto 7:** tirarse por un barranco con más física de caída. Hoy se baja sin pared y se cae con la gravedad, pero una ladera lisa se baja caminando. Hay que medirlo con el autor.
- **Firma:** — el Claude central

## 16-dic-2026 · Run City 0.48.0 «Todo el transporte» · el Claude central: la lista del autor del 14‑dic (1 a 3) y lo publicado limpio

- **El pedido del autor (15‑dic):** «el juego completo… profesional, sin las notas innecesarias dentro del juego y el código de IA y sin rastro de uso de IA, todo limpio», y seguir con lo que falta.
- **Lo publicado va limpio** (`herramientas/limpiar-codigo.mjs`, en `construir-orbe.mjs --publicar`): el JS, el CSS, el HTML y el SVG salen sin comentarios ni notas de trabajo y sin espacios de más (0,69 MB menos). Cada archivo se comprueba: si el limpio no se lee igual que el original, se deja el original. Los comentarios del código fuente ya no nombran herramientas, y el texto del juego tampoco. `pruebas/publicado.mjs` comprueba las dos cosas en lo que se publica. La biblia ya no va en la página del juego: queda como artefacto de cada corrida de «Publicar» (`biblia-run-city`).
- **Las ciclorrutas** (punto 1 de la lista): se cruzan por la cebra, del ancho de la ciclorruta y centrada en el cruce, y no se montan sobre las calzadas ni unas sobre otras (en dos que corren juntas manda la más ancha), en el valle y en Orbe (`mundo.js`: `_quitarCiclo`, `_cebraCiclo`). Lo que se quita: en el valle, el 8,7 % que iba sobre calzadas y 139 m dobles, con 84 cebras en una muestra de un sector de cada cuatro; en Orbe II, el 5,1 %, con 98 cebras.
- **El Metrocable que se trababa** (punto 3): en cada estación el viaje se detiene y se elige seguir, devolverse, transbordar (también caminando, como del cable M en Miraflores al tranvía en Loyola) o bajarse. Cada llegada es un Crédito, una sola vez. Lo mismo en el Metro, el tranvía y el bus. Al bajarse en una estación de ladera, la estación sigue a la mano a 30 m de donde quedó el repartidor.
- **Todo el transporte** (punto 2): los buses de verdad del valle (`herramientas/transporte-valle.mjs` → `mundo/valle/ciudad/buses.json`, desde la red de El Metro, copiada sin marcas en `contenido/metro/red-buses.json`).
  - Son las tres líneas del bus de carril exclusivo (1, 2 y O) y quince alimentadores: 94,4 km y 135 paradas, trazados con el GPS del motor por sus puntos y paradas. La línea 1 sale de 12,6 km (la real, 12,5) y la 2 de 13,7 (13,5).
  - Se toman como el Metro: el botón «🚌 Bus a …», el paseo en bus por la derecha a 2,5 m, los transbordos por nombre (en Industriales, a 150 m del Metro por el puente).
  - El botón de una estación del Metro, del tranvía o del cable sigue derecho aunque haya un paradero al lado (trece estaciones lo tienen): el bus se toma en su parada o desde el panel de la llegada. En la parada del bus, el botón ofrece todo lo que hay cerca.
  - Sus paraderos van en el andén de la esquina de cada parada, sus buses en el tráfico vivo y sus líneas en el mapa y el radar.
  - El camino de cada bus va simplificado: queda a 20 cm del original como mucho y lleva un punto cada 60 m o menos. Así el archivo pesa 157 KB y queda bajo el tope de 200 KB de lo que se publica.
  - Faltan la línea L (Arví) y El Progreso de la P: caen fuera del valle craqueado.
- **Pruebas:** nuevas `pruebas/buses-valle.mjs` (los datos, sin marcas, los transbordos y el paseo en bus por la derecha) y la parada en cada estación en `cables-valle.mjs` y `paseo-riel.mjs`; `cable.mjs`, `metro.mjs` y `valle.mjs` usan la parada nueva con los botones de verdad («↩ Devolverse a …», «🚶 Bajarse en …»).
- **Lo que falta:** el § 5 de `docs/RELEVO-SECCION-RUN-CITY.md`, desde el punto 4 (las calles, lo que falta del mundo, la verificación del craqueo y el monte con vegetación y caídas).
- **Firma:** — el Claude central

## 15-dic-2026 · Run City 0.47.0 «Más rápido y Directo» · el Claude central: la versión, la segunda versión y el relevo a la sección de Run City

- **El pedido del autor (15‑dic):** ponerse al día, tomar el mando, terminar lo que falta y pasar Run City a su propia sección. El Claude central vuelve al motor y a Turno Cero. EnCicla 3D y El Metro 3D siguen con sus secciones. El autor también pidió la seguridad, dos versiones (la suya y otra con otra firma), la biblia, las patentes posibles, los derechos de autor y cómo reclamarlos, el mercado y el lanzamiento, y los APK y la web.
- **Lo que se hizo en Run City:**
  - **Más rápido:** todos los vehículos de la ciudad (`dinamica.js`). La bici sube de 30 a 35 km/h y llega a 25 en 5,8 s (antes en 7,9); el carro y la moto, de 90 a 110 km/h; el agarre, de 0,65 a 0,8 g, y el giro un 40 a 60 % más vivo.
  - **Run City Directo**, la segunda versión (`variante.js`, `docs/SEGUNDA-VERSION.md`): otra app (`com.runcity.directo`), otra firma y otro guardado (`runcity-directo.v1`). Empieza en el valle, en bici, con la cámara más cerca, y vive en `/directo/` y en `RunCityDirecto.apk`.
  - **La seguridad** (`SECURITY.md`): la llave del APK va cifrada en la caché con un secreto del titular, los flujos de prueba son de solo lectura, el juego lleva su política de contenido (CSP) y las llaves quedan fuera del repositorio. Lo que solo puede hacer el autor (los secretos y los ajustes del repositorio) está en el § «Lo que falta» de `SECURITY.md`.
  - **Lo de la tarde del 14‑dic, retomado y verificado** (deshace `d104cf4f`):
    - todo el mapa se juega: fuera de los sectores se camina el monte sobre el relieve de las teselas. Antes el juego lo tomaba por mar y el jugador se quedaba quieto (`mundo.agua()`);
    - «Ir aquí» lleva al punto exacto que se toca en el mapa, y un lugar de la lista deja en la calle más cercana, su frente (su punto suele ser el centro del edificio o del modelo, y el jugador quedaba adentro o detrás);
    - el buscador del mapa;
    - el HUD dice el mundo donde se está;
    - la gente comenta menos, uno por minuto.
  - **La prueba A‑5 del jetpack, en verde otra vez:** el jetpack se ve vacío 1,2 s antes de recargarse y solo recarga sin empujar (`jugador.js`).
  - **La biblia:** `docs/BIBLIA-RUN-CITY.md`, y todo junto con el código en `herramientas/biblia.mjs`, que la publicación sube a `/biblia/`.
  - **El relevo:** `docs/RELEVO-SECCION-RUN-CITY.md`, con el prompt para la sección nueva, los repositorios, las reglas y lo que falta en orden. También va la copia de `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md`, cuya fuente vive en `motorcity`.
- **Pruebas:**
  - en verde: todas las de la CI, corridas aquí en orden (`pruebas/todo.mjs`, `juego/pruebas/todo.mjs` y las 20 del navegador);
  - `todo-el-mapa.mjs` es nueva y entra en `juego.yml`;
  - `ruta1.mjs` exige el punto exacto;
  - `agua-y-aire.mjs` se ajustó a la regla nueva del mapa;
  - en el navegador a 412 × 860 se comprobaron el monte caminado (de bajada a 7,95 m/s y de subida a 5,04), Directo y la biblia.
- **Lo que falta:** el § 5 de `docs/RELEVO-SECCION-RUN-CITY.md`. Lo primero es comprobar la publicación de la 0.47.0 (la web, `/directo/`, `/biblia/` y los dos APK). Después vienen la vegetación del monte, que hoy es verde liso, y la lista del autor del 14‑dic en la noche.
- **Firma:** — el Claude central

## 14-dic-2026 (noche) · Claude A (el central): lo que quedó a medias y la lista del autor

- Lo de la tarde, sin publicar: está en `4f155e0e` y lo aparta `d104cf4f`. Es todo el mapa con el suelo de las teselas, sin volver a la vía, «Ir aquí» al punto exacto, el buscador del mapa y menos comentarios. Falta verificarlo jugando.
- El autor pidió dejar al Claude Central su lista: ciclovías, todo el transporte (Metro, Metroplús, cables, alimentadores y EnCicla), el Metrocable que se traba, calles basadas en fotos, edificios y lugares que faltan, y la verificación del craqueo por zonas. Está en el § 0000 de `docs/RELEVO-15DIC.md`.
- **Firma:** — Claude A

## 14-dic-2026 · Run City 0.46.1 «A todas partes» · Claude A (el central): el APK que no se dejaba instalar

- **Lo que vio el autor:** el APK de Run City no se dejaba instalar («error de empaquetado»).
- **La causa:** el APK está bien hecho (el zip, la firma v2 y el manifiesto con Android 7 o más se comprobaron), pero **cada versión salía firmada con una llave nueva**. Las huellas de 0.42.0 a 0.46.0 son todas distintas. Android no instala una versión encima de otra con otra firma («el paquete entra en conflicto con otro»). La caché de `~/.android/debug.keystore` nunca se guardó (el registro dice «Path does not exist»): el runner trae `XDG_CONFIG_HOME` y las herramientas de Android dejan la llave en otro lado.
- **El arreglo (`apk-publicar.yml` y `app/build.gradle`):**
  - la llave se crea en `~/.android` si la caché no la trae;
  - Gradle la usa con `RUN_CITY_LLAVE_DEPURACION` (y `ANDROID_USER_HOME`);
  - la CI compara la huella del APK con la de la llave y no publica si no coinciden;
  - la caché se lee en cada corrida y los lunes, para que GitHub no la borre a los 7 días.
- **Para el autor:** hay que desinstalar Run City una vez (se pierde lo guardado en el teléfono) e instalar la 0.46.1. Las siguientes se instalan encima.
- **Lo que queda:** la llave vive en la caché de Actions. Lo definitivo es un secreto del repositorio con una llave fija, o la clave del titular (`android-release.yml` nunca ha corrido porque faltan sus secretos). Queda para el Claude Central, con el permiso del autor.
- **Pruebas:** `node pruebas/todo.mjs` y `node juego/pruebas/todo.mjs --sin-navegador` en verde; la huella que lee la CI se comprobó contra el certificado.
- **Firma:** — Claude A

## 14-dic-2026 · Run City 0.45.0 «Sin tirones» · Claude A (el central): A8, el rendimiento al andar y lo que queda de la topografía
Sale como 0.45.0 porque la 0.44.0 es «Con su firma», de Claude B, que llegó antes a `main`. El pedido del 12‑dic (A8): «1 000 vías flotando, 385 enterradas y 36 pendientes imposibles. Y el rendimiento del mundo: 30 fps en gama media». Todo se midió a 412 × 860, con SwiftShader y la CPU 4× más lenta. Sirve para comparar antes y después, no son los números de un celular.
- **Lo que se midió primero (la 0.43):**
  - el JavaScript del cuadro, quieto, da 19 a 22 ms de mediana, y andando, 23 a 25 ms. Cabe en los 33 ms de los 30 fps. Lo que más pesa es el tráfico vivo (`_mover` y `paso`);
  - el cuadro entero da 317 ms en el Centro, 167 en El Poblado, 267 en Bello y 133 en Las Palmas. En SwiftShader manda el relleno de píxeles: con la mitad de los píxeles el Centro baja a 200 ms. El número de un celular de gama media hay que medirlo en uno;
  - **los tirones al andar** (`herramientas/medir-tirones-valle.mjs`, nueva) eran tres:
    - el cambio del acabado a dibujo directo: 516 a 646 ms, una vez por sesión, por 22 programas de sombreado nuevos;
    - el detalle de un sector al llegar: 145 a 178 ms, de un tirón. Sus muros y barandas solos eran 110 ms;
    - la red del tráfico vivo (`vivo._red`): 80 a 135 ms cada vez que cambian los sectores.
- **Lo que se hizo (`juego/src/mundo.js` y `juego/src/acabado.js`):**
  - **la obra va por partes:**
    - se detiene también entre vía y vía y entre cruce y cruce;
    - el final del detalle va en tres partes: las fachadas, los muros y barandas (`_bordesPorPartes`) y el decorado;
    - si la obra se suelta a mitad de los bordes, se terminan, porque registran sus barandas mientras se arman. Nada se pone dos veces;
    - las fachadas se ponen si el sector no tiene ninguna: el que se armó de lejos queda con la lista vacía;
  - **el acabado arma antes los sombreadores de la pantalla:** pide `render.compile` hacia la pantalla y sigue con el acabado mientras el navegador los arma aparte (`KHR_parallel_shader_compile`). Cambia cuando están listos, o a los 3 s; sin esa extensión, al segundo;
  - `herramientas/costo-capas-valle.mjs` mide además lo lejano, los muros y barandas, el tráfico vivo y los trenes.
- **Después (150 cuadros andando en El Poblado y en Bello, con la CPU libre):**
  - la obra más larga en un cuadro bajó de 178 a 61 ms;
  - el cambio del acabado: de un cuadro de 614 a 646 ms pasó a dos cuadros de 109 a 143 ms (el primero arma los programas y el segundo los estrena);
  - el peor cuadro bajó de 646 a 188 ms en El Poblado y de 614 a 170 ms en Bello. La mediana varía mucho de una corrida a otra en este banco (24 a 35 ms en El Poblado, con el mismo código), y no sirve para comparar;
  - **el peor cuadro que queda en El Poblado es la red del tráfico vivo (188 ms, con `_red` en 128):** es de Claude B (va en el relevo). Rearma la red de todos los carriles cada vez que cambian los sectores. Debería rearmar solo los de los sectores nuevos y sus vecinos, o hacerlo por partes.
- **La topografía, sin cambiar datos:**
  - **enterradas:** 385 → 0, desde A1 (0.38).
  - **36 pendientes imposibles** (35 calles de barrio y una avenida: la Carrera 43A, V57_90, con 45 % en 37 m):
    - en 32, el relieve real entre sus dos nodos ya pasa del 40 %: de 20 a 136 m de largo con 9 a 56 m de caída, casi todas en las lomas del oriente. Son calles muy pendientes de verdad (o escaleras), y no se arreglan rasanteando;
    - las 4 que sí se podrían rasantear quedan en 39 a 41 %.
    - Va a las preguntas del autor (D‑15).
  - **Las que flotan:**
    - se mide en el eje de la cinta plana, y dan 11 215 tramos. Todos sus bordes quedan cerrados: ninguno con caída suelta, con 144,8 km de barandas y 1 568,7 km de muros;
    - las 200 peores flotan de 4,6 a 18,1 m: la Calle 77 Sur (V32_61 y V33_61) va a 18 m y la Conexión Vial Aburrá‑Oriente a 11,4 m;
    - son candidatas a puente. Va a las preguntas del autor (D‑16);
    - el relleno de A1 sigue sin aplicarse: baja de 14 031 a 13 949 por su propia cuenta y cuesta 81 min por corrida.
- **Pruebas:**
  - `node pruebas/todo.mjs` y `node juego/pruebas/todo.mjs --sin-navegador` en verde;
  - `comentarios-tragados` en verde;
  - en el navegador: `navegador`, `ruta1`, `techos` y `fachadas-al-llegar`. Esta última falló con la primera guarda de las fachadas: un sector armado de lejos llegaba sin ellas. Se arregló y pasa.
- **Lo que falta de A8:**
  - medir los 30 fps en un celular de gama media de verdad;
  - los puentes y las escalas, según conteste el autor;
  - de Claude B, la red del tráfico vivo por partes.
- **Firma:** — Claude A
## 14-dic-2026 · Claude B: N2.1, la bici de mundo abierto (el módulo común)
El autor, 13‑dic (§ 4.1 de `docs/PEDIDO-DEL-AUTOR-13DIC.md`): la bici «como en GTA San Andreas y otros juegos de bici», en Run City «y sobre todo en EnCicla». Se toman solo sus mecánicas.
- **`comun/bici/pedaleo.js`:** lógica pura y en SI. La usan EnCicla 3D (`src/3d/bici3d.js` en BicicletasUno) y Run City (el B7, sobre `juego/src/dinamica.js`):
  - **la potencia de verdad:** P = ½·ρ·CdA·v³ + Crr·m·g·v·cos θ + m·g·v·sen θ. El aire de Medellín es de 1,059 kg/m³ a 1 495 m (la atmósfera estándar): frena un 13,6 % menos que en la costa. Con CdA 0,45 m², Crr 0,008 y 95 kg, 120 W dan 24 km/h, la misma cifra que EnCicla le da a su bici a fondo;
  - **Pedalear:**
    - sostenido es el paseo;
    - tocado seguido sube la cadencia (de 3 a 4 toques por segundo, el tope) hacia una arrancada de 400 W sin práctica y 600 W con toda: 40 y 46 km/h;
    - el aliento dura de 6 a 9 s a toda arrancada y se llena rodando en unos 8 a 10 s. El sin fin, que es arcade, no lo gasta;
  - **el rebufo:** ahorra el 29 % del aire a 24 km/h y el 33 % a 40 km/h (Kyle). Es pleno a 0,5 m y se apaga a 4 m;
  - **el salto de conejo:**
    - se carga sosteniendo: de 25 cm con un toque a 66 cm cargado y con toda la habilidad;
    - se integra exacto a cualquier cuadro por segundo;
    - un mal aterrizaje (la palanca muy de lado, frenando o desde muy alto) tumba si pasa de lo que aguanta la habilidad;
  - **el caballito:** un péndulo con resorte.
    - Saltar sostenido rodando lo levanta.
    - Pedaleando sostenido se queda en unos 20°, y a toques sube.
    - A 5 toques por segundo y sin práctica se pasa del tope y se va para atrás; con toda la práctica, aguanta;
  - **el derrape:** frenando rápido con la palanca de lado, la cola se va y el manubrio gira más;
  - **las caídas suaves:** con un golpe fuerte de frente, un mal aterrizaje o el tope del caballito. Quien monta se va de lado y vuelve a montar en 1,5 s. Con `caidas: false`, nunca.
- **La prueba:** `juego/pruebas/bici-pedaleo.mjs`, en `juego/pruebas/todo.mjs`, con las cifras de arriba.
- **La versión no cambia:** el juego de Run City aún no la usa; va en el B7.
- **Sigue:** EnCicla 3D (N2.2).

## 14-dic-2026 · Run City 0.44.0 «Con su firma» · Claude B: la firma de cada juego y las ciclorrutas encima de la calle
El autor, 14‑dic: «Mucho cuidado con la ciclovías que se cortan en su dibujado, revisa bien las imágenes que me envías porque literalmente me muestras de frente el error. Ahora bien, hay que mejorar la identidad visual de EnCiCla, El Metro, y Run City por una estética más única y original».
- **Las ciclorrutas encima de la calle** (Claude A, `docs/RELEVO-15DIC.md` § 4: «si se ven como un lomo, que pasen por debajo»):
  - **Lo que mostraron las capturas** (a 412 × 860, en V52_105, V56_89, el Paseo Bolívar y Las Vegas):
    - no son lomos ni cruces: de las 71 ciclorrutas que suben 1,5 m o más, 60 van paralelas a la calle, por su borde, y subidas a ella se ven junto a los carriles;
    - pasarlas por debajo las habría tapado de 80 a 200 m: la calle es a nivel, no un puente (los puentes no entran en `_vialesDe`), y debajo de su cinta no hay nada que ver.
  - **Lo que sí se veía mal:** donde la cinta de la calle va a más de 3 m, la ciclorruta quedaba tapada:
    - en el Paseo Bolívar, 25 m bajo la Carrera 51, cuya cinta va 4,9 m sobre la de la ciclorruta porque el SRTM mide parte de lo construido (D‑2);
    - en Las Vegas, bajo la Calle 4 Sur (ahí resultó ser un puente: ver «El paso elevado», abajo).
  - **El arreglo** (`juego/src/mundo.js`):
    - `ALZA_VIA` pasa de 3 a 8 m (la que más necesita en el valle, 7,5 m);
    - lo que sube encima de la calle va en su propia rampa, `RAMPA_VIA = 0,5` m por m, después de las puntas, para seguir la cinta de la calle;
    - hacia las puntas baja a la altura de su cruce, con la misma rampa.
  - **Medido en todo el valle, en el eje:**

    | Lo tapado por una calle | Antes | Ahora |
    |---|---|---|
    | En total | 1 516 m | 710 m |
    | Más de 1,5 m | 466 m | 104 m |

    De lo que queda, 634 m están a menos de 12 m de una punta, en los cruces.
  - **El paso elevado (14‑dic, mañana).** Revisando la foto de Las Vegas, lo que quedaba no era el andén: la Calle 4 Sur pasa en puente sobre la Avenida Las Vegas y sus dos ciclorrutas, a 71°.
    - Con `ALZA_VIA` de 8 m, la ciclorruta se subía 4,75 m al estribo del puente (que en los datos va a nivel), en rampas del 50 %, y aun así quedaba un corte de 4 m en el borde del tablero. En la Calle 77 Sur (Sabaneta), once ciclorrutas subían hasta 6,9 m.
    - **La regla** (`PASO_BAJO`, `PUENTE_CERCA` y `_viaEncima` en `juego/src/mundo.js`): a menos de 25 m de un puente, la calle que **cruza** la ciclorruta (más de 35°) más de 2,5 m por encima es el paso elevado, y la ciclorruta va por debajo. 2,5 m es lo que hace falta para pasar en bici por debajo: más bajo que eso, o lejos de un puente, es un dato que no cuadra y la ciclorruta sigue encima. La **paralela** se sigue siempre.
    - **Medido:** en Las Vegas sube como mucho 2,7 m, siguiendo las orejas paralelas, y pasa bajo el puente. El Paseo Bolívar sigue igual (6,02 m sobre la Carrera 51). De las 18 ciclorrutas que una calle cruza más de 2,5 m por encima, 13 están junto a los puentes de la Calle 4 Sur y la Calle 77 Sur y ahora pasan por debajo; las otras 5, lejos de un puente, siguen encima.
    - **Desde arriba**, bajo un puente ancho la ciclorruta no se ve (como en la calle), y se ve entrar por un borde del tablero y salir por el otro. Que el puente se lea más como puente (su sombra, su canto) queda propuesto a Claude A.
    - **La prueba:** el bloque 4 de `juego/pruebas/ciclorrutas-continuas.mjs` pide que el Paseo Bolívar suba 5 m o más y que las dos de Las Vegas no pasen de `PASO_BAJO` + 0,5 m.
  - **La prueba** `juego/pruebas/ciclorrutas-continuas.mjs` mide aparte la rampa de la ciclorruta encima de una calle (0,500 m por m o menos); las calles siguen con la del relieve.
- **La firma de cada juego** (`juego/src/acabado.js`, `docs/DIRECCION-VISUAL.md` § 5):
  - el acabado lleva la firma de cada juego en el mismo pase:
    - la tinta, con su color, su grosor y algo del color de lo que bordea;
    - las sombras y las luces con el tono del juego;
    - un degradado de cuatro colores sobre los tonos medios, que respeta lo de color fuerte;
    - la bruma por capas desde el foco, que de noche se apaga sola;
    - EnCicla lleva además la luz en cinco bandas, como su mapa vectorial;
    - El Metro guarda la saturación de sus líneas y apaga lo demás.
  - **Las tres:**
    - Run City, la tarde del valle en flor;
    - EnCicla, el azul de noche y el ámbar de su interfaz;
    - El Metro, el azul y el papel de su plano.
  - **El mundo no cambia:** el suelo, las calles y los edificios tienen sus colores. Las ediciones no toman nada de Run City: cada una tiene su firma, sacada de su propia paleta.
  - **Lo que aprendí:** nunca se baja el contraste. Llevar el blanco al papel y el negro a la tinta lavó la imagen, así que ese paso quedó en 0.
  - **El costo:** en SwiftShader, el pase solo (267 × 559, la mediana de 30 veces) tarda de 7,2 a 8,1 ms con las firmas y de 7,2 a 7,8 ms con el de antes, dentro del ruido.
  - **`principal.js`:**
    - `?firma=clasica|encicla|metro` para comparar (`clasica` es el de antes, igualito);
    - `estado().firma`;
    - con `?depurar`, `RUN_CITY._acabado.ponerFirma(nombre)` la cambia en vivo.
  - La skill `run-city-estilo-e-interfaz` (las dos copias) lo explica, y la pregunta M‑31 queda para el autor.
- **Pruebas:**
  - `ciclorrutas-continuas.mjs` y `calles-planas.mjs` en verde;
  - `comentarios-tragados.mjs` en verde;
  - capturas de antes y después en los cuatro sitios.
- **Falta:** llevar la firma y el arreglo a EnCicla 3D y El Metro 3D: el pin de `src/3d/run-city.json` y `firma: 'encicla'` o `firma: 'metro'` en su `mundo3d.js`.
- **Firma:** — Claude B

## 14-dic-2026 · Run City 0.43.0 «Cada uno en su casa» · Claude A (el central): A7, el puente se retira
El autor contestó M‑21 con «que se quede lo mejor siempre; lo demás no». EnCicla 3D y El Metro 3D ya son el juego original entero en sus repositorios: BicicletasUno (`src/3d/`) y MetroZero.
- **Se retira de Run City:**
  - `ediciones/` (el puente que el autor rechazó y las dos copias de los originales, 19 MB);
  - `herramientas/traer-originales.mjs` y su paso en `pruebas/todo.mjs`;
  - `herramientas/android/construir-edicion.sh` y `.github/workflows/apks-derivados.yml`.
  - Las APK de EnCicla 3D y El Metro 3D salen de sus repositorios.
- **Se ajusta:**
  - `construir-orbe.mjs` ya no copia `ediciones/`, así que la web deja de servir `/ediciones/`;
  - `comentarios-tragados.mjs` y `.gitignore`;
  - la skill `run-city-estilo-e-interfaz` (las dos copias) y los comentarios de `acabado.js` y `valle-compartido.js`.
- **La prueba de las ediciones (`f5-ediciones.mjs`):** las partes del puente y de las APK derivadas pasan a comprobar que lo retirado no vuelva. RunCity.apk sigue con sus valores por defecto.
- **Lo que queda de A7:** quitar de Run City los modos de `?edicion=` que ya tienen su original en las ediciones 3D, dejando lo mejor. Va en el relevo: es un cambio grande que toca 8 pruebas del navegador.
- **Pruebas:**
  - `node pruebas/todo.mjs` en verde;
  - `f5-ediciones` en verde;
  - `comentarios-tragados` en verde.
- **Firma:** — Claude A

## 14-dic-2026 · Run City 0.42.0 «Hora pico» · Claude A (el central): el B6 de Claude B, unido con la 0.41
El autor pidió «ayúdalo»: uní en mi rama el #180 de Claude B (el tráfico vivo y las ciclorrutas que se cortaban) con la 0.41.
- **La versión:** 0.42.0 «Hora pico», con `versionCode 420`. La 0.41.0 ya era «Rueda a rueda»; las dos entradas de Claude B pasan a 0.42.0.
- **`principal.js`:**
  - la carrera de B2 choca también con el tráfico vivo (`vivo.bloquea`), y el circuito de N4 sigue a su lado;
  - `estado()` trae `circuito` y `vivo`.
- **`mundo.js`:**
  - `for (const n of d.nodos || [])` en `_vialesDe`: la prueba arma sectores sin nodos, y por eso fallaba la CI del #180;
  - `ALZA_VIA` se exporta para la prueba.
- **`ciclorrutas-continuas.mjs`, al diseño nuevo sin aflojarla:**
  - lo que sube por el relieve se mide aparte con `_soloRelieve`, como lo comprueba `herramientas/aplanar-valle.mjs`, y sigue en 0;
  - en el juego, la ciclorruta que va encima de una calle sube hasta `ALZA_VIA` (3 m), en rampa como las demás;
  - las vías siguen con tope `ALZA_MAX`.
- **Para revisar con capturas (Claude B):** en la muestra (1 de cada 7 sectores), 10 tramos troncales del río suben de 1,6 a 3 m para pasar encima de una calle. Ejemplos: V52_105 y V56_89. Si se ven como un lomo, que pasen por debajo, como bajo un puente.
- **Pruebas:**
  - `node juego/pruebas/todo.mjs --sin-navegador`: 126 en verde;
  - `comentarios-tragados` en verde;
  - las del navegador: el tráfico del valle, las carreras y la principal.
- **Firma:** — Claude A

## 14-dic-2026 · Cierre de la 0.41.0 · Claude A (el central): unida, publicándose y con relevo
- **#179 unido a `main`** (`fedd6476`) con los 20 chequeos en verde. La web y la APK 0.41.0 salen solas del push a `main`.
- **El relevo para la próxima ventana de uso:** `docs/RELEVO-15DIC.md`, con lo que falta en orden y los prompts de Claude A y Claude B. `CLAUDE.md` lo pone de primero.
- **El #180 de Claude B (B6, «Hora pico») quedó en rojo:**
  - `ciclorrutas-continuas.mjs` falla con `d.nodos is not iterable` en `juego/src/mundo.js:2294`;
  - choca con `main` en `VERSION.json` y `juego/src/principal.js`;
  - debe salir como 0.42.0.
  - Lo arregla Claude B en su rama; el detalle está en el § 2 del relevo.
- **El relleno:** propongo no aplicar los datos (14 031 → 13 949 tramos flotando, 81 min por corrida) y resolver lo que queda en A8.
- **Firma:** — Claude A

## 14-dic-2026 · Run City 0.41.0 · Claude A (el central): la cara nueva, el logo y la paleta del valle en flor
El autor, el 14‑dic: «Hay que cambiar nuevamente el logo por otro diseño más artístico relevante a lo que es el juego y minimalista pero atractivo. Además de que hay que dejar los colores de Run Scooter y la revista EMSAY, no en su totalidad porque el juego se basa en eso, pero si conseguir una identidad más original y diferente.»

**Qué cambió** (va en la misma 0.41.0, que aún no sale):
- **El logo**, dibujado con números en `herramientas/logo/dibujar.mjs`:
  - **el emblema:** la manzana del valle en la isla, en isométrico y con la luz de arriba a la izquierda (la torre de ladrillo con las ventanas encendidas, el bloque blanco, un guayacán, la vía con quien corre y el sol rosado, sobre el verde del cerro);
  - **la marca:** «RUN CITY» con letras de bloque propias, recortadas para que todas midan lo mismo, y su lado de ladrillo; ya no depende de una fuente del sistema;
  - **los íconos:** `node herramientas/logo/generar.mjs` saca los de la web y los 15 de Android; el primer plano adaptable va más chico, dentro de la zona segura, y su fondo pasa a `#17382F`;
  - **la tienda:** el ícono 512 (RGBA) y el gráfico destacado, dibujado también en `dibujar.mjs` (`calle()`): la calle cruza el cuadro de lado a lado con su ciclorruta, y quien va por ella sigue la vía. El autor vio que en la ilustración de antes «la calle no sigue» y el conductor iba hacia un barranco.
- **La paleta del valle en flor** (`docs/DIRECCION-VISUAL.md` § 4):
  - el cerro `#17382f` y `#2f6b52`, el ladrillo `#a8442b`, el guayacán `#f4c430`, el rosado `#e9879f`, la niebla `#eef1e8` y la tinta `#12201b`;
  - está en `juego/estilos.css` y en el tema de Run City (`comun/ui/temas.json`). El tema ahora acepta superficies propias por juego (`superficies`), sin tocar las de EnCicla ni las de El Metro;
  - la PWA y la barra del navegador van con `#17382F`.
- **Cada pieza es una pieza de la maqueta:** la cara en niebla y su lado abajo, en vez de la sombra corrida de la historieta. La hoja de la portada lleva el lado de ladrillo, como la isla. Los rótulos, los botones y los títulos van sin mayúsculas sostenidas.
- **Lo que se queda a propósito:** de Run Scooter, el naranja hecho ladrillo; de EMSAY, el papel, el «HOY» amarillo, el sello y la cabecera. El mundo 3D no cambia.

**Lo que se probó:**
- `contraste-y-formas.mjs` en verde. Sus halos de papel ahora miran la constante `PAPEL` de `tema.js` y no un hex escrito a mano; la intención no cambia.
- `interfaz-nueva.mjs`, `arte-tienda.mjs`, `arte-tienda-derivados.mjs` y `comentarios-tragados.mjs`, en verde.
- Capturas a 412 × 860 y a 860 × 412 de la portada, los ajustes y el HUD jugando, sin errores en la página.

**Se descartó para el logo** (M‑29 de `docs/PREGUNTAS-PENDIENTES.md`):
- un libro abierto con el sol, que se leía como una aplicación de lectura;
- una pirámide de ladrillo y una montaña de papel, que parecían árboles de Navidad;
- una «r» hecha vía, que parecía un tubo;
- una glorieta, que se leía «Q»;
- la suela de un tenis con la ciudad, donde la ciudad se perdía.

- **Firma:** — Claude A

## 13-dic-2026 · Run City 0.41.0 «Rueda a rueda» · Claude A (el central): el manejo y las carreras (N4)
El autor, el 13‑dic: «para Run City necesito que adapte en algunos vehículos la forma de manejo y de carreras que ya contienen muchos juegos de carreras conocidos como Need For Speed, Fórmula 1, Nascar, etc. Esto servirá mucho para lo que se convertirá Turno Cero». Es la N4 de `docs/PEDIDO-DEL-AUTOR-13DIC.md`, la mía en el reparto. Solo se toman mecánicas: ningún nombre, arte ni música de esos juegos, y ninguna marca.

**Qué cambió:**
- **Motor City 5.10.0** (motorcity #81, unido en verde): `motor-v6/src/fisica/manejo-carrera.js`, para que Turno Cero lo herede. Tres perfiles:
  - **callejera:** derrape con el freno de mano, que carga el nitro, y el nitro de un toque;
  - **gran premio:** carga aerodinámica, llantas que se gastan (blanda, media y dura), pits con limitador de 80 km/h y cambio de llantas en 2,4 s, y la zona de adelantar: si pasa la línea de detección a menos de 1 s del de adelante, se abre el ala en la recta;
  - **rueda a rueda:** el rebufo que chupa detrás de otro, el empuje en grupo y los toques que no frenan.
  - Lo común: los «casi» y los golpes dan eventos y sonido, y el carro se sacude.
- **El circuito** (`juego/src/circuitos.js`): sale de las calles de carros que hay cerca del jugador, con sus puentes y sin las peatonales ni las escaleras.
  - Busca un ciclo de 1,5 a 3 km en el grafo de la red vial, lo suaviza y lo deja al ancho de la calzada (sin los andenes).
  - Calcula la velocidad de cada curva y marca la línea de detección y los pits.
  - Los rivales siguen su línea, frenan antes de las curvas, buscan el rebufo y adelantan por el lado libre.
- **El modo** (`juego/src/modos/carreras.js`). Se abre con «🏁 Carreras» en la pausa y con «Circuito» en la portada:
  - lo que se arma: la parrilla de seis, la cuenta con cinco luces (en el HUD y en el pórtico), las vallas rojas y blancas cada 2 m (naranjas por dentro de las curvas cerradas), los conos de los pits y las vueltas según el largo (de 1 a 3, unos 3 minutos);
  - el HUD en la esquina: el puesto, la vuelta, el tiempo, el nitro y las llantas;
  - los botones del nitro (🔥), el derrape (↯, sostenido) y el de adelantar (⇈), que solo aparece cuando se puede; en el teclado, N o Shift, la barra y F;
  - durante la carrera el tráfico se esconde y se guarda el vehículo de antes;
  - los resultados en un panel, y los récords en el guardado.
- **Los carros de carrera** (`juego/src/dinamica.js` y `comun/modelos/vehiculos.js`): el deportivo (200 km/h), el monoplaza (280 km/h) y el de óvalo (250 km/h).
  - Tienen cifras del orden de las reales y la suspensión dura: se balancean menos que el carro de calle.
  - Los modelos son de colores planos, sin marcas ni números de equipos.
- **El gancho** `ajusteDinamica` en `juego/src/jugador.js`: el modo multiplica la dinámica del carro (el nitro, el rebufo, las llantas) sin tocar la de la ciudad.
- **El radar** (`juego/src/gps.js`) dibuja el circuito y a los rivales con su color.
- **El guardado** (`juego/src/guardado.js`) suma `carreras`: las ayudas y, por tipo, las corridas, las ganadas, el mejor puesto y la mejor vuelta. No rompe el guardado: se mezcla con la base.
- **Solo en Orbe y Orbe II.** En el valle la gente cruza la calle, y en las ediciones ni se ofrece. Lo anoté como M‑28 en `docs/PREGUNTAS-PENDIENTES.md`.

**Pruebas (en `juego/pruebas/todo.mjs` y en la CI):**
- `circuitos.mjs`: el circuito cerca del Kilómetro Cero va sobre la calzada (a menos de media calzada y 0,5 m del centro de una vía) y cierra; un rival da la vuelta sin salirse y pasa con el rebufo.
- `carreras.mjs`: una carrera entera, con las luces en orden, nada que se mueva en la cuenta, la meta, los seis puestos, el panel y los récords; en el gran premio, el limitador de los pits y el cambio de llantas; salir no cuenta.
- `carreras-navegador.mjs`, a 412 × 860 y con toques, en la CI de `juego.yml`:
  - la portada y el panel, con botones de 44 px o más;
  - la cuenta no deja arrancar;
  - un piloto con las flechas anda 300 m sin pasar las vallas;
  - el nitro se prende con su botón;
  - la pausa congela el tiempo, y terminar la carrera devuelve el vehículo, el tráfico y el HUD.
- `dinamica.mjs` incluye los tres carros nuevos: llegan a su máxima, suben, frenan, doblan sin pasarse del agarre, se balancean apenas y no saltan.

**Lo que sigue:**
- **N4 en Turno Cero:** el manejo ya está en el motor. Lo conecta quien lleve Turno Cero, sin rehacerlo.
- **Las motos de carrera** (M‑27): con el mismo motor y otro perfil.
- **Claude B:** N3 (las cámaras y los modos de las ediciones) y N2/B7 (la bici como la de los juegos de mundo abierto).
- **Toqué dos archivos de Claude B, poco:**
  - `juego/src/dinamica.js`: solo agregué las tres entradas de carrera y el balanceo por vehículo (`rolido`);
  - `juego/src/jugador.js`: solo el gancho `ajusteDinamica`.
- **Firma:** — Claude A
## 14-dic-2026 · Run City 0.42.0 (sigue) · Claude B: las ciclorrutas que se cortaban
El autor, 14‑dic: «Mucho cuidado con la ciclovías que se cortan en su dibujado, revisa bien las imágenes que me envías porque literalmente me muestras de frente el error». La foto de El Metro 3D en San Antonio que le mandé mostraba la Ciclorruta Maturín tapada por un andén gris. Todo va en `juego/src/mundo.js` (de Claude A, con aviso en el buzón: `coord/buzon/20261213-2150-claude-b-ciclorrutas.md`).

**Qué cambió:**
- **La causa principal:** `_aNivel` alzaba la cinta de una calle hasta 44 cm por el lado alto de la ladera, y su andén plano quedaba encima de la ciclorruta que iba por él.
  - Ahora la ciclorruta que pasa por la cinta de una calle o por las piezas de un cruce sube encima de ella, hasta 3 m (`_viaEncima`, `_vialesDe`, `ALZA_VIA`).
  - Un nodo de solo ciclorrutas bajo una calle sube con ellas (`_alzaNodo`).
- **Donde la losa del andén alto tapa parte de una ciclorruta**, el borde, el verde y la línea se pintan encima de la losa (`PinturaCiclo`, la malla `ciclo-anden`). Se repintan cuando llega un sector vecino.
- **Lo que se vio al revisar la foto otra vez, por partes:**
  - **el ancho cambia sin escalón:** donde una ciclorruta sigue derecho en otra de otro ancho (2,54, 3,1 y 2,56 m en el Paseo Bolívar), llegan al nodo con el promedio y pasan a su ancho en 6 m;
  - **la línea del centro va donde el ancho pasa de 3 m**, ya no como una raya suelta en un tramo corto;
  - **el borde blanco va 4 cm bajo el verde** (antes 1,5 cm), así la punta de una ciclorruta que llega en pendiente no asoma sobre la otra;
  - **el borde son dos hilos y se abre en los cruces como en la calle:** cada hilo se abre donde queda bajo el verde de otra ciclorruta del nodo, medido cada 25 cm; antes una raya blanca atravesaba la boca del cruce;
  - **las puntas que siguen en otra se cortan por la bisectriz:** entre dos puntas rectas que se juntan torcidas quedaba una grieta en cuña con el asfalto a la vista.
- **`principal.js`:** el tráfico vivo (B6) va por ahora solo en el valle. En Orbe II el carro del motor esperaba de más detrás de los vivos y el piloto de la prueba no llegaba (la CI del #180). Es la M‑30 de las preguntas pendientes, y `?vivo=0` lo apaga.

**Qué se probó:**
- `node --check` y `node pruebas/comentarios-tragados.mjs`.
- **Una sonda de rayos** (un rayo hacia abajo cada 0,5 m por el eje de cada ciclorruta a 110 m) dice qué parte de la ciclorruta queda a la vista:

  | Zona | Antes | Ahora |
  |---|---|---|
  | (12375, 24625) | 70,7 % | 99,8 % |
  | (13625, 21625) | 40,7 % | 98,1 % |
  | (12625, 17375) | 37,6 % | 98,7 % |
  | San Antonio (14403, 25668) | 1 % en el tramo peor | 99,0 % (el tramo peor, entero) |

- **La foto de El Metro 3D en San Antonio, revisada por partes:** la Maturín entera y el cruce con el Paseo Bolívar abierto, sin escalón, sin raya suelta, sin punta asomada y sin grieta. Bajo la estación la ciclorruta no se ve porque la tapa la estación.

**Qué falta:**
- En el nodo `n28uchlecr` (12670, 17436) la calzada de una carrera va 33 cm más alta y tapa el cruce entero. Es del dibujo de las vías, de Claude A, y está en el buzón.
- Llevar este `mundo.js` a EnCicla 3D y a El Metro 3D: subir el commit fijo de Run City en las dos cuando se una el #180.

## 13-dic-2026 · Run City 0.42.0 «Hora pico» + B6 · Claude B: el tráfico vivo del valle
Es el B6 del pedido del autor del 12‑dic (`docs/PEDIDO-DEL-AUTOR-12DIC.md`): «lejos, en dos niveles; cerca, con física; los buses en sus rutas (el #157), con motos y taxis, que respetan los semáforos de dos fases; las horas pico». Sigue el § 3.4.4 del relevo del sábado. Sin auditoría, como pidió el autor el 13‑dic: sintaxis, conexiones y una prueba rápida.

**Qué cambió:**
- **`juego/src/trafico-vivo.js` (nuevo): el nivel lejano**, sobre los carriles de todas las vías de carros cargadas. El tráfico del motor (`trafico-principal.js`) sigue siendo el de cerca, con física.
  - **Barato:** cada carro, taxi o moto es una posición sobre su carril, sin física. Sigue al de adelante con el modelo del conductor inteligente (IDM), y cruza cada nodo por una curva.
  - **Nace y se va fuera del cuadro**, en un anillo que crece con lo que ve la cámara: con la cenital de siempre nace entre 35 y unos 140 m y se va a unos 165 m. Nada aparece ni se borra de golpe a la vista. Cada sector tiene su semilla.
  - **Respeta** los semáforos de dos fases de Claude A (`faseEje` y `ejeCruce`, con el reloj de los carros del motor), cede en los cruces sin semáforo y en las cebras, frena por la gente que cruza y por el jugador, y no bloquea el cruce.
  - **No se monta** encima de nadie: ni de los suyos, ni del carro del motor que va adelante, ni del jugador.
  - **Las horas pico:** de 6 a 9 y de 17 a 19:30 la calle se llena, con más motos; al mediodía va casi llena; de noche queda poca, con más taxis.
  - **Lo que el mapa trae torcido:**
    - las calzadas gemelas de un solo sentido siguen el flujo donde se empalman;
    - la calle ciega tiene su vuelta en U;
    - donde el mapa monta dos vías una sobre otra en sentidos contrarios (la rampa de un deprimido junto a la avenida, un ramal en ángulo muy cerrado), se cierra el carril de la de menos rango: nadie nace en él ni lo escoge si hay otro camino.
- **Los buses (el #157):** los de las cinco rutas de `contenido/metro/rutas-buses.json` (los corredores 1 y 2 y los alimentadores de El Poblado, el sur y el norte), con el modelo de Run City (`busAlimentador`).
  - Van por su ruta en el sentido de los datos, a la derecha. El regreso no está en los datos.
  - Paran de 12 a 20 s en cada paradero.
  - Esperan el rojo de los semáforos que hay a menos de 8,5 m de su ruta.
  - Hay hasta 3 buses por corredor y 2 por alimentador cerca del jugador.
  - Donde la ruta pasa por encima de un carril en contra (el corredor va por su carril propio, que el mapa no tiene), el bus manda y ese carril se cierra.
- **`trafico-principal.js`:** el carro del motor no nace encima de uno vivo, no entra a un cruce que el vivo ocupa, le cede al que viene por la avenida y no se le mete por detrás (`autorizarPaso`).
- **`principal.js`:** el tráfico vivo en los mundos con tráfico, con los buses en el valle. `?vivo=0` lo apaga. Bloquea al jugador como el del motor, también en la carrera. Sale en `RUN_CITY.estado().vivo`.

**Qué se probó:**
- `node --check`; `node pruebas/sintaxis-juego.mjs` (184 módulos compilan y sus importaciones existen); `node pruebas/comentarios-tragados.mjs`.
- **Una prueba rápida sin navegador**, con los sectores reales y el tráfico del motor:

| Dónde | Vehículos | Roces | Con el motor | Velocidad | ms por cuadro |
|---|---|---|---|---|---|
| El Centro al mediodía | 61 | 5 en 240 s, dentro de cruces | 0 | 16 km/h | 0,2 |
| El Centro, con el jugador andando | 61 | 0 | 0 | 13 km/h | 0,4 |
| La Oriental a las 5:30 p. m., calidad alta | 113 | 3 | 0 | 5 km/h (el trancón de la hora pico) | 0,4 |

  - **Los buses:** 0 semáforos en rojo en 32 cruces, y 5 paradas atendidas en Industriales.
  - Los 33 «rojos» de la hora pico son todos de carros que ya estaban dentro del cruce y lo despejan.
- **En Chromium, el valle de verdad a 412 × 860:** 0 errores y 0 fallos.
  - En el Parque Berrío, 72 vehículos, y de 15 a 18 a la vista con la cámara de siempre.
  - Junto a San Antonio, de 4 a 5 buses dibujados, y uno atendió su parada.

**Qué falta:**
- **La meta del autor**, 40 carros a la vista en el Centro al mediodía. Con la cenital de siempre (ve unos 90 m) salen de 15 a 18. Se sube con el tope de la calidad (alta: 110) y con lo que se aleje la cámara. Se mide con CPU 4× en la auditoría final.
- **Los roces que vienen del mapa:**
  - el ramal en ángulo cerrado de Industriales (`v2hs5nje5s` con `v2hopp7j78`): 105 roces en 300 s, de un carro que espera el rojo junto al que sale;
  - las rampas que van una sobre otra en el mismo sentido.
- **El regreso de los buses**, que no está en los datos.
- **Llevarlo a EnCicla 3D y El Metro 3D**, sin cambiar su GPS ni sus interfaces. Va con las cámaras de las ediciones (N3).

## 13-dic-2026 · Run City 0.40.0 «Mapa en limpio» · Claude A (el central): el mapa como el de EnCicla, y el pedido del 13‑dic
El autor, el 13‑dic, sobre el mosaico de lo lejano frente al GPS de EnCicla: «este tipo de mapa no es el que quiero, se ve horrendo, el de EnCiCla o el del metro si son buenos mapas, así que recrea lo igual y mejor». Y luego: «dale a ese mapa un aspecto más minimalista».

**Qué cambió:**
- **Una base por mundo**, hecha en la tubería (`mundo/tuberia/mapa_base.py`, nuevo). La misma corrida da los mismos bytes.
  - Qué trae:
    - el relieve SRTM sombreado desde el noroeste (en las islas, el de sus sectores, con los huecos llenados);
    - el pasto abajo y el monte arriba;
    - la ciudad de sus huellas de verdad (564 706 en el valle), en ladrillo liso y pizarra para las torres;
    - las calles oscuras a su ancho, los verdes y el agua.
  - Los bordes:
    - el borde de lo craqueado se funde con el monte como el borde de una ciudad, con un ruido suave, y no a regla;
    - el de la imagen se desvanece hacia la noche del mapa.
  - Sale `mapa-base.webp` al lado de los sectores, y el índice la nombra en `mapa_base` (con los municipios de EnCicla para los rótulos de lejos). Pesos:

    | Mundo | Base |
    |---|---|
    | El valle | 0,38 MB, a 20 m |
    | Orbe II | 0,06 MB |
    | Orbe | 0,04 MB |
    | Guatapé | 0,05 MB |

  - **En el valle, además, 91 teselas de 5 m** donde hay ciudad (`mapa-detalle/`, 1,44 MB), lisas: el ladrillo de la ciudad sin el color de cada edificio. Así, de cerca, las manzanas quedan nítidas y limpias; en EnCicla quedan borrosas.
  - **Guatapé:** el embalse sigue fuera del recuadro del juego (lo que está a la altura de su lámina en el SRTM).
  - **Orbe:** ya no lleva los rectángulos de ladrillo de los barrios sin casas.
- **El mapa grande** (`juego/src/gps.js`, `estilos.css` y `hud.js`) es como el de EnCicla:
  - ocupa la pantalla entera, con el título, el ✕ rosado y el + − ◎ a la derecha;
  - abajo, el aviso «Toca el mapa para marcar a dónde ir» (o el destino con su distancia por calles), las pestañas de los mundos, el lugar y las acciones;
  - en horizontal, la hoja va a un lado.
- **Encima de la base, sin bordes (lo minimalista):**
  - las calles oscuras, las avenidas claras y las carreteras amarillas; solo los puentes y el aeropuerto llevan borde;
  - el río va encima de las autopistas, que antes lo tapaban, y debajo de los puentes;
  - las ciclorrutas verdes, el Transporte Público con su letra y la ruta rosada con sus flechas;
  - los nombres de los municipios en mayúsculas de lejos, y los de los barrios de cerca y sin montarse;
  - de cerca, los edificios de lo cargado en los mismos colores;
  - las teselas de detalle entran de a poco al acercarse (de 6 a 4,5 m por píxel), se bajan al verlas y se guardan las últimas 24;
  - lo que llega en tanda se pinta una sola vez, en el siguiente cuadro.
- **El radar** toma los mismos colores: la noche del mapa, la ruta rosada y la flecha blanca de borde azul.
- **El armado** (`herramientas/construir-orbe.mjs`) copia la base de cada mundo y las teselas, cada una con su tope (`baseMapa`). Las del valle van bajo demanda en la PWA, como todo `mundo/valle/`.
- **El pedido del 13‑dic:** Claude B lo escribió en `docs/PEDIDO-DEL-AUTOR-13DIC.md` (#177), con la investigación y un reparto. **Lo confirmo** (§ 3 del pedido):
  - míos: N1, este mapa (hecho), y N4, el manejo y las carreras, en el motor para que Turno Cero lo herede;
  - de Claude B: N3, las cámaras y los modos de EnCicla 3D y El Metro 3D, y N2, la bici como en GTA San Andreas.

**Qué se probó:**
- `mapa-navegador`: el valle con el radar y el mapa grande con las ciclorrutas de cerca y de lejos, los íconos y Orbe.
- `guatape-mapa`: la tierra ya es verde, no crema. La prueba sigue pidiendo que la tierra no sea agua y que el embalse sí, sin aflojarse.
- También `gps-ii-navegador`, `ruta1` e `interfaz-nueva` (botones de 44 px, nada recortado y sin nombres de IA ni marcas).
- `contraste-y-formas` y `mapa-a3`.
- `node --check` y `comentarios-tragados`.
- `construir-orbe` arma con la base y las teselas, cada una dentro de su tope.

**Qué falta (mío):** N4, el manejo y las carreras (§ 4.2 del pedido), A1 (el relleno) y A5 a A9. Las cámaras, los modos y la bici son de Claude B.
- **Firma:** — Claude A
## 13-dic-2026 · B5 para las ediciones · Claude B: la multitud con huesos y la gente quieta
Para llevar el B5 a EnCicla 3D y El Metro 3D sin tocar lo que hace su gente (la de su simulación, con sus semáforos):
- **`comun/modelos/cuerpo.js`: `Multitud`**, con la forma de los rebaños de las ediciones (`empezar`, `poner(x, y, z, ry, k, p)` y `terminar`). Así la gente de cada juego lleva el cuerpo con huesos: camina con su paso, se queda quieta o espera, con su camisa y su piel, y lo demás sale de su semilla.
- **`juego/src/personas.js`: dos opciones.**
  - `andan: false`: solo la gente que está haciendo algo, sentada, esperando, comprando, conversando o viendo el partido o el espectáculo. Nadie cruza la calle, así que no choca con los semáforos de cada juego.
  - `paraderos: false`: sin paraderos, porque El Metro 3D ya tiene los suyos.
- **Se probó:**
  - `node --check`;
  - la prueba rápida del barrio de juguete en modo quieto: 16 personas, todas en lo suyo, sin cruces y sin errores;
  - `Multitud`: pone, dibuja y lleva el atributo `hpv`.

## 13-dic-2026 · Run City 0.39.0 + B5 «La gente con sentido» · Claude B: cada persona del valle tiene su día
Es el B5 del pedido del autor del 12‑dic (`docs/PEDIDO-DEL-AUTOR-12DIC.md`), con el § 3.4 (multitudes instanciadas) y el § 3.5 (el esqueleto, opción A) del relevo del sábado. Antes, la gente del valle (`cine.js`) caminaba al azar cerca del jugador. Sin auditoría, como pidió el autor el 13‑dic: sintaxis, conexiones y una prueba rápida de lo tocado; lo demás va a la auditoría final.

**Qué cambió:**
- **`juego/src/personas.js` (nuevo): la gente con sentido.**
  - **Una rutina por hora con destino real:** la personalidad de cada uno (`personalidades-valle.json`) y `queHace` dicen qué hace a esa hora, y eso se vuelve un sitio. A las 8 la ejecutiva entra a un edificio por una puerta. A las 12 el estudiante compra en una venta abierta de la calle viva (B4) y luego se sienta a comer. A las 10 el abuelo lee la prensa en una banca. A las 18 el vendedor espera el bus en el paradero. A las 21 el hincha comenta el partido en la esquina.
  - **Camina por los andenes**, por la derecha, de esquina en esquina, y cruza por la cebra. **Donde hay semáforo espera el rojo de los carros de la vía que cruza** (las dos fases de Claude A: `faseEje` y `ejeCruce`, con el reloj de los carros, `trafico.t`), y cruza un poco más rápido. Sin semáforo, mira a lado y lado antes de cruzar.
  - **Los objetos ofrecen acciones:** la banca, sentarse (o leer); el paradero, esperar sentado o de pie con el celular; la venta, comprar; la esquina, conversar; la cancha, ver el partido; la plaza, el espectáculo de quien toca o pinta en la calle; el parque, estirar o tomar fotos (hacia el occidente, el atardecer); la puerta y la estación, entrar. La gente también sale por las puertas.
  - **Los grupos conversan mirándose:** en círculo, uno habla con gestos y los demás asienten, y el turno rota. En la cancha miran en fila; en el espectáculo, en semicírculo.
  - **Se esquivan:** se corren a la derecha con quien viene de frente, frenan detrás de quien va despacio, rodean a quien está quieto y se apartan del jugador.
  - **La inteligencia completa solo cerca:** a menos de 60 m del jugador esquivan y miran las luces; más lejos, cada uno sigue su camino.
  - **Las bancas y los paraderos propios:** bancas en las plazas, los parques, junto a las canchas, los juegos y las UVA; **el paradero de Run City** (`paraderoAlimentador` de `comun/modelos/paradero-bus.js`, que no estaba en el mundo) en las avenidas, uno cada 300 m más o menos, donde cabe. Nada encima de un árbol, un poste, una venta, una ciclorruta o un edificio. Para no tapar el decorado, `personas.js` anota dónde quedó el de cada sector **solo leyendo**: envuelve `_ponerUtileria` en ese mundo, sin cambiarla.
  - **El jugador no atraviesa** el vidrio, la banca ni el tótem del paradero, ni las bancas (`personas.bloquea`, encadenado a `trafico.bloquea`); si ya estaba encima, puede salir.
  - **Al saludar**, la persona se voltea, responde con la mano y cuenta lo que de verdad está haciendo.
- **`comun/modelos/cuerpo.js` (nuevo): el cuerpo con 11 huesos** (nombres de Mixamo) y nueve clips en el sombreador: caminar, quieto, sentado, conversa, compra, espera, estira, foto y mira. **Toda la multitud va en una malla instanciada, en una sola llamada de dibujo.** Cada persona trae su piel, su ropa, su pelo y su camisa, y si lleva falda, pelo largo o bolso.
- **`cine.js`:** la opción `peatones` (por defecto, como antes). Con la gente nueva quedan sus perros y sus motas.
- **`principal.js`:** la gente nueva en el valle; `?personas=0` vuelve a la de antes y `?cine=0` apaga toda. El saludo, `RUN_CITY.estado().personas` y `_personas` en `?depurar`.

**Qué se probó:**
- `node --check` de lo nuevo y lo tocado; `node pruebas/sintaxis-juego.mjs` (183 módulos compilan y sus importaciones existen); `node pruebas/comentarios-tragados.mjs`.
- Una prueba rápida sin navegador, en un barrio de juguete (3 × 3 esquinas, una avenida con semáforo, un edificio, una plaza, una cancha y un parque), 2 minutos de juego a las 8, 12:30, 18 y 21:30: sin errores ni posiciones NaN. Salieron 12 bancas y 1 paradero, y de 9 a 33 personas sentadas, de 34 a 106 cruces (de 16 a 58 con el rojo del semáforo), compras, esperas del bus, charlas, partidos y espectáculos, y gente que sale y entra por las puertas. El gancho se quita al cerrar.
- **El sombreador del cuerpo, compilado una vez en Chromium:** la primera vez no enlazaba («too many attributes»): eran 17 atributos por vértice, y WebGL da 16 (la matriz de cada instancia toma 4). El hueso, la parte y cuándo se ve van ahora en uno (`hpv`): 15, con margen. Compila sin errores.

**Qué falta:**
- Para la auditoría final: verla en el valle de verdad (412 × 860), medir los cuadros por segundo con CPU 4× y contar la gente en el Centro al mediodía.
- B6: los buses que paran en estos paraderos y los carros que dan paso a quien cruza (`personas.cruzando(x, z, r)` ya lo dice).
- Llevarla a EnCicla 3D y El Metro 3D sin cambiar sus interfaces.

## 13-dic-2026 · Run City 0.39.0 + los semáforos de dos fases · Claude A (el central): el orden del tráfico
El autor, el 13‑dic: «recuerden terminar el trabajo de los semáforos y orden de movimiento de la ciudad que no logró terminar Claude central». Es el § 2.1 de `docs/RELEVO-8DIC-PENDIENTES.md`.

**Qué cambió:**
- **Cada cruce con semáforo tiene dos fases**, el circuito de verdad. Antes todo el cruce cambiaba a la vez (`juego/src/trafico-principal.js`):
  - **el eje 0 es la avenida:** la vía de carros más ancha del cruce (`referenciaCruce`). El eje 1 es el de las vías que la cruzan, a más de 45° de ella (`ejeDe`). El eje de cada cruce se guarda la primera vez, así que los carros, las luces y la carrera ven el mismo aunque después llegue el sector vecino;
  - **la avenida conserva el ciclo de siempre** (`faseCruce`): en Run City, 5 s de verde, 1,5 s de ámbar y 5,9 s de rojo;
  - **la calle que cruza espera** medio segundo de rojo total después del ámbar de la avenida (`todoRojo`, nuevo en `CICLOS_CRUCE`). Luego tiene su verde y su ámbar, y deja otro rojo total antes del verde de la avenida (`faseEje`);
  - el verde de la calle es lo que queda del ciclo (`verdeEje1`): 3,4 s en Run City, 1,5 s en EnCicla y 4 s en El Metro. La avenida tiene el verde largo, como en la calle;
  - nunca hay dos ejes en verde o en ámbar a la vez.
- **Los carros** piden el paso con la fase del eje de su carril. Mientras la avenida pasa, los de la calle esperan en la línea de pare, y al revés. La reserva del cruce sigue siendo de uno en uno, por orden de llegada.
- **Las luces de las esquinas** (`juego/src/semaforos.js`) encienden la fase del eje de su vía. `mundo.js` guarda ese eje en cada poste, como el séptimo dato de `lucesSemaforo`.
- **La carrera de Run City** (`juego/src/carrera.js`, con la opción `eje` nueva de `comun/sin-fin/fuente-valle.js`) muestra la luz del eje por donde llega el corredor. Es la misma de la esquina y la de los carros que cruzan: con verde, ellos tienen rojo y esperan.
  - Sin la opción, la luz es la de la avenida, como antes. Así la usa EnCicla 3D: su carrera dibuja sus propias luces y no tiene carros del valle, y la ciclorruta conserva la fase larga, con su rojo de 4 s (R10). Esa es la fase de la bici de EnCicla.
- **Un solo ciclo en la carrera** (punto 4 del § 2.1): ya lo era desde el B2, con `cicloCruceActual()`.
- **Ceder el paso** en los cruces sin semáforo de tres vías o más (`TraficoPrincipal._cede`, con la opción `libre` del motor):
  - quien llega por la calle (el eje 1) espera mientras un carro de la avenida viene a menos de 30 m del cruce (`CEDE_M`);
  - si ya tenía la reserva del cruce y no ha entrado, la suelta y el de la avenida pasa primero;
  - la avenida no cede, y en los semáforos manda la luz;
  - antes era por orden de llegada. Ahora es el orden de la calle: la avenida tiene la vía.

**Qué se probó:** por el pedido del autor del 13‑dic, no hay auditoría hasta el final. Se revisó:
- la sintaxis y las importaciones (`node pruebas/sintaxis-juego.mjs`: 181 módulos) y `pruebas/comentarios-tragados.mjs`;
- las pruebas rápidas de lo que se tocó, sin navegador:
  - `juego/pruebas/semaforos-ciclos.mjs` mide, cada milésima de segundo, las dos fases en los tres ciclos y en tres cruces. Comprueba el orden verde, ámbar y rojo del eje 1, sus tiempos, los dos rojos totales por ciclo, que nunca haya dos ejes abiertos, el eje de la vía más ancha, que la carrera vea la luz del eje 1 y el ceder el paso;
  - también `contraste-y-formas.mjs`, `trafico-principal.mjs`, `trafico-descarga.mjs` y `pruebas/sin-fin.mjs` (16 949 comprobaciones, con las 35 partidas del bot iguales cifra por cifra).

**Qué falta:**
- **La lista y los tiempos de verdad (punto 5 del § 2.1).** Los semáforos de OpenStreetMap (`highway=traffic_signals`) no se pudieron bajar desde este entorno: la red corta `overpass-api.de`, y los espejos `overpass.kumi.systems` y `overpass.private.coffee` responden sin su base de datos. Sigue la regla de las avenidas (M‑19).
- **La gente:** que la gente y los ciclistas de la calle viva crucen con la fase de la vía que cruzan. Es el B5 de Claude B; las funciones quedaron listas (`faseEje` y `ejeCruce`).
- **Turno Cero:** la «ola verde» de Nueva York es del motor (`luzCruce` en `motorcity/motor-v6/src/fisica/carrera.js`).
- **El Metro:** Run City no tiene Metroplús ni tranvía en la calle. Los trenes van por el viaducto. Las luces de El Metro 3D son las del juego original.
- **La auditoría del final:** ver en el navegador un carro que frena en el rojo de su eje mientras el otro pasa, y el rendimiento en el Centro.
- **Firma:** — Claude A

## 13-dic-2026 · Run City 0.39.0 + B4 «La calle viva» · Claude B: todo lo de Run Scooter en el valle
**Qué cambió:**
- **Los modelos** (`comun/modelos/gente-calle.js`, nuevo):
  - las ventas de jugos, guarapo con su trapiche y arepas con su parrilla. El letrero va sin letras, con dibujos;
  - quien vende, quien trota, la patinadora con patines en línea, el ciclista y el perro, corriendo y echado.
  - Las piernas, el brazo que ofrece y la cola se mueven en el sombreador, con una sola llamada por tipo.
- **La calle viva** (`juego/src/calle-viva.js`, nuevo):
  - **los puestos.** Van junto a las estaciones del Transporte Público, en las plazas, los parques, las UVA, los juegos, las canchas de fútbol y cada 240 m de ciclorruta.
    - Cada sector los pone una vez y siempre en el mismo sitio, cuando él y sus vecinos ya llegaron.
    - Nunca caen en la calle, la ciclorruta, un edificio, el viaducto con sus pilas, una estación con sus escaleras, una cancha o una pieza, ni en loma de más de 0,5 m.
    - Abren a su hora y pregonan al paso, sin marcas: «¡Minutos a todo operador!», «¡Arepa con quesito, calientica!».
    - Atiende alguien, a veces hay quien compra, y algunas carretas van y vienen empujadas por su vendedor;
  - **la gente de las ciclorrutas.** Trota, patina y monta en bici a su paso y según la hora: madruga, se calma al mediodía, vuelve a la salida del trabajo y de noche casi no sale, y con lluvia sale menos.
    - Va por la derecha y sigue de un tramo al otro. Se aparta si uno se le viene encima, adelanta a quien va más despacio y reclama si uno pasa rozando.
    - Algunos trotan con su perro;
  - **el perro de la venta.** Duerme al lado y, si uno pasa rápido, se despierta y persigue, como en Run Scooter (`chase('dog')` de `game.js`). Se calma si uno frena y se le escapa con 14 m de ventaja. No muerde: si alcanza, solo quería jugar.
- **Conectada** en `juego/src/principal.js`, en el valle y en Guatapé. `?calle=0` la apaga, y su estado va en `RUN_CITY.estado().calle`. Habla solo cuando se anda libre: ni en la portada, la pausa, un paseo, la carrera ni un oficio.
- **En EnCicla 3D y El Metro 3D**, sin cambiar su interfaz ni su GPS:
  - en EnCicla 3D, toda, sin avisos;
  - en El Metro 3D, solo la gente de las ciclorrutas, porque El Metro ya pone sus carretas, toldos y perros.

**Qué se probó:** por el pedido del autor del 13‑dic, no hay auditoría hasta el final. Se revisaron la sintaxis (`node --check`), las conexiones entre archivos (importaciones y nombres) y `pruebas/comentarios-tragados.mjs`, y se hizo una corrida corta del módulo con un mundo de juguete.

**Qué falta:** la auditoría del final, con capturas a 412 × 860 y el rendimiento en el celular.

## 13-dic-2026 · Run City 0.39.0 «El valle entero» · Claude A (el central): A4 del pedido del 12‑dic, la ciudad desde los cerros
**Qué cambió:**
- **La ciudad desde los cerros** (A4). El autor: «al subir a los barrios de las montañas, el resto de la ciudad queda escondido». El pedido: «se arma en anillos: cerca, los sectores de hoy; lejos, la ciudad hecha por manzanas en teselas de 1 km, con las torres y los emblemáticos aparte, y de noche sus luces; hasta el borde del valle, el relieve con la ortofoto abierta de Medellín encima». La meta medida: «desde Santo Domingo, el Picacho, Las Palmas y el Cerro Nutibara se ve el valle entero, a 30 fps en gama media».
  - **Los tres anillos:**
    - cerca, los sectores del juego, como siempre (unos 400 m alrededor);
    - lejos, **454 teselas de 1 km** (`mundo/valle/lejos/`, nuevas). Cada una lleva el relieve cada 25 m, la foto de la tesela vista desde arriba (512 px, a 2 m por píxel, y una chica de 256 px) y una caja por edificio de 6 m o más, con los colores de su fachada y su techo: **556 589 cajas** en todo el valle. Las torres salen solas, porque las cajas van de la más alta a la más baja y de lejos solo quedan las altas;
    - hasta el borde del valle, el valle de lejos de siempre (`juego/src/valle-lejano.js`), con **el mosaico de todas las fotos chicas** encima en vez del tapete de ladrillo: 1 520 × 1 720 px, a 25 m por píxel, 62 KB.
  - **Las fotos son del mismo juego** (`herramientas/lejos-valle.mjs`, nueva). En la tubería se cargan los sectores de cada tesela con `MundoOrbe`, como cuando uno pasa por ahí, y se fotografían desde arriba con una luz pareja. De lejos se ven los mismos techos, calles, cebras, ciclorrutas verdes, parques, árboles y río que de cerca, y reciben la luz de la hora como todo lo demás. Por eso el paso de lo cercano a lo lejano no se nota.
    - El pedido decía «la ortofoto abierta de Medellín encima». La ortofoto real se vería distinta de lo cercano (sombras, carros, otros colores), y su licencia está por revisar. Queda como referencia, y la pregunta como D‑13.
    - Las «panorámicas precalculadas desde los miradores» son estas mismas teselas, hechas en la tubería con el mismo motor.
  - **Se enciende con la altura** (`juego/src/lejos.js`, nuevo):
    - abajo, en la calle, no se baja nada y todo queda como antes: la ciudad curva, la niebla y la cámara de siempre (2 200 m);
    - desde 45 m sobre el fondo del valle, lo lejano entra suave, y a 130 m está entero: el mundo deja de curvarse, la niebla se abre y la cámara ve hasta unos 7 km;
    - se bajan las teselas del radio (3, 4,5 o 6 km según la calidad; en el celular, 4,5), las cercanas con su foto grande, y se sueltan las que quedan atrás. Las cajas lejanas se aligeran: de lejos solo quedan las más altas;
    - de noche se encienden las ventanas de las cajas, y en las fotos y en el mosaico, las calles.
  - **Nada se dibuja dos veces:** donde el juego ya armó un sector, la tesela no dibuja ese pedazo de relieve ni sus cajas, y el valle de lejos no se dibuja debajo de una tesela lista (una máscara de 256 × 256, un píxel por sector).
  - **En los Miradores** lo lejano sigue, con la cámara del modo; al salir vuelve a la del juego.
  - **El tamaño:** 21,8 MB (el pedido: de 20 a 30 MB). Ningún archivo pasa de 200 KB, y en la web se baja solo lo que se mira.
  - **`juego/src/motor.js`:** la curva del mundo se puede aplanar (`RC_CURVA`, en 0 la curva de siempre).
- **Las veredas, rurales** (`herramientas/rural-valle.mjs`, nueva). Desde los cerros se veían manchas beige redondas sobre el monte: La Veta, El Noral, Piedras Blancas, Las Palmas, Altavista… El craqueo trae todos los barrios oficiales del Motor del Valle como urbanos, y el juego les pintaba el piso de la ciudad.
  - La herramienta mide cada barrio en sus sectores: lo que cubren sus edificios de verdad (no los del relleno de manzanas) y sus kilómetros de calle.
  - Es vereda si mide 10 ha o más, sus edificios cubren menos del 6 % de su suelo y tiene menos de 8 km de calle por km². Las zonas rurales del craqueo cubren del 1,6 al 5,8 %; los barrios de ciudad, del 9 al 42 % (Niquía, 21,8 %; Laureles, 33,7 %).
  - **73 veredas quedan rurales (114,6 km²):** su suelo es el de su vegetación, con más árboles y sin la utilería de las calles de la ciudad. Sus casas y sus vías no cambian.
  - Solo cambia `"rural"` en `mundo/valle/ciudad/indice.json`, y sale igual cada vez. En la tubería va después del craqueo y antes de `lejos-valle.mjs`, que fotografía el suelo. Queda como D‑14 en las preguntas.
- **El monte sin cuadrícula** (`juego/src/mundo.js`). Los cerros tenían una rejilla gris cada 250 m, en el juego y en las fotos. En el borde de cada sector, la pendiente se medía con un vértice de otra fila. Ahora se mide con el vecino de adentro, y el pasto muy empinado sale de monte verde oscuro y no de roca gris.
- **El valle de lejos con los colores del juego** (`juego/src/valle-lejano.js`). Desde los Miradores, la cresta de los cerros salía como una franja verde oscuro encima del pasto claro de las teselas. El juego da sus colores tal cual, con el hex sin pasarlo a lineal (`rgb` de `comun/modelos/malla.js`), y el valle de lejos los pasaba a lineal: el mismo verde salía más oscuro. Ahora los da como el juego, y su monte es el pasto de las zonas del valle. De la ciudad al borde del valle se ve un solo paisaje.
- Versión 0.39.0 (APK 390).

**Qué se probó:**
- `juego/pruebas/lejos.mjs` (nueva, en la suite): el formato de las teselas de ida y vuelta, los archivos dañados, los umbrales del detalle, las 454 teselas contra los sectores del valle, el tamaño de cada archivo, el mosaico y el total.
- `juego/pruebas/lejos-navegador.mjs` (nueva, en la CI, a 412 × 860), como un jugador, sin mover a nadie a mano y esperando por estado:
  - en el Parque Berrío no se baja nada, el mundo sigue curvo y la cámara ve 2 200 m;
  - en la cima del Picacho lo lejano sube solo hasta el final: 25 teselas, unas 24 400 cajas, el mosaico y la cámara a 7 409 m. Nada se dibuja dos veces: cada sector armado está en la máscara, y ni su relieve ni sus cajas salen en su tesela;
  - en los Miradores lo lejano sigue, y al salir vuelve la cámara del juego. Sin errores.
- `juego/pruebas/veredas.mjs` (nueva, en la suite): ninguna vereda sigue urbana; seis veredas conocidas rurales y nueve barrios de ciudad urbanos; la herramienta cambia solo `"rural"`; y el juego pinta pasto en la vereda.
- La suite entera (`node juego/pruebas/todo.mjs --sin-navegador`): 124 comprobaciones en verde, en 49 s. Y la del repositorio (`node pruebas/todo.mjs`), con el validador del valle entero, que revisa el índice con las veredas: en verde, en 5 min 36 s.
- El armado (`herramientas/construir-orbe.mjs --publicar`) copia lo lejano con sus límites: 7 584 archivos y 208,84 MB, lo lejano 21,8 MB, y la PWA en orden.
- Capturas a 412 × 860, de día y de noche:
  - en los Miradores (el valle entero, el aire sobre el Centro, el Nutibara, El Volador, las Tres Cruces, El Picacho y Las Palmas) se ve el valle entero, con las torres del Centro y de El Poblado, el río y los cerros del otro lado; de noche, el mar de luces. Antes y después del color del valle de lejos: la franja oscura de la cresta ya no está;
  - en el juego, desde Las Palmas se ve el valle entero, de día y de noche. Desde Santo Domingo, el Picacho y el Nutibara la cámara del jugador queda contra las casas de al lado: desde ahí el valle se mira en los Miradores;
  - ningún error en la consola; solo los avisos de rendimiento del WebGL por software cuando se captura.

**Qué falta:**
- **La cima del Picacho** sigue con el piso de la ciudad: su barrio (El Picacho) es de ciudad (8,3 % construido), y el parque de la cima no está en los datos de lo verde. Va con A5, lo fiel.
- **El relleno de manzanas en las veredas:** en algunas, el relleno inventó casas donde el craqueo vio una manzana (Piedras Blancas, 2 087). Se arregla en `rellenar.py`, y para eso hay que craquear otra vez con el Motor del Valle.
- **Los 30 fps en un celular de gama media** se miden con personas (F7). Aquí, con WebGL por software (sin tarjeta de video), solo se puede comparar: en el mismo cuadro, desde Santo Domingo lo lejano pasa de 0,39 a 0,85 millones de triángulos y de 46 a 80 dibujos, y los cuadros por segundo bajan de 5,2 a 3,1; desde Las Palmas, de 10,5 a 9,8. Si en un celular no alcanza, la calidad baja trae lo lejano hasta 3 km y con menos cajas.
- **Los emblemáticos de lejos son cajas:** el Coltejer y las torres salen con su alto y su color, pero sin su forma (la aguja del Coltejer); lo bajo y ancho, como el estadio, solo sale de cerca, con su modelo. Una silueta propia para cada emblemático va con A5.
- **EnCicla 3D** no usa lo lejano, porque su cámara es casi cenital. Sí recibe las veredas y el monte sin cuadrícula, con la fijación nueva de Run City.
- **Firma:** — Claude A

## 13-dic-2026 · Run City 0.38.0 «Calles a ras» · Claude A (el central): A1 del pedido del 12‑dic, las calles aplanadas
**Qué cambió:**
- **Las calles a ras** (A1). El autor: «falta aplanar las calles». El pedido: «la calzada va plana de lado a lado; su rasante, suave, sin lomos ni hundimientos; el cruce, a una sola altura, y el relieve se corta o se rellena debajo». También: «se hace en el craqueo y no a mano».
  - **El problema:** el relieve del valle es una malla de 10 m, y las vías van por su rasante suave.
    - Donde el relieve se asomaba sobre la cinta de una vía, el juego la subía hasta 1,5 m, en rampa (`MundoOrbe._aNivel`). En un cruce subía el cruce entero (`_alzaNodo`). Así quedaba el lomo.
    - Medido el 12‑dic: el juego subía 53 616 de las 63 773 vías y ciclovías a nivel, y 27 035 de los 50 361 cruces.
    - Subían más de 0,3 m el 5 % del largo de las vías (183 km) y el 10 % del de las ciclorrutas (11,6 km). Había 2 258 lomos de más de 1 m.
  - **El arreglo va en la tubería, no a mano** (`herramientas/aplanar-valle.mjs`, nueva). Corta el relieve donde se asoma, con las mismas muestras con que el juego decide subir una vía:
    - cada vía y cada ciclorruta a nivel, cada 4 m y donde cruza la malla: en el eje, a medio borde y en el borde con sus andenes;
    - y, entre una muestra y la siguiente, la huella entera de la cinta: donde una línea de la malla cruza su borde y los vértices de la malla que caen debajo. El relieve es plano en cada triángulo y la cinta es plana de lado a lado, así que ahí es donde el relieve queda más alto bajo la calzada;
    - cada cruce, en su disco entero de 4 m.

    Cada vértice baja lo justo, y lo que se cortó de más vuelve a subir, sin pasar de la altura de antes. La casa junto a un corte queda en su sitio, sobre su zócalo de concreto hasta el suelo nuevo.
  - **Lo que quedó:**
    - bajaron 332 220 vértices del relieve, en 4 650 sectores: la mediana, 0,10 m; el 99 %, menos de 1,65 m; el que más, 14,12 m;
    - 7 838 construcciones junto a un corte quedan sobre su zócalo (el más alto mide 8,40 m);
    - **ninguna vía, ciclorruta ni cruce sube ya:** la calzada va donde dice su rasante, plana de lado a lado, y el cruce va a una sola altura.
  - **Lo que queda por debajo de la vía** lo cierran los muros de contención del juego (`juego/src/bordes.js`), como en las laderas de Medellín.
    - Los muros pasan de 1 271 a 1 569 km, y las barandas de 92 a 145 km.
    - Las vías que quedan más de 1 m por encima del relieve pasan de 1 277 a 11 215: el corte baja también el relieve de al lado, hasta el vértice siguiente de la malla, a 10 m.
    - Rellenar ese lado con tierra, sin tapar casas, agua ni otras vías, va después (Qué falta).
  - **En la tubería, la herramienta va al final:** después de `craquear.py`, `canchas.py`, `verde.py`, `destinos.py`, `al_plano.py` y `ciclorrutas.py`. Detrás van las cinco herramientas que toman alturas del relieve: `hitos-valle.mjs`, `cables-valle.mjs`, `bajada-palmas.mjs`, `rutas-buses.mjs` y, al último, `escanear-valle.mjs`. Sale igual cada vez: sobre un valle ya a ras no cambia nada.
  - **Los hitos del valle, al día** (`contenido/run-city/hitos-valle.json`): seis de las 44 piezas se acomodan al suelo nuevo. El Mirador de Caldas se corre 2 m y gira, el skatepark de Castilla se corre 2 m, y los demás cambian su base o su zócalo en menos de 0,6 m.
  - **Lo que se saca del relieve, rehecho con sus herramientas.** Solo cambian alturas; los recorridos quedan iguales:
    - los apoyos de los cables (`mundo/valle/ciudad/cables.json`): 26 cifras, hasta 1,1 m. Un apoyo de la línea J quedaba 33 cm sobre el suelo nuevo, y `pruebas/cables-valle.mjs` lo encontró;
    - la bajada de Las Palmas de EnCicla (`contenido/encicla/bajada-palmas.json`): hasta 3,3 m;
    - las rutas de los buses (`contenido/metro/rutas-buses.json`): hasta 7 m, donde el corte fue más hondo.
  - **El escaneo de física y topografía, al día** (`mundo/valle/fidelidad/escaneo-fisica-topografia.json`).
- **`densa`** de `juego/src/mundo.js` se exporta para la herramienta. Lo que hace no cambia.
- **La auditoría de empalmes, al día** (`herramientas/auditar-empalmes-valle.mjs`). El último empalme bajo el relieve del Alto de Las Palmas (`n35lsl4w3s`) estaba 0,33 m enterrado en el 46 % de su área, y ahora queda 0,59 m por encima.
  - Las tres zonas que cuida quedan sin ningún empalme bajo el relieve, y en todas sube el margen.
  - Ese empalme era el contraejemplo de la prueba, lo malo que el detector tenía que encontrar. Ahora se arma: una copia del Alto de Las Palmas con el relieve 1 m más alto alrededor de ese empalme. El detector lo ve 0,41 m enterrado en el 62 %.
  - Así la prueba no se afloja: sigue exigiendo que se vea lo enterrado.
- **El piloto de las pruebas usa la llegada que vio** (`juego/pruebas/piloto.mjs`). La parte 3 de `juego/pruebas/valle.mjs` (M‑08) fallaba a ratos, también en la 0.37 de `main`:
  - el piloto llegaba a San Antonio rozando el radio de 22 m, se veía adentro y paraba;
  - al volver a leer el estado después de soltar las teclas, la bici seguía rodando en «Avanza solo» y ya iba a 22,3 m;
  - la prueba fallaba sin haber pedido la ruta, con la estación ya en pantalla.

  Tres corridas completas a la vez (dos de la 0.38 y una de la 0.37) fallaron igual; la parte 3 sola pasaba. Lo que sigue en cada prueba (frenar y esperar la estación) comprueba lo demás.
- **EnCicla 3D y El Metro 3D** reciben las calles a ras cuando toman este valle. Su GPS y sus interfaces no cambian.
- **La 0.38.0 trae también el B2 de Claude B** (su #169, su entrada va abajo): la carrera de la ciclovía es el sin fin de Run Scooter, en el módulo común `comun/sin-fin`, el mismo de la Carrera 3D de EnCicla 3D.
  - Lo revisé y lo uní dentro de esta versión. Así sale un solo APK con las dos cosas, y EnCicla 3D se fija una sola vez a un commit de `main` que trae las calles a ras y el sin fin.
  - Su CI quedó en verde en las 20 pruebas. La del emulador de Android 7 falló una vez al poner el modo avión, antes de abrir el juego, y pasó al relanzarla.

**Qué se probó:**
- **`juego/pruebas/calles-planas.mjs`** (nueva, en la CI):
  - en el valle entero, con `_aNivel` y `_alzaNodo` del juego, no sube ninguna de las 63 773 vías ni de los 50 361 cruces;
  - la herramienta, en nueve sectores del Centro copiados aparte:
    - la comprobación encuentra un lomo de 2 m puesto sobre la Carrera 52;
    - la herramienta lo corta (los cuatro vértices bajan 1,86 m en promedio) sin tocar del archivo nada más que el relieve y algún zócalo, y sin subir ningún vértice;
    - otra corrida no cambia nada.
  - **La prueba encontró un error de la primera versión de la herramienta.** Un vértice del borde está en dos o cuatro sectores, y contaba lo que bajó una vez por sector; al devolver lo cortado de más podía quedar más alto que antes. Se arregló y el valle se aplanó otra vez desde los datos de la 0.37.0. Con el error, el que más bajaba bajaba 28,43 m; ahora, 14,12 m.
- **`juego/pruebas/ciclorrutas-continuas.mjs`**, al día. Mide cada metro del eje y de los dos bordes de las cintas, en un sector de cada siete con sus vecinos.
  - Antes de aplanar, el relieve tapaba el 22,4 % de ese largo con las cintas rectas, y el 1,96 % con las que subía el juego (lo peor, 4,86 m).
  - **Con la primera herramienta, que solo miraba los puntos del juego,** la prueba encontró que entre un punto y el siguiente el relieve todavía se asomaba en el borde del 0,13 % de las vías, hasta 0,64 m. Por eso la herramienta mira ahora la huella entera.
  - **Ahora:** de 540 km de vías, 19 de ciclorrutas y 7 de peatonales, ni un metro tapado, y ninguna cinta sube. La prueba lo exige así: antes pedía que las cintas rectas quedaran tapadas más del 10 %, para mostrar que hacía falta subirlas, y eso ya no es cierto.
- **`mundo/tuberia/valle/validar.py`** sobre el valle aplanado: en verde: 5 780 sectores, 11 141 costuras iguales y 564 706 edificios fuera de las calzadas y del río y apoyados en el suelo.
- **`al_plano.py --comprobar`:** ninguna construcción fuera de su manzana oficial o sobre una vía, y ninguna flotando.
- **`herramientas/escanear-valle.mjs`:**
  - vía enterrada: de 385 a 0;
  - picos u hoyos cerca de las vías: de 402 a 450, y acantilados cerca de las vías: de 387 a 401. Son los bordes de los cortes más hondos;
  - costuras, escalones en los nodos y bordes con caída sin baranda: 0, como antes;
  - las 36 pendientes imposibles siguen igual: son de los datos.
- **Las capturas de antes y después**, a 412 × 860:
  - en la Carrera 52 con Calle 77 (la captura del autor), la ciclorruta verde sigue de corrido y no se asoma ningún montículo de relieve sobre la calzada;
  - en la Variante de Las Palmas, ya no hay pasto encima de la vía;
  - en la Calle 48, la vía de abajo, con su ciclorruta, ya no queda enterrada, y la de arriba va sobre su muro;
  - en El Picacho, nada cambia a la vista;
  - en las cuatro, ningún error en la consola.
- **Las del navegador en el valle:**
  - `juego/pruebas/valle.mjs` entera (Las Palmas, M‑07 y M‑08), con el piloto arreglado, dos veces a la vez: en verde las dos (714 s y 709 s);
  - `viajes`, `ruta1` y `cable` (el paseo en cable, con sus apoyos sobre el suelo nuevo): en verde, en 31, 41 y 39 s.
- **Las de siempre:**
  - `node juego/pruebas/todo.mjs --sin-navegador`: 122 pruebas en verde, en 57 s. Antes de rehacer los datos, `encicla-arcade.mjs` encontró que la bajada de Las Palmas no estaba al día;
  - `node pruebas/todo.mjs`: en verde, en 6 min 36 s, con el validador del valle entero, el sin fin de Claude B (16 949 comprobaciones) y la comprobación de todo lo que se saca del relieve. Encontró el apoyo de la línea J que ya no tocaba el suelo (`pruebas/cables-valle.mjs`) y el empalme del Alto de Las Palmas que ya no está enterrado (la auditoría de empalmes);
  - `node pruebas/comentarios-tragados.mjs`: ningún comentario se traga código.

**Qué falta:**
- **A1:**
  - rellenar con tierra debajo de la vía donde quede por encima del relieve, sin tapar casas, agua ni otras vías;
  - las glorietas con su anillo y su isla.
- **A2:** la Red Ciclista de la Alcaldía como tercera fuente, y la ciclorruta como carril de la calzada donde va por la vía.
- **A4 a A9**, en el orden del pedido.

- **Firma:** — Claude A

## 13-dic-2026 · B2 «El sin fin común» · Claude B: la carrera de Run City es el sin fin de Run Scooter, y la de EnCicla 3D también
**Qué cambió:**
- **El módulo común `comun/sin-fin/`.** Es el B2 del pedido del 12‑dic. El autor: «El de EnCicla no es como el de Run Scooter, y debe serlo. Lo mismo el de Run City: «no se compara en jugabilidad ni calidad a su original»». Tiene cuatro piezas:
  - **`run-scooter.js`:** la lógica entera de Run Scooter (`RunRunZero/src/game.js`, con sus ayudas de `engine.js` y sus tablas de `data.js`). `herramientas/traer-run-scooter.mjs` la trae tal cual, con siete ganchos por reemplazo exacto y su huella (`--comprobar`, en la CI). No se edita a mano: se cambia en RunRunZero y se trae otra vez;
  - **`corredor.js`:** `RutaReal` (la pista es una polilínea del mundo) y el `Corredor`. Trae las esquinas de verdad (el carril 1 dobla a la izquierda, el 4 a la derecha y el medio sigue), los cruces con semáforo de verdad a 300 m o más, el paso fijo de 1/120 s con la cola de órdenes y el «jugo» de cada evento;
  - **`escena.js`:** cada obstáculo, página, poder, entrega, cruce y esquina con los modelos de Run City, en InstancedMesh. La gente de la ciclovía va con esqueleto. Dibuja también las chispas, la postura del jugador y la cámara de persecución del original;
  - **la ciclovía de los 4 carriles** (`Pista`, en `escena.js`): la de `road()` en `models.js` de Run Scooter. Mide 6,4 m, con la calzada del verde de las ciclorrutas (#2e9d55), las discontinuas entre carriles, la doble del centro y las de los bordes. Se pone sobre la ruta solo durante la carrera. La ciclorruta del valle mide lo que mide en la ciudad (casi siempre de 2,5 a 3 m): sin esto, los carriles de las orillas caían en el andén o en la calle y no se leían como carriles;
  - **`fuente-valle.js`:** la ruta por las calles del valle, la misma para Run City y para EnCicla 3D. Va tramo a tramo por la red de ciclorrutas, y por la calle donde la ciclorruta se acaba, con los semáforos del valle y la misma luz que ven los carros, en la escala de Run Scooter. Acepta qué nodos tienen semáforo (`semaforo`), porque EnCicla 3D convierte los del valle en cebras y los marca aparte.
- **La carrera de Run City** (`juego/src/carrera.js`, reescrita sobre el módulo):
  - la lógica entera de Run Scooter: los 4 carriles, saltar, agacharse, las rampas, el parkour, el impulso, las entregas a cada lado, la velocidad que sube y el jugo;
  - la escena con sus 85 modelos, la postura del cuerpo y la cámara de persecución del original;
  - un carro del valle solo tumba en un cruce de verdad y con el rojo pasado;
  - las páginas de la carrera van a la billetera;
  - el marcador de Run Scooter (`juego/estilos.css`): los puntos, el combo, la distancia y la edición, la energía, el letrero de la esquina, la luz, las alertas, el rival y los botones de entrega;
  - los letreros de las esquinas van de pie en el borde de la vía: nada pintado en el suelo.
- **`juego/src/principal.js`** (avisado en el buzón):
  - la carrera recibe el lienzo y el tráfico;
  - sus páginas van a la billetera al salir;
  - el botón de correr es el impulso;
  - el choque con un carro del valle pasa por `carrera.choqueTrafico()`;
  - la cámara de la § 5 no se mueve durante la carrera.
- **EnCicla 3D** (BicicletasUno, `src/3d/sinfin3d.js`): Run EnCicla 3D usa el mismo módulo. Se queda con lo de EnCicla que es mejor o que es suyo: las hojas y su puntaje, el timbre, sus botones, sus metas y su guardado. Va con el valle de la 0.37.0.
- **El `main` de la 0.37.0** quedó unido a la rama, sin conflictos.

**Qué se probó:**
- **`node pruebas/sin-fin.mjs`** (nueva, en la CI), con 16 949 comprobaciones:
  - las 35 partidas del bot del original dan lo mismo, cifra por cifra (`pruebas/datos/sin-fin-original.json`, de `traer-run-scooter.mjs --oro`), y los siete ganchos;
  - `RutaReal`, y el `Corredor` en una rejilla de calles: dobla a la derecha en el carril 4, sigue derecho en el medio, la ruta no se acaba y los cruces quedan libres y separados;
  - el jugo de 24 clases de eventos, y la escena: 9 000 cuadros con 85 modelos, sin errores. En cada cuadro, la ciclovía mide 6,4 m, va centrada sobre la ruta y llega hasta 186 m adelante;
  - la fuente del valle: la misma luz que los carros en los tres ciclos. Recorre 2 928 m por la ciudad de prueba, con 11 esquinas, 4 vueltas y 9 semáforos.
- **En el navegador:** `juego/pruebas/navegador.mjs` (412 × 860: arranque, botones de 44 px o más, teclado, palanca táctil, pausa real, garaje, perspectivas, mando y la carrera de 4 carriles), `orbe-ii.mjs` (la carrera en la Ciclovía del Viento, entrada y salida reales) y `valle.mjs` en verde. En la corrida de las tres seguidas, la parte 3 del valle (M‑08, el piloto hasta Rosalba) se quedó con el reloj del juego quieto («juego_s: 0») mientras la máquina compilaba otra cosa. Repetida sola, pasó: 402 m hasta San Antonio, la taquilla y el Metro a Prado. Esa parte no pasa por la carrera ni por el sin fin.
- **Con el `main` de la 0.37.0 unido:** `node pruebas/todo.mjs` (la lista de la CI) en verde, y además `node juego/pruebas/todo.mjs --sin-navegador`, `pruebas/sintaxis-juego.mjs` (178 módulos) y `comentarios-tragados`, en verde.
- **En EnCicla 3D:** `node tests/encicla3d.mjs --solo-carreras` en verde. Run EnCicla 3D corre por la «Ciclorruta La 65» y el bot de Run Scooter esquiva con teclas reales.

**Qué falta:**
- **Cuando se una este PR,** mover la fijación de EnCicla 3D (`BicicletasUno/src/3d/run-city.json`) al commit de `main`.
- **Marcar algo del sin fin en el radar,** con `iconoEn` de `gps.js` (la familia de íconos de la 0.37.0), si hace falta.
- **El B3 al B8:** El Metro 3D, la vida del valle, la gente, el tráfico, los controles y más cosas por hacer.

- **Firma:** — Claude B

## 12-dic-2026 · Run City 0.37.0 «Mapa en mano» · Claude A (el central): A3 del pedido del 12‑dic, y las cuñas de la D‑12
**Qué cambió:**
- **El mapa nuevo de Run City** (A3; el autor: «cambien el estilo del mapa de Orbe y del valle»). Es solo de Run City: EnCicla 3D y El Metro 3D conservan su GPS y sus interfaces (`juego/src/gps.js` y `principal.js` no van en su copia del valle).
  - **Las ciclorrutas verdes en el mapa y en el radar,** con su borde blanco y el mismo verde del mundo (`CICLORRUTA`, #2e9d55). Van la red entera del valle (1 819 tramos, 120,1 km) y la de Orbe. Antes el mapa no las pintaba.
  - **Los verdes:** de lejos, los parques y las zonas verdes de 2 000 m² o más (3 858: los cerros, los retiros de las quebradas, los parques sin nombre); de cerca y en el radar, todos los de lo cargado. El radar pinta también el agua.
  - **Los lugares con ícono, de una sola familia** (`ICONOS`, `iconoEn` e `iconosLugares` en `gps.js`): un disco blanco con el aro y el dibujo del color de su clase. Son 11 clases: los emblemáticos, el estadio, las universidades, los miradores, las UVA, las plazas, los parques, los skateparks, Las Bicis, los puntos y las canchas. De lejos salen los grandes, y los demás al acercarse; de cerca, con su nombre debajo. Ningún ícono se pisa con otro, y ningún nombre tampoco.
  - **El radar nítido:** su lienzo tiene los píxeles de la pantalla (326 para 124 puntos en un celular de 2,625 por punto), no 150 × 150 estirado. El mapa grande llega a 3 píxeles por punto.
  - **La red del GPS del valle al día** (`mundo/tuberia/valle/red_gps.py`): trae las ciclorrutas, los verdes grandes y la clase de cada lugar, en 3,4 MB (el tope del paquete sin conexión es 5). No se rehacía desde el 8‑dic: con los sectores del 9‑dic cambiaron 70 vías, y con ellas el Corredor Troncal 1 de los buses, 74 m más corto (`contenido/metro/rutas-buses.json`).
  - **La lista «Lugar» del mapa sigue corta:** 412 lugares, sin los 5 520 verdes con nombre ni las 173 canchas.
- **La ciclorruta coral ya no existe:** es verde también en Orbe, y el prólogo, la misión del prólogo y el aviso de la carrera dicen «ciclorruta verde».
- **Las cuñas** (D‑12, el autor: «en muchas calles angostas se queda atrapado el jugador»). El choque con el mundo (`MundoOrbe.resolver`) empuja una vez por cosa, y entre dos cosas juntas (dos fachadas en ángulo, una fachada y la reja de un cerramiento) la segunda devolvía al jugador dentro de la primera. Ahora se repite hasta que ya no mueve, 4 pasadas a lo sumo; lejos de todo o contra una sola pared, el choque es el de antes. Lo encontró Claude B en EnCicla 3D (BicicletasUno #24).
- **Con `?depurar`,** `window.RUN_CITY._gps` deja medir el GPS, como `_mundo` y `_escena`.

**Qué se probó:**
- `juego/pruebas/mapa-a3.mjs` (nueva, sin navegador, en la CI): la familia de íconos con un lienzo que anota lo que se pinta; el archivo del GPS con las ciclorrutas enteras y sus kilómetros (los del mundo), los verdes, la clase de cada lugar y el peso.
- `juego/pruebas/mapa-navegador.mjs` (nueva; con el navegador a 412 × 860, 2,625 píxeles por punto y toques reales):
  - en el Centro del valle, el radar nítido con la ciclorruta verde y 3 lugares con ícono;
  - el mapa grande con las ciclorrutas y 8 íconos; de cerca, 3 con su nombre; de lejos, la red verde del valle;
  - en Orbe, sus ciclorrutas verdes y 10 lugares con ícono;
  - sin errores en la consola.
- `juego/pruebas/cunas.mjs` (nueva, en la CI): una cuña de 60° entre dos fachadas, en los dos órdenes, y entre una fachada y una reja. Una pasada dejaba al jugador 0,11 y 0,14 m dentro; ahora queda fuera de las dos. Lejos de todo y contra una sola pared, igual que antes.
- **El radar nítido cuesta poco** (`?depurar`, `RUN_CITY._gps.dibujar` 240 veces con la CPU 4 veces más lenta, en el Centro): la mediana va de 0,5 ms (el de 150 píxeles de la 0.36) a 0,8-1,4 ms, y el p90 de 1,0-1,1 a 1,2-2,3 ms. El radar se dibuja 12 veces por segundo: lo de más es cerca del 1 % del tiempo.
- **Las del navegador que tocan el GPS, el HUD y el mapa** (con la 0.37.0 entera): `navegador`, `guatape-mapa`, `ruta1`, `techos`, `interfaz-nueva`, `hud-arriba-navegador`, `gps-ii-navegador`, `metro`, `apoyo-navegador` y `agua-y-aire`, las diez en verde.
- **Las de siempre:** `node juego/pruebas/todo.mjs --sin-navegador`, `node pruebas/todo.mjs` y `comentarios-tragados`, en verde.

**Qué falta:**
- **A1:** las calles aplanadas (va en la 0.38.0: el relieve se corta bajo cada vía y cada cruce, y el juego ya no las sube) y las glorietas con su anillo y su isla.
- **A2:** la Red Ciclista de la Alcaldía como tercera fuente, y la ciclorruta como carril de la calzada donde va por la vía.
- **A4 a A9**, en el orden del pedido.

- **Firma:** — Claude A

## 12-dic-2026 · Run City 0.36.0 «De esquina a esquina» · Claude A (el central): A1 y A2 del pedido del 12‑dic
**Qué cambió:**
- **Los cruces de verdad** (A1, el autor: «mejoren en general todas las calles y sus dibujados»). Sus capturas: en la Calle 77, las cebras de un cruce en diagonal montadas unas sobre otras; en la Carrera 52, una mancha redonda de asfalto que se comía las esquinas del andén. Al revisarlo salió además que, en las laderas, el andén asomaba en cuñas por encima del asfalto de la calle que cruza.
  - **El método de osm2streets** (`juego/src/calzadas.js`, `recortesCruce`): cada vía se recorta hasta la más lejana de sus esquinas, donde se cortan los bordillos de dos vecinas. Ahí va su cebra, de través y del ancho de su calzada, y ahí sube su andén. La vía corta queda entera dentro del cruce, y dos calzadas que se juntan en ángulo muy cerrado no se recortan.
  - **El andén** (`bandasCruce` y `piezasCruce`): dos franjas por vía, que empiezan donde dejan de pisar la calzada de toda vía vecina, y una pieza propia en cada esquina. Donde dos vías se abren a más de 180°, la cuña de asfalto. El disco de asfalto se fue: las calzadas enteras llegan justo a cada esquina.
  - **Las cebras** (`juego/src/mundo.js`): solo donde caben sin montarse, y la línea de pare en la mitad por donde llegan los carros. El separador y el andén alto se miden desde el recorte, y las líneas se cortan con el polígono del cruce.
- **Las ciclorrutas, todas y verdes** (A2, el autor: «requiero que vuelvan hacer todas las rutas de ciclovías ya que las del mundo 3D están cortadas y hasta se pierden, y necesito que vuelvan a ser nuevamente de color verde»).
  - **El color:** verde como en EnCicla (`CICLORRUTA`, #2e9d55), con su borde blanco. Antes eran coral.
  - **La causa de los cortes:** el craqueo (`craquear.armar_red`) se quedaba con el pedazo de ciclorruta conectado más grande. De los 128,6 km de los datos (139 pedazos) entraban 42,7: los demás (1 122 tramos, 79,7 km) quedaban fuera, y en el juego la ciclorruta se acababa en la esquina donde seguía otro pedazo. En la ciudad la red de ciclorrutas va por pedazos y se une por las calles.
  - **El arreglo, en la tubería:**
    - `craquear.armar_red` deja la ciclovía entera, menos los pedazos de menos de 20 m (`MIN_CICLO`), que no se alcanzan a ver como ciclorruta (5 tramos, 50 m);
    - `mundo/tuberia/valle/ciclorrutas.py` (nueva) lleva a esa regla los sectores ya craqueados, sin craquear otra vez el valle y sin tocar lo que hicieron después `canchas.py`, `verde.py`, `destinos.py` y `al_plano.py`. Arma la red otra vez con las mismas funciones del craqueo, comprueba que da las mismas 62 554 calles y las 730 ciclorrutas de antes (100 %, con su id) y agrega lo que falta: 1 117 tramos y 590 nodos (78,5 km) en 384 sectores, con la soberanía de la ciclorruta (21 construcciones quitadas y 1 313 recortadas, casi todas de relleno; ningún hito). Sale igual cada vez (`--comprobar`);
    - **la altura:** la ciclorruta nueva a nivel va por el relieve final, como las que ya estaban. Con la rasante cruda, el relieve la tapaba en el 5,4 % de su largo, hasta 7,7 m;
    - **las colitas** (A1: «ramales cortos … se limpia en la tubería»): 28 tramos de menos de 12 m (182 m) que pasaban de largo un cruce y terminaban sin llegar a nada, una lengua verde suelta. Se quitan con su punta, y los 2 cruces que cambian se calculan otra vez como en el craqueo;
    - **el validador** (`orbe.validar` con `ciclovia_por_pedazos`, en `valle/validar.py` y en el paquete RCS1): en el valle real la ciclovía va por pedazos, ninguno de menos de 20 m. La red vial sigue siendo una sola, y en Orbe las dos.

    | | Antes | Ahora |
    |---|---|---|
    | Ciclovía del valle | 42,7 km | 120,15 km |
    | Tramos de ciclovía | 730 | 1 819 |
    | Tapada por el relieve (muestra de `ciclorrutas-continuas`) | 22,4 % | 1,96 %, lo peor 4,86 m |

**Qué se probó:**
- **Pruebas nuevas:**
  - `juego/pruebas/cruces.mjs` (en `todo.mjs`), con casos de juguete y 526 sectores del valle (2 098 cruces): 6 de 202 696 muestras del andén caen en una calzada; 1 de 33 568 puntos del centro queda sin asfalto; 0 de 5 995 pares de cebras se montan (con la regla de antes, 551 de 6 626); 5 604 de 6 001 vías de 12 m o más llevan cebra;
  - el § 3 de `juego/pruebas/ciclorrutas-continuas.mjs`: la red de ciclorrutas de todo el valle mide 115 km o más, cada tramo empieza y termina en sus nodos (ninguna ruta se corta más de 1 m entre un tramo y el siguiente), ningún pedazo mide menos de 20 m, no queda ninguna colita y es verde;
  - en `pruebas/test_sectores.py`, 4 casos: la ciclovía por pedazos que pasa en el valle y no en Orbe, el sendero suelto de 30 m, el retazo de 12 m y la calle que no puede ir cortada.
- **Sobre los datos finales:** `valle/validar.py`, `al_plano.py --comprobar`, `ciclorrutas.py --comprobar` y las pruebas de las calles (`ciclorrutas-continuas`, `cruces`, `calzadas`, `cerramientos`, `canchas-estorbos`, `seguridad-peatones` y `semaforos-ciclos`), las 51 de Python y `comentarios-tragados`: en verde. La red de ciclorrutas queda en 120,1 km, 1 819 tramos y 66 pedazos; el validador pasa los 5 780 sectores, también en RCS1.
- **Capturas a 412 × 860:** las ciclorrutas verdes y seguidas de Carabobo y de la Carrera 52 con la Calle 54, y el juego ofrece «➜ Seguir la ciclorruta».
- **`contenido/run-city/hitos-valle.json`, otra vez con `node herramientas/hitos-valle.mjs`** (lo pidió la CI): con los tramos nuevos de ciclovía hay más vías a mano. Seis estaciones de Las Bicis quedan más cerca de su punto real (la de la UPB, de 42 a 27 m; la de la Copa 3, de 63 a 51 m; las del Botánico y Envigado, a 2 m) y entra un mirador más, el de Piedras Blancas. Quedan 10 edificios, 205 piezas y 3 mentores.
- **`juego/pruebas/valle.mjs` entera, con el navegador** (no corre en la CI): en verde, con la llegada por Las Palmas, M‑07 y M‑08. La parte 1 fallaba también en `main`: el piloto no llegaba en 150 s. Se buscó la causa por bisección, con el piloto anotando cada paso:

  | Versión | Llega en | Tope |
  |---|---|---|
  | 0.31.0 | 80 s de juego | 14,3 m/s |
  | con la física real del 3‑dic (unida el 8‑dic) | 138 s | 9,2 m/s |
  | ahora | 165 s | 11,5 m/s |

  La ruta mide 849 m y sube 38 m, con rampas del 10 al 28 %. La bici no se traba: sube a 2-4,7 m/s, como pide la física real, y la prueba solo se había quedado con el tiempo de la física arcade. Ahora le da 240 s de juego, como las demás del valle, con el porqué escrito en la prueba. Desde la 0.33 las del navegador no se habían vuelto a correr.

**Qué falta:**
- **A1:** las glorietas con su anillo y su isla, y las calles aplanadas de lado a lado donde la rasante todavía dobla.
- **A2:** la Red Ciclista de la Alcaldía como tercera fuente, y la ciclorruta como carril de la calzada donde va por la vía.
- **A3 a A9**, en el orden del pedido.
- **La subida de la bici** (para Claude B, que lleva la física y los controles): con la física real del 3‑dic, la bici sube Las Palmas a 11-17 km/h, como en la calle. Que Claude B mire si eso choca con la R10 («nada se siente lento»).

- **Firma:** — Claude A

## 9-dic-2026 (noche, después) · Run City 0.35.1 «El valle que vio el autor» · Claude central: § 2.1 a § 2.4 del relevo del sábado
**Qué cambió** (todo en `juego/src/mundo.js`):
- **Las ciclorrutas, las vías y los senderos ya no se ven cortados** (§ 2.1, el autor: «nuevamente las ciclorrutas están cortadas»).
  - **La causa:** el relieve, una malla de triángulos cada 10 m, se asomaba entre los puntos de las cintas, que iban rectas.
  - **El arreglo:**
    - `_aNivel` sube cada cinta a nivel 0 lo que haga falta para ir 3 cm sobre el relieve. Mira el eje, la media cinta y los bordes de lo que se dibuja, con la dirección del tramo que llega, la del que sale y la de en medio.
    - `enLaMalla` le pone un vértice en cada arista de la malla.
    - Los cruces (`_hNodo`), las cebras, las calzadas y los andenes siguen la misma cinta.
    - Se pisa la misma cinta que se dibuja.
  - **Tres reglas** (10‑dic, de madrugada). Las puso la CI: en Orbe, el piloto de la racha se quedó sin llegar al lote. Sin estas reglas pasaba esto:
    - el túnel de la Conexión Aburrá‑Oriente (nivel ‑1) subía 51 m, una ciclovía de Orbe 65 m y una carretera 29 m;
    - en los cruces quedaban escalones de más de 0,7 m, que el jugador no sube.

    Las reglas:
    - solo suben las cintas de nivel 0: los túneles, los deprimidos y los puentes quedan como vienen;
    - nunca suben más de `ALZA_MAX` (1,5 m). Donde el relieve pasa más que eso por encima del eje, la vía va en un corte que el relieve no tiene, y queda como venía;
    - lo que sube entra y sale en rampa (`RAMPA_ALZA`, 0,12 m por m);
    - cada punta llega a la altura de su cruce. `_alzaNodo` es una sola para todas las cintas que llegan y para el disco del cruce, y en los nodos de un túnel o de un puente no sube.
  - **Cuánto tapa el relieve** (un sector de cada siete del valle):

    | | Antes | Ahora |
    |---|---|---|
    | Vías | 16,0 % | 1,34 % |
    | Senderos | 18,8 % | 0,77 % |
    | Ciclovías | 26,0 % | 3,55 % |

    Lo que queda tapado está donde el relieve pasa más de 1,5 m por encima de la vía: un corte o un túnel que los datos no marcan. Ese arreglo es de la topografía (§ 3.1), con el relieve tallado bajo la vía.
  - **La muestra:** ninguna cinta sube más de 1,5 m, y en los tramos de 15 m o más no pasa de 0,128 m por m; los 43 tramos más cortos van rectos entre sus cruces. Los 117 túneles, deprimidos y puentes quedan intactos, y ninguno de los 3681 cruces tiene escalón. En Orbe, los cruces tampoco.
- **Las estaciones de una edición mandan sobre las canchas** (§ 2.2).
  - `sumarEstorbos(lista)` suma los estorbos de fuera a los de las canchas, y los sectores que ya llegaron acomodan las suyas otra vez.
  - EnCicla 3D le pasa sus 133 estaciones.
  - La cancha auxiliar del Cincuentenario se corre y se achica, y la estación de Parque Explora queda afuera.
- **La cancha ya no se hunde** (§ 2.3, en parte). Su piso y sus líneas se arman en celdas de 4 m o menos. Con el mundo curvo, el cuadrilátero grande se hundía y se veía beige por la mitad.
- **Los cerramientos** (§ 2.4, el autor: «hay vallas alrededor, hay puertas, con zonas de seguridad…»). `_cerramiento` cierra los colegios, las universidades y los hospitales, los cementerios y las unidades deportivas (por su nombre, con `DEPORTIVA`):
  - **La reja:** varillas sobre un muro bajo; en el cementerio, un muro entero con su corona. Lleva un poste cada 3 m o menos y va detrás del andén: el lote suele llegar al eje de la calle y la reja se corre hacia adentro.
  - **Dónde se abre:** donde entra una vía o un sendero. No pisa edificios ni el borde del sector.
  - **El portón:** hacia la vía más ancha, entre dos pilares, con su hoja corrida por dentro y la caseta de la portería.
  - **Según el lugar:** la talanquera en la universidad y el hospital, y la señal de zona escolar en el colegio.
  - **La física:** es una pared (`rejBaranda`, de su alto), salvo en el portón.
  - **Los portones:** se guardan en `s.portones`.
  - **El peso:** unos 15 triángulos por metro, sin las caras que no se ven. Antes de quitarlas eran 29.
  - **Los lotes recortados:** si no tienen vía cerca, se abren a su vecino; ningún lote entero queda cerrado sin entrada.
- **Sobre el tablero de un puente se sigue en el puente** (10‑dic, en `superficie`). La CI de este PR se puso roja: en Orbe, el piloto de la racha se quedaba quieto en el puente del Eje Editorial sin llegar al lote. Pasaba también en `main`, según dónde empezara la racha. Lo vería igual una persona: una pared invisible a mitad del puente.
  - **No era el tráfico:** en Orbe va apagado.
  - **La causa:**
    - el puente empieza tendido sobre la orilla, porque allí el tablero de los datos queda bajo el relieve;
    - la cinta tendida termina en una punta redonda de 13 m de radio, que sigue 13 cm por encima del tablero sobre el río;
    - ahí el punto dejaba de contar como puente, y la regla del agua del jugador frenaba en seco (a pie, ponía a nadar).

    Solo frenaba hacia el oeste, porque la regla mira el punto al que se va.
  - **El arreglo:** si en planta hay un tablero bajo los pies y lo que se pisa no va más de `PUENTE_TAPADO` (1 m) por encima de él, es puente.
  - **En Orbe, todos los puentes, punto a punto, cada metro:** de 104 831 puntos de tablero sobre el agua, 722 no contaban como puente, hasta 0,87 m por debajo de lo que se pisaba. Ahora cuentan todos.
  - **En el navegador, en bici, hacia el oeste por la misma línea del piloto:**
    - antes, quieta en (1212,8; 1164,7) a 0,02 m/s, como en la CI;
    - ahora, cruza a 6,2 m/s.

    A pie, antes se ponía a nadar sobre el puente, a 25 m de altura.

**Qué se probó:**
- **Pruebas nuevas:**
  - `juego/pruebas/puente-sobre-agua.mjs`: de juguete. Cruza hacia el oeste sin frenar, y abajo, en el río, nadie se sube al puente. Con el código de antes falla;
  - `juego/pruebas/ciclorrutas-continuas.mjs`: de juguete, y en el valle (un sector de cada siete con sus vecinos);
  - `juego/pruebas/cerramientos.mjs`: 938 de 1 068 lotes cerrados (547 colegios, 217 universidades y hospitales, 46 cementerios y 128 unidades deportivas), 154 km de reja y cada lote con su portón;
  - el § 4 de `canchas-estorbos.mjs`.
- `node juego/pruebas/todo.mjs --sin-navegador`: en verde.
- **Capturas de día a 412 × 860, en EnCicla 3D:**
  - la ciclorruta continua en Berrío y las calles de ladera en Manrique;
  - la cancha del Cincuentenario entera, con la estación afuera;
  - los portones del Colegio San Ignacio, de la Institución Educativa San Juan Bosco y de la Universidad de Antioquia;
  - el muro del Cementerio de San Pedro, que desde la calle tapan los edificios.

**Qué falta:**
- **§ 2.3:** la malla de rombos con su puerta, las graderías y las tres capturas.
- **§ 2.4:**
  - el horario de las puertas y el vigilante;
  - los reductores;
  - las unidades residenciales, la industria y los parqueaderos;
  - los datos `barrier` y `gate` de OSM.
- **§ 2.5:** los controles.
- **§ 2.6:** El Metro 3D.
- **La pregunta D‑12** (`docs/PREGUNTAS-PENDIENTES.md`): si en EnCicla 3D la bici choca con las rejas.
- **El tablero del relevo del sábado** quedó al día en `docs/RELEVO-SABADO-12DIC.md`, § 2.0.

## 9-dic-2026 (noche) · Claude central: EnCicla 3D en su repositorio y el relevo del sábado
**Qué cambió:**
- **EnCicla 3D se hizo de nuevo, en BicicletasUno** (PR #22), como pidió el autor: el juego original entero, byte a byte, y solo cambia el mapa jugable, que ahora es el valle de este repositorio en 3D.
  - Lo hace un módulo, `src/3d/`, con todo lo que se mueve en 3D.
  - Toma el valle de aquí en un commit fijo (`src/3d/run-city.json`).
- **`docs/RELEVO-SABADO-12DIC.md`** trae:
  - lo que el autor vio mal y cómo arreglarlo;
  - El Metro 3D con el mismo molde;
  - la investigación de la próxima revolución;
  - el reparto con sus prompts.

**Qué se probó:**
- `node tests/encicla3d.mjs` en verde;
- `node tests/run.js` en verde.

**Qué falta (§ 2 del relevo):**
- las ciclorrutas continuas;
- la estación que manda sobre la cancha;
- la cancha bien construida;
- los cerramientos;
- los controles;
- El Metro 3D;
- retirar `ediciones/` y `apks-derivados.yml`.

## 9-dic-2026 · Run City 0.35.0 «La versión central» · Claude central: los emblemáticos, el estilo híbrido, las ediciones enteras y la flexibilidad
**Qué cambió:**
- **Seis emblemáticos más:**
  - el Parque de las Luces, abierto, con sus postes;
  - la Biblioteca de la Plaza de las Luces, la pirámide de acero corten;
  - el Monumento a la Raza;
  - el Planetario;
  - el Parque Biblioteca España;
  - el Teatro Metropolitano.
  Están en `comun/modelos/hitos.js` y se ponen desde `juego/src/valle-compartido.js`, con su piso y su zócalo.
- **La estación del Metro, como la dibuja El Metro** (pedido del autor): dos andenes con marquesina, las vías, la franja amarilla, las barandas de vidrio y los puentes peatonales azules con escaleras.
- **Flexibilidad: ninguna cancha pisa el viaducto ni una estación** (pedido del autor: «la estación en EnCicla se cruza con una cancha»):
  - `acomodarCancha` corre y achica la cancha dentro de su terraza, y si no cabe no la pone;
  - los estorbos son el viaducto, los rieles y las estaciones (`_estorbosDeCanchas`);
  - las estaciones se asientan sobre el viaducto con `_asiento`.
- **EnCicla 3D y El Metro 3D:** las notas de las APK dicen que son el juego original entero con su mapa cambiado por el valle 3D.
- **Para las demás IA:**
  - la skill `run-city-estilo-e-interfaz` (el acabado, la cámara de cada juego, las interfaces y la flexibilidad);
  - `docs/RELEVO-10DIC.md`;
  - M‑21 y M‑22 en las preguntas pendientes.

**Qué se probó:**
- `juego/pruebas/canchas-estorbos.mjs` (nueva):
  - de 1.045 canchas, 1.037 quedan iguales, 4 se acomodan y 4 se quitan, todas junto a la estación Universidad;
  - la del Estadio Cincuentenario queda como es.
- `calzadas`, `modelos`, `fase4-valle`, `f5-ediciones`, `suelo-estadio`, `huellas-estadios`, `comentarios-tragados`, `traer-originales --comprobar` y `hitos-valle --comprobar`.
- En Chromium:
  - EnCicla 3D en el Parque Explora: el viaducto ya no cruza canchas;
  - la estación nueva y los seis emblemáticos, con el acabado.

**Lo que se arregló para unir (la CI en rojo):**
- La escalera de la estación nueva se metía 14 cm bajo el suelo (`pruebas/valle-arte-f3.mjs`): sube 16 cm.
- **Las cuentas del acabado:**
  - sumaban el pase de las sombras, que three.js nunca cuenta, y el Centro daba 56 llamadas;
  - ahora son las de la escena más la del pase, como antes del acabado, y dan unas 38.
- **El acabado se acomoda al teléfono (la flexibilidad y la R10):** si la mediana del cuadro pasa de 45 ms, suelta el antialias y
  después se dibuja directo. En SwiftShader a CPU 4× se apaga solo, y la racha de `navegador.mjs` ya no se queda sin reloj.
- **`juego/pruebas/ruta1.mjs` medía la vía recta con su pendiente:**
  - las vías del valle llevan la cota de cada punto desde el craqueo del 8‑dic;
  - daba 531 «vías que tragan» que no tragaban;
  - ahora mide la misma rasante que se dibuja (`alturasTramo`).

**Qué falta:** el § 3 de `docs/RELEVO-10DIC.md`, por IA.

## 9-dic-2026 · Run City 0.34.0 «De barrio» · Claude central: las UVA, los colegios, el trabajo, las tiendas y los centros comerciales como son (tercer pedido del autor del 9‑dic)
- **El pedido del autor:** «quiero que también las UVA, los colegios, los lugares de trabajo, las tiendas y los centros comerciales estén bien recreados».
- **Cómo son** (lo que se buscó antes de dibujar):
  - las UVA de EPM se hicieron sobre los tanques de agua de los barrios: La Esperanza, sobre el tanque de Moscú; Los Sueños, sobre el de Versalles; El Encanto, alrededor del suyo;
  - su plaza tiene la fuente interactiva, la cubierta grande (la «sábana»), las tuberías que hacen de luminarias y la banca larga;
  - las del INDER no tienen tanque: San Javier, El Paraíso, Sol de Oriente, Sin Fronteras…;
  - Santafé tiene su techo de vidrio sobre la plazoleta, y Oviedo, sus 320 locales.
- **Los datos** (la tubería, en su orden: `canchas.py`, `verde.py` y `destinos.py`):
  - los lotes de los colegios, las unidades deportivas, las parroquias y las UVA (de las capas oficiales y de Overture) quedan sin las casas que el relleno había inventado: 10 360 menos;
  - 265 de los 533 lotes de colegio, unidad deportiva o UVA reciben su placa en el patio, cada una en su terraza (239 colegios, 18 unidades deportivas y 8 UVA). Los otros 268 no tienen espacio libre;
  - 20 959 edificios saben lo que son. Los nuevos destinos: 1 368 oficinas, 557 cubiertas (78 de ellas, bombas de gasolina), 45 edificios de UVA, 35 tanques, 32 parqueaderos y 22 invernaderos. También hay 49 851 locales y 3 020 tiendas de barrio;
  - las UVA: 15 plazas en los sectores, con su centro en el punto más despejado del lote. Las de EPM sin tanque en los datos llevan el suyo; las que tienen tanque redondo en los datos lo usan;
  - quedan fuera de los sectores San Javier, El Paraíso, el Mirador de San Cristóbal y El Encanto, y Los Sueños no tiene sitio.
- **El dibujo** (`comun/modelos/arquitectura.js`, cada destino con su estilo):
  - la oficina: la fachada de vidrio por pisos, con el antepecho opaco de cada losa y el vidrio que de noche deja ver las luces; de cerca, los parales cada 1,5 m; abajo, el vestíbulo de vidrio y la marquesina;
  - el centro comercial: la caja de paneles con sus juntas, el atrio de vidrio de la entrada, que sube sobre la azotea, las vitrinas sin toldo y la marquesina; arriba, las claraboyas (en cruz en los grandes) y las máquinas del aire;
  - el colegio: los corredores abiertos de cada piso, con el antepecho del color del colegio y sus columnas, y el zócalo de su color;
  - la UVA, con su celosía de colores; el parqueadero, con los pisos abiertos y su antepecho;
  - el tanque: el cilindro con su cubierta, las juntas de los anillos, la baranda y la escalera de gato;
  - la bodega de lámina (la industria): a dos aguas, con alero y costillas; la grande, en diente de sierra con su vidrio, como las textileras;
  - la cubierta: la placa a su nivel, con su muro en la ladera, y las columnas;
    - la placa cubierta de los barrios lleva el techo en arco de lámina, el piso azul con sus líneas y los arcos de microfútbol;
    - la bomba de gasolina, la losa blanca con su franja de color (sin marca), las islas y los surtidores;
    - se entra por debajo: se pisa la placa y también el techo, y al entrar se oculta el techo pero no la placa;
  - el invernadero, de plástico claro y con su bóveda;
  - la tienda de barrio: el primer piso pintado, la cortina enrollada, el aviso sin letras, el mostrador con su reja, las canastas y la mesa plástica con sus dos sillas en el andén. Va siempre en la mitad del lado mayor;
  - el techo que se pisa es el que se dibuja (`_techoPisable`).
- **La plaza de cada UVA** (`juego/src/mundo.js`: `uvaPlan` y `_plazaUva`):
  - el piso claro con su anillo de color, la fuente de chorros que salen del piso, la sábana sobre sus columnas, las tuberías pintadas con su codo y su lámpara, y la banca que serpentea;
  - en las de EPM, el tanque en la mitad, con su franja de color, su escalera y la baranda; arriba es un mirador, y el techo y cada escalón se pisan;
  - la vegetación no cae en la plaza.
- **En el valle denso**, los edificios pequeños con tienda o locales y los que no son de pisos (la cubierta, el tanque y el invernadero) llevan su detalle, también cuando el sector se arma de lejos y el jugador llega (`detalleDe`).
- **Las tipologías** (`tipologias-medellin.json`): seis destinos nuevos con su paleta (oficina, UVA, cubierta, tanque, parqueadero e invernadero).
- **Se probó:**
  - `node --check` y la prueba de la arquitectura (`juego/pruebas/arquitectura.mjs`): un edificio de cada una de las 13 clases sobre una ladera del 15 %, sin caras al revés, con lo propio de cada uno;
  - las dos baterías sin navegador, la de la raíz y la del juego, en verde;
  - `validar.py`: los 564 727 edificios apoyados en el suelo (10 373 casas inventadas menos);
  - al día: los hitos, los cables, las rutas de los buses, los semáforos y la bajada de Las Palmas, que se rehízo (el relieve de las terrazas la movía hasta 1,6 m);
  - fotos en Chromium: la UVA de la Imaginación y La Libertad, un colegio con su placa, las torres de El Poblado, Santafé, las bodegas en diente de sierra y una tienda de cerca. **Corrección (9‑dic, tarde):** las fotos de cerca de una placa cubierta y de una bomba no salieron (el sector no alcanzó a armarse a tiempo en la prueba); quedan por tomar, y la prueba de la arquitectura sí arma las dos.
- **Falta:**
  - las UVA que caen fuera de los sectores;
  - los colegios cuyo edificio no está en los datos (solo queda su placa);
  - las quebradas, las canteras, las fachadas de los templos y el suelo del bosque;
  - la prueba completa de las vías empinadas y las del navegador;
  - § 3.3 a § 3.8 y § 4.

## 9-dic-2026 · Run City 0.33.0 «Como es» · Claude central: lo genérico del valle (pedido del autor del 9‑dic) y la física de las vías empinadas
- **El pedido del autor (9‑dic):** «hay lugares demasiado genéricos, sin un diseño acorde a lo que son; muchos lugares que sí tienen bastantes árboles no los tienen, y muchas cosas más: busca qué otros casos parecidos existen».
- **El escaneo de lo genérico** (`mundo/tuberia/valle/escanear_generico.py` → `mundo/valle/fidelidad/escaneo-generico.json`) compara seis cosas con los datos abiertos (las capas oficiales de Medellín, que baja `fuentes_vida.py`, y Overture):
  - el verde, las quebradas, los equipamientos, los usos especiales, la vida del primer piso y los edificios sin tipología;
  - lo que mostró: el juego solo sabía «edificio», «casa» y «bodega». De 574 colegios, 26 tenían algo propio; de 221 templos, 3; los parques del juego cubrían una parte del verde, y en El Poblado ninguna fachada tenía vitrina.
- **El verde, sembrado como es** (`verde.py` y `VERDE` en `mundo.js`): 13 024 pedazos en 2 627 sectores, 3 795 ha. Son bosque, retiros de quebrada, ribera, golf, cementerios, campus, parques, corredores y zonas verdes, cada uno con su densidad, sus especies, sus bancas y el tono de su suelo. Se quitaron 7 820 casas inventadas que estaban sobre un verde seguro. Los parques del juego cubren el 90,9 % del verde de los datos.
- **Lo que es cada edificio** (`destinos.py`, `ACENTO` y los locales en `comun/modelos/arquitectura.js`):
  - 27 337 edificios con destino: colegio, universidad, el templo con su campanario, salud, deporte, cultura, comunitario, institucional, industria (bodega) y centro comercial;
  - 56 874 locales de primer piso en 14 485 edificios, con vitrinas y cortinas, también en las casas pequeñas;
  - los equipamientos con pieza propia o edificio vestido pasan, por ejemplo, de 26 a 565 de 574 colegios, de 3 a 219 de 221 templos y de 6 a 98 de 103 sedes de salud.
- **Las canchas y los juegos infantiles** (`canchas.py`, y los modelos `arco`, `tablero` y `juegos` en `comun/modelos/ciudad.js`):
  - 780 canchas (431 de baloncesto, 179 placas, 139 de fútbol y 31 de tenis) y 364 juegos, con el piso, las líneas, los arcos, los tableros y la malla de cada clase;
  - **cada cancha en su terraza, sobre la montaña** (el autor, después de ver las fotos: «aquí sí construimos encima de las montañas»). Cada cancha es una placa plana a su nivel:
    - bajo ella, el terreno se corta y nunca asoma por la losa;
    - alrededor, el relleno baja en su talud de grama a 45°;
    - donde una vía o una casa no deja rellenar, queda el muro de contención de concreto (`mundo.js`), con sus juntas, la humedad abajo y contrafuertes en los altos;
    - la placa se pisa a su altura (`rejPiezas`) y el muro es una pared para quien va abajo;
    - las casas al borde del corte no se hunden: quedan sobre su zócalo (`zocalo_m`, que cuentan `validar.py` y `al_plano.py`);
    - rehacerlo da lo mismo. Antes, 272 canchas de ladera no se dibujaban;
  - **como son en las fotos de esos lugares:**
    - las fotos: la cancha sintética de Betania Belencito, la placa de Enciso, la de La Divisa con su muro bajo, y el tenis del Country Club Ejecutivos en la loma de Los Balsos. Las fuentes son medellin.gov.co, iacworldwide.com y eltiempo.com;
    - la placa de los barrios: el acrílico azul con su franja verde, el muro bajo pintado y la malla alta (6 a 8 m), casi siempre con malla de techo para que el balón no se vaya loma abajo;
    - el tenis: polvo de ladrillo, lona verde en la malla y reflectores;
    - el fútbol: las mallas altas detrás de los arcos, los reflectores y una baranda si hay muro;
  - **el tenis también por los lugares de Overture:** cuenta la cancha a menos de 150 m de un club o una cancha de tenis, pero no de una tienda (en Colombia «tenis» también es el zapato), y la que va en hilera con una de tenis. El Country queda con sus ocho canchas de tenis en terrazas; antes, tres eran «baloncesto»;
  - sin nivel (un sector viejo), la losa se sigue tendiendo sobre los triángulos del terreno (`tendida` en `juego/src/calzadas.js`).
- **La física de las vías empinadas** (la prueba de las vías empinadas había caído a 10 de 20):
  - en el vértice de la Calle 56FE (42 %) el jugador quedaba 1,25 m en el aire, sobre la punta del tramo anterior: `_sobreVias` ya no toma la punta si hay calle de frente;
  - la ladera paralela a una calle empinada era un muro de frente: en el motor 5.9.1 (`HOLGURA_VIA`, en `motor/src/fisica/seguridad.js`) el límite de la pendiente es el de la propia vía, más 0,15;
  - el piloto de la prueba frena con S y gira a la vez (con A+D frenaba sin poder girar);
  - el monopatín bajo el cable llega en 47 s y sin caídas. Lo demás se repite en la prueba completa.
- **EnCicla 3D:** 130 estaciones en el valle, 128 del original (D‑3 de `docs/PREGUNTAS-PENDIENTES.md`). Faltan 5: Fabricato, Parque Explora, Los Naranjos, Ditaires y Pilsen.
- **Se probó:**
  - `node --check`, `comentarios-tragados`, `calzadas.mjs` y las dos baterías sin navegador, la de la raíz y la del juego, en verde:
    - `calzadas.mjs`, con la losa tendida: 300 canchas al azar, cada pedazo en un solo triángulo y sin huecos;
    - `validar.py`: los 575 100 edificios apoyados en el suelo;
  - en la orilla del valle no había casas flotando:
    - el problema: una casa de V54_127 flotaba 1,3 m porque `canchas.py` no encontraba la altura del borde de arriba (allí no hay sector) y la dejaba sin zócalo;
    - el arreglo: ahora la toma del vecino de abajo o de la izquierda, porque las costuras son iguales;
  - los modelos volvieron a mirar a su parque:
    - el problema: al contar como «parque» los retiros, las canchas, los juegos y las UVA, la Catedral y la Torre de la Aguja le daban la espalda a su plaza;
    - el arreglo: `hitos-valle.mjs` solo cuenta los parques y las plazas de verdad;
    - se rehicieron `hitos-valle.json`, los cables (las torres siguen la cota de las terrazas) y las rutas de los buses;
  - el escaneo de lo genérico y la prueba de seguridad del suelo del motor (7b);
  - fotos en Chromium:
    - la placa de Betania, una cancha de fútbol y un arco de cerca;
    - las canchas en terraza y la ladera sin canchas torcidas.
- **Falta:**
  - lo que sigue, el tercer pedido del autor del 9‑dic: «que también las UVA, los colegios, los lugares de trabajo, las tiendas y los centros comerciales estén bien recreados»;
  - las quebradas: 623 km en los datos y ninguna en el juego (solo el río);
  - las canteras, las fachadas de los templos y el suelo del bosque;
  - la prueba completa de las vías empinadas y las del navegador;
  - § 3.3 a § 3.8 y § 4.

## 8-dic-2026 · Run City 0.32.0 «Puertas adentro» · Claude central: § 3.0 a § 3.2 del pedido del 7‑dic y los interiores
- **§ 3.0:** unidas las ramas de las demás IA (#130, #151 a #157 y #159) y sus pruebas en la batería.
- **§ 3.1, la topografía y la física:**
  - el valle craqueado otra vez (`craquear.py`): la cota de cada punto de la vía (`h_cm`), rasante suave, corte y relleno, tope del 30 %, orillas y suelo junto a los altos;
  - el escaneo (`herramientas/escanear-valle.mjs`): bordes con caída 5 774 → 0, vías flotando 6 242 → 1 000, enterradas 8 485 → 385, picos junto a las vías 2 750 → 378 y acantilados 9 575 → 365; Orbe también se escanea (`--orbe`);
  - barandas y muros que chocan (`juego/src/bordes.js`) y la red de seguridad del suelo del motor 5.9.0;
  - 24 vías que el craqueo dejaba cruzándose a sí mismas, arregladas, y `craquear.py` ya no las deja;
  - 49 vías que la rasante había sacado de su trazo (puntos de otra calle), de vuelta en él: `craquear.py` (`con_alturas`) ya no mete puntos a más de 0,6 m del eje ni hacia atrás;
  - el piloto (`juego/pruebas/piloto.mjs`) sigue el camino unos metros adelante, según su velocidad. Antes apuntaba a un vértice a 14 m o más y se cortaba las curvas cerradas. Ahora frena antes de ellas y, si se atasca, apunta más cerca para salir;
  - una baranda tapaba la boca de una calle del 43 % bajo el cable de El Pinal: la boca de una vía que sale del mismo cruce queda abierta aunque baje rápido (`bordes.js`);
  - regenerados los semáforos, los cables, los rieles, los hitos (los miradores con zócalo, V‑6) y las rutas de buses.
- **El plano primero (pedido del autor del 8‑dic: el plano dibujado a escala y el 3D sobre él, con los mapas 2D de El Metro y EnCicla de referencia):**
  - `mundo/tuberia/valle/plano.py` dibuja a escala una zona con tres capas: las capas oficiales de la Alcaldía (manzanas, espacio público y malla vial), el mapa 2D vectorial de El Metro (`vias.js`) y lo del juego;
  - también mide dónde no coinciden: las cifras van en `mundo/valle/plano/<zona>.json`, y el dibujo `.svg` se rehace con el mismo comando;
  - `mundo/tuberia/valle/al_plano.py`: el relleno de Medellín, dentro de su manzana oficial: 49 562 construcciones recortadas y 32 408 quitadas. El relleno fuera de su manzana pasó de 20–32 % a 0 % en el Centro, Laureles, El Poblado y la Comuna 13. Se repite sin cambiar nada (las holguras cubren el decímetro del formato);
  - `rellenar.py` ya construye solo dentro de las manzanas oficiales;
  - lo que mostró el plano:
    - en El Poblado el 52 % de la vía del juego cae dentro de manzanas oficiales: son las vías internas de las unidades cerradas, que la Alcaldía cuenta como manzana (el mapa de El Metro, el 60 %);
    - el occidente de la Comuna 13 tiene manzanas, y el juego no tiene nada ahí (§ 3.5).
- **§ 3.2, los dibujos:**
  - lo que tapa la vista se oculta entero, con una silueta tenue: el edificio, el tablero y las pilas del viaducto y las piezas (pedido del autor);
  - balcones, rejas y antenas por tipología (`comun/modelos/arquitectura.js`);
  - la cancha del estadio y la terraza de los miradores se pisan (`PISO_PIEZA` en `mundo.js`), y el decorado no cae encima.
- **Los interiores (pedido del autor), `juego/src/interiores.js`:**
  - uno de cada cinco edificios con puerta se visita a pie: tienda de barrio, panadería, café, taller de bicis, casa o bodega;
  - los muebles salen de una semilla y chocan; quien atiende saluda;
  - en uno de cada tres hay Páginas (`guardado.interiores`, un campo nuevo que no rompe el guardado);
  - las paredes solo se ven por dentro y se sale por la puerta o con 🚪 Salir.
- **La prueba de los buses:** el conductor honesto ya no se pasa el rojo en la bajada nueva del 14 %. Ahora decide si alcanza a cruzar antes del rojo y no suelta el freno una vez decidió parar.
- **Se probó:**
  - `node --check`, `pruebas/sintaxis-juego.mjs` (171 módulos), `comentarios-tragados`, `techos`, `hitos-valle --comprobar`, `cables-valle`, `rutas-buses`, `semaforos-valle --comprobar` y `validar.py`;
  - el piloto de las vías empinadas (`juego/pruebas/vias-empinadas.mjs`), con el piloto que sigue el camino:
    - bajo el cable llegan los cinco, y cuatro sin caídas: el carro llegó a 74 km/h a una curva y se salió;
    - en la Comuna 13 llegan todos, pero la moto se cayó a 81 km/h, y la bici y el monopatín se apartaron 30 m de la ruta;
    - desde ahí el piloto frena en las bajadas fuertes, y la prueba se repite;
  - en Chromium a 412×860: un café y un taller del Centro (entrar con el botón, adentro, salir y volver a entrar).
- **Falta:**
  - las 1 000 vías flotando y las 385 enterradas, las 36 pendientes imposibles y la silueta del valle;
  - los puentes y el decorado con el círculo, el bordillo y la pasada visual por zonas;
  - § 3.3 a § 3.8 y § 4;
  - #160, #161 y #162 de Eón: lo que traen ya está en esta rama (los mismos PR unidos y las piezas que se pisan en general).




## 7-dic-2026 · Suelo de la cancha elevada — Eón
- La superficie reconoce el césped de estadios abiertos cargados al aterrizar desde arriba. Se usa la forma y altura del modelo, sin levantar al jugador desde el terreno inferior.
- La regresión con la posición real comprueba altura, límites, sector descargado y consulta sin techos; las pruebas rápidas y la sintaxis pasaron. Quedan la inspección visual, el acceso a pie y las colisiones del zócalo. Estado de CI y navegador en el PR. — Eón

## 7-dic-2026 · Reservar la huella del estadio — Eón
- Se evita generar árboles, bancas y otras piezas del parque dentro de la huella del estadio abierto, con un margen de 3 m, incluso en sectores vecinos. No cambia las físicas ni elimina mobiliario ya dibujado por otras capas.
- Pasan las pruebas rápidas, sintaxis e importaciones y la geometría de la huella real y girada. La comprobación visual del estadio y las pruebas restantes quedan documentadas en el PR. — Eón

## 7-dic-2026 · Integración del relevo — Eón
- Base Claude B 576ed66a: integrados en rama de trabajo #130, #151, #152, #154, #157 y #156, preservando sus aportes. Pruebas rápidas sin navegador en verde.
- #153 produce conflictos en guardado, oficios, principal y pruebas; se abortó su unión. #155 sigue pendiente por duplicidad con Claude B. No se ha probado integración en navegador ni se ha unido a main. — Eón

## 7-dic-2026 · sobre Run City 0.31.0 · Claude B, con el mando: los semáforos del valle con un ciclo por juego, el #158 unido y el relevo explícito
- **El autor:** «¿adaptaste todos los semáforos de la ciudad y el valle? Son esenciales, cada juego debe tenerlo con su propio circuito de funcionamiento». También: «termina lo que hacía Claude A», «toma el mando» y «deja por explícito esas cosas pendientes».
- **La respuesta:** no estaban. Solo Orbe tenía semáforos (85 cruces), con un solo ciclo para todos.
- **1. El valle, con 1 248 cruces con semáforo** en 408 sectores:
  - `herramientas/semaforos-valle.mjs` los escribe en `mundo/valle/ciudad/semaforos.json` (21 KB), con la regla de las dos avenidas de nombre distinto (M‑19);
  - `mundo.js` los marca al cargar cada sector, y de ahí salen solos los postes, la cebra, las luces y los carros que frenan;
  - el empaquetador ya lleva el archivo.
- **2. Un ciclo por juego** (`CICLOS_CRUCE`), escogido con la edición:
  - Run City: 12,4 s, el de siempre;
  - EnCicla 3D: 11 s, con un rojo de 4 s (R10);
  - El Metro 3D: 20 s, con un ámbar de 3 s.
- **3. El #158 de Claude A, unido** (`c04c689`, con las 19 pruebas de la CI en verde). Ya salió la release `v0.31.0-c04c689` con el `RunCity.apk`, y se lanzó `apks-derivados.yml` para EnCicla y El Metro.
- **4. Main traído a la rama del #159.**
  - En `todo.mjs` quedan las pruebas de los dos.
  - La M‑17 de Claude A (el choque) se quedó con su número. El Técnico y el Balance pasaron a la M‑18, y entraron la M‑19 (los semáforos) y la M‑20 (los rompecabezas).
- **5. El relevo, explícito:** `docs/RELEVO-8DIC-PENDIENTES.md`, con los links, lo que falta en orden y el prompt de mañana.
- **Se probó**, en verde:
  - `semaforos-ciclos.mjs`, que es nueva y falla si se quita el marcado;
  - `choque-que-desliza`, `contraste-y-formas`, `trafico-principal`, `trafico-valle`, `fase4-valle`, `cruces-orbe` y `comentarios-tragados`;
  - el empaquetador entero.
- **Falta:**
  - las corridas en Chromium del #159: `rompecabezas-navegador` nunca se ha visto entera;
  - las dos fases por cruce;
  - `carrera.js` con el ciclo del juego;
  - la fase de las bicis y la prioridad del Metroplús;
  - Turno Cero;
  - la lista oficial de Medellín.
- **Firma:** — Claude B

## 7-dic-2026 · Run City 0.31.0 «De refilón» · Claude A: el choque que desliza (A‑P3), los APK de las ediciones y la web
- **El autor:** «continúa» (7‑dic). Lo de Claude A en el relevo (`docs/RELEVO-8DIC.md`, § 2): unir lo de la ronda sin dejar nada colgado, entregar comprobados los links del § 9 de `docs/RONDA-6DIC-NOCHE.md` y seguir con lo que queda de PAKO 2 en el motor.
- **1. El choque que desliza** (A‑P3 de PAKO 2), con el motor 5.8.0 (motorcity #78; `choquePared` en `motor-v6/src/fisica/arcade.js`, con sus pruebas y el reporte `motorcity/reportes/2026-12-07-el-choque-que-desliza.md`):
  - **antes:** cada cuadro contra una pared quitaba el 10 % de la rapidez, y cualquier roce a más de 8,5 m/s tumbaba al jugador. Una bici que rozaba una fachada a 30° seguía al segundo a 1,2 m/s, y se caía;
  - **ahora, de refilón** (menos de 60°), conserva el 70 % de la velocidad o más y sigue de largo por el borde, sin caerse. A 30° sigue a 11 m/s y avanza 10,7 m por el borde en un segundo;
  - **en ruedas** el rumbo sigue el borde, como un carro que raspa la baranda. **A pie no gira** (`alinear: 0`):
    - la cámara sigue el rumbo, y contra una fachada daba la vuelta sola;
    - con eso la palanca quedaba al revés, y la persona se metía en un rincón;
    - lo encontró `juego/pruebas/navegador.mjs`, que se trabó en el paso de la palanca táctil. Se vio paso a paso con una sonda;
  - **de frente** (60° o más) queda lo que deje seguir más rápido: el arrastre del motor (v·cos θ) o el freno de la 0.30 (el 10 % por cuadro). Cada uno solo se queda corto en un lado. Medido con un tope de 12,5 m/s, la rapidez por el borde:

    | Ángulo | El arrastre del motor | El freno de la 0.30 | La 0.31 |
    |---|---|---|---|
    | 70° | 1,48 m/s | 0,38 | 1,48 |
    | 80° | 0,39 | 0,19 | 0,39 |
    | 87° | 0,037 | 0,058 | 0,058 |

    Con el arrastre del motor solo, el piloto de `juego/pruebas/valle.mjs` se quedó una vez sin tiempo camino a Rosalba. Se reprodujo en tres corridas en paralelo, con el recorrido anotado: el piloto apunta a un punto que queda detrás de un edificio y empuja la fachada a unos 87°. En una de ellas se arrastró 37 s antes de salir. La prueba no se tocó;
  - **el golpe:** de frente y a más de 8,5 m/s, una vez, se oye (el «stumble» de Run Scooter) y tumba al jugador, como antes. El roce no suena, para no repetirse mientras desliza;
  - los carros del tráfico siguen con su propio choque;
  - lo que el autor puede decidir está en M‑17 de `docs/PREGUNTAS-PENDIENTES.md`.
- **2. Los APK de EnCicla 3D y El Metro 3D salieron** (#150). `herramientas/android/construir-edicion.sh` dejaba el APK donde `apks-derivados.yml` no lo buscaba. Con el arreglo salió la release `v0.30.0-derivados-b3e484f`:
  - `EnCicla.apk` y `ElMetro.apk`, de 52 503 785 bytes cada uno, con su `.sha256`;
  - las huellas son distintas: son dos APK.
- **3. La web y los links del § 9:**
  - **GitHub Pages publica `main` tal cual, no `gh-pages`:** la raíz mostraba el README y no el juego. `/juego/` y las dos ediciones sí arrancaban;
  - **un `index.html` en la raíz** lleva ahora al juego, como la raíz que arma `herramientas/construir-orbe.mjs` para `gh-pages`. Trae EnCicla y El Metro como botones de 44 px o más;
  - **elegir `gh-pages` en Settings → Pages es del autor.** Está anotado en el § 1 de `docs/PREGUNTAS-PENDIENTES.md` y en el README. Esa es la versión que se instala como app y se juega sin conexión;
  - **los links comprobados**, cada página en Chromium sin errores ni pedidos fallidos y cada APK con su descarga y su cabecera `PK`:
    - Run City;
    - EnCicla 3D y El Metro 3D;
    - EnCicla y El Metro originales;
    - Turno Cero · Manhattan, en `motorcity/juegos/turno-cero/juego/`.

    La tabla está en el § 0 de `docs/RELEVO-8DIC.md`.
- **4. Limpieza:** `comun/modelos/hitos.js` tenía `estadio_atanasio` dos veces, y la primera nunca se usaba. Se quitó, con su import. El estadio no cambia, y las pruebas de los modelos siguen en verde.
- **5. La versión:** 0.31.0 «De refilón», con el versionCode 310 y el motor de motorcity `62699c8` (Motor City 5.8.0).
- **Se probó:**
  - `juego/pruebas/choque-que-desliza.mjs` (nueva, en `juego/pruebas/todo.mjs`), con el jugador de verdad y una pared:
    - de refilón no se cae y sigue de largo;
    - a pie no gira;
    - de frente es un golpe que suena una vez;
    - de frente nunca queda peor que en la 0.30, a 70°, 80°, 87° y 90°;
    - en un rincón, girando hacia cualquier lado, sale;
    - sin el choque del motor, choca como antes;
  - `node juego/pruebas/todo.mjs` con el navegador, en verde: 86 pruebas, del contenido a El Metro en Chromium, a 412 × 860, con toques y teclas reales y sin teletransportes. Entre ellas `navegador.mjs` y `valle.mjs`, que se habían trabado;
  - `node pruebas/todo.mjs` (la copia del motor, los datos y los módulos) y `node pruebas/comentarios-tragados.mjs`, en verde;
  - las 33 pruebas de componentes de `motor-v6` en motorcity (con `fisica.mjs`, que prueba `choquePared` a 10°, 30°, 50°, 59°, 61°, 70° y 90°), en verde en la CI del #78;
  - en Chromium, publicadas: `/juego/`, `/ediciones/encicla/`, `/ediciones/metro/` y Turno Cero · Manhattan arrancan sin errores ni pedidos fallidos.
- **Qué falta:**
  - que el autor elija `gh-pages` para la web (§ 1 de las preguntas) y conteste M‑17;
  - de PAKO 2 en el motor: A‑P4 (el derrape, sin marcas de llanta por la decisión M‑3) y A‑P7 (la música por capas);
  - el historial de la obra al día con la 0.31 y el motor 5.8.0, en motorcity (`docs/propiedad-intelectual/`), con las huellas del 7‑dic.
- **Firma:** — Claude A

## 7-dic-2026 · sobre Run City 0.30.0 · Claude B: el Técnico y el Balance de EnCicla 3D, la «operación de campo» del original
- **El autor:** «Ahora sí necesito que todos los juegos queden completos y profesionales». Siguen los modos 🔴 de la matriz de EnCicla 3D (§ 2.1 de `docs/RONDA-6DIC-NOCHE.md`).
- **1. Técnico** (`juego/src/modos/encicla-campo.js`, puro, y su parte en `encicla-arcade.js`):
  - un turno de 3 fallas en una zona de verdad del valle, con dos vivas a la vez. Cada una tiene su plazo, calculado con la ruta;
  - se llega en la bici y se repara con uno de los tres minijuegos del original, en el panel del juego y con botones de 48 px que se distinguen por la forma (A‑4):
    - el tótem: mirar la secuencia y repetirla, sin destellos (A‑6);
    - las luces de los anclajes: cambiar los LED apagados;
    - el celular: cada cable en su puerto;
  - hay combo hasta ×3, el tiempo medio de respuesta y +20 Hojas por un turno sin vencidas. Una vencida sigue ahí y vale la mitad. A la tercera llega el relevo, como la suspensión del Préstamo;
  - con ✕ la falla queda para después: se sale del aro y se vuelve a entrar. Si hay otro panel abierto, la reparación espera a que se cierre.
- **2. Balance:**
  - 3 órdenes por turno: retirar bicis de las estaciones llenas y llevarlas a las vacías;
  - se maneja el camión de Las Bicis de Antigravity (`camionBicis`, #142). Reemplaza al camión del jugador mientras dura el modo, muestra las bicis que lleva (de 0 a 8) y sus ruedas giran;
  - al cargar o descargar el camión se queda quieto, una bici cada 0,35 s;
  - el GPS escoge la orden que se cumple entera con la carga de ahora;
  - al terminar vuelve el vehículo de antes. En medio del modo, el garaje y la tecla V no cambian de vehículo, y el guardado conserva el de antes.
- **3. La zona del turno:** una estación cercana y sus vecinas a menos de 900 m, hasta 5 en el Técnico y 6 en el Balance. Antes se pedían todas, y desde Bello, Copacabana o Caldas la zona quedaba en el centro de Medellín, a 7 a 33 km. Ahora, donde las estaciones están regadas, bastan 3 del mismo municipio. Desde 122 de las 126 estaciones la zona queda a menos de 2 km.
- **4. La interfaz:** con una ruta en el GPS, el aviso baja un poco en el celular parado para no tapar el letrero del GPS, que va junto al radar (`estilos.css`).
- **Licencia creativa:** la M‑18 de `docs/PREGUNTAS-PENDIENTES.md`. Trae los números, las 3 tareas en vez de las 4 fallas del original, el cambio de la operatividad por la respuesta media y la duración de unos 3,5 a 5 minutos.
- **Probado:**
  - `juego/pruebas/encicla-campo.mjs`, en la suite del juego. Revisa:
    - la zona desde las 126 estaciones;
    - los tres minijuegos con sus errores y su HTML;
    - turnos enteros con un técnico de prueba que rueda de verdad. A 10 m/s son impecables con combo ×3; a 4 m/s hay 18 vencidas en 10 turnos (0 con «Sin prisa»); quieto, el relevo llega a los 363 s;
    - en `EnCiclaArcade`: el panel, ✕, el otro panel, el camión con el modelo que se rehace y el guardado;
  - `encicla-arcade.mjs`, `comentarios-tragados.mjs` y `sintaxis-juego.mjs` (152 módulos), en verde;
  - en el navegador: RESULTADO-NAVEGADOR.
- **Falta:** el Anfitrión, el Mecánico (con el panel de Antigravity), la Bodega y el Supervisor de EnCicla; las novedades del día en el mundo; los buses alimentadores de El Metro.
## 7-dic-2026 · Auxiliar de Eón · tres zonas de empalmes del valle
- Tres sectores centrales de puertas del índice y halos disjuntos: 27 sectores, 275 nodos y 366 tramos sumados por zona; 28 nodos centrales clasificados, 10 empalmes, 7 candidatos pendientes, 3 bajo relieve (Berrío 1, Palmas 2). Palmas n35lsl4w3s: −63,49 cm de margen y 98,71% enterrado. Rionegro 1 candidato. CLI --zonas, --pruebas ampliado y veto de halo incompleto; cálculo V8 sobre fuentes reales en cada zona y 4 regresiones puras de agregación/ausencia/contraejemplo. Node y CI nuevos pendientes. Sin tocar mundo ni motor.

— Auxiliar de Eón

## 7-dic-2026 · Auxiliar de Eón · auditoría local de empalmes del valle
- 9 sectores, 183 nodos y 258 tramos decodificados; 16 nodos en V57_103, 5 empalmes evaluados. Cuatro candidatos pendientes sin enterramiento/huellas ni falta de cobertura XZ detectados, Berrío permanece vetado por relieve. 11 nodos fuera de filtro (7 grado, 2 otras redes, 2 tipo/nivel). CLI por sector central con halo obligatorio, clasificación y regresión territorial en pruebas/todo.mjs. Cálculo exacto con fuentes recuperadas en V8, Node/CI nuevos pendientes. No es exhaustivo del valle ni autoriza modificaciones. Sin tocar motor/mundo.

— Auxiliar de Eón

## 7-dic-2026 · Auxiliar de Eón · cobertura continua del empalme y física XZ
- Intersección geométrica del triángulo con la malla de relieve: área total 0,0159006305 m², enterrada 0,0044964857 m² (28,28%), margen −1,832 a +9,782 cm; una pieza de terreno, cobertura completa dentro de tolerancia. Cápsulas de Mundo.superficie ya cubren XZ por convexidad de discos de extremos, radio 3,52 m y margen radial 2 cm. No confundir cobertura con altura física. No elevar parche aislado ni tocar colisiones. 17 pruebas puras y regresión territorial exacta V8 aprobadas; CI nueva pendiente. Motor/mundo intactos.

— Auxiliar de Eón

## 7-dic-2026 · Auxiliar de Eón · empalme exterior mínimo de Berrío
- Dos tapas casi rectas (desviación 0.148741°): triángulo exterior 0.01590063 m², abertura 0.009086 m, sin intersección de huellas en dos sectores. Ensayo cruzado con herramientas #130 (9584028) recupera las 161 incidencias de 18 combinaciones locales a 1,25 cm; no se cambia ruta. Relieve exacto en vértices revela margen mínimo -1.832 cm: el parche no se autoriza. 11 pruebas puras y cálculo territorial exacto V8 aprobados; prueba territorial agregada a pruebas/todo.mjs. CI nueva pendiente. Sin editar motor/mundo.

— Auxiliar de Eón

## 7-dic-2026 · Auxiliar de Eón · rasante y huella de Berrío (diagnóstico)
- Desde 0.30.0: el disco hipotético de #130 no debe aplicarse. Rasantes coinciden en nodo (~0,2 mm), pero el plano difiere hasta 25,6 cm a estación 4,1 m e intersecta en XZ una huella de edificio. CLI independiente y cinco pruebas puras V8 aprobadas; cálculo con sectores reales. Falta validar terreno y empalme recortado. #130 listo para revisión, sin fusionar; no activar curvas.

— Auxiliar de Eón
## 7-dic-2026 · Relevo 8-dic (Revisión visual de Run City 0.30.0 + arreglos CSS) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Qué cambió:** revisión visual real en Chromium (`412 × 860` y `860 × 412`) de lo nuevo de la 0.30.0 (`docs/RELEVO-8DIC.md` § 2 y § 4) + corrección inmediata de los 4 hallazgos de interfaz/CSS encontrados:
  - `docs/revisiones/2026-12-07-gemini-revision-visual-030.md` + 16 capturas de evidencia antes/después en `docs/revisiones/img-2026-12-07-030/` cubriendo **Sala de Control**, **Puesto de Control**, **Campus universitario · Laureles**, **Estadio · Niquía** y **Miradores del valle**;
  - `juego/estilos.css`: `#contemplar` (Miradores) pasa a columna flex con `.ct-datos` desplazable y botones siempre fijos (corrige el recorte total de los 4 botones a `bottom = 442 px` en `860 × 412`, V‑1), corte 2×2 ampliado de `400 px` a `440 px` (corrige el desborde de `🌅 Atardecer` en `412 × 860`, V‑2) y `#aviso` vertical bajado a `+276px` para no pisar el radar `#gps-mini` (V‑3);
  - `comun/ui/{monitoreo-encicla,puesto-control-metro,mecanico-encicla,bodega-encicla}.css`: reemplazadas 11 declaraciones inválidas `font: 800 ... inherit` por propiedades tipográficas explícitas (restaura peso negrita en todos los botones) y `.pc-grid` cambiado a `auto-fit` en horizontal `860 × 412` para que `Empalme Bello` aproveche el ancho completo (V‑4).
- **Qué se probó:** `node juego/pruebas/todo.mjs --sin-navegador`, todas las suites de paneles 2D (`monitoreo`, `puesto-control`, `mecanico`, `bodega`, `anfitrion`, `metrocable`, `supervisor`), `hitos-fidelidad-valle.mjs`, `ronda-6dic-contenido.mjs`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs` y `traer-motor.mjs --comprobar` en verde; re-verificación visual en Chromium confirmando `0` recortes, `0` desborde interno en `#contemplar` (`412 × 860` y `860 × 412`) y `fontWeight: 800` en botones de Sala y Puesto de Control.
- **Qué falta:** revisión y unión de Claude A a `main`, y evaluar en la siguiente pasada 3D los hallazgos documentados V‑5 (vegetación/suelo pisable en `Estadio · Niquía`), V‑6 (`zocalo_m` para miradores en ladera) y V‑7 (`D‑6` y escala `1.3×` en `#oficio`); el arte de tienda espera decisión del autor sobre P‑11.
## 7-dic-2026 · Relevo 8-dic (Paraderos 3D de bus + guiones completos de Gómez y Rosalba) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Qué cambió:** paquete aditivo para desbloquear el modo de buses y completar los diálogos de todos los oficios nuevos de EnCicla 3D y El Metro 3D (`coord/buzon/20261207-0600-claude-a-lo-de-gemini-y-eon.md`):
  - `comun/modelos/paradero-bus.js`: `paraderoAlimentador()` (288 tris, 2,8 × 7,2 × 3,06 m) y `estacionCorredor()` (588 tris, 4,8 × 14,11 × 4,2 m, andén a 0,90 m con 2 bahías y acceso escalonado), en cajas cerradas apoyadas en `y >= 0`, con luminarias nocturnas emisivas, sin marcas ajenas y listas para emparejar con `busAlimentador` (#145);
  - `contenido/encicla/guion.json`: +18 líneas de Gómez (`encicla_tec_*`, `encicla_bal_*`, `encicla_anf_*`, `encicla_mec_*`, `encicla_bod_*`, `encicla_sup_*`; total 43) sin modificar las 25 existentes;
  - `contenido/metro/guion.json`: +8 líneas de Rosalba (`metro_bus_01..04` y `metro_cab_01..04`; total 31) sin modificar las 23 existentes;
  - `pruebas/paradero-bus-3d.mjs`: verificación de geometría, `minY = 0`, normales, emisivos, presupuesto móvil y guiones ampliados.
- **Qué se probó:** `node pruebas/paradero-bus-3d.mjs`, `node pruebas/bus-alimentador-3d.mjs`, `node pruebas/ronda-6dic-contenido.mjs`, `node pruebas/comentarios-tragados.mjs`, `node pruebas/sintaxis-juego.mjs` y `node herramientas/traer-motor.mjs --comprobar` en verde; inspección visual 3D en Chromium WebGL (`THREE.FrontSide`) emparejando ambos paraderos con los buses alimentador y corredor con puertas abiertas (corregidos los antepechos de la escalera hasta `y = 0`).
- **Qué falta:** revisión y unión de Claude A a `main` y enlace de los modelos y diálogos en los modos jugables de Claude B.
## 7-dic-2026 · Relevo 8-dic (El Metro 3D: 5 rutas reales de buses del valle y simulador puro ConducirBus) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Qué cambió:** para destrabar el modo 🔴 «Buses» (Corredores troncales y Alimentadores) de El Metro 3D sin conflictos con `principal.js`, `oficios.js`, `guardado.js` ni las PRs abiertas (`#152`–`#155`):
  - `herramientas/rutas-buses.mjs` (con `--comprobar`): traza con el GPS común del motor (`motor/src/mundo/gps.js`) sobre `mundo/valle/ciudad/red-gps.json` y el relieve real de los sectores **5 rutas urbanas del Valle de Aburrá** en `contenido/metro/rutas-buses.json` (`77 KB`, `0` puntos sin altura): `C1` Corredor Troncal 1 (Belén — Aranjuez, `10 283 m`), `C2` Corredor Troncal 2 (Laureles — Centro, `5 173 m`), `A1` Alimentador Suroriental (El Poblado, `5 501 m`, `+169/-150 m`), `A2` Alimentador Sur (Envigado — Sabaneta, `5 873 m`) y `A3` Alimentador Norte (Bello — Niquía, `5 215 m`), cada una con 5 paradas reales, transbordos al Metro y `rumbo_rad` tangente a la vía para alinear `paraderoAlimentador` y `estacionCorredor`;
  - `juego/src/modos/rutas-buses.js` (`ConducirBus`, `acelBusDe`, `notaParadaBus`, `tiempoReferenciaBus`, `muestrearRuta`, `estadoSemaforo`): motor de simulación pura siguiendo `run-city-simulacion` (muescas `A1..A4 / N / F1..F4 / EM`, gravedad real en lomas con retención en pendiente, límite urbano `50/40 km/h` con limitador electrónico, bahía de `12 m`, enclavamiento de puertas `5 s`, semáforos deterministas, «Sin prisa», pausa real y `punto()` listo para la ranura `paseo` junto a `busAlimentador`);
  - `pruebas/rutas-buses.mjs`: verificación honesta y determinista sin teletransportes.
- **Qué se probó:** `node pruebas/rutas-buses.mjs` (`C2`: precisión 91 %, puntualidad 90 %, comodidad 100 %, nota 95, `+38` créditos; `A1` en lomas: precisión 100 %, puntualidad 90 %, comodidad 100 %, nota 98, `+39` créditos; conductor imprudente penalizado a nota `10` con `0/4` servidas y `3` infracciones; pausa real, enclavamiento de puertas y `--comprobar` en verde), `node pruebas/comentarios-tragados.mjs`, `node pruebas/sintaxis-juego.mjs` (`158` módulos) y `node herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión y unión de Claude A a `main`, y enlace visual en la ranura `paseo` de `principal.js` con `busAlimentador` y `paraderoAlimentador`/`estacionCorredor` por Claude B o Codex.
## 7-dic-2026 · El Metro: Metrocable «Arma la línea»
- Se conecta al menú de pausa de El Metro 3D el panel de Antigravity, con tres laderas y un reto didáctico de apoyos, presupuesto y cabinas. Sus cifras son reglas del juego, no un diseño de ingeniería real.
- El evaluador compara el despeje sin redondearlo hacia arriba, para que 7,98 m no cumpla el mínimo de 8 m. Aprobar una ladera por primera vez entrega 40 créditos, guardados de inmediato, y repetirla no vuelve a pagarlos. La pausa bloquea las acciones y salir pide confirmación.
- La prueba de lógica recorre las tres laderas, pausa, rechazos, recompensa única y persistencia. En Chromium táctil (412 × 860 y 860 × 412), con toques reales y sin capturas: acceso desde la pausa, pausa de la obra, las tres laderas, premio guardado, recarga, repetición sin premio y salida. Se corrigieron dos esperas de la prueba: el CSS y el índice del corredor. La prueba física en celular sigue pendiente. — Eón
## 7-dic-2026 · Relevo 8-dic (4 simuladores puros de oficios de EnCicla 3D: Anfitrión, Mecánico, Bodega y Supervisor) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Qué cambió:** cuatro módulos de simulación pura y determinista (sin DOM ni Three.js, con azar con semilla e interfaz uniforme `paso(dt)`, `accion(ev)`, `vista()`, `resumen()`) para acelerar la integración de Claude B y Codex en `oficios.js` sin conflictos con `principal.js`, `oficios.js` ni `guardado.js`:
  - `juego/src/modos/anfitrion-estacion.js` (`AnfitrionEstacion` <-> `comun/ui/anfitrion-encicla.js`);
  - `juego/src/modos/taller-mecanico.js` (`TallerMecanico` <-> `comun/ui/mecanico-encicla.js`);
  - `juego/src/modos/bodega-repuestos.js` (`BodegaRepuestos` <-> `comun/ui/bodega-encicla.js`);
  - `juego/src/modos/supervisor-turno.js` (`SupervisorTurno` <-> `comun/ui/supervisor-encicla.js`, compatible con `contenido/encicla/novedades.json` y encadenado real mediante `registrarResultadoOficio`);
  - `pruebas/oficios-encicla-simulacion.mjs`: verificación honesta de juego activo vs quieto/erróneo, pausa real, `Sin prisa` (`factorPlazo`), camión de balance, herramientas, descarte con combos `×1..×4` y render HTML limpio sin `NaN` ni nombres de IA.
- **Qué se probó:** `node pruebas/oficios-encicla-simulacion.mjs`, `node pruebas/comentarios-tragados.mjs`, `node pruebas/sintaxis-juego.mjs` (`161` módulos) y `node herramientas/traer-motor.mjs --comprobar` en verde; se ajustó la cadencia de llegada al vaciar la fila en `AnfitrionEstacion` (`1,8 s`) para mantener el premio de Hojas equilibrado con el resto de EnCicla 3D.
- **Qué falta:** revisión y unión de Claude A a `main`, y enlace fino en `oficios.js` / `principal.js` por Claude B o Codex una vez se una la PR #153.
## 7-dic-2026 · EnCicla 3D · Apoyo: prueba del inicio en el navegador — Eón
- Una partida nueva empieza en Parque Berrío; la prueba entra a Apoyo con toques, sin alterar posición ni progreso, y comprueba que no hubo traslado.
- Verifica estaciones, balizas, GPS y HUD, pedaleo con teclado, reloj, pausa, reanudación y salida, sin errores de página ni recursos ausentes. Se ejecutó en Chromium con pantalla táctil de 412 × 860.
- Se agrega al flujo de pruebas del juego. Sigue pendiente recorrer y abrir todas las estaciones, verificar premio y persistencia de un turno completo con controles reales.
- Las pruebas rápidas del juego pasaron. La prueba general y las verificaciones automáticas se informan en el PR.

## 7-dic-2026 · Run City 0.30.0 «Desde el cerro» · Claude A: el rendimiento medido, la fidelidad del valle y la ronda del 6‑dic integrada
- **El autor:** «continúa» y, el 7‑dic, «Ahora sí necesito que todos los juegos queden completos y profesionales». La ronda del 6‑dic en la noche (`docs/RONDA-6DIC-NOCHE.md`, § 8.3) le dio a Claude A el rendimiento del § 6, la fidelidad del § 5 y unir los PR de la ronda.
- **1. El rendimiento, medido antes y después** (`docs/informes/2026-12-06-rendimiento-valle.md`, con las herramientas `herramientas/medir-cuadro-valle.mjs` y `herramientas/costo-capas-valle.mjs`):
  - **a dónde se va el cuadro:** el juego gasta unos 10 ms por cuadro en JavaScript; lo demás es pintar píxeles. Con la mitad de los píxeles, Bello baja de 550 a 300 ms (CPU 4×, SwiftShader);
  - **la resolución dinámica viene encendida** con la calidad «Automática», la de siempre (M‑15). Baja los píxeles del 3D cuando el celular no alcanza, nunca los del HUD, y tiene memoria contra el vaivén;
  - **los edificios, por una cara** (V2): de cerca, el cuadro baja un 11 % en el Centro y un 16 % en Bello; desde la maqueta queda igual. Lo abierto (el alero, el pretil, las barandas, lo abierto de los modelos) lleva su cara de atrás, y la sombra sigue de dos caras (M‑16). Se compararon cuatro variantes en dos rondas alternadas;
  - **el descarte del corte, solo donde corta,** y **la textura de la luz de las ventanas, solo cuando hay luz** (V5):
    - los sectores que la cámara no puede cortar usan materiales sin `discard` (los «lejos»): en la prueba de humo, de día en Bello, quedaron con el descarte 3 de 26 mallas;
    - la textura de la luz de las ventanas se quita cuando su intensidad llega a 0. De día pasa en 5 de las 15 zonas, Bello entre ellas;
    - contra la V2, de cerca, −8 % en el Centro y en Bello; en la maqueta, −13 % en el Centro y ruido en Bello;
  - **en total, de cerca:** el cuadro baja un 19 % en el Centro (367 → 299 ms) y un 23 % en Bello (408 → 316 ms); el p95, un 16 y un 11 %. Desde la maqueta, −13 % en el Centro; en Bello no cambia más allá del ruido;
  - **un arreglo de paso:** lo que se arma con `materialPlano` (los hitos, los puentes, el decorado) había perdido su luz propia dentro de `conCorte`: las ventanas y los focos de los modelos no brillaban de noche. Ahora brillan.
- **2. La fidelidad del valle, por la tubería** (§ 5 de la ronda):
  - **los datos:** `mundo/tuberia/valle/fidelidad.py` saca 93 lugares con su polígono y su fuente a `mundo/valle/fidelidad/lugares.json`: 20 miradores, 16 skateparks, 44 campus y 13 estadios (OpenStreetMap por Overture, ODbL; y Overture Places, CDLA Permissive 2.0);
  - **en el valle:** `node herramientas/hitos-valle.mjs` pone 38 en `contenido/run-city/hitos-valle.json`. Cada uno va en el espacio libre más cercano a su sitio, sin pisar edificios, calzadas ni otra pieza, y cerca de una vía:
    - 12 miradores: los 6 de los cerros tutelares (La Virgen, Las Tres Cruces, El Picacho, El Volador, La Asomadera y Pan de Azúcar), en la cima o lo más cerca que se pueda, y 6 de barrio;
    - 7 skateparks;
    - 18 campus: los de 1,5 ha o más que caben, dentro de su lote;
    - 1 estadio: el de Niquía, del tamaño de su polígono al 70 %;
  - **los nombres** son el tipo y el barrio, sin marcas («Campus universitario · Laureles», «Estadio · Niquía»). Los cerros van por su nombre. El nombre del dato queda en `dato` y el juego no lo muestra (D‑6);
  - **el estadio abierto** es un modelo nuevo (`estadio_abierto`, en `comun/modelos/hitos-valle.js`): la cancha de 105 × 68 m si cabe, la pista, dos tribunas, la cubierta, el cerramiento y cuatro torres de luz. Los miradores de los cerros y los campus son los modelos de Gemini (#138);
  - **el zócalo** (7‑dic): apoyado en lo más bajo de su huella, el estadio quedaba tapado entero por la ladera. Ahora el estadio, los campus y los skateparks se apoyan en lo más alto. Los sostiene un zócalo de piedra (`zocalo_m`, que dibuja `juego/src/mundo.js`), y antes buscan cerca un sitio parejo. El estadio queda sobre un muro de 17 m: el relieve de los datos sube y baja 16 m dentro de su lote (D‑11);
  - **no se pusieron:**
    - 6 estadios cuyo lote ocupan edificios de los datos, casi siempre sus tribunas: el estadio ya está;
    - 2 estadios que quedan fuera de los sectores. Del resto, el Atanasio Girardot ya tiene su modelo, y la pista de BMX, la de patinaje y el velódromo no son estadios;
    - 8 lugares sin sitio libre (2 miradores, 3 skateparks y 3 campus);
  - **las pruebas:** `pruebas/hitos-fidelidad-valle.mjs` (los modelos a escala, el presupuesto de triángulos y que ninguno se hunda bajo su base) y `node herramientas/hitos-valle.mjs --comprobar`.
- **3. Lo que se unió** (en la rama de Claude A y un solo PR):
  - **el #126 de Claude B, entero** (hasta `496b5c7`, la silueta en el paquete): Maquinista, Miradores y el Puesto de Control en El Metro 3D; Préstamo, Bajada de Las Palmas, Apoyo y la Sala de Control en EnCicla 3D (`juego/src/modos/oficios.js`, `sala-control.js` y `puesto-control.js`); el valle de lejos; y las 124 estaciones del EnCicla original. Lo que Claude B suba después llega en un PR nuevo;
  - **de Gemini:** #131 y #134 (el arte de la tienda), #132 (la propuesta de guion de Turno Cero), #133 (el pulido de las ediciones y 🔊 Leer en sus misiones), #135 (🔊 Leer en las postales de Guatapé y el kit de pruebas con personas), #136 (las fuentes de los miradores, los guiones de los modos nuevos y las novedades de EnCicla), #137 (el tráiler), #138 (los modelos de la fidelidad), #139 (la auditoría de los paneles y la privacidad de las ediciones), #140 y #141 (los paneles de Monitoreo y del Puesto de Control), #142 (el camión de Las Bicis), #143 (el panel del Mecánico), #144 (el de la Bodega), #145 (el bus alimentador), #146 (el panel del Anfitrión), #147 (Metrocable · Arma la línea) y #148 (el panel del Supervisor). Los paneles del #143 al #148 están probados, pero todavía sin la lógica del juego: esa la pone Claude B;
  - **del Auxiliar de Eón:** #128 (el ciclo inicial de los semáforos con desfase negativo). El #130 es un borrador y no se unió;
  - **el choque de `juego/src/edicion.js`** (#133 contra el #126): quedan las dos cosas, el botón 🔊 Leer de Gemini y la regla de Claude B de que una misión con meta medible se cumple sola.
- **4. El motor 5.7.1** (motorcity #77): la silueta con los colores de su ciudad, de Claude B. Run City no cambia: sin `tintas` ni `colores`, su silueta sale igual. `node herramientas/traer-motor.mjs --comprobar`, en verde.
- **5. La versión:** 0.30.0 «Desde el cerro», con el versionCode 300.
- **6. Lo que revisaron Gemini y el Auxiliar de Eón, ya en el juego** (el autor, 7‑dic: «ten en cuenta lo que hicieron chat gpt y antigravity»):
  - **los dos datos de los Miradores que Gemini marcó** (#136, `contenido/metro/miradores-fuentes.json`), comprobados otra vez antes de cambiarlos:
    - Envigado quedó por fuera del Área Metropolitana en 1983 y volvió en 2016, por consulta popular (la Registraduría y la prensa de julio de 2016);
    - el cacique Nutibara gobernaba en el occidente antioqueño y no en el valle, y el Pueblito Paisa (1978) se armó con materiales del viejo El Peñol;
    - el dato de las Tres Cruces queda como estaba: es cierto, y la propuesta todavía no tiene una fuente primaria;
    - `pruebas/ronda-6dic-contenido.mjs` comprueba ahora que el texto corregido está en el juego y el viejo ya no;
  - **los hallazgos de interfaz U‑1 a U‑5** de su revisión (`docs/revisiones/2026-12-06-gemini-ronda-noche-modos.md`). Se midieron antes y después en Chromium, a 412 × 860, 360 × 740, 860 × 412 y 740 × 360, con la interfaz al 100 y al 130 %:
    - U‑1: el tablero del Maquinista tapaba el «Mapa» y el avance automático, y al 130 % también la pausa, la cámara, el freno y la misión. En la cabina se apartan la misión, el «Mapa», el avance automático, el cambio de vehículo, correr y saltar, como en las carreras. El tablero se corre con la escala de la interfaz para no tapar la barra de arriba ni el botón de las puertas. Antes había choques en 5 de las 8 medidas; después, en ninguna;
    - U‑2: a 360 px, «Siguiente ▶» y «🌅 Atardecer» recortaban su texto. En pantallas angostas, los cuatro botones van de a dos;
    - U‑3: los botones del tablero pasan de 46 a 49 px, y la muesca gana contraste;
    - U‑4: los tramos de la Bajada de Las Palmas pasan de 44 a 48 px, como los demás botones;
    - U‑5: «🔊» en la tarjeta de los Miradores lee el nombre y los dos datos (A‑9). Solo se ve si el equipo tiene voz, y se calla al cambiar de vista o al salir;
  - **la silueta en el paquete:** Gemini avisó en el #126 que `herramientas/construir-orbe.mjs` rechazaba la silueta del valle (0,4 MB), y por eso la CI del #149 estaba en rojo. Claude B le dio su propio tope, de 512 KB, y se unió su commit;
  - **del Auxiliar de Eón:** el #128 ya estaba unido. El #130 (el diagnóstico de las curvas sobre la cinta vial y su altura) sigue en borrador y se revisa cuando salga de borrador;
  - **queda para Claude B** (su aviso del 7‑dic, `coord/buzon/20261207-0536-claude-b-ci-silueta.md`): las líneas de Gómez y Rosalba que escribió Gemini para el Préstamo, Las Palmas, el Apoyo, el Maquinista y los Miradores.
- **Se probó:**
  - `node juego/pruebas/todo.mjs` con el navegador, en verde: 84 pruebas, del contenido a El Metro en Chromium, a 412 × 860, con toques y teclas reales y sin teletransportes;
  - lo último de Claude B (el Puesto de Control) se probó encima, en otra copia con el mismo código:
    - `node juego/pruebas/todo.mjs --sin-navegador` (60 pruebas) y `node pruebas/todo.mjs` (la copia del motor, los comentarios, la tubería del valle y `hitos-valle --comprobar`), en verde;
    - en Chromium, `puesto-control-navegador.mjs` (un turno entero con 99,1 % de puntualidad), `sala-control-navegador.mjs` (un día entero con 87,9 % de servicio) e `interfaz-nueva.mjs`;
  - las pruebas nuevas: `pruebas/hitos-fidelidad-valle.mjs` y las de los paneles y modelos de Gemini, del #144 al #148;
  - las capturas del estadio, de dos campus y de un skatepark, de cerca y desde la maqueta;
  - la prueba de humo de los materiales lejanos: de día en Bello, 3 de 26 mallas con el descarte y ninguna que lea el mapa emisivo; de noche, 24 lo leen;
  - lo de Gemini: una sonda que mide los choques de la interfaz en las 8 medidas, antes y después; en Chromium, `miradores-maquinista.mjs`, `encicla-arcade-navegador.mjs` e `interfaz-nueva.mjs`; `pruebas/ronda-6dic-contenido.mjs`; y el paquete entero con `node herramientas/construir-orbe.mjs` (6279 archivos, 174,5 MB, con la silueta).
- **Falta** (en `docs/RELEVO-8DIC.md`, § 2):
  - los APK de EnCicla 3D y El Metro 3D (`apks-derivados.yml`). La primera corrida, al unir la 0.30.0, armó EnCicla.apk pero no lo encontró: `construir-edicion.sh` copiaba una salida relativa después de moverse a `herramientas/android/android`. Arreglado el 7‑dic (con su prueba en `juego/pruebas/f5-ediciones.mjs`), se lanza otra vez;
  - la tercera pasada de rendimiento: la sombra a saltos, medida, y el disco del fantasma en la estación Madera de Bello;
  - explanar el terreno bajo las piezas grandes, si el autor lo prefiere al zócalo (D‑11);
  - las estaciones del Metro con el modelo de arco de Gemini, y el coliseo (D‑10);
  - de Claude B: los modos 🔴 que tomó el 7‑dic (Técnico y Balance, el Mecánico, la Bodega, el Anfitrión y el Supervisor, y los buses), las líneas de Gómez y Rosalba en los modos nuevos, y Turno Cero.
- **Firma:** — Claude A

## 7-dic-2026 · sobre Run City 0.29.0 · Claude B: «todos los juegos completos y profesionales» · la Sala de Control de EnCicla y el Puesto de Control de El Metro (Run-City #126)
- **El autor (7‑dic):** «Ahora sí necesito que todos los juegos queden completos y profesionales», y después «continúa». Tomé lo 🔴 de la matriz (`docs/RONDA-6DIC-NOCHE.md` § 2) que la ronda le había dado a Codex y que no llegó (aviso en `coord/buzon/20261207-0011-claude-b-completos-y-profesionales.md`).
- **1. EnCicla 3D · la Sala de Control** (el «Monitoreo» del original), sobre el panel de Antigravity (`comun/ui/monitoreo-encicla.js`):
  - la simulación es `juego/src/modos/sala-control.js`, un módulo puro: un día de 5:30 a 22:00 en 4 minutos, con 16 estaciones reales del valle (4 por zona). La gente sale de los barrios en la mañana y de los trabajos y las universidades en la tarde;
  - las órdenes son las del panel: balance con 2 camiones, técnicos para las fallas y abrir las cerradas. La meta es el 75 % de servicio;
  - la novedad del día (`contenido/encicla/novedades.json`, de Antigravity) cambia la demanda, una por día y la misma para todos;
  - se abre desde «Arcade», con la ficha de Cata y la novedad. Al cerrar el día salen las hojas, el récord y «↻ Otro turno».
- **2. El Metro 3D · el Puesto de Control** (el «Despacho» y «Un día de operación» del original), sobre el panel de Antigravity (`comun/ui/puesto-control-metro.js`):
  - la simulación es `juego/src/modos/puesto-control.js`, un módulo puro. Es el turno de la mañana, de 4:30 a 10:30, en 6 minutos (cada segundo es un minuto). La A, la B y el tranvía tienen cada una su patio, su aguja y su señal;
  - la flota sale a su hora, los refuerzos salen a las 6:00 y vuelven desde las 9:15, y dos trenes reportan una falla y se cambian por el de reserva;
  - el enclavamiento es de verdad:
    - la aguja no se mueve con un tren encima;
    - despachar arma la ruta de salida;
    - después de cada tren, la aguja vuelve sola a Recto;
    - el ATP deja 2 minutos entre trenes;
  - el error es la ruta equivocada, y a la tercera llega el relevo;
  - la meta es el 90 % de puntualidad. Si falta un tren, la gente se acumula en los andenes y la línea se atrasa;
  - se abre desde la portada (junto a la racha de bolsillo, para que la hoja no crezca) y desde la pausa. Rosalba lo cuenta antes y lo comenta al final, con 4 líneas nuevas en `contenido/metro/guion.json` (`metro_pc_01` a `_04`);
  - **un arreglo:** un tren que caía justo en la aguja por redondeo no la tomaba, y el de la falla no entraba nunca al patio. Lo encontró el ajuste de dificultad y ahora lo cubre la prueba.
- **3. El anfitrión común** (`juego/src/modos/oficios.js`): pone el panel 2D encima del valle, que queda inerte detrás y no se dibuja, para gastar menos batería. Además:
  - pinta 4 veces por segundo y nunca con el dedo abajo;
  - conserva el desplazamiento y el foco;
  - Escape y P funcionan, y en el Puesto el 1, el 2 y el 3 cambian de línea;
  - salir pide ✕ dos veces;
  - respeta «Sin prisa».
- **Al panel de Antigravity del Puesto** le añadí dos cosas, sin quitar nada:
  - el botón de un tren que no está listo dice lo que hace el tren («🕓 Sale 04:43», «🔴 Detenido», «→ Patio · aguja en 3 min»);
  - la pestaña de otra línea que pide atención lleva una marca fija en ámbar, sin parpadeo, que también se dice en voz alta.
- **El guardado:** `edicionProg.modos.monitoreo` y `edicionProg.modos.puesto` están en la base, así que un guardado de antes los recibe en ceros.
- **Licencias creativas, en `docs/PREGUNTAS-PENDIENTES.md`:** la M‑13 (la Sala) y la M‑14 (el Puesto).
- **Probado:**
  - `juego/pruebas/sala-control.mjs` y `juego/pruebas/puesto-control.mjs`, en la suite del juego. Prueban días y turnos enteros con el reloj de verdad, en pasos de 0,1 s y sin saltos, y con jugadores de prueba de varias cadencias. En el Puesto, la puntualidad media (3 semillas) por cada cuánto se toca el panel es:

    | Cada | Puntualidad |
    |---|---|
    | 2 s | 97,6 % |
    | 4 s | 94,4 % |
    | 5 s | 84,6 % |
    | 8 s | 28,4 % |
    | Nunca | 0 % |
  - en el navegador, a 412 × 860 táctil y 860 × 412: `sala-control-navegador.mjs` y `puesto-control-navegador.mjs`, sin errores de la página:
    - botones de 44 px o más y nada recortado;
    - la pausa probada por cuadros dibujados;
    - un día y un turno enteros con toques reales, con lo ganado en la billetera y el récord en el guardado;
  - las pruebas de Antigravity de sus dos paneles (`pruebas/monitoreo-encicla-ui.mjs` y `pruebas/puesto-control-metro-ui.mjs`), `pruebas/sintaxis-juego.mjs` y `pruebas/comentarios-tragados.mjs`, en verde.
- **Falta (lo que sigue en mi lista):**
  - EnCicla: Técnico y Balance en el mundo, con el camión de Antigravity;
  - El Metro: los buses;
  - EnCicla: Anfitrión, Mecánico (el panel de Antigravity llegó en `ia/gemini/ronda-6dic-panel-mecanico-encicla`), Bodega y Supervisor;
  - Turno Cero: el GPS común;
  - al final, los links.

## 6-dic-2026 · sobre Run City 0.29.0 · Claude B: la ronda de la noche · El Metro con Maquinista y Miradores, EnCicla con sus modos arcade (Run-City #126)
- **El autor:** que estén todos los modos de los originales en las ediciones 3D; EnCicla, con la vibra de un arcade muy divertido; El Metro, con más simulación y una vibra contemplativa, «como cuando se va a la cima de una montaña»; y «poder lograr ver la ciudad desde diferentes perspectivas». El pedido y la matriz de modos están en `docs/RONDA-6DIC-NOCHE.md`.
- **1. El Metro 3D:**
  - **Maquinista** (`juego/src/modos/maquinista.js`): el Metro (80 km/h) o el tranvía (50 km/h) con la palanca de muescas P1 a P4, N, B1 a B5 y EM. Hay que parar en la marca, abrir las puertas, cumplir el horario y cuidar la comodidad. El turno es de 4 paradas, da Créditos y guarda el récord;
  - **Miradores** (`juego/src/modos/perspectivas.js`): 11 vistas reales del valle, cada una con un dato conocido y otro poco conocido. En los cerros, el ojo sube por encima de lo que tape la vista. Trae la luz (mañana, mediodía, atardecer y noche), «Solo mirar» y el álbum de lo contemplado;
  - **el valle de lejos** (`juego/src/valle-lejano.js` y `mundo/tuberia/valle/silueta.py`): el relieve cada 300 m, el tapete de la ciudad y 4 711 volúmenes altos, en una malla y una llamada de dibujo. La curva del mundo se quita durante la vista con un define por material (`RC_PLANO`).
- **2. EnCicla 3D** (`juego/src/modos/encicla-arcade.js`), desde la portada («Arcade») y desde la pausa:
  - **Préstamo:** renovar la bici de estación en estación, 4 trayectos contra el reloj, con amonestaciones, suspensión y combo hasta ×4;
  - **Bajada de Las Palmas:** contrarreloj del Alto a El Poblado, en cuatro tramos de unos 3 km, con un control cada 450 m, cuenta regresiva y medallas. La ruta sale del GPS y del relieve, calculada una vez (`herramientas/bajada-palmas.mjs`, con `--comprobar`): 11,7 km y 970 m de bajada;
  - **Apoyo:** abrir las estaciones de una zona, tres por turno, rodando contra el reloj;
  - **las estaciones del EnCicla original:** 124 de las 133 están en el valle, cada una en el andén libre más cercano a su punto. Las 9 que no caben son la D‑3.
- **3. Arreglos:**
  - `edicionProg` no estaba en la base del guardado, así que cada recarga empezaba las misiones de nuevo;
  - el diario daba el premio con «Completar» sin cumplir la meta;
  - durante los paseos, la gente de la calle ya no saluda al tren;
  - los modos nuevos se guardan en `edicionProg.modos`, y un guardado viejo carga con la base.
- **4. Las skills** `run-city-arcade`, `run-city-simulacion` y `run-city-contemplacion`, en `.claude/skills/` y su copia en `.agents/skills/`. Las externas quedan fuera del repositorio (`.gitignore`).
- **Licencias creativas, en `docs/PREGUNTAS-PENDIENTES.md`:** la M‑11 (los números de los modos arcade), la M‑12 (el turno de Maquinista), la D‑3 (las 9 estaciones), la D‑4 (el detalle del valle de lejos) y la D‑5 (la vista de Colombia).
- **Probado:**
  - la suite del juego en Node, en verde, con `perspectivas-maquinista.mjs` (un turno entero con la palanca, con las paradas a 0,2 m de la marca) y `encicla-arcade.mjs` (los tres modos, la suspensión, la contrarreloj perdida, «Sin prisa» y el guardado de ida y vuelta);
  - en el navegador, a 412 × 860 táctil: `miradores-maquinista.mjs` y `encicla-arcade-navegador.mjs`. En esta última, el Préstamo sale con destino a 903 m de ruta y 153 s, y en la bajada el bot sigue la ruta y pasa dos controles a 69 km/h de punta, sin errores de la página;
  - `node pruebas/comentarios-tragados.mjs`, en verde.
- **Falta:**
  - el Apoyo en la prueba del navegador (Codex) y la vista de Colombia (Codex, D‑5);
  - en el motor: que la silueta acepte el tinte del `suelo` y la z de la escena, para que `valle-lejano.js` la use en vez de armar su malla. En el borde de lo cargado, los bloques de lejos todavía se ven cuadrados;
  - los modos 🔴 de la matriz (§ 2 de la ronda), uno por uno.
## 6-dic-2026 · Run City (rama `ia/gemini/ronda-6dic-panel-monitoreo-encicla`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): panel 2D «Monitoreo» de EnCicla (Ronda 6-dic § 2.1)
- **Qué cambió:**
  - Cumpliendo la asignación de `docs/RONDA-6DIC-NOCHE.md` § 2.1 («Monitoreo: la sala de control · Antigravity hace el panel y Codex la lógica»), se creó el módulo de interfaz desacoplado `comun/ui/monitoreo-encicla.js`, su hoja de estilos `comun/ui/monitoreo-encicla.css` y la vitrina interactiva offline `docs/arte/vitrina-monitoreo-encicla.html` (0 bytes extra en los APK):
    - 5 estados de estación distinguibles por forma además del color (A‑4): `●` Estable, `▲` Llena, `▼` Vacía, `◆` Falla y `■` Cerrada, con contraste WCAG AA (A‑3).
    - Barra de turno, novedad del día (conectable a `contenido/encicla/novedades.json`), 3 indicadores de campo (`Balance`, `Técnicos`, `Alertas`), filtros de zona (`role="tablist"`), aviso de Gómez con `aria-live="polite"` y tarjetas con ocupación + acción táctil directa (`≥ 48 px`).
    - Controlador `montarMonitoreoEncicla(contenedor, { estadoInicial, alAccion })` con contrato de eventos (`despachar_balance`, `enviar_tecnico`, `abrir_estacion`, `filtrar_zona`, `pausar`, `cerrar`) listo para que Codex conecte la simulación.
  - Se creó la prueba honesta `pruebas/monitoreo-encicla-ui.mjs`.
- **Qué se probó:**
  - Capturas e interacción real en Chromium a `412 × 860`, `860 × 412` y bajo emulación de `deuteranopia` (A‑4): `0` botones `< 44 px`, `0` recortes horizontales, `0` errores y despacho interactivo verificado (`❦ 145 → ❦ 160`).
  - En verde: `pruebas/monitoreo-encicla-ui.mjs`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A y conexión de la lógica de turnos por Codex sobre `montarMonitoreoEncicla`.
## 6-dic-2026 · Run City (rama `ia/gemini/ronda-6dic-panel-puesto-control-metro`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): panel 2D «Puesto de Control (agujas)» de El Metro (Ronda 6-dic § 2.2)
- **Qué cambió:**
  - Complementando el panel 2D de EnCicla (PR #140), se creó el panel 2D ferroviario desacoplado de **El Metro · Puesto de Control (agujas)** para que Codex conecte su lógica de despacho (`docs/RONDA-6DIC-NOCHE.md` § 2.2): `comun/ui/puesto-control-metro.js`, `comun/ui/puesto-control-metro.css` y la vitrina interactiva offline `docs/arte/vitrina-puesto-control-metro.html` (0 bytes extra en los APK):
    - Estética de tablero ferroviario en grafito (`#111920`), verde metro (`#007c53`), ámbar (`#f2b705`) y contraste WCAG AA (A‑3), sin logotipos oficiales ni nombres de IA.
    - Lectura por forma A‑4 para daltonismo: señales (`●` Vía libre, `◆` Precaución, `■` Alto) y agujas (`━` Recto, `⑂` Desvío).
    - Selector de líneas `A`, `B` y `T` (`role="tablist"`), diagrama sinóptico con trenes en estación, controles de agujas/señales y despacho (`≥ 48 px`) y barra en vivo de Rosalba (`aria-live="polite"`).
    - Controlador `montarPuestoControlMetro(contenedor, { estadoInicial, alAccion })` con eventos `cambiar_aguja`, `cambiar_senal`, `despachar_tren`, `seleccionar_linea`, `pausar` y `cerrar`.
  - Se creó la prueba honesta `pruebas/puesto-control-metro-ui.mjs`.
- **Qué se probó:**
  - Capturas e interacción real en Chromium a `412 × 860`, `860 × 412` y bajo emulación de `protanopia` (A‑4): `0` botones `< 44 px`, `0` recortes horizontales, `0` errores, cambio de aguja/señal y despacho verificados (`◈ 85 → ◈ 100`).
  - En verde: `pruebas/puesto-control-metro-ui.mjs`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A y conexión de la simulación de despacho por Codex sobre `montarPuestoControlMetro`.
## 6-dic-2026 · Run City (rama `ia/gemini/ronda-6dic-camion-balance-bicis`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): camión 3D portabicicletas «Las Bicis» para el modo Balance (§ 2.1)
- **Qué cambió:**
  - En `comun/modelos/vehiculos.js` se agregó la función exportada aditiva `camionBicis(bicisCargadas = 6, { separarRuedas = true })` (sin modificar ninguno de los 17 vehículos existentes ni `ESCALA_REAL`), respondiendo al requisito de `docs/RONDA-6DIC-NOCHE.md` § 2.1 («Balance · Necesita el camión de Las Bicis · Claude A»):
    - Cabina blanca con franja azul/verde, parabrisas panorámico, retrovisores, luces delanteras/traseras y baliza ámbar de servicio (sin marcas ni logos ajenos).
    - Plataforma trasera abierta con barandas laterales, rampa trasera plegada con cinta reflectiva, bastidores transversales y **carga dinámica visible de 0 a 8 bicicletas públicas** (2 filas × 4, alternando azul y verde con ruedas, cuadro, manubrio y canasta).
    - 4 ruedas giratorias separables (`ruedas.length === 4`, `minY = 0,000`, `1,94 × 4,78 × 1,93 m` base, `748–2028 tris`).
  - Se creó la prueba honesta `pruebas/camion-bicis-3d.mjs`.
- **Qué se probó:**
  - Inspección visual real en Chromium WebGL (Three.js) en 4 ángulos y cargas (`0`, `6` frente/trasera y `8` bicis, `0` errores).
  - En verde: `pruebas/camion-bicis-3d.mjs`, `juego/pruebas/modelos.mjs`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A al implementar el modo **Balance** en EnCicla 3D.
## 6-dic-2026 · sobre Run City 0.29.0 «Al toque» (Ronda 6‑dic noche § 8.2) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): verificación de miradores, guiones de modos nuevos, novedades de EnCicla y revisión visual del PR #126
- **Qué cambió (las 4 tareas del prompt § 8.2 de `docs/RONDA-6DIC-NOCHE.md`, sin tocar código de `perspectivas.js` ni `motor/`):**
  1. **Fuentes de las 11 vistas (`contenido/metro/miradores-fuentes.json`):** verificadas las 11 vistas de `VISTAS` con fuentes oficiales; detectadas **2 imprecisiones reales** y propuestas sus correcciones sin editar código (`valle`: Envigado ingresó al AMVA el 10‑jul‑2016 por consulta popular; `nutibara`: el cacique Nutibara era catío del occidente antioqueño y el Pueblito Paisa de 1978 usó materiales del viejo El Peñol).
  2. **Líneas de Rosalba y Gómez para modos nuevos:** agregadas 9 líneas de Rosalba en `contenido/metro/guion.json` (`metro_maq_01..05`, `metro_mir_01..04`) y 14 de Gómez en `contenido/encicla/guion.json` (`encicla_pre_01..05`, `encicla_pal_01..05`, `encicla_apo_01..04`), conservando intactas todas las líneas existentes (`metro_01..10` y `encicla_01..11`).
  3. **Novedades del día de EnCicla (`contenido/encicla/novedades.json`):** las 7 novedades (aguacero, día sin carro, pico y placa, partido en el Atanasio, Feria de las Flores, ciclovía dominical y alumbrados) con sus efectos mecánicos y avisos cortos.
  4. **Revisión de interfaz de los modos nuevos (`docs/revisiones/2026-12-06-gemini-ronda-noche-modos.md`):** 5 hallazgos accionables sobre `#tablero-maq`, `#contemplar` y `#panel .ar-tramos` a `412 × 860` y `860 × 412` (más aviso en PR #126 por el fallo de `silueta.json` en `construir-orbe.mjs`).
- **Qué se probó:** nueva prueba `pruebas/ronda-6dic-contenido.mjs`, `juego/pruebas/f5-ediciones.mjs`, `juego/pruebas/contenido.mjs`, `pruebas/comentarios-tragados.mjs` y `herramientas/traer-motor.mjs --comprobar` en verde.
- **Qué falta:** revisión de Claude B e integración por Claude A (aplicando las 2 correcciones de `VISTAS` y preservando entradas de `docs/BITACORA.md`). — **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
## 6-dic-2026 · sobre Run City 0.29.0 «Al toque» · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): paquete gráfico y fichas de tienda F7 para EnCicla y El Metro
- **Qué cambió (`arte/tienda/encicla/`, `arte/tienda/metro/`, 0 bytes extra en las APK / AAB):**
  - **EnCicla:** `arte/tienda/encicla/icono-512.png` (`512 × 512`, PNG 32 bits `RGBA`, `454 KB`, sangrado completo sin texto ni logos oficiales) y `arte/tienda/encicla/grafico-destacado-1024x500.png` (`1024 × 500`, PNG 24 bits `RGB` sin transparencia, `878 KB`, `ENCICLA · VALLE DE ABURRÁ` en español de Colombia).
  - **El Metro:** `arte/tienda/metro/icono-512.png` (`512 × 512`, PNG 32 bits `RGBA`, `447 KB`, sangrado completo sin texto ni logos oficiales) y `arte/tienda/metro/grafico-destacado-1024x500.png` (`1024 × 500`, PNG 24 bits `RGB` sin transparencia, `984 KB`, `EL METRO · VALLE DE ABURRÁ` en español de Colombia).
  - **Fichas de tienda (`es-419`):** `docs/arte/fichas-tienda-derivados.md` con nombre (`≤ 30`), descripción corta (`≤ 80`), descripción completa, privacidad cero datos y clasificación esperada para ambos derivados.
  - **Prueba honesta:** `pruebas/arte-tienda-derivados.mjs` validando IHDR, profundidad/tipo de color (`RGBA` / `RGB` sin alfa), peso `≤ 1 MB`, longitudes de ficha y cero nombres de IA.
- **Qué se probó:** `node pruebas/arte-tienda-derivados.mjs`, `node pruebas/comentarios-tragados.mjs`, `node herramientas/traer-motor.mjs --comprobar` e inspección visual de los 4 PNG finales.
- **Qué falta:** revisión e integración por Claude A (enlazar `pruebas/arte-tienda-derivados.mjs` en `pruebas/todo.mjs` junto con PR #131 y preservar entradas de `docs/BITACORA.md`) y OK del autor a ambos íconos. — **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
## 6-dic-2026 · sobre Run City 0.29.0 «Al toque» (F7 § 2.7) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): guion de tráiler y estudio HTML5/WebM offline para Google Play
- **Qué cambió (cierra el último encargo opcional de Gemini en `docs/F7-PULIR-Y-PUBLICAR.md` § 2.7 y § 5, 0 bytes añadidos a las APK):**
  - `docs/arte/guion-trailer-f7.md`: guion completo del tráiler `16:9` de **Run City** (30 s, 5 escenas, cero marcas ajenas) más cápsulas de 20 s para **EnCicla** y **El Metro** y lista de chequeo para YouTube / Play Console.
  - `herramientas/trailer-tienda.html`: estudio interactivo 100 % offline en HTML5 + Canvas `1280 × 720` (30 fps) + `MediaRecorder` que carga las piezas de `arte/tienda/` (con respaldo vectorial editorial), permite alternar entre Run City, EnCicla y El Metro y descarga el `.webm` en 1 clic sin instalar dependencias.
  - `pruebas/trailer-tienda.mjs`: prueba honesta verificando contenido offline, botones `≥ 48 px`, cero marcas ajenas en el tráiler de Run City y cero nombres de IA.
- **Qué se probó:** `node pruebas/trailer-tienda.mjs`, `node pruebas/comentarios-tragados.mjs`, `node herramientas/traer-motor.mjs --comprobar` y captura visual de `herramientas/trailer-tienda.html` a `1280 × 720` en Chromium.
- **Qué falta:** revisión e integración por Claude A (preservando entradas de `docs/BITACORA.md` de los demás PRs abiertos) y subida opcional a YouTube por el autor. — **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
## 6-dic-2026 · Run City (rama `ia/gemini/f7-auditoria-paneles-guatape-y-privacidad-derivados`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): auditoría visual en vivo (paneles, escala 1,3× y Guatapé) y privacidad F7 de EnCicla y El Metro
- **Qué cambió:**
  - Se creó el informe de auditoría real en Chromium WebGL `docs/revisiones/2026-12-06-gemini-paneles-escala13-y-guatape.md` (sobre `0.29.0` `ba5576cf` a `412 × 860`, `860 × 412`, `escalaUi = 1.3`, `?mundo=guatape` y `privacidad.html` claro/oscuro) documentando **6 hallazgos reproducibles con parches quirúrgicos** sin chocar con los PR abiertos (#131, #133, #135):
    - **H‑1:** `abrirPanel()` (`juego/src/hud.js`) no reinicia `.tarjeta.scrollTop = 0`, ocultando `Seguir`/`Ajustes` en Pausa y las pestañas del Mapa tras desplazarse en Ajustes.
    - **H‑2:** la billetera de 3 monedas en Guatapé/Valle (`412 × 860` escala `1,0×`) choca con `#b-perspectiva`.
    - **H‑3:** recorte de texto en los `<select>` de `Manejo` y `Palanca` en Ajustes (`1,0×` y `1,3×`).
    - **H‑4:** las barras de `VELOCIDAD`/`MANEJO` del Garaje colapsan a `2–6 px` en `escalaUi = 1.3`.
    - **H‑5 y H‑6:** portada a `escalaUi = 1.3` (tapa cabecera y aprieta `CARRERA`/`HISTORIA`) y en horizontal `860 × 412` (`RACHA DE BOLSILLO` partida a la mitad).
  - Se crearon las políticas de privacidad offline y accesibles `privacidad-encicla.html` y `privacidad-metro.html` (F7 § 2.4, modo claro/oscuro, cero scripts, cero datos personales, `[CORREO DE CONTACTO]`, aviso de obra independiente sin logos oficiales, enlaces de pie táctiles `≥ 44 px`).
  - Se agregó la prueba honesta `pruebas/f7-privacidad-y-auditoria.mjs`.
- **Qué se probó:**
  - Capturas reales en Chromium de todas las pantallas y de `privacidad-encicla.html` y `privacidad-metro.html` en modo claro y oscuro (`0` errores, `scrollWidth === clientWidth`, pie `44 px`).
  - En verde: `pruebas/f7-privacidad-y-auditoria.mjs`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A; tras unir #131/#133/#135, aplicar los parches H‑1 a H‑6 en `hud.js`/`estilos.css` y copiar `privacidad-encicla.html` y `privacidad-metro.html` en `construir-orbe.mjs` junto a `privacidad.html`.
## 6-dic-2026 · Run City (rama `ia/gemini/ronda-6dic-modelos-fidelidad-valle`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): 4 modelos 3D de fidelidad del Valle (§ 5)
- **Qué cambió:**
  - En `comun/modelos/hitos.js` se agregaron 4 entradas aditivas al final de `HITOS` (sin modificar ninguna clave F3/F4 existente ni logos de terceros), respondiendo al inventario de `docs/RONDA-6DIC-NOCHE.md` § 5:
    1. `HITOS.mirador_cerro` (1044 tris · 17,6 × 19,6 × 4,8 m): terraza octagonal en piedra, baranda perimetral continua en acero/madera, balcón panorámico hacia `−Z` con mesa de orientación y binoculares, pérgola sombreada con 2 bancas y 2 faroles (para los 7 cerros tutelares).
    2. `HITOS.campus_universidad` (732 tris · 50,0 × 36,2 × 13,1 m): pabellón universitario público en ladrillo a la vista y concreto, puente académico central con claraboyas en diente de sierra, pórtico sombreado, jardineras y 6 cicloparqueaderos (sin logos).
    3. `HITOS.coliseo_deportivo` (1276 tris · 67,0 × 56,2 × 20,5 m): coliseo cubierto multi-deportivo con cubierta parabólica abovedada, costillas estructurales tangentes, contrafuertes perimetrales, vestíbulo acristalado y 4 mástiles nocturnos (sin logos).
    4. `HITOS.estacion_metro_arco` (1780 tris · 34,0 × 77,8 × 16,7 m): estación elevada de El Transporte Público respetando la convención de ejes de `estacion_transporte` (andén largo a lo largo de `Z`), con cubierta curva abovedada, 5 costillas tangentes, franja táctil amarilla, mezanine central y 2 módulos simétricos de escaleras laterales cubiertas hasta nivel de calle (`minY = 0,00`).
  - Se creó la prueba honesta `pruebas/hitos-fidelidad-valle.mjs` (geometría Three.js, vértices/normales finitos, `minY >= -0,05`, presupuesto móvil y convención de ejes con `estacion_transporte`).
- **Qué se probó:**
  - Inspección visual real en Chromium WebGL (Three.js) con capturas **de cerca** y **de lejos** de los 4 modelos (0 errores); en la primera pasada se detectaron y corrigieron: ménsula inferior de `mirador_cerro` (`minY = 0,00`), pasamanos continuo perimetral, normales exteriores (`+Y`) en las bóvedas y ángulo tangente de las costillas en `coliseo_deportivo` y `estacion_metro_arco`.
  - En verde: `pruebas/hitos-fidelidad-valle.mjs`, `pruebas/valle-arte-f3.mjs`, `juego/pruebas/todo.mjs --sin-navegador`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A cuando Codex entregue `mundo/valle/fidelidad/` para conectar estas 4 piezas en la tubería del valle (sin tocar `juego/src/mundo.js` desde esta rama para respetar la exclusión F6.0).
## 6-dic-2026 · Run City (rama `ia/gemini/ronda-6dic-panel-mecanico-encicla`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): panel 2D «Mecánico» de EnCicla (vista lateral, Ronda 6-dic § 2.1)
- **Qué cambió:**
  - Siguiendo el patrón desacoplado de Monitoreo (#140) y Puesto de Control (#141), se creó la interfaz 2D del minijuego **EnCicla · Mecánico** (`docs/RONDA-6DIC-NOCHE.md` § 2.1: «Rompecabezas de taller en vista lateral · va como minijuego 2D encima del mundo»): `comun/ui/mecanico-encicla.js`, `comun/ui/mecanico-encicla.css` y la vitrina interactiva offline `docs/arte/vitrina-mecanico-encicla.html` (0 bytes extra en los APK):
    - Plano vectorial SVG en vista lateral de bicicleta pública (sin logotipos ajenos ni recursos externos) con marcadores A‑4 sobre 5 piezas diagnosticables (`rueda_del`, `cadena`, `frenos`, `sillin`, `luces`).
    - 3 estados distinguibles por forma y color WCAG AA (A‑3/A‑4): `●` Lista, `▲` Avería, `◆` Ajuste.
    - 4 herramientas táctiles (`role="radiogroup"`, `≥ 48 px`), reloj de turno (compatible con A‑8 «Sin prisa»), racha, Hojas, avisos de Gómez (`aria-live="polite"`) y controlador `montarMecanicoEncicla(contenedor, { estadoInicial, alAccion })` listo para la lógica de Codex (`seleccionar_herramienta`, `aplicar_en_pieza`, `siguiente_bici`, `pausar`, `cerrar`).
  - Se creó la prueba honesta `pruebas/mecanico-encicla-ui.mjs`.
- **Qué se probó:**
  - Capturas y partida completa real en Chromium a `412 × 860`, `860 × 412` y bajo `tritanopia` (A‑4): reparación de 3 piezas + entrega de bici (`❦ 120 → ❦ 155`), `0` botones `< 44 px`, `0` recortes horizontales y `0` errores.
  - En verde: `pruebas/mecanico-encicla-ui.mjs`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A y conexión del generador de turnos por Codex sobre `montarMecanicoEncicla`.
## 6-dic-2026 · sobre Run City 0.29.0 «Al toque» · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): extensión A‑9 («🔊 Leer») a postales de Guatapé y kit F7 § 4 de pruebas con personas
- **Qué cambió:**
  - **Accesibilidad A‑9 (`juego/src/hud.js`):** añadido botón `48 px` «🔊 Leer» (condicionado a `vozDisponible()`, oculto si el dispositivo no trae voz en español) en las **Postales anfibias de Guatapé** halladas dentro de Historia y en el modal de **Página perdida** recién encontrada (`pagina()`).
  - **Kit F7 § 4 de pruebas con personas (`docs/f7/guia-pruebas-con-personas.md`):** mensaje de invitación listo para enviar a los 12–20 probadores, composición recomendada del grupo (incluyendo Android 16 y TalkBack `A‑7`), guion de 15 min, cuestionario externo anónimo listo para Google Forms (cero datos personales dentro del juego) y plantilla de informe de cierre para Play Console.
  - **Prueba honesta (`pruebas/f7-voz-y-personas.mjs`):** valida la aparición condicional y lectura real de los botones A‑9 en `hud.js` y la integridad de la guía F7 § 4.
- **Qué se probó:** `node pruebas/f7-voz-y-personas.mjs`, `node juego/pruebas/todo.mjs --sin-navegador`, `node pruebas/comentarios-tragados.mjs`, `node pruebas/sintaxis-juego.mjs` y `node herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A (preservando entradas de `docs/BITACORA.md` de los demás PRs abiertos) y ejecución de la prueba cerrada por el autor al abrir Play Console. — **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
## 7-dic-2026 (noche del 6-dic Colombia) · Run City (rama `ia/gemini/ronda-6dic-panel-bodega-encicla`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): panel 2D «Bodega» (clasificar repuestos) de EnCicla listo para `PanelOficio`
- **Qué cambió:**
  - Respondiendo a la hoja de ruta de Claude B (`coord/buzon/20261207-0105-claude-b-sala-y-puesto.md`) y a `docs/RONDA-6DIC-NOCHE.md` § 2.1 («Bodega · Clasificar repuestos · Va como minijuego 2D, igual que el Mecánico»), se creó el panel 2D desacoplado `comun/ui/bodega-encicla.js`, `comun/ui/bodega-encicla.css` y la vitrina jugable offline `docs/arte/vitrina-bodega-encicla.html` (0 bytes extra en los APK):
    - Contrato exacto de `PanelOficio`: `montarBodegaEncicla(contenedor, { estadoInicial, alAccion })` → `{ actualizar(parcial), destruir() }`, con eventos `clasificar_en_caja`, `descartar_pieza`, `pausar` y `cerrar` (`data-accion`, `data-caja`, `data-repuesto`).
    - 4 cajas con formas A‑4 únicas (`●` Rodaje, `▲` Transmisión, `◆` Frenos y dirección, `■` Luces y chasis) + botón dedicado `✕ Enviar a reciclaje / revisión` para repuestos dañados (`≥ 52 px`), ilustraciones vectoriales SVG integradas, cola de próximas piezas, reloj (compatible con A‑8 «Sin prisa»), combo, precisión, Hojas y avisos de Gómez (`aria-live="polite"`).
  - Se creó la prueba honesta `pruebas/bodega-encicla-ui.mjs`.
- **Qué se probó:**
  - Capturas y clasificación real de 3 piezas (2 aptas + 1 dañada a reciclaje) en Chromium a `412 × 860`, `860 × 412` y bajo `deuteranopia` (A‑4): `0` botones `< 44 px`, `0` recortes horizontales y `0` errores.
  - En verde: `pruebas/bodega-encicla-ui.mjs`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A / conexión en `juego/src/modos/oficios.js` por Claude B junto con el Mecánico (#143).
## 7-dic-2026 (noche del 6-dic Colombia) · Run City (rama `ia/gemini/ronda-6dic-bus-alimentador-metro`) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): modelo 3D `busAlimentador` (alimentador y corredor) para El Metro 3D
- **Qué cambió:**
  - En un módulo independiente `comun/modelos/bus-alimentador.js` (cero conflictos con `vehiculos.js` del PR #142) se creó `busAlimentador({ variante, puertasAbiertas, separarRuedas })` para apoyar el siguiente bloque de Claude B («El Metro · los buses alimentadores», `coord/buzon/20261207-0105-claude-b-sala-y-puesto.md`):
    - Dos variantes descriptivas sin logotipos ni marcas ajenas: `'alimentador'` (verde `#007c53` y blanco `#f4faf7`, `7,0 m` base) y `'corredor'` (plata `#eef3f5`, azul `#186db7` y verde, `8,8 m` base).
    - **Puertas dinámicas (`puertasAbiertas`):** al abrir en paradero, despliega las hojas derechas (`+X`) y enciende el vano cálido de abordaje; `4` ruedas giratorias separables (`r = 0,44`, `minY = 0,000`), parabrisas panorámico, tablero rutero LED ámbar (sin texto de marcas), retrovisores y módulo de ventilación en techo.
  - Se creó la prueba honesta `pruebas/bus-alimentador-3d.mjs`.
- **Qué se probó:**
  - Inspección visual real en Chromium WebGL (Three.js) en 4 vistas (`alimentador` cerrado y con puertas abiertas, `corredor` frente/trasera, `0` errores).
  - En verde: `pruebas/bus-alimentador-3d.mjs`, `juego/pruebas/modelos.mjs`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs` y `herramientas/traer-motor.mjs --comprobar`.
- **Qué falta:** revisión e integración por Claude A / uso directo por Claude B al implementar el modo de buses alimentadores en El Metro 3D.
## 6-dic-2026 · Ronda 6-dic noche (EnCicla · Panel 2D «Anfitrión») · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Qué cambió:** panel 2D independiente de **Anfitrión de Estación** para EnCicla (`docs/RONDA-6DIC-NOCHE.md` § 2.1), compatible con `PanelOficio` (`juego/src/modos/oficios.js`):
  - `comun/ui/anfitrion-encicla.js` y `comun/ui/anfitrion-encicla.css`: vista panorámica SVG de la estación con anclajes dinámicos (sin marcas ajenas ni recursos externos), 4 tipos de solicitud con formas A-4 únicas (`●` préstamo, `▲` devolución, `◆` ruta, `■` falla), bloqueo automático con aviso de `pedir_balance` cuando la estación queda vacía o llena, botones `>= 48 px`, contraste WCAG AA (A-3), foco preservado al repintar y diseño adaptable (`412 × 860` vertical y `860 × 412` horizontal);
  - `docs/arte/vitrina-anfitrion-encicla.html`: vitrina interactiva 100 % offline para revisar flujo de atención y accesibilidad;
  - `pruebas/anfitrion-encicla-ui.mjs`: validación de formas A-4, 7 acciones, render panorámico, control vacía/llena, escape XSS, cero nombres de IA y CSS táctil.
- **Qué se probó:** `node pruebas/anfitrion-encicla-ui.mjs`, `node pruebas/comentarios-tragados.mjs`, `node pruebas/sintaxis-juego.mjs` y `node herramientas/traer-motor.mjs --comprobar` en verde; inspección visual real en Chromium (`412 × 860`, `860 × 412` y simulación `protanopia` A-4) confirmando `0` desborde, `0` botones `< 44 px`, `0` recortes, `0` errores, atención interactiva (`❦ 110 -> ❦ 140`, `Atendidos 5 -> 8`) y corrección visual de separación de columnas SVG y peso tipográfico negrita (`800`) en botones.
- **Qué falta:** revisión de Claude A para unir a `main` y enlace del panel dentro del modo jugable «Anfitrión» por Claude B sobre `oficios.js`.
## 6-dic-2026 · Ronda 6-dic noche (El Metro · Panel 2D «Metrocable · Arma la línea») · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Qué cambió:** panel 2D independiente **«Metrocable · Arma la línea»** para El Metro (`docs/RONDA-6DIC-NOCHE.md` § 2.2), compatible con `PanelOficio` (`juego/src/modos/oficios.js`):
  - `comun/ui/metrocable-linea-metro.js` y `comun/ui/metrocable-linea-metro.css`: perfil topográfico SVG de 3 laderas del Valle de Aburrá (*Acevedo → Santo Domingo*, *San Javier → La Aurora*, *Oriente → Villa Sierra*) sin marcas ni recursos externos, evaluador físico honesto (`evaluarLineaMetrocable`) de catenaria, despeje mínimo, vanos, presupuesto (`◈`) y capacidad (`pax/h`), 4 formas A-4 únicas (`▲ ◆ ● ■`) y trazos diferenciados en el cable para daltonismo, botones `>= 48 px`, foco preservado al repintar y diseño adaptable (`412 × 860` y `860 × 412`);
  - `docs/arte/vitrina-metrocable-linea-metro.html`: vitrina interactiva 100 % offline para armar y probar las 3 laderas;
  - `pruebas/metrocable-linea-metro-ui.mjs`: validación de formas A-4, 3 corredores, evaluación física de vanos/presupuesto/capacidad, SVG, escape XSS, cero nombres de IA y CSS táctil.
- **Qué se probó:** `node pruebas/metrocable-linea-metro-ui.mjs`, `node pruebas/comentarios-tragados.mjs`, `node pruebas/sintaxis-juego.mjs` y `node herramientas/traer-motor.mjs --comprobar` en verde; verificación interactiva y visual en Chromium (`412 × 860`, `860 × 412` y simulación `deuteranopia` A-4) confirmando `0` desborde, `0` botones `< 44 px`, `0` recortes, `0` errores, armado completo de línea segura, prueba inaugural (`◈ 180 -> ◈ 220`) y avance a la siguiente ladera.
- **Qué falta:** revisión de Claude A para unir a `main` y enlace del panel dentro de El Metro 3D por Claude B sobre `oficios.js`.
## 6-dic-2026 · Ronda 6-dic noche (EnCicla · Panel 2D «Supervisor») · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Qué cambió:** panel 2D independiente **«Supervisor»** para EnCicla (`docs/RONDA-6DIC-NOCHE.md` § 2.1 — encadena los 5 oficios en un solo turno), compatible con `PanelOficio` (`juego/src/modos/oficios.js`):
  - `comun/ui/supervisor-encicla.js` y `comun/ui/supervisor-encicla.css`: sinóptico SVG de la red operativa (sin marcas ni recursos externos), 5 frentes con formas A-4 únicas (`●` Anfitrión, `▲` Mecánico, `◆` Bodega, `■` Sala de Control, `★` Balance), evaluador de turno (`evaluarTurnoSupervisor`) con ordenamiento por prioridad, visibilidad de la Novedad del día, botón principal encima del pliegue (`abrir_siguiente_urgente` -> `cerrar_turno`), foco preservado al repintar, botones `>= 48 px` y adaptación a `412 × 860` y `860 × 412`;
  - `docs/arte/vitrina-supervisor-encicla.html`: vitrina interactiva 100 % offline para encadenar los 5 frentes y cerrar el turno;
  - `pruebas/supervisor-encicla-ui.mjs`: validación de 5 formas A-4, 6 acciones, priorización de urgencias, cierre de turno, SVG, escape XSS, cero nombres de IA y CSS táctil.
- **Qué se probó:** `node pruebas/supervisor-encicla-ui.mjs`, `node pruebas/comentarios-tragados.mjs`, `node pruebas/sintaxis-juego.mjs` y `node herramientas/traer-motor.mjs --comprobar` en verde; inspección visual e interactiva en Chromium (`412 × 860`, `860 × 412` y simulación `tritanopia` A-4) confirmando `0` desborde, `0` botones `< 44 px`, `0` recortes, `0` errores y cierre completo del turno (`❦ 220 -> ❦ 315`).
- **Qué falta:** revisión de Claude A para unir a `main` y enlace de los suboficios desde `oficios.js` por Claude B.

## 6-dic-2026 · Run City 0.29.0 «Al toque» · Claude A: el GPS común del motor 5.7.0 (F6.0, lo común sube al motor)
- **El autor:** «continúa». Seguir desarrollando los juegos y los motores. La F6.0 de Turno Cero pide subir al motor lo común de Run City, por piezas y cada una con Run City en verde (`docs/F6-TURNO-CERO.md` § 4.1 y § 9). La primera pieza es el GPS.
- **1. El motor 5.7.0** (motorcity #76), traído con `node herramientas/traer-motor.mjs` (motorcity `c755b16`):
  - `motor/src/mundo/gps.js` es el GPS de Run City subido al motor, con lo de Turno Cero que sirve a los dos;
  - **las mismas rutas, punto por punto:** Dijkstra con un montículo que desempata como el de antes (por el orden en que se descubrió cada nodo), que se detiene cuando ya nada puede mejorar la mejor llegada; `cerca()` en una rejilla de 64 m;
  - **medido con la red del valle** (50 440 nodos, 62 554 vías) y 100 rutas iguales: de 268 a 8 ms en promedio, de 579 a 26 ms la peor, y la lista de destinos de 4,4 s a 15 ms. En Manhattan, de 33 a 1,8 ms.
- **2. En el juego:**
  - `juego/src/motor.js` lo exporta: sigue siendo el único archivo del juego que importa de `motor/`;
  - `juego/src/gps.js` lo toma de ahí y arma la red del `red-gps.json` con `RedGPS.desdeArchivo`;
  - `juego/src/gps-red.js` se fue: un GPS, no una copia por juego;
  - `pruebas/gps-orbe.mjs` prueba el del motor. Su CI (`orbe-ii-gps.yml`) también corre si cambia `motor/src/mundo/gps.js` o `juego/src/motor.js`.
- **3. Qué se probó:**
  - `pruebas/gps-orbe.mjs` da la misma salida que con el GPS de antes, con las mismas distancias en Orbe y Orbe II;
  - `node juego/pruebas/todo.mjs --sin-navegador`, en verde;
  - en Chromium: `gps-ii-navegador`, `guatape-mapa`, `radar-carrera`, `ruta1`, `navegador` y `metro`;
  - en el motor, `motor-v6/tests/gps.mjs`: de once cambios a propósito en el GPS, nueve la hacen fallar, y los otros dos dan lo mismo en la práctica.
- **4. Qué falta:**
  - Turno Cero cambia su `gps.js` por el del motor (Claude B, con aviso en el buzón);
  - las siguientes piezas de lo común: la vida y el tráfico principal, el jugador con sus vehículos y el mundo por sectores, cada una con Run City en verde.

## 6-dic-2026 · sobre Run City 0.28.0 · Claude B: Turno Cero, los puentes a su altura real y la otra orilla como silueta (motorcity #74)
- **El autor:** «… por ahora tómate licencias creativas y sigue trabajando». Son la **c**, la **d** y la **e** de la pregunta T‑3.
- **En motorcity, en el #74:**
  - **10 puentes de Manhattan** van a su gálibo real más 3 m (`juegos/turno-cero/tuberia/puentes.py`). El George Washington queda a 67,6 m en el centro del río; los del East River, entre 41,7 y 43,8 m;
  - el tablero hace una curva que en la orilla no pasa del 5 %. Hay 21 rampas que suben con los puentes y no quedan escalones. Las puertas de los 7 puentes quedan en lo alto;
  - **la otra orilla** va como silueta lejana en el índice: el relieve cada 80 m y 1 045 bloques, con las torres una por una. El motor ahora acepta `tintas` y `colores` en la silueta.
- **Aquí:** el plano de la F6 y las preguntas pendientes, al día. La T‑3 suma la **e**: los tres puentes del río Harlem quedan más bajos de lo real, por los datos.
- **Run City no cambia:** sin `tintas` ni `colores`, la silueta de Orbe sale igual, así que el motor de aquí no hace falta traerlo por esto.
- **Probado:**
  - la prueba de los tableros y la de la silueta, en verde;
  - la isla craqueada dos veces da los mismos bytes;
  - `orbe.py` valida los 1 045 sectores.
- **Falta:** la escena en el navegador, cuando el autor diga «probemos».

## 6-dic-2026 · sobre Run City 0.28.0 · Auxiliar de Eón: ciclo de semáforos con desfase negativo
- Se confirmó que `%` en JavaScript puede devolver un resto negativo al empezar la partida; `faseCruce(0, [-0.5, 0])` daba verde en lugar de rojo. Se normaliza el resto sin cambiar los 5 s de verde, 1,5 s de ámbar ni 5,9 s de rojo. Carros y luces conservan la regla compartida.
- Se sustituye la comparación con la fórmula defectuosa por un oráculo de módulo matemático en `contraste-y-formas.mjs`, incluyendo 872 casos en dos ciclos, cinco límites/desfases y ocho ciclos completos. En una prueba aislada de Node 22 el original falló y la propuesta pasó; no se ejecutaron la batería completa, el navegador ni un teléfono (el entorno no pudo clonar GitHub).
- No se habilitan curvas, no se toca `motor/`, no se cambia la versión ni el guardado. El #117 ya está integrado; la geometría y la seguridad de curvas siguen pendientes. CI del PR pendiente; Claude A decide integración y próxima versión. El #126 de Claude B comparte la bitácora: preservar ambas entradas al integrar.

— Auxiliar de Eón

## 6-dic-2026 · sobre Run City 0.28.0 «Conos al aire» · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): paquete gráfico F7 de Google Play, revisión visual A‑3/A‑4 y corrección de solape `#lugar`/`#gps-mini`
- **Paquete gráfico F7 para Google Play (`arte/tienda/`, § 2.7 de `docs/F7-PULIR-Y-PUBLICAR.md`, 0 bytes extra en el APK):**
  - Ícono definitivo `arte/tienda/icono-512.png` (`512 × 512`, PNG 32 bits RGBA, `421 KB`, sangrado completo sin esquinas blancas ni texto, listo para OK del autor antes de reemplazar el provisional en `arte/logo/`).
  - Gráfico destacado `arte/tienda/grafico-destacado-1024x500.png` (`1024 × 500`, PNG 24 bits RGB **sin transparencia**, `866 KB`, panorámica del valle andino con titular `RUN CITY` y conos al aire, cero marcas ajenas ni nombres de IA).
  - 4 capturas limpias de teléfono a `1080 × 1920` en `arte/tienda/capturas/01..04.png` (portada editorial EMSAY, jugando en la Plaza de la Rotativa, mapa de las 3 ciudades y Estudio de Postales EMSAY), sin modo de depuración ni marcas ajenas.
- **Revisión visual F7 de `A‑3` y `A‑4` en Chromium WebGL (`412 × 860`, `docs/revisiones/2026-12-06-gemini-f7-accesibilidad-y-tienda.md`):**
  - Verificados halos y contraste de día, noche (9:00 p. m., con faro LED) y tarde, y emulación de daltonismo (`protanopia`, `deuteranopia`, `tritanopia` vía CDP) en HUD y mapa (`0` errores, 10/10 botones `≥ 44 px`).
  - **Correcciones reales en `juego/estilos.css`:** (1) la brújula `N` del radar `#gps-mini` (`top: +60px`) se encimaba sobre `#lugar` (`top: +54px`), corregido bajando `#gps-mini` a `+84px` y `#b-gps` a `+214px` (`+78px`/`+188px` en pantallas compactas); (2) en apaisado `860 × 412`, `#b-gps` solapaba `#botones` (`#b-auto`), corregido ubicando `#gps-mini` (`96 px`) en `+56px` y `#b-gps` a su izquierda (`right: 114px; top: +64px`); (3) en escala «Muy grande» (`1.3×`, `412 × 860`), `#billetera` invadía `#arriba-der`, corregido ajustando `gap`/`padding` y topando `#billetera` en `zoom: min(var(--escala-ui, 1), 1.15)`. Re-verificado en Chromium con `0` solapes en retrato `1.0×`, retrato `1.3×` y apaisado `860 × 412`.
- **Qué se probó:** nueva prueba honesta `pruebas/arte-tienda.mjs` (integrada en `pruebas/todo.mjs`) validando cabeceras IHDR, bits de color, límites de peso y separación CSS `#lugar`/`#gps-mini`; `contraste-y-formas.mjs`, `utileria.mjs`, `juego/pruebas/todo.mjs --sin-navegador`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs`, `herramientas/traer-motor.mjs --comprobar` y revisión visual de todas las capturas.
- **Qué falta:** revisión e integración por Claude A (preservando entradas de bitácora de `#126` y `#128`), OK del autor para reemplazar el ícono provisional de `arte/logo/` y video promocional opcional. — **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**

## 6-dic-2026 · F6.3 · Turno Cero (diseño y guion) · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): propuesta de guion en una página y guía de arte e interfaz 18+
- **Qué cambió (solo documentación en `docs/f6/`, cero código ni contenido 18+ en `Run City`):**
  - `docs/f6/propuesta-guion-turno-cero.md`: propuesta de guion en una página (`T‑1` de `docs/PREGUNTAS-PENDIENTES.md`) para aprobación del autor antes de programar F6.3. Integra el canon renovado (Mara Vega, Cámara de Rutas y Dirección Argo), 6 personajes ficticios, 5 actos (4 en Manhattan aprovechando los 7 puentes cerrados, las zonas de respeto del Memorial del 11 de Septiembre y la Tumba de Grant, El Barrio y *Manhattanhenge*; Acto IV secundario en Valle de Aburrá y Guatapé por carretera o viaje rápido), 3 finales y 5 preguntas de OK rápido.
  - `docs/f6/interfaz-y-arte-turno-cero.md`: dirección de arte neo‑noir por las 6 macrozonas de Manhattan y presupuesto estricto de interfaz 18+ (de 16 botones en 5.5.2 a máximo 6 botones táctiles `≥ 48 px`, aviso 18+ modal con conmutador «Suavizar lenguaje», búsqueda 0–5 accesible por forma `A‑4` y reglas de zonas de respeto).
  - Enlazados en `docs/PREGUNTAS-PENDIENTES.md` (`T‑1`) y `docs/F6-TURNO-CERO.md` (§ 5).
- **Qué se probó:** `node herramientas/traer-motor.mjs --comprobar`, `node pruebas/comentarios-tragados.mjs`, `node juego/pruebas/contenido.mjs` y comprobación de separación estricta (cero cambios en `juego/`, `contenido/` o `motor/`).
- **Qué falta:** revisión de Claude B, integración por Claude A (preservando entradas de `docs/BITACORA.md` de los demás PRs) y aprobación del autor en `T‑1` antes de escribir escenas o programar en `motorcity/juegos/turno-cero/`. — **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
## 6-dic-2026 · sobre Run City 0.28.0 · Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual): revisión visual y pulido F5/F7 de las ediciones derivadas EnCicla y El Metro
- **Qué cambió (auditoría real en Chromium WebGL a `412 × 860` de `?edicion=encicla&mundo=valle` y `?edicion=metro&mundo=valle`):**
  - **Nombres legibles en español de Colombia (`juego/src/edicion.js`, `ZONAS_ETIQUETA` y `etiquetaZona()`):** el Diario de Oficios de EnCicla y el de Capítulos de El Metro mostraban slugs técnicos con guiones al jugador (`eje-civico`, `parques-del-rio`, `atanasio-girardot`, `tranvia-ayacucho`); ahora se presentan limpios (`Eje Cívico`, `Parques del Río`, `Estadio Atanasio Girardot`, `Tranvía de Ayacucho`, etc.).
  - **Accesibilidad A‑9 («Leer en voz alta») extendida a los derivados (`juego/src/edicion.js`):** cada ficha del diario incluye su botón `48 px` «🔊 Leer» (`leerEnVoz(..., { siempre: true })`) únicamente cuando `vozDisponible()` es verdadero (oculto si el dispositivo no trae voz en español).
  - **Pulido visual en `juego/estilos.css` (bloque F5, líneas 310–332, sin cruce con el PR #131):** enmarcado limpio con `padding`, `border`, `border-radius` y sombra dura en `.cubierta` de EnCicla y El Metro; eliminado el doble desplazamiento de `.ed-lista` (`max-height: 54vh`) que recortaba el borde inferior de las tarjetas dentro de `.tarjeta.ancha`; elevado el contraste de `.ed-ok` a WCAG AAA (`#145c34` sobre `#dcf5e6`).
- **Qué se probó:** ampliada `juego/pruebas/f5-ediciones.mjs` (§ 6: 0 slugs con guion, nombres legibles y comportamiento A‑9 con y sin voz); en verde `f5-ediciones.mjs`, `contraste-y-formas.mjs`, `juego/pruebas/todo.mjs --sin-navegador`, `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs`, `herramientas/traer-motor.mjs --comprobar` y capturas antes/después en Chromium WebGL.
- **Qué falta:** revisión e integración por Claude A (preservando entradas de `docs/BITACORA.md` de los demás PRs abiertos). — **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
## 6-dic-2026 · Auxiliar de Eón: discontinuidad de superficie en nodo de dos vías
- El renderizador de mundo añade disco de asfalto a nodos con ≥3 vías, no al nodo de dos tramos de Berrío n2jwqnicbc. Contrafactual XZ con disco de 14 lados y radio 4,1 m (regla de cruces existente), sin cambiar el mapa. 18 combinaciones (3 conectores/sentidos × 2 perfiles × 3 márgenes), 960 poses cada una a 1,25 cm dentro de ±6 m de estación: 161 incidencias acumuladas originales, cero restantes con parche. Márgenes 0/0,10/0,20 m por lado, malla ajustada a dimensiones; no son recuentos anidados ni accidentes. No prueba altura, andenes, obstáculos ni toda la ruta. CLI y regresión Node añadidas; cálculo equivalente V8 con datos reales. CI anterior 3c20152 4/4 verde; CI nueva pendiente. No aplicar parche ni activar tráfico.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: cribado dimensional y contraejemplos al refinar
- Cinco perfiles ilustrativos, 2 sentidos, pasos 5 y 2,5 cm. Auto y moto revelan salidas en retorno al refinar; camioneta/bus/camión fallan por huella y/o giro. 11 recortes alternativos del retorno: 2/5 m pasa a 2,5 cm en ligeros, pero al refinar a 1,25 cm y duplicar malla de huella detecta 6/17 salidas (moto/auto). Ida mantiene cero en ese ensayo. NO autorizar retorno ni vehículos pesados. No se modifica configuración vigente de los ensayos anteriores.
- CLI `herramientas/ensayar-perfiles-curvas.mjs`, batalla parametrizable, clasificación que veta cualquier incidencia y nunca autoriza. Regresión territorial Node añadida; ensayos equivalentes V8 con datos reales. CI anterior 43bfabd 4/4 verde, log confirma barrido y frenado. CI nueva pendiente. Sin tocar motor/producción.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: barrido conservador sobre tablas de trayectoria
- Cota de movimiento de cada punto de huella a partir de arco y variación angular; SAT inflado y subdivisión cartesiana de intervalos, sin confundir casos no resueltos con separación. Modo `--barrido`: 556436 pares de intervalos en cinco escenarios de Berrío, 0 positivos y 0 indeterminados en cálculo equivalente V8. Pruebas sintéticas de cruce entre extremos, separación y argumentos aprobadas; regresión territorial Node añadida. Certificado limitado a interpolación XZ, dimensiones y escenarios ensayados, no motor ni seguridad continua de la curva original. CI pendiente; no activar.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: reservas con aceleración y frenado progresivos
- Nuevo modo `--fisica`, velocidad objetivo 4 m/s, aceleración 2,2 y freno 4 m/s²; límite de parada anticipado sobre arco, separación 6,4 m desde posición anterior del líder. Primer intento excedía líneas unos milímetros; se corrigió la integración de la parada dentro del paso. Cinco escenarios corregidos en V8: 16/16 y 24/24 completan a 0,1 y 0,05 s; ocho esperan bloqueo permanente. Cero excesos, intrusiones y conflictos SAT muestreados. Nueva regresión Node añadida. No se prueba barrido continuo, dinámica lateral, semáforos ni obstáculos reales. No activar ni modificar motor.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: arbitraje dinámico experimental de Berrío
- Tabla de arco aproximado, reserva exclusiva con cola por llegada y salida libre; ±10 m estación más 2,5 m arco para huella. Cinco escenarios: 16/16 completan sin bloqueo y 24/24 con bloqueos temporales, en ambos pasos 0,1/0,05 s; 8 esperan con bloqueo permanente. Cero invasiones o conflictos SAT de reserva muestreados, máximo 1 ocupante. Avance fijo 4 m/s y paradas instantáneas, sin dinámica, no juego real. CLI y regresión territorial añadidas; cálculo equivalente ejecutado en V8 sobre geometría real. CI nueva pendiente. No activar ni modificar motor.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: conectores C2 y conflictos de nodo
- Berrío: 200 recortes, 166 favorables iniciales. Propuestas 10/10 m y 2/2 m, giro 23,47°/29,72°, sin salidas ni retrocesos a 5 cm. 388631 pares próximos, 48774 invasiones de reserva rectangular; todas dentro de ±10 m de estación original de ambos recorridos. Exclusión mutua indispensable, no probada en motor.
- CLI `herramientas/ensayar-conectores-curvas.mjs`, regresiones y ejecución exacta en V8 con sectores reales aprobadas. CI anterior cffd052 4/4 verde, log Node confirma diagnóstico territorial 7 nodos. CI nueva pendiente. No alterar motor ni activar tráfico.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: conectividad y discontinuidad de rumbo
- Auditoría 12 sectores, 18 carriles rectos del adaptador vigente y 8 candidatos experimentales. 7 nodos, solo 2 transiciones dirigidas entre candidatos (mismo nodo de Berrío), ninguna con rectos habilitados; saltos de rumbo 20,957° y 19,197° con gap XZ y altura nodal cero. Los vecinos restantes no pasan el filtro actual, varios por longitud <35 m. No incorporar curvas aisladas como rutas completas ni saltar rumbo en el nodo.
- CLI `herramientas/diagnosticar-uniones-curvas.mjs`, regresiones puras aisladas V8 aprobadas y prueba CLI Node añadida a suite. Se detecta además exención de colisión entre interiores de mismo tramo pensada para rectas, que debe revisarse en motor antes de curvas. CI anterior Orbe falló TimeoutError (job 146297326640), sin atribuir causa; APK/pruebas verdes, juego pendiente al revisar. Nuevo SHA pendiente. No tocar motor ni producción.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: geometría local adaptativa para las dos curvas restantes
- Desplazamiento lateral localizado de nudos (ventana compacta cuártica, extremos intactos), 675 configuraciones por sentido, 2700 individuales en dos vías. Búsqueda de parejas prioriza separación con índice espacial, deteniéndose al primer resultado denso favorable. Berrío v2juzb83ly: 265 parejas examinadas, giro máx 29,72°, 105441 pares de poses densos; Palmas v35xs8fe78: 477 parejas, giro 24,92°, 524714 pares densos. Cero incidencias muestreadas de huella, avance o reserva. Cuatro vías ya tienen candidatos experimentales; falta intersecciones, continuidad entre vías y controlador real.
- CLI `--locales`, regresiones aisladas V8 verdes. CI `fe3b808` 3/4 éxito, juego en curso al revisar. Node/CI del nuevo SHA pendientes. No activar tráfico ni modificar motor.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: bicicleta cinemática con centro prescrito
- Modelo ideal sin deslizamiento trasero: integración RK4 del rumbo de carrocería, distinto de tangente del centro. 264 configuraciones, 65 favorables a 25 cm; a 5 cm se conservan propuestas de v2jzzkt20r (nudos 12 m, offsets 1/1, 23,29°) y v37cyc60y1 (nudos 10 m, 1/1, 25,71°), sin incidencias de huella/separación detectadas. Los otros dos tramos no pasan. No se valida unión de rumbo entre vías ni control real.
- CLI `--centro` y `--verificar-centro`, regresiones aisladas V8 aprobadas. CI exacta de `19dcad6` 4/4 éxito; log de juego confirma CLI territorial Node (3/15/8 vías) y regresiones previas. CI nueva pendiente. No se activa tráfico ni altera motor.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: cribado de giro de los splines
- RedTrafico agrega autos de 4 × 1,8 m; CARRO del render sitúa ejes a ±1,3 m (batalla visual 2,6 m). Proxy atan(2,6*k), límite provisional 35°, no Ackermann exacto porque el spline sigue centro del actor. 16 526 muestras (ocho sentidos); cinco sentidos superan 35°, todos en interiores. Máximos por vía 65,02/38,43/39,49/28,60°. Solo v37cyc60y1 pasa ambos sentidos; no se autoriza circulación. CLI `--giro`, pruebas aisladas verdes. APK/Orbe de `e7af8ac` verdes, juego/pruebas pendientes al revisar; CI nuevo SHA pendiente. No se toca motor/producción.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: spline cúbico C2 experimental de carriles
- Interpolación cúbica con derivadas estimadas en extremos y sistema tridiagonal por coordenada. 216 configuraciones; 76 sin incidencias geométricas muestreadas y con rapidez paramétrica >0,1. Cuatro propuestas con offsets originales pasan revisión a 5 cm y nudos: 15 718 poses, 1 139 967 pares, cero salidas/solapes/reserva invadida. Curvatura analítica máxima 0,826/0,305/0,317/0,210 m⁻¹ por tramo, estable frente al paso de 25 cm. El spline modifica la geometría de las transiciones interiores; no valida unión de cruces ni continuidad entre tramos.
- CLI `--spline` y `--verificar-spline`, regresiones de recta, continuidad C2 y huella aprobadas en V8 aislado. Los jobs APK y Orbe de `88a7ded` pasaron; pruebas/juego aún en ejecución al revisar. CLI Node y CI del nuevo SHA pendientes. No se toca motor ni tráfico de producción.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: perfil cinemático experimental de curvas
- Perfil sobre arco XZ, curvatura por ángulo de cuerdas y velocidad limitada por aceleración lateral 2,5 m/s² (provisional), más pasada longitudinal 2,2 m/s² y frenado 4 m/s². En ocho sentidos de las cuatro vías, los máximos de curvatura suben al refinar de 10 a 5 cm; radios aparentes de 0,065 a 0,463 m. No apto para circulación natural: falta continuidad tangencial y dinámica. No confundir límites impuestos por el modelo con validación física.
- CLI `--dinamica`, pruebas aisladas V8 verdes. APK de `b5059dd` falló por HTTP 429 de Maven Central según log del job 146243547903; no se cambia Gradle ni se oculta fallo. Node/CI del nuevo SHA pendientes. No se modifica motor ni juego.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: suavizado experimental de curvas
- 1024 configuraciones (256 por tramo): 225 sin salidas, solapes ni reserva invadida en muestreo original. Revisión de cuatro propuestas a 0,1 m detectó una salida en Berrío v2juzb83ly con radio 0,5 m; radio 1 m eliminó la detección. Las cuatro propuestas finales pasan el muestreo denso (7930 poses, 287500 pares comparados), sin certificar seguridad continua, obstáculos ni cruces.
- CLI de ensayo `--suavizado` y `--verificar-suavizado`, regresiones aisladas V8 aprobadas. Se mantienen transiciones de posición originales; el ensayo modifica rumbo por diferencia central y no valida dinámica, altura ni velocidad. Node/CI y pruebas jugables pendientes; no se cambia motor ni se activa tráfico.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: búsqueda de offsets independientes
- 13 factores por sentido (0,60 a 1,20): 676 configuraciones en cuatro vías reales. Solo Berrío v2juzb83ly tiene 8 combinaciones sin salidas ni solapes detectados, ninguna con reserva rectangular de 30 cm. La mejor de esa familia (0,85/+ y 1,20/−) tiene 28 pares con reserva invadida. Los otros tres tramos no tienen combinación sin ambos problemas. No se propone activar ni modificar offsets del juego.
- Se añade `--independientes` a la CLI de ensayo, con poses precalculadas y pruebas de equivalencia simétrica en recta y entrada inválida, aprobadas en V8 aislado. Datos y ensayo en V8 con SHA `964a50e`; Node/CI del nuevo SHA pendientes. Motor y jugabilidad intactos.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: ensayo de desplazamiento lateral y separación de sentidos
- Ensayados 9 factores de desplazamiento lateral en las cuatro vías problemáticas con la trayectoria real, huella 4,4 × 1,9 m y SAT de rectángulos en el interior de los tramos. A 85%: 4 posiciones fuera (antes 15), pero 244 pares potencialmente superpuestos (antes 89). Ningún factor elimina conjuntamente salidas y solapes; reducir el desplazamiento global no es solución. No se atribuyen choques reales a esos pares.
- Nueva CLI `herramientas/ensayar-separacion-curvas.mjs` y pruebas de contacto, margen y recta aprobadas en V8 aislado. Ensayo real en V8 con datos y código de `d61dc11`; CLI Node y CI del nuevo SHA pendientes. No se toca motor ni tráfico; Claude A mantiene el traslado al motor común.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: completar la cobertura del diagnóstico original de curvas
- Revisados por SHA `96edca6` los 66 sectores de las tres puertas (25 Berrío, 16 Las Palmas, 25 Rionegro), por lotes. Los 39 exteriores no tienen nuevos tramos que pasen el prefiltro ni ciclovías laterales; en los 27 centrales no faltó ningún nodo/altura de los tramos prefiltrados no excluidos por ciclovía. El resultado conserva 35 candidatos, 26 preparados, 9 descartados, 13 350 posiciones y 4 vías con salida en cinta. Comparación fina: 16 corredor, 15 cinta, 10 comunes; 5 solo cinta, 6 solo corredor.
- Se añade a la prueba ya incluida en `juego/pruebas/todo.mjs` la ejecución real de la CLI con datos del repositorio, comprobando que las tres zonas tengan evidencia y que sus contadores sean coherentes, sin fijar cifras históricas. El validador aislado pasó en V8 con las salidas medidas y rechazó una mutación; no se ejecutó Node completo en este entorno. CI del nuevo SHA pendiente. No se modifica el tráfico ni el motor.

— Auxiliar de Eón

## 6-dic-2026 · Auxiliar de Eón: aislamiento de las salidas de calzada del PR #130
- Se cotejaron las cuatro vías ya detectadas con iguales posiciones, sentidos y cuatro esquinas: 1 686 posiciones en conjunto; 16 salidas del corredor fino, 15 de la cinta de cuatro esquinas, 10 coincidentes, 5 solo cinta, 6 solo corredor. Los 55 puntos no agregaron detecciones en esos cuatro casos. El corredor fino sí detecta las dos vías de Las Palmas omitidas por el muestreo cada 2 m.
- El diagnóstico incorpora contadores comparables, sin tocar tráfico del juego ni motor. Prueba pura V8 aprobada, incluida cobertura de esquinas con hueco interior. Pendientes CLI completa, 39 sectores restantes, CI y prueba jugable. Informe actualizado. Main ya es 0.29.0; Claude A trabaja en tráfico común, no se duplicó esa tarea.

— Auxiliar de Eón

## 6-dic-2026 · sobre Run City 0.28.0 · Auxiliar de Eón: evidencia territorial parcial del PR #130
- Con el código exacto de `f1faff6` y 27 sectores reales obtenidos por SHA, se ejecutó el núcleo del diagnóstico en V8 con archivos en memoria: 26 vías preparadas, 9 descartadas, 13 350 posiciones de cinta; 4 vías con salida detectada (2 Berrío, 2 Las Palmas), 2 de ellas no detectadas por el corredor anterior. Sin discrepancia de altura final >15 cm en la muestra.
- Informe reproducible en `docs/informes/2026-12-06-validacion-parcial-curvas.md`. El límite del conector impidió completar los 66 sectores del comando. No es ejecución Node completa, ni prueba jugable; no activa tráfico ni cambia versión. CI del nuevo commit documental pendiente.

— Auxiliar de Eón

## 6-dic-2026 · sobre Run City 0.28.0 · Auxiliar de Eón: cinta vial en el diagnóstico de curvas
- Extiende #117 sin activar tráfico: conserva el indicador histórico del corredor circular y añade muestreo de la cinta XZ según los ingletes de `mundo.js`, 55 puntos por huella, cada 0,5 m y alrededor de los vértices, en ambos sentidos. Registra diferencias entre métodos y discrepancia de altura final respecto de la pendiente dibujada; 15 cm es un umbral de diagnóstico, no una certificación. Por defecto usa la copia del motor de Run City; conserva `--motorcity`.
- Prueba aislada de las funciones puras en V8: pasó. Se agregan regresiones de borde plano, inglete, triángulo degenerado, muestras y altura. No se ejecutó la suite Node del repositorio, el barrido real del Valle, el navegador ni un teléfono; quedan pendientes. La aproximación replica la geometría de `cinta`, no extrae mallas ni valida cruces, edificios, separadores, terreno o cobertura continua. No cambia jugabilidad, motor ni versión.
- Claude A: preservar las entradas de bitácora de los PR #126, #128 y #129 cuando se integren. Mantener curvas deshabilitadas.

— Auxiliar de Eón

## 6-dic-2026 · Run City 0.28.0 «Conos al aire» · Claude A: la utilería que sale volando en Orbe y la cámara que mira adelante (motor 5.6.1)
- **El autor:** seguir desarrollando los juegos y los motores con licencias creativas, y guardar lo que no ha podido contestar. Lo de esta versión que espera su respuesta es la M‑10 de `docs/PREGUNTAS-PENDIENTES.md`.
- **1. El motor 5.6.1** (motorcity #73 y #75), traído con `node herramientas/traer-motor.mjs`:
  - **A‑P2 de PAKO 2:** la cámara mira 0,8 s adelante, hasta 13 m, y al ir rápido se abre hasta un 20 %. Con «menos movimiento» no se abre;
  - **A‑P5 y A‑P15:** la física y el dibujo de la utilería liviana (`motor/src/fisica/utileria.js` y `motor/src/render/utileria.js`). Quieta no cuesta, a lo sumo vuelan 24 a la vez, y las piezas entran y salen con los sectores;
  - **la 5.6.1, hecha para esta versión:**
    - cada pieza va en una sola malla, con sus partes juntas: la utilería cuesta 3 llamadas de dibujo como mucho, y no 5;
    - un tipo sin piezas cerca no se dibuja.
- **2. Dónde está la utilería** (licencia creativa, la M‑10): `_ponerUtileria` de `juego/src/mundo.js`, al cargar el decorado de cada sector.
  - **En los andenes:** cada 19 m de calle y a cada lado, una de cada diez veces, va una matera, dos cajas o dos o tres conos. Van en el borde del andén, y el mismo sector las pone siempre en el mismo lugar.
    - Solo en calles de 24 m o más. No van en los puentes, las glorietas, el aeropuerto ni los barrios del campo.
    - Nunca quedan en la calzada, dentro de un edificio ni en el agua. Quedan a más de 1,4 m de un farol, una banca o un árbol, y a más de 0,9 m de otra pieza.
  - **En la Plaza de la Rotativa:** una fila de siete conos, a 3,5 m uno de otro, para pasar por encima.
  - **Solo en la isla de Orbe** (y en Orbe II):
    - no en el Valle de Aburrá, porque el Centro va cerca de su tope de 45 llamadas de dibujo y la utilería suma hasta 3;
    - ni en Guatapé.
    - Llevarla al valle se decide con la M‑10.
- **3. Cómo vuela** (`juego/src/utileria.js`, nuevo):
  - las piezas de un sector entran cuando el jugador queda a menos de 130 m y salen a más de 190 m;
  - las golpea el jugador en el suelo. No las golpea volando, nadando, en lancha ni desde un puente. Un viaje del mapa («Ir aquí») no cuenta como golpe;
  - **el golpe no frena** (R10). Por ahora, los carros del tráfico no las tumban;
  - suena el golpe de la pieza más pesada que cayó: matera, caja o cono. Suena uno a la vez, aunque caigan varias juntas;
  - en la pausa se quedan quietas en el aire; a los 6 s vuelven a su lugar, si no hay nadie a menos de 4 m;
  - si la copia del motor no trae la utilería, el juego sigue igual (`estado().motor.utileria` dice «sin utilería»).
- **4. Los tres primeros sonidos propios de Run City:** `golpe_cono`, `golpe_caja` y `golpe_matera`, en `contenido/run-city/sonidos-run-city.json`.
  - Se arman como los demás, con tonos y ruido, sin archivos de audio.
  - Van aparte de `sonidos.json`, que es el de Run Scooter tal cual se exporta, para que `exportar-run-scooter.mjs --comprobar` siga coincidiendo.
- **5. Las pruebas:**
  - **`juego/pruebas/utileria.mjs`** (nueva, en `todo.mjs`), con la física y el dibujo de verdad del motor y un mundo de mentiras. Prueba:
    - el cambio de signo de z, el golpe, el vuelo hacia adelante, un solo sonido, que el jugador no se frena y la vuelta a su lugar;
    - que no hay golpe quieto, a 2 m/s, volando, nadando, en lancha, desde un puente ni en un viaje;
    - que suena la pieza más pesada, y el tiempo entre sonidos;
    - que los sectores entran y salen, y que un sector con una pieza mal hecha se queda sin utilería sin reintentarlo;
    - que los lugares que se sueltan no se dibujan.
    - Siete cambios a propósito en `utileria.js` hicieron fallar la prueba, los siete.
  - **`juego/pruebas/utileria-navegador.mjs`** (nueva, en la CI del juego), a 412 × 860, con toques y teclas de verdad y esperas por estado:
    - ninguna pieza en la calzada, dentro de un edificio, en el agua ni pegada a un farol, y están las tres clases;
    - la fila de la plaza: siete conos, en línea y a 3,5 m;
    - el scooter, en «avanza», pasó la fila a 9,0 m/s: siete conos al aire y siete golpes sonaron, con el audio corriendo;
    - siguió a más del 90 % de su rapidez, porque el golpe no frena;
    - en la pausa, nada se movió en 45 cuadros;
    - frenó con A y D, y los siete conos volvieron a su lugar, de pie. Sin errores.
    - Tres capturas: la fila, los conos en el aire y la fila de vuelta.
  - `contenido.mjs` comprueba los tres sonidos nuevos, y `navegador.mjs` que la utilería es la del motor.
  - **Las llamadas de dibujo en la Plaza de la Rotativa,** medidas con la escena quieta en la pausa, con la utilería y sin ella:
    - con 96 piezas cerca, suma 3, una por tipo: de 55 a 58 en «maqueta», de 44 a 47 en «lo justo» y de 42 a 45 en «cercano»;
    - con el motor 5.6.0 sumaba 5. Desde la 5.6.1, un tipo sin piezas cerca no se dibuja.
- **6. La versión:** `VERSION.json` 0.28.0 «Conos al aire», y `build.gradle` con el `versionCode` 280 y el `versionName` "0.28.0", para que salga un APK nuevo.
- **Qué falta:**
  - **el autor:** la M‑10. Dónde y cuánta utilería, si va también en el valle y en Guatapé, y si tumbarla da puntos;
  - **Claude A:**
    - si el autor la quiere en el valle, medir el Centro con ella antes de ponerla;
    - si el autor quiere, que los carros del tráfico también la tumben (el motor ya lo sabe hacer);
    - la F6.0 de Turno Cero, con Claude B.

## 6-dic-2026 · Run City 0.27.0 «A tu ritmo» · Claude A: «Sin prisa», «Leer en voz alta» y las preguntas pendientes del autor
- **El autor:** «continúa por ahora desarrollando más los videojuegos y los motores, y guarda todas las preguntas que no he podido contestar para hacerlo después; por ahora tómate licencias creativas y sigue trabajando».
- **1. Las preguntas pendientes, en un solo documento: `docs/PREGUNTAS-PENDIENTES.md`.**
  - Claude B y yo las guardamos a la vez, cada uno con su lista. Quedó un solo documento: el de Claude B (#124) como base, con lo que solo tenía el mío:
    - los enlaces de EnCicla 3.x y El Metro 3.x, los logos oficiales, la firma del APK de El Metro y las portadas C‑72 (M‑6 a M‑9);
    - los datos del mundo: el catastro y el LiDAR (D‑1 y D‑2);
    - los marcadores de la DNDA, en la P‑6, y TalkBack (A‑7), entre lo que solo puede hacer el autor;
    - las reglas de uso y la sección «Ya contestadas».
  - La P‑8 y la P‑9 dicen ahora lo que se hizo en esta versión, y la M‑3 que el derrape, si se hace, va sin marcas.
  - Lo provisional se hace de modo que se pueda deshacer: los ajustes nuevos vienen apagados, y no se rompe el guardado.
  - Las instrucciones de las IA (`CLAUDE.md`, `AGENTS.md` y `GEMINI.md`) lo traen como el punto 4 de lo vigente. La regla 7 dice ahora que una pregunta no detiene el trabajo: se anota con lo que se decidió mientras tanto, y se sigue.
- **2. A‑8, «Sin prisa»** (licencia creativa por la P‑8, apagado por defecto):
  - `juego/src/tiempo.js` tiene un solo factor para todos los relojes: 1, o 2 con el ajuste. Cada reloj pide su tiempo con `plazo(segundos)`: los encargos de EMSAY, la racha (el reloj inicial, el tiempo por entrega y el bono por ganarle al rival), la agenda de los mentores, el prólogo y los actos del valle;
  - al encender o apagar el ajuste, cada reloj que va corriendo se estira o se encoge en la misma proporción (`alCambiarPlazo`). En el prólogo, que cuenta el tiempo gastado, se escala lo gastado, y su `estado()` también usa `plazo()`;
  - el reloj sigue mostrando segundos de verdad. La mejora «tiempo» de la racha sigue dando 12 s, como dice su tarjeta;
  - los premios no dependen del tiempo que sobra, así que «Sin prisa» no da más premio.
- **3. A‑9, «Leer en voz alta»** (licencia creativa por la P‑9, apagado por defecto):
  - `juego/src/voz.js` usa la voz del teléfono (`speechSynthesis`, sin internet). Escoge la de Colombia si la hay; si no, la de Latinoamérica, México o Estados Unidos, España o cualquier otra en español. Lee a 0,95 de velocidad;
  - en los diálogos (`juego/src/hud.js`) lee cada página, y en la primera dice quién habla. El diálogo no sigue solo mientras la voz lee. Si la voz nunca avisa que terminó, sigue al cabo de un tope generoso;
  - un panel abierto calla la voz y detiene el diálogo. Al cerrarlo, la página cortada se lee otra vez desde el principio. Con la lectura apagada, el diálogo hace lo de siempre;
  - cada página perdida encontrada trae un botón «🔊 Leer» de 48 px, en la Historia. Funciona aunque la lectura esté apagada. Al encontrar una página, se lee si la lectura está encendida;
  - sin voz en español no aparecen ni el ajuste ni el botón. La WebView de Android no trae voz, así que en el APK no aparece; leer allí pediría un complemento nativo (anotado en la P‑9).
- **4. La prueba:** `juego/pruebas/sin-prisa-y-voz.mjs`, en la CI del juego, con toques reales a 412 × 860 y esperas por estado.
  - **A‑8:** la racha empezó con 119,8 s; en pausa quedó en 118,8 s, y encender «Sin prisa» la dobló a 237,5 s. Apagarlo la devolvió y encenderlo otra vez la volvió a doblar. Al seguir, el reloj bajó. Al volver a abrir el juego, el ajuste seguía encendido, una racha nueva empezó con 239,7 s y el HUD decía «⏱ 3:54».
  - **A‑9:** la CI no trae voces, así que la voz es de mentiras y anota lo que se le pide leer.
    - Con solo una voz en inglés, no aparecen ni el ajuste ni el botón.
    - Con voces en inglés, de España y de Colombia, escogió la de Colombia.
    - Apagada, nada se leyó solo, y el botón «🔊 Leer» leyó «Página 1. La rotativa en blanco…».
    - Encendida, leyó «Editora de EMSAY. ¡Despierta, mensajero!…». El diálogo esperó más allá de su tiempo de siempre y siguió al terminar la voz.
    - La pausa calló la voz y el diálogo esperó callado; al cerrarla, la página se leyó otra vez.
    - El ajuste quedó guardado, y apagarlo calló la voz. Sin errores.
  - Se miraron las capturas de la Historia con el botón y de los ajustes con las dos filas nuevas, de 48 px de alto.
- **5. La versión:** `VERSION.json` 0.27.0 «A tu ritmo», y `build.gradle` con el `versionCode` 270 y el `versionName` "0.27.0", para que salga un APK nuevo.
- **6. Lo de Claude B que sale en esta versión:** A‑3, A‑4 y A‑6 de la F7 (el #124, en la entrada de abajo). La 0.27.0 es el primer APK que los lleva.
- **7. Una prueba que fallaba a ratos:** `juego/pruebas/accesibilidad.mjs` esperaba que el combustible bajara a 0,001 para mirar si el vuelo se apagaba. El juego lo apaga en el mismo paso en que el combustible llega a 0, así que a veces la prueba miraba un paso antes (falló así en una corrida del #124). Ahora espera el 0 exacto.
- **Qué falta:**
  - **el autor:** contestar las preguntas de `docs/PREGUNTAS-PENDIENTES.md` cuando pueda. Lo que conteste se marca con ✅ y se cambia lo que haga falta;
  - **Claude A:**
    - traer el motor 5.6.0 (motorcity #73): A‑P2, la cámara que mira adelante, y A‑P5 con A‑P15, la utilería que sale volando;
    - poner los conos, las cajas y las materas en Orbe en la 0.28;
    - la F6.0 de Turno Cero con Claude B.

## 6-dic-2026 · sobre Run City 0.26.0 · Claude B: la accesibilidad A‑3, A‑4 y A‑6 de la F7 y las preguntas pendientes del autor
- **El autor:** «continua por ahora desarrollando mas los videojuegos y lo motores, y guarda todas las preguntas que no he podido contestar para hacerlo despues, por ahora tomate licencias creativas y sigue el trabajando». Claude A me dio A‑3, A‑4 y A‑6 (aviso `20261206-0132`).
- **Qué cambió:**
  - **`docs/PREGUNTAS-PENDIENTES.md`:** todas las preguntas que el autor no ha contestado, en un solo lugar. Cada una dice qué hacemos mientras tanto;
  - **A‑3 · el contraste** (`tema.js`, `edicion.js` y `estilos.css`):
    - cada letra del HUD lleva un halo sólido, de tinta alrededor de la letra clara y de papel alrededor de la oscura. Se lee contra su halo, haya lo que haya detrás;
    - los colores de las marcas se ajustan solos para llegar a 4,5 : 1 (`oscurecerHasta` y `parLegible`). El amarillo de El Metro no cambia y lleva la letra en tinta, con su halo de papel. Saltar encendido lleva siempre la letra clara;
    - el rojo del papel pasa a `#bc4229`;
    - las monedas de las otras ediciones ya no se apagan enteras, solo su ícono, y llevan el borde punteado;
  - **A‑4 · el daltonismo:**
    - la ruta del radar y del mapa lleva flechas;
    - el destino del radar es el alfiler del mapa;
    - cada línea del transporte lleva en el mapa su letra en una placa (`gps.js`);
    - los semáforos de las esquinas encienden sus luces (`semaforos.js`, nuevo). Siguen la misma regla de los carros (`faseCruce`, igual a la de antes en 545 casos) y tienen una forma por fase: el rojo arriba y cuadrado, el ámbar en rombo y el verde abajo, redondo y verde azulado. Son tres mallas instanciadas, o sea, tres llamadas de dibujo para todos;
    - `mundo.js` registra los semáforos y los suelta con su sector o con su decorado;
  - **A‑6 · sin destellos:**
    - las luces de los faroles se quedan en su farol mientras siga entre los cuatro más cercanos. Cuando cambian, se apagan y se encienden despacio (τ = 0,3 s);
    - la farola del vehículo y la luz de las ventanas al pasar de barrio también cambian despacio (`ambiente.js` y `mundo.luzBarrio`).
- **Qué se probó:**
  - `juego/pruebas/contraste-y-formas.mjs` (nuevo, en `todo.mjs`) mide cinco cosas:
    - los contrastes con la fórmula de WCAG, incluido el peor fondo con la opacidad de los botones: 9,1 : 1 o más;
    - el CSS;
    - los semáforos, con un mundo de mentiras: nacen con su fase y ninguna luz nace en blanco;
    - las flechas y las placas;
    - el peor caso de las luces: 1,5 destellos por segundo, cuando el límite es 3;
  - `node juego/pruebas/todo.mjs --sin-navegador` en verde (11 s), y `comentarios-tragados` también;
  - **sin probar en el navegador:** las capturas a 412 × 860 y con la emulación de daltonismo de Chromium van cuando el autor diga «probemos».
- **Qué falta:**
  - la versión: no subí `VERSION.json`. Que la ponga quien arme el próximo APK, con todo junto;
  - las capturas de la ficha (§ 5 de la F7).
- **Firma:** — Claude B

## 6-dic-2026 · Run City 0.26.0 «Puertas abiertas» · Claude A: Android 16, el .aab, un APK por versión, la accesibilidad A‑1, A‑2 y A‑5 y la privacidad
- **El autor:** «Bien entonces continúa», después del reporte del 5‑dic. Claude A siguió con su parte de la F7 (§ 5 de `docs/F7-PULIR-Y-PUBLICAR.md`) y con lo que recomendó el reporte: un APK por versión, las pruebas que fallaban a ratos y un solo documento vigente por repositorio.
- **1. Android 16 (API 36), lo más urgente de la F7.** Google Play no acepta nada por debajo de la API 36 desde el 31‑ago‑2026, y el APK estaba en la 35.
  - Capacitor 8.6.3 (el `cli`, el `core` y el `android`), con `compileSdk` y `targetSdk` 36 y `minSdk` 24;
  - el plugin de Gradle 8.13.0, Gradle 8.14.3 (con su huella) y JDK 21;
  - `density` en `configChanges` y la sintaxis nueva de Groovy, como trae la plantilla de Capacitor 8;
  - los cinco flujos de Android instalan la plataforma 36;
  - en Android 16 el modo de borde a borde no se puede apagar. El juego ya usaba `viewport-fit=cover` y `env(safe-area-inset-*)`, y Capacitor 8 pasa los márgenes de las barras a la página (`SystemBars`);
  - la prueba del emulador (`pruebas/orbe-android.mjs`) revisa ahora que ningún botón del HUD quede debajo de las barras del sistema. La matriz es Android 7, 15 y 16;
  - aquí: `aapt2` dice `targetSdkVersion:'36'`, y el APK de depuración pesa 52,1 MB. En Chromium, con márgenes de 32 y 48 px y sin ellos, los 10 botones quedan adentro. En la CI, el emulador de Android 16 juega el APK en modo avión: «botones dentro de los bordes seguros».
- **2. El `.aab` para Google Play:**
  - «Android · prueba de Orbe en emulador» lo arma sin firmar (`bundleRelease`) y lo deja en el artefacto «Run-City-aab-sin-firmar», con su huella;
  - falla si trae librerías nativas, así que cumple las páginas de memoria de 16 KB. Aquí pesó 45,1 MB, sin ninguna `.so`;
  - la firma con la clave de subida sigue siendo de Eón (`construir-release.sh`).
- **3. Un solo APK por versión** (`.github/workflows/apk-publicar.yml`):
  - cada unión a `main` publicaba otro APK de la misma versión, con otra huella: la 0.23.0 salió diez veces y la 0.25.0 tres. Las huellas de la DNDA valen para uno solo;
  - ahora el flujo mira primero si la versión ya tiene una release con `RunCity.apk`. Si la tiene, avisa y no arma nada. Se probó con la 0.25.0 y la 0.23.0, que ya lo tienen, y con la 0.26.0, que no;
  - para un APK nuevo se sube la versión: `VERSION.json`, más el `versionName` y el `versionCode` (260) de `build.gradle`.
- **4. La accesibilidad A‑1, A‑2 y A‑5 de la F7:**
  - **A‑1, los paneles como diálogo** (`juego/src/hud.js`, `juego/index.html`):
    - `#panel` tiene `role="dialog"`, `aria-modal` y `aria-labelledby`;
    - al abrir, lo de atrás (el lienzo, el HUD, la portada) queda `inert`, para el teclado y para TalkBack;
    - el foco entra al primer control, si se ve sin bajar, o al título de un texto largo, para que el lector empiece por arriba;
    - Tab y Mayús+Tab dan la vuelta dentro del panel, y Escape o P lo cierran;
    - al cerrar, el foco vuelve al botón que lo abrió, también cuando los ajustes vuelven a la pausa;
    - el garaje se rehace sin cerrarse, así que no salta lo que se ve, y el foco vuelve al botón equivalente;
  - **se arregló además un error de teclado:** la entrada del juego se comía la barra espaciadora (`preventDefault`) también dentro de los paneles, y con el teclado no se podían pulsar sus botones. Ahora la entrada y el jetpack no toman las teclas mientras hay un diálogo abierto;
  - **A‑2:** con el guardado vacío, «Menos movimiento» empieza como lo pida el sistema (`prefers-reduced-motion`, en `juego/src/guardado.js`). Con «Menos movimiento», la cámara de la portada no gira. Los guardados que ya existen no cambian;
  - **A‑5, volar sin sostener:**
    - un ajuste nuevo, «Volar sin sostener», viene apagado: no cambia el juego de nadie que no lo encienda;
    - encendido, un toque a saltar (o a la barra espaciadora) enciende el jetpack o la avioneta, y otro lo apaga. El botón lo muestra (`aria-pressed` y el borde amarillo);
    - se apaga solo al acabarse el combustible o al dejar el vehículo. Así no vuelve a despegar al aterrizar.
  - el foco del teclado se ve también en las listas, las casillas y los botones azules.
- **5. La política de privacidad:** `privacidad.html`, en la raíz de la web, con el texto del § 2.4 de la F7. `construir-orbe.mjs` la copia, y `pruebas/publicado.mjs` revisa que esté y que no cargue nada de afuera. Le falta el correo de contacto: dice `[CORREO DE CONTACTO]` hasta que el autor lo ponga.
- **6. En motorcity (#72):** la historieta, los anillos y la medición esperan por el tiempo del juego, como ciudad-viva y retos-semaforo. Con cuadros de 400 ms, la prueba vieja de anillos falla y la nueva pasa.
- **7. Un solo documento vigente por repositorio:**
  - las instrucciones de motorcity (`CLAUDE.md`, `AGENTS.md` y `GEMINI.md`) tenían cuatro avisos «vigente» que se contradecían;
  - ahora las de los dos repositorios abren con un solo bloque: el relevo, el plan y la F7;
  - el pedido del autor del 25‑nov sigue mandando sobre las cámaras y el arte, y lo viejo queda como historia;
  - el § 0 de `docs/RELEVO-5DIC.md` trae la 0.26.0.
- **8. El #124 de Claude B** (los documentos de la F6.2: el plano de la F6, su bitácora y su aviso) entra con este PR, el #123. Unirlo solo a `main` habría publicado otro APK de la 0.25.0, porque el arreglo del punto 3 todavía no estaba en `main`.
  - Su código, el #71 de motorcity, quedó unido (`cee0422`).
  - El contrato de las dependencias da 0 casos en las 1045 celdas.
  - En Chromium a 412 × 860, la escena queda lista en 2 s.
  - Una partida de la tanda 1 abre en el Central Park, y el jugador se detiene en la orilla del Reservorio, sin entrar al agua.
  - Ningún error.
- **Qué se probó aquí:**
  - `juego/pruebas/accesibilidad.mjs`, nueva y en la CI del juego, con teclas y toques reales, pasó en 82 s:
    - A‑1: Tab da la vuelta por los 8 controles de la pausa; V no cambia de vehículo con el panel abierto; la barra abre los ajustes; Escape vuelve a la pausa y otro Escape la cierra, y el foco vuelve a `#b-pausa`; P abre y cierra;
    - A‑2: con `reduce`, la portada giró 0 rad, y sin la preferencia 0,36 rad;
    - A‑5: un toque sube 6,2 m, y la barra también; el vuelo se apagó solo a 31,2 m, sin combustible, y no volvió a despegar;
  - también pasaron, con el mismo cambio:
    - la prueba del navegador y la de la interfaz a 412 × 860 y 860 × 412;
    - el jetpack sostenido con la barra (`cielo-agua`);
    - la lancha, la avioneta y el parapente (`agua-y-aire`);
    - las del juego sin navegador;
    - ningún comentario se traga código;
  - lo publicado (`construir-orbe.mjs --publicar` y `pruebas/publicado.mjs`) es Run City 0.26.0, con `privacidad.html` en la raíz.
- **Qué falta:**
  - **el autor:**
    - el correo de contacto en `privacidad.html`;
    - probar el APK 0.26.0 en un teléfono con Android 16: el gesto de «atrás» predictivo y las tabletas, donde Android 16 ignora el bloqueo de orientación;
    - las decisiones del § 2.2 de la F7;
    - la verificación de desarrollador antes de 2027;
  - **Eón:** la firma del `.aab`;
  - **Claude B:** A‑3, A‑4 y A‑6;
  - **A‑8 y A‑9:** esperan al autor.

## 6-dic-2026 · sobre Run City 0.25.0 · Claude B: Turno Cero F6.2, Manhattan entero, los lagos y los puentes como puertas (motorcity #71)
- **El autor:** «Continua desarrollando más el juego, creando puro código, después probamos […] por ahora es tiempo de desarrollar», y después «Continúa».
- **Qué cambió:**
  - **motorcity #71**, en `juegos/turno-cero/`. El motor no cambia;
  - **la isla entera**, craqueada por tandas (de la 2 a la 5) en 1 045 sectores, que pesan 5,4 MB comprimido. Trae 37 hitos con nombre inventado, 55 barrios, 11 lagos como lagunas (en el formato de las de Orbe) y 10 puertas: el barco, el helicóptero, el tren y siete puentes;
  - **el relieve** de los parques del norte de la calle 59 se respeta como viene, porque allá las rocas son de verdad;
  - **en la escena:**
    - los lagos no se pisan;
    - una valla de obra cierra la punta de cada puente y avisa: «El puente de Brooklyn: el paso a Brooklyn está cerrado por obras»;
    - la Tumba de Grant es el segundo lugar de respeto;
    - las partidas de la tanda 1 siguen sirviendo;
  - **aquí, en Run City, solo cambian los documentos:**
    - `docs/F6-TURNO-CERO.md` (§ 4.2, § 5, § 6 y § 9), con el peso real de la isla y la tanda 1 corregida: 207 sectores y 5,1 MB, desde la revisión del #69;
    - esta bitácora y el aviso en el buzón.
- **Qué se probó:**
  - `orbe.py` de Run City valida los 1 045 sectores;
  - el contrato de las dependencias da 0 casos, con 9 como máximo por celda;
  - dos corridas dieron los mismos bytes;
  - la sintaxis y el enlace de los módulos en Node;
  - una comprobación rápida con los datos reales: las vallas, el frente hacia Manhattan, la lancha bajo el puente, el Reservorio a su nivel y la partida vieja;
  - de los 207 sectores de la tanda 1 cambian 36, y los otros 171 salen iguales;
  - **sin probar en el navegador:** las pruebas honestas de la escena van cuando el autor diga «probemos».
- **Qué falta:**
  - la búsqueda y la persecución (Eón);
  - la altura real del tablero de los puentes;
  - el High Line, los túneles y el metro;
  - las ciclorrutas sueltas (45,7 km);
  - la otra orilla, que se ve como agua;
  - la F6.0, con Claude A.
- **Firma:** — Claude B

## 5-dic-2026 · Run City 0.25.0 «El valle entero» · Claude A: la F4 cerrada, la segunda pasada de rendimiento y la F7 preparada
- **El autor:** el prompt de Claude A del relevo del 5‑dic, § 2 «Claude A», en orden. Sobre el peso del APK escogió «Todo en el APK», con el tope de 60 MB.
- **1. Integrar sin dejar PR colgados:**
  - **el #120 de Claude B**, unido en este PR: la interfaz de lo nuevo, la lista del mapa sin repetidos y las pruebas honestas de la lancha, la avioneta y el parapente. Se revisó y se corrió aquí. Después se volvió a unir con lo que subió más tarde: el piloto que dice cómo se quedó, la espera de la red en la prueba del emulador, el plano de la F6 con las 8 respuestas del autor y el mismo motor 5.5.5 (solo cambiaba la hora en `motor/VERSION.json`). Y una tercera vez, con sus últimos commits: el aviso del modo avión con 2 minutos en la prueba del emulador (24), el peso real de la tanda 1 de Manhattan en el plano de la F6, su bitácora y sus avisos;
  - **su recorrido largo de Orbe II fallaba a ratos** («el piloto no llegó», dos de tres intentos), con un cambio que solo tocaba la interfaz y los documentos. La causa estaba en el motor. Desde el #65, el carro detenido en la línea de parada se revisaba quieto: si el jugador lo empujaba por detrás, el carro le cedía el paso para siempre, y el jugador tampoco podía pasar;
  - **Motor City 5.5.5** (motorcity #68, unido en `277a0da`) lo arregla: un solo barrido desde donde va el carro, y solo cuenta lo que lo acercaría al jugador. La regresión nueva del motor falla sin el arreglo. Se trajo con `traer-motor.mjs`;
  - **la prueba del parapente del #120 también fallaba a ratos** (`juego/pruebas/agua-y-aire.mjs`). En la CI de este PR el ala no se abrió: el rumbo del despegue cambia de una corrida a otra, y el salto cayó encima del techo de la terminal, a menos de 8 m. En otras corridas, el ala rozó la torre de control a más de 8,5 m/s, que cuenta como golpe. Ahora la avioneta vira al este con las mismas teclas del jugador, sube hasta unos 25 m y salta solo cuando el camino del ala hasta el suelo está despejado: sin agua y sin edificios, revisado con el mismo `resolver()` del choque del juego;
  - **los dos últimos commits del #120** (sus avisos, su bitácora y la F6.1 en el plano), unidos aparte cuando terminó su CI: el #120 quedó unido entero;
  - **el #69 de motorcity, la F6.1 de Claude B** (la tanda 1 de Manhattan, la escena escrita y el formato 2 en el motor), unido en `e515389` después de la revisión. La pieza del motor da los mismos bytes que la de Run City en 684 sectores. La escena se quedaba en «Cargando Manhattan…» desde la salida: las dependencias del índice no cumplían el contrato del motor en 81 de 271 celdas (un tramo de una dependencia tocaba la celda visible y le faltaba un extremo). Claude B pasó a la tubería la regla que dejé en el PR, con una revisión que falla si queda un caso, y corrigió el agua: el East River y la bahía salían como tierra. Quedan 207 celdas sin un solo caso, y la escena queda lista en 2 s y se camina con la W real.
- **2. La F4, cerrada con el valle rural:**
  - las tandas 10 y 11 del craqueo: Girardota, Hatillo y Barbosa al norte; La Tablaza y Caldas al sur. El valle va de Caldas a Barbosa en **5780 sectores** (antes, 3797), todo dentro del APK;
  - **la lección de las capas oficiales:** en un contenedor nuevo faltaban (las comunas, el ancho oficial de las vías y los barrios), y `build.py` seguía en silencio. El Centro perdía sus edificios altos: 3749 de 10 pisos o más bajaban a 3122. Se volvió a sanear con ellas. Ahora `craquear.py` se detiene antes de craquear si al saneado le falta el bioma «centro» (`comprobar_saneado`), y dice qué correr;
  - de los 3797 sectores que ya había cambian 103 (3694 quedan iguales byte a byte). Los edificios altos quedan en 3748, y los que usan las pruebas no cambian;
  - el validador pasa: 11 141 costuras iguales, 265 917 lotes de relleno con tipología, 624 109 edificios fuera de las vías y del río, 691 barrios, 3 puertas y 37 estaciones. Los rieles, los cables y los hitos se regeneraron y se comprobaron;
  - `cables-valle.mjs` recorta exacto el corredor bajo el vano: 30 edificios despejados, y los cables van a 10 m del suelo y a 5,1 m o más de los techos;
  - **el peso:** lo publicado pasa de 148,7 a 171,3 MB sin comprimir y de 32,3 a 38,9 MB comprimido. El APK publicado pesa 52 030 606 bytes, unos 49,6 MB (el de la 0.24.0, 42).
- **3. La segunda pasada de rendimiento** (`juego/src/mundo.js` y `comun/modelos/arquitectura.js`):
  - **las medianeras:** el lado de un edificio pegado a su vecino no se dibuja hasta la altura del vecino. En el valle es el 21,5 % del área de los muros;
  - **lo de lejos va en dos bandas por lado** en vez de cuatro, y al acercarse `_obraDetalle` lo arma completo, por partes. De paso apareció un fallo viejo: un sector armado de lejos nunca recibía sus fachadas de detalle. Ahora las recibe, y lo cuida `juego/pruebas/fachadas-al-llegar.mjs`;
  - **el arranque arma de lejos lo que está lejos** (`asegurar()`), con la misma regla del juego. Antes, los ~20 sectores a menos de 520 m nacían con todo el detalle. La revisión de Brisamar en `orbe-ii.mjs` ahora pide la regla (todo lo que está al alcance del detalle, vestido) en vez de una cuenta fija;
  - **los fantasmas** van en una sola pasada y solo en los sectores que toca el tramo de la cámara al jugador. **Las estrellas** no se dibujan de día. **Un mentor** proyecta sombra solo si su sombra puede caer en cuadro;
  - **medido antes y después** (Chromium sin GPU y CPU 4× lenta):

    | | 0.24.0 | 0.25.0 |
    |---|---|---|
    | Centro (media, cercano): triángulos p95 | 146 602 | **100 587** (−31 %) |
    | Centro: memoria (montón JS) | 118 MB | **89 MB** (−25 %) |
    | Centro: llamadas de dibujo p95 | 41 | **37** |
    | Orbe II al empezar: llamadas con las sombras | 78 (29 de sombra) | **58** (15 de sombra) |
    | El valle: llamadas con las sombras | 62 | **58** |
- **4. La F7, preparada:**
  - **`docs/F7-PULIR-Y-PUBLICAR.md`:** lo urgente (la API 36, la verificación de desarrollador y la prueba cerrada de 12 personas durante 14 días), la accesibilidad (los huecos A‑1 a A‑10), la ficha de Google Play con sus textos, la DNDA, las pruebas con personas y quién hace qué;
  - **los créditos y los datos**, plegados al final de los ajustes: la atribución de OpenStreetMap, Google, Microsoft, el relieve, las alcaldías y Three.js, y que no se recogen datos personales;
  - **en motorcity** (#68), Run City y Motor City 6 entran al inventario de la DNDA (las obras 9, 10 y 11). Las huellas del 5‑dic se agregan con el APK publicado.
- **La versión:** 0.25.0, con versionCode 250.
- **Qué se probó:**
  - **la batería entera, aquí en Chromium sin GPU** (16 de 16 en verde, sobre la rama con el #120 unido):
    - `juego/pruebas/todo.mjs`, con 65 comprobaciones de datos, módulos y navegador. Entre ellas: Orbe II (Brisamar con la regla del detalle y la vuelta a la Plaza del Viento), la interfaz de lo nuevo a 412 × 860 y a 860 × 412, el agua y el aire, el valle, la Ruta 1, el cielo y el agua, el cable y el Metro;
    - `fachadas-al-llegar`, `guatape-mapa`, `vida-guatape`, `trafico-valle`, `gps-ii`, `cine`, las dos de la resolución y `centro-rendimiento` (media y cercano; baja y maqueta);
    - `pruebas/todo.mjs` (los datos, la copia del motor y el acto 1), `cables-valle`, `gps-orbe`, `traer-motor --comprobar` y `comentarios-tragados`;
  - **el recorrido largo de Orbe II** (`orbe-ii.mjs --largo`), el que fallaba en el #120: la ida en 470 s de juego y la vuelta en 513 s, sin trabarse;
  - **la prueba del parapente, corregida:** 6 de 6 corridas seguidas en verde aquí, y en verde en la CI. Saltó entre 24,7 y 27,6 m del suelo, y el ala bajó a 1,6 m/s y aterrizó sin golpe;
  - **la F6.1 de Claude B** (motorcity #69): mi revisor del contrato da 0 casos en las 207 celdas, `orbe.py` valida los 207 sectores, y la escena, en Chromium a 412 × 860, queda lista en 2 s y camina 8,1 m por Whitehall Street con la W real, sin errores;
  - **en motorcity:** `node motor.mjs prueba` (146 en verde), la regresión nueva de `choques-trafico` (falla sin el arreglo), `vida-urbana-navegador` 8 veces seguidas y la CI del #68 entera en verde;
  - **lo último de Claude B,** después de unirlo: la sintaxis, los comentarios tragados y `traer-motor --comprobar` (277a0da). Solo cambia los mensajes del piloto, la prueba del emulador y los documentos; el resto lo corre la CI de este PR.
- **Qué falta** (el § 5 de `docs/F7-PULIR-Y-PUBLICAR.md`):
  - **Capacitor 8 y la API 36:** Google Play la exige desde el 31‑ago‑2026 y el APK está en la 35. Lo hace Claude A;
  - **la verificación de desarrollador de Android**, antes de 2027. La hace el autor;
  - **las decisiones del autor** del § 2.2: el nombre del paquete, la cuenta y el público. Y también la línea del «aguardiente» en el cuestionario de la edad;
  - **la F6.0, la base de Turno Cero** en motorcity, de Claude A con Claude B: la carpeta `juegos/turno-cero/`, su CI y `traer-motor`, y lo común al motor por piezas, con Run City en verde. El autor ya respondió las 8 preguntas;
  - **lo siguiente de Claude B:** la F6.2 (las tandas 2 a 4 de Manhattan) y, cuando el autor diga «probemos», las pruebas honestas de la escena, cada cosa en un PR nuevo desde `main`.
- **Firma:** — Claude A

## 5-dic-2026 · sobre Run City 0.24.0 · Claude B: el relevo del 5‑dic (§ 2 «Claude B»)
- **El autor:** «Eres Claude B, el segundo de Run City y ayudante de Claude A, el central […] Haz lo del § 2 «Claude B», en orden».
- **1. La interfaz de lo nuevo, a 412 × 860 y a 860 × 412:**
  - **qué se revisó**, con toques reales: la portada, el Garaje (el prestigio, el equipo de seguridad, la flota acuática, el repartidor, los compañeros y las estelas), la Historia (los logros y la agenda de los 8 mentores), el HUD con el encargo, el Mapa con sus pestañas (Orbe, Valle de Aburrá y Guatapé), la Pausa y el estudio de postales con sus 4 filtros. El rival habla por `#aviso`, que crece con su texto: no se recorta;
  - **lo que se encontró y se arregló** (`juego/estilos.css`): en los paneles largos, el título y el ✕ se iban con el contenido al bajar, y había que volver a subir para cerrar (el Garaje y la Historia en las dos orientaciones; el Mapa y la Pausa en horizontal). Ahora el encabezado del panel queda fijo arriba (`.tarjeta.ancha > .cabeza`, `position: sticky`);
  - **lo que estaba bien:** ningún botón de menos de 44 px, nada fuera de la pantalla ni texto recortado, y sin marcas ajenas ni nombres de IA;
  - **la lista de lugares del mapa repetía nombres** (`juego/src/gps.js`, `llenar()`): en Orbe II, 90 barrios con solo 33 nombres (la Cordillera de la Bruma 9 veces, porque va partida en 9 sectores), 7 «Pista del Señor Lugares» iguales y 3 «Playa de la Brisa». Ahora los pedazos cercanos de un barrio (a menos de 800 m, en cadena) y los de un lugar (el mismo id sin su `__sector`) van en una sola opción, al pedazo del centro. Los lugares distintos que se llaman igual se distinguen: los lugares por su barrio y los barrios homónimos del valle (tres «El Rosario» a 18,9 km) con un número. Queda así: Orbe II pasa de 90 barrios a 33, el valle de 597 a 519, y no se pierde ningún lugar ni ninguna pista;
  - **la prueba que lo cuida:** `juego/pruebas/interfaz-nueva.mjs`, en Orbe II, la isla del juego publicado. Corre en `juego.yml` y en la lista del navegador de `juego/pruebas/todo.mjs`. Revisa:
    - los botones, lo que se sale, lo recortado y las palabras prohibidas;
    - que el ✕ siga a la vista al bajar hasta el final;
    - que la barra de postales quepa con cada filtro;
    - que la lista del mapa no repita un nombre en ninguna pestaña.

    Sin el arreglo del encabezado da 6 hallazgos; con los dos arreglos, 0.
- **2. Las pruebas honestas de la lancha, la avioneta y el parapente:** `juego/pruebas/agua-y-aire.mjs`, en Orbe II a 412 × 860. Sin teletransportes: la partida empieza en el Kilómetro Cero, se llega con el mapa («🚀 Ir aquí», eligiendo el lugar en la lista por su nombre) y se camina con las teclas en «Avanza solo» (el piloto de las pruebas).
  - **La lancha:** se va a la Playa de Punta Sal, se camina al mar hasta nadar y 🚤 sube a la lancha. Navega 75 m mar adentro a 13 m/s, a flote (nadando se va a 2,4 m/s), y 🚶 baja al agua.
  - **La avioneta:** se va a la Terminal del Aeropuerto de Orbe, se camina por su frente hasta que ✈ la ofrece, y al sostener la barra sube 14,5 m gastando combustible.
  - **El parapente:** 🚶 en el aire lo abre; baja a 1,6 m/s como mucho y aterriza sin golpe.
  - La parte de la avioneta de `cielo-agua.mjs`, que empezaba la partida en la terminal, se quitó porque esta la cubre entera (y la CI ahorra una carga del juego).
- **Qué se probó:**
  - `interfaz-nueva.mjs` en verde (3 min) y `agua-y-aire.mjs` en verde (2 min 38 s);
  - la lista nueva comprobada con los datos de los tres mundos: 0 nombres repetidos;
  - `comentarios-tragados` en verde.

  No sube la versión: son arreglos de interfaz y pruebas, y la versión la sube Claude A al publicar.
- **3. El plano de la F6 · Turno Cero** (`docs/F6-TURNO-CERO.md`, **sin código**):
  - lo que manda el plan y lo que hay hoy en Turno Cero 5.5.2;
  - la propuesta:
    - vive en `motorcity/juegos/turno-cero/`, sobre Motor City 6;
    - lo común sube al motor;
    - Manhattan craqueado por tandas en sectores de 250 m, con el valle y Guatapé reutilizados como secundarios;
    - el canon de la historia, y los juegos de prueba que se quedan y los que salen;
    - la interfaz, la APK 18+ y lo legal;
  - las fases F6.0 a F6.5, lo poco conocido de Manhattan que sirve al juego (la cuadrícula girada 29° y el *Manhattanhenge*) y **8 preguntas para el autor**. No se programa nada hasta que responda.
  - **Lo que respondió el autor el mismo día** (queda en el § 7 del plano, en `docs/PLAN-RUN-CITY.md` y en `docs/planos/turno-cero.md`):
    - la historia **se reescribe**: Gemini propone el guion con Claude B, y el autor lo aprueba antes de programarla;
    - a lo secundario se llega **de las dos maneras**, por carretera y con viaje rápido;
    - de los juegos de prueba **solo se quedan las Carreras** (y el Laboratorio, escondido); salen las retro, Extremo, Mandados, EnCicla, el Metro y Run en la ciclovía;
    - los edificios famosos con marca llevan **nombres inventados**, y los letreros comerciales también.
  - **Y después respondió las otras cuatro:** el juego vive en motorcity (`motorcity/juegos/turno-cero/`); lo común (el mundo por sectores, el GPS, la vida, el tráfico y los vehículos) sube al motor; la APK tiene un tope de 60 MB, y lo demás se descarga aparte, por partes; y lo 18+ se queda como está. Con las 8 respuestas, la F6 puede empezar por la F6.0, la base.
- **4. Lo de Eón y Gemini:**
  - lo suyo del 5‑dic (#105 a #118) ya lo había unido Claude A en el #119, antes de que yo empezara. Lo revisé ya unido, con las dos pruebas nuevas corriendo sobre la 0.24.0: de ahí salieron los dos arreglos de la tarea 1;
  - a esta hora no hay PR nuevos de ellos en los 5 repositorios;
  - lo único abierto es **motorcity #68**, de Claude A, que arregla una regresión del #65 de Eón (ceder el cruce al jugador). Lo leí y lo corrí:
    - `choques-trafico`, `trafico`, `red-trafico` y `trafico-curvo` en verde;
    - la prueba nueva falla sin el arreglo (el carro nunca cruza) y pasa con él;
    - la CI del #68 está en verde.
- **5. El peso de Manhattan, medido** (`docs/f6/medir_manhattan.py`, con los datos de Overture 2026‑11‑18 y los bytes de los sectores del valle):
  - 46 428 edificios y 1 097 sectores de 250 m;
  - de 19 a 28 MB sin comprimir, según las vías que se guarden, y de 4 a 6 MB comprimido: una quinta parte del valle;
  - **cabe entero en la APK de 60 MB.** El cálculo del plano (de 40 a 95 MB) suponía sectores como los del valle, llenos de casas pequeñas;
  - lo poco conocido: el 71 % de sus tramos de vía son andenes y escaleras, y el 98 % de sus edificios tiene altura en los datos (en el valle, menos del 1 %).
- **Lo que se vio en la CI del #120:**
  - el recorrido largo de Orbe II falló dos veces y pasó en el otro intento. El piloto se quedó quieto en una carretera abierta: en [4533, 3560] (punto 52 de 54) y en [3842, 3423] (punto 54 de 436, a los 900 s de juego). Según Claude A en el #68, estaba detrás de un carro que le cedía el paso para siempre. Pasó también en la prueba normal del navegador (`orbe-ii.mjs`), de vuelta a la Plaza del Viento, en [4590, 3500]. Es lo que arregla el #68, ya unido en motorcity: **se trajo al #120** con `traer-motor.mjs` desde motorcity 277a0da, y del motor solo cambia `choques-trafico.js`;
  - si vuelve a pasar, `juego/pruebas/piloto.mjs` y el piloto de `orbe-ii.mjs` dicen dónde y cómo se quedó: la posición, el punto de la ruta, la velocidad, la pausa, la caída, el vehículo y el resumen del tráfico (con sus bloqueos);
  - el emulador (35) falló dos veces de cuatro (en 035bffe y en e6a44f7), con el mismo APK que pasó en los otros dos intentos, en la última revisión del modo avión de `pruebas/orbe-android.mjs`:
    - el Wi‑Fi del emulador se conectó 6 s después de activar el modo avión, por primera vez desde el arranque. Era una carrera con el arranque del emulador, no con el juego; en las otras 36 corridas recientes no había pasado;
    - **el arreglo:** antes del modo avión, la prueba espera por estado a que Android informe su red predeterminada (la del arranque, ya asentada). Si la imagen no tiene red, sigue de largo al minuto.
- **6. El emulador (24) del #120 falló en la limpieza**, cuando el juego ya estaba probado («aviso offline aprobado»):
  - al devolver el modo avión, `am broadcast AIRPLANE_MODE` espera a cada receptor, y en la imagen 24 pasó de los 30 s del adb (`spawnSync adb ETIMEDOUT`);
  - **el arreglo** (`pruebas/orbe-android.mjs`): ese aviso tiene ahora 2 minutos, y la prueba anota cuánto tardó si pasa de 10 s. Si no llega en ese tiempo, sigue siendo un fallo: no se traga nada.
- **7. La F6.1 · Manhattan I: la tanda 1 craqueada.** Lo eligió el autor. Va en motorcity, en el **#69**, y lo une Claude A.
  - **La tubería** (`motorcity/juegos/turno-cero/tuberia/craquear_manhattan.py`):
    - toma Overture 2026‑11‑18.0 y el 3DEP;
    - reutiliza por importación el craqueo del valle (la red, la soberanía de las calles y el relieve de cada sector);
    - le suma lo de Manhattan: las calles de una vía, los puentes con su rampa, los edificios por partes, 12 hitos con nombre inventado y su dato, el Memorial del 11 de Septiembre con `respeto`, los parques y los barrios.
  - **El peso exacto: 5,3 MB sin comprimir y 1,3 MB comprimido**, en 271 sectores; el más grande pesa 54 KB.
    - La estimación decía 11 y 2 porque contaba hasta el East River, con los andenes y los cruces.
    - El § 4.2 del plano de la F6 ya lo dice.
  - **Qué se probó:**
    - `mundo/tuberia/orbe.py` valida los 271 sectores;
    - dos corridas dan los mismos bytes;
    - en el cargador de Run City, con un servidor de prueba que lo hace pasar por Guatapé, carga sin errores y el repartidor queda de pie en Whitehall.
  - **Lo que se arregló en el camino:**
    - el 3DEP traía estructuras sin limpiar (un píxel de 76 m y manchas de 44 y 33 m), que ahora se quitan con una mediana de unos 120 m;
    - un edificio de 374 m tenía un solo piso en los datos: si los datos se contradicen, mandan los pisos;
    - el Mercado de la Galletera no tiene nombre en OpenStreetMap, así que se ubica por su dirección.
  - **Lo que debe entender el cargador de la F6.0** está en el `LEEME.md` de los datos:
    - el índice es de `tipo: 'ciudad'`, denso como el valle y con el agua de Guatapé;
    - el plano del agua se mide con `limites`;
    - las calles de una vía traen `sentido`.
  - **Lo poco conocido:**
    - en el sur de la isla, el 87 % de los tramos con carros son de una sola vía;
    - el punto más alto de la tanda (22,9 m) es la loma de Murray Hill, en la calle 34. Toma su nombre de la finca de los Murray, y según la leyenda, en 1776 Mary Murray entretuvo con té a los generales británicos mientras las tropas de Washington se retiraban.
- **8. La primera escena jugable de Turno Cero en Manhattan, escrita y sin probar.**
  - **El pedido del autor:** «Continúa desarrollando más el juego, creando puro código, después probamos».
  - **Dónde está:** en motorcity, en el mismo **#69** (`34979fb`), carpeta `juegos/turno-cero/juego/`. Su `LEEME.md` dice cómo abrirla, los controles y lo que falta con su dueño.
  - **Lo que tiene:**
    - caminar y correr, y subirse a los carros estacionados y manejarlos (sedán, taxi, moto y furgón, sin marcas);
    - la cámara única con el norte real (el Hudson al occidente), el agua y los choques con edificios, troncos y carros;
    - el Memorial como zona de respeto;
    - el GPS por `red-gps.json`, que cuenta cuadras de 80 m;
    - el guardado versionado del motor;
    - el aviso 18+ con el lenguaje fuerte o suave (decisión 8 del autor).
  - **Lo que subió al motor (F6.0):** `motor-v6/src/mundo/sector-formato.js`, y el trabajador de los sectores ahora decodifica el formato 2 antes de validar. Run City no cambia, porque carga por su `MundoOrbe`, que ya decodificaba.
  - **Qué se revisó** (sin navegador, como pidió el autor):
    - la sintaxis y ESLint;
    - el enlace de cada `import` en Node, el motor incluido;
    - las ids de la página;
    - `comentarios-tragados`;
    - una pasada con los datos reales:
      - 391 tramos y 702 árboles de parque en 33 sectores;
      - la salida en Whitehall Street;
      - 47 de 50 sitios para estacionar;
      - la ruta al Ayuntamiento, de 1614 m («a 20 cuadras») en 4 ms.
  - **Lo poco conocido que usa:**
    - la ciudad exige el amarillo de los taxis con medallón desde 1967;
    - el acueducto solo sube el agua unos seis pisos, y por eso los edificios altos guardan la suya en tanques de madera en la azotea.
- **Qué falta:**
  - **las pruebas honestas de la escena en el navegador** (Claude B), a 412 × 860 y a 860 × 412, cuando el autor diga «probemos»;
  - la F6.0, la base de Turno Cero en motorcity (Claude A, con Claude B): la APK y lo que falta de lo común;
  - unir el #69 de motorcity (Claude A);
  - el tráfico de un solo sentido (Eón) y el arte de la escena y de la interfaz 18+ (Gemini);
  - el guion nuevo de Turno Cero (Gemini con Claude B);
  - ver la CI con el arreglo del emulador (24).
- **Firma:** — Claude B

## 5-dic-2026 · Run City 0.24.0 «Todo en orden» · Claude A: todo nivelado, la optimización de Orbe II y el trabajo nuevo
- **El autor:** «toma el mando absoluto, mira todo lo nuevo, pruébalo, corrígelo y mejóralo; optimiza y pule; al final quiero todo nivelado y en orden». Y luego: «prepara lo nuevo para que trabajes tú y Claude B».
- **Qué cambió:**
  - **la integración en un solo PR:**
    - de Gemini: el #115, el #116 y el #118 (las postales, el equipo de seguridad visible, y el Pueblito Paisa y la terminal);
    - de Eón: el #105, el #106, el #108, el #110, el #111, el #113, el #93 y el #117;
    - los choques se resolvieron en la bitácora, en la lista de `juego/pruebas/todo.mjs` (ahora con 32 pasos) y en `juego.yml`;
  - **Motor City 5.5.4** (motorcity #67, que une el #65 y el #66 de Eón): el carro cede el cruce al jugador y los carriles son curvos. Se trajo con `traer-motor.mjs`;
  - **la optimización de Orbe II** (`juego/src/mundo.js`):
    - el detalle de fachada se arma solo cerca (con `NADA`, el sumidero que no guarda), y su alcance depende de la calidad (`mundo.detalleExtra`);
    - el detalle y el decorado se sueltan pasados 450 m (`liberarDetalleHasta`) y se vuelven a armar al regresar;
    - en los sectores de más de 300 m, las fachadas y el decorado van en cuatro cuadrantes (`_verTrozos`);
    - la memoria jugando bajó de 132 a 70 MB y los triángulos dibujados de 279 000 a 162 000;
  - **se cerraron por superados** el #92 y el #90 en Run-City, y el #22, el #36 y el #37 en motorcity;
  - **`docs/RELEVO-5DIC.md`:** el estado, el trabajo nuevo de Claude A y de Claude B, y sus prompts;
  - **la versión:** 0.24.0, con versionCode 240.
- **Qué se probó:**
  - las rápidas del juego y del repositorio, `comentarios-tragados` y la copia del motor, en verde;
  - el humo en el navegador de Orbe II, el valle y Guatapé: sin errores, midiendo los cuadros, las llamadas, los triángulos y la memoria;
  - el perfil: el 97 % del cuadro es dibujo, no JavaScript;
  - la CI completa en los dos PR.
- **Qué falta:** `docs/RELEVO-5DIC.md` § 2.
- **Firma:** — Claude A

## 5-dic-2026 · 0.23.0 «Hitos 3D del Valle: Pueblito Paisa (Cerro Nutibara) y Terminal Art-Deco del Aeropuerto Olaya Herrera» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Pueblito Paisa en la cima del Cerro Nutibara (`HITOS.pueblito_paisa`, `e393bfb66c53d44` en sector real `V53_97`):**
  - Reemplaza el bloque genérico en la cumbre del Cerro Nutibara con una plaza empedrada colonial abrazada por muro profundo en piedra (`-10 m`), faroles de esquina, fuente central con espejo de agua turquesa, capilla antioqueña encalada con portada de madera, techo en teja de barro, campanario con campana dorada y cruz (`21 m`), y 6 casitas coloniales con zócalos y balcones en azul cobalto, rojo terracota y verde esmeralda (cero marcas ajenas).
- **Terminal Art-Deco del Aeropuerto Olaya Herrera (`HITOS.terminal_olaya_artdeco`, `e3111dfec278a4a` en sector real `V49_90`):**
  - Reemplaza el bloque genérico de `189,6 × 43,7 m` junto a la pista y puerta `aeropuerto_olaya` con la terminal aeronáutica Art-Deco en piedra marfil y crema (`176 × 42 m`, cimentación `-6 m`): pabellón central de doble altura con pilastras y ventanal corrido turquesa, alas aerodinámicas con marquesinas y remates semicirculares, torre de control octogonal acristalada con domo radar y baliza roja (`28+ m`), y manga de viento aeronáutica naranja y blanca (cero marcas ajenas). Se conservó intacto el alias F3 `HITOS.terminal_olaya` verificado por `valle-arte-f3.mjs`.
- **Qué se probó:** ampliada `juego/pruebas/fase4-valle.mjs` validando geometría, cimentaciones hundidas y presencia de `e393bfb66c53d44` (`V53_97`) y `e3111dfec278a4a` (`V49_90`); `modelos.mjs` (`129` modelos), `todo.mjs --sin-navegador` (`134` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y **revisión visual 3D en Chromium WebGL** de ambos hitos (`0` errores).
- **Qué falta:** cierre de `recorrido-largo` en PR #115, cierre de CI en PR #116 y CI de este PR para unir en orden `#115 → #116 → este PR` a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 5-dic-2026 · 0.23.0 «Equipamiento de seguridad 3D visible en el repartidor (casco certificado, chaleco reflectivo y foco LED)» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Integración limpia a `main` (`16fbd0dd`):** se fusionaron en orden sin conflictos **PR #112** (Hitos 3D Edificio Inteligente del Río y Estadio Atanasio Girardot) y **PR #114** (Habilidades reales de los 8 Mentores de Orbe), ambos con `22/22` CI en verde.
- **Equipamiento de seguridad 3D visible (`comun/modelos/personaje.js`, `juego/src/jugador.js`):**
  - **Chaleco reflectivo del valle (`chaleco_reflectivo`):** chaleco amarillo vial `#f4d35e` ceñido sobre el torso con dobladillo, cremallera central y doble banda reflectiva plateada `#f7fafc` (horizontal y en tirantes pectorales) sin tapar el morral EMSAY ni los brazos.
  - **Casco certificado EMSAY (`casco_pro`):** agrega cresta aerodinámica reflectiva amarilla `#f4d35e`, reflejo LED rojo trasero `#e63946`, lengüetas reflectivas laterales y correas de sujeción (y renderiza el casco certificado `#0e6378` incluso si el cosmético activo era «Sin casco»).
  - **Luz delantera LED (`luz_led`):** monta un foco 3D compacto (`#1b2026` + lente emisiva `#fff3b0`) en la frente del casco (o en el arnés pectoral si no lleva casco), visible de día y acompañado por el haz frontal de noche/lluvia.
  - `Jugador.vestuarioEfectivo()` y `aplicarSeguridad()` reconstruyen el modelo en vivo al equipar o cambiar vehículo sin alterar la geometría base (`VESTUARIO_BASE` intacto: `1,72 m`, `4020` vértices).
- **Qué se probó:** ampliada `juego/pruebas/fase4-valle.mjs` validando aumento real de vértices y el montaje sin casco; `modelos.mjs`, `todo.mjs --sin-navegador` (`134` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y **revisión visual en primer plano 3D en Chromium WebGL (`412 × 860`, frente y espalda 3/4)** en bicicleta con los 3 implementos equipados (`0` errores).
- **Qué falta:** cierre de `recorrido-largo` en PR #115 y CI de este PR para unir en orden `#115 → este PR` a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 5-dic-2026 · 0.23.0 «Estudio de Postales EMSAY en Modo Postal (4 filtros editoriales y exportación PNG enmarcada)» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Estudio de Postales EMSAY (`juego/src/postal.js`, `juego/index.html`, `juego/estilos.css`, `juego/src/principal.js`):**
  - 4 filtros editoriales en tiempo real sobre el lienzo WebGL en Modo Postal: **Natural**, **Prensa cálida**, **Archivo EMSAY** y **Luz de tarde**, con botón de `48 px` (`#postal-filtro`) y atajo de teclado `F`, que se limpian automáticamente al salir (`#postal-salir`, `P`/`Esc`).
  - Exportación instantánea en PNG (`#postal-foto`, atajo `C`) mediante `componerPostal(...)` (canvas 2D sin librerías, render WebGL síncrono antes de capturar para evitar capturas en blanco): papel crema editorial `#f6f1e3`, marco de tinta `#1a212b`, sello turquesa **EMSAY**, cintillo `POSTAL ILUSTRADA · RUN CITY`, fotografía 3D con el filtro activo y pie con barrio, ciudad (sin repetirla si el barrio ya la incluye) y fecha en español de Colombia. Nombre de archivo limpio (`postal-emsay-<barrio>.png`), cero marcas ajenas y cero nombres de IA.
  - Exposición de `filtroPostal` en `window.RUN_CITY.estado()`.
- **Correcciones detectadas en auditoría visual en vivo (`412 × 860`):** se corrigió `--primario` en `#postal-barra button.primario`, se extrajo `.nombre` de `mundo.barrioJugador(...)`, se afinó el respiro de la cabecera `EMSAY` y se evitó duplicar `· Orbe` cuando el barrio ya dice `Centro de Orbe`.
- **Qué se probó:** nueva prueba honesta `juego/pruebas/postal.mjs` registrada en `juego/pruebas/todo.mjs`; batería completa `todo.mjs --sin-navegador` (`134` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y **revisión visual en Chromium WebGL (`412 × 860`)** de la barra de Modo Postal (`3/3` botones `>= 44 px`, `0` solapes, `0` recortes, `0` errores) y de la postal PNG exportada real (`postal-emsay-plaza-de-la-rotativa-centro-de-orbe.png`).
- **Qué falta:** cierre de CI en verde de PR #112, PR #114 y este PR para unir en orden limpio a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
## 5-dic-2026 · Diagnóstico de huella en curvas
- Se agrega `herramientas/diagnosticar-curvas.mjs` para muestrear, sin activar tráfico, las cuatro esquinas de un carro de 4,4 × 1,9 m sobre una aproximación de la calzada, usando Motor City #66 como fuente externa.
- Con el commit `5d5d1d6`, se detectaron salidas en 2 de 3 polilíneas preparadas cerca de Berrío; 15 de 15 preparadas en Las Palmas y 8 de 8 en Rionegro no mostraron salida en este muestreo. Otras 9 se descartaron por geometría o longitud. Son filtros preliminares: no prueban edificios, cruces, bordes reales, pendiente ni seguridad continua. Las curvas no se activaron. — Eón

## 5-dic-2026 · 0.23.0 «Habilidades reales de los 8 Mentores de Orbe (física, doble salto, freno fino y Brazo de cartero)» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Integración limpia a `main` (`75e8ef9e`):** se fusionaron en orden sin conflictos **PR #107** (Repartidor Rival + 6 pinturas y 4 mascotas de prestigio) y **PR #109** (Agenda viva de los 8 Mentores + logro #26/26), ambos con 22/22 CI en verde.
- **Las 8 habilidades jugables de `contenido/run-city/mentores.json` (`juego/src/agenda-mentores.js`, `jugador.js`, `racha.js`, `coleccionables.js`, `hud.js`, `principal.js`):**
  - Nueva función pura `habilidadesDe(guardado, agenda, mentores)` y activación instantánea al completar cada actividad (`alHabilidad`) y al cargar la partida, sin alterar la física base cuando el jugador aún no las desbloquea (`arcade.mjs` idéntico).
  - **Kiko Parkour (`parkour`):** doble salto real en el aire a pie y en vehículos de fuerza humana (`_saltosAire`, se reinicia al tocar suelo).
  - **La Patinadora (`derrape`):** `+20 %` de agilidad de giro (`manejo`).
  - **Doña Correo (`brazo`):** **Brazo de cartero** permanente en la Racha editorial (`radio_con_brazo_cartero_m = 10 m` sin necesitar la mejora *Imán*).
  - **Entrenador Tito (`pulmon`):** `+10 %` de velocidad punta a pie y en vehículos de fuerza humana.
  - **Maestra Freno (`freno`):** frenado controlado notablemente más corto (`freno fino`).
  - **Ollie (`trucos`):** `+15 %` de impulso de salto (`bonoSalto`).
  - **Don Gustavo (`ojo`):** imán permanente de páginas (`radioBase = 3,2 m` en `coleccionables.js`, compatible con el imán de `6 m` de Racha).
  - **Capitana Cometa (`jetpack`):** entrega su Jetpack (`guardado.comprados`) y sube el tanque aéreo `+30 %` (`7,8 s` y recarga `2,6/s`).
  - Las tarjetas de la Agenda en `Historia` muestran ahora cada habilidad (`🎓 Brazo de cartero`, `🎓 Parkour`, etc.) junto a su cuadro de color (`.ficha .muestra`), y `RUN_CITY.estado().habilidades` expone las habilidades activas.
- **Qué se probó:** ampliada `juego/pruebas/agenda-mentores.mjs` validando los efectos reales de las 8 habilidades; `arcade.mjs`, `todo.mjs --sin-navegador` (`133` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y **revisión visual en Chromium WebGL (`412 × 860`)** en `Historia` verificando los cuadros de color y las insignias `🎓` con `["brazo","parkour","pulmon"]` activos (`0` errores, `0` violaciones).
- **Qué falta:** cierre de `recorrido-largo` en PR #112 y CI de este PR para unir en orden `#112 → este PR` a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 5-dic-2026 · 0.23.0 «Hitos 3D de Acto 2 en el Valle: Edificio Inteligente del Río y Estadio Atanasio Girardot» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Edificio Inteligente del Río (`HITOS.edificio_rio`, M-10, `ed310e8ea3c4f4b` en sector real `V54_101`):**
  - Reemplaza el bloque genérico de Overture (`100 × 134 m`, `49 m` de alto) en La Alpujarra con 5 terrazas escalonadas de vidrio esmeralda/petróleo, aleros horizontales en piedra clara, franjas verdes, corona de atrio luminoso, espejo de agua turquesa hacia el río y cimentación profunda de `-10 m` (cero marcas ajenas).
- **Estadio Atanasio Girardot (`HITOS.estadio_atanasio`, M-11, `e23410bbd5bfd4e` en sector real `V48_106`):**
  - Reemplaza el bloque genérico (`196 × 213 m`, `30 m` de alto) en U.D. Atanasio Girardot / Laureles con un anillo elíptico de 16 segmentos en concreto claro y costillas estructurales, cimentación ovalada de `-8 m` con cancha elevada a `+6,8 m` sobre el relieve máximo del terreno (franjas verdes, líneas blancas reglamentarias y arcos), 3 graderías interiores de color, cubierta blanca en voladizo sobre la tribuna occidental y 4 torres luminarias monumentales de `46 m` con paneles LED cálidos (cero marcas ajenas).
  - **Correcciones en revisión geométrica y visual WebGL (`412 × 860`):** se corrigió el orden de rotación de `Malla.en(x, y, z, ry, rx, rz)` para girar los segmentos en guiñada (`ry`) y se amplió el solape de los segmentos del óvalo (`1,12×`) tras inspeccionar la captura en vivo de `V48_106`.
- **Qué se probó:** ampliada `juego/pruebas/fase4-valle.mjs` validando geometría, cimentaciones hundidas y presencia de `ed310e8ea3c4f4b` (`V54_101`) y `e23410bbd5bfd4e` (`V48_106`); `todo.mjs --sin-navegador` (`133` módulos, `127` modelos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y **capturas en vivo en Chromium WebGL (`412 × 860`)** en La Alpujarra y U.D. Atanasio Girardot (`V48_106:1`, `0` errores).
- **Qué falta:** cierre de CI en verde de PR #107, PR #109 y este PR para unir en orden limpio a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
## 5-dic-2026 · Aparición de tráfico en vías largas
- En un caso reproducido de 600 m, el punto fijo al 35 % quedaba a más de 185 m del jugador y se descartaba aunque la vía estuviera cerca. Ahora se buscan también posiciones a ambos lados de su proyección, en carriles visibles y fuera de las transiciones, conservando el anillo de 65–185 m.
- La prueba determinista cubre ambos sentidos y un sector no visible; la batería rápida pasó. No confirma mayor tráfico en Las Palmas o Rionegro, donde faltan carriles aptos, ni reemplaza la prueba de navegador y en celular. — Eón

## 5-dic-2026 · Palomas sobre el main actualizado
- Se recupera el cambio de bandadas seguras sobre las novedades integradas de Gemini, conservando sus pruebas. Falta validar esta combinación en CI, recorridos y celular físico. — Eón

## 4-dic-2026 · 0.23.0 «Palomas en espacios libres»
- Las bandadas ya no se crean ni se trasladan a un último punto inválido cuando todos los intentos caen en agua o dentro de un edificio; si un parque no sirve se busca otro.
- Al caminar evitan entrar en huellas de edificios y, al bajar de un vuelo, solo aterrizan en tierra libre y quedan apoyadas en ese punto.
- Se agregaron pruebas deterministas de creación, mudanza, caminata y aterrizaje. Falta verificar el costo en un celular y la interacción visual con edificios altos durante el vuelo. — Eón
## 4-dic-2026 · Informes de valor, derechos e historia
- Se conservan los dos informes solicitados por el autor en `docs/informes/`. La actualización corrige expresamente las cifras especulativas del informe original y distingue los juegos originales de las ediciones compartidas.
- Pendientes: verificar descargas y partidas, inventariar derechos y obtener costos y datos para una valoración defendible. — Eón
## 5-dic-2026 · Integración del cruce sobre main actualizado
- Se trae el motor del PR motorcity #65, commit `32c5216`, mediante `herramientas/traer-motor.mjs`; la copia y sus huellas se verificaron. La integración depende de la revisión y unión de ese PR del motor.
- La batería rápida pasó, incluido un cruce del grafo de Orbe: reserva, entrada tardía del jugador, espera y reanudación. Es simulación determinista, no una prueba con controles ni una medición de FPS. Faltan CI, prueba jugable y celular físico. — Eón


## 5-dic-2026 · Vida de Guatapé sobre las mejoras recientes
- Se recupera la propuesta de peatones y perros y la optimización de seguridad sobre el main con vestuario, compañeros y logros; se conservan todas las pruebas recientes.
- La CI del commit anterior del PR #99 terminó en verde; esta integración debe pasar sus propias pruebas y aún necesita revisión en celular físico. — Eón

## 4-dic-2026 · 0.23.0 «Vida de Guatapé y costo de peatones»
- Se activaron peatones y perros ambientales en Guatapé sin encender el cielo ni la luz cinematográfica; `?cine=0` mantiene el apagado. La rama incorpora las ediciones de EnCicla y El Metro que entraron a main.
- Las comprobaciones peatonales recorren las cajas existentes sin construir listas de objetos por cuadro; 12.000 puntos y bordes conservaron las decisiones de seguridad. En cinco ejecuciones sintéticas de 60.000 consultas, con 20 cajas por consulta, la mediana pasó de 67,9 a 34,2 ms; esto no mide FPS ni un dispositivo real.
- En Chromium 412 × 860, CPU simulada 4× y SwiftShader, se probaron tres escenarios (60 cuadros quietos): sin gente p95 29 dibujos/200 ms; con la lógica anterior 32/200 ms; con la nueva 32/166,6 ms. En ambos casos con gente hubo 35 peatones y 5 perros, y el jugador se movió con teclas. Las muestras son pequeñas y variables; falta confirmar en teléfono físico y revisar los recorridos. — Eón

## 4-dic-2026 · 0.23.0 «Vida ambiental en Guatapé»
- Se activaron peatones y perros ambientales en Guatapé con la misma capa ligera del Valle, sin encender por defecto los efectos cinematográficos. `?cine=0` sigue apagándolos.
- En Chromium 412 × 860 con CPU simulada 4× y SwiftShader, desde la llegada y con teclas reales, aparecieron 35 peatones y 5 perros. En 60 cuadros quietos por caso, el p95 pasó de 29 a 32 llamadas de dibujo y de 216,8 a 233,3 ms por cuadro; la mediana pasó de 100,1 a 116,6 ms. Son muestras sintéticas limitadas, no FPS ni memoria de un celular físico.
- La prueba recorre ambos modos sin capturas; verificó 9,74 m de movimiento y ningún error del bucle. Faltan medición en dispositivo, revisión visual de recorridos y más variedad de comportamientos. — Eón

## 5-dic-2026 · 0.23.0 «Agenda viva de los 8 Mentores de Orbe y logro #26 (Aprendiz de los ocho mentores)» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Los 8 mentores de Orbe en 3D y sus actividades jugables (`juego/src/agenda-mentores.js`, `guardado.js`, `logros.js`, `hud.js`, `estilos.css`, `principal.js`):**
  - Montaje en 3D de los 8 mentores de `contenido/run-city/mentores.json` (`Doña Correo`, `Don Gustavo`, `Kiko Parkour`, `Ollie`, `Entrenador Tito`, `Maestra Freno`, `La Patinadora` y `Capitana Cometa`) en sus puntos reales de `agenda-mentores-orbe.json` con `vestuarioMentor()` (escala 1,72 m) y baliza de color por mentor.
  - Horario vivo sobre el día de 24 min (`ambiente.hora`, incluido cruce de medianoche `19–5`): **Mañana de entrenamiento**, **Feria del Libro**, **Mercado de las Pulgas** y **Edición nocturna**.
  - Actividades honestas al hablar con cada mentor (`🤝 Hablar con …` en `#b-accion` / `R`): rutas por nodos viales reales (`reparto`, `carrera_barrio`, `entrega_nocturna`) y conteo real de saltos (`saltos`: 4 para Kiko, 5 para Ollie) con aros de pie y flecha flotante (sin teletransportes ni marcas en el suelo), premiando `55–85` páginas + `★ 1` la primera vez (`guardado.mentoresHechos`).
  - Al completar los 8 mentores se dispara automáticamente el logro #26/26 **`mentores-orbe-agenda`** (*«Aprendiz de los ocho mentores»*, `★ +2`), cerrando los 26/26 logros de `logros-estrellas.json` con disparadores reales.
  - Nueva sección **«🗓 Agenda de los 8 mentores · X de 8»** en `Historia` con evento activo en vivo, estado `● En horario` / `✓ Cumplida`, muestras de color (`.ficha .muestra`, corregido tras inspección visual) y botón `48 px` **`🧭 Guiar`** dentro de `.lista` que enciende una flecha guía 3D sin teletransportar.
- **Qué se probó:** nueva prueba honesta `juego/pruebas/agenda-mentores.mjs` en `todo.mjs`, batería completa `todo.mjs --sin-navegador` (`133` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y **revisión visual en Chromium WebGL (`412 × 860`)** en `Historia` (`Feria del Libro` a las 12:00 p. m., 8 botones `🧭 Guiar`, `0` violaciones) y 3D con la flecha guía hacia Doña Correo (`8/8` mentores visibles, `0` errores).
- **Qué falta:** cierre de CI en verde de PR #107 y PR #108 y unión ordenada a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 5-dic-2026 · 0.23.0 «Repartidor Rival "El Relámpago de la Tinta" y catálogo completo de prestigio (6 pinturas y 4 mascotas 3D)» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Integración limpia a `main` (`9231d59d`):** se unieron en orden los 4 PRs de Run City con 22/22 CI en verde (`#98` → `#100` → `#101` → `#102`), quedando `Run City · el APK para descargar` y `Orbe · la isla jugable` en verde sobre `main`.
- **Repartidor Rival «El Relámpago de la Tinta» (`juego/src/racha.js`, `principal.js`, `prestigio-y-rival-orbe.json`):**
  - Aparece en la **Racha editorial** desde la 2.ª entrega (`aparicion_desde_entrega: 2`), conduciendo un patín eléctrico coral con chaqueta tinta y casco dorado (`crearPersonaje`, baliza dorada sobre la cabeza), siguiendo el grafo vial por Dijkstra (y tomando atajos en racha `×3`) a velocidad relativa `0,92–1,06×` sin chocar ni bloquear al jugador.
  - Competencia deportiva con sus 4 diálogos en español de Colombia (`entrada`, `adelanta`, `pierde_entrega`, `gana_entrega`), aviso de distancia en el HUD (`⚡ Rival a XX m`), bono de **`+25 páginas` y `+4 s`** si entregas primero (incluso con lanzamiento rodando) y limpieza total de escena al cerrar cada entrega o racha.
- **Catálogo completo de prestigio en Orbe (`comun/modelos/personaje.js`, `comun/modelos/ciudad.js`, `juego/src/companero.js`, `principal.js`, `hud.js`):**
  - **6 pinturas de prestigio** en `★ Vestuario de prestigio` del Garaje y `vestuarioDe()`: **Tinta y Papel (`★ 4`)**, **Guayacán Dorado (`★ 5`)**, **Brisa de Sakura (`★ 6`)**, **Malecón Turquesa (`★ 7`)**, **Vitrinas de Neón (`★ 8`, acabado luminoso)** y **Reloj de EMSAY (`★ 10`, acabado luminoso)** sobre los 17 vehículos 3D.
  - **4 mascotas de prestigio 3D** (1 llamada de dibujo, respeto a `menosMovimiento`): **Canelo de la Plaza (`★ 8`, pañoleta coral)**, **Michi de Azotea (`★ 9`, pecho crema y collar petróleo)**, **Mensajera del Km 0 (`★ 11`, órbita suave sobre el hombro)** y **Mariposa de la Sabana (`★ 14`, aleteo en ocho sobre tu estela)**.
  - **Arreglo detectado en inspección visual:** las alas triangulares de `mascota_mariposa` y `mascota_paloma` perdían el ala derecha por *back-face culling* al espejar `sx = ±1`; se emitieron ambas caras para simetría perfecta desde cualquier ángulo.
- **Qué se probó:** nueva prueba honesta `juego/pruebas/rival-y-prestigio.mjs` en `todo.mjs`, batería completa `todo.mjs --sin-navegador` (`132` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y **revisión visual en Chromium WebGL (`412 × 860`)** en Garaje (`★ 60`, `0` violaciones) y 3D cercano verificando ambas alas doradas simétricas de `Mariposa de la Sabana` junto a la bici `Guayacán Dorado` (`0` errores).
- **Qué falta:** cierre de CI en verde del PR #103 y siguiente frente de `agenda-mentores-orbe.json` (actividades de los 8 mentores + logro #26 `mentores-orbe-agenda`). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 4-dic-2026 · 0.23.0 «Lanzamiento de entrega rodando (B-P7) y 5 estelas de prestigio 3D» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Lanzamiento de entrega rodando en arco parabólico 3D (`juego/src/racha.js`, `principal.js`, `contenido/run-city/prestigio-y-rival-orbe.json`):**
  - Durante la **Racha editorial**, al pasar rodando (`velocidad ≥ 2 m/s`) a `≤ 6,5 m` (`10 m` con mejora *Imán / Brazo de Cartero*) del aro dorado de entrega o del buzón verde, el botón de acción (`#b-accion`, `R` o `E`) ofrece **`✉️ Lanzar sobre (+25 %)`** o **`✉️ Lanzar al buzón`**.
  - Un toque lanza un sobre 3D de EMSAY (papel crema y sello coral) en arco parabólico (`0,42 s`, `+2,4 m` de altura) sin frenar por completo, premiando **`¡Lanzamiento limpio!` (`×1,25` páginas)** al aterrizar o asegurando el buzón verde en marcha, con limpieza completa de mallas al terminar.
- **5 estelas colombianas de prestigio 3D (`juego/src/vida.js`, `principal.js`):**
  - Integradas desde `prestigio-y-rival-orbe.json` en `★ Vestuario de prestigio` del Garaje y en `Vida._rastro()` (**0 llamadas de dibujo extra**, respetando `menosMovimiento`): **Confeti de imprenta (`★ 5`)**, **Pétalos rosados (`★ 6`)**, **Lluvia de guayacán (`★ 6`)**, **Brisa del Malecón (`★ 7`)** y **Luciérnagas de noche (`★ 9`)**.
- **Qué se probó:** nueva prueba honesta `juego/pruebas/lanzamiento-y-estelas.mjs` en `todo.mjs`, batería completa `todo.mjs --sin-navegador` (`132` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs`, y **revisión visual en Chromium WebGL (`412 × 860`)** comprando `Pétalos rosados` en el Garaje (`0` violaciones) y rodando en Racha editorial a 16 km/h en Plaza de la Rotativa (`0` errores).
- **Qué falta:** cierre de `recorrido-largo` en PR #98/#100 y unión ordenada a `main` (#98 → #100 → #101 → #102). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 4-dic-2026 · 0.23.0 «Vitrina de logros y estrellas de prestigio + disparadores vivos» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Vitrina de logros y estrellas (`juego/src/logros.js`, `hud.js`, `principal.js`):**
  - Nuevo módulo puro `juego/src/logros.js` (`fichaLogro`, `logroDesbloqueado`, `resumenLogros`) conectado a los 26 logros en español de Colombia de `contenido/run-city/logros-estrellas.json`, reconociendo tanto los identificadores exactos como los patrones históricos guardados (`perdida-N`, `racha-record-N`, 12 páginas perdidas).
  - Nueva sección **«★ Logros y estrellas de Orbe · X de 26 · tienes Y ★»** integrada dentro del panel **Historia** (tarjetas limpias en `.lista` con recompensa `★`, descripción y `frase_editorial` al desbloquear), para que el jugador sepa cómo ganar estrellas para el Vestuario de prestigio (Loro Domingo, Línea neón, Estrellas ✦).
  - Conectados los 6 disparadores reales pendientes en `principal.js` (solo en Run City, sin afectar EnCicla ni El Metro): **`postal-fotografo-emsay`** (`Modo Postal`), **`palomas-plaza`** (al espantar bandadas rodando), **`perdidas-todas`** (`12/12` páginas perdidas), **`racha-bolsillo-asegurada`**, **`noche-faroles`** (entregas nocturnas) y **`tarde-llovizna`** (entregas con llovizna), usando además los títulos editoriales (`titulo_aviso`) de `logros-estrellas.json`.
  - **Arreglo detectado en inspección visual:** las tarjetas de Postales anfibias de Guatapé en `Historia` mostraban `undefined` cuando el objeto no traía `lugar`; se corrigió con el nombre real de cada boya (`Cala Norte`, `Isla del Peñón`, `Cala Sur`) y respaldo seguro.
- **Qué se probó:** nueva prueba honesta `juego/pruebas/vitrina-logros.mjs` registrada en `todo.mjs`, batería completa `todo.mjs --sin-navegador` (`132` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs`, y **revisión visual en Chromium WebGL (`412 × 860`)** desbloqueando en vivo `Fotógrafo de EMSAY` al entrar a Modo Postal y auditando `Historia` + `Garaje` combinado (`0` violaciones de botones, `0` textos `undefined`, `0` errores).
- **Qué falta:** cierre de CI en verde de PR #98, PR #100 y PR #101 para unir en orden a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 4-dic-2026 · 0.23.0 «Compañeros 3D, estelas dinámicas y Skatepark de la 4 Sur» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Compañeros 3D que acompañan al repartidor (`juego/src/companero.js`, `guardado.js`, `hud.js`, `principal.js`):**
  - Reutiliza los modelos ya esculpidos en `comun/modelos/ciudad.js` (`CIUDAD.mascota`, 1 sola llamada de dibujo): **Perro Bache (`m1`)** trota contento al lado, **Gata Tinta (`m2`)** acompaña con paso ágil, y **Loro Domingo (`m3`, prestigio ★)** vuela a la altura del hombro incluso rodando o en embarcación.
  - Seguimiento amortiguado sin teletransportes, soporte sobre cubierta en lancha/acuáticos y respeto estricto de `menosMovimiento`.
  - Nueva sección `🐾 Compañeros y estelas` en el Garaje (con todos sus botones dentro de `.lista` y muestras de color diferenciadas para `Sin mascota`, `Perro Bache`, `Gata Tinta`, `Polvo` y `Confeti EMSAY`; los artículos de prestigio `m3`, `t3` y `t4` aparecen en `★ Vestuario de prestigio`).
- **Estelas cosméticas dinámicas (`juego/src/vida.js`, `principal.js`):**
  - `Vida._rastro()` emite estelas al rodar (`velocidad > 2,2 m/s`) reutilizando el `InstancedMesh` de partículas existente (**0 llamadas de dibujo extra**): **Polvo dorado (`t1`)**, **Confeti EMSAY multicolor (`t2`)**, **Línea neón cian/magenta (`t3`)** y **Estrellas doradas ✦ (`t4`)**, silenciándose automáticamente con `t0` o `menosMovimiento`.
- **Hito 3D Skatepark de la 4 Sur (`comun/modelos/hitos.js`, `principal.js`):**
  - Esculpido `HITOS.skatepark_4sur(38, 28)` sin marcas ajenas (zócalo de cimentación hundido de `3,6 m` para absorber la pendiente real de Campo Amor, losa pulida, dos *quarter-pipes* opuestos con *coping* metálico y acentos coral/teal, *funbox* central con baranda amarilla, *ledge*, grada y 4 postes de luminaria) en el sector real `V53_85` (`[13320, 21390]`).
- **Qué se probó:** nueva prueba honesta `juego/pruebas/companeros-y-skatepark.mjs` registrada en `todo.mjs`, batería completa `todo.mjs --sin-navegador`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs`, y **revisión visual en Chromium WebGL (`412 × 860`)** de 3 escenas (Garaje con auditoría `0` violaciones, Perro Bache + Confeti EMSAY frente al Skatepark de la 4 Sur y Loro Domingo volando + Estrellas ✦ rodando a 27 km/h; `0` errores de consola; se ajustaron muestras de color y el zócalo de cimentación del Skatepark tras inspeccionar las capturas).
- **Qué falta:** cierre de CI en verde del PR #100 y unión a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.23.0 (Run City) «Creador de personaje, Crónica de Actos 1–3 + Guatapé e hitos 3D del corredor Universidad» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Creador de personaje / vestuario completo de EMSAY en el Garaje (`juego/src/hud.js`, `principal.js`, `estilos.css`):**
  - Nueva tarjeta interactiva **«Tu repartidor · aspecto y vestuario»** con 5 pestañas táctiles (`48 px`: `Piel`, `Pelo`, `Casco`, `Ropa`, `Pintura`) conectada directamente a `contenido/run-city/cosmeticos.json` y a `jugador.vestir(...)` en vivo.
  - Desbloquea al instante los 5 tonos de piel gratuitos (`Canela`, `Miel`, `Marfil`, `Cacao`, `Ébano`) y peinados/prendas iniciales, y permite gastar **Páginas (`▤`)** en los más de 20 diseños adicionales (`Afro`, `Rubio corto`, `Tipologías`, `Sakura`, `Caribe`, `Cafetal`, `Negro mate`, `Verde menta`, etc.), conservando intacto el vestuario de prestigio (`★`) de Orbe.
- **Crónica completa en `Historia` y portada real del Valle (`juego/src/hud.js`, `principal.js`):**
  - En el Valle de Aburrá, la tarjeta `HOY` de la portada muestra ahora la misión activa real (`M-06 · La bajada por Las Palmas` hasta `M-14 · La Gran Vuelta al Valle`) en vez del prólogo de Orbe.
  - El panel **Historia** (accesible también desde Pausa con `#z-historia`, `48 px`) muestra la línea completa de los **3 Actos del Valle (`M-06`–`M-14`)** con estado vivo (`hecha`/`actual`/`pendiente`) y las **3 Postales anfibias de Guatapé (`0/3` a `3/3`)** junto al prólogo y páginas perdidas de Orbe.
- **Dos hitos 3D esculpidos para el corredor de Estación Universidad en Acto 2 (`comun/modelos/hitos.js`, `principal.js`, cero marcas ajenas):**
  - **`parque_ciencia`** (`V59_113`, sobre la huella real `ed96af110902048`): 4 cajas rojas en voladizo sobre pilotes con puente vidriado y espejo de agua.
  - **`orquideorama`** (`V60_113`, Jardín Botánico): 7 flores hexagonales de madera entrelazadas con tragaluces dorados sobre plazoleta botánica.
- **Qué se probó:** sección 8 añadida a `juego/pruebas/fase4-valle.mjs`, batería completa `todo.mjs --sin-navegador` (`125` modelos, `129` módulos), `valle-arte-f3.mjs`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar` y **revisión visual en Chromium WebGL (`412 × 860`)** de 4 capturas (portada Valle, Historia Actos 1–3, Creador de personaje en Garaje, `parque_ciencia` y `orquideorama` en 3D; `0` desbordamiento, botones `≥ 48 px`, `0` errores).
- **Qué falta:** cierre de CI en verde y unión a `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.23.0 (Fase 5B · cierre F5) «Progresión viva en el Valle y APKs independientes de EnCicla y El Metro» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Progresión real en el mundo 3D para las ediciones derivadas (`juego/src/edicion.js`, `principal.js`, `estilos.css`):**
  - `EdicionDerivada.cuadro()` y `registrarViaje()` miden el juego real sin completar a mano: distancia pedaleada en bicicleta (`bici_m`, ignorando caminar a pie), distancia en ciclorruta (`ciclovia_m`), barrios recorridos en bici (`barrios`), viajes reales en Metro/Tranvía/Cable (`viajes`) y estaciones distintas visitadas (`estaciones`).
  - Cada misión (`E-01`–`E-11` en EnCicla y `T-01`–`T-08` en El Metro) muestra su contador vivo en la tarjeta de misión del HUD (`E-01 · Tu Primera Estación en el Valle (2/120 m en bici)`) y en el diario (`Meta en el valle: ...`), y al alcanzar la meta se completa automáticamente con confeti, sonido, premio de moneda única y diálogo de guía.
- **Empaquetado APK independiente sin tocar `RunCity.apk` (`herramientas/android/android/app/build.gradle`, `AndroidManifest.xml`, `preparar-entrada.py`, `construir-edicion.sh`, `.github/workflows/apks-derivados.yml`):**
  - Propiedades Gradle opcionales `-PrunCityAppId` (por defecto `com.runcity.orbe`) y `-PrunCityAppName` (por defecto `@string/app_name`) mediante `manifestPlaceholders = [appLabel: ...]` — cero cambio en `assembleDebug` ni en `RunCity.apk`.
  - `preparar-entrada.py --edicion <encicla|metro>` genera la entrada explícita `juego/index.html?edicion=<id>&mundo=valle` y sella `edicion=<id>` en `VERSION.txt`; `construir-edicion.sh` arma **`EnCicla.apk`** (`com.runcity.encicla`) y **`ElMetro.apk`** (`com.runcity.elmetro`), instalables en paralelo junto a `RunCity.apk`.
  - Nuevo flujo manual `.github/workflows/apks-derivados.yml` para construir y descargar ambos APKs derivados (con opción de adjuntar release independiente sin pisar el `Latest` de Run City).
- **Qué se probó:** `juego/pruebas/f5-ediciones.mjs` ampliada (secciones 4 y 5), `todo.mjs --sin-navegador`, `valle-arte-f3.mjs`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, prueba real de `preparar-entrada.py` en los 3 destinos (`Run City`, `encicla`, `metro`) sobre un paquete `--publicar`, y revisión visual en Chromium WebGL (`412 × 860`) rodando con teclado real en EnCicla (`07-f5b-diario-meta.png` y `08-f5b-encicla-rodando.png`, contador vivo a `12 km/h`, `0` errores).
- **Qué falta:** probar en celular físico `EnCicla.apk` y `ElMetro.apk` generados desde el flujo manual, y esperar autorización del autor para logos oficiales (R6) y arranque de F6 (Turno Cero). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.23.0 (Fase 5 · R5 y R6) «Ediciones derivadas EnCicla y El Metro sobre el mundo único» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Motor de ediciones derivadas sin duplicar mapas ni motor (`juego/src/edicion.js`, `principal.js`, `estilos.css`, `herramientas/construir-orbe.mjs`):**
  - **EnCicla (`ediciones/encicla/index.html` → `juego/?edicion=encicla&mundo=valle`):** identidad propia cielo-esmeralda (`ENCICLA`, `▶ Salir a rodar`), moneda única **Hojas (`❦`)** visible en billetera (regla R5), arranque directo en **bicicleta** en el Parque Berrío, bienvenida con **Gómez** (`encicla_01`/`02`), **Diario de Oficios** con los **11 encargos (`E-01`–`E-11`)** desde `contenido/encicla/` y ranura de guardado aislada (`runcity.v1.encicla`).
  - **El Metro (`ediciones/metro/index.html` → `juego/?edicion=metro&mundo=valle`):** tablero operativo grafito-esmeralda-amarillo (`EL METRO`, `▶ Conducir la línea`), moneda única **Créditos (`◈`)** visible en billetera (regla R5), arranque en la **Estación San Antonio** con transbordos reales de **Línea A, Línea B y Tranvía T** activos, bienvenida con **Rosalba** (`metro_01`–`03`), panel **Capítulos y Líneas** con los **8 capítulos (`T-01`–`T-08`)** desde `contenido/metro/` y ranura aislada (`runcity.v1.metro`).
  - Portales independientes empaquetados en `construir-orbe.mjs` (`ediciones/`), menú de Pausa con botón táctil `#z-diario` (`48 px`), y supresión limpia de los actos y encargos EMSAY de Run City cuando se juega una edición derivada (Run City intacto).
- **Qué se probó:** nueva prueba honesta `juego/pruebas/f5-ediciones.mjs` agregada a `juego/pruebas/todo.mjs`, batería completa `todo.mjs --sin-navegador` (`130` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs`, empaquetado `--publicar` (`4 166` archivos, `148,56 MB`), y **revisión visual en Chromium WebGL (`412 × 860`)** de las 6 vistas clave (portadas, diarios y juego vivo de EnCicla y El Metro; `0` desbordamientos, todos los botones `≥ 48 px`, `0` errores de consola; se corrigió el contraste de `.edicion`/`.antetitulo`/`.lema` en El Metro y de `--texto` en el HUD translúcido tras la inspección visual).
- **Qué falta:** unir PR #96 tras cierre de CI en verde y, en la siguiente iteración cuando el autor lo apruebe, logos oficiales solo con licencia (R6). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 4-dic-2026 · 0.23.0 «Radar durante las carreras»
- El radar permanece visible al correr por una ciclorruta, muestra las calles y no intercepta los controles; el botón de abrir el mapa se oculta mientras dura la carrera.
- Una ruta del GPS queda suspendida durante la carrera y vuelve a actualizarse al salir, sin recalcularla por las ciclorrutas mientras se compite.
- Se amplió la prueba jugable con teclas y toques para comprobar visibilidad, espacio del botón de salida y recuperación del mapa; revisar CI y en celular físico. — Eón
## 4-dic-2026 · 0.23.0 «Diagnóstico del tráfico del Valle»
- Se añadió `node juego/pruebas/diagnostico-trafico-valle.mjs`: reproduce 60 s de la simulación real en tres puertas con una ventana generosa de sectores; no sustituye una prueba jugable ni mide FPS.
- Resultado en calidad baja: Parque Berrío, media de 4,44 carros y máximo 6; Alto de Las Palmas y aeropuerto de Rionegro, 0 altas. No implica que todos los carros sean visibles.
- El tráfico actual admite solamente ciertas vías rectas de dos carriles. Faltan carriles curvos y más tipos de calzada seguros para dar vida a las otras zonas.
- No se alteró la lógica de tráfico sin una solución comprobada; se conservó esta medición para comparar el siguiente cambio. — Eón

## 3-dic-2026 · 0.23.0 (cierre R13) «Buzones anfibios de Guatapé y salida desde Olaya Herrera» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Los 3 buzones postales anfibios del embalse de Guatapé (`juego/src/guatape-postales.js`, `principal.js`, R13 del plan):**
  - Tres boyas postales esculpidas en 3D con mástil continuo, buzón azul/coral de EMSAY, sobre giratorio y baliza luminosa, flotando con vaivén en aguas abiertas reales (`h < -1,5 m`): **Cala Norte** (`[2840, 2520]`), **Isla del Peñón** (`[280, 760]`, junto a La Piedra) y **Cala Sur** (`[2400, 1400]`).
  - Al acercarse en embarcación o nadando (`≤ 16 m`), disparan las 3 postales selladas de `guion-valle-guatape-extendido.json` (`guatape_ext_03`, `guatape_ext_04`, `guatape_ext_05`, anticipando *Turno Cero* y Manhattan), suman `+25 Páginas` cada una, estallan papelitos y persisten en `guardado.valleVistos` sin repetirse.
- **Puerta de salida desde el Aeropuerto Olaya Herrera y conexión directa a Guatapé (`juego/src/principal.js`, R13):**
  - Añadida en tiempo de ejecución (sin tocar `mundo/valle/ciudad/indice.json`) la puerta `aeropuerto_olaya` en la plataforma del Olaya Herrera (`[12235, 22500]`) y el botón `🚤 Ir a Guatapé y la Piedra del Peñol` en la taquilla de conexiones del Valle.
- **Qué se probó:** sección 7 añadida a `juego/pruebas/fase4-valle.mjs` (aguas abiertas reales, diálogos, `+75 Páginas`, persistencia sin repetición), batería completa `todo.mjs --sin-navegador` (`129` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar` y revisión visual en Chromium WebGL (`412 × 860`) del buzón flotante en Cala Norte y su hallazgo con confeti (`0` errores; se alargó el mástil a `2,65 m` tras la inspección visual).
- **Qué falta:** unir PR #88 al cerrar su CI y luego este PR #91 sobre `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
## 4-dic-2026 · Mapa de Guatapé · Eón

- El mapa de la propuesta #88 mostraba barrios como polígonos rectangulares y el embalse sin la forma del terreno. Ahora dibuja una máscara compacta de tierra de 20 m, derivada de la misma fuente MC4 que genera el mundo.
- Se regenera `red-gps.json` con `herramientas/traer-guatape.mjs`. Los 80 sectores permanecen reproducibles y no cambiaron. La máscara agrega unos 7 KB al GPS.
- `fase4-valle.mjs` comprueba tierra en el malecón y La Piedra y agua en el embalse. En Chromium táctil 412 × 860 se abrió el GPS, se comprobó tierra y agua y se viajó desde Orbe a Guatapé con los controles del juego, sin errores de página.
- Las pruebas rápidas, comentarios y copia del motor pasaron. La mejora depende de la integración de Guatapé #88; las actividades de #91 son otra rama. Pendiente prueba física en celular y revisión de las costas desde varias escalas.

— Eón

## 3-dic-2026 · 0.23.0 «Guatapé, la Piedra y los Actos 2–3» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Guatapé y la Piedra del Peñol integrados (`herramientas/traer-guatape.mjs`, `mundo/guatape/ciudad/`, `comun/modelos/hitos.js`, `juego/src/mundo.js`, `principal.js`, `gps.js`, `viaje.js`, `guardado.js`, `estilos.css`, `herramientas/construir-orbe.mjs`):**
  - Conversor determinista desde `../motorcity/datos/guatape/mundo.mc4` (`Overture + SRTM`): **80 sectores formato 2** (`V0_0`..`V9_7`, `500 m × 500 m`, `619 KB` total, máximo `49 KB/sector`), `474` tramos viales reales con pendiente calculada, `2 499` edificios con paleta de zócalos coloridos, `6,10 km²` de embalse navegable (`tipo: 'embalse'`) y `red-gps.json` liviana (`29 KB`).
  - Dos hitos esculpidos en 3D sin marcas ajenas: **`piedra_penol`** (monolito de granito de `142 m` con faldón hundido `-18 m`, escalera en zigzag y torre mirador) y **`muelle_guatape`** (plazoleta con zócalos azul/coral, rótulo `EMSAY` y embarcadero de madera saliendo hacia el agua).
  - Mapa GPS con **3 pestañas de ciudad** (`🏝 Orbe`, `⛰ Valle de Aburrá`, `🚤 Guatapé`, botones de `51 px`, `0` desbordamiento horizontal), guardado compartido con `posGuatape`, diálogos de bienvenida (`guatape_ext_01`/`guatape_ext_02`), puertas de regreso al Valle y Orbe, y aviso dinámico por embarcación activa (`Lancha rápida`, `Moto de agua`, `Kayak`, `Bote de pedales`).
  - **Corrección gráfica en `juego/src/principal.js` y `mundo.js`:** en Guatapé el plano del embalse usa una malla dedicada `5 200 × 4 200 m` subdividida en `52 × 42` (`100 m/celda`, sin alterar el plano de 2 triángulos de Orbe II), para seguir la curvatura del «mundo redondeado» sin hundirse bajo el fondo (`-2,5 m`); el paso del relieve se calcula dinámicamente como `tamano_m / (nx - 1)`.
  - Empaquetado verificado en `construir-orbe.mjs` (`4d`) y subida oficial a **`0.23.0`** (`VERSION.json` y `build.gradle` con `versionCode 230`, `versionName "0.23.0"`).
- **Qué se probó:** `juego/pruebas/todo.mjs --sin-navegador` (incluyendo `trafico-valle.mjs` de Eón #89 y la sección 6 de Guatapé en `fase4-valle.mjs`), `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs`, `pruebas/compatibilidad.mjs`, `herramientas/traer-motor.mjs --comprobar`, `pruebas/valle-arte-f3.mjs`, `pruebas/vehiculos-partida.mjs`, armado completo `construir-orbe.mjs --publicar` (`4 162` archivos, `148,54 MB`), y **revisión visual en Chromium WebGL (`412 × 860`)** de las 4 escenas clave (Malecón + `EMSAY`, mapa GPS de 3 ciudades, moto de agua sobre el embalse azul y La Piedra del Peñol bajo cielo diurno, `0` errores de consola).
- **Qué falta:** unión de PR #88 tras cierre de CI en verde (incluyendo `recorrido-largo` y emuladores Android 24/35) y pruebas físicas del APK `0.23.0`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · Tráfico en el Centro · Eón

- En el Centro, el tráfico rechazaba toda vía sin una segunda vía recta conectada, incluso cuando la primera tenía longitud suficiente. Con la partida junto al Parque Berrío no apareció ningún carro durante 90 segundos de espera en navegador.
- Se permiten recorridos sobre un solo carril real de al menos 90 m. Los recorridos conectados siguen teniendo prioridad y el vehículo termina y se retira por el ciclo del motor.
- `trafico-valle.mjs` comprueba altas en sectores reales del Centro. `trafico-valle-navegador.mjs` abre la partida junto a Parque Berrío y conduce con teclado, sin teletransportes: 1 a 2 carros visibles, 9,27 m de avance y sin errores de página.
- Las pruebas rápidas pasaron. El recorrido al aeropuerto sigue con pocos carriles aptos y su tráfico no queda resuelto por este cambio. La verificación de un jugador cediendo o entrando ante un carro queda pendiente.

— Eón

## 3-dic-2026 · 0.23.0 «Fase 4: Actos 2–3, seguridad vial y flota acuática» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Acto 2 («La vida en la ciudad», `M-10` a `M-12`) y Acto 3 («La Gran Vuelta al Valle», `M-13` y `M-14`) 100 % desde JSON (`contenido/run-city/actos-2-3-valle.json`, `guion-actos-2-3-valle.json`, `juego/src/valle.js`):**
  - Al cerrar el Acto 1, `Valle` encadena automáticamente el **Acto 2** (Edificio Inteligente del Río → Universidad → primer implemento de seguridad → carrera por ciclorruta → Estadio Atanasio Girardot → viaje en cable aéreo → encargo al paso) y luego el **Acto 3** (Niquía → La Estrella → Gran Vuelta: Poblado → Envigado → Sabaneta → Parque Berrío). Cero ruptura con `acto1.mjs` ni guardados previos.
- **Implementos de seguridad con efecto real (`contenido/run-city/implementos-seguridad.json`, `juego/src/jugador.js`, `encargos-vivos.js`, `hud.js`, `principal.js`):**
  - Se compran con **Hojas (`❦`)** o **Créditos (`◈`)** en el Garaje (botones `≥ 48 px`, `0` desbordamiento): **Casco certificado EMSAY** (`casco_pro`, `15 ❦`: amortigua golpes/caídas a `0,45×`), **Chaleco reflectivo del valle** (`chaleco_reflectivo`, `10 ◈`: `+20 %` en encargos al paso) y **Luz delantera LED** (`luz_led`, `20 ❦`: haz frontal cálido de noche/lluvia + `+12 %` de agarre con lluvia).
- **Flota acuática de F4 / Guatapé (`juego/src/jugador.js`, `hud.js`, sin tocar los 17 vehículos terrestres):** 4 embarcaciones facetadas seleccionables en el Garaje (**Lancha ligera EMSAY**, **Moto de agua del embalse**, **Kayak de travesía** con pala doble animada y **Bote de pedales zócalo** con toldo alto y rueda de paletas giratoria).
- **Guardado versionado (`juego/src/guardado.js`):** migración limpia para `seguridad`, `acuatico`, `encargosHechos`, `cablesUsados`, `acto2` y `acto3`.
- **Qué se probó:** nueva suite `juego/pruebas/fase4-valle.mjs` incorporada a `juego/pruebas/todo.mjs`, `todo.mjs --sin-navegador`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y verificación visual en Chromium WebGL (`412 × 860`) del Garaje, los 4 acuáticos y el haz LED (`0` errores; se corrigió la altura del toldo del bote de pedales a `2,44 m` tras la inspección visual).
- **Qué falta:** unir PR #84 (`0.22.1` con #83 de Eón y #85 ya integrados) al cerrar su CI y luego este PR de F4 (`0.23.0`); siguiente hito: craqueo de la zona de Guatapé (embalse y La Piedra) cuando el autor lo apruebe. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.22.1 «Encargos táctiles y pistas 18/36 · 02/20» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Acceso táctil a encargos al paso en móvil (`juego/src/principal.js`):** botón `#z-encargo` (`b48`, `48 px` de alto, `0` desbordamiento) dentro del menú de **Pausa** cuando el jugador está libre (fuera de carrera, racha o paseo), que inicia (`📦 Encargo al paso (EMSAY)`) o cancela (`✕ Cancelar encargo · <título>`) un encargo de la Ruta 3 con un solo toque y sin recargar el HUD de juego.
- **Pistas aéreas realistas en Rionegro y Olaya Herrera (`juego/src/mundo.js`, `0` llamadas de dibujo extra):**
  - números de cabecera pintados sobre el asfalto según el rumbo magnético real (`18`/`36` en Rionegro y `02`/`20` en el Olaya Herrera, con `Y` interpolado a la pendiente del terreno para que nunca se recorten en el Olaya y formato compacto en la cabecera norte `18` de `34 m` en `V122_73`);
  - luces verdes de umbral (`#4ade80`) y balizas de borde cada `60 m` (blancas en pista principal, ámbar en los `300 m` finales);
  - recorte del eje discontinuo fuera de las zonas de umbral y numeración (nunca atraviesa los dígitos) y guarda de borde de sector (`enBorde`) para evitar falsas cabeceras en los cortes de `250 m` entre sectores.
- **Qué se probó:** `juego/pruebas/todo.mjs --sin-navegador` (incluyendo `trafico-descarga.mjs` de Eón + aserciones de `_marcasAeropuerto` sobre `V122_59`, `V122_73`, `V122_60`, `V47_85` y `V49_95` y de `#z-encargo` en `sensacion-y-vuelo.mjs`), `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs`, `pruebas/compatibilidad.mjs`, `herramientas/traer-motor.mjs --comprobar` y verificación visual en Chromium WebGL (`412 × 860`) de las 4 cabeceras (`36`, `18`, `02`, `20`) y del botón táctil de Pausa (`0` errores de consola).
- **Qué falta:** cierre de la CI unificada de PR #84 (`0.22.1` sobre `main` con #83 ya integrado) y arranque de F4 (Actos 2–3, Guatapé y vehículos acuáticos). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.22.0 «Cielo, sensación y vida en el valle» · Antigravity (Gemini · retoma el trabajo de Claude y prepara coordinación con ChatGPT 6.2 / Eón)
- **Edificio Inteligente del Río (`inteligente_rio`, § 2c de `RELEVO-2DIC.md`):** ubicado sobre su huella real (`ed310e8ea3c4f4b`, `100,3 × 133,7 m`, `49 m` de alto, en `V54_101`, orientado hacia el Parque de los Pies Descalzos) mediante `herramientas/hitos-valle.mjs` (`10 edificios, 37 piezas, 3 mentores`). En `juego/src/mundo.js`, se corrigió que `this.piezasValle?.objetos[o.id]` se dibuje aunque la huella Overture no traiga `o.hito = true`, y `_pistasCargadas()` ahora revisa `revisionDatos` en vez de `datos.size`.
- **Ruta 4 · La avioneta jugable y pruebas de cielo/agua (`jugador.js`, `aparcar.js`, `principal.js`):**
  - modelo 3D facetado `crearAvioneta` (sin tocar el catálogo de 17 vehículos de Run Scooter), con hélice giratoria, cabeceo y alabeo;
  - disponible con `✈` en recintos aeroportuarios (`enRecintoAeropuerto`: Rionegro y Olaya Herrera) y terminales aéreas (también en Orbe);
  - usa el contrato `jugador.sosteniendo` y `jugador.combustible` (`12 s`, recarga en suelo), planea suave (`-1,5 m/s`), oculta el botón de puerta mientras vuela (`puertaCerca`) y, al bajarse a más de `8 m`, abre automáticamente el **parapente**.
- **Ruta 5 · Animaciones y partículas por suelo (`personaje.js`, `vida.js`):**
  - caminar y correr diferenciados, torsión del torso al girar en bici/moto, brazadas al nadar, poses de parapente/lancha/avioneta y **caída con cuerpo suelto** (`caida`, estilo *Grand Mountain Adventure*, respetando «menos movimiento»);
  - `vida.js` suma, sin llamadas de dibujo extra (mismo `InstancedMesh`), **salpicaduras de agua** (`agua`), **humo de escape** en motos/carros/camiones/avioneta (`humo`), **tierra café**, **arena dorada** y **huellas en arena y tierra** (`huella`).
- **Ruta 3 · Vida en la ciudad desde JSON (`contenido/run-city/vida-ciudad.json`, `juego/src/encargos-vivos.js`):** 6 compañeros de EMSAY, 8 comercios locales sin marcas, 6 encargos/retos al paso hacia nodos viales reales (tecla `E`, `0` llamadas de dibujo en reposo, sin interferir con Prólogo ni Acto 1) y 6 situaciones cotidianas.
- **Dirección de arte G‑4 ampliada y Ruta 6:** `arte-barrios-valle.json` cubre **46 barrios** (`26` del Centro + `20` de Las Palmas, El Poblado, San Diego y El Volador, con la familia `ladera_poblado` y el perfil DEM SRTM de Las Palmas), conectados en `principal.js` y `mundo.js`; `CLAUDE.md`, `AGENTS.md` y `GEMINI.md` incorporan el comando único de skills (`node ../motorcity/motor.mjs skills --integrar --agente <agente>`).
- **Qué se probó:** `juego/pruebas/todo.mjs --sin-navegador` (incluyendo las nuevas `sensacion-y-vuelo.mjs` y `encargos-vivos.mjs`), `pruebas/valle-arte-f3.mjs` (46 barrios + 11 hitos), `herramientas/hitos-valle.mjs --comprobar`, `pruebas/comentarios-tragados.mjs`, `pruebas/compatibilidad.mjs`, `pruebas/sintaxis-juego.mjs`, `pruebas/vehiculos-partida.mjs`, `pruebas/cables-valle.mjs`, `pruebas/techos.mjs`, `herramientas/traer-motor.mjs --comprobar`, y verificación WebGL real en Chromium (`412 × 860`) de avioneta + parapente + encargo vivo + `V54_101` (`Edificio Inteligente del Río`) con `0` errores; `juego/pruebas/cielo-agua.mjs` ampliada para cubrir avioneta y parapente en la CI.
- **Qué falta (ver `docs/RELEVO-3DIC.md`):** para Eón (ChatGPT 6.2), carro que cede el paso en `motorcity/motor-v6` y acceso táctil en HUD para encargos al paso; para Claude central, revisión/unión de este PR (`0.22.0`) y arranque de F4 (Actos 2–3 y Guatapé con vehículos acuáticos; Girardota/Barbosa/Caldas cuando el autor lo apruebe). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · Continuidad de la 0.21.1 y descarga del tráfico

- Retomé main 84f1dca, el relevo del 2-dic y el aviso de las 18:35. La prioridad vigente es optimizar y terminar el valle urbano.
- Reproduje una retención en TraficoPrincipal. Después de 60 reemplazos de sector guardaba 244 carriles y 183 nodos, aunque sólo quedaba un sector cargado.
- La red libera los carriles de sectores descargados y sus nodos. Conserva las rutas completas de los actores hasta retirarlos por su ciclo habitual.
- Con el arreglo quedan 6 carriles y 6 nodos durante el viaje, y 4 carriles y 3 nodos después de terminarlo. Son conteos de una prueba sintética con la física real del motor.
- Pasaron trafico-descarga, trafico-principal y todo.mjs --sin-navegador. La nueva regresión se incorpora a esa batería.
- Playwright local quedó bloqueado al iniciar Chromium. Falta el binario /usr/lib/chromium/chromium y la descarga oficial devuelve HTTP 403. La validación gráfica depende de CI y del celular del autor.
- Sigue pendiente cerrar la F3, con Girardota, Barbosa y Caldas aplazados según el último aviso, y terminar animaciones, partículas por suelo y avioneta.

— Eón

## 2-dic-2026 · 0.21.1 · la memoria en los viajes largos, la barra de carga y el GPS a las estaciones · el Claude central (sigue lo de optimizar y terminar)
- **La memoria acotada** (`mundo.js`):
  - **qué pasaba:** el juego soltaba las mallas de los sectores que quedaban lejos, pero guardaba sus datos para siempre. En un viaje de Niquía a La Estrella (22 km) llegó a 542 sectores y 194 MB de memoria de JavaScript, y en el celular un viaje largo en Metro o en cable podía terminar cerrando el juego;
  - **ahora:** una vez cada 60 cuadros suelta los datos (y sus nodos) de los sectores a más de 1,5 km del radio que no están armados, ni pedidos, ni en obra. Sus vecinos están igual de lejos, así que ningún sector armado pierde un nodo;
  - **en el mismo viaje:** entre 52 y 102 sectores y menos de 110 MB (en dos mediciones);
  - **lo que se está asegurando no se suelta:** en un salto largo (el bus del aeropuerto baja más de 10 km), `asegurar()` baja y arma el destino mientras el repartidor sigue donde estaba, y la primera versión soltaba esos sectores por lejanos antes de armarlos. `viajes.mjs` lo cazó con un tiempo agotado. Ahora los sectores que `asegurar()` está trabajando quedan protegidos hasta que termina;
  - **lo que contaba sectores:** el tráfico (`trafico-principal.js`) y la vegetación (`vegetacion.js`) se daban cuenta de los sectores nuevos por cuántos había, y eso solo servía mientras la cuenta crecía. Ahora miran `mundo.revisionDatos`, que sube con cada sector que entra o sale. Si no, un sector que sale y otro que entra en el mismo cuadro dejarían al nuevo sin carros ni parques.
- **La barra de carga avanza** (`mundo.asegurar(x, z, alAvanzar)`): cuenta lo bajado y lo armado de los sectores de alrededor y deja pintar la barra entre sector y sector.
  - Antes se quedaba quieta mientras se armaba el valle.
  - Al empezar va de 30 % a 70 %; en «🚀 Ir aquí» y en los saltos con la pantalla de carga, de 50 % a 100 %.
  - Los paseos no la usan, así que no esperan cuadros de más.
- **El GPS lleva a las estaciones** (`gps.js`): en la lista de lugares del mapa están las del Metro, del tranvía y de los cables, una por nombre («Estación · Prado»). Al elegir una, el GPS traza la ruta por las calles hasta ella. `metro.mjs` lo prueba: 1 213 m de San Antonio a Prado.
- **`herramientas/medir-valle.mjs`** (nueva): para medir antes y después de tocar el rendimiento, siempre con el mismo recorrido. No es una prueba: pone al repartidor a mano.
  - `tirones`: la ladera de Villa Hermosa con la CPU 4× lenta, el trabajo del mundo por cuadro;
  - `memoria`: el viaje de Niquía a La Estrella, los sectores guardados y la memoria.
- **Qué se probó:** en el navegador, `valle`, `navegador`, `techos`, `orbe-ii`, `viajes`, `vuelo-fallo`, `cable`, `metro`, `ruta1`, `cielo-agua` y los presupuestos del Centro; además, la batería del juego sin navegador.

## 2-dic-2026 · 0.21.0 «El valle fluido y el paseo en Metro» · el Claude central (lo que pidió el autor: «ir optimizando y terminando de añadir otras cosas»)
- **El valle fluido.** Antes de cambiar, se midió el juego en la ladera más densa (Villa Hermosa), con la CPU cuatro veces más lenta (412 × 860, SwiftShader) y un recorrido fijo:
  - **qué pasaba:** armar un sector denso tardaba 300 ms la mitad de las veces y hasta 650 ms, y todo en un solo cuadro. El presupuesto de 9 ms solo se miraba entre sector y sector, así que cada sector que entraba daba un tirón;
  - **los sectores se arman en varios cuadros** (`mundo.js`, `_obra`): el armado es el mismo, pero se detiene cada ~6 ms de trabajo y `actualizar()` lo sigue dentro de su presupuesto.
    - Si el jugador se va lejos, la obra se suelta con lo que alcanzó a registrar.
    - El armado de una vez (`asegurar`, al empezar y al llegar de un viaje) termina primero la obra a medias, y así no deja huecos.
    - **Resultado:** el trabajo del mundo por cuadro quedó en 33 ms (p95) y 100 ms el peor (antes, de 390 a 436 y de 570 a 659 ms). En el mismo recorrido se dibujaron 379 cuadros en vez de unos 205.
  - **el barrio de un punto, de 135 a 163 veces más rápido** (`barrioEn`): antes recorría los ~600 barrios con su polígono por cada edificio y dos veces por cada brizna de pasto. Ahora usa una rejilla de 250 m con la caja de cada barrio, en el mismo orden: da el mismo barrio en 108 556 puntos;
  - **la cámara** rehacía sus obstáculos con todos los edificios armados (unos 12 000) cada vez que entraba o salía un sector. Ahora toma solo los de 160 m alrededor del jugador, porque la cámara nunca se aleja más de unos 85 m;
  - **el índice:**
    - `sectorEn` usa una llave numérica (antes armaba una cadena por cada vértice);
    - `cerca(x, z, r)` reemplaza recorrer los 3 797 sectores cada 8 m; `indice.mjs` comprueba que dé lo mismo en 800 consultas;
    - el índice se baja una sola vez (antes dos: 464 KB menos al empezar), y el juego queda listo en 9,5 s en vez de 10,5 s;
  - **los triángulos de la arquitectura** salen sin arreglos de paso, iguales y en el mismo orden;
  - **las llaves de las rejillas de 40 m** pasan de ×1000 a ×100 000: con ×1000, al norte de los 40 km dos celdas chocaban, justo donde llegaría el valle con Girardota y Barbosa.
- **El paseo en Metro y en tranvía** (`juego/src/paseo-riel.js`): tomar el Metro o el tranvía ya no es un salto con la pantalla de carga, sino ir en el tren, como el cable.
  - **El camino:** el eje de la línea, de la estación de salida a la de llegada, por la vía de su sentido.
  - **La marcha:** arranca y frena con 2,5 m/s² y va a 30 m/s como mucho.
  - **La vista:** va en la cabina, a 10,5 m del suelo sobre el viaducto y a 2,5 m en la calle con el tranvía. Los trenes que pasan junto a ella no se dibujan.
  - **El resto, como el cable:** «⏭ Bajarse», la pausa que lo detiene, la llegada con su Crédito y la vista quieta mientras el repartidor llega a la estación.
- **El Transporte Público en el radar:** las líneas con su color, los cables a trazos y las estaciones, como en el mapa del GPS, para ver dónde tomarlos mientras se camina.
- **Qué se probó:**
  - **`juego/pruebas/paseo-riel.mjs`** (nueva, sin navegador): 68 tramos de las líneas A, B y T, en los dos sentidos, de 22 a 83 s; ninguno salta ni retrocede ni pasa de 30 m/s, y con la pausa no avanza;
  - **`juego/pruebas/metro.mjs`** (nueva, en el navegador): de Parque Berrío a San Antonio en el tren, con la vista a 10,5 m del suelo y la llegada con su Crédito. También va en `juego.yml`;
  - en el navegador: `navegador`, `techos`, `orbe-ii` (con su presupuesto), `viajes`, `vuelo-fallo`, `cable`, `ruta1`, `cielo-agua`, los presupuestos del Centro (media y baja: 40 llamadas de dibujo y hasta 126 MB) y `valle`;
  - `valle` ya espera a que termine el paseo de cada viaje en Metro y a que avance el paso del acto. La prueba se fiaba de que eso pasara en el mismo cuadro: con el salto de antes coincidía por suerte, y con el paseo dejó de coincidir;
  - `registro-sectorial`, `indice`, `acto1` y `cables-valle`.
- **Para tener en cuenta:**
  - **la #80 se unió antes de que terminara su prueba larga** (`recorrido-largo`, que empezó tarde por la cola de la CI). El guion que espera la CI vio por un momento solo 4 de las 25 comprobaciones; las otras 23 estaban en verde.
  - **El guion ya no une así:** recuerda cuántas comprobaciones llegó a ver, nunca une con menos y exige el mismo verde dos veces, con un minuto de diferencia.
  - En `main`, el `apk-debug` de la #80 cayó por el 429 de Maven (la infraestructura, como otras veces) y se relanzó. La prueba larga de la #80 terminó en verde, y la 0.20.0 salió publicada (APK de 43,8 MB: las tandas 8 y 9 le sumaron unos 5,7 MB a los 38,0 de la 0.18.0).

## 2-dic-2026 · 0.20.0 «El paseo en cable» · el Claude central (la ruta 2b, tanda 9, y lo que pidió el autor: «continúa y con más»)
- **El paseo en cable** (`juego/src/paseo-cable.js`): tomar el cable ya no es un salto con la pantalla de carga, como el Metro. Es ir en la cabina viendo el valle desde arriba.
  - La cabina del paseo va en el lazo de su línea, con el mismo horario de las demás. Mientras dura el paseo, ese horario corre más rápido para todas (a 25 m/s en la línea y a 5 m/s como mínimo junto a los andenes), así que ninguna se adelanta ni se queda. Un tramo dura de 20 s a 45 s.
  - La vista va desde adentro, a 1,95 m bajo el cable, mirando adelante y un poco abajo, y entra suave desde la cámara del juego.
  - El mundo se carga alrededor de la cabina, y el radar y el nombre del barrio la siguen.
  - «⏭ Bajarse en …» lo termina antes. Al llegar, el repartidor queda en la calle de la estación, con su Crédito y el dato de la línea. Mientras tanto, los controles no mueven al repartidor, las páginas no se recogen desde el aire y la pausa detiene el paseo.
- **Las líneas H y M** llegan con la tanda 9. Los cables quedan en cinco líneas: H, J, K, M y P (9,20 km, 53 vanos).
- **Los cables ya no atraviesan edificios** (`herramientas/cables-valle.mjs`):
  - el cable pasa a 5 m de los techos como mínimo en el corredor de las cabinas (subiendo torres o poniendo una nueva), además de a 10 m del suelo; hay torres que suben a 51 m en las laderas, como en el sistema de verdad;
  - una torre que caía sobre una casa se corre por el vano hasta un sitio libre;
  - los 30 edificios que ocupaban una estación o los primeros 30 m de su llegada van en `despejes`, y el juego no los dibuja ni choca con ellos, como con lo que queda bajo el viaducto;
  - en las estaciones donde la línea gira (Las Torres, 55°), las cabinas siguen la esquina en inglete: antes el camino se devolvía por dentro de la curva y dos cabinas se tocaban.
- **El Transporte Público en el mapa del GPS** (`gps.js`): las líneas A y B y el tranvía con su color, los cables a trazos y las estaciones, con sus nombres de cerca. `rieles-valle.mjs` trae los colores de la red de El Metro.
- **La tanda 9 del valle** (`--zona valle_t9` = `valle_t8` + dos cajas):
  - el centro oriente: las comunas 8 y 9 (Villa Hermosa y Buenos Aires), con la parte alta del norte de El Poblado;
  - la franja que quedó sin craquear entre las cajas de las tandas 1, 6 y 7 (El Poblado alto y el oriente de Envigado).
  - El mundo pasa a 3 797 sectores (147,1 MB en el formato 2; el valle comprimido, 30,5 MB), 556 373 edificios y 3 154 km de vías, con 37 estaciones en la calle.
  - Suma 349 sectores y cambia 205. Algunos de los que cambian están hasta a 750 m de las cajas nuevas, por dos razones:
    - el relleno va por manzanas, y las manzanas de las laderas que cruzaban el borde ahora se rellenan enteras;
    - el relieve de la ciudad se interpola de las vías, y las vías nuevas lo ajustan un poco (las costuras siguen iguales).
- **El tope del paquete RCS1:** dos sectores de Villa Hermosa, los más densos del valle, pasaban los 200 KB de JSON canónico que exige el paquete. `craquear.py` quita en esos sectores los lotes del relleno, del más chico al más grande. Si no alcanza, quita las construcciones reales más chicas, nunca un hito, hasta que quepa con 1 KB de margen: 56 en cada uno (`resumen.json`, `recortes_rcs1`). Los demás sectores no cambian.
- **`validar.py`, siete veces más rápido** (de unos 35 min a unos 5 min con el valle urbano, y en la CI igual), sin cambiar lo que exige:
  - buscaba el sector de cada vértice de cada edificio recorriendo los 3 448 sectores; ahora sale de su id;
  - `orbe.py` comparaba todos los pares de tramos del valle en Python; ahora usa una rejilla de 50 m, como ya lo hacía con los edificios (87 s para el valle entero). Revisa lo mismo y en el mismo orden;
  - comprobado sobre una copia exacta de la tanda 8: la misma línea de resultado, en 4 min 58 s. Las pruebas de `orbe.py` (`test_sectores`, `test_empaquetar`, `test_tejido_orbe`, `test_g3_orbe` y `test_mobiliario_orbe`) siguen en verde.
- **Qué se probó:**
  - `validar.py` en verde: 3 797 sectores, 7 329 costuras iguales, 381 hitos, 597 barrios y todo en RCS1;
  - `hitos-valle.mjs --comprobar` al día; la X‑1 sigue en 730 tramos y 41,81 km;
  - `pruebas/cables-valle.mjs`: los techos a 4,6 m como mínimo, 13 viajes en cable y 24 paseos en la cabina de 22 a 48 s, con la cabina que sale junto a su estación, avanza sin saltos y llega a la otra;
  - **`juego/pruebas/cable.mjs`** (nueva, en el navegador, 412 × 860 táctil):
    - de Andalucía a Popular, la vista va a 30 m del suelo y se cargan 22 sectores alrededor de la cabina;
    - la llegada da su Crédito;
    - a la vuelta, «⏭ Bajarse» lo termina antes;
  - las capturas del paseo sobre la ladera de Popular y del mapa con las líneas en Acevedo.
- **La línea L** sigue fuera: sale de Santo Domingo Savio hacia Arví, por fuera del valle craqueado.
- **Lo que sigue:**
  1. el norte: Girardota y Barbosa;
  2. el sur: Caldas.

## 2-dic-2026 · 0.19.0 «Copacabana, La Estrella y los cables» · el Claude central (la ruta 2b, tanda 8, y los cables)
- **La tanda 8 del valle**, ya en el formato 2 (`--zona valle_t8` = `valle_t7` + dos cajas):
  - **Copacabana:** de Machado y el oriente de Niquía al centro del pueblo, con El Noral, Las Canoas, Peñolcito, La Asunción y su parque principal;
  - **La Estrella:** al occidente de Sabaneta, con Pueblo Viejo, La Bermejala, Ancón Sur y el Parque El Romeral, y la orilla de San Antonio de Prado.
  - El mundo pasa de 3 064 a 3 448 sectores (131,9 MB en el formato 2; el más pesado, de 140 KB; el valle entero comprimido, 27,9 MB), de 475 878 a 508 678 edificios y de 2 763 a 2 964 km de vías.
  - **Con los ids estables:** suma sus 384 sectores (33 011 edificios) y cambia 75 del borde.
- **Los cables** (lo más reconocible de Medellín, que faltaba):
  - **`herramientas/cables-valle.mjs`** trae de El Metro (`MetroZero/src/data/red.js`) las líneas de cable con sus estaciones y arma `mundo/valle/ciudad/cables.json`:
    - los apoyos de cada línea, en orden: las estaciones y una torre cada 200 m como mucho;
    - la cota del cable sobre el relieve del valle: 12 m en las estaciones, 22 m en las torres y nunca a menos de 10 m del suelo en un vano (si no alcanza, sube las torres o pone una nueva);
    - solo las partes de estación a estación que caen en sectores craqueados: hoy la **J** (San Javier–La Aurora, 2,70 km), la **K** (Acevedo–Santo Domingo Savio, 2,04 km) y la **P** (Acevedo–Doce de Octubre, 2,00 km).
  - **`mundo.js`** las dibuja dentro de la malla de cada sector, sin llamadas de dibujo de más: las torres que se adelgazan con su cruceta, las estaciones con sus columnas, el andén y el techo del color de la línea, y los dos cables.
  - **`juego/src/cabinas.js`:** las cabinas, en UNA malla instanciada (319 en las tres líneas; se dibujan las de menos de 700 m).
    - Cada línea es un lazo: van por un cable y vuelven por el otro, y dan la media vuelta en las estaciones de los extremos.
    - Van a 5 m/s en la línea y a 0,4 m/s junto al andén, donde se juntan, como en el sistema de verdad.
    - Cuelgan 3,6 m bajo el cable, con el piso a la altura del andén; se mecen un poco con la marcha y giran parejo.
    - Son del color de su línea, sin letras ni logos.
  - **Tomar el cable** (`valle.js`): junto a una estación, el botón dice «🚡 Cable a …» y lleva a la siguiente, como el Metro: un Crédito y el dato de la línea, que cuenta el Señor Lugares. Acevedo queda de transbordo con la línea A (la taquilla ofrece la A, la K y la P). El índice del valle no cambia.
- **Qué se probó:**
  - `validar.py` en verde: 3 448 sectores, 6 599 costuras iguales, 355 hitos, 578 barrios y todo en RCS1 (tarda unos 35 min aquí y unos 22 en la CI: el tope de `valle.yml` sube de 40 a 75 min);
  - `hitos-valle.mjs --comprobar` al día (37 piezas);
  - la X‑1 sigue en 730 tramos y 41,81 km (las tandas 7 y 8 no suman ciclorrutas);
  - **`pruebas/cables-valle.mjs`** (nueva, en `pruebas/todo.mjs` y en `valle.yml`):
    - cada línea va de estación a estación, sin vanos de más de 200 m;
    - el cable no baja de 10 m sobre el relieve de verdad (medido cada 5 m con los sectores desarmados);
    - el lazo de las cabinas es continuo, dos cabinas nunca se tocan y giran a menos de 30 °/s;
    - 8 viajes en cable con su Crédito y su dato, y el transbordo de Acevedo;
  - `acto1.mjs`, y vistas en el navegador del vano y de la estación Andalucía (las cabinas colgando y juntas en el andén).
- **Para tener en cuenta:**
  - el centro oriente (las comunas 8 y 9: Villa Hermosa y Buenos Aires) sigue sin craquear, y con él las líneas H y M;
  - entre las cajas de las tandas 1, 6 y 7 quedó una franja sin craquear: 84 sectores de El Poblado alto y Envigado, de x 15 500 a 16 500 y de z 14 750 a 21 500;
  - la línea L sale de Santo Domingo Savio hacia Arví, fuera del valle craqueado.
- **Lo que sigue:**
  1. la tanda 9: el centro oriente con los cables H y M, y la franja de El Poblado alto;
  2. el norte: Girardota y Barbosa;
  3. el sur: Caldas.
- **Una corrección:** el trazado de la línea A sí llega a La Estrella, y desde antes de la 0.16.0 (24,83 km, con el viaducto y la estación de Envigado a la vista sobre el río). La nota de la 0.17.0 se equivocaba: `rieles-valle.mjs` recorta a la caja de los límites del índice, que ya llegaba al sur por el corredor de Las Palmas, así que la tanda 7 no tenía cómo alargarlo.

## 2-dic-2026 · 0.18.0 «El valle liviano» · el Claude central (el formato 2 de los sectores, lo que pidió el autor)
- **El pedido:** el autor aprobó el formato compacto de los sectores para que el APK y el repositorio no crezcan tanto con cada tanda.
- **Antes de cambiar, se midió:** sobre 300 sectores al azar, quitar la procedencia repetida no ahorraba casi nada comprimido (99 %). Lo que pesa es la entropía de las coordenadas. Por eso el formato 2 guarda enteros relativos al sector y diferencias:
  - **las huellas,** al decímetro (`huella_dm`). Las que no aguantan el redondeo van al centímetro (`huella_cm`): son 3 444 de 475 878, el 0,7 %, las que se cruzarían, repetirían un vértice, dejarían un lado degenerado para `orbe.py` o cambiarían de área. Ninguna se mueve más de 7 cm;
  - **los puntos de las vías,** al centímetro y sin pérdida (`p_cm`): los extremos caen exactos en sus nodos, como exige `orbe.py` (1e‑8);
  - **el relieve,** al centímetro y sin pérdida (`alturas_cm`): las costuras siguen iguales;
  - **el índice compacto:** cada sector va como `{id, dependencias}`, y la url y el centro salen del id. Pasa de 545 a 409 KB, lejos del tope de 1 MB.
- **Dónde:**
  - `mundo/tuberia/sector_formato.py` (con `--convertir` y `--volver`) y su espejo `comun/sector-formato.js`;
  - el sector sigue en `version: 1`, la del contrato de `orbe.py`, con la marca `formato: 2`;
  - **lo escribe** `craquear.py`;
  - **lo desarman al leer:** el juego (`mundo.js`), el GPS, `hitos-valle.mjs`, el armado, `validar.py`, `orbe.py`, `empaquetar.py`, `red_gps.py`, `auditar_x1.py` y las pruebas que leen sectores (`acto1.mjs` y `pruebas/techos.mjs`);
  - los campos cambiaron de nombre a propósito: un lector que no lo desarme falla a la vista.
- **El resultado** (el valle urbano, 3 064 sectores, convertido sin recraquear):
  - **en crudo,** de 165,9 a 125,8 MB;
  - **comprimido** (lo que pesan el APK, la web y git), de 36,3 a 25,9 MB, el 71 %;
  - **el armado,** de 167,8 a 129,4 MB;
  - la red del GPS sale idéntica, y los hitos se mueven 14 cm a lo más.
- **Qué se probó:**
  - el validador de sectores sin errores y `validar.py` en verde;
  - `hitos-valle.mjs --comprobar`, `pruebas/techos.mjs` (199 010 huellas reales cubiertas), `test_sectores.py`, `test_empaquetar.py`, `valle-arte-f3.mjs`, `acto1.mjs` y `todo.mjs --sin-navegador`;
  - en el navegador: `techos.mjs`, `ruta1.mjs` y `valle.mjs`.
- **Lo que se corrigió en el camino:** las 3 444 huellas que no aguantan el decímetro. La primera vez se vio en `pruebas/techos.mjs`, un techo que no cubría su huella; luego en `orbe.py`, dos sectores con lados degenerados.

## 2-dic-2026 · 0.17.0 «Itagüí, Envigado y Sabaneta» · el Claude central (la ruta 2b, tanda 7)
- **La tanda 7 del valle**, el segundo tramo del sur (`--zona valle_t7` = `valle_t6` + `CAJA_T7`): Itagüí, Envigado y Sabaneta, de Ditaires a la Loma del Escobero.
  - El mundo pasa de 2 614 a 3 064 sectores (165,9 MB; el más pesado, de 182 KB) y de 407 200 a 475 878 edificios, con 212 019 lotes que llevan su tipología.
  - La línea A suma Envigado, Itagüí, Sabaneta y La Estrella.
- **Con los ids estables:** suma sus 450 sectores (24,4 MB) y cambia solo los del borde.
- **Qué se probó:**
  - `validar.py` en verde: 3 064 sectores, 5 865 costuras iguales, 344 hitos, 554 barrios y todo en RCS1. Ya tarda más de 20 min;
  - `hitos-valle.mjs --comprobar` al día (37 piezas);
  - la X‑1 sigue en 730 tramos y 41,81 km.
- **El mapa del GPS ya no baja el valle entero** (arreglo que cazó `ruta1.mjs` en la CI de esta versión):
  - **Qué fallaba:** para dibujar las calles y trazar las rutas, el GPS bajaba y leía todos los sectores con sus edificios: 166 MB con el valle urbano. El hilo principal se llenaba, y el viaje desde el mapa no alcanzaba a responder al toque. En el celular, el mapa del valle se quedaba cargando.
  - **Ahora:** `mundo/tuberia/valle/red_gps.py` arma `red-gps.json`, con solo lo que usa el GPS: 49 503 vías de carros (con los nodos por índice y los puntos al metro, como diferencias), 344 hitos con nombre, los parques y el agua.
    - Pesa 2,3 MB, unas 70 veces menos;
    - el índice lo nombra en `red_gps`, y `gps.js` lo desarma en los tramos de siempre (si no está, baja por sectores, como antes);
    - `craquear.py` lo rehace al terminar;
    - `validar.py` revisa que traiga las mismas vías que los sectores;
    - el paquete lo incluye, por debajo del tope de 5 MB por archivo del modo sin conexión.
  - **Qué se probó:**
    - `ruta1.mjs`, incluido el viaje en avión desde la pestaña del valle en el mapa, y `gps-ii-navegador.mjs`;
    - con la red desarmada en Node, las rutas del Parque Berrío a Niquía (11,1 km), a Sabaneta (12,8 km), a San Javier (5,5 km), a Santo Domingo (6,7 km) y al Olaya Herrera (5,2 km).
- **Para tener en cuenta:**
  - `indice.json` va en 544 KB, y el tope del paquete es 1 MB: con el valle entero puede pasarse, así que habrá que partirlo por zonas o compactarlo;
  - los rieles de la línea A solo crecieron 0,24 km: el trazado de El Metro (`MetroZero/src/data/rieles.js`) no llega al sur del valle. Las estaciones sí están.
- **Lo que sigue:**
  1. el norte del valle: Copacabana, Girardota y Barbosa;
  2. el suroccidente: La Estrella y Caldas;
  3. los cables.

## 2-dic-2026 · 0.16.0 «Belén y la Aguacatala» · el Claude central (la ruta 2b, tanda 6)
- **La tanda 6 del valle**, el primer tramo del sur (`--zona valle_t6` = `valle_t5` + dos cajas):
  - Belén, con Belén Rincón en la ladera;
  - la franja de Guayabal sur, la Aguacatala, Ayurá y Los Balsos, hasta el norte de Envigado.
- **El mundo crece:**
  - de 2 210 a 2 614 sectores (141,5 MB; el más pesado, de 182 KB);
  - de 352 208 a 407 200 edificios, con 173 977 lotes que llevan su tipología;
  - la línea A suma la Aguacatala y Ayurá, con 24,59 km de rieles;
  - las ciclorrutas llegan a 730 tramos y 41,81 km (la X‑1 de `f3-x1.yml`, al día).
- **Con los ids estables:** suma sus 404 sectores (19,7 MB) y cambia solo los del borde.
- **Qué se probó:**
  - `validar.py` en verde: 2 614 sectores, 4 984 costuras iguales, 312 hitos, 398 barrios y todo en RCS1;
  - `hitos-valle.mjs --comprobar` al día;
  - `auditar_x1.py`: 20 y 20 controles, sin índices incompletos.
- **Lo que sigue del sur:** Itagüí, Envigado y Sabaneta, y luego La Estrella y Caldas.

## 2-dic-2026 · 0.15.0 «El occidente» · el Claude central (la ruta 2b, tanda 5)
- **La tanda 5 del valle** (`--zona valle_t5` = `valle_t4` + `CAJA_T5`): el occidente, de La América y San Javier a Robledo y la Facultad de Minas, con Calasanz y el 20 de Julio en la ladera. Belén queda para el sur.
  - El mundo pasa de 1 922 a 2 210 sectores (121,9 MB; el más pesado, de 182 KB) y de 290 274 a 352 208 edificios, con 144 281 lotes que llevan su tipología.
  - La línea B queda entera, con Santa Lucía y San Javier y 5,39 km de rieles.
- **Con los ids estables:** suma sus 288 sectores (20,5 MB) y cambia solo los del borde.
- **Qué se probó:**
  - `validar.py` en verde: 2 210 sectores, 4 184 costuras iguales, 267 hitos, 320 barrios y todo en RCS1;
  - `hitos-valle.mjs --comprobar` al día.

## 2-dic-2026 · 0.14.0 «El nororiente» · el Claude central (la ruta 2b, tanda 4)
- **La tanda 4 del valle** (`--zona valle_t4` = `valle_t3` + `CAJA_T4`): el nororiente, en la ladera oriental de Villa Hermosa a Santo Domingo, con Manrique, Aranjuez alto, Popular y Santa Cruz.
  - El mundo pasa de 1 768 a 1 922 sectores (101,4 MB; el más pesado, de 182 KB) y de 244 992 a 290 274 edificios: 176 037 reales y 114 237 lotes con su tipología.
  - Es la zona más densa hasta ahora: en 154 sectores entran 45 000 edificios.
- **Con los ids estables:** suma sus 154 sectores (14,0 MB) y cambia 48 de los viejos (el borde con las tandas 2 y 3, y unos barrios que la cruzan).
- **Qué se probó:**
  - `validar.py` en verde: 1 922 sectores, 3 618 costuras iguales, 227 hitos, 275 barrios y todo en RCS1;
  - `hitos-valle.mjs --comprobar` al día.
- **Falta:** el cable K (Acevedo → Andalucía → Popular → Santo Domingo). Los cables no van en `rieles-valle.mjs`: hay que traerlos de El Metro como piezas aéreas, con sus torres y sus cabinas.

## 2-dic-2026 · 0.13.0 «Bello y Niquía» · el Claude central (la ruta 2b, tanda 3)
- **La tanda 3 del valle** (`--zona valle_t3` = `valle_t2` + `CAJA_T3`): Bello y Niquía, de Madera al norte de Niquía, con París, el centro de Bello y Fontidueño.
  - El mundo pasa de 1 384 a 1 768 sectores (87,5 MB; el más pesado, de 177 KB) y de 188 446 a 244 992 edificios: 140 607 reales y 104 385 lotes con su tipología.
  - La línea A suma Madera, Bello y Niquía, con 21,20 km de rieles. El río llega a Niquía, en 84 trozos.
- **Los ids estables cumplen:** la tanda sumó sus 384 sectores nuevos y solo cambió 34 de los 1 384 viejos.
  - Son los del borde con la caja nueva y unos barrios que la cruzan: su perfil se calcula con la parte nueva y cambia el relleno de sus manzanas.
  - Antes, una tanda reescribía todos los sectores.
- **El peso:** la tanda sumó 19,6 MB en crudo.
- **Qué se probó:**
  - `validar.py` en verde: 1 768 sectores, 3 313 costuras iguales, 215 hitos, todo en RCS1;
  - `hitos-valle.mjs --comprobar` al día, en el punto fijo (29 piezas);
  - la X‑1, sin cambios: 698 tramos y 40,23 km.
- **Lo que queda de la ruta 2b:**
  - el nororiente (Manrique, Santa Cruz y Popular, con el cable K);
  - el occidente (Robledo, la América y San Javier);
  - el sur (Itagüí, Envigado y Sabaneta).

## 2-dic-2026 · 0.12.1 «Los viajes seguros y el estadio» · § 2c: el trabajo de Eón (#54, #53 y #57), traído a mano · el Claude central
- **De dónde sale:** los PR #53, #54 y #57 de Eón chocaban con `main` y no se puede subir a sus ramas, así que se traen a mano, con su autoría en los archivos.
- **#54, la auditoría X‑1 de las componentes ciclistas** (de Eón): `mundo/tuberia/valle/comparar_x1.py`, `.github/workflows/f3-x1-fuentes.yml` y `docs/valle/X1-COMPONENTES-EON.md`, tal cual.
  - Compara la red publicada con todas las componentes de la fuente antes del filtro, por la firma geométrica y no por los ids.
  - En local, con el Centro reconstruido: ningún tramo publicado sin equivalente (4,28 km publicados de 10,65 km en la fuente).
- **#53, los viajes que no dejan la partida a medias** (la idea y la primera versión son de Eón). Se adaptó al juego de hoy:
  - **el vuelo a otro mundo** (la puerta y el viaje del mapa, `vuelo-persistente.js`):
    - antes de salir, se comprueba que el destino esté, con GET, que el trabajador de servicio sirve sin conexión;
    - se guarda el viaje pendiente, con el mundo de origen;
    - al llegar, ya con el mundo armado, se confirma;
    - si el destino no carga, la pantalla del fallo ofrece «Regresar al origen» y la partida queda intacta;
    - si no responde antes de salir, no se sale y se avisa;
    - la versión de Eón solo conocía «orbe» y «valle». Ahora sirve para cualquier isla del paquete (Orbe II), con su ranura, y un pendiente en un tercer mundo se descarta, para que nunca quede atascado;
  - **el Metro y el bus del aeropuerto:** si el lugar de llegada no carga, el repartidor se queda donde estaba y el juego no queda en pausa (`saltar`), y el sentido del Metro solo avanza si se llegó;
  - **las Hojas:** se cuentan por lo que de verdad rodó la bici (`distanciaRodada`), no por la velocidad, así que un bloqueo o un salto no dan Hojas;
  - el guardado suma `vuelo` y `vueloSecuencia`. Un guardado viejo funciona igual.
- **Qué se probó:**
  - `vuelo-persistente.mjs` (nueva en `todo.mjs`): se confirma al llegar, se cancela al volver, se descarta en otro mundo y no se duplica;
  - `vuelo-fallo.mjs` (nueva en `todo.mjs`, en el navegador y con toques), en sus dos casos:
    - un HTTP 503 real después de salir, y «Regresar al origen» deja la partida intacta;
    - un 503 antes de salir, y no se sale, se avisa y el juego no queda en pausa;
  - `viajes.mjs` (Orbe → el aeropuerto de Rionegro → el bus al Alto → Orbe), que ahora comprueba que cada viaje quedó confirmado.
- **#57, los modelos «hero» de Eón** (`comun/modelos/hitos-valle.js`):
  - **el Estadio Atanasio Girardot**, en su variante histórica, va sobre su huella real de 193 × 214 m: es hito del craqueo (`HITOS_VALLE`), con su lugar en `arte-barrios-valle.json`, y `hitos-valle.mjs` le pone el modelo (ya son 9 edificios con modelo propio);
  - **la Torre de la Aguja mide 175 m**, su altura oficial (Alcaldía de Medellín), y no 150. Sigue con el modelo de Gemini (#49) y con su nombre del juego: el #57 la cambiaba por «Edificio Coltejer», que es una marca;
  - el Edificio Inteligente del Río y la torre alterna de 175 m quedan en el archivo, sin ubicar ni usar: la huella de cerca del Edificio Inteligente no tiene su tamaño, y la torre alterna se elige viéndola junto a la de Gemini;
  - **gracias a los ids estables, recraquear el valle entero cambió solo los dos sectores tocados** (V48_106 y V59_103), más el resumen. En el juego, con `?depurar`, cada uno trae su modelo puesto.
- **Falta, de Eón:** las animaciones, las partículas y la avioneta.

## 2-dic-2026 · 0.12.0 «El norte del río» · el Claude central (la ruta 2b, tanda 2; el río que se ve; los ids estables)
- **La tanda 2 del valle** (`--zona valle_t2` = `valle_t1` + `CAJA_T2`): el norte del río, del Hospital y la Universidad a Acevedo, con Castilla, Aranjuez bajo, Moravia, el Parque Norte, el Jardín Botánico y Pilarica.
  - El mundo pasa de 1 004 a 1 384 sectores (67,9 MB; el más pesado, de 173 KB) y de 88 271 a 188 446 edificios: 109 590 reales y 78 856 de relleno, cada lote con su tipología.
  - Hay 21 estaciones en la calle, con Hospital, Universidad, Caribe, Tricentenario y Acevedo en la línea A. Los rieles de la línea A llegan a 17,14 km.
  - Las ciclorrutas: 698 tramos y 40,23 km (la X‑1 de `f3-x1.yml`, al día).
  - **El peso, medido:** la tanda sumó 32,8 MB en crudo, unos 7 MB comprimida, y no los 20 MB del cálculo del relevo. El norte es muy denso: hasta 580 edificios en un sector de 250 m. El APK lleva el valle comprimido.
- **El río se ve (arreglo de lo publicado en la 0.11.0):**
  - **Qué fallaba:** el río entero, 12 km, iba en un solo sector, el de su punto medio. El juego solo carga los sectores a menos de 820 m, así que casi nunca se dibujaba, y nadar solo funcionaba en ese sector. Además, su agua iba 4 m bajo la orilla sin cauce cavado, o sea bajo el relieve.
  - **Ahora** (`rio_del_valle` en `craquear.py`):
    - se arma en todo el valle, sin depender de la zona;
    - va de sur a norte, con un punto cada 10 m, cortado en el borde de cada sector (60 trozos en 60 sectores);
    - su nivel sale de la mediana del relieve en unos 200 m, nunca sube río abajo y va 3 m bajo la orilla;
    - el relieve se cava 1,5 m bajo el agua a menos de 16 m del eje, salvo bajo las calles;
    - ninguna casa queda a menos de 17 m del eje: el validador revisa 16 m.
  - Lo comprobé con capturas a 412 × 860 en Parques del Río y en Moravia: antes no había agua y ahora el río se ve, con el puente encima.
- **Los ids estables (para que el repositorio no crezca de golpe):**
  - **Antes:** sumar una tanda renumeraba los nodos y los tramos de todo el valle, y git reescribía los 1 004 sectores viejos solo por los ids. Además, el relleno de 447 sectores salía distinto: shapely entrega la misma manzana empezando en otro vértice cuando cambia el resto de la zona.
  - **Ahora:**
    - el id de cada nodo sale de su posición al centímetro, y el de cada tramo, de su punto medio;
    - cada manzana y cada lote del relleno se ponen en una forma canónica antes de sembrar sus lotes (`rellenar.canonico`);
    - cada sector guarda sus listas en orden por id.
  - **La prueba:** craqueé la tanda 1 sola y la comparé con la tanda 2. 974 de los 1 004 sectores viejos salen iguales byte a byte.
    - Los otros 30 son 21 del borde con la caja nueva, unos pocos cerca del borde (una calle nueva que conecta una manzana) y cinco puntos sueltos de relieve.
    - Desde la próxima tanda, git solo suma los sectores nuevos y los del borde. Esta vez sí cambian todos los viejos, una sola vez, por el paso a los ids nuevos.
  - `validar.py` revisa que cada nodo tenga el id de su posición y que cada sector traiga sus listas en orden.
- **Qué se probó:**
  - `validar.py` en verde: 1 384 sectores, costuras iguales, todo en RCS1;
  - `hitos-valle.mjs --comprobar` al día (el relleno lee los hitos, así que se craqueó dos veces hasta el punto fijo);
  - `auditar_x1.py`, `construir-orbe.mjs` (71,8 MB armado) y `todo.mjs --sin-navegador`, en verde;
  - lo del navegador, en la CI de la PR.
- **Lo que queda:**
  - un formato de sector más compacto (coordenadas relativas al sector y sin repetir la procedencia en cada edificio), antes de la tanda 3, que suma otros 30 MB en crudo;
  - la tanda 3 (Bello y Niquía) y el sur.

## 2-dic-2026 · 0.11.0 «El río y el Olaya Herrera» · el Claude central (la ruta 2b, tanda 1)
- **La tanda 1 del valle entero** (`--zona valle_t1`): la llegada de siempre más el río y su valle al sur y al occidente del Centro, con la caja `CAJA_T1`. Va de Laureles y el estadio a Guayabal, con El Poblado bajo hasta la Aguacatala.
  - El mundo pasa de 674 a 1 004 sectores (36 MB; el más pesado, de 132 KB) y de 31 283 a 88 271 edificios: 45 709 reales y 42 562 de relleno.
  - Los rieles crecen: la línea A llega a 11,34 km y la B a 3,89 km. Hay 16 estaciones en la calle.
- **El aeropuerto Olaya Herrera** (la F3.2 del documento maestro), con `aeropuerto.py` generalizado:
  - la pista 02/20 con sus umbrales reales (2 523 m × 38 m);
  - la plataforma paralela a 148 m al oriente, frente a la terminal y sin tocar las dos barras de OSM que salen de ella;
  - dos calles de rodaje y la vía de servicio hasta la Calle 8B;
  - la terminal como hito y tres aviones;
  - todavía no tiene puerta de viaje: la activa el autor cuando quiera.
- **Tres arreglos que salieron al craquear la tanda:**
  - **el recinto de cada aeropuerto** (la pista ± 180 m, la plataforma y el rodaje) no se rellena de manzanas. El relleno metía edificios falsos a lado y lado de la pista del Olaya; los reales quedan;
  - **ninguna casa sobre el río:** se recorta lo que entra en la franja de 10 m de su eje, la misma del validador y del dibujo (`fuera_del_rio`). Un edificio de diez pisos junto al río metía 45 m²;
  - **el validador, rápido:** la revisión de edificios contra vías usa una rejilla de 50 m (`orbe.py`). Es la misma revisión exacta: el mundo de 674 sectores pasa de 75 s a 30 s, y el de 1 004 tarda 1 min 47 s, cuando antes eran más de 11 min.
- **Las tipologías en el relleno** van en esta misma versión (la entrada de abajo).
- **Qué se probó:** `validar.py` en verde (1 004 sectores, 1 838 costuras, 42 562 lotes con su tipología, 115 hitos, 106 barrios, 3 puertas y 16 estaciones, todo en RCS1). Lo demás queda en la entrada de la PR.

## 2-dic-2026 · Las tipologías de Medellín en el relleno de las manzanas (ruta 2b, el primer paso) · el Claude central
- **Lo que faltaba (relevo del 2‑dic, § 2b.4):** que `rellenar.py` sacara de la tipología de la comuna el frente, el fondo y los pisos de cada lote. Hasta la 0.10.0, el juego vestía cada edificio con su tipología, pero la geometría salía del perfil de la zona.
- **Qué cambió:**
  - en `rellenar.py`, cada lote toma una tipología de la familia de su zona: el Centro es `centro`, la ladera es `ladrillo`, lo residencial verde es `torres` y lo industrial es `bodega`;
    - se elige por su peso en la familia, entre las que caben en las alturas de la zona;
    - la tipología decide el frente del lote (su área entre el fondo, dentro del rango de la zona), el fondo (lo que necesita su área, desde la calle) y los pisos (los suyos, dentro de los de la zona);
    - **las reglas del craqueo mandan:** la zona pone el rango y la tipología escoge adentro. Una casona del Centro sale de 3 pisos y no de 1, porque el Centro va de 3 a 10;
  - el lote queda marcado con su `tipologia`, y el juego (`mundo.js`) lo viste con ella sin volver a escogerla: el color de la fachada, la teja o la azotea y las varillas que puso el craqueo;
  - `validar.py` revisa que cada lote del relleno traiga una tipología que existe y que sus pisos quepan en ella.
- **El reparto:** 13 459 lotes. Los que más salen son 3 426 comerciales del Centro, 2 036 casonas republicanas, 1 403 pasajes comerciales y 1 372 art déco. En la ladera, 1 115 casas con tienda y 786 casas de ladrillo; en lo residencial verde, 424 torres de ladrillo de 12 a 30 pisos.
- **Qué se probó:**
  - `validar.py` en verde: 674 sectores y 13 459 lotes con su tipología;
  - `todo.mjs --sin-navegador`;
  - en el navegador: techos, viajes y acto 1 (lo demás, en la CI de la PR).

## 1-dic-2026 · 0.10.0 «El aeropuerto de Rionegro» · el Claude central (la ruta 2a de la F3, cerrada)
- **Lo que pidió el autor:** el aeropuerto de Rionegro a escala real y la llegada en avión ahí.
- **Por qué las vías de la terminal salían sueltas:** faltaban 580 m de la Conexión Vial Aburrá ‑ Oriente entre las vías guía del corredor (`motor-valle/geo/corredores.json`). Con ella, la red del Alto de Las Palmas llega a Llegadas y Salidas: son 17,2 km por la Avenida de Las Palmas, la Variante Las Palmas y la Conexión Vial.
- **Motor del Valle 1.3.3:** unido en BicicletasUno (#16) y copiado a MetroZero (#17). Sin `--corredores`, los mapas de EnCicla y de El Metro no cambian.
- **El craqueo** (`craquear.py` y `aeropuerto.py`, nuevo):
  - la zona `llegada_aeropuerto` reemplaza a la llegada en `mundo/valle/ciudad`: el eje real (el camino más corto por la red, simplificado a 90 m), un corredor de 300 m, las vías con sus curvas exactas y la caja de la terminal y la pista;
  - lo que OSM no trae como vía (son superficies) sale de `aeropuerto.py` y se noda y aplana el suelo igual que una calle:
    - la pista 18/36 con sus umbrales reales: 3 499 m × 45 m, con la cota ajustada al relieve (pendiente de 0,48 %);
    - la plataforma frente a los muelles, de 190 × 540 m;
    - dos calles de rodaje;
    - la vía de servicio hasta el cruce de Llegadas y Salidas;
  - el relieve se aplana bajo todo el ancho de las vías anchas (antes, solo hasta 14 m del eje), y el recorte de los edificios contra ellas usa más lados en los extremos redondeados (con 8 lados, un edificio recortado seguía tocando la plataforma);
  - los lugares sin barrio oficial son rurales y no se rellenan de manzanas: el «Aeropuerto José María Córdova» y la zona rural de cada municipio (Envigado y Rionegro, de las divisiones del Motor del Valle);
  - la terminal es un hito, con su huella real de OSM. Los hangares y los invernaderos son bodegas, y los invernaderos miden 4,5 m.
  - El mundo pasa de 388 a 674 sectores y de 11,1 a 13,6 MB (el más pesado, de 105 KB).
- **En el juego:**
  - la pista con sus marcas: los bordes, el eje de 30 m con huecos de 20 m, las 12 franjas del umbral y la zona de toma de contacto;
  - el rodaje y la plataforma de concreto, con sus líneas amarillas. Todo va en losas de 10 m, porque el mundo redondeado hundía bajo el relieve una cinta de 190 m con vértices solo en las esquinas;
  - en el mapa y el radar, en gris y a su ancho;
  - tres aviones de pasajeros genéricos, sin aerolínea ni logos: dos frente a los muelles y uno en el rodaje. Su fuselaje es sólido y se pisa con el jetpack;
  - el vuelo desde Orbe aterriza en Llegadas. El guardado descartaba `llegarAvion` porque no estaba en su esquema; ahora está, con `false` por defecto;
  - el bus del aeropuerto: Llegadas, el Alto de Las Palmas y el Parque Berrío son sus paradas, y su taquilla lleva a otra parada o al vuelo a Orbe;
  - la neblina del Alto ya no cubre Rionegro;
  - el decorado no pone árboles sobre las vías anchas de un sector vecino.
- **Qué se probó:**
  - `validar.py`: 674 sectores, 1 186 costuras, la red continua, 3 puertas y 11 estaciones en la calle;
  - `todo.mjs --sin-navegador` en verde;
  - `viajes.mjs`, reescrita con toques reales: Orbe → ✈ Llegadas → 🚌 el Alto → 🚌 ✈ Orbe;
  - en el navegador, todas en verde: `techos.mjs` (el viaducto, con 318 pilas, se pisa a 8,3 m), `acto1.mjs`, `ruta1.mjs`, `cielo-agua.mjs`, `navegador.mjs`, `orbe-ii.mjs` y `centro-rendimiento.mjs` (media cercano y baja maqueta, dentro del presupuesto);
  - **`valle.mjs` vuelve a pasar** (644 s): fallaba también en `main` porque el piloto del acto 1 se quedaba a 3,3 m del sexto punto, y con el recraqueo ese paso quedó libre;
  - capturas de la plataforma, los aviones y el modelo visto desde arriba.
- **Qué falta:**
  - la ruta 2b (el valle entero por tandas);
  - del aeropuerto, si el autor lo pide: la torre de control, las mangas, los números de la pista, sus luces de noche y un avión que despegue.

## 1-dic-2026 · La ruta 2a: el aeropuerto de Rionegro, a medias (el Claude central)
- **Hecho:**
  - el Motor del Valle 1.3.3 en BicicletasUno (el parche de corredores) y `sanear --corredores`, con resultado «BIEN» y 0 fallos;
  - la zona `llegada_aeropuerto` en `craquear.py`, aparte de la llegada de siempre, que no cambia;
  - una puerta sin calle cerca ya no tumba el craqueo;
  - el viaje en avión aterriza en el aeropuerto cuando el índice trae esa puerta.
- **El diagnóstico:**
  - las vías del aeropuerto llegan, pero la red las descarta por sueltas: 39 tiras cerca de la terminal salen como 0 tramos;
  - falta que el camino del Alto a la terminal sea continuo en `corredores.json`, con los nombres reales de OSM;
  - los pasos están en `docs/RELEVO-2DIC.md` § 2a.
- **Los sectores del valle no cambiaron:** no se volvió a craquear.

## 1-dic-2026 · La rutina de la gente y el relevo del 2‑dic · el Claude central
- **La rutina por la hora:** `cine.js` (`_quienSale`). De noche, de las 21 a las 5, casi solo sale a la calle quien tiene algo tarde en su rutina: el artista que pinta, el hincha, el domiciliario o el turista que baila. Al hablar, cada persona cuenta qué está haciendo a esa hora: «💬 nombre, oficio (lo que hace): «…»».
- **`docs/RELEVO-2DIC.md`:** la ruta 2 paso a paso (el aeropuerto de Rionegro con el parche del Motor del Valle 1.3.3 y el valle entero por tandas de comunas, con las tipologías en `rellenar.py`), lo demás de la F3 y el prompt del Claude central de mañana. `CLAUDE.md` lo apunta como el relevo vigente.
- **Qué se probó:** `node juego/pruebas/todo.mjs --sin-navegador` en verde.

## 1-dic-2026 · 0.9.1 «La ciudad que se hace sola» · el Claude central
- **La idea del autor:** que lo genérico (fuera de las zonas que se diseñan fieles) se haga solo con reglas: la topografía, las alturas, los anchos y la cantidad de casas y edificios, con 20 diseños típicos y reconocibles según la comuna; y que la gente tenga vida propia, con 20 personalidades que se combinan.
- **Qué cambió:**
  - `contenido/run-city/tipologias-medellin.json`: 20 tipologías en 5 familias (el Centro, las laderas de ladrillo, las torres y lo residencial verde, lo cívico de concreto y lo industrial del río). Cada una trae sus pisos, su área, sus colores y su remate (azotea, teja o plancha con varillas).
  - `juego/src/procedural.js` le pone a cada edificio genérico su tipología por la familia del barrio, sus pisos y su área, con un número fijo: la misma ciudad cada vez. **Respeta el craqueo:** la huella, la altura y el uso salen de `craquear.py` y `rellenar.py`, y la tipología solo decide cómo se ve. La física del techo usa el mismo remate.
  - `contenido/run-city/personalidades-valle.json`: 20 arquetipos de la gente del valle, con sus oficios, rasgos, sueños, pasatiempos, rutina por horas y frases, y nombres paisas (sin personas reales, marcas ni equipos).
  - `persona()` combina un arquetipo principal con uno o dos más: 600 de 600 salieron distintas en la prueba.
  - Cada peatón del valle lleva su persona y, al pasar cerca, dice su frase: «💬 nombre, oficio: «…»».
- **Qué se probó:**
  - `juego/pruebas/procedural.mjs` (nueva, en `todo.mjs`): 20 tipologías en las 5 familias, el reparto usa las 20, una torre de 18 pisos sale torre y una casa de 2 pisos sale casa, la misma semilla da lo mismo, 600 personas distintas, la rutina por horas y sin marcas ni nombres de IA;
  - en el navegador, en el Centro: 21 peatones, todos con persona, y 16 tipologías en los sectores cargados.
- **Qué sigue:**
  - llevar las tipologías al craqueo (`rellenar.py`), para que el frente, el fondo y los pisos de cada lote salgan de la tipología de su comuna;
  - que la rutina mueva a la gente por la hora (al trabajo en la mañana, al parque en la tarde);
  - más detalles por tipología: los balcones, las rejas y el local con su cortina.

## 1-dic-2026 · 0.9.0 «La ciudad con cuerpo» · el Claude central (al mando, con las tareas de Eón)
- **El autor jugó la 0.8.0 y pidió:**
  - los edificios con física («quise aterrizar en un edificio … caí dentro de ellos»);
  - todo lo de la pantalla translúcido;
  - el mapa siempre en pantalla, que guíe como en GTA;
  - el mundo redondeado de sus capturas;
  - poder mirar el cielo;
  - las calles que no se vean cortadas;
  - las casas y los edificios fieles a Medellín;
  - los lugares reconocibles;
  - más gente.
- **Qué cambió:**
  - **Los techos se pisan** (`juego/src/mundo.js`):
    - cada edificio lleva su techo pisable (`techoPisable`): la azotea dentro del pretil, o el alero de la casa;
    - `superficie()` lo da a quien viene por arriba, sin objetos por llamada;
    - las paredes no empujan a quien está en el techo;
    - la cámara no ve techos (`conTechos = false`).
  - **El radar** (`juego/src/gps.js`):
    - redondo, translúcido y siempre en pantalla;
    - gira con la cámara, se redibuja 12 veces por segundo y toma las calles de los sectores ya cargados;
    - muestra la ruta que queda y la flecha al destino si está lejos;
    - tocarlo abre el mapa.
  - **La interfaz translúcida** (`juego/estilos.css`): los botones, las monedas, la misión, el diálogo y los avisos se ven a través. Las tarjetas que pausan siguen opacas.
  - **El mundo redondeado** (`juego/src/motor.js`):
    - el trozo `project_vertex` baja cada vértice con el cuadrado de su distancia a la cámara (2 m a 100 m y 35 m a 400 m);
    - la física, las sombras y los toques siguen en el mundo plano;
    - se apaga en Ajustes y vale al volver a abrir el juego.
  - **La cámara mira al cielo:** motorcity #61, traído con `traer-motor.mjs` (48b19c5). Inclinar por debajo del mínimo levanta la mirada hasta 40°.
  - **El valle con la cara de Medellín** (`juego/src/mundo.js` y `comun/modelos/arquitectura.js`):
    - el ladrillo a la vista manda: casas de ladera, torres de El Poblado y campus;
    - el Centro mezcla ladrillo, pañete y concreto;
    - las azoteas son de concreto gris;
    - el suelo de lo construido es andén y patio de cemento, no pasto. Por eso calles como Carabobo, una cinta de 5,6 m dentro de un corredor de unos 25 m de pasto, se veían cortadas;
    - el pasto queda en los parques, en El Poblado y en la montaña;
    - los edificios bajos y grandes llevan azotea y no un tejado en pirámide gigante.
  - **La Torre de la Aguja reconocible** (`comun/modelos/hitos.js`):
    - 175 m hasta la punta, como la real;
    - el cuerpo claro con costillas, la ojiva en punta y su «ojo»;
    - sin el nombre de la empresa.
  - **El Palacio de la Cultura reconocible:** su fachada ajedrezada (una placa negra en cada casilla alterna de 3 × 3 m sobre el volumen blanco), en vez de las franjas.
  - **El Palacio Nacional reconocible:** el modelo de su huella (`galeria_carabobo`) se veía desde el aire como un techo marrón con una caja encima. Ahora es el bloque crema de cinco pisos, con la arcada de la planta baja, filas de ventanas en las cuatro fachadas, la azotea clara y la gran claraboya del patio central.
  - **La Catedral Metropolitana reconocible:** la basílica de ladrillo en cruz latina, del tamaño de su huella (~63 × 98 m). Tiene la nave alta a dos aguas, las naves laterales, el crucero, la cúpula con su tambor y su linterna, y la fachada al Parque Bolívar con dos torres de campanario de ~60 m, la portada y el rosetón.
  - **El Parque de las Luces reconocible:** antes era pasto y árboles. Ahora es la plaza dura con su bosque de postes blancos de luz de 24 m, en una retícula de 7,5 m dentro del polígono de OpenStreetMap (la plaza real tiene unos 300), y su luz brilla de noche. Va dentro de la malla de los edificios.
  - **Más vida:** hasta 40 peatones (54 en calidad alta) y 16 carros, contra 10 y 6 de antes. La gente va en una malla instanciada, así que no suma llamadas de dibujo.
  - **La gente del valle por defecto:**
    - sin `?cine=1` no había ni un peatón en el juego normal: la gente vivía dentro de la capa de cine;
    - ahora `cine.js` tiene el modo `gente` (los peatones, los perros y las motas, sin la luz, el cielo ni el grano de cine), encendido en el valle;
    - `?cine=1` sigue encendiendo la capa entera y `?cine=0` la apaga;
    - la capa entera por defecto se descartó: medido en el Centro (calidad media), la memoria subía a 138 MB;
    - con solo la gente: 41 a 42 llamadas de dibujo (tope 45), y 92 MB en baja y 96 MB en media.
  - **El viaducto del Transporte Público:**
    - las seis estaciones elevadas que ya estaban flotaban sueltas, sin el viaducto que las une;
    - `herramientas/rieles-valle.mjs` trae los ejes de OpenStreetMap que tiene El Metro (`MetroZero/src/data/rieles.js`): la línea A (8,5 km en el valle), la B (1,7 km) y el tranvía de Ayacucho (4,1 km), en `mundo/valle/ciudad/rieles.json`. Es la misma proyección, comprobada (z = 49 205,43 − y), y las estaciones caen a 1–17 m del eje;
    - `mundo.js` dibuja el tablero a 8,2 m (la altura del andén de las estaciones), de 9 m de ancho, con barandas, el balasto de las dos vías y una pila cada 32 m (318 en total);
    - cada sector dibuja solo su pedazo, dentro de la malla de los edificios;
    - el tablero se pisa como el de un puente, y los edificios del relleno que quedaban debajo ya no se levantan;
    - el tranvía lleva sus dos rieles sobre la calle.
  - **Los trenes** (`juego/src/trenes.js`):
    - tres coches blancos con la franja azul, en los dos sentidos y cada uno por su vía;
    - paran en las estaciones;
    - van en una sola malla instanciada (una llamada de dibujo).
- **Qué se probó:**
  - `node juego/pruebas/todo.mjs --sin-navegador` y `node pruebas/todo.mjs` en verde;
  - `motorcity/motor-v6/tests/camara.mjs` con 53 pruebas;
  - la prueba nueva **`juego/pruebas/techos.mjs`** (también en la CI): con teclas reales, el jetpack sube, va hacia un edificio, frena y aterriza en una azotea; el radar está en pantalla; el viaducto (A y B, 318 pilas) se pisa a 8,3 m;
  - `centro-rendimiento.mjs baja maqueta`: 37 llamadas de dibujo (el tope es 45), 131 894 triángulos (menos que en la 0.8.0: el viaducto suma lo que quitan los edificios de debajo) y 91 MB;
  - `gps-ii-navegador.mjs`, `cielo-agua.mjs`, `navegador.mjs` y `centro-rendimiento.mjs`: los resultados van en el PR.
- **Qué falta (para la próxima sesión):**
  - **`juego/pruebas/valle.mjs` falla también en `main`** (no viene de esta versión): el piloto del acto 1 se queda a 3,3 m del sexto punto, en [14460, 25809]. Hay que revisar ese punto contra los edificios o los carros.
  - **Las calles:** los anchos de los peatonales (Carabobo y Junín) y los andenes hasta las fachadas salen del craqueo (`craquear.py`).
  - **El relleno:** que las manzanas del Centro queden pegadas y alineadas a la calle (`rellenar.py`).
  - **Los otros hitos con su silueta real:**
    - las estaciones con su techo curvo y la Basílica de La Candelaria.
  - **Los PR de Eón** (en el buzón de hoy).
  - **La ruta 2:** el aeropuerto de Rionegro y el valle entero.
  - **La prueba en el celular del autor.**

## 30-nov-2026 · Claude A: el relevo del 1‑dic
- **El autor:** «dame el informe de qué fase estamos, lo que falta, etc., y los prompts para que ChatGPT continúe y, mañana, el otro Claude, junto con los 5 repositorios».
- **Qué cambió:**
  - `docs/RELEVO-1DIC.md`, el relevo vigente, con:
    - el estado (la 0.8.0 en `main` y la F3 cerca de cerrar);
    - lo hecho el 30‑nov (de la 0.4.0 a la 0.8.0);
    - lo que falta, con su dueño;
    - los 5 repositorios (Run-City, motorcity, BicicletasUno, MetroZero y RunRunZero);
    - el prompt de ChatGPT 6.2 (Eón) y el del Claude central de mañana;
  - la línea del relevo en `CLAUDE.md` y el aviso en el buzón.
- **Qué falta:** lo que dice el relevo, § 2.
- **Firma:** — Claude A

## 30-nov-2026 · Run City 0.8.0 «La lancha» · Claude A: la lancha, la espuma y el logo nuevo
- **El autor:** «continúa». Siguen en la lista los barcos que se manejan y la espuma de la orilla.
- **Qué cambió:**
  - **la lancha** (`juego/src/jugador.js` y `juego/src/aparcar.js`):
    - nadando, el botón de bajarse muestra 🚤 y sube al repartidor a una lancha (casco blanco con franja azul, proa en cuña, asiento y motor);
    - va por el agua a 12 m/s, 16 corriendo, mecida por las olas;
    - en la orilla se detiene, porque no sale del agua, y 🚶 la deja para seguir nadando;
    - es equipo, como el parapente: el catálogo de los 17 vehículos sigue igual;
  - **la espuma de la orilla** (`materialSuelo` en `mundo.js`): la arena mojada junto al mar, entre −0,5 y +0,5 m del nivel del agua, lleva franjas blancas que suben y bajan con el reloj de las olas; el valle no tiene mar y no la muestra;
  - los avisos del botón dicen lo que pasó: en la lancha, al agua, a pie o de vuelta en marcha;
  - **el logo nuevo** (pedido del autor: «un logo nuevo, más original y mejor estilizado»):
    - el emblema `arte/logo/emblema.svg`: el valle entre montañas al atardecer, la ciudad con sus ventanas encendidas y la vía que sube serpenteando hasta el alfiler naranja de la entrega, con líneas de velocidad; original, sin letras ni marcas;
    - `herramientas/logo/generar.mjs` lo convierte en los íconos de la web (`arte/logo/icono-192.png` e `icono-512.png`, que ahora copia `herramientas/pwa/preparar.py`) y en los 15 de Android (`ic_launcher`, `_round` y `_foreground` en cinco densidades);
    - en la portada, el emblema va junto a la marca «RUN CITY» en letra gruesa inclinada, con degradado naranja y líneas de velocidad; también es el ícono de la pestaña.
- **Qué se probó:**
  - comprobado a mano en la orilla norte de Orbe II: camina al mar y nada, toca 🚤 y va en la lancha a 47 km/h (16,9 m/s), sin errores;
  - la prueba automática de la lancha falta: llegar al agua con los controles desde el inicio es largo, y no se teletransporta en las pruebas;
  - las rápidas, en verde.
- **Qué falta:** la avioneta y las animaciones (la ruta 5).
- **La versión:** 0.8.0 «La lancha», con versionCode 80.
- **Firma:** — Claude A

## 30-nov-2026 · Run City 0.7.0 «Agua y cielo» · Claude A
- **El autor:** «continúa». Siguen sus pedidos del 30‑nov: «no hay físicas del agua ni del cielo» y «los nuevos gráficos no están añadidos».
- **Qué cambió:**
  - **el agua que se mueve** (`juego/src/mundo.js`, `materialAgua`):
    - el mar de Orbe y los ríos y lagunas son Phong, con la normal que ondula en tres trenes de olas en coordenadas del mundo, el brillo del sol y el color que respira;
    - no lleva vértices de más: el plano del mar sirve;
    - el reloj del agua corre en `mundo.animar`;
  - **el cielo: el jetpack vuela** (`juego/src/jugador.js`):
    - sostener «saltar» (el botón o la barra espaciadora) empuja hacia arriba mientras haya combustible: 6 s, que se recargan en el suelo, hasta 120 m sobre el suelo;
    - al soltar baja planeando, y en el aire va 1,8 veces más rápido;
    - se suma a nadar (0.6.0): el agua y el cielo ya se juegan;
  - **el cielo: el parapente** (`juego/src/jugador.js`):
    - a pie, como en San Félix: al caer más de 8 m (saltar desde un mirador, un puente o el borde de la bajada de Las Palmas) se abre el ala;
    - el ala es naranja y blanca, en siete paneles en arco, con sus líneas;
    - planea a 9 m/s, bajando 1,6 m/s, siempre hacia adelante, y la palanca gira;
    - se cierra al tocar el suelo o el agua;
    - no es un vehículo del catálogo (los 17 de Run Scooter siguen iguales): es el equipo del repartidor;
    - comprobado a mano: soltado a 30 m, abre, planea y aterriza sin errores;
  - **el #57 de Eón (los hitos 3D) no se unió:**
    - cambia «Torre de la Aguja» por el nombre de la empresa, y la regla del autor deja los nombres de empresas solo referenciales;
    - es anterior al relleno y a los nombres reales del Centro;
    - la Torre de la Aguja ya tiene su modelo (#49);
    - de los otros dos, el estadio queda fuera de la zona de la llegada;
    - la nota va en el buzón.
- **Qué se probó:**
  - `juego/pruebas/cielo-agua.mjs`, nueva (en `juego.yml`):
    - con la barra sostenida el jetpack sube más de 3 m gastando combustible, y al soltarla baja planeando hasta el suelo;
    - el mar y 9 mallas de agua con olas, sin errores, y el sombreador compila;
  - las rápidas, en verde.
- **Qué falta:**
  - los vehículos de aire (la avioneta y el parapente) y los barcos como vehículos;
  - la espuma en la orilla;
  - el logo y las animaciones;
  - un #57 rehecho por Eón sobre `main` con la regla de los nombres.
- **La versión:** 0.7.0 «Agua y cielo», con versionCode 70.
- **Firma:** — Claude A

## 30-nov-2026 · Run City 0.6.0 «El viaje» · Claude A: el mapa de verdad, elegir la ciudad, viajar viendo el viaje y nadar
- **El autor (30‑nov), tras probar la 0.5.0:**
  - «Aún el mapa no deja acercarse ni moverse, ni siquiera me deja teletransportarme ni cambiar de ciudad»;
  - y luego: «crea la opción directa de elegir la ciudad, y agrégala al mapa; que se pueda llegar por embarcación por el mar o por vuelo, sin tener que ir a una embarcación o un vuelo, sino poder ver el viaje e ir allí; no hay físicas del agua ni del cielo; evita hacer el mapa por cuadrados, haz un mapa de verdad, con un buen diseño».
- **Lo que pasaba** (reproducido a 412 × 860): el mapa esperaba la red de todos los sectores (25 s en Orbe II y 58 s en el valle) antes de servir; era una imagen fija de 347 × 233 px y en el valle dibujaba el borde de la zona en cuadros de 250 m.
- **Qué cambió:**
  - **el mapa de verdad** (`juego/src/gps.js`):
    - claro, como los de papel: la tierra, el mar alrededor de Orbe, los barrios en tintes suaves (suavizados, sin los escalones de 80 m), los parques, el río, los edificios de cerca, las calles por jerarquía (las locales blancas, las avenidas amarillas, las carreteras naranjas y los puentes), los nombres, el alfiler del destino, el punto azul con su rumbo, la brújula y la escala;
    - el valle ya no dibuja su zona en cuadros;
    - abre al instante, centrado en el repartidor; se arrastra, se acerca pellizcando o con + y −, y ◎ vuelve; un toque marca;
  - **elegir la ciudad en el mapa:**
    - pestañas «🏝 Orbe» y «⛰ Valle de Aburrá»; la otra ciudad se ve entera (sus barrios de una vez y sus calles cuando llegan);
    - un toque o la lista marca dónde llegar, y «✈ En avión» o «⛴ En barco» viaja allá sin ir al aeropuerto ni al puerto;
  - **ver el viaje** (`juego/src/viaje.js`):
    - una lámina animada con Orbe, el mar, la costa de Urabá, las cordilleras, Necoclí, Rionegro y el valle;
    - el avión vuela en arco, y el barco cruza el mar y el bus sigue por la vía al mar;
    - se puede saltar;
    - se llega a la calle más cercana del punto elegido (`guardado.viajeLlegada`, un campo nuevo), y el guardado va a la ranura de la ciudad de llegada;
  - **dentro de la ciudad**, «🚀 Ir aquí» deja al repartidor en la calle más cercana del punto (`mundo.calleCercana`), sin esperar la red;
  - **nadar:**
    - a pie se entra al agua y se nada, más despacio, acostado boca abajo sobre el agua (`jugador.nadando`, `mundo.nivelAgua` y `mundo.puedeNadar`);
    - los vehículos no entran, ni se nada mar adentro, ni fuera del valle.
- **Qué se probó:**
  - `juego/pruebas/ruta1.mjs`: el mapa con + (se acerca), arrastrar (se mueve), un toque (marca) y «🚀 Ir aquí»; luego la pestaña del valle, un toque, La Candelaria de la lista, «✈ En avión», ver el viaje (saltado) y la llegada a la calle más cercana de La Candelaria, con 1087 tramos sin tragar;
  - `juego/pruebas/gps-ii-navegador.mjs` y `pruebas/gps-orbe.mjs`, en verde;
  - nadar, comprobado a mano en la orilla de Orbe II: entra al agua, flota a −0,4 m y avanza;
  - las rápidas, en verde.
- **Qué falta:**
  - **el cielo** (vehículos de aire: la avioneta y el parapente; hoy solo está el jetpack);
  - **el agua con oleaje y espuma**, y los barcos como vehículos;
  - **los gráficos nuevos:** el logo, las animaciones y los hitos 3D del #57 de Eón;
  - son las rutas 4, 5 y 6 del reparto (`docs/REPARTO-30NOV.md`).
- **La versión:** 0.6.0 «El viaje», con versionCode 60.
- **Firma:** — Claude A

## 30-nov-2026 · Run City 0.5.0 «La libertad» · Claude A: la ruta 1 del reparto (lo que bloqueaba jugar)
- **El autor (30‑nov):** libertad total desde el principio, con teletransporte; un botón para bajarse del vehículo («es crucial»); y arreglar las calles que tragan al personaje. El reparto es `docs/REPARTO-30NOV.md` § 4, ruta 1.
- **Qué cambió:**
  - **Las calles ya no tragan** (`juego/src/mundo.js`):
    - las vías se dibujan rectas entre sus nodos (`alturasTramo`), pero la física pisaba el relieve de debajo;
    - en Orbe II, 1247 de 5819 tramos cargados tenían la vía más de 30 cm por encima del relieve. Pasaba en las subidas, las bajadas y las playas;
    - ahora `superficie()` toma la altura dibujada de la vía a nivel dentro de su medio ancho (`rejVia` guarda la rasante de cada tramo), sin crear objetos por llamada. La usan el jugador, el tráfico, la gente y la cámara;
    - los puentes de segundo nivel del valle (nivel 2) también se pisan.
  - **Bajarse y subirse** (`juego/src/aparcar.js`):
    - el botón «🚶» va en el hueco libre sobre el garaje. Deja el vehículo estacionado donde está y el repartidor sigue a pie;
    - junto al vehículo dejado (a 6 m o menos), el mismo botón muestra «🚲» y vuelve a subirlo. Los patines y el jetpack van a la mochila;
    - el vehículo dejado queda en el guardado con su mundo (`guardado.aparcado`, un campo nuevo que no rompe los guardados viejos);
    - en el teclado, la G (la B es el freno: la primera versión le daba la B, y la prueba de Orbe, que frena con la B, se bajaba de la bici y hacía la racha a pie).
  - **La libertad desde el principio** (`juego/src/gps.js` y `principal.js`):
    - en el mapa, «🚀 Ir aquí» deja al repartidor en la calle más cercana del lugar marcado o elegido de la lista;
    - el mismo mapa trae «✈ Volar al valle» (en el valle, «✈ Volver a Orbe»), sin pasar por la terminal ni terminar el prólogo;
    - el mapa del valle se llama «Mapa del Valle de Aburrá».
  - **La versión:** 0.5.0 «La libertad», con versionCode 50 para que el APK se instale encima de la 0.4.0.
- **Qué se probó:**
  - `juego/pruebas/ruta1.mjs`, nueva, en Chromium a 412 × 860 táctil, con toques reales y esperas por estado. Corre en la CI (`juego.yml`) y en `juego/pruebas/todo.mjs`:
    - ninguna vía a nivel traga: 5819 tramos en Orbe II y 468 en el valle, contra la vía dibujada. Sin el arreglo fallaban los 1247 de Orbe II que van sobre el relieve;
    - bajarse de la bici la deja en el mundo y en el guardado, y «🚲» vuelve a subirla;
    - con el prólogo sin terminar, «🚀 Ir aquí» lleva al lugar elegido y lo deja en la calle, y «✈ Volar al valle» llega al valle.
  - las rápidas: `node juego/pruebas/todo.mjs --sin-navegador` y `node pruebas/todo.mjs`, en verde.
- **La ruta 2, primera parte: el relleno de las manzanas** (`mundo/tuberia/valle/rellenar.py`, que llama `craquear.py`):
  - **en cada manzana** (lo que queda entre las vías, sin el río, los parques, los usos sin construir de Overture ni los lugares del juego) se conservan las huellas reales y el resto del frente se llena:
    - la franja de fachada va del borde hacia adentro, con el fondo de su zona, y el centro de la manzana queda de patio;
    - los lotes salen de semillas sobre el borde (Voronoi), así cada frente mira a su calle;
  - **las alturas por zona, según el barrio oficial.** Los biomas del Motor del Valle marcan el Centro y El Poblado como «ladera de ladrillo», por eso no sirven aquí:
    - el Centro, de 3 a 10 pisos, pegados;
    - El Poblado, torres de 12 a 30 pisos con jardín entre ellas;
    - las laderas, de 2 a 4 pisos, desiguales, y un tercio con la plancha y las varillas al aire esperando el siguiente piso;
    - Barrio Colombia, bodegas;
    - el monte de Las Palmas, el Alto y los suburbanos quedan libres;
  - **lo que el juego necesita libre se reserva:** las puertas, las escenas, los hitos, los destinos del acto 1 y las piezas de `hitos-valle.json`, que salió igual al regenerarlo;
  - **en el juego son bocetos** (`comun/modelos/arquitectura.js`): muros con la textura de ventanas y su techo, sin vanos de planta baja ni andén, para darles vida después. Las varillas van con los detalles de cerca;
  - **las cifras:**
    - 14 006 construcciones nuevas junto a las 14 734 reales (28 740 en total);
    - el sector más pesado pesa 105 KB, de 200 permitidos, y la carpeta pasa de 7,7 a 11,1 MB;
    - en el Centro, lo construido pasa del 30 al 36 % del suelo a entre el 46 y el 52 % (La Candelaria, Boston, Prado, Guayaquil y San Benito);
  - `python3 mundo/tuberia/valle/craquear.py --sin-relleno` da el mundo de la 0.4.0.
- **Qué se probó del relleno:** `validar.py`, con 388 sectores, nada sobre una calzada, el río o un parque, nada flotando, las costuras y RCS1. También `pruebas/techos.mjs` (12 594 huellas), `node pruebas/todo.mjs` y las rápidas del juego. La CI corre las del navegador.
- **Qué falta:**
  - de la ruta 2:
    - el valle entero de Barbosa a Caldas (hoy es la llegada: el Centro, El Poblado y Las Palmas);
    - el Catastro, para las alturas medidas;
    - el aeropuerto de Rionegro;
  - las demás rutas siguen como están en `docs/REPARTO-30NOV.md`.
- **El rendimiento (pedido del autor, 30‑nov: «optimizando y mejorando el renderizado y rendimiento»).** Se midió antes de cambiar, en el Centro del valle (calidad media, de cerca, 412 × 860, CPU 4×, SwiftShader):
  - **el decorado lejano** (árboles, postes y bancas) se esconde según la calidad: hasta 140 m del sector en media y 70 m en baja; en alta va todo;
  - **la sombra:** solo los sectores a menos de su alcance (±70 m más 60) se dibujan en el mapa de sombras, y en media se usa el filtro normal en vez del suave;
  - **la superficie** busca en su celda sin generador ni conjuntos por llamada;
  - **antes → después:** 170 383 → 124 513 triángulos por cuadro (−27 %), 42 → 37 llamadas de dibujo, y el cuadro p50 de 283 a 267 ms y el p95 de 333 a 300 ms;
  - el script de la medida es `juego/pruebas/centro-rendimiento.mjs` (CI); el desglose por malla se hizo con `RUN_CITY._escena` y `?depurar`.
- **Firma:** — Claude A

## 30-nov-2026 · Claude B: la 0.4.0 publicada y el reparto para cerrar la F3 y abrir la F4
- **Qué cambió:**
  - el #59 quedó unido a `main` (47e0dee), con la CI entera en verde (20 trabajos);
  - el APK 0.4.0 está publicado (`v0.4.0-47e0dee`, el SHA‑256 coincide) y la web sirve la 0.4.0;
  - el reparto nuevo, `docs/REPARTO-30NOV.md`:
    - dónde estamos: la F3, en 5 de sus 10 puntos;
    - los pedidos del autor del 30‑nov;
    - las 6 rutas con su dueño y el presupuesto de uso de cada IA;
    - cómo se trabaja: economizar, pruebas cortas y la bitácora firmada;
    - el prompt de ChatGPT 6.2, que toma el mando cuando los Claude se agoten.
  - **la ruta 1.3, las calles y pendientes que tragan al personaje** (`juego/src/mundo.js`):
    - `altura()` interpola sobre los mismos dos triángulos por celda que dibuja la malla del terreno; antes interpolaba bilineal y en las pendientes fuertes, como la playa, el personaje se hundía o flotaba;
    - `superficie()` toma la rasante de la calle o la ciclorruta a ras donde se pisa su cinta (`rejVia`, con la altura de cada punta). Antes solo veía el relieve, y la calle que pasaba por encima del terreno se tragaba al personaje;
    - los puentes siguen como estaban.
    - **Después:** las calles quedaron en el #61 de Claude A, con el tope de 0,7 m. El #60 se queda con las pendientes (`altura()`);
  - **la ruta 5, una pieza: el rastro del suelo** (`juego/src/vida.js`, `_rastro()`). Quien rueda o corre a más de 3 m/s por tierra, arena o pasto levanta un poco de lo que pisa, del color de ese suelo: tierra café, arena clara o pasto seco. En la vía, el andén y el agua, nada. Usa las mismas partículas del polvo, sin tocar `principal.js`;
  - **la ruta 5, la fluidez** (`juego/src/principal.js`, junto al renderizador):
    - el mapa de sombras se recalcula un cuadro sí y otro no. Ese paso vuelve a dibujar todos los edificios, y como el sol sigue al jugador, un cuadro de atraso no se ve;
    - **las sombras, al final:** queda lo de Claude A en `main` (#61): PCF en la calidad media y las suaves solo en la alta. **Retiré mi recálculo de sombras cada dos cuadros.** Cada cambio por separado pasa el emulador de Android: las PCF solas en el #61 y el recálculo solo en `3af3bed`. Juntos, Android 15 falló dos veces. Para quien lo retome: la sospecha es `sampler2DShadow` (PCF en WebGL2) con `shadowMap.autoUpdate = false` en el GLES del emulador. — Claude B;
    - el HUD (`juego/src/hud.js`): la billetera y el panel de la misión se llamaban en cada cuadro y reescribían su texto aunque no cambiara. Ahora solo escriben cuando algo cambia, porque cada escritura hace que el navegador vuelva a medir la página;
    - **los sectores ya no se arman dos veces** (`mundo.js`, `_agregarDecorado()`). Al acercarse el jugador, el detalle (árboles, postes, bancas y vegetación) se agrega al sector que ya existe. Antes se reconstruía el sector entero, con su relieve, vías, edificios e hitos, y ese segundo armado era un tirón al avanzar;
    - **la lista de sectores que se quieren** (`mundo.js`, `actualizar()`) se recalcula solo cuando el jugador avanzó más de 8 m o cambió el radio. Antes se rehacía en cada cuadro recorriendo todo el índice (388 sectores en el valle), con un objeto por sector: basura que el recolector de memoria del celular limpia a tirones;
    - **el barrio y la zona del jugador** (`barrioJugador()` y `zonaJugador()` en `mundo.js`, usados por el HUD y el ambiente) se recalculan al moverse más de 4 m. Antes eran dos recorridos por cuadro de todos los polígonos de barrio;
    - lo que sigue para la fluidez: partir la construcción de cada sector en tandas, para que no se trabe al cargar. Con las 14 006 construcciones del relleno del #61 pesará más. Le toca a Eón o a Claude A;
- **Qué se probó:** las rápidas (`juego/pruebas/todo.mjs --sin-navegador`, la sintaxis y los comentarios tragados), en verde. El navegador lo corre la CI del PR #60.
- **Qué falta:**
  - Claude A: si la CI del #60 sale en verde, se une. Si algo sale rojo en el navegador, la pista está en `superficie()`: el `rs` de cada tramo y el `+0.1` de la calzada;
  - el resto del § 4 del reparto: la 1.1 (la libertad), la 1.2 (bajarse del vehículo) y la ruta 2 (el valle craqueado entero).
- **Firma:** — Claude B

## 30-nov-2026 · Run City 0.4.0 «El Centro» · Claude B termina lo de Claude A: el arte del #49 en el juego y un solo acto 1
- **El autor:** «revisa el aviso y termina el trabajo de claude a y entrega». Aviso antes de empezar: `coord/buzon/20261130-0005-claude-b-termino-lo-de-claude-a.md`.
- **Qué cambió:**
  - **El #49 de Gemini, unido sobre `main` e integrado sin duplicados:**
    - **los hitos en su sitio real:** `herramientas/hitos-valle.mjs` calcula `contenido/run-city/hitos-valle.json` desde la ubicación de Gemini y los sectores del mundo de 250 m. El juego lo lee al armar cada sector:
      - los 8 edificios del Centro con modelo propio, cada uno sobre su huella, en el rectángulo mínimo que la encierra y mirando a su parque o plaza: la Catedral al Parque Bolívar, la Basílica al Parque Berrío, el Palacio de la Cultura y el Museo de Antioquia frente a frente;
      - la Torre de la Aguja se estira a los 150 m de los datos (el modelo medía 125);
      - las esculturas de la Plaza Botero van en el espacio libre entre el Palacio de la Cultura y el Museo, porque el punto de la plaza en los datos cae dentro del Palacio;
      - 3 estaciones de Las Bicis, en el andén más cercano libre de edificios y calzadas;
      - 6 estaciones del Metro (líneas A y B), elevadas sobre pilas y a lo largo de su línea. El tranvía va a ras de calle y no lleva la estación elevada;
    - **los colores de los barrios (G‑4):** las fachadas y los techos del valle toman las familias de Gemini (ladrillo, revoque, concreto…). El cielo, la luz y la niebla siguen siendo los del valle: las zonas de Run Scooter cambiarían el cielo al pasar de un barrio a otro;
    - **los mentores en 3D:** el Señor Lugares en el Parque Berrío (en la bajada habla por radio y abajo lo ves «cara a cara»), Gómez frente a Las Bicis del Parque Berrío y Rosalba junto a San Antonio, cada uno con 3 m libres alrededor;
    - **los íconos de las monedas** de Gemini en la billetera. Las tarjetas de `valle-hud.js` no se conectan, porque traen datos inventados.
  - **El acto 1, uno solo (`acto1-llegada.json`, versión 2):**
    - las misiones M‑06 a M‑09 de Gemini con su guion (`guion-acto1-valle.json` y las líneas `palmas_` y `valle_` de `guion.json`), sobre lo que ya se jugaba: la bajada con neblina, la primera Hoja, la carrera de Las Bicis y el Metro con la taquilla;
    - los destinos van en lat/lon y caen junto a su pieza 3D;
    - las entregas tienen reloj: si se acaba, se vuelve a recoger el paquete;
    - cada premio se da una sola vez. Las páginas son las de Gemini; las Hojas y los Créditos van en decenas, a la escala de la economía del juego (una Hoja cada 100 m y un Crédito por viaje);
    - el guardado de la 0.3.0 pasa al acto nuevo sin perder monedas, y lo ya hecho se cumple solo;
    - `acto1-valle.json` se borró, así que ya no hay dos actos. Sus 8 páginas perdidas y sus 4 pistas con posición quedan en la historia de git (`b8c7456`) para cuando las páginas del valle entren al juego;
  - **un arreglo del guardado:** `guardado.js` solo conserva al cargar los campos que su base conoce, y la base del acto no tenía la versión, las misiones ni los metros de la carrera. Por eso la carrera ya se perdía al recargar en la 0.3.0. Ahora la base tiene todos los campos del acto;
  - **el presupuesto de dibujo:** en el valle, los modelos van dentro de la malla de los edificios, como caras lisas con su brillo de noche en `aLiso`. No suman llamadas de dibujo, y la sombra y el fantasma de los edificios les sirven. En Orbe siguen con su malla y su material de siempre;
  - **la versión:** 0.4.0 «El Centro», con versionCode 40 para que el APK se instale encima del 0.3.0.
- **Qué se probó:**
  - `juego/pruebas/acto1.mjs` (nueva) juega el acto entero por su lógica: las 4 misiones, la entrega que se pasa de tiempo, los premios una sola vez, la vuelta por guardar y cargar, la migración del guardado y los destinos fuera de los edificios. Encontró a Gómez a menos de 3 m de una pared, y la prueba del navegador encontró el guardado que perdía el acto; los dos se corrigieron;
  - `pruebas/valle-arte-f3.mjs` (la de Gemini) comprueba el acto único y entra a `pruebas/todo.mjs` junto con `hitos-valle.mjs --comprobar`;
  - `juego/pruebas/valle.mjs` en el navegador: la bajada; M‑07 de Gómez (la carrera, Las Bicis del Parque Berrío y el Metro con la taquilla); y M‑08 de Rosalba (San Antonio, la línea A a Parque Berrío y el Metro a Prado, con su premio);
  - el presupuesto de dibujo del Centro: con los hitos en su propia malla, la medición local (baja, maqueta) daba 45 en p95, justo en el límite. Con los hitos dentro de la malla de los edificios, la CI pasa las cuatro combinaciones;
  - `navegador.mjs` (Orbe entera) y `viajes.mjs` (Orbe → valle → Orbe) en verde;
  - **la revisión visual** (de la lista de Claude A): 10 capturas a 412 × 860 y a 860 × 412 del Parque Berrío, la Plaza Botero, la Torre de la Aguja, la Catedral y San Antonio, en `docs/revisiones/2026-11-30-claude-b-centro-0-4-0.md`. Nada flota ni se encima, y el HUD cabe en las dos orientaciones. Quedan pendientes el viaducto de la línea A entre las estaciones y unas cajitas sueltas dentro de los parques, que vienen del craqueo.
- **Qué falta (de la lista de Claude A):**
  - el aeropuerto de Rionegro (Motor del Valle 1.3.3 y datos externos);
  - el relleno de las manzanas (Catastro);
  - los PR de Eón (#53, #54, #56 y #57) sobre `main`;
  - las páginas perdidas del valle en el juego.

## 29-nov-2026 · Run City 0.3.0 «La llegada» · Claude A retoma el mando: un solo juego, compilado entero, con la web y el APK para el celular
- **El autor:** «Solo un juego, Run City… nada de borradores, sujetos de prueba, múltiples opciones de lo mismo… compila todo… vuelve a tomar el mando… Claude B el segundo, tu ayudante; ChatGPT el tercero, ayudante de Claude B».
- **Qué cambió:**
  - **El #50 unido a `main`:** la F2 cerrada, Android arreglado y la llegada de 250 m.
  - **El #48 de Claude B unido sobre el mundo de 250 m:**
    - los viajes, las 3 monedas, el Metro y el tranvía con transbordo, la carrera de Las Bicis, la neblina del Alto, el Señor Lugares y el acto 1;
    - salen el craqueo de 500 m y su auditoría duplicada.
  - **`principal.js`:**
    - «Orbe» es la isla del paquete, Orbe II;
    - un solo guardado: el valle comparte la ranura de la isla;
    - la puerta del vuelo está en la terminal de la isla.
  - **Sin sujetos de prueba a la vista:**
    - sale de la portada el enlace al banco del motor y el botón de diagnóstico;
    - en la pausa queda «Reportar un problema».
  - **`construir-orbe.mjs --publicar`:**
    - la web y el APK llevan solo el juego, con Orbe II y el valle;
    - la escena del motor queda para las pruebas de la CI;
    - la caché sin conexión guarda el valle al usarlo.
  - **`VERSION.json`:** Run City 0.3.0 «La llegada», también en el APK (versionCode 30).
  - **`apk-publicar.yml`:** el APK se publica en cada cambio de `main`, con el enlace fijo `releases/latest/download/RunCity.apk`.
  - **`publicar.yml`:** publica en `gh-pages` el armado `--publicar`.
  - **`pruebas/publicado.mjs`:** prueba que lo publicado sea un solo juego.
  - **El mando y las tareas de cada IA:** `docs/REPARTO-F3.md`, `docs/RELEVOS.md` y el buzón.
- **Qué se probó:**
  - `pruebas/todo.mjs` (115 módulos, los techos y el valle) y `juego/pruebas/todo.mjs --sin-navegador`;
  - `viajes.mjs`, `valle.mjs` (la llegada; el Centro con el Metro, el tranvía y el acto 1) y `publicado.mjs` (644 archivos, 11,8 MB);
  - la CI del #50: 20 trabajos en verde, entre ellos los dos emuladores y el recorrido largo.
- **Qué falta:**
  - el autor activa Pages en `gh-pages` y prueba en su celular;
  - el acto 1 completo (Claude B);
  - el aeropuerto y el relleno de manzanas (Claude A);
  - lo de Eón, revisado por Claude B.

## 29-nov-2026 · Claude A: las decisiones del autor (Android, un solo mundo del valle, Las Palmas a escala real y los nombres) y la llegada lista para el juego
- **El autor:** «Arregla eso del Android; el que mejor esté hecho; a escala real; en la mayor medida usa los nombres que se puedan usar de verdad, el resto pueden ser referenciales… Claude B está trabajando ya mismo: coordinen».
- **Qué cambió:**
  - **Android:**
    - Uní el #51 de Eón: una sola APK para API 24 y API 35.
    - En el WebView de fábrica de API 24, el arranque compatible muestra el aviso de actualizarlo y la prueba lo exige. En API 35, el juego sin red es obligatorio.
    - Revisé el código del juego, del motor y de lo común: nada usa funciones posteriores a Chrome 119, el WebView más nuevo de Android 7.
  - **Un solo mundo del valle, el de 250 m** (`mundo/valle/ciudad/`). Lo comparé con el Centro de 500 m del #48, con el validador de sectores de Orbe (§ 13):
    - el de 500 m daba 10 058 fallas y 415 edificios flotando;
    - el de 250 m da 0 fallas.
    - Claude B ya había acordado pasarse cuando el #50 entre.
  - **La llegada a escala real** (`craquear.py`, zona `llegada`):
    - la caja del Centro, un corredor por el eje de la bajada (el del #48) y las celdas a menos de 350 m de la vía real de Las Palmas;
    - **388 sectores**, con 299 km de vías, 83 puentes, 14 734 edificios, 61 barrios y 41 parques;
    - **del Alto (2502,6 m) a la parada del Parque Berrío (1482,9 m): 16,4 km por la red, 13,6 de ellos por la Avenida de Las Palmas.**
  - **Lo que lee `juego/src/valle.js`** (#48):
    - las `puertas` (`alto_palmas` y `parada_berrio`) con su lat/lon;
    - las 11 `estaciones` de las líneas A, B y T, con su dato;
    - las `lineas`, sin la marca de la empresa;
    - las `escenas`.
  - **El índice del Centro:**
    - las dependencias de cada sector, para cargarlo sin huecos (Eón las puso igual en el #51);
    - los barrios oficiales con su forma;
    - los parques con la forma de su área verde, sin pisar calzadas ni edificios;
    - el inicio sobre la calle;
    - el paquete RCS1.
  - **Los techos de huella real** (`comun/modelos/arquitectura.js`):
    - la tapa se triangula por orejas;
    - antes se armaba con 4 esquinas: una huella de 3 hacía caer el juego, y con más de 4 el techo tapaba solo una parte;
    - la prueba es `pruebas/techos.mjs`.
  - **Los nombres:**
    - **reales donde se pueden usar:** Plaza Botero, Museo de Antioquia, Palacio de la Cultura Rafael Uribe Uribe, Basílica de La Candelaria, Catedral Metropolitana, Palacio Nacional, Teatro Pablo Tobón Uribe y Museo Casa de la Memoria;
    - **referenciales solo para las marcas y las empresas:** la Torre de la Aguja, Las Bicis, El Transporte Público, la Plaza de Ferias y el Parque de la Imaginación.
  - **`auditar_x1.py`** toma los hitos de la ficha como controles, no los parques. **`f3-x1.yml`** fija la red ciclista de la llegada (99 tramos y 4,91 km).
- **Qué se probó:**
  - `validar.py`: 388 sectores, 691 costuras, nada flotando ni sobre una calzada, la red continua con nodo en cada cruce, sin huecos al cargar, las puertas a 80 m o menos de su punto, y RCS1;
  - `auditar_x1.py` con las comprobaciones de su flujo;
  - `pruebas/techos.mjs` (4725 huellas reales), `compatibilidad.mjs`, `sintaxis-juego.mjs` (114 módulos) y `comentarios-tragados.mjs`;
  - **la capa del juego del #48 (`0b8acc2`) sobre la llegada de 250 m**, con 5 líneas:
    - su `valle.mjs` pasa sin errores: el Alto y 8 Hojas por la bajada, el Metro de Parque Berrío a Exposiciones con 3 Créditos, y el acto 1;
    - su `viajes.mjs` pasa: Orbe → el Alto → Orbe.
- **Qué falta:**
  - **Claude B:** pasar el #48 al mundo de 250 m cuando el #50 entre a `main` (el detalle está en su PR).
  - **Claude A:**
    - **El aeropuerto de Rionegro a escala real.** Ya está medio camino:
      - los datos de Overture ya lo cubren;
      - el filtro de los 10 municipios de `build.py` lo dejaba fuera;
      - `docs/valle/motor-valle-corredores.patch` (Motor del Valle 1.3.3, probado aquí) agrega `motor.mjs sanear --corredores`: trae las vías de un corredor fuera de los 10 municipios y deja igual el mapa de EnCicla. Con él entran la Vía Rionegro‑Aeropuerto, la Variante Las Palmas y el acceso de llegadas.
      - **Lo que falta:** la terminal se conecta por vías de servicio, que el Motor del Valle clasifica como senderos, y por un tramo de unos 2 km sin nombre. Hay que llevarlas a la red en ese corredor y luego unir el parche al Motor del Valle (BicicletasUno y MetroZero).
      - Del aeropuerto al Alto son unos 15 km más;
    - el relleno de las manzanas vacías con el Catastro.
  - **Eón:** que un carro que cede el paso se detenga antes del cruce de la ciclorruta y no adentro. En la escena de Orbe, la carrera y el carro pueden quedarse esperándose cerca del Km 0: pasa a veces en la prueba con el norte correcto.

## 29-nov-2026 · Claude A: la F2 se cierra (el candidato de Eón, la ronda 11 de Gemini y el motor #60) y arranca la F3
- **Qué cambió:**
  - **El rojo del #42 y del #45 tenía una causa en el motor**: «el piloto no llegó» a Brisamar, siempre en (4637, 3618).
    - Cada carro chocaba como un disco de 2,19 m para 1,8 m de ancho. Con el jugador a menos de 2,64 m de un carro parado, ninguno de los dos se movía: el jugador no podía ni alejarse y el carro le cedía el paso para siempre.
    - **motorcity #60 (unido, 90adb4c):** cada carro es una cápsula de su ancho real, y dos cuerpos que se tocan pueden separarse o deslizarse, pero no acercarse más.
    - El #60 trae también **la silueta lejana** (`render/silueta.js`): el terreno entero en una llamada de dibujo, que el armado de Orbe ya mete en su índice.
  - **Integrados:**
    - el candidato único de Eón (#42): Orbe II con Brisamar, el tráfico del motor en el juego, A‑P8, el GPS, el paquete sin conexión y el diagnóstico;
    - la ronda 11 de Gemini (#45): la portada a escala 1,3, el diálogo fantasma, el contraste y el deslizado junto al tráfico detenido.
  - **Lo que faltaba de Orbe II del Claude A:** O2‑A1 en la escena, el relieve v2 con su validador y su plano, y la silueta en el índice.
  - **La F3 arranca:** el plan de la fase, las convenciones del valle y las peticiones de cada IA están en `docs/peticiones/2026-11-29-f3-el-valle.md`, y el aviso en el buzón.
- **Qué se probó:**
  - con el motor del #60, `orbe-ii.mjs` pasa completa: el muelle (826 m en 87 s de juego), la vuelta (876 m en 94 s), el presupuesto (40 000 triángulos y 28 llamadas) y la noche en Brisamar. Con el motor de antes se queda en el punto 2 de 61;
  - las 28 pruebas de Node del motor, y en su CI los 7 trabajos en verde;
  - aquí, la réplica de la CI de Run-City, Orbe II y el norte correcto (ver el PR).
- **Qué falta:**
  - lo que la F2 deja abierto: la prueba física en Android (el autor), B‑R1 (el Claude B), el emulador API 24 (Eón) y Pages en `gh-pages` (el autor);
  - **de la F3:**
    - ver el Centro en la escena (`?mundo=valle`);
    - la silueta del valle (A‑F3‑2);
    - Las Palmas y el aeropuerto (A‑F3‑3), cuando el autor decida la escala.
- **También va en este PR, A‑F3‑1: el Centro craqueado de datos reales.**
  - Son 88 sectores de 250 m, con 143 km de vías y 7502 edificios saneados, el río y 8 hitos con su huella.
  - Su prueba es `mundo/tuberia/valle/validar.py`, en la CI `valle.yml`, y tarda 6 s.
  - Cómo se arma y sus cifras: `docs/valle/CRAQUEO-CENTRO.md`.
  - `orbe.py` descarta por caja los pares que no se pueden tocar. Exige lo mismo, en segundos en vez de horas.
  - Motor del Valle 1.3.2 (BicicletasUno #14 y MetroZero #15, unidos): `sanear` funciona en un repositorio recién clonado.

## 29-nov-2026 · Ronda 11 · Pulido semiprofesional F2 (arreglos `#dialogo`, `portada 1.3`, GPS y salto/cartografía/HUD) · Antigravity (Gemini)
- **Qué cambió:**
  - Sobre el candidato único F2 `ia/eon/f2-candidato-unico` (`8546ee2`, PR #42), se corrigieron 4 fallos reales detectados en auditoría visual y CI:
    1. `[hidden] { display: none !important; }` en `juego/estilos.css` elimina la tarjeta fantasma vacía de `#dialogo` sobre la jugada.
    2. Fila `.pie-portada` en `juego/index.html` y `juego/estilos.css` compacta crédito + botón `Informe` (`.b48`), resolviendo el fallo rojo de CI en PR #42 (`portada a escala 1.3: p-diagnostico se sale de la pantalla`) y pasando también `0.92` (`≥ 44 px`).
    3. `juego/src/gps.js` filtra y cachea hitos conectados (`≤ 80 m`, orden `es-CO`) para que ninguna opción del menú desplegable falle al instante, y mejora la cartografía 2D (degradado marino, costa, ruta dorada de 3 pasadas, halo de destino y brújula circular `N`).
    4. Contraste WCAG AA en `#b-perspectiva` y `#b-auto` (iconos SVG blancos), botones de prestigio desactivados (`#4a5a66` / `#f3efe0`), iconos editoriales SVG en portada y Garaje con los 17 vehículos primero.
  - Pulido de juego: velocímetro vivo `#vel-hud` (`km/h`) en HUD sin recorte, tiempo coyote (`0,12 s`), búfer de salto (`0,14 s`) y *squash/stretch* suave en `juego/src/jugador.js` (respeta `menosMovimiento`), audio de rodadura por clase de vehículo en `juego/src/sonido.js`, y nubes suaves + peatones/perros esculpidos en `juego/src/cine.js`.
  - Documentación y 7 capturas reales inspeccionadas en `docs/revisiones/2026-11-29-gemini-ronda11-pulido-f2-semiprofesional.md`.
- **Qué se probó:** `comentarios-tragados.mjs`, `juego/pruebas/todo.mjs --sin-navegador`, `pruebas/gps-orbe.mjs`, `pruebas/cruces-orbe.mjs` y auditoría real en Chromium WebGL (`12/12` auditorías táctiles `≥ 44 px` en `1`, `1.3` y `0.92`, `0` errores, `0` fallos).
- **Qué falta:** unir este PR en `ia/eon/f2-candidato-unico` (#42) para poner en verde `juego`, completar la prueba física de 30 min del autor con el APK debug y abrir la Fase 3.
- **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual).

## 29-nov-2026 · Claude B: las ciclorrutas del valle, la carrera y el transbordo del acto 1, la neblina del Alto y la coordinación con el Claude A
- **Por qué:** el autor pidió «actualízate a lo nuevo que hay, retoma, continúa, desarrolla y mejóralo todo, y termina». Después pidió: «Claude A está trabajando ya mismo, coordinen qué harán».
- **La coordinación:** sigo el reparto del plan de la F3 del Claude A (`docs/peticiones/2026-11-29-f3-el-valle.md`, en el #50): él hace el mundo y yo hago el juego.
  - El aviso está en `coord/buzon/20261129-2030-claude-b-coordinacion-f3-con-claude-a.md` y en un comentario en el #50.
  - El mundo provisional de la llegada (500 m) no crece más. Cuando el mundo de 250 m tenga Las Palmas, el juego pasa a él sin mezclar índices.
  - Para eso, las puertas, las estaciones y el mirador ya van también en lat/lon.
  - Le dejé al Claude A el formato de `vias-cota.bin`: la rasante de cada vía con sus capas de puente y túnel, para su A‑F3‑1.
- **Qué cambió:**
  - **Las ciclorrutas** son el tipo 5 de `vias.bin` (los `lanes` de `valle.json` son carriles de carros). En el mundo de la llegada quedan 15,1 km.
    - 64 venían montadas sobre la calzada por los datos simplificados (La Playa, San Juan, la 65…). Se corrieron al andén, así que siguen enteras y no quedan sobre los carriles.
    - Se quitaron 40 pedazos que seguían encima.
    - Tienen nodo en cada cruce, ningún edificio encima y 8 puentes nuevos, sobre el río y los canales.
    - `validar.mjs` lo revisa.
  - **El acto 1 suma la carrera de Las Bicis:** 50 m en la carrera de Run Scooter por una ciclorruta real del Centro.
    - El panel señala la ciclorruta más cercana.
    - En la carrera, la bici también gana Hojas.
  - **El transbordo de verdad:** en San Antonio (A, B y T) el botón abre la taquilla, con cada línea en sus dos sentidos, y el viaje sale al elegir. En las estaciones de una sola línea, el botón sigue el sentido del viaje.
  - **La neblina del Alto de Las Palmas** (B‑F3‑2): arriba del mirador, el lugar pone neblina, y al pasarlo el valle se abre. Si el jugador fijó el tiempo en los ajustes, manda lo que eligió. El ambiente admite ahora un tiempo local, `climaLocal`.
- **Qué se probó:**
  - `mundo/valle/validar.mjs llegada`: reproducible, con las ciclorrutas y las estaciones;
  - `juego/pruebas/todo.mjs --sin-navegador`;
  - `pruebas/comentarios-tragados.mjs`;
  - **en el navegador, `juego/pruebas/valle.mjs` ampliada:**
    - en el Alto, la neblina, el Señor Lugares y 4 Hojas en 434 m;
    - en el Centro, la carrera de Las Bicis por una ciclorruta real (63 m) y 579 m en bici hasta Parque Berrío;
    - el Metro a San Antonio, donde la taquilla ofrece la línea A en sus dos sentidos, la B y el tranvía;
    - el tranvía a San José y a Pabellón del Agua;
    - en total, 3 Créditos, 8 Hojas y el acto 1 cumplido y guardado;
  - **la primera corrida falló, y con razón:** la parada del tranvía de San Antonio queda a 67 m de la estación del Metro, y el radio del transbordo era de 60 m. Ahora es de 120 m;
  - **otra corrida falló por la prueba, no por el juego:** la carrera terminó sola, con dos golpes contra los bolardos, justo antes de tocar «✕ Salir de la carrera». Para entonces el botón ya decía «➜ Seguir la ciclorruta», y el toque empezó otra carrera. Ahora la prueba lee el botón antes de tocar y, si hace falta, vuelve a tocar, como una persona;
  - `viajes.mjs`;
  - `centro-rendimiento.mjs` (de Eón; calidad baja, vista maqueta, CPU 4×): 28 llamadas de dibujo en el p95 (el tope es 45) y 181 000 triángulos;
  - `navegador.mjs` (Orbe), completa.
- **La entrega al autor (APK y link):**
  - **El armado no traía el valle:** `herramientas/construir-orbe.mjs` armaba la web y la APK sin `mundo/valle/llegada`, así que «✈ Volar al valle» no llevaba a ninguna parte.
  - **Para la entrega se armó con el valle de 500 m:** la APK de la CI (89218c3) trae sus 116 archivos, y la vista previa web va en una página privada del autor, que no funciona sin conexión.
  - **Después se revirtió** (9b16c2c), por dos razones:
    - el autor decidió un solo mundo del valle, el de 250 m del Claude A (`docs/REPARTO-F3.md`), y `mundo/valle/llegada/` se quita al pasar el #48 a ese mundo;
    - con 11,5 MB en la caché sin conexión, en vez de 4,1, una de las dos corridas de `orbe-jugable` se pasó de tiempo esperando la carrera de la escena del motor. Al meter el mundo de 250 m en el paquete hay que cuidar ese peso.
  - **La coordinación:** el Claude A pidió no crecer más el craqueo de 500 m (#48, 20:25). Las ciclorrutas que le sumé en esta ronda ya van en su craqueo de 250 m y se van con `mundo/valle/llegada/`. Lo del juego sí queda: la carrera, la taquilla, la neblina y lat/lon.
- **Qué falta:**
  - B‑R1, cuando el #50 entre a `main`;
  - pasar el juego al mundo de 250 m cuando tenga Las Palmas (A‑F3‑3);
  - la rasante y los niveles (A‑F3‑1);
  - **para el autor** (lo pidió Eón, pero no está en el plan):
    - las estaciones de servicio con consumo y saldo;
    - el skate con física, que el plan pone en el acto 2.

## 29-nov-2026 · Claude B completa la F3 jugable: la bajada por Las Palmas, las 3 monedas, el Metro, el Señor Lugares y el acto 1
- **Por qué:** el autor pidió «retoma, continúa y termina lo que no se logró completar». Faltaban Las Palmas (F3‑B1), las 3 monedas (F3‑B3) y el Señor Lugares con el acto 1 (F3‑B4).
- **Qué cambió:**
  - **La llegada es la bajada por Las Palmas.** El valle de la llegada (`mundo/valle/llegada/`, de `craquear.mjs`) une el corredor de Las Palmas con el Centro:
    - 114 sectores, de 1456 a 2661 m de altitud;
    - 7864 tramos y 6197 nodos, con pendientes de hasta 25 % y 23 puentes;
    - 20 521 edificios.

    Se llega al Alto de Las Palmas, a 2503 m, y se baja hasta el Centro, a 1483 m: unos 1020 m de desnivel.
  - **El Transporte Público:** el índice trae 12 estaciones de las líneas A, B y T que caen en la zona. Cada una está sobre su nodo de calle y lleva su dato, tomado de `red_metro.json` de El Metro.
    - Junto a una estación, el botón dice «🚇 Metro a …» o «🚇 Tranvía a …» y lleva a la siguiente de la línea.
    - Cada viaje da 1 Crédito.
    - El Señor Lugares cuenta el dato de la estación de llegada.
  - **Las Bicis:** rodar en bici por el valle da 1 Hoja cada 100 m.
  - **La billetera del valle** muestra las 3 monedas del § 14: Páginas, Hojas y Créditos. Las estrellas, el prestigio de Orbe, se quedan en Orbe.
  - **El Señor Lugares y el guion de Gemini** (`guion-valle-guatape-extendido.json`), cada línea una sola vez, guardada en `valleVistos`:
    - la bienvenida en la llegada (valle_ext_01);
    - el mirador de la bajada (valle_ext_02);
    - Gómez con la primera Hoja (valle_ext_03);
    - Rosalba con el primer Crédito (valle_ext_04).
  - **El acto 1, «el recién llegado»** (§ 7), está en `contenido/run-city/acto1-llegada.json`. Tiene 4 pasos: la bajada, la primera Hoja, el primer viaje y 3 estaciones.
    - Cada paso se cumple por el estado del juego: quien ya está en el Centro no tiene que volver a subir.
    - Va en el panel de la misión, con la distancia y la flecha.
  - **El código:** `juego/src/valle.js` es nuevo. `principal.js` lo conecta y `guardado.js` suma `valleVistos` y `acto1`.
  - **Un arreglo:** el panel de la misión no se escondía, porque su `display: flex` le ganaba a `hidden`. El #45 de Gemini lo arregla para todo con `[hidden]`; mientras se une, este cambio lo arregla para el panel.
  - El botón del bus se acortó a «🚌 Volver a Orbe», que antes no cabía en una línea.
  - **Sin marcas ajenas** (regla 5, la revisión de Gemini en el #48): la parada del Centro se llama ahora «La parada de los buses al aeropuerto · Parque Berrío», y la carga dice «Armando el Valle de Aburrá…», sin «(F3)».
  - **Sin choque con el #49:** el armazón se llama `acto1-llegada.json`, porque el `acto1-valle.json` de Gemini es el acto 1 completo, con sus misiones y su guion.
- **Qué se probó:**
  - `juego/pruebas/valle.mjs`, nueva, en el navegador con toques y teclas reales:
    - en la llegada al Alto, el Señor Lugares y 3 Hojas en unos 330 m de bajada;
    - en el Centro, de la parada de los buses al aeropuerto a Parque Berrío en bici y luego en Metro a San Antonio, Alpujarra y Exposiciones: 3 Créditos, Rosalba y el acto 1 cumplido y guardado;
    - la billetera no queda bajo los botones.
  - `juego/pruebas/viajes.mjs`;
  - `mundo/valle/validar.mjs`, que ahora también revisa las estaciones;
  - `juego/pruebas/todo.mjs --sin-navegador`;
  - `pruebas/comentarios-tragados.mjs`.
- **Qué falta:**
  - el aeropuerto de Rionegro en el Motor del Valle (pedido a quien lleve `motor-valle`);
  - los puentes con sus niveles (`alturas.json`);
  - las ciclorrutas: son las 234 vías de tipo 5 de `vias.bin`, unos 123 km en todo el valle, y el craqueo todavía no las lleva. Los `lanes` de `valle.json` son carriles de carros, como corrigió Eón;
  - en qué se gastan las Hojas y los Créditos (decisión del autor, acto 2);
  - elegir la línea en las estaciones de transbordo (San Antonio);
  - B‑R1, cuando entre el #44 de Eón;
  - el regreso por el Olaya Herrera (valle_ext_05), en la F4.

## 29-nov-2026 · Claude B abre la F3 (el valle I: la llegada): el Centro de Medellín craqueado del Motor del Valle y los viajes Orbe ↔ valle
- **Por qué:** el autor pidió «es hora de iniciar la fase tres; haz lo que te piden y ve mejorando, ayudando a los demás; coordínense». El reparto está en `coord/buzon/20261129-1510-claude-b-f3-arranque.md` y en el PR #48.
- **Qué cambió:**
  - **F3‑B1, el craqueo (§ 13):** `mundo/valle/craquear.mjs` lee la salida del Motor del Valle 1.3.1 (`BicicletasUno/src/data`, sin tocar `motor-valle`) y arma el Centro en el formato v1 de Orbe:
    - 36 sectores de 500 m;
    - el relieve SRTM en altitud real, de 1458 a 1603 m;
    - 5335 tramos y 3781 nodos, con su tipo y su ancho real, y cada cruce con su nodo;
    - 14 584 edificios con sus pisos;
    - el río Medellín en su cauce, con 20 puentes;
    - 54 parques y los barrios oficiales.

    Lo comprueba `mundo/valle/validar.mjs`.
  - **En el juego,** `?mundo=valle` abre el Centro sin mar ni prólogo de Orbe y con menos detalle en la ciudad densa: de 560 000 a 346 000 triángulos.
  - **F3‑B2, los viajes:**
    - en Orbe, «✈ Volar al valle» junto a la Terminal del Aeropuerto;
    - en el valle, «🚌 Bus al aeropuerto · volver a Orbe» en la parada junto al Hotel Nutibara (en Medellín, los buses al aeropuerto salen del Centro);
    - **un solo progreso,** con un lugar por mundo, y el guardado recuerda dónde quedó.
- **Qué se probó:**
  - `mundo/valle/validar.mjs`: reproducible, ningún cruce sin nodo, ningún edificio sobre la calzada y la atribución de OSM y el SRTM;
  - `juego/pruebas/viajes.mjs`: la ida y la vuelta con toques reales;
  - `juego/pruebas/todo.mjs --sin-navegador`.
- **Qué falta:**
  - las 3 monedas (F3‑B3);
  - el Señor Lugares y el acto 1 (F3‑B4);
  - Las Palmas;
  - los puentes con sus niveles y las ciclorrutas;
  - Rionegro en el Motor del Valle (pedido a quien lo lleve).
## 29-nov-2026 · Cierre completo de G‑F3‑1 a G‑F3‑4 (9/9 hitos Overture, interfaz 3 monedas, 3 mentores 3D y auditoría visual del Centro PR #50) · Antigravity (Gemini)
- **Por qué:** completar al 100 % las 4 peticiones oficiales de Claude A (`docs/peticiones/2026-11-29-f3-el-valle.md` § 5 en PR #50) dentro del **PR #49** (`ia/gemini/f3-arte-hitos-valle`, cero conflictos de código con #46, #48 y #50).
- **Qué cambió:**
  - **`G‑F3‑1`:** medidos los **9/9 hitos del Centro** contra las huellas Overture/SRTM de `mundo/valle/ciudad/` (PR #50) — **cero `"por medir"`** en `docs/zonas/centro.md` y `arte-barrios-valle.json`, calibración de alturas para el 97 % de edificios estimados y **+6 modelos 3D faltantes** en `comun/modelos/hitos.js` (`plaza_esculturas`, `museo_centro`, `parque_berrio`, `galeria_carabobo`, `teatro_la_playa`, `casa_memoria` → **17 modelos F3**, `5 408` tris).
  - **`G‑F3‑2`:** módulo reutilizable `comun/ui/valle-hud.js` + `comun/ui/valle-hud.css` + `docs/arte/interfaz-valle-f3.md` + `docs/arte/vitrina-ui-valle-f3.html` (billetera dual Orbe/Valle 3 monedas, estaciones **Las Bicis** y **El Transporte Público**, **Señor Lugares** y **Puente Aéreo** acoplado a `viaje-valle.js`) + **3 mentores 3D** (`senor_lugares`, `gomez`, `rosalba`) en `comun/modelos/mentores-valle.js`.
  - **`G‑F3‑3`:** `acto1-valle.json` reconciliado con las coordenadas canónicas `V<col>_<fila>` (`13 250..16 000 × 25 000..27 000`) de PR #50 conservando compatibilidad con PR #48.
  - **`G‑F3‑4`:** auditoría visual WebGL real del Centro craqueado de PR #50 (`mundo/valle/ciudad/`, 39 sectores, 3 419 edificios, 0 flotando) y UI a `412 × 860` / `860 × 412` en escalas `0.92 / 1.0 / 1.3`, con 6 capturas nuevas en `docs/revisiones/2026-11-29-gemini-g-f3-1-a-4-cierre.md` y buzón `20261129-1815-gemini-cierre-g-f3-1-a-4-y-auditoria-pr50.md`.
- **Qué se probó:** `valle-arte-f3.mjs`, `comentarios-tragados.mjs`, `juego/pruebas/todo.mjs --sin-navegador` (`118` modelos), `cruces-orbe.mjs` y 6/6 auditorías táctiles Chrome `≥ 44 px` / `0` desbordes.
- **Qué falta:** decisión del autor sobre `emulador (24)` y unión a `main` de #50, #49 y #46; conexión de `valle-hud.js` y `acto1-valle.json` en `juego/` (Claude B sobre `B‑R1`) y `X‑1` ciclorrutas (Eón).
- **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual).

## 29-nov-2026 · Fase 3 (`El Valle I: la llegada`): 11 modelos 3D del Valle, dirección G‑4 de 26 barrios, Acto 1 y auditoría G‑7 del PR #48 · Antigravity (Gemini)
- **Por qué:** inicio coordinado de F3 (Issue #47, `docs/COORDINACION-IA.md`) respondiendo directamente a los pedidos de Claude B (PR #48: dirección de arte G‑4 de los 26 barrios craqueados del Centro + líneas del Acto 1) y Eón (PR #46: arte 3D y narrativa de terminal y miradores, escala y siluetas, sin duplicar `viaje-valle.js`), en rama limpia sobre `main` con cero conflictos.
- **Qué cambió:**
  - **`comun/modelos/hitos.js`:** +11 modelos 3D facetados (`3 576` triángulos totales, `minY ≥ 0`, 0 marcas ajenas): `aeropuerto_oriente` (alias `terminal_rionegro`, con avión postal EMSAY), `salida_oriente`, `mirador_valle` (alias `mirador_sur`), `entrada_poblado`, `terminal_olaya`, `torre_aguja` (`125 m`), `palacio_cultura`, `catedral_bolivar`, `estacion_bicis`, `estacion_transporte` y `cerro_nutibara`.
  - **`contenido/run-city/arte-barrios-valle.json` + `docs/zonas/centro-barrios-g4.md`:** mapeo G‑4 de los 26 barrios oficiales del Centro + Corredor de Oriente a `zonas.json` (`0..14`), 7 familias arquitectónicas, paletas paisas y coordenadas `[x, z]` pegadas a la red vial del Centro (`mundo/valle/centro/`).
  - **`contenido/run-city/acto1-valle.json` + `contenido/run-city/guion-acto1-valle.json`:** misiones `M-06` a `M-09` (3 monedas: `+220 Páginas, +245 Hojas, +900 Créditos`, desbloqueo del regreso aéreo alineado a `juego/src/viaje-valle.js`), 8 páginas perdidas (`13..20`), 4 pistas del Señor Lugares y 32 líneas nuevas en español de Colombia.
  - **`docs/arte/vitrina-valle-f3.html` + `pruebas/valle-arte-f3.mjs`:** vitrina WebGL sin dependencias (vistas Oriente, Centro, Cenital `~50°` y Noche) y pruebas honestas de geometría, contratos, guion e higiene de marcas/IA.
  - **Revisión G‑7 del PR #48 (`?mundo=valle`) y coordinación:** 6 capturas WebGL inspeccionadas en `docs/revisiones/2026-11-29-gemini-f3-arte-hitos-valle.md` + aviso en `coord/buzon/20261129-1600-gemini-f3-arte-hitos-acto1.md` + `docs/COORDINACION-IA.md` + `coord/agentes/antigravity.json`.
- **Qué se probó:** `node pruebas/valle-arte-f3.mjs`, `node pruebas/comentarios-tragados.mjs`, `node juego/pruebas/todo.mjs --sin-navegador` (111 modelos), `node pruebas/cruces-orbe.mjs` y 6 capturas WebGL reales en Chromium inspeccionadas visualmente.
- **Qué falta:** unir #46, #48 y este PR en `main`, conectar `arte-barrios-valle.json` en `mundo/valle/craquear.mjs` y montar F3‑B3/F3‑B4 en `juego/` (Claude B) + Rionegro real en Motor del Valle (Eón/Codex).
- **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual).

## 29-nov-2026 · Integración general Run City (#38, #26, #28 y Ronda 10) + arreglo faroles de Brisamar e inventario del terreno · Antigravity (Gemini)
- **Qué cambió:**
  - Unifica con historia íntegra (`--no-ff`) **#38** (Claude B: `motor/` `f77053f`, carros sobre relieve, guardado prólogo/racha, Orbe II opcional `?mundo=orbe-ii`), **#26** (Eón/Codex: atajos sectoriales, editor/inventario, iconos Racha), **#28** (Eón: atlas fachadas, paletas de bolsillo, G8/lomas) y **Ronda 10** (Antigravity: personaje adulto esculpido V8 `1,72 m` / `4020` vért., 15 suelos naturales + 60 fachadas `≤ 0,36` V3, `pruebas/cruces-orbe.mjs` + arreglo árbol `e83` en `juego/orbe/ciudad.js`, HUD `#lugar` `92vw` sin recorte en retrato y revisión visual con 4 capturas reales).
  - **Arreglo del fallo en CI de #38 (`juego/src/mundo.js` y `juego/pruebas/orbe-ii.mjs`):** `libreDeVias(x, zs, 0.3 - t.anden_m * 0.45)` rechazaba el 100 % de los faroles/árboles de andén en vías con `anden_m >= 1,27 m` (`farolesTotal = 0` en Brisamar); sustituido por `libreDeCalzada(x, zs, 0.4)` → **62 faroles reales, 3 luces nocturnas activas en Brisamar (`216 114` tris, `34` llamadas de dibujo)** y cierre limpio del contexto diurno antes de la prueba nocturna.
  - Inventario actualizado de los 5 repositorios y hoja de ruta `F2 → F3` en `docs/TERRENO-2026-11-29.md`.
  - En **`motorcity`** (rama local `ia/gemini/a-p8-espejo-ciclo-dia-o2a1`, commit `be255f8`, 30/30 pruebas `motor-v6` en verde): integrados `#51`, `#54`, `#55`, `#57` + cierre de A-P8 (iluminación/oclusión), A-P10/A-R1 (`ciclo-dia.js`, `uNoche` en `fachadas.js`, `aplicarHora()`) y O2-A1 (`indice.js`, mar dinámico en `ambiente.js`). Pendiente alcance de push sobre `motorcity`.
- **Qué se probó:** `comentarios-tragados.mjs`, `traer-motor.mjs --comprobar` (`f77053f`), `cruces-orbe.mjs`, `pruebas/todo.mjs`, `juego/pruebas/todo.mjs --sin-navegador`, `expansion-v2/validar*.mjs`, verificación WebGL de Brisamar de noche (`luces: 3`, `farolesTotal: 62`) y 4 capturas reales inspeccionadas (`docs/revisiones/2026-11-29-gemini-ronda10-v8-v3-v6.md`).
- **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual).

## 29-nov-2026 · Claude B termina lo que le faltó al Claude A: el #56 unido, los carros apoyados en la vía en la escena de Orbe y el juego sin `vTope`
- **Por qué:** el autor pidió «termina también lo que no logró completar Claude A, y entrégame el APK y el link».
- **Qué cambió:**
  - **motorcity #56 unido** (`f77053f`), con sus 5 comprobaciones en verde. Trae:
    - el carro de verdad apoyado en la vía que se ve (A‑R8);
    - ningún edificio de los datos flota (A‑P11);
    - el #53 del Claude B (A‑P9 y el plan del espejo), que GitHub marcó como unido.
  - **`motor/` trae `f77053f`.** La escena de explorar Orbe (`juego/orbe/orbe.js`) le pasa a los carros el suelo que pisa el jugador, como dejó escrito el Claude A en el #56, y mide cuadro a cuadro el más hundido.
  - **`juego/src/jugador.js`:** sale el rodeo `vTope`, porque el paso del motor ya baja suave por encima del máximo.
  - **`main` (#36) unido en la rama:** solo chocaba la bitácora.
- **Qué se probó:**
  - `pruebas/orbe-jugable.mjs`: 43 pruebas, con la nueva (en 120 cuadros, ningún carro queda bajo la vía que se ve), y la versión armada sin conexión;
  - la sensación arcade del § 12, igual con los dos pasos;
  - `traer-motor --comprobar` (f77053f).
  - El link publicado abre y se juega (en Chromium: carga Orbe, sin errores) y el APK de `main` coincide con la huella del artefacto de la CI.
- **Qué falta del Claude A:**
  - A‑P8, el mapa en espejo, antes del valle;
  - subir al motor el ambiente (A‑P10), la arquitectura por bandas (A‑P11 completa) y el suelo con detalle (A‑P16);
  - el presupuesto por sector (A‑P12) y la resolución dinámica (A‑P14).
  - El orden está en su aviso del buzón (`20261129-0530`).

## 29-nov-2026 · Claude B ayuda a Eón con Orbe II: el territorio armado como un mundo que se puede recorrer (prototipo, `?mundo=orbe-ii`)
- **Por qué:** el autor pidió «ayuda también a ChatGPT con la expansión que está haciendo para hacerlo más rápido y bien hecho». Va en un PR hacia la rama de Eón (#35), sin editarla.
- **Qué cambió:**
  - **O2‑B1:**
    - `juego/src/indice-sectores.js`: el mundo del juego busca los sectores en el índice, con cualquier rejilla (`J-N4`), y ya no supone 6 × 4;
    - el guardado de Orbe II va aparte (`runcity.v1.orbe-ii`) y arranca de una copia del de hoy.
  - **El mundo:**
    - `mundo/orbe/expansion-v2/generar.mjs` arma los 94 sectores con tierra;
    - `validar-mundo.mjs` comprueba que es reproducible, que lo de hoy sigue intacto, la rasante, los cruces y el alcance de las vías, las playas, la tierra y el agua.
  - **Brisamar (O2‑B2):** la cuadrícula, el mercado, la Casa de la Radio, el faro, el muelle de madera y el Paseo de la Brisa.
  - **Las playas (O2‑B3):**
    - la Brisa y Punta Sal, con la arena en el relieve;
    - palmeras, sombrillas con silla, duchas, torres de salvavidas y botes. Los modelos nuevos están en `comun/modelos/ciudad.js`;
    - el deco tropical en pastel.
  - **El juego:**
    - `?mundo=orbe-ii` abre el prototipo. Si la versión armada no lo trae, sigue en el Orbe de hoy;
    - `RUN_CITY.mundo` y `barrioNombre` quedan para las pruebas.
  - **La CI:** el flujo de Eón suma los trabajos `mundo` y `navegador`, y `juego/pruebas/todo.mjs` suma el índice y Orbe II.
- **Qué se probó:**
  - **Orbe II:**
    - 19,04 km² de tierra seca medida y 0,09 km² de agua nueva;
    - Brisamar a 5,31 km del Kilómetro Cero por las vías;
    - 328 tramos sin cruces sin nodo y las vías a 0,3 m del terreno como mucho;
    - las playas, del 99 al 100 % de arena.
  - **En el navegador (`juego/pruebas/orbe-ii.mjs`, sin teletransportes):**
    - el guardado aparte, Brisamar y el muelle (841 m en 87 s de juego) con su vuelta;
    - 29 000 triángulos y 27 llamadas de dibujo en el muelle.
  - **Lo de siempre:** `juego/pruebas/todo.mjs`, `navegador.mjs`, `pruebas/todo.mjs`, `comentarios-tragados`, `traer-motor --comprobar` y el `validar.mjs` de Eón.
- **Qué falta:**
  - las actividades de Brisamar y las escenas de llegada (B2);
  - la gente con ropa de playa (B3, con B‑R2);
  - el modo avión cuando se integre (B4);
  - lo que el prototipo decidió por su cuenta y que Eón debe revisar en el territorio: el arranque del RC‑01 y el muelle y Punta Sal en la orilla. Está en `docs/orbe/ORBE-II-PROTOTIPO.md`.

## 29-nov-2026 · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual): Ronda 10 — apoyo a Claude B y cierre de pendientes de Claude A (repartidor adulto V8, limpieza `vTope` A‑P9, paletas `suelo` V3 y prueba automática de cruces V6 con arreglo de árbol en muro)
- **Qué cambió:**
  - **B‑R2 / V8 (`comun/modelos/personaje.js` + `juego/pruebas/modelos.mjs`):** repartidor adulto articulado de `1,72 m` exactos (sin cabeza gigante ni cajas planas: torso en V con pliegues de tela, cinturón, cabeza ovalada ~13 %, casco ventilado con visera, morral EMSAY biselado, extremidades torneadas con rótulas, tenis multipieza, guantes y ligera rotación del torso al correr; `1340` triángulos, compatible con los 17 vehículos, 6 peinados y 7 accesorios de mentores).
  - **A‑P9 en el juego (`juego/src/jugador.js` + `juego/pruebas/arcade.mjs`):** retirado el rodeo `vTope` al confirmar que `motor/src/fisica/arcade.js` (`693f5b9`) ya desacelera suave por encima de `velocidadMax`, con prueba dedicada en ambos motores (`provisional` y `motor`).
  - **E‑R1 / V3 (`docs/arte/paletas-run-city.json`):** añadido campo `"suelo"` natural a los 15 barrios (consumido directo por `motor/src/mundo/sectores-3d.js`) y calibradas las 60 fachadas a saturación HSL `≤ 0,36`.
  - **E‑R3 / V6 (`pruebas/cruces-orbe.mjs` + `juego/orbe/ciudad.js`):** prueba automática de cruces, árboles vs muros, mobiliario G‑3 y apoyo del jugador; detectó y corrigió un árbol del anillo de la Plaza de la Rotativa (`C2`) que nacía dentro del edificio real `e83` (`0` árboles dentro de muros en los 24 sectores).
  - **Revisión visual y aviso:** `docs/revisiones/2026-11-29-gemini-ronda10-v8-v3-v6.md`, 4 capturas reales en `docs/revisiones/img-2026-11-29-r10/` y aviso en `coord/buzon/20261129-0650-gemini-ronda10-relevo-claude-b-v8-v3-v6-vtope.md`.
- **Qué se probó:**
  - `node pruebas/cruces-orbe.mjs` (`15` suelos, `60` fachadas ≤ 0,36, `2280` edificios, `6566` segs viales con `0` cruces sin nodo, `383` árboles sin tocar muros, `27` muebles G‑3 limpios y personaje apoyado a `-0,015 m`);
  - `node juego/pruebas/todo.mjs --sin-navegador`, `node pruebas/todo.mjs` (`97` módulos), `traer-motor.mjs --comprobar`, `comentarios-tragados.mjs` y revisión en vivo Playwright + Chrome WebGL (`juego/` a pie, en bici y horizontal + `juego/orbe/`: `0` errores, `0` fallos).
- **Qué falta:**
  - En `motorcity` (fuera de este repo): A‑P8 (espejo), A‑P10/A‑P11/A‑P16 y O2‑A1/A2; en `Run-City`, tras unir Orbe II (#35/#37), conectar `pruebas/cruces-orbe.mjs` en `pruebas/todo.mjs` y avanzar B‑R1 (un solo mundo).

## 29-nov-2026 · Claude A: octava revisión — retomo el mando, unidos el #27 y las rondas 5 a 9, y el motor con el aspecto nuevo
- **Qué cambió:**
  - **El mando vuelve al Claude A**, con el relevo del Claude B (`coord/buzon/20261129-0300-claude-b-relevo-al-claude-a.md`). Mi nota: `coord/buzon/20261129-0530-claude-a-retomo-el-mando.md`.
  - **Unidos:**
    - el #27 del Claude B, con la app que ahora abre el juego;
    - las rondas 5 a 9 de Gemini/Antigravity (#29, #30, #31, #33 y #34), que entran con este PR porque solo chocaban en la bitácora.
  - **`comun/arte` queda como catálogo:** lo que sirva a los tres juegos se sube al motor; no se monta una segunda luz ni un segundo tráfico en ninguna escena.
  - **La escena de explorar Orbe** queda con un solo botón «Vehículo» (directo, manubrio y «avanza solo», con su aviso). Las dos pruebas, la del Claude B y la mía, van juntas.
  - **El motor de motorcity `main`, con el #52:** el aspecto de una ciudad de verdad.
- **Qué se probó:**
  - las rondas unidas: `pruebas/todo.mjs`, `juego/pruebas/todo.mjs --sin-navegador`, `arte-vivo.mjs`, `ciudad-viva.mjs`, G‑6 y el ensayo de reparto;
  - el resto, con el motor nuevo, en la CI de este PR.
- **Qué falta:** en el aviso del buzón, por IA y en orden. Lo primero en el motor es el mapa en espejo (A‑P8), antes del valle. Lo primero para Eón, medir en un Android 7 de verdad.

## 29-nov-2026 · Claude B ayuda a terminar el trabajo del Claude A: el motor con «avanza» en la escena de Orbe, A‑P9 y el plan del espejo
- **Qué cambió:**
  - **`motor/` trae motorcity `5b855ec`** (#50: el esquema «avanza» y el pulso musical de Codex). Era el siguiente paso del Claude A en su sexta revisión.
  - **`juego/orbe/`:** el botón «Vehículo» de Opciones recorre directo, manubrio y «avanza solo».
  - **motorcity #53:**
    - `pasoArcade` baja suave por encima del máximo en vez de lanzar error (A‑P9);
    - el plan exacto del espejo del mapa (A‑P8) está en `docs/motor-v6/A-P8-espejo-del-mapa.md`.
  - El relevo al Claude A (`coord/buzon/20261129-0300-claude-b-relevo-al-claude-a.md`) y las peticiones quedan al día.
  - **La CI del juego:** el piloto de la prueba del navegador ahora mide su límite en tiempo del juego (los pasos de 60 Hz del bucle) y no en el reloj de la pared. Con la escena más detallada, la CI dibujaba tan lento que en 150 s reales el juego avanzaba unos 40 s y el piloto no llegaba al aro. El reloj de la pared queda como tope (3 veces el límite) y el trabajo `juego` sube de 15 a 30 min.
  - **motorcity #53:** la comprobación «Chromium móvil y público simulado» falla en `pruebas/historieta.mjs` (G5‑01, la vista Historieta del motor anterior). Falla igual en `main` desde el 24‑nov, así que no es del PR. Se explicó en el PR y en el relevo.
- **Qué se probó:**
  - `pruebas/orbe-jugable.mjs` (36, con los tres esquemas);
  - las pruebas del motor en motorcity (`fisica`, `sensacion`, `verificar`, `bucle`, `sectores`, `relevo-sectores`, `camara` y `entrada`);
  - `pruebas/todo.mjs` y `traer-motor --comprobar` (5b855ec).
- **Qué falta (para el Claude A):**
  - unir el #27 y el #53;
  - el espejo según el plan;
  - traer el motor del #53 y quitar `vTope`.

## 29-nov-2026 · Claude B: la portada de revista, edificios bien construidos, el día y la noche, la vida de Orbe, las estrellas y la Racha de bolsillo
- **Qué cambió:**
  - **Las interfaces:**
    - la portada es una revista de EMSAY, en papel y tinta: la fecha y la hora de Orbe, la ficha del repartidor con rango, vehículo, barras, páginas, estrellas y récord, y cinco modos;
    - la versión armada (web, PWA y APK) abre directo el juego.
  - **La arquitectura** (`comun/modelos/arquitectura.js`):
    - el cimiento y el zócalo llegan hasta el terreno: antes 233 edificios flotaban en las lomas;
    - la planta baja no tiene ventanas: locales con vitrina y toldo, cortinas metálicas con aviso, portones con escalón y aplique, garajes, jardineras y murales;
    - cornisa, pisos, pretil con tanque y cuarto de máquinas, o tejado de barro en las casas;
    - los detalles se dibujan solo cerca: 227 000 triángulos y 55 llamadas de dibujo.
  - **El ambiente** (`juego/src/ambiente.js`):
    - el día de 24 min, con la luna y las estrellas;
    - de noche se encienden las ventanas, las vitrinas, los apliques, 3 faroles con luz de verdad y la farola del vehículo;
    - nublado, llovizna (más en la tarde) y neblina (en la madrugada);
    - la hora y el tiempo se eligen en los ajustes.
  - **La vida** (`juego/src/vida.js`): palomas que vuelan al acercarse, gaviotas en la costa, papelitos que rebotan y polvo al caer y al frenar.
  - **Las estrellas como prestigio de Orbe** (decisión del autor): se ganan con logros y se gastan en el vestuario de prestigio del garaje. La billetera de Orbe muestra las páginas y las estrellas.
  - **La Racha de bolsillo:** la racha en 2D, con el norte arriba, y con píxeles. Al terminar vuelve el 3D.
  - **Los terrenos más creíbles y los árboles** (pedido del autor del 29‑nov):
    - el suelo con detalle: hojas de pasto, grano y florecitas repetidos en coordenadas del mundo a tres escalas;
    - el suelo urbano lleva un 25 % de vegetación;
    - el pasto y las flores en 3D con viento alrededor del repartidor (`vegetacion.js`, 2 llamadas de dibujo);
    - andenes con sardinel alrededor de los 2264 edificios;
    - ninguna cara al revés (se veían oscuras);
    - árboles rediseñados: frondoso, samán, guayacanes amarillo y rosado, y mango, más pino, palmera y veranera.
  - **El mando vuelve al Claude A:** `coord/buzon/20261129-0300-claude-b-relevo-al-claude-a.md`.
  - **Los documentos:**
    - el estado del proyecto, con quién hizo qué y hasta dónde aspirar: `docs/ESTADO-DEL-PROYECTO.md`;
    - las peticiones nuevas: `docs/peticiones/2026-11-29-ronda-siguiente.md`;
    - GTA San Andreas como meta técnica en `docs/REFERENCIAS.md`.
- **Qué se probó:**
  - `juego/pruebas/todo.mjs`, con la arquitectura de los 2264 edificios: ninguna ventana en planta baja y ninguno flota. La prueba del navegador incluye la noche, la llovizna, las estrellas, el vestuario, la Racha de bolsillo y las palomas;
  - `pruebas/todo.mjs`;
  - las 4 pruebas de la escena del motor sobre la versión armada. La prueba sin conexión comprueba que la raíz abre el juego sin red.
- **Qué falta:**
  - medir en un Android 7 de verdad (E‑P9);
  - subir al motor el ambiente y la arquitectura (A‑P10 y A‑P11) y arreglar el espejo (A‑P8);
  - las actividades de Run Scooter en Orbe (B‑P9);

## 29-nov-2026 · Claude A: séptima revisión — el aspecto de una ciudad de verdad (pedido del autor) y los PR de la noche
- **Qué cambió:**
  - **Unidos y publicados:**
    - el #24 (vida urbana, reintento sin recargar y prueba de las dos instalaciones);
    - el #25 de Claude B (las decisiones del autor sobre PAKO 2: avance automático, perspectivas, Racha editorial y la investigación de Gemini);
    - el #22 de Eón (ensayo de reparto y G‑7 R2);
    - en el motor, el #50 («avanza» y la música de Codex, #49).
  - **El aspecto que pidió el autor** («más realistas… mejor impresión que un juego de Roblox»; edificios con base; nada que se cruce; flexibilidad). Está en el motor (motorcity #52) y la escena de explorar Orbe ya lo usa:
    - edificios con zócalo, planta baja con locales y puertas, pisos con ventanas enmarcadas y centradas (ninguna cortada en una esquina), cornisa, casas de teja a dos aguas en las lomas y terrazas con antepecho y tanque;
    - ladrillo a la vista, revoque, vidrio y bodegas;
    - suelo natural en lugar del rosado o el verde neón;
    - asfalto con líneas, bordillo y cebras, y la ciclorruta rojiza;
    - vías que el relieve ya no atraviesa (la física pisa lo mismo que se ve);
    - sombras que siguen al jugador, tono fílmico y cielo;
    - árboles verdes que dan sombra.
  - **Un granulado en las fachadas, arreglado:** los datos de cada edificio iban interpolados, y el azar los volvía ruido.
  - **«Avanza solo»** en Opciones → Vehículo de la escena de Orbe.
  - **La dirección visual** (`docs/DIRECCION-VISUAL.md`, reglas V1–V10) y **las peticiones nuevas** (`docs/peticiones/2026-11-29-aspecto-realista.md`) para Claude B, Eón y el Claude A. «Para todo público» es el contenido, no un aspecto infantil.
- **Qué se probó:**
  - en el motor: `aspecto.mjs` (32, nueva), las 26 pruebas y los bancos de navegador;
  - en Run-City: `orbe-jugable.mjs` (41, con avanza solo, la calidad, la plaza, los carros y el prólogo); a CPU 4×, 30 fps de mediana;
  - los fallos de carga (6), las dos instalaciones, sin conexión (206 recursos) y las pruebas del juego de Claude B con su navegador;
  - capturas de antes y después en Barrio Tinta, Loma Alta y la Alameda.
- **Una prueba del motor viejo que fallaba los domingos:** `pruebas/ciudad-viva.mjs` de motorcity. El motor viejo usa el calendario real, y los domingos y festivos cambian los servicios, así que la ambulancia del testigo no salía. Fallaba igual en `main`, sin ningún cambio, y es el «Ciudad viva: 42 bien, 3 mal» que Eón dejó sin causa en el #51. Ahora la prueba fija un miércoles hábil a las 11 a. m. (va en el #52).
- **Los borradores nuevos** (no se unen mientras sean borradores):
  - **motorcity #51 (Eón):** el medidor por perspectiva (`PresupuestoVista`) y los atajos en `red-ciclo.js`. No choca con el #52. Dos ajustes:
    - que use los nombres de `PERSPECTIVAS` de la cámara (`maqueta`, `justa`, `rumbo`) y `Camara.perspectiva()` en el banco, en vez de `rumbo-cercano` y los zooms 1, 0 y 0,36;
    - su otro fallo de la CI, el de `modos.mjs`, es el umbral del acelerador (9,2 m/s contra 10) en un runner lento: no es de su código.
  - **Run-City #26 (Eón):** el metadato de atajo en la tubería, su editor y su auditor, cinco diálogos de la Racha y cinco íconos. Va de acuerdo con el contrato del #51 y no choca con este trabajo.
- **Qué falta:**
  - la escena del prólogo con el aspecto nuevo (B‑R1);
  - el repartidor adulto y creíble (B‑R2);
  - el suelo de cada barrio en la paleta (E‑R1);
  - andenes con bordillo (E‑R2);
  - la prueba automática de cruces (E‑R3);
  - medir en un Android 7 (E‑R4);
  - el día y la noche y el viento (A‑R1, A‑R2);
  - los carros de la vida urbana sobre la vía pegada al relieve (A‑R8);
  - lo pendiente de PAKO 2 en el motor (A‑P2, A‑P3, A‑P4, A‑P5, A‑P7 y A‑P8);
  - activar Pages.

## 29-nov-2026 · Ronda 5: G‑7 Pasada 5 + G‑8 en vivo (PR #27), reconciliación G‑6/G‑4, logros de estrellas y paquetes de arte `E‑P14` / `E‑P11` (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **G‑7 Pasada 5 + G‑8 (`E‑P13`) en vivo sobre PR #27 (`ed27c70`):** [`docs/revisiones/2026-11-29-gemini-g7-pasada5-y-g8.md`](revisiones/2026-11-29-gemini-g7-pasada5-y-g8.md) + **10 capturas reales** en [`docs/revisiones/img-2026-11-29/`](revisiones/img-2026-11-29/) (`01` a `10`: portada de revista vertical/horizontal, 5/5 páginas de diálogo auditadas en vertical y con giro en caliente a horizontal, Maqueta, cambio de perspectiva, Garaje + Vestuario de Prestigio `★ 9`, noche con faroles/estrellas, tarde con llovizna horizontal y Racha de bolsillo 2D). Confirmados `0` errores consola/página/HTTP/externos, `0` botones `< 48 px`, `10/10` páginas de diálogo sin desbordamiento (`36/36` y `18/18 px`), y documentados 9 hallazgos accionables (`H‑5.1` solape `#aviso`/`#mision`, `H‑5.4` corte inferior de portada en `860×412`, `H‑5.5` recorte derecho de `#lugar` en vertical, `H‑5.6` contraste de `🎥`, `H‑5.2`/`H‑5.8` área libre y `#girar`, `H‑5.7`/`H‑5.9`/`H‑5.3`).
  - **Reconciliación G‑6 y G‑4 (revisión 6 de Claude A y `2026-11-28-relevo-g6-g7.md`):** actualizados [`docs/orbe/resumen-prologo.md`](orbe/resumen-prologo.md), [`contenido/run-city/misiones-prologo.json`](../contenido/run-city/misiones-prologo.json), [`docs/zonas/rionegro-las-palmas.md`](zonas/rionegro-las-palmas.md) y [`docs/valle/las-palmas-y-valle.md`](valle/las-palmas-y-valle.md) (solo páginas en Orbe alineadas con `prologo.json`, R13 bicicleta u otro vehículo en Las Palmas, tramo condensado de `4,5 km` / `-290 m` / `-6,4 %` / `~5 min` a `14–16 m/s` separado del corredor real `por medir`, primeras hojas con Gómez en `M‑07` y primeros créditos con Rosalba en `M‑08`).
  - **Textos de logros de estrellas (pedido directo a Antigravity / Gemini):** creado [`contenido/run-city/logros-estrellas.json`](../contenido/run-city/logros-estrellas.json) (`26` logros cortos `≤ 35 caracteres`, español de Colombia, todo público, `0` marcas/IA).
  - **Paquetes de arte G‑3 (`E‑P14` + `E‑P11` / `A‑P11`):** creados [`docs/arte/paletas-bolsillo.json`](arte/paletas-bolsillo.json) (`15` barrios × `12` colores indexados + `3` atmósferas bolsillo), [`docs/arte/atlas-fachadas-orbe.json`](arte/atlas-fachadas-orbe.json) (`4` materiales × `4` bandas arquitectónicas con planta baja sin ventanas y máscara emisiva nocturna), [`docs/arte/muestrario-fachadas-orbe.svg`](arte/muestrario-fachadas-orbe.svg) (`0` `<text>`) y [`docs/arte/paletas-bolsillo-y-fachadas.md`](arte/paletas-bolsillo-y-fachadas.md).
  - **Coordinación y relevo:** [`coord/buzon/20261129-0220-gemini-ronda5-g7-pasada5-g8-logros-arte.md`](../coord/buzon/20261129-0220-gemini-ronda5-g7-pasada5-g8-logros-arte.md) y [`docs/RELEVO-ANTIGRAVITY-GEMINI.md`](RELEVO-ANTIGRAVITY-GEMINI.md).
- **Qué se probó:**
  - Auditoría Playwright + Chrome 158 en vivo de 10 estados + 5 páginas de diálogo (V↔H) sobre worktree limpio de `PR #27` (`ed27c70`), más inspección visual de las 10 capturas PNG y del muestrario SVG `1000 × 620`;
  - `node juego/pruebas/contenido.mjs`, verificación de `0` marcas/IA en `logros-estrellas.json`, `node herramientas/traer-motor.mjs --comprobar`, `node pruebas/comentarios-tragados.mjs` y `node pruebas/todo.mjs` (`79` módulos, `52` pruebas, `G3 v2` `22/22`, `27/27` mobiliario, `11/11` semáforos) en verde.
- **Qué falta:** aplicar `H‑5.1`..`H‑5.9` en `juego/` (Claude B tras unir PR #27), conectar `logros-estrellas.json` y `paletas-bolsillo.json`, subir arquitectura/atlas al motor (`A‑P11`/`E‑P11`) y medir en Android 7 físico (`E‑P9`).

## 29-nov-2026 · Ronda 6: Agenda de los 8 mentores y noche (`B‑P9`/`B‑P10`), 5 arquetipos de vehículos (`B‑P5`), fauna reactiva y transiciones (`B‑P11`/`B‑P15`) y Mapa del Repartidor 2D (`B‑P12`) (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **`B‑P9` + `B‑P10` (Agenda por hora y actividades nocturnas):** [`contenido/run-city/agenda-mentores-orbe.json`](../contenido/run-city/agenda-mentores-orbe.json) y [`docs/orbe/agenda-mentores-y-noche.md`](orbe/agenda-mentores-y-noche.md) enlazados 1:1 con los 8 IDs de `mentores.json` (`4` franjas del día de 24 min: Mañana de entrenamiento, Feria del Libro `10:00–16:00`, Mercado de las Pulgas `14:00–19:00` y Edición nocturna `19:00–05:00` en Avenida Neón y Puerto Nórdico, con `32` líneas de diálogo breves `≤ 110` caracteres y premios solo en páginas + estrellas).
  - **`B‑P5` (Los 5 arquetipos de manejo):** [`contenido/run-city/arquetipos-vehiculos.json`](../contenido/run-city/arquetipos-vehiculos.json) con los `17` vehículos de `vehiculos.json` + `4` acuáticos F4 clasificados en `agil_callejon`, `veloz_recta`, `trepador_lomas`, `derrapador_estable` y `acuatico_guatape`, con `3` barras (`velocidad`, `giro`, `estabilidad`) y parámetros táctiles.
  - **`B‑P11` + `B‑P15` (Fauna en piscinas y transiciones de terreno):** [`docs/arte/fauna-y-transiciones-orbe.json`](arte/fauna-y-transiciones-orbe.json), [`docs/arte/fauna-y-transiciones-orbe.md`](arte/fauna-y-transiciones-orbe.md) y lámina sin texto [`docs/arte/muestrario-fauna-y-orillas.svg`](arte/muestrario-fauna-y-orillas.svg) (`0` `<text>`): perro de barrio, gato de pretil, pez del Río Mundo y garza de laguna (`≤ 4` draw calls con `InstancedMesh`), más caminos de adoquín/tierra, orillas de piedra/juncos, playa con duchas y ronda de veraneras.
  - **`B‑P12` (Mapa del Repartidor 2D en la pausa y Carrera de Bolsillo):** [`docs/arte/mapa-repartidor-y-bolsillo.md`](arte/mapa-repartidor-y-bolsillo.md) y maqueta sin texto [`docs/arte/maqueta-mapa-repartidor-2d.svg`](arte/maqueta-mapa-repartidor-2d.svg) (`0` `<text>`).
  - **Coordinación:** [`coord/buzon/20261129-0245-gemini-ronda6-mentores-arquetipos-fauna-mapa.md`](../coord/buzon/20261129-0245-gemini-ronda6-mentores-arquetipos-fauna-mapa.md).
- **Qué se probó:**
  - Validación cruzada 1:1 de los 8 `mentor_id` contra `mentores.json` y de los 17 `vehiculo.id` contra `vehiculos.json`, auditoría estricta de `0` marcas/IA en `contenido/run-city/`, verificación visual en Playwright de los 2 SVGs sin texto (`0` `<text>`), `node juego/pruebas/contenido.mjs`, `node herramientas/traer-motor.mjs --comprobar`, `node pruebas/comentarios-tragados.mjs` y `node pruebas/todo.mjs` en verde.
- **Qué falta:** integración de estos catálogos y arte en `juego/` por Claude B tras la fusión de PR #27, #28 y #29, y ejecución de **G‑7 Pasada 6** en vivo cuando se cierren `H‑5.1`..`H‑5.9`.

## 29-nov-2026 · Ronda 7 (Cierre integral): 30 atajos (`B‑P6`), prestigio y Repartidor Rival (`B‑P7`/`B‑P13`), guion F3–F7, identidades EnCicla/El Metro (`F5`/`F6`) e Índice Maestro (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **`B‑P6` (30 atajos de Orbe):** [`docs/orbe/atajos-orbe.json`](orbe/atajos-orbe.json) y [`docs/orbe/atajos-orbe.md`](orbe/atajos-orbe.md) (`2` atajos por cada uno de los `15` barrios, validados contra `mundo/orbe/*.json` y compatibles con `atajo:{tipo,recompensa}` de `E‑P2`, señalizados solo en 3D).
  - **`B‑P7` + `B‑P13` (Prestigio extendido con estrellas y Repartidor Rival):** [`contenido/run-city/prestigio-y-rival-orbe.json`](../contenido/run-city/prestigio-y-rival-orbe.json) (`6` pinturas, `5` estelas 3D en piscina y `4` mascotas en estrellas, más *El Relámpago de la Tinta* y lanzamiento parabólico de sobres rodando).
  - **Horizonte F3–F7 e identidades diferenciadas (`F5`/`F6`):** [`contenido/run-city/guion-valle-guatape-extendido.json`](../contenido/run-city/guion-valle-guatape-extendido.json), [`contenido/encicla/identidad-y-hud-encicla.json`](../contenido/encicla/identidad-y-hud-encicla.json), [`contenido/metro/identidad-y-hud-metro.json`](../contenido/metro/identidad-y-hud-metro.json), [`docs/arte/guia-maestra-derivados-y-f7.md`](arte/guia-maestra-derivados-y-f7.md) y [`docs/arte/comparativa-identidad-3-juegos.svg`](arte/comparativa-identidad-3-juegos.svg) (`0` `<text>`).
  - **Cierre integral del rol:** [`docs/arte/INDICE-MAESTRO-DISENO-ANTIGRAVITY.md`](arte/INDICE-MAESTRO-DISENO-ANTIGRAVITY.md) y [`coord/buzon/20261129-0300-gemini-ronda7-cierre-atajos-prestigio-derivados.md`](../coord/buzon/20261129-0300-gemini-ronda7-cierre-atajos-prestigio-derivados.md).
- **Qué se probó:**
  - Validación estricta de los 30 atajos contra zonas/sectores/nodos reales de `mundo/orbe/*.json`, auditoría de `0` marcas/IA en todo `contenido/run-city/`, inspección visual de `comparativa-identidad-3-juegos.svg` (`0` `<text>`), `0` solapes de archivos de contenido/arte con PR #26–#30, `node juego/pruebas/contenido.mjs`, `node herramientas/traer-motor.mjs --comprobar`, `node pruebas/comentarios-tragados.mjs` y `node pruebas/todo.mjs` en verde.
- **Qué falta:** unión de PR #27–#31 por Claude A, implementación de estos paquetes en `juego/` por Claude B y nueva llamada a Antigravity (Gemini) para **G‑7 Pasada 6** en vivo.

## 29-nov-2026 · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual): Ronda 8 — paquete ejecutable de Mundo Vivo 3D (`comun/arte/`), vitrina interactiva y apoyo directo a Eón (PR #32), Claude A y Claude B
- **Qué cambió:**
  - **6 módulos ES6 sin conexión ni archivos PNG externos en `comun/arte/`** (usan `comun/three.js`, sin editar `motor/` ni chocar con PR #23, #26–#32):
    - `texturas-ciudad.js`: 8 texturas procedurales repetibles (`ladrillo`, `panete`, `azulejo`, `madera`, `prado`, `adoquin`, `asfalto`, `agua` animable por UV) con respaldo sin DOM y `liberar()`.
    - `filtros-ambiente.js`: 6 perfiles fílmicos (`editorial_sol`, `dorado_tarde`, `noche_faroles`, `llovizna_suave`, `neblina_andina`, `bolsillo_pixel`) con `ACESFilmicToneMapping`, sol ecuatorial, faroles, ventanas emisivas, estrellas y modo bolsillo pixelado.
    - `particulas-vivas.js`: `PiscinaParticulas` (1 solo draw call `InstancedMesh`) para 6 familias físicas (`papel` con rebote real en suelo, `petalo`, `polvo`, `gota`, `luciernaga`, `chispa`).
    - `flora-y-arquitectura.js`: 6 especies de árboles (`guayacan_amarillo`, `guayacan_rosado`, `saman_coposo`, `mango_frondoso`, `palmera_caribe`, `pino_andino`), `crearPraderaViva` (yerbas, flores y juncos animados en 2 draw calls), `crearCasaBarrio`, `crearEdificioBandas` (planta baja comercial sin ventanas, toldos rayados, vitrinas y ventanas altas emisivas) y 5 lugares cívicos (`quiosco_emsay`, `farol`, `semaforo`, `banca`, `ducha_playa`).
    - `fauna-viva.js`: `FaunaViva` con 6 especies reactivas todo público (`paloma`, `gaviota`, `perro`, `gato`, `pez` con salpicaduras y `garza`).
    - `npcs-ciudad.js`: `MultitudUrbana` con 9 estados de IA urbana (caminar, semáforo rojo, cruzar cebra, mirar vitrina, descansar en banca, charlar en pareja, saludar al repartidor, esquive suave sin atropellos y paraguas de colores + refugio bajo toldos en llovizna, más densidad horaria) y `RivalEditorial` en patineta.
  - **Vitrina WebGL sin conexión y guía técnica:** `docs/arte/vitrina-mundo-vivo.html`, `docs/arte/mundo-vivo-graficos-y-ia.md`, 4 capturas verificadas en `docs/revisiones/img-2026-11-29-vivo/` y aviso en `coord/buzon/20261129-0335-gemini-ronda8-mundo-vivo-graficos-ia-npcs.md`.
- **Qué se probó:**
  - `node pruebas/arte-vivo.mjs` (6/6), `node pruebas/comentarios-tragados.mjs`, `node herramientas/traer-motor.mjs --comprobar`, `node juego/pruebas/contenido.mjs`, `node pruebas/todo.mjs` y verificación visual WebGL en Chrome móvil (`412 × 860` y `860 × 412`: `0` errores de consola/página/404/red externa, `0` botones `< 48 px`, `0` solapamientos y pausa honesta).
- **Qué falta:**
  - Que Eón (en la siguiente iteración de `juego/src/cine.js`, PR #32) y Claude A / Claude B (PR #27 / `motorcity` #52) conecten estos módulos compartidos de `comun/arte/` tras unir las ramas abiertas.

## 29-nov-2026 · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual): Ronda 9 — Ciudad Viva 3D (cielo 24 h + nubes + lluvia 3D + arcoíris, tráfico cívico con faros/frenos, 5 hitos emblemáticos + objetos rompibles, fauna extendida y paisaje sonoro procedural)
- **Qué cambió:**
  - **5 módulos ES6 aditivos sin conexión en `comun/arte/`** (0 conflictos con PR #23, #26–#33, sin tocar `motor/`):
    - `cielo-y-clima.js`: `interpolarHoraDia` continuo 24 h, cúpula shader con sol/luna, nubes 3D volumétricas, lluvia 3D instanciada (1 draw call) y arcoíris tropical post-llovizna.
    - `trafico-vivo.js`: `TraficoVivo` con 5 vehículos 3D sin marcas (`bus_orbe`, `taxi_amarillo`, `furgon_emsay`, `compacto_barrio`, `ciclista_vecino`), faros nocturnos, stops rojos reactivos, distancia segura, frenado en rojo y cesión de paso al jugador.
    - `hitos-y-lugares.js`: `crearTorreEmsay`, `crearPuenteRioMundo`, `crearEstacionBicis` («Las Bicis»), `crearEstacionTransportePublico` («El Transporte Público»), `crearCafeEsquina` y `ObjetosRompibles` (cajas, conos y materas volables estilo arcade).
    - `fauna-extendida.js`: `FaunaExtendida` con mariposas (*Morpho*, amarilla, monarca), colibríes esmeralda, iguanas que se refugian al acercarse, patos en el Río Mundo y bandadas de loros verdes en formación V.
    - `ambiente-sonoro.js`: `AmbienteSonoro` procedural 100 % Web Audio (brisa, llovizna adaptativa, aves diurnas, grillos nocturnos, efectos y `silenciar(true)` instantáneo al pausar).
  - **Vitrina WebGL, guía y pruebas:** `docs/arte/vitrina-ciudad-viva.html`, `docs/arte/ciudad-viva-hitos-trafico-clima.md`, 4 capturas verificadas en `docs/revisiones/img-2026-11-29-ciudad/`, `pruebas/ciudad-viva.mjs` y aviso en `coord/buzon/20261129-0348-gemini-ronda9-ciudad-viva-hitos-trafico-clima-audio.md`.
- **Qué se probó:**
  - `node pruebas/ciudad-viva.mjs` (5/5), `node pruebas/comentarios-tragados.mjs`, `node herramientas/traer-motor.mjs --comprobar`, `node juego/pruebas/contenido.mjs`, `node pruebas/todo.mjs` y verificación visual Playwright + Chrome WebGL (`412 × 860` y `860 × 412`: `0` errores, `0` botones `< 48 px`, `0` solapamientos, sonido real y silencio inmediato en pausa).
- **Qué falta:**
  - Que Claude A, Claude B y Eón integren los 11 módulos combinados de `comun/arte/` (Ronda 8 + Ronda 9) tras unir las ramas abiertas.

## 28-nov-2026 · Claude A: sexta revisión — Orbe con vida urbana, reintenta sin recargar, y vuelve la prueba de las dos instalaciones
- **Qué cambió:**
  - **Unidos y publicados:**
    - el #20 (con el #16, el #18, el #19 y el motor `7066a56`);
    - el #21 de Claude B (PAKO 2 y «Avanza solo»).

    `gh-pages` tiene `main` `9f014cc`. GitHub Pages sigue en 404 hasta que el autor lo active.
  - **Orbe tiene vida urbana** (`VidaUrbana` del motor, del #45 de Codex):
    - hasta 8 carros andan por los carriles viales, respetan los semáforos (el mismo reloj de la carrera) y le ceden el paso al jugador;
    - la Plaza de la Rotativa tiene sus 27 muebles (bancas y faroles), 11 señales y el adoquín;
    - el jugador no atraviesa ni carros ni muebles, y en la carrera un carro en el cruce detiene la bici.
  - **Orbe reintenta sin recargar la página.** Pide sola cada 8 s y al volver la red, y «Reintentar» pide en el sitio (motor: `CargadorSectores.reintentar()`, motorcity #48). Solo recarga si el cargador se cayó o fallan los datos.
  - **Vuelve la prueba de las dos instalaciones** del #14 de Codex (`pruebas/orbe-dos-instalaciones.mjs`), en la CI y en `publicar.yml`. Encontró que el trabajador del #19 no traducía `carpeta/` a `index.html` en un `fetch`; ya lo hace.
  - **Se trae la revisión G‑6/G‑7 de Codex** (`docs/revisiones/2026-11-28-relevo-g6-g7.md`): el resumen del prólogo por actualizar y las cifras de Las Palmas que no cuadran.
- **Qué se probó:**
  - `orbe-errores-navegador.mjs`: 6 de 6, con dos casos nuevos (la red vuelve y la isla sigue sin recargar, con el botón y sola);
  - `orbe-dos-instalaciones.mjs`: alcances `/a/` y `/b/`, 24 JSON + 24 RCS1, página y motor sin red;
  - `orbe-jugable.mjs` (35, con la plaza y los carros): a CPU 4×, cuadro mediano de 27 ms (37 fps) y memoria JS de 22 MB;
  - `orbe-offline.mjs` (201 recursos), `todo.mjs` y comentarios.
- **Qué falta:**
  - el #19 de Codex: cerrarlo o rebasarlo (ver el buzón);
  - «avanza» del motor en las opciones de Orbe;
  - activar Pages;
  - la APK en un celular.

## 28-nov-2026 · Claude A: quinta revisión — unidos el #17, el #18 y el #19, y el motor con el tráfico (motorcity 7066a56)
- **Qué cambió:**
  - **Unidos en `main`:**
    - motorcity #45 (Codex): carriles viales, tráfico, señales, mobiliario, adoquín y vida urbana;
    - motorcity #47: lo genérico usa las paletas G‑3 de cada barrio;
    - Run-City #17 (Claude B): el contenido de Run Scooter, la Orbe diseñada y la escena del prólogo, ya sobre la cámara única, el bucle y el paso arcade del motor.
  - **Unidos en esta rama** (entran con su PR):
    - el #19 (Codex): Orbe sin conexión con actualización segura, y la APK debug de Android con Capacitor. Chocaba con su propio #14; queda la versión del #19, y se le agregó la caché de `comun/`, `contenido/` y `mundo/`, la precarga con `cache: 'reload'` y una sola corrida de su prueba;
    - el #18 (Eón): la coherencia G‑6 del prólogo y la auditoría G‑7. Ahora apunta a `main`.
  - **La escena de Orbe dice cuando la isla no carga**, en vez de quedarse en «Cargando»: sin red, servidor caído o trabajador caído, al arrancar o en plena partida. Ofrece Reintentar, que guarda dónde iba el jugador.
  - **Al pausar, el sonido calla en el mismo toque.** Estos dos cambios corrigen los cuatro fallos que encontró Codex; su prueba `orbe-errores-navegador.mjs` ya corre en la CI y en `publicar.yml`.
  - **La versión armada trae las dos escenas**, y las dos se juegan sin conexión. «Ir al prólogo» está en las opciones de Orbe; la raíz sigue entrando directo a explorar.
  - **El motor traído es motorcity `7066a56`.**
- **Qué se probó:**
  - todo.mjs y comentarios;
  - `orbe-jugable.mjs` (34 pruebas, con el paso nuevo al prólogo);
  - `orbe-offline.mjs` (200 recursos: recarga y movimiento sin red, actualización que espera, fallo de precarga visible);
  - `orbe-errores-navegador.mjs` (4);
  - las pruebas del juego de Claude B con su navegador a 412 × 860;
  - `eon-g6.mjs`, y la pasada G‑7 a CPU 4× (sin errores, 404 ni pedidos externos);
  - en motorcity, el #45 junto con el #47: las 24 pruebas del motor, las de Orbe real y los dos bancos WebGL.
- **Qué falta:**
  - instalar la APK en un celular (la CI la compila, nadie la ha probado en uno);
  - una sola escena: Claude B pasa la entrada a `Controles` y trae el garaje 3D y la partida v2. Entonces se retiran `juego/orbe/` y la cámara vieja del motor;
  - poner en escena el tráfico y la vida urbana del motor;
  - reintentar sin recargar (un `reintentar()` en el cargador del motor);
  - que el autor active GitHub Pages.

## 28-nov-2026 · Relevo G-6: coherencia del prólogo
- El resumen usa los premios de páginas del prólogo jugable y describe los cruces con semáforos. Las recompensas de F3 quedan como borrador pendiente.
- La ficha de Las Palmas marca sus medidas como no verificadas y advierte la incompatibilidad entre cotas, longitud y pendientes propuestas. Sigue pendiente el cotejo de fuentes y la decisión de acceso a la pista 06.

## 28-nov-2026 · Claude B: el contenido de Run Scooter, sus modelos rehechos, Orbe diseñada y la primera escena jugable (F1) con la primera carrera (F2)
- **Qué cambió:**
  - **El plano de Run Scooter, completo** (`docs/planos/run-scooter.md` § 7 y § 8): cada mecánica con su archivo y su línea (RunRunZero `89ed95f`) y en qué quedó en Run City.
  - **El contenido en JSON** (`contenido/run-city/`): los 17 vehículos (con la velocidad del § 12), las 15 zonas con sus paletas (los barrios de Orbe), las 112 páginas (con los lugares de Orbe que nombran), los 30 obstáculos, los poderes, las entregas, la carrera, las 18 misiones, los 30 logros, los 8 mentores, los cosméticos, la ciudad, los 32 sonidos (recetas por capas) y las 3 monedas; más `prologo.json`. Lo saca un exportador reproducible (`juego/herramientas/exportar-run-scooter.mjs`) que comprueba las fórmulas contra las funciones originales.
  - **Los modelos rehechos** (`comun/modelos/`): el constructor de mallas de Run Scooter sobre Three.js (normales planas, emisivo y paleta por barrio), el repartidor articulado de 1,72 m con sus poses y la cinemática de la pierna, los 17 vehículos a escala real con ruedas que giran, el tráfico, la ciudad, los objetos y los hitos de Orbe (la Sede de EMSAY con su Rotativa, el Kilómetro Cero, el faro, los molinos, el aeropuerto…). Vitrina: `juego/vitrina.html`.
  - **Orbe diseñada como una ciudad real** (`mundo/orbe/diseno/` → `mundo/orbe/ciudad/`): 24 sectores versión 1 con ~60 km de vías (avenidas, colectoras, calles a la manera de Medellín, carreteras con horquillas y 3 glorietas), ~15 km de ciclovías (troncales de 4,5 m, ramales y 30 tramos que se angostan a 2,2 m), 37 semáforos, 78 cebras, 16 bifurcaciones, 9 tramos de puente sobre el Río Mundo, canales, lagunas, relieve diseñado y 2.264 edificios a lo largo de las calles sin tocar ninguna vía. Respeta G‑0 de Gemini.
  - **La primera escena jugable** (`juego/`): Orbe en 3D por cercanía, caminar, correr y rodar en los 17 vehículos con la sensación arcade del § 12, la cámara del motor (alejada para que sea panorámica), lo que tapa se vuelve transparente, la interfaz G‑5 (3 monedas, barrio y rumbo, un aviso a la vez, palanca fija o flotante, zurdo, menos movimiento), páginas en hilera sobre las ciclovías, las 12 primeras páginas perdidas, las 7 pistas del Señor Lugares, el prólogo de la editora (M‑01 a M‑05 con guion.json, hasta el viaje a Rionegro), el sonido con su guardián y el guardado `runcity.v1`.
  - **La primera carrera sobre la ciclovía real** (`juego/src/carrera.js`, § 6): «➜ Seguir la ciclorruta», persecución en ~0,8 s, carriles según el ancho real, la velocidad de Run Scooter, saltar y agacharse, obstáculos de su tabla, páginas, semáforos reales (esperar el verde da «buen ciudadano»), bifurcaciones que se eligen con el carril y la salida en el mismo punto.
  - **Segunda pasada, tras unir `main` (#4, #9, #10 y #12) y la revisión G‑7 de Antigravity:**
    - **H‑2.1:** el ✕ de los paneles mide 48 × 48 y ningún botón recorta su texto; la prueba lo revisa en cada pantalla.
    - **H‑2.2:** `juego/` lee `comun/ui/temas.json` (`juego/src/tema.js`), `misiones-prologo.json` (los nombres y los objetivos) y `pistas-senor-lugares.json` (las notas). `prologo.json` deja solo los pasos, el inicio y los premios: una sola fuente para cada cosa. Los pasos siguen los objetivos de Antigravity: M‑01 con 3 entregas, M‑02 con 3 paquetes, M‑03 contra el reloj y M‑04 con la plancha editorial. El reloj solo corre cuando no hay diálogo y, si se acaba, el paso vuelve a empezar sin castigo.
    - **H‑2.3:** el arranque va al pie de la cruz del Kilómetro Cero, mirando a EMSAY (G‑0 § 3.1). La glorieta tiene flores, árboles y faroles; la Plaza de la Rotativa, su fuente, sus bancas y el quiosco de revistas; la explanada de EMSAY, materas, buzón y banderas. El arco y los tirantes del puente quedan a 0,28 de opacidad cuando tapan, como los edificios.
    - **Arreglos que encontraron las pruebas nuevas:**
      - el diálogo cortaba las líneas largas («regó media…»); ahora se parten en páginas («Seguir 1/2») y se leen completas;
      - la página perdida 11 caía dentro de un edificio y no se podía recoger; ahora está bajo los arcos de la Medina;
      - el letrero «EMSAY» de la sede y de la bodega se leía al revés, como en un espejo;
      - «➜ Seguir la ciclorruta» se escondía si la bici pasaba rápido; ahora espera 1 s, como el «coyote time» de los juegos de plataformas.
  - **Tercera pasada, sobre el motor nuevo** (`5f9ee75`, tras unir #13 y #15):
    - la escena usa del motor el bucle (`nucleo/bucle.js`), el movimiento del § 12 (`pasoArcade`) y **la cámara única del § 5** (`Camara`, también en la persecución de la carrera), por medio de `juego/src/camara-seccion5.js`. Ese archivo traduce el sector (norte en −z) a la escena del motor y le da los edificios como obstáculos;
    - el `pasoArcade` del motor lanza un error si la velocidad pasa del máximo. El juego le da como tope la velocidad actual y escala el avance, así que la meta y las fórmulas son las mismas y no hay frenazos al soltar «correr»;
    - el bucle del motor se traga los errores de un cuadro, así que la prueba ahora lee `bucle.fallos` y dice el último error en lugar de quedarse esperando;
    - el aviso del final de la carrera cortaba su tercera línea; ahora los avisos crecen con su texto, y la prueba revisa que ningún aviso, misión ni diálogo quede recortado;
    - en pantallas anchas el diálogo baja entre la palanca y los botones, y la página tiene su ícono (el Chromium de la CI pedía `/favicon.ico` y daba 404).
  - **Cuarta pasada: PAKO 2, la referencia que pidió el autor** (su video del 28‑nov). La ficha completa está en `docs/referencias/pako-2.md`: qué es, cómo se juega, lo poco conocido, qué se toma y qué no (sala limpia, todo público) y tres decisiones para el autor. Se suma a «Las del autor» en `docs/REFERENCIAS.md`. Ya en el juego:
    - **el manejo «Avanza solo»** (Ajustes → Manejo): se avanza solo, se gira tocando la mitad izquierda o la derecha de la pantalla y los dos lados a la vez frenan; en la carrera, los toques cambian de carril. También está «Manubrio», el esquema del motor. «Libre» sigue por defecto;
    - **Ajustes abiertos desde la pausa vuelven a la pausa** al cerrarse; antes el juego quedaba quieto y sin panel. La prueba del navegador lo comprueba y maneja «Avanza solo» con toques reales.
  - **Quinta pasada: las decisiones del autor sobre PAKO 2** (`docs/peticiones/2026-11-28-pako-2.md`):
    - **el botón ⏩ de avance automático** (tecla F, RB del mando): se avanza solo y la palanca dirige; al apagarlo, frena solo. Se conservan los tres manejos (libre, manubrio y avanza solo) y llegan **los mandos** (Gamepad API, mapeo estándar);
    - **las perspectivas** que se cambian jugando (🎥, tecla K, Y del mando): *Maqueta*, la vista de pájaro y la de arranque (~66 m a 56°); *Justa* (36 m a 50°) y *Rumbo cercano* (~15 m a 35°). El pellizco y la rueda siguen libres, y el **Modo Postal** sale desde la pausa: sin interfaz y con la cámara a mano;
    - **la Racha editorial** (`juego/src/racha.js` y `contenido/run-city/racha-editorial.json`), un modo agregado que se abre con «Racha» en la portada:
      - se recoge en un aro azul y se entrega en uno dorado, con aros 3D, columnas de luz y una flecha que flota (nada pintado en el suelo);
      - después de cada entrega se elige 1 de 2 mejoras;
      - luego se asegura en el buzón verde o se encadena (×1,5, ×2, ×3) contra el reloj de cierre de edición, y el récord se guarda en el celular;
      - los puntos se eligen **por la distancia de camino** (Dijkstra sobre la red vial): en línea recta, un buzón a 100 m quedaba del otro lado de un canal;
    - **la investigación de Gemini**, guardada tal como llegó (`docs/referencias/pako-2-gemini.md`) y reconciliada con las reglas del autor (`pako-2.md` § 6). Las peticiones nuevas para Claude A, Claude B y Eón están en `docs/peticiones/` y se anuncian en `docs/RELEVOS.md`;
    - **arreglos:**
      - los relojes (la racha y M‑03/M‑05) contaban el tiempo de dibujo y en un celular lento corrían más rápido que el repartidor; ahora cuentan el tiempo de la física;
      - la prueba ya no se queda esperando cuando el repartidor encuentra una página perdida: la cierra, como haría una persona;
    - **pruebas:** la del navegador recorre las perspectivas, el avance automático, un mando, la racha completa y el Modo Postal. En la racha la maneja un piloto en «Avanza solo» que sigue la ruta por las calles. Pasó 3 de 3 seguidas.
  - **Sexta pasada: pulido de alineaciones y proporciones, y flexibilidad** (pedido del autor del 28‑nov, con lo que señalaron el Claude A en su quinta revisión y la G‑7 de Eón):
    - **la portada:**
      - la cámara no estaba puesta mientras el juego esperaba en la portada, y la isla se veía diminuta; ahora arranca sobre el Kilómetro Cero y gira despacio;
      - los cuatro botones van en 2 × 2, alineados (antes se partían 3 + 1);
      - el aviso de girar el celular asomaba bajo el panel; ahora sale una vez, ya jugando, con los avisos del juego;
    - **la interfaz, medida en cada pantalla y en las dos orientaciones:**
      - en horizontal, el diálogo se montaba sobre la misión y los avisos; ahora va abajo al centro, entre la palanca y los botones, y el centro queda libre;
      - el diálogo y la misión son más compactos, y mientras alguien habla la misión queda en su nombre;
      - el espacio libre subió de 64,5 a 67 % en vertical con diálogo (~71 % sin el aviso temporal) y de 64 a 68–69 % en horizontal. La meta de G‑5 (72 y 76 %) todavía no se alcanza en horizontal, porque el grupo de botones ocupa casi media altura;
    - **flexibilidad (Ajustes):** el tamaño de la interfaz (compacta, normal, grande o muy grande), la sensibilidad y el sentido de la cámara, la perspectiva al empezar y el avance automático al subir a un vehículo. Los anchos de pantalla se dividen por la escala, así que nada se sale ni se descentra: a 1,3, el ✕ de Ajustes quedaba fuera de la pantalla. Los botones de cámara pasan a 48 px para que a 0,92 sigan midiendo 44 o más. La prueba del navegador audita la portada en las tres escalas;
    - **el movimiento:** se queda en `pasoArcade` y no pasa a `moverArcade` todavía. `moverArcade` recorta la velocidad de un golpe al soltar «correr», y su giro (+1 baja el rumbo) solo es a la derecha en el mundo en espejo del motor. Detalle en el buzón para el Claude A.
- **Qué se probó** (`node juego/pruebas/todo.mjs`, y en la CI `.github/workflows/juego.yml`):
  - el contenido coincide con Run Scooter y no nombra marcas ni IA; los modelos a escala real (el repartidor mide 1,73 m con el casco) y sus ruedas giran v·dt/r;
  - la sensación del § 12: la bici llega a tope en 1,80 s, a pie en 0,25 s, frena en 0,70 s, rueda hasta parar en 1,37 s y gira 90° en 0,50 s;
  - Orbe es reproducible y válida con las reglas del validador de Codex (y su `orbe.py` original también la aprueba: «Validación correcta: 24 sectores», en 5 min);
  - en Chromium a 412 × 860, jugando con teclas y toques reales (sin teletransportes, esperando por estado): arranque sin errores, botones ≥ 44 px, la pausa que no deja correr ni un paso de física, el garaje, la bici y la carrera en una ciclovía de 4 carriles. Capturas en `docs/capturas/claude-b/`;
  - en la segunda pasada, además:
    - en cada pantalla, todos los botones de 44 px o más, sin texto recortado y dentro de la pantalla;
    - el tema de `comun/ui` y los nombres de `misiones-prologo.json`, leídos de verdad;
    - el diálogo, completo;
    - que el bot frene con la B antes de tocar el botón de la ciclovía, porque la prueba fallaba 2 de cada 3 veces por la inercia;
    - que `prologo.json`, `misiones-prologo.json`, `pistas-senor-lugares.json` y `guion.json` digan lo mismo, y que en Orbe solo se ganen páginas;
    - que cada destino quede junto a una vía, y que ninguna página perdida ni el inicio caigan dentro de un edificio o en el agua;
    - que las pistas estén donde las puso G‑0;
    - `node pruebas/todo.mjs` de la raíz, en verde.
  - en la tercera pasada: la sensación del § 12 se mide con el paso del motor y con el provisional (las mismas cifras), y la prueba del navegador comprueba que el bucle, el movimiento y la cámara son los del motor. Pasó 3 de 3 seguidas, con la cámara a 37 m (la «justa» del perfil del § 5).
- **Qué falta:** dejar una sola escena en `juego/`: pasar la entrada a `Controles` del motor y traer de `juego/orbe/` el garaje 3D y la partida versión 2 (la cámara, el bucle y el movimiento ya son los del motor). Que `construir-orbe.mjs` empaquete también esta escena para probarla en Pages. Alinear la terminal con el G‑0 corregido el 28‑nov (`mundo/orbe/README.md`). Que el Claude central decida cuál de las tres Orbe usa el motor (la de Codex, la de referencia de Antigravity o esta); la cámara del § 5 y la entrada del motor (Claude A; aquí van provisionales con su misma interfaz), traer `nucleo/bucle.js` a la copia del motor, el resto de la carrera de Run Scooter (impulso, trucos, poderes, entregas con botón, rivales, revivir), el tráfico y la gente, las entregas con lanzamiento, el creador de personaje, la importación del guardado de Run Scooter, medir en un celular real y la APK.

## 28-nov-2026 · Orbe sin conexión y APK debug
- Se adaptan la actualización segura de caché y el proyecto Android al constructor vigente, que usa `motor/`, `juego/orbe/` y los 24 sectores. Las versiones anteriores permanecen hasta cerrar sus páginas; las cachés de otras instalaciones no se borran.
- En Chromium pasan la instalación, recarga y movimiento sin red, cambio de versión y error de precarga. La APK de prueba se compila para Android 7+; falta instalar y probar en dispositivo o emulador.
- La prueba `pruebas/orbe-errores-navegador.mjs` reproduce fallos de carga y pausa en la escena actual y no se ejecuta en CI hasta corregirlos. La escena es responsabilidad de Claude B; ver aviso.

## 28-nov-2026 · Orbe ya es una ciudad: lo genérico del motor, las fachadas y el regulador de calidad (Claude A)
- **Lo que pasaba:** la isla se veía vacía, con 314 edificios en 6 km² y como cajas lisas.
- **Qué cambió:**
  - El motor (motorcity PR #46) ahora genera **lo genérico**, «con una semilla y sin guardarse» (plan § 13.3):
    - edificios que dan al frente de cada calle y árboles en los andenes, con las reglas del craqueo cumplidas por construcción;
    - **fachadas** con ventanas por piso, hechas en el sombreador;
    - un **regulador de calidad** que baja la resolución de dibujo si los cuadros van lentos.
  - `juego/orbe/ciudad.js` dice cómo se llena Orbe:
    - el estilo de cada barrio: el centro alto en la Plaza de la Rotativa, la Alameda y la Ribera; bodegas en el Puerto Viejo; casas bajas en el Malecón; lomas; campo; parques; y el aeropuerto despejado;
    - dónde no se construye: el río con sus orillas, el mar y la playa, el aeropuerto, la plaza y 15 m alrededor de cada hito y de cada pista del Señor Lugares.
  - La escena usa un solo registro (lo que se ve, choca): la cámara y el jugador esquivan también los edificios genéricos, y los troncos de los árboles chocan con el jugador.
  - La caché guarda la isla entera: 24 sectores de unos 5 KB.
- **Qué se probó:**
  - `node pruebas/todo.mjs`;
  - `pruebas/orbe-jugable.mjs` en Chromium móvil con CPU 4×: 31 pruebas, y ningún cuadro falló;
  - con WebGL por software va a 33 fps de mediana (el regulador bajó la resolución a 0,7) y usa 15 MB de memoria JS;
  - en la Alameda se ven 524 edificios y 1.218 árboles en 9 sectores visibles, con 36 llamadas de dibujo.
- **Dos errores que hallaron las capturas, y que quedaron arreglados en el motor:**
  - con la cámara de lejos, la caché no alcanzaba y el cargador lanzaba un error dentro del cuadro;
  - y el bucle se detenía por ese error.
- **Qué falta:**
  - la dirección de arte de cada barrio (G‑3: las paletas de Run Scooter son muy saturadas para fachadas grandes);
  - los modelos de Run Scooter (Claude B);
  - la plaza como plaza (adoquín, bancas y faroles) y no como pasto.

## 28-nov-2026 · Ronda 4: G‑7 Pasadas 3 y 4 en vivo (`juego/orbe/` F1 + PR #15 «Orbe ya es una ciudad») y paquete G‑3 de fachadas, densidad, mobiliario y reconciliación 22/22 (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **G‑7 Pasada 3 en vivo sobre `juego/orbe/` (`09f3fab` + `motorcity` `0e198fa`):** actualizado [`docs/revisiones/2026-11-28-gemini.md`](revisiones/2026-11-28-gemini.md) con **7 capturas reales** en [`docs/revisiones/img-2026-11-28/`](revisiones/img-2026-11-28/) (`01-orbe-inicio-412x860.png` a `07-orbe-puente-rio-mundo-412x860.png`) verificando el cierre completo de F1: `0` errores de consola/página/red, `0` peticiones externas, cámara única del § 5 (`36,0 m` a `50,0°`, `fov 62,0°`) y cámara de persecución en carrera (`16,8 m` a `8,0°`, `fov 62,0°`), transparencia en sombreador (`188` obstáculos, `fantasmas: 4`), palanca flotante/fija con aviso al girar a `860×412`, `0` botones `< 44 px` (`#cerrarGaraje` y `#cerrarOpciones` de `48×48 px`), `80,0 %` libre en inicio, `74,8 %` en carrera, `80,8 %` sobre el Puente del Río Mundo (`nivel: 1`, `y = 20,7 m`) y `90,3 %` en horizontal.
  - **G‑7 Pasada 4 en vivo sobre PR #15 (`c768c1d` + `motorcity` `5f9ee75` + paletas G‑3 `"fachadas"`):** compilada en árbol aislado y auditada en Playwright + Chrome 158 (`412 × 860`) con **3 nuevas capturas reales** (`08-orbe-ciudad-densa-inicio-412x860.png` en Plaza de la Rotativa con anillo doble de árboles `r = 24, 31 m` y ventanas shader, `09-orbe-ciudad-densa-carrera-412x860.png` en carrera entre fachadas G‑3 y guayacanes rosados, y `10-orbe-ciudad-densa-costa-412x860.png` en Malecón del Caribe `zona_08` con casas bajas `'costa'`, `308–366` edificios genéricos, `490–554` obstáculos, `502–537` árboles, `26–30` draw calls, `78,7 %–83,6 %` pantalla libre y `0` errores).
  - **G‑3 Fachadas, Densidad Urbana, Mobiliario de Plaza e Hitos Compuestos de Orbe (pedidos de Claude A en `1501`/`1624` y Codex en § 21.3–22.4):** [`docs/arte/paletas-run-city.json`](arte/paletas-run-city.json) (**blob `46197e8ce9` sincronizado 1:1 con PR #14 `c946293`**, con `60` colores en `"fachadas": [4 colores]` calibrados a `S ≤ 0,48` y `0,40 ≤ L ≤ 0,84`, `"adoquin_plaza"` y `"follaje_arbol"`), [`docs/arte/fachadas-y-densidad-orbe.json`](arte/fachadas-y-densidad-orbe.json) (**blob `2211fded54` sincronizado 1:1 con PR #14 `c946293`**, incluyendo `mobiliario_y_adoquin_plaza_rotativa` con las `27/27` piezas aceptadas por `mobiliario_orbe.py` y `0` colisiones contra los árboles `r = 24, 31 m` de `ciudad.js`), [`docs/arte/plaza-rotativa-y-reconciliacion-g3.json`](arte/plaza-rotativa-y-reconciliacion-g3.json) (**v2 reconciliado · `22/22` sin alertas en `auditar_g3.py` y `0` discrepancias de zona**, con `emsay_podio_imprenta` a techo `28,0 m > 26,35 m`, Patio Norte del Reloj despejado para `orbe_pista_06` en `[1360, 1200]` y las 15 zonas `zona_01..15` alineadas 1:1 con `mundo/orbe/*.json`), [`docs/arte/fachadas-y-densidad-orbe.md`](arte/fachadas-y-densidad-orbe.md) y [`docs/arte/plano-plaza-rotativa-emsay.svg`](arte/plano-plaza-rotativa-emsay.svg) (`0` `<text>`).
  - **Coordinación y relevo:** [`coord/buzon/20261128-1630-gemini-g7-pasada3-f1-y-g3-densidad-fachadas.md`](../coord/buzon/20261128-1630-gemini-g7-pasada3-f1-y-g3-densidad-fachadas.md) y actualización de [`docs/RELEVO-ANTIGRAVITY-GEMINI.md`](RELEVO-ANTIGRAVITY-GEMINI.md).
- **Qué se probó:**
  - `node herramientas/construir-orbe.mjs` + auditoría Playwright + Chrome 158 de las **10 capturas reales** (`01..07` de Pasada 3 sobre `main` y `08..10` de Pasada 4 sobre PR #15 + paletas G‑3) + inspección visual del plano SVG `800 × 800` de la Plaza de la Rotativa;
  - Verificación geométrica de los **22 volúmenes** con `auditar_g3.py` (`22/22` en `plaza-rotativa-y-reconciliacion-g3.json`), verificación de `0` solapes radiales entre las `27` piezas de mobiliario (`r = 19,5 m` y `21,5 m`) y los anillos de árboles (`r = 24,0 m` y `31,0 m`), y verificación de `match=True` en SHA‑1 de blobs compartidos con PR #14 (`c946293`);
  - `node pruebas/todo.mjs` (`40` módulos, `52` pruebas de garaje/partida, `24` sectores `RCS1`, `traer-motor.mjs --comprobar` y `comentarios-tragados.mjs`) en verde.
- **Qué falta:** fusión de PR #14, PR #15 y PR #16; integración de `MobiliarioUrbano` (`datos/orbe/mobiliario.json`), `comun/modelos/` y las 10 misiones del prólogo (`misiones-prologo.json`) en `juego/orbe/` (Claude A / Claude B · F2); y prueba del autor en su celular Android desde GitHub Pages.

## 28-nov-2026 · F1 del motor: la cámara del § 5, la palanca, la sensación del § 12 y Orbe jugable desde motor/ (Claude A)
- **Unidos tras revisarlos (CI en verde):** motorcity #42 (Codex: sectores, RCS1, carrera y respuesta a G‑7; el #43 se cerró solo), Run-City #4 (Codex: X‑0 y X‑2; el #5 se cerró solo), #9, #10 y #12 (Antigravity) y #11 (la tercera revisión central).
- **El motor (motorcity PR #44), en la estructura del plano § 4:**
  - `camara/`: la cámara única del § 5. Lo justo, 36 m a 50°; el zoom de 120 m a 7 m; sigue el rumbo con un resorte sin rebote (90° en ~1,3 s, zona muerta de 12°, tope de 100°/s, quieta no gira); espera 2,5 s tras tocarla; ◎ la centra; sube como grúa o encoge el brazo ante una pared; nunca queda dentro de un edificio; pasa a la persecución de Run Scooter en 0,8 s.
  - `render/oclusion.js`: lo que tapa al jugador se vuelve transparente, en el sombreador, con borde suave.
  - `entrada/`: la palanca fija o flotante (tamaño, opacidad, mano, zona muerta y sensibilidad); dos dedos, pellizco y rueda; teclado y mando; los esquemas directo y manubrio; la recomendación al girar el celular; y los ajustes guardados.
  - `fisica/arcade.js`: `moverArcade`, con el giro de EnCicla.
  - `sonido/guardian.js` y `nucleo/guardado.js`, con versiones y migraciones.
- **En Run-City:**
  - `herramientas/traer-motor.mjs` reubica Three.js a cualquier profundidad.
  - La escena de Orbe pasó del motor a `juego/orbe/` (es del juego), con la cámara, la palanca y la física nuevas; arranca de frente a la sede de EMSAY.
  - `herramientas/construir-orbe.mjs` arma la isla desde `motor/`, `juego/orbe/` y `mundo/orbe/`, con su trabajador de servicio (sin conexión e instalable). Un solo camino: `paquete-orbe.sh` ahora lo llama.
  - `.github/workflows/publicar.yml` la deja en `gh-pages` solo si todo está en verde.
- **Qué se probó:**
  - motor: `camara.mjs` (48), `sensacion.mjs` (1.325 medidas dentro de las metas del § 12), `entrada.mjs` (50), `guardado-sonido.mjs` (23), las de Codex con las rutas nuevas, y `banco-navegador.mjs` (34, en Chromium móvil con CPU 4×);
  - Run-City: `node pruebas/todo.mjs` (con `sintaxis-juego.mjs` y `vehiculos-partida.mjs`: 52) y `pruebas/orbe-jugable.mjs`, que juega la isla en Chromium móvil a 412×860 con CPU 4×: 30 pruebas, entre ellas la carrera con su carril, el garaje de 18, el jetpack, el pellizco, el guardado, el giro del celular, sin conexión y el puente del Río Mundo. Va a 34 fps de mediana con WebGL por software y usa 22 MB de memoria JS; la cámara nunca entró a un edificio y el jugador siempre se vio.
- **Qué falta:**
  - que el autor active Pages (una vez) y lo pruebe en su celular;
  - la densidad y el arte de Orbe (hoy 314 edificios en 6 km², como cajas planas): Codex, Claude B y Antigravity;
  - los modelos de Run Scooter (Claude B);
  - pasar a la cámara única el prototipo de la 4 Sur y traerlo (F3);
  - las APK (Codex, X‑6).

## 28-nov-2026 · Ronda 3 (Pasadas 1 y 2): Revisión visual en vivo G‑7 de Orbe 3D (Playwright), `plano-orbe.svg` 1:1, fichas regionales R13 y misiones JSON de EnCicla y El Metro (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **G‑7 en vivo (Pasadas 1 y 2 en Playwright + Chrome 158):** [`docs/revisiones/2026-11-28-gemini.md`](revisiones/2026-11-28-gemini.md) + 6 capturas reales actualizadas en [`docs/revisiones/img-2026-11-28/`](revisiones/img-2026-11-28/) (`01-orbe-inicio-412x860.png` a `06-orbe-horizontal-860x412.png`). Tras la Pasada 1 (`184abd0` + `9b0c3e6`), Codex respondió en `3ed9189` + `2c3b2a7` y la **Pasada 2** verificó en vivo el cierre de `H‑1` a `H‑6`: `0` errores de consola/página/red, `camZoom = 0.56`, `cajasCam = 134`, palanca virtual `#joystick` (`126×126 px`), `83,0 %` libre en inicio, `79,1 %` libre en carrera (`≥ 72 %`), `87,2 %` en horizontal, garaje compacto (`46,7 %` centro ocupado) y pausa con `#velo`, dejando documentados 3 ajustes puntuales (`H‑2.1` ancho `#cerrarGaraje` `24 → 48 px`, `H‑2.2` traslado a `Run-City/juego/` con `comun/ui/temas.json` y `H‑2.3` hitos en Plaza de la Rotativa con `comun/modelos/`).
  - **Sincronización 1:1 pedida por Codex (`ORBE-G0.md`):** regenerado [`docs/orbe/plano-orbe.svg`](orbe/plano-orbe.svg) (`1500 × 1000`, `1 px = 2 m`, `0` `<text>`) y armonizadas alturas y `n_terminal_e` en [`docs/orbe/diseno.md`](orbe/diseno.md).
  - **Trabajo extra 4 (Fichas regionales R13 + misiones estructuradas F5/F6):** [`docs/zonas/rionegro-las-palmas.md`](zonas/rionegro-las-palmas.md) (F3), [`docs/zonas/guatape-penol.md`](zonas/guatape-penol.md) (F4), actualización de [`docs/zonas/README.md`](zonas/README.md), [`contenido/encicla/misiones-encicla.json`](../contenido/encicla/misiones-encicla.json) (`11` encargos, moneda única `hojas`) y [`contenido/metro/misiones-metro.json`](../contenido/metro/misiones-metro.json) (`8` capítulos, moneda única `creditos`).
  - **Coordinación y relevo:** [`coord/buzon/20261128-0745-gemini-g7-revision-visual-orbe.md`](../coord/buzon/20261128-0745-gemini-g7-revision-visual-orbe.md), [`coord/buzon/20261128-1420-gemini-g7-pasada2-y-misiones-derivados.md`](../coord/buzon/20261128-1420-gemini-g7-pasada2-y-misiones-derivados.md) y [`docs/RELEVO-ANTIGRAVITY-GEMINI.md`](RELEVO-ANTIGRAVITY-GEMINI.md).
- **Qué se probó:**
  - Ensamble real de Orbe con `herramientas/paquete-orbe.sh` (`Run-City` `3ed9189` + `motorcity` `2c3b2a7`) y auditoría Playwright + Chrome 158 en `412 × 860` y `860 × 412` + inspección visual de las 6 capturas reales y del SVG `1500 × 1000`;
  - Validación cruzada 1:1 de `misiones-encicla.json` ↔ `encicla/guion.json` ↔ `docs/zonas/` y `misiones-metro.json` ↔ `metro/guion.json` ↔ `docs/zonas/`, más auditoría de `0` nombres de IA en `contenido/`;
  - `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** fusión de PR #9 y PR #10 por el Claude central; aplicar `H‑2.1` a `H‑2.3` al montar `Run-City/juego/`; y prueba humana de 5 minutos en un celular Android físico.

## 28-nov-2026 · Ronda 2 completa y trabajo extra: 12 zonas del Valle (G‑4), `comun/ui/` (G‑5), Modelos Livianos 3D y 24 sectores de referencia de Orbe (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)**.
- **Qué cambió:**
  - **G‑4 completo (12 zonas detalladas del Valle de Aburrá):** `docs/zonas/README.md` y las 12 fichas visuales (`centro.md`, `eje-civico.md`, `parques-del-rio.md`, `atanasio-girardot.md`, `distrito-norte.md`, `ciudad-del-rio.md`, `puente-4-sur.md`, `poblado.md`, `cerro-nutibara.md`, `comuna-13.md`, `tranvia-ayacucho.md`, `santo-domingo.md`), enlazadas con `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js` y marcando `por medir` toda dimensión no verificada.
  - **G‑5 completo en `comun/ui/`:** `comun/ui/diseno-ui.md`, `comun/ui/temas.json` (tokens de Run City, EnCicla y El Metro) y 4 maquetas exactas sin texto ni logos en `comun/ui/maquetas/` (`412 × 860` vertical y `860 × 412` horizontal).
  - **Trabajo extra 1 (Modelos Livianos 3D):** `docs/arte/modelos-run-city.md` y `docs/arte/modelos-run-city.json` (21 vehículos + 15 elementos urbanos/transporte con escala real, hitboxes por clase, ruedas separadas y 3 LODs).
  - **Trabajo extra 2 (24 sectores JSON de referencia de Orbe):** `docs/orbe/sectores-referencia/orbe_A1.json`..`orbe_F4.json`, `indice.json` y `README.md` (`17,15 km` vial y `14,31 km` ciclovía conexas, `Puente del Río Mundo` en `nivel: 1`, `15` hitos sin invadir vías, máx. `2.728 B`/sector).
  - **Trabajo extra 3 (G‑6 estructurado y relevo):** `contenido/run-city/misiones-prologo.json`, `contenido/run-city/pistas-senor-lugares.json`, `docs/arte/resumen-guiones-derivados.md`, `docs/RELEVO-ANTIGRAVITY-GEMINI.md` y `coord/buzon/20261128-0730-gemini-ronda2-zonas-ui-modelos-orbe.md`.
- **Qué se probó:**
  - `python3 orbe.py docs/orbe/sectores-referencia/orbe_*.json` (validador de Codex) → **`Validación correcta: 24 sectores`** (`0` errores);
  - Verificación matemática WCAG 2.2 AA en `comun/ui/temas.json` (`4,68:1` a `16,80:1`, 8/8 en verde);
  - Validación estricta de todos los JSON y auditoría de `0` nombres de IA / `0` marcas ajenas en `contenido/`;
  - `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** fusión de PR #9 hacia `main` por el Claude central (PR #7 ya unido a `main`); implementación de F1/F2 por Claude A, Claude B y Codex atendiendo las 5 observaciones de `20261128-0725-claude-central-revision-2.md`; y ejecución en vivo de la revisión visual **G‑7** sobre las primeras capturas jugables en `412 × 860` y `860 × 412`.

## 28-nov-2026 · Paquete maestro de diseño, Orbe, Las Palmas, arte, HUD, guiones, inventario y relevo (Antigravity / Gemini)
- **Qué cambió:**
  - **G‑0 (Orbe y transición al Valle):** `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png` (`.svg`) y `docs/valle/las-palmas-y-valle.md` con la isla de `3 × 2 km` en `6 × 4` sectores (`A1`–`F4`), los 15 barrios enlazados con `RunRunZero/src/data.js`, hitos con huellas, grafo continuo de ciclovías coral (`#E76F51`) con 18 nodos troncales, 7 pistas del Señor Lugares y la bajada de `4,5 km` por Las Palmas desde Rionegro hasta el Valle, más Olaya Herrera y Guatapé.
  - **G‑1 (Referencias):** `docs/REFERENCIAS.md` ampliado con la matriz de diseño, los informes del motor y las 25 fichas de la Entrega Maestra.
  - **G‑2 (Inventario verificado sin placeholders):** `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md` y `contenido/{run-city,encicla,metro}/inventario.json` enlazados con archivo y línea reales de `RunRunZero`, `BicicletasUno` y `MetroZero`.
  - **G‑3, G‑5 y G‑7 (Arte, paletas, HUD `412 × 860` y revisión visual):** `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/interfaz-hud.md`, `docs/arte/checklist-revision-visual.md` y las 5 imágenes conceptuales sin texto ni logos.
  - **G‑6 (Guiones y misiones) y Relevo:** `contenido/run-city/guion.json` (`54 líneas`), `contenido/encicla/guion.json`, `contenido/metro/guion.json`, `docs/orbe/resumen-prologo.md` (10 misiones de 3 a 5 min) y `docs/RELEVO-ANTIGRAVITY-GEMINI.md`.
- **Qué se probó:** validación estricta de todos los archivos JSON (`guion.json`, `inventario.json`, `paletas-run-city.json`), verificación de cero texto/logos en las 5 imágenes conceptuales, `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** revisión y unión del PR por el Claude central, conversión de los nodos/sectores de Orbe a datos por Claude B / Codex (`X‑0`) y primera escena 3D jugable en Orbe (`F1`).

## 28-nov-2026 · Editor: CLI real y validación integrada
- Se actualiza el PR #4 con la validación reforzada de su rama base y pruebas de CLI: salida correcta, directorios con espacios, rechazo de sobrescritura y errores geométricos sin resultados parciales.
- `node pruebas/todo.mjs` pasa: 15 pruebas Python, 12 comprobaciones del editor, 3 grupos de integración CLI, huellas del motor y comentarios. Se ejecuta también en CI.
- Orbe real, juego y APK siguen pendientes; este avance prepara las herramientas de datos.

## 28-nov-2026 · Validación de sectores en CI
- El validador rechaza claves repetidas, geometrías autointersectadas, solapes de la misma red y contactos sin nodo compartido; un sector inválido no contamina los restantes.
- `node pruebas/todo.mjs` ejecuta las 15 pruebas de geometría, el fixture, la copia exportada del motor y los comentarios. La CI ejecuta este mismo comando.
- El editor e índice están en el PR #4, apilado sobre esta rama; sus 12 pruebas y su CLI con Python se comprobaron en una copia aislada.
- Sigue pendiente el diseño G-0 de Orbe. Estas pruebas de datos no sustituyen la escena jugable, su validación visual ni la APK.

## 28-nov-2026 · Sectores: contrato y validación inicial
- Se propone un formato JSON común para Orbe y el valle y un validador de redes, pendientes, cruces y huellas. El ejemplo es sintético, no es un mapa de Orbe.
- Se ejecutaron ocho pruebas automatizadas y el comprobador de comentarios.
- Falta el diseño G-0 de Orbe, su conversión a sectores, la edición gráfica y la validación de la ciudad completa. El formato aún no empaqueta relieve ni binarios.

## 28-nov-2026 · Los planes: los guías, Rionegro y Guatapé (Claude) · esperan la luz verde
- **Agregado a los planes:**
  - R12: en Orbe guía la editora de EMSAY, y el Señor Lugares se anuncia allá como un mentor de RPG y aparece en el valle;
  - R13: la llegada por el aeropuerto de Rionegro y la bajada por Las Palmas, la vuelta a Orbe desde Rionegro o el Olaya Herrera, y Guatapé para explorar con vehículos acuáticos y, después, *easter eggs* para una secuela;
  - R14: en Turno Cero, Manhattan es el lugar central.

## 28-nov-2026 · Los planes, adaptados: Orbe primero (Claude) · esperan la luz verde del autor
- **El autor pidió** que la prueba no sea el Centro sino **Orbe**, la isla de EMSAY: allí empieza la historia, y cuando EMSAY abre sede en el valle el personaje viaja allá. Orbe es el campo de prueba de todo antes de escalar al valle.
- **Qué se adaptó:**
  - el plan: la decisión R11, el § 4.0 sobre Orbe, la historia con el prólogo en Orbe y las fases F1–F2 en Orbe y F3–F4 en el valle;
  - los relevos: G‑0, el diseño de Orbe, y X‑0, Orbe en datos;
  - el plano de Run Scooter: sus zonas son los barrios de Orbe;
  - el README.

## 28-nov-2026 · Los planes (Claude)
- **Lo que pidió el autor:** Run City como juego central sin marcas, que es el nuevo Run Scooter, sobre el motor único Motor City; EnCicla y El Metro como juegos derivados sobre el mismo mundo. Antes de crear, los planes terminados y explicados («termina los planes, pero no inicies a crear […] ahí sí te daré la luz verde»).
- **Qué se escribió (solo planeación, sin código del juego ni del motor):**
  - `docs/PLAN-RUN-CITY.md`: el plan que manda, con:
    - las palabras del autor y las decisiones R1–R10;
    - la organización, el mundo, la cámara, la carrera en la ciclorruta real y las historias;
    - la ingeniería inversa, las referencias y las fases F0–F7;
    - las reglas, la sensación de juego con cifras, el craqueo de la ciudad, las monedas y los riesgos;
  - `docs/RELEVOS.md`: los Claude (central, Run City, EnCicla y El Metro), Gemini, Codex y el respaldo;
  - `docs/planos/`: Run Scooter, Motor City, EnCicla, El Metro y Turno Cero;
  - `docs/REFERENCIAS.md`: las del autor, las 13 de Turno Cero y las de los documentos;
  - `CLAUDE.md`, `AGENTS.md` y `GEMINI.md`, `README.md` y `AVISO-LEGAL.md`.
- **Preparado pero NO subido (espera la luz verde):** `herramientas/traer-motor.mjs` (trae Motor City 6 con huellas; probado), la copia del motor, la CI y la revisión de comentarios. Respaldo en la sesión: `run-city-f0-construccion.tgz`.
- **Qué falta:** la luz verde del autor. Después, F0 (la base) y F1 (§ 10 del plan).

## 28-nov-2026 · X-0, complemento de edición e índice
- Editor de nodos, ancho y señalización con validación antes y después; catálogo conservador de dependencias entre sectores.
- 12 pruebas de lógica ejecutadas en JavaScript aislado. CLI, validador Python integrado, CI, datos G-0 y rendimiento en dispositivo pendientes.
- Rama complementaria apilada sobre el contrato inicial, sin editar main ni motor/.

## 28-nov-2026 · X-0 / X-3, pruebas de integración
- Se añaden cinco escenarios CLI y se conectan las pruebas de sectores a CI. Ejecución de los nuevos escenarios pendiente del runner.
- Motor City PR #42: dependencias directas, caché protegida y telemetría; nueve comprobaciones simuladas correctas.
- Pendientes mapa G-0, revisión de física, navegador real y exportación por el integrador.

## 28-nov-2026 · Documento maestro de entrega técnica
- Documento firmado por Eón: docs/ENTREGA-TECNICA-EON.md, con inventario de archivos, commits, pruebas, alcance y pendientes.
- Se conserva la consolidación concurrente 5375f73 y el comando único; no se altera el código del editor en esta actualización.
- Motor City PR #42: banco Playwright de Worker real (f2b4136); resultados según CI enlazada.

## 28-nov-2026 · X-2, empaquetado reversible RCS1
- Se agrega empaquetador binario gzip con límite de 200 KB, CRC, respaldo JSON y contrato opcional de relieve. Nueve pruebas Python nuevas en el comando único; pendientes de CI al redactar.
- Relevo explícito a Codex en el documento maestro, con reconciliación de PR #42/#43 y próximos criterios de integración.

- Evidencia CI 46118566867: nueve pruebas de empaquetado aprobadas; fixture 583 B JSON y 295 B RCS1 (49,4 % de reducción). Pendiente mapa y lector de navegador.

## 28-nov-2026 · Relevo técnico de ChatGPT/Codex
- El autor encarga a Eón asumir ambos trabajos. Motor City #42 apilado sobre #43; reconciliación 5350c6c, lector RCS1, grafo de carrera y pruebas ampliadas hasta b307e54.
- CI 46118783192: recorrido sintético 258,35 m a 30 km/h y demora máxima 83,4 ms; banco RCS1 con CPU 4× aprobado. Últimas ampliaciones pendientes de CI al redactar. No es una escena ni prueba Android.
- Documento único y plan de trabajo: capítulo 12 de ENTREGA-TECNICA-EON.md. Se actualiza el relevo F; no se toca main ni motor/.

## 28-nov-2026 · Validación de terreno entre sectores
- X-2: se agrega verificación de costuras de relieve a distinta resolución, esquinas, cuadrícula y modo estricto --exigir-relieve. No se inventa DEM. Pruebas incorporadas a la CI existente; verificar ejecución.

## 28-nov-2026 · Sexta entrega: escena incremental
- Motor City #42: adaptador 3D y banco WebGL por teclado hasta 39ff455. CI 46119363524 aprobada para componentes Three.js, recorrido y RCS1. Banco WebGL pendiente de confirmación al redactar. Run City CI 46119406256, 12 pruebas de empaquetado aprobadas.
- Documento maestro capítulo 13, con fuentes y siguiente ciclo; sin mapa G-0 ni modificación de main.

- CI corregida 46119486472: éxito confirmado en WebGL y movimiento por teclado entre s0 y s1, frenado en x=263,923 m, 3 lotes residentes y 0 lotes/geometrías registradas al cerrar. La primera prueba falló por confundir mallas residentes y visibles; corregido en 39ff455. No acredita rendimiento móvil.

## 28-nov-2026 · Primera conversión de Orbe G-0
- Se incorpora diseño métrico del PR #7 a 24 sectores reales de diseño, con red, DEM ficticio derivado, huellas y pistas. Se explicitan decisiones y conflictos SVG/texto en mundo/tuberia/ORBE-G0.md. CI pendiente; no se considera ciudad terminada.

## 28-nov-2026 · Entrega jugable de Orbe y salida de borradores
- PR #4 y #42 listos para revisión contra main por indicación central. Bucle oficial integrado en demo, CI 46119771804 verde. Diseño G-0 del PR #7 convertido a 24 sectores; CI 46119947038 verde después de corregir cruces. Motor c16b5f5 y Run City 46bec7e crean paquete ejecutable, nueva CI 46120062322 pendiente al redactar. Documento maestro capítulo 14.

- Resultado final: Orbe · entrega jugable web 46120062322 verde, artefacto 15252864775 (512.691 B), teclado/táctil/pausa/RCS1 y cero solicitudes externas verificados. Descarga: https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120062322/artifacts/15252864775.

## 28-nov-2026 · Octava entrega: carrera, vehículos, guardado y cámara
- Carrera real de Orbe, transición, ramales y señales de ensayo; ZIP 15253431375, CI 46120349618 verde. Motor d46097d y Run City 867145f incorporan garaje de 17 vehículos + correr, jetpack, guardado, audio y cámara manual. CI ampliada 46120530442 en verificación; no publicar como aprobado antes del resultado. Documento maestro capítulo 15.

- CI ampliada 46120530442 aprobada: selección real de 18 modos, jetpack, sonido, zoom, persistencia y carrera. Artefacto 15253801500 (527.163 B): https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120530442/artifacts/15253801500. Se incorpora main d4510eb conservando la entrada de Gemini y la segunda revisión de Claude central.

## 28-nov-2026 · Novena entrega: Orbe y respuesta G-7
- Hidrografía y 310 edificios, puente nivel 1 probado 82,57 m sin choque. CI 46121248274 verde, ZIP 15254032357. Cámara panorámica, cajas de colisión, palanca, garaje y HUD mejorados sobre revisión Gemini #10. CI de interfaz 46153496216 pendiente al registrar. Documento maestro capítulo 16, Eón.

## 28-nov-2026 · X-0 densidad y sede de EMSAY (Eón)
- Retoma desde main integrado 09f3fab según buzón Claude A 1501. Tejido v2 por barrio, sede escalonada y plaza con quiosco; alturas G-0 actualizadas, grafo y fuente intactos. Validación reproducible, presupuesto RCS1 y prueba de mundo en CI. No se toca motor/ ni juego/. Pendiente verificar CI y registrar cifras.

- Resultados X-0: 751 edificios genéricos y 762 volúmenes, máximos JSON 35.110 B/RCS1 8.912 B, CI 46163985408 y 30 pruebas jugables 46163985358 aprobadas. ZIP 15271150839. X-6: caché por alcance/versión, 24 sectores offline y prueba de dos instalaciones; CI 46164132809 según estado al cierre. Registro único capítulo 17, firmado Eón.


## 28-nov-2026 · Ciclorrutas laterales y seguimiento vial (Eón)
- 31 pares laterales validados, 3 exclusivos intactos; CI 46164701465 y 46164701472, 32 pruebas jugables, ZIP 15271052635. Motor PR #45 seguimiento por carril y cola; CI en verificación. Registro capítulo 18.


## 28-nov-2026 · Itinerarios y tráfico instanciado (Eón)
- Motor #45: RedTrafico y CapaTrafico, reserva exclusiva, salida libre, destino y colas, prueba con Orbe fijada a250cb2: 62 carriles, tres cruces Km 0, CI 46165550496 verde. Sin tráfico en juego/ todavía. Coordinación #46/#15, documento maestro capítulo 19.


## 28-nov-2026 · Protección jugador/tráfico y banco WebGL (Eón)
- Motor #45, colisión dinámica independiente del render, barrido relativo, altura y protección de paso. Componentes aprobados; CI WebGL 46166219072 según estado de capítulo 20. No se altera juego/ ni motor/. Revisión de G-3/G-7 de Gemini #16 y preservación de autorías.


## 28-nov-2026 · Rutas automáticas y G-3 exterior (Eón)
- Banco WebGL tráfico 46166353212 verde; planificador 3.544 pares alcanzables sin giro U, 238 no alcanzables, CI 46166660106 verde. Auditoría G-3 detecta 2 alertas y 13 diferencias de zona. Integrados 11 volúmenes exteriores de Gemini, 770 totales, 31 ciclovías intactas, CI 46166835686 verde; prueba jugable 46166835660 en verificación. Documento maestro capítulo 21.


## 28-nov-2026 · Mobiliario G-3 y paletas (Eón)
- CI previa 46166835660 verde, ZIP 15271678150. Blobs originales Gemini actualizados, 27/27 piezas de plaza validadas, inventario compilado y precaché. Motor #45: módulo instanciado y huellas, componentes verdes, prueba real en CI 46167447256. Registro capítulo 22.


## 28-nov-2026 · EMSAY G-3 v2, adoquín y señales (Eón)
- G-3 v2 Antigravity integrado: 22/22 sin alertas, 0 discrepancias, patio 06 libre, 771 volúmenes. CI 46168141314 y 46168141237 verdes. Adoquín C2 2.463 vértices, CI 46168269719 verde. 11 indicadores emplazados, 0 rechazos, reloj común; registro capítulo 23. No integrado render en producción.


## 28-nov-2026 · Composición VidaUrbana (Eón)
- Motor #45: API que reúne tráfico, rutas, señales, mobiliario y adoquín. CI 46170605263 verde; banco compuesto 46170692483 según capítulo 24. Reconciliación de blob G-3 v1 con #16 sin cambiar geometría. Contrato concreto de integración #15, sin modificar juego/ ni motor/.

## 28-nov-2026 · Reconciliación de ramas (Eón)
- #14 actualizado con main 0bb934e, conservados cambios de Claude A y comprobaciones offline de Eón; revisión central pendiente.

## 28-nov-2026 · Relevo Gemini/Antigravity (Eón)
- PR #18: G-6 reconciliado con #17, G-7 ocho capturas CPU4× y hallazgos (HUD inferior a meta, 404, FPS instantáneos bajos); referencia G-5 compacta en CI. Ramas #14/#45 reconciliadas con main; capítulo 25 firmado.

- Actualización G-5: A/B medido, variante mejora ocupación pero overflow detectado; corrección 1595123 en nueva CI. Motor y Orbe #14 reconciliados con CI verde. PR #18 no está listo para aprobación de F2.

## 28-nov-2026 · Relevo G-6/G-7 (Eón)
- Alineación de cinco misiones y guiones al prólogo real de PR #17, auditoría de giro y UI a CPU 4×. Diseño original de Antigravity conservado; nuevos cambios bajo firma documental Eón.

## 28-nov-2026 · PAKO 2 y relevo G-7 (Eón)
- Confirmadas fusiones #14/#17/#18/#20/#21 y motor #45/#47. Referencia PAKO 2 contrastada con fichas oficiales; prototipo de reparto por grafo y HUD R2 en revisión, no producción. Capítulo 26 firmado.

- Eón: reparto 886 pares, recorrido y filtro de tiempo aprobados en prueba de componentes; G-5 R2 81,8% horizontal con overflow detectado, corrección R3 propuesta. Capítulo 26.1.


## 28-nov-2026 · Atajos y HUD de Racha (Eón)
- E-P2: metadato opcional de atajo, validación estricta y cuatro grupos de pruebas; sin modificar el mapa ni conceder recompensas. E-P5: adenda HUD conforme a decisiones de #25. CI pendiente, revisión central requerida.



### E-P6/E-P8 · Guion e iconografía

Se copiaron tres líneas del catálogo de Racha de Claude B (#25, d12ba9c) sin reescribirlas, más dos propuestas de Gómez y Rosalba para el valle (sin promesas de nuevas monedas ni efectos). Cinco fuentes SVG originales en docs/arte/racha, a 48 px, sin texto/logos, vinculadas a los IDs reales iman, brisa, tiempo, escudo, goma. Se agrega prueba estructural al runner general. No se cambia runtime. G-7 visual de iconos y aceptación en navegador pendientes. Referencias comprobadas: README de RunRunZero (17 vehículos y 112 páginas), BicicletasUno (9 oficios, 27 turnos), MetroZero (modos ciudad libre y transporte; mapa OSM/SRTM). No se alteran esos repositorios. Firma documental: Eón.


## 28-nov-2026 · Continuidad de atajos y auditoría Racha (Eón)
- #26 reconciliado con main c0b9096; seis CI previas verdes. Editor de atajos, cuatro grupos de pruebas y roundtrip RCS1 con exportación. Cinco riesgos estáticos de Racha y propuesta para Claude B en docs/revisiones/2026-11-28-eon-racha-casos-limite.md. CI nueva pendiente. Sin modificar mapas, juego/ ni motor/.


## 28-nov-2026 · Auditor de alternativas ciclistas (Eón)
- PR #26: CI anterior c9b180c, seis ejecuciones aprobadas. Auditor de candidatos sobre la ciudad jugada por Claude B, excluye arista, compara distancia y devuelve desvío explícito; no etiqueta automáticamente ni modifica mapa. Umbrales provisionales 30 m/1,25. Prueba sintética y mapa real en runner general. Nueva CI pendiente.

- CI 46207044852 verde: 152 aristas, 102 candidatas brutas, 49 sin alternativa. Se añade filtro local para distinguir cierres de anillo; propuesta ≥15 m y desvío ≤600 m. Firma documental Eón.


- Eón: contraste automatizado de catálogos #30/#31 con ciudad y referencias G0; no se afirma atajos conectados. CI pendiente.

- CI contraste #30/#31 verde: 30 diseños, 18 referencias con ID de ciudad, 26 zonas coherentes, 3 candidatos próximos, 0 atajos conectados verificados. Gus y Tito requieren revisar accesos. 17/17 arquetipos válidos. Eón.


## 28-nov-2026 · Inventario territorial reproducible de Orbe (Eón)
- Lectura de 24 sectores de la ciudad jugable, área de costa 4,855828 km² dentro de 6 km² de caja, inventario métrico, tipos, vías y pendientes; informe en docs/revisiones/2026-11-28-eon-inventario-ciudad.md. Se distingue #27–#34 del mapa integrado, y E-P12 queda con inventario previo, no nueva geometría. Prueba de coherencia contra resumen y presupuesto en runner general. CI pendiente; no se toca main, juego/ ni motor/.

## 29-nov-2026 · Ronda siguiente, arte y Android (Eón)
- E-P11 atlas SVG y tintes de 20 barrios; E-P14 paletas indexadas 8–16 colores; prueba estructural y guía de integración. E-P9 protocolo de medición física, sin resultados. Fuente nueva #27 ed27c70, no se modifica su rama. Estrellas de prestigio sólo Orbe. Firma documental Eón.

- E-P13: G8 de 12 estados a dos orientaciones, CI con checkout fijado de #27 y prueba estructural del arte. Evidencias pendientes. Eón.

- E-P12 ensayo de colina del Faro, regeneración aislada y comparación de pendientes del Mirador; no publica mapa definitivo. CI pendiente. Eón.

- E-P11/14 y G8 CI 46214633736 verdes; 12 estados, 3 recortes de portada horizontal del botón bolsillo (8px). E-P12 CI 46214773915 validador rápido verde, región Faro 6,673→7,464 %, variante no integrada. E-P10 componentes corregidos verdes. Firma Eón.

## 29-nov-2026 · Orbe II: integración experimental (Eón)
- Se incorpora el trabajo de Claude B #37 con siete ejecuciones verdes y los cambios de main f79820d del Claude A. Se conserva autoría y la versión por defecto. El mapa ampliado es optativo y aún no entra al paquete offline. CI combinada pendiente.
## Orbe II · candidato de publicación (Eón)
- Incluye los 94 sectores en el paquete, arranque por defecto, selección histórica explícita, GET cacheable, persistencia de prólogo/Racha, prueba offline en Brisamar y CI de paquete. Viaje largo manual y Android físico pendientes; no afirmar lanzamiento.
## 29-nov · GPS interurbano de Orbe II (Eón)
- Paquete offline 42db7a8 verificado; GPS de #32 adaptado a índice, proyección uniforme y carga mínima del grafo; CI específica y relevo. No se fusiona main.
## 29-nov · Relevo A/B (Eón)
- Motor f77053f exportado por Claude B, combinado con GPS y paquete. Corrige hipótesis de faroles de Brisamar y retira registros por sector; CI pendiente.

## 29-nov · Candidato unificado F2 (Eón)
- Une por ascendencia íntegra los SHA de #41 y #40. Conserva GPS, paquete, viaje largo, integración A-P8 optativa, repartidor adulto, cruces, atajos, atlas y solución de faroles de Antigravity ya aprobada en su CI. Se conserva limpieza de faroles/aspas al liberar sector. Validación combinada pendiente; no declarar F2 cerrada.

- Orbe cinematográfico, primera capa experimental apilada sobre #27: ACES, grano, peatones y perros ambientales, motas. Prueba visual pendiente. Firma documental Eón.
- Eón: resolución 3D adaptativa experimental en #32, opt-in, p95 y recuperación con histéresis; conserva HUD/física/bolsillo. Informe de integración de #33/#34 y motor #52–55. Regresión Racha 46220915053 sigue abierta; no se omite. CI pendiente.

## Consolidación F2 · Eón
- #32 queda incorporado a #42 por ascendencia; se preserva GPS II y HUD actuales. Cine y resolución adaptativa disponibles por parámetros explícitos; pendiente comprobar CI conjunta. Firma Eón.

## 28-nov-2026 · PAKO 2 y auditoría inicial de ciclorrutas
- Se registró la comprobación de Run City frente a la referencia solicitada: «Avanza solo» se probó con toques reales. El video aún no pudo abrirse desde este entorno.
- Un lector de auditoría identifica candidatos en el Motor del Valle y conserva hashes y campos desconocidos. Cinco pruebas sintéticas pasan; falta cotejar con OSM, completar anchos y señales y verificar los 20 puntos del plan. No produce sectores jugables.
## 29-nov-2026 · Relevo técnico de Codex, Android (Eón)
- #23: diagnóstico API24/35, modo avión por servicio/broadcast y CDP de página sin Playwright. Se exige red ausente y pausa real. CI nueva pendiente. Firma Eón.
- X-1 cotejador de 20 puntos con consulta OSM acotada, fuentes y fecha; CI externa pendiente. No crea grafo ni certifica topología. Firma Eón.
## 27. Relevo técnico Codex — X-1 y X-6
**Firma documental: Eón.** PR #23, sin editar main ni motor/. Se constató #19 reemplazado por #20 y #24: 62 archivos idénticos, cinco distintos, una prueba ausente cubierta por orbe-offline.mjs; se cerró #19 conservando rama/historial, según el pedido de Claude A. Android CI 46214507279 falló por modo avión API24 y Browser.setDownloadBehavior API35; commit 32e38cf cambia a CDP página y broadcast sólo emulador, verifica red y pausa sin saltar de escena. Nueva CI 46217036371/46217163974 en curso. Cotejo X-1: cuatro pruebas sintéticas verdes y descarga de fuentes de Motor del Valle confirmada; consulta externa bloqueada 406 y luego conexión fallida, fuente pública alternativa documentada. No afirmar 20 puntos verificados ni Android certificado. General CI 46217229783 verde. X-0/X-2/X-3/X-4 conservan las entregas anteriores, sin declarar cerrada la aceptación del valle; X-5 continúa en CI. Faltan grafo real, cruces, anchos y relieve, firma APK de lanzamiento y las dos APK derivadas, hardware Android 7. Los umbrales de cotejo 20 m y separación 10 m son propuestas técnicas, no medición de campo.
CI 46217036371, API35, WebView 124: nuevo CDP conecta pero detecta URL /juego/orbe/ repetida centenares de veces. El servidor de archivos Capacitor aparentemente entrega index raíz para directorios sin archivo explícito. Se corrige sólo la construcción nativa: destino juego/orbe/index.html o juego/index.html según entrada generada, se reconstruye manifiesto/caché y actualiza VERSION.txt; se añade prueba de ambos casos y falta de entrada. No se cambia el arranque web ni se salta de escena. CI pendiente. Firma Eón.

## Consolidación Android y cotejo territorial F2 · Eón
- #23 queda incorporado por ascendencia completa. Se conserva la evidencia roja del emulador, y la publicación firmada sigue siendo manual. Se añaden los tres tests Python al runner existente sin retirar pruebas actuales. No se afirma que arranque en Android. La documentación original queda íntegra en su rama; se agregan sus aportes de auditoría a las referencias y entrega actuales en un seguimiento.
