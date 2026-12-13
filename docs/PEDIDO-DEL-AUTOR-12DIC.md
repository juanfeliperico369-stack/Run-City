# Pedido del autor del 12‑dic · Claude A al mando · manda sobre todo

> **Manda sobre todos los documentos**, incluidos `PEDIDO-DEL-AUTOR-7DIC.md` y `RELEVO-SABADO-12DIC.md`, donde choquen. Lo que no choca de ellos sigue en pie: Run City se termina de verdad con el mundo del valle (§ 4 del pedido del 7‑dic), y las reglas de `CLAUDE.md` no cambian.
>
> **Desde el 12‑dic, Claude A es el Claude central:** lleva el proyecto, reparte, revisa, une y entrega los links y las APK. Claude B lo ayuda con lo del § 4. Lo escribe Claude A con las palabras del autor.

## 0. Lo que pidió el autor (12‑dic)

1. **«Toma el mando de Claude central y termina su trabajo, todo lo que falta y todo lo demás».**
2. **El mapa y Orbe:**
   - cambiar el estilo del mapa, el de Orbe y el del valle;
   - rediseñar el mapa y el mundo de Orbe, «rediseña todo y adécualo mejor».
3. **Las calles:** «aún siguen habiendo demasiadas calles mal construidas y mal dibujadas». En sus capturas:
   - en la Calle 77, las cebras de un cruce en diagonal se montan unas sobre otras;
   - en la Carrera 52, la calzada sale como una mancha redonda, con andenes a pedazos y una cebra cortada.
4. **Las ciclorrutas:** «que vuelvan a hacer todas las rutas de ciclovías, ya que las del mundo 3D están cortadas y hasta se pierden», y que **vuelvan a ser verdes**.
5. **La ciudad desde los cerros.** Al subir a los barrios de las montañas, el resto de la ciudad queda escondido, y él pidió ver la ciudad desde diferentes perspectivas y panoramas. Su idea es cambiar ese vacío por:
   - fotos aéreas y panorámicas reales como base, y un puñado de ellas reconstruidas en 3D con un proceso procedural;
   - el dibujo que se carga según la cercanía, para dar la sensación de distancia;
   - un proceso que prediga cómo se verá la ciudad desde cada perspectiva.

   «Busca la forma de hacer esto realidad».
6. **Lo fiel, con imágenes reales:**
   - las estaciones del Metro y las de EnCicla;
   - el Parque Explora y el Jardín Botánico, que están mal construidos;
   - las UVA, que están bien pero les falta;
   - las universidades y los colegios, los parques y los skateparks;
   - el estadio y sus alrededores, y las zonas que se acordó hacer como son;
   - los edificios reconocidos, las casas, las bibliotecas, las tiendas y los centros comerciales;
   - las obras de arte y los museos.
7. **La vida.** «Que las personas tengan sentido y no sean zombis con piel de humanos»: también el tráfico y los vehículos. Pide:
   - la vida urbana informal de Run Scooter: los quioscos, los vendedores ambulantes y las ventas;
   - más ciclistas y más gente haciendo cosas;
   - más cosas por hacer.
8. **Los modos sin fin.** El de EnCicla no es como el de Run Scooter, y debe serlo. Lo mismo el de Run City: «no se compara en jugabilidad ni calidad a su original».
9. **Investigar todo lo que falta y todo lo que vendría aún mejor:** «tenemos un juego que aún es muy liviano, le sobra mucho espacio, así que podemos hacerlo mejor».
10. **Una auditoría de afuera.** Les pedirá a otras IA, sin contexto, una auditoría y un plan de ingeniería inversa para rehacer el mundo desde cero. Cuando llegue, el central la compara con este plan y se queda lo mejor.
11. **Lo que añadió después (12‑dic, para Claude A y Claude B, «para que se pongan de acuerdo»):**
    - **Aplanar las calles.**
    - **Los parques, fieles a su estructura.** «Aún hay muchas construcciones que están basadas en el tipo de topografía, lo cual realmente no es tan común, porque esas construcciones sí aplanan el terreno y dejan todo estable». Las canchas, las plazas, los parques, los colegios y los edificios van sobre terreno aplanado, con su muro de contención donde haga falta.
    - **Todo pasa también a EnCicla 3D y El Metro 3D,** pero sin cambiar:
      - la forma de sus mapas: el GPS (el mapa jugable sí cambia, porque es el valle);
      - sus interfaces.

      Ninguna de las dos lleva el mapa de Orbe.
    - **Solo trabajan Claude A y Claude B:** «nada de Codex, ChatGPT, Gemini o Antigravity». A lo sumo el autor los pone cuando los Claude no estén, para retomar y terminar partes. «Ya necesito juegos profesionales y terminados para darles las estocadas finales».
12. **«Así que empiecen.»** Espera los links y las APK, todo publicado y comprobado, con las opiniones y la investigación ya aplicadas.

### Las respuestas del autor a las preguntas pendientes (12‑dic)

| Pregunta | Respuesta | Qué se hace |
|---|---|---|
| **D‑12** · ¿En EnCicla 3D la bici choca con las rejas? | **Sí.** «En muchas calles angostas se queda atrapado el jugador: el personaje sigue estando en 2D y no en 3D, ahora que el mundo se intercambió, que es más grande y sin físicas; lo mismo los demás vehículos». | B1 (§ 2) |
| **M‑21** · ¿Se quedan los modos rehechos dentro de Run City? | **«Que se quede lo mejor siempre; lo demás no».** | A7 (§ 2) |
| **M‑22** · ¿Se cambia algo de las ediciones antes de Google Play? | **Sí.** | Antes de la tienda, cada logo oficial se cambia por uno propio, salvo que haya licencia. En la web siguen como hoy. |
| **Pages** · ¿La web sale de la rama `gh-pages`? | **Sí.** | § 1 |

## 1. Cómo se trabaja desde el 12‑dic

**El central es Claude A.**
- Reparte el trabajo y revisa cada PR.
- Une con la CI en verde.
- Publica la web y las APK, y entrega los links comprobados.

**El orden** va por lo que el autor ve en el celular:
1. el bloque A1 a A3 (las calles, las ciclorrutas y el mapa);
2. A4 (la ciudad desde los cerros);
3. A5 (lo fiel);
4. A6 (Orbe).

El bloque B (Claude B) va a la vez, en su rama.

**Solo Claude A y Claude B.** Lo que antes era de Codex, ChatGPT, Gemini y Antigravity se reparte entre los dos (§ 2). Si el autor pone a otra IA mientras los Claude no están, esa IA retoma la parte abierta del bloque, en su rama, y deja aviso en el buzón.

**Las ediciones reciben cada versión del mundo.** Al publicar una versión de Run City que cambie el valle, el central sube su commit en `BicicletasUno/src/3d/run-city.json` (y en El Metro 3D cuando exista), arma, prueba y publica. No cambian:
- el GPS ni las interfaces de EnCicla 3D y El Metro 3D;
- Orbe, que no va en las ediciones.

**Cada entrega:**
- termina con una versión, su APK y su web;
- trae capturas a 412 × 860 del sitio exacto, que se miran buscando lo malo;
- se informa al autor en 5 a 10 líneas.

**La regla de lo mejor (M‑21).** Cuando hay dos versiones de lo mismo, se queda la mejor y la otra se quita. La historia de git la guarda; se anota en la bitácora.

**El peso.** El autor dice que al juego le sobra espacio, así que el tope del APK sube de 60 MB a **150 MB**. Lo que se mide sigue siendo el cuadro: el presupuesto del § 3.4 del relevo del sábado y 30 fps en gama media.

**Lo que no cambia:**
- nadie sube directo a `main` ni fuerza el push;
- el motor se cambia en `motorcity/motor-v6`;
- las pruebas son honestas;
- nada de marcas ajenas en Run City;
- una sola cámara, y nada pintado en el suelo para el jugador (las cebras, los carriles y las ciclorrutas son parte de la vía, no avisos).

**El 13‑dic, el autor: sin auditorías hasta el final.** «Para evitar el sobre gasto de uso y en tiempo el trabajo que haga cada uno, ninguno de los dos lo auditará, solo se basarán en la buena sintaxis del código a fondo junto con la buena conexión de los archivos para verificar que funciona, solo habrá auditoría al final, por ende en vez de auditar, conecten inmediatamente y continúen con otro trabajo». Desde entonces:
- se verifica la sintaxis (`node pruebas/sintaxis-juego.mjs` y `node --check`), que las importaciones existan y que lo nuevo quede llamado, y las pruebas rápidas sin navegador de lo que se tocó;
- se une de inmediato y se sigue con otro trabajo;
- las capturas a 412 × 860, las corridas largas y las mediciones van a la auditoría del final.

Ese mismo día: «recuerden terminar el trabajo de los semáforos y orden de movimiento de la ciudad que no logró terminar Claude central» (§ 2.1 de `docs/RELEVO-8DIC-PENDIENTES.md`). Lo toma Claude A: desde el 13‑dic, cada cruce tiene dos fases (la bitácora del 13‑dic).

**La web.** Pages de Run-City pasa a publicar la rama `gh-pages` (la versión armada que se instala y se juega sin conexión).
- Si la API no lo deja, el autor lo cambia en *Settings → Pages → Deploy from a branch → `gh-pages` / (root)*.
- La raíz de `main` ya lleva al juego.

## 2. El plan por bloques

### Bloque A · El mundo y su dibujo (Claude A)

**A1 · Las calles bien hechas.** Se usa el método de osm2streets (A/B Street):
1. se engruesa cada vía;
2. donde las vías se solapan, se recortan;
3. con lo recortado se cierra el polígono del cruce;
4. cada vía llega a una cara del cruce.

Lo que se dibuja:
- **las cebras:** solo en esas caras, perpendiculares a la vía y del ancho de su calzada; nunca una sobre otra;
- **los andenes:** continuos, con bordillo y esquinas redondeadas;
- **los separadores verdes** y **las glorietas** con su anillo y su isla;
- **lo que hoy sale como mancha** (puntas redondas, ramales cortos y tramos de un solo punto) se limpia en la tubería, nunca a mano;
- **las calles se aplanan** (pedido del autor): la calzada va plana de lado a lado; su rasante, suave, sin lomos ni hundimientos; el cruce, a una sola altura, y el relieve se corta o se rellena debajo.

La prueba es `juego/pruebas/cruces.mjs`: ninguna cebra se cruza con otra, ninguna calzada se sale de su cruce y cada cruce queda cerrado. Se cierra con capturas en la Calle 77 y la Carrera 52, las del autor.

**A2 · Las ciclorrutas, todas y verdes.** La red se rehace en la tubería (`mundo/tuberia/valle/`) con tres fuentes:
- la red del EnCicla original, que el autor ya validó;
- la **Red Ciclista** abierta de la Alcaldía (GeoMedellín);
- y OSM: `highway=cycleway` y `cycleway=*` en las vías.

Cómo se arma:
- los tramos se encadenan en rutas continuas;
- donde la ciclorruta va por la vía, es un carril de la calzada y no una cinta encima;
- el color es el verde de EnCicla, con borde blanco, en lugar del coral de hoy.

La prueba: `ciclorrutas-continuas.mjs` comprueba además que ninguna ruta se corte más de 1 m entre tramos.

**A3 · El mapa nuevo de Run City.** Solo en Run City: EnCicla 3D y El Metro 3D conservan su GPS. El minimapa y el mapa grande pasan a ser vectoriales y de estilo propio: claros, legibles y sin pixelarse, en Orbe y en el valle. Llevan:
- las vías por jerarquía y las ciclorrutas verdes;
- el río, los verdes y las manzanas;
- los íconos de una sola familia;
- la ruta y el jugador.

**A4 · La ciudad desde los cerros** (§ 3.2). Se arma en anillos:
- **cerca,** los sectores de hoy;
- **lejos,** la ciudad hecha por manzanas en teselas de 1 km, con las torres y los emblemáticos aparte, y de noche sus luces;
- **hasta el borde del valle,** el relieve con la ortofoto abierta de Medellín encima;
- **panorámicas precalculadas** desde los miradores y los barrios altos, renderizadas en la CI con el mismo motor. Se funden con lo cargado: es la «predicción» que pidió el autor.

Se mide: desde Santo Domingo, el Picacho, Las Palmas y el Cerro Nutibara se ve el valle entero, a 30 fps en gama media.

**A5 · Lo fiel.** Cada lugar lleva una ficha con fotos reales de referencia (Wikimedia Commons, con su licencia anotada en `docs/propiedad-intelectual/`) y su modelo en `comun/modelos/`, con respaldo procedural. El orden:
1. las estaciones del Metro (elevadas de la A y la B, con escaleras y puentes), con las del cable y del tranvía;
2. el Parque Explora (sus cajas rojas y el acuario);
3. el Jardín Botánico (el Orquideorama de «flores‑árbol» de madera y el lago);
4. el estadio Atanasio Girardot y su unidad deportiva (coliseos, piscinas, velódromo y canchas);
5. la Plaza Botero con sus esculturas, el Museo de Antioquia y el Palacio de la Cultura;
6. el Parque de los Deseos, el Planetario y la Universidad de Antioquia;
7. la Biblioteca España y los demás parques biblioteca;
8. las UVA completas;
9. el MAMM, la Casa de la Memoria y los edificios del Centro (Coltejer, la Alpujarra, el Inteligente, Vásquez y Carré);
10. las universidades (Nacional, EAFIT y UPB);
11. los centros comerciales, sin marcas;
12. las estaciones de EnCicla («Las Bicis» en Run City) y los paraderos;
13. las tiendas de barrio y las casas típicas de cada zona: ladrillo a la vista en ladera, teja y balcón en Prado y Boston, fachadas pintadas en la Comuna 13.

**Los parques, con su estructura de verdad:** senderos, plazoletas, fuentes, juegos, canchas y árboles donde van.

**Todo sobre terreno aplanado.** Cada construcción (edificio, cancha, plaza, parque, colegio y UVA) va sobre su plataforma plana, con muro de contención o talud donde el relieve cae. Se hace en el craqueo y no a mano.

En Run City nada lleva nombre ni logo ajeno.

**A6 · Orbe rediseñada** (§ 3.4 del pedido del 7‑dic):
- la isla se dibuja como un todo: costa con cabos, bahías y playas, montañas, valles y ríos; nada de círculos pegados;
- hay sectores en toda la isla, no solo en la ciudad;
- un validador comprueba que se llega a cada punto;
- el mapa nuevo (A3) la muestra entera.

**A7 · Lo mejor se queda (M‑21):**
- se quitan de Run City los modos rehechos de `?edicion=` que ya tienen su original en EnCicla 3D o El Metro 3D;
- se retiran el puente de `ediciones/` y `apks-derivados.yml`;
- cada retiro va con su nota en la bitácora.

**A8 · Lo que queda de la topografía:** 1 000 vías flotando, 385 enterradas y 36 pendientes imposibles. Y el rendimiento del mundo: 30 fps en gama media.

**A9 · El arte del mundo,** hecho en código y sin marcas: texturas procedurales de fachada por tipología, adoquín, andén y cubiertas.

### Bloque B · Run Scooter en Run City y las ediciones 3D (Claude B)

**B1 · EnCicla 3D con física 3D** (D‑12). En la ciudad, el jugador y los vehículos se mueven sobre el valle con la física de Run City:
- la escala real;
- el choque que desliza contra fachadas y rejas, sin quedar atrapado en las calles angostas;
- la pendiente.

La lógica del original sigue igual: las estaciones, los préstamos, las misiones y el guardado. La prueba recorre a propósito las calles angostas del Centro y de las laderas.

**B2 · El modo sin fin como Run Scooter.** El runner de Run Scooter (`RunRunZero/src/game.js`) se lleva entero a un módulo común. Trae:
- la ciclovía de 4 carriles;
- los obstáculos con lo que piden (saltar, agacharse, rampa);
- el salto a pie (parkour);
- la velocidad que sube y el «jugo».

Con ese módulo se reemplazan «Run Scooter sobre la ciclovía real» de Run City (`juego/src/carrera.js`) y «Run EnCicla 3D» (`BicicletasUno/src/3d/carrera3d.js`). Se queda lo mejor: si el original es mejor, va el original.

**B3 · El Metro 3D** en MetroZero (§ 2.6 del relevo del sábado), con la física de B1 desde el principio.

**B4 · Todo lo de Run Scooter en el valle.** La lista exacta sale de `RunRunZero/src/` (`models.js`, `models2.js`, `game.js` y `data.js`):
- los quioscos;
- los vendedores ambulantes y sus carretas;
- la gente que trota, patina y monta en bici;
- los perros.

Se llevan a las plazas, las estaciones, los parques y las ciclovías.

**B5 · Personas con sentido** (antes de Codex):
- una rutina por hora con destinos reales;
- objetos que ofrecen acciones (la banca, sentarse; el paradero, esperar; el quiosco, comprar);
- grupos que conversan mirándose y con gestos;
- se esquivan;
- la inteligencia completa solo cerca del jugador;
- el esqueleto y las multitudes instanciadas (§ 3.4 y § 3.5 del relevo del sábado).

**B6 · El tráfico** (antes de Codex):
- lejos, en dos niveles; cerca, con física;
- los buses en sus rutas (el #157), con motos y taxis, que respetan los semáforos de dos fases;
- las horas pico;
- la meta: 40 carros y 60 personas a la vista en el Centro al mediodía.

**B7 · Los controles y la interfaz de Run City** (antes de Gemini): el § 2.5 del relevo del sábado, solo en Run City. Las interfaces de EnCicla 3D y El Metro 3D no cambian.

**B8 · Más cosas por hacer:** el calendario de Medellín, los coleccionables con su dato y los encargos de barrio, en `contenido/`.

Las hojas de personaje y los íconos, que eran de ChatGPT, los hace Claude B en código, con lo de B5 y B7.

## 3. La investigación: lo que falta y lo que vendría aún mejor

### 3.1 Los datos que se pueden usar

| Qué | De dónde | Licencia | Para qué |
|---|---|---|---|
| Ortofoto de Medellín (agosto de 2021, 8 cm) | Banco de Imágenes de GeoMedellín | **Abierta:** uso, adaptación y redistribución libres, citando «Medellín (Colombia)», la fecha y el enlace. La de noviembre de 2024 todavía no se puede descargar | A4 (lo lejano) y A5 (referencia) |
| Red Ciclista | Catálogo geográfico de la Alcaldía (GeoMedellín) | Dato abierto | A2 |
| «Ciclorrutas Municipio de Medellín» (GeoJSON, 2023) | datos.gov.co (`cjwb-svuw`) | Sin licencia escrita: solo como cotejo | A2 |
| Rejas, portones y entradas (`barrier`, `gate`, `entrance`) | OpenStreetMap | ODbL | A1 y los cerramientos |
| Fotos de referencia de los lugares | Wikimedia Commons | La de cada foto: se modela desde ella y no se pega en el juego salvo que sea CC0 o CC BY | A5 y D2 |
| Fuera de Medellín (Bello, Itagüí, Envigado, Sabaneta, La Estrella, Caldas y el norte) | Sentinel‑2 de Copernicus (10 m) | Libre | A4, de respaldo |

### 3.2 La ciudad desde los cerros: cómo se hace

- **Lo cercano en 3D y lo lejano en imagen.** Es la idea clásica de Sillion, Drettakis y Bodelet (Eurographics 1997): un modelo local en 3D y lo lejano como impostores, que sirven para las siluetas de la ciudad y los cerros.
- **El impostor falla si uno se aleja del punto desde donde se hizo:** salen huecos y la imagen se estira.
  - Por eso va una rejilla de puntos de vista (los miradores, los barrios altos y cada 500 m en las laderas) y un fundido entre los dos más cercanos.
  - Los edificios que sobresalen de su manzana (las torres y los emblemáticos) van aparte, como en Chang et al., para que la silueta no se pierda.
- **La «predicción» del autor:**
  - las panorámicas se renderizan en la CI, con el mismo motor y la ciudad completa, desde cada punto de la rejilla;
  - se guardan como imágenes livianas y el juego elige la más cercana.
  - Las fotos aéreas reales entran por la ortofoto (abierta) sobre el relieve lejano.
  - Las panorámicas reales de Commons sirven para comprobar que lo precalculado se parece a la ciudad.
- **El presupuesto:**
  - teselas lejanas de 1 km con una sola malla cada una;
  - ortofoto en JPEG de 512 px por tesela: el valle cabe en unos 20 a 30 MB.

### 3.3 Las calles: cómo se arman bien

- **El método de osm2streets** (A/B Street): se preprocesa OSM en ejes de vía, se engruesa cada vía, se recorta donde se solapa con las otras y se arma el polígono del cruce. Esa misma división dice dónde paran los vehículos y dónde va la cebra.
- **Lo que pinta mal hoy:**
  - cada tramo se dibuja como una cinta encima de las demás, y el cruce no existe como pieza;
  - las cebras se ponen a una distancia fija del nodo (`_cebras`), sin mirar la forma del cruce.

### 3.4 La vida: lo que la hace creíble

- **Rutina más objetos que ofrecen acciones** (el modelo de los «objetos inteligentes» de The Sims): nadie camina sin rumbo, cada quien va a algo.
- **Grupos que conversan:** se paran en círculo, se miran y gesticulan por turnos.
- **La vida informal de Medellín:**
  - la chaza de dulces y cigarrillos;
  - el carrito de tinto;
  - la carreta de frutas;
  - el vendedor de minutos;
  - el lustrabotas del Parque Berrío;
  - el de los helados con su campana;
  - el de los mangos biches con sal y limón;
  - el silletero en agosto.
- **El sonido por zonas:** el pregón del vendedor, la música de la tienda y el pito del bus.

### 3.5 Lo que vendría aún mejor (ideas para el autor)

**El calendario vivo:**
- en diciembre, los alumbrados del río y de los parques;
- los domingos, la ciclovía con carriles cerrados y mucha gente;
- los días de partido, el Atanasio lleno, con camisetas en las vías;
- la Feria de las Flores, con el desfile de silleteros.

**Más vida en la ciudad:**
- el Metro con gente adentro, que se ve pasar desde los cerros, y las cabinas del cable que se ven de lejos;
- la lluvia de la tarde, que vacía las calles y llena los paraderos.

**Barrios con su razón de ir:** el skatepark, el mercado, el mirador, la cancha con partido y la estación con quien da encargos.

**Los domicilios en moto, en bici y a pie,** como un oficio más.

## 4. El reparto con sus prompts

### Claude B (ayuda a Claude A)

> Eres Claude B. Claude A es el central desde el 12‑dic y lleva el proyecto. Solo trabajan ustedes dos. Lee `Run-City/docs/PEDIDO-DEL-AUTOR-12DIC.md` (manda sobre todo) y haz el bloque B, en este orden, cada parte en su rama y con su PR:
> 1. **B1:** EnCicla 3D con la física 3D de Run City. La bici y los vehículos chocan y deslizan contra fachadas y rejas, no se quedan atrapados en las calles angostas y van a la escala del valle. La lógica, el GPS y las interfaces del original no cambian.
> 2. **B2:** el modo sin fin como el de Run Scooter, en un módulo común. Reemplaza `juego/src/carrera.js` y `BicicletasUno/src/3d/carrera3d.js`.
> 3. **B3:** El Metro 3D en MetroZero (§ 2.6 del relevo del sábado), con la física de B1, su GPS y su interfaz.
> 4. **B4 a B8:** lo de Run Scooter en el valle, las personas con sentido, el tráfico, los controles de Run City y más cosas por hacer.
>
> Cada entrega:
> - pruebas honestas en verde;
> - capturas a 412 × 860 mirando lo malo;
> - una entrada en la bitácora y un aviso en el buzón para Claude A, que revisa, une y publica.
>
> No toques `juego/src/mundo.js` ni `juego/src/calzadas.js` sin avisar en el buzón: Claude A rehace ahí las calles, el terreno aplanado y las ciclorrutas (A1, A2 y A5).

### Si el autor pone a otra IA mientras los Claude no están

> Lee `Run-City/docs/PEDIDO-DEL-AUTOR-12DIC.md` y el buzón (`coord/buzon/`). Retoma solo la parte abierta del bloque que te indique el autor, en tu rama y con tu PR, sin tocar lo de los demás. Deja un aviso en el buzón para Claude A.

## 5. Lo que se entrega al autor

Cada bloque cierra con:
- **los links:** Run City (`https://juanfeliperico369-stack.github.io/Run-City/`), EnCicla 3D (`…/BicicletasUno/3d/`) y, cuando exista, El Metro 3D (`…/MetroZero/3d/`);
- **las APK,** cada una en la release de su repositorio y con su propia versión;
- **un informe** de 5 a 10 líneas, con lo que cambió, cómo se probó y lo que falta.

— Claude A, central desde el 12‑dic
