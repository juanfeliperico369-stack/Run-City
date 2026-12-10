# La próxima revolución · investigación y relevo para el sábado 12‑dic‑2026

> **Quién lo escribe:** el Claude central, en la noche del miércoles 9‑dic, con poco uso disponible.
> **Para quién:** todas las IA que trabajen el sábado, incluido el Claude central que siga.
> **Cómo se lee:** primero el § 0 (lo que pidió el autor) y el § 2 (lo urgente). Después el reparto y los prompts (§ 4). La investigación (§ 3) es la base de la próxima revolución.
> **Qué manda:** este relevo manda sobre `RELEVO-10DIC.md` donde choquen. `PEDIDO-DEL-AUTOR-7DIC.md` sigue mandando sobre todo.

## 0. Lo que pidió el autor (9‑dic, noche, en sus palabras resumidas)
1. **«Se siente mal».**
   - El estilo de los controles no ayuda.
   - Las ciclorrutas salen **cortadas**.
   - **La estación sigue en la cancha**, y la cancha **no está bien construida**.
   - Las zonas deportivas, los colegios, las universidades y lugares así **no son abiertos** como se ven en el juego: tienen **vallas alrededor, puertas, zonas de seguridad y un perímetro** donde operan.
2. **Acomodar y pulir todo**, y entregar **todos los links y las APK como deben ser**.
3. **Las versiones profesionales, pulidas y originales de EnCicla y El Metro**, con el cambio al 3D: el juego original entero, con su mapa jugable en el valle 3D.
4. Después, **una investigación ardua para la próxima revolución**, que hacen **las demás IA el sábado**:
   - **qué hace a un juego jugable, intuitivo y atractivo:** la estética, la estructura de los botones, las mecánicas, las funciones y las interfaces;
   - **filtros nuevos** con más detalle;
   - **optimizar y simplificar la memoria** para un mundo más denso en gente, tráfico y todo lo demás;
   - **un mundo vivo, lleno de cosas por hacer** más allá de la historia;
   - **personajes y habitantes mucho mejor hechos:** con esqueleto, peso realista y movimiento fluido, también en los vehículos y en las habilidades (los skateparks para hacer trucos y el parkour), con mejores animaciones.

> **La frase que resume la meta** (del autor): Run Scooter tiene un centro y un objetivo claros; el mundo abierto tiene una periferia enorme y vacía. **La periferia no se arregla quitando mundo: se llena de objetivos, de color y de vida**, hasta que ya no se sienta periferia.

## 1. Dónde quedó cada cosa (cierre del 9‑dic)

| Qué | Estado | Dónde |
|---|---|---|
| **EnCicla 3D** | **Hecha y probada.** Rama `ccr-4f6eeea5-yulqk1` de BicicletasUno, con PR a `main`. Al unirse se publica sola en `/3d/`. | Repo `BicicletasUno` |
| **El Metro 3D** | **Falta.** Se hace igual que EnCicla 3D, en su repositorio. | Repo `MetroZero` (§ 2.6) |
| Las ediciones viejas de Run City (`ediciones/`, `apks-derivados.yml`) | **Se retiran.** El autor rechazó el puente (el personaje 2D con el mundo 3D encima). | Repo `run-city` |
| Lo que el autor vio mal en el valle | **Falta:** ciclorrutas, cancha, estación sobre cancha y cerramientos. | Repo `run-city` (§ 2) |

### Cómo es EnCicla 3D (el molde para El Metro 3D)
**Es el juego original entero, byte a byte, con una capa 3D.**
- La prueba `tests/encicla3d.mjs` lo comprueba: compara el código del juego con el de Juega EnCicla y exige que lo único nuevo sea el módulo `e3d/encicla3d.js`.

**La capa 3D vive en `src/3d/` y se engancha por los mismos puntos por donde el original cambiaba de vista:**
- `Game.draw`: cada cuadro empieza sin capa 3D, y si nadie la pide, el valle se esconde.
- `Ride.render`: en la ciudad no se dibuja el mapa 2D.
- `View.present`: con la capa 3D encendida, el lienzo del juego queda transparente.
- `Ride.renderTop`: aquí se dibuja el cuadro 3D.
- `Ride.w2s` y `Ride.s2w`: pasan del mapa a la pantalla con la cámara 3D.
- `Game.stop` y `Game.finish`: esconden el valle al salir.

**Los archivos de `src/3d/`:**

| Archivo | Qué hace |
|---|---|
| `mundo3d.js` | El valle de Run City (`MundoOrbe`), con el acabado, la niebla y el cielo. |
| `camara.js` | La cámara única de EnCicla, puesta desde arriba con 38° de inclinación. Con el pellizco se acerca e inclina hasta casi la tercera persona. |
| `actores.js` | Todo lo que se mueve, en 3D: tú (con tu ropa de «Mi ciclista» y tu bici), los carros, la gente, las estaciones con sus bicis, los semáforos, los trenes, el tranvía, el Metroplús y las cabinas. |
| `carrera3d.js` | Las dos carreras de las ciclorrutas (Run EnCicla 3D y la Carrera de la ciclorruta) por la ciclorruta de verdad, con la cámara detrás y obstáculos 3D. |

**El mundo y la construcción:**
- **El mundo** se toma de Run City en un commit fijo: `src/3d/run-city.json`.
- **La construcción la hace `tools/build-3d.mjs`:**
  - copia solo la clausura de módulos que se usa;
  - comprueba que Run City esté en ese commit;
  - pone el título, el ícono de EnCicla (el de su APK) y un service worker propio.
- **Para traer un mundo nuevo:**
  1. cambia el commit en `run-city.json`;
  2. corre `node tools/build.js && node tools/build-3d.mjs && node tests/encicla3d.mjs`.

**La publicación:**
- `publicar.yml` construye y prueba `/3d/` junto con la página.
- `android-3d.yml` saca la APK «EnCicla 3D»:
  - id `com.juanfeliperico.juegaencicla3d`;
  - se instala al lado de Juega EnCicla;
  - `tools/app-3d.mjs` copia `app/` sin llaves.

## 2. Lo urgente: lo que el autor vio mal (antes de cualquier revolución)
**Todo se arregla en `run-city`, que es el valle de las tres ediciones.**
1. Se une a su `main` con PR.
2. Se sube el commit fijo en `BicicletasUno/src/3d/run-city.json`.
3. Se publica de nuevo.

**Antes de cerrar, mira las capturas de verdad.** El autor reclamó con razón: «mucho menos analizas las imágenes». Cada arreglo se cierra con capturas a 412 × 860 del sitio exacto, y quien arregla las mira buscando lo malo, no lo bueno.

### 2.0 Lo que ya quedó hecho (el Claude central, 9‑dic en la noche): no se repite
| § | Estado | Qué se hizo | Prueba |
|---|---|---|---|
| 2.1 | **Hecho** | La causa no era el encadenado: el relieve (triángulos de 10 m) se asomaba **entre los puntos** de las cintas, que iban rectas. `_aNivel` sube cada cinta a nivel 0 hasta 3 cm sobre el relieve (en el eje, a media cinta y en los bordes, con la dirección del tramo que llega, la del que sale y la de en medio), y `enLaMalla` le pone un vértice en cada arista de la malla. Sube 1,5 m como mucho y en rampa, y cada punta llega a la altura de su cruce (`_alzaNodo`, sin escalones). Los túneles, deprimidos y puentes no se tocan. El relieve tapaba el 16,0 % del largo de las vías, el 18,8 % de los senderos y el 26,0 % de las ciclovías; ahora, el 1,34 %, el 0,77 % y el 3,55 %. Lo que queda tapado son cortes o túneles que los datos no marcan: es del § 3.1, que talla el relieve bajo la vía. Los cruces (`_hNodo`), las cebras, las calzadas y los andenes siguen la misma cinta | `juego/pruebas/ciclorrutas-continuas.mjs` |
| 2.2 | **Hecho para EnCicla 3D** | `mundo.sumarEstorbos(lista)`. EnCicla 3D le pasa sus 133 estaciones (`JE.map.stations`) al abrir el mundo (`src/3d/encicla3d.js` → `src/3d/mundo3d.js`). La cancha auxiliar del Cincuentenario se corre y se achica, y la estación de Parque Explora queda afuera | `canchas-estorbos.mjs` § 4 |
| 2.3 | **En parte** | El piso y las líneas de la cancha se arman en celdas de 4 m o menos: con el mundo curvo, el cuadrilátero grande se hundía y se veía beige por la mitad | Falta lo de la tabla: la malla de rombos semitransparente con su puerta, las graderías y las tres capturas |
| 2.4 | **Hecho lo básico** | `_cerramiento` en `juego/src/mundo.js`, para colegios, universidades y hospitales, cementerios y unidades deportivas (por su nombre):<br>- la reja de varillas sobre un muro bajo (en el cementerio, un muro entero), detrás del andén, con un poste cada 3 m o menos;<br>- el portón hacia la vía más ancha, entre dos pilares, con su hoja corrida y la caseta de la portería;<br>- la talanquera en la universidad y el hospital, y la señal de zona escolar en el colegio;<br>- es una pared para la física (`rejBaranda`, de su alto), salvo en el portón;<br>- la reja se abre donde entra una vía o un sendero y no pisa edificios ni el borde del sector;<br>- `s.portones` guarda dónde está cada portón;<br>- pesa unos 15 triángulos por metro. | `juego/pruebas/cerramientos.mjs`: 938 de 1 068 lotes cerrados y 154 km de reja |
| (CI) | **Hecho** | **Sobre el tablero se sigue en el puente.** La punta redonda de una cinta tendida en la orilla tapaba el tablero hasta 0,87 m sobre el río. La regla del agua frenaba en seco, y el piloto de la racha se quedaba quieto en el puente del Eje Editorial de Orbe (también en `main`). `superficie` da `puente` si hay tablero bajo los pies a 1 m (`PUENTE_TAPADO`) o menos | `juego/pruebas/puente-sobre-agua.mjs`; en Orbe, 0 de los 722 puntos de tablero sobre el agua que fallaban |

**Lo que sigue de § 2.2 y § 2.4:**
- **Más estorbos:** las estaciones de «Las Bicis» en Run City, y las de El Metro 3D y sus paraderos.
- **Las puertas con horario y el vigilante** que saluda o pide que te bajes de la bici.
- **Los reductores** de la zona escolar.
- **Más lotes por cerrar:** las unidades residenciales cerradas, la industria, las bodegas y los parqueaderos con talanquera.
- **Los datos de OSM.** `barrier`, `gate` y `entrance` no vienen en los sectores; hay que traerlos por la tubería (`mundo/tuberia/valle/`).
- **En EnCicla 3D, la bici atraviesa las rejas.** El jugador se mueve con la física 2D del original, y las rejas solo están en el 3D. Hay que decidir con el autor si la bici choca con ellas, porque eso toca el juego original. Está en `docs/PREGUNTAS-PENDIENTES.md`.

### 2.1 Las ciclorrutas cortadas
- **Qué se ve:** junto al Parque Berrío y en Carabobo, la banda de la ciclorruta termina en serrucho y aparece a pedazos.
- **Dónde mirar:** el dibujo de las bandas de la calzada (`juego/src/calzadas.js` y `juego/src/bordes.js`).
- **Qué sospechar:**
  1. tramos que no se unen en los vértices (falta la unión redondeada o en cuña);
  2. cortes en el borde de cada sector;
  3. tramos cortos de Overture/OSM que no se encadenan antes de dibujar.
- **Cómo se arregla:** encadenar los tramos por sus extremos (tolerancia de 1 m) antes de extruir la banda, con uniones redondeadas. En los bordes de sector, el tramo se dibuja entero en el sector que tiene su punto medio.
- **Prueba nueva:** `juego/pruebas/ciclorrutas-continuas.mjs`. Recorre cada ciclorruta del valle y exige que no haya saltos de más de 0,5 m entre los cuadriláteros de la banda.
- **Mirada:** Berrío, Carabobo, la Avenida Oriental y la ciclorruta del río.

### 2.2 La estación sobre la cancha
- **Qué se ve:** la estación de EnCicla de Parque Explora queda encima de una cancha. La estación es real; la cancha viene de un dato dudoso.
- **La regla** (skill `run-city-estilo-e-interfaz` § 4b): **lo real manda y lo dudoso se acomoda**. La cancha se corre; si no cabe, se achica; y si ni así, no se pone y deja su lugar limpio.
- **Cómo:**
  1. `acomodarCancha` en `juego/src/mundo.js` ya esquiva el viaducto, los rieles y las estaciones del Metro (`_estorbosDeCanchas`).
  2. Hay que **sumarle los estorbos de fuera**: un `mundo.estorbos(lista)` que las ediciones llamen antes de armar los sectores, con las estaciones de EnCicla y los paraderos o estaciones de El Metro.
  3. En Run City también estorban sus propias estaciones de «Las Bicis».
  4. EnCicla 3D se lo pasa en `src/3d/mundo3d.js`, al abrir el mundo, con `JE.map.stations`.
- **Prueba:** ampliar `juego/pruebas/canchas-estorbos.mjs`: ninguna cancha a menos de 3 m de una estación de EnCicla.

### 2.3 La cancha bien construida
**Cómo es una cancha de Medellín.** Hay tres clases:

| Clase | Superficie | Lo que lleva |
|---|---|---|
| Placa polideportiva | Concreto pintado (azul, verde o rojo ladrillo) con líneas blancas y amarillas | Tableros de baloncesto y arcos de microfútbol en la misma placa |
| Cancha de fútbol | Grama sintética verde con líneas blancas | Arcos con red |
| Cancha de arena | Arena | — |

**Y alrededor, siempre:**
- **malla eslabonada** de 3 a 4 m, en tubo galvanizado;
- **una puerta** en la malla;
- **reflectores** en postes;
- muchas veces una gradería de concreto o bancas.

**En ladera:**
- una **terraza plana con muro de contención** (no un talud verde escalonado);
- la escalera de acceso;
- la malla sobre el muro.

**Dónde:** los modelos de la cancha en `comun/modelos/ciudad.js` y las terrazas en `juego/src/mundo.js` (el trabajo del 9‑dic, #74).

**Cómo se arma:**
1. La superficie y las líneas son **parte de la cancha**, modelada como una pieza: es la cancha, no un aviso pintado en el suelo.
2. Los arcos, los tableros, la malla con su puerta y los reflectores van instanciados (pocas llamadas).
3. La malla es un panel semitransparente de rombos, con textura procedural, y tapa como pared.

**Prueba:** `juego/pruebas/modelos.mjs`, más una captura de cerca y desde arriba en tres canchas reales:
- una placa de barrio en ladera;
- una de grama sintética;
- la del Parque de los Deseos o similar.

### 2.4 Los cerramientos: vallas, puertas, porterías y perímetros
**Qué pidió el autor:** colegios, universidades, unidades deportivas y lugares así no son abiertos. Tienen **vallas, puertas, zonas de seguridad y el perímetro en que operan**.

**Qué se cierra y cómo, en Medellín:**

| Lugar | Cerramiento | Entrada |
|---|---|---|
| Colegio y escuela | Reja metálica de 2,2 a 2,8 m sobre muro bajo, pintada (verde, azul o blanca) | Portón y portería con caseta |
| Universidad (UdeA, Nacional, EAFIT, UPB…) | Muro o reja alta | Porterías con talanquera y torniquetes; vigilancia |
| Unidad deportiva (Atanasio Girardot, Belén…) | Malla o reja | Entradas por horario |
| Cancha de barrio | Malla eslabonada | Puerta |
| Unidad residencial cerrada (muy de Medellín) | Reja o muro | Portería con vigilante y talanquera del parqueadero |
| Hospital, clínica, estación de policía, industria y bodega | Muro o reja | Portería |
| Centro comercial y parqueadero | — | Talanquera, garita y entradas peatonales |
| Cementerio | Muro | Portón |
| Parque | Casi siempre **abierto**: **no** se cierra si es un parque público abierto | — |

**De dónde salen los datos:**
1. **OSM** tiene `barrier=fence | wall | gate | lift_gate`, `entrance=*` y `access=*`. Si los sectores del valle los traen, se usan tal cual.
2. **Si no:** el perímetro del polígono del uso (`amenity=school | university`, `leisure=sports_centre | pitch`, `landuse=residential` con `name` de unidad), metido 0,5 m hacia adentro.
3. **La puerta va donde el perímetro toca el andén o la vía más cercana**, la de más jerarquía. Mira a la calle.
4. **Los escaneos de `herramientas/escanear-valle.mjs`** dicen qué hay. Si falta el dato, **se anota en `docs/PREGUNTAS-PENDIENTES.md`** y se hace lo genérico.

**Cómo se juega:**
- **El cerramiento es una pared para la física.** No se atraviesa: se entra por la puerta.
- **Las puertas tienen horario,** por ejemplo de 6 a. m. a 10 p. m. en colegios y unidades deportivas; las universidades, según el día.
- **Un vigilante en la portería** saluda, o pide que te bajes de la bici, como en la vida real.
- **La zona de seguridad** (el andén frente al colegio) tiene reductores y señales reales.
- **Nada se pinta en el suelo para el jugador.**

**Rendimiento:** postes y paneles instanciados por tipo de reja. Se hace una sola malla por sector y tipo, y lo lejano no se arma.

**Prueba:** `juego/pruebas/cerramientos.mjs`.
- Todo colegio, universidad y unidad deportiva de los datos tiene perímetro cerrado y al menos una puerta.
- Ninguna puerta da a un muro o a un edificio.
- Ningún cerramiento corta una vía, una ciclorruta ni el viaducto.

### 2.5 Los controles (el autor: «el estilo de los controles tampoco ayuda»)
**Esto es el arreglo de ahora; la investigación grande está en el § 3.2.**
- **El joystick flotante a la izquierda:** aparece donde se apoya el pulgar y es translúcido. Se puede pasar a la derecha en los ajustes de Controles.
- **A la derecha, en arco y al alcance del pulgar:**
  - un botón principal **contextual**, que dice lo que hace aquí (Prestar, Devolver, Subir, Bajar, Timbre, Saltar);
  - a lo sumo dos o tres botones más.
- **Una sola familia de íconos:** el mismo trazo, el mismo grosor y el mismo círculo translúcido, de 56 a 64 px. Hoy se mezclan emojis, letras y dibujos.
- **La barra de cámara** (×1, 🎥, 📷, ⬆, 🧭) **se recoge en un solo botón** que abre la fila. Así no ocupa medio borde izquierdo.
- **Todo cambio se ve en el momento,** con la vibración corta del Android (`navigator.vibrate`, si hay) al tocar.
- **Dónde:**
  - en el original, `BicicletasUno` (`src/js/88-camara.js`, `style.css` y los botones de `#actBar`), para que el original y su edición 3D nunca se separen;
  - en El Metro, `MetroZero`.
- **No se rompe el guardado:** lo nuevo va en `settings` con valores por defecto.

### 2.6 El Metro 3D, en MetroZero, como EnCicla 3D
**El molde es `BicicletasUno/src/3d/`, que se copia y se adapta.**
- **El mapa jugable de El Metro** es la ciudad cenital de **Ciudad Libre** (`src/js/36-libre.js`) y del **Bus** (`38-bus.js`), sobre la simulación de `35-ciudad.js`, con su 3D propio en WebGL 1 (`22-gl.js`) y el cenital de `97d-cenital.js`.
- **La capa 3D intercepta el dibujo de esos dos modos** y pone el valle de Run City debajo, con todo lo que se mueve en 3D:
  - tú, a pie o en bici, moto, taxi, camioneta, alimentador o articulado;
  - el tráfico, la gente y los semáforos de 32 s;
  - los trenes de las líneas A y B, el tranvía, el Metroplús, los alimentadores y las cabinas de los cables, con sus paradas.
- **Los demás modos siguen como son,** con sus vistas propias: la cabina, el volante, la red, el álbum, los minijuegos y la operación.
- **Coordenadas:** El Metro guarda su mapa en metros: X al este y Z al sur (`22-gl.js`). Hay que medir el origen contra el valle con tres puntos conocidos: el Parque Berrío, la estación Niquía y la estación La Estrella. Después se escribe `aValle(x, z)` y su prueba.
- **Lo que se reutiliza tal cual** de `BicicletasUno/src/3d/`:
  - `mundo3d.js` y `camara.js`, con otro foco y otro giro;
  - la estructura de `actores.js`;
  - `tools/build-3d.mjs`, con las rutas de MetroZero: el índice es `dist/index.html` y el ícono es el de `android/`;
  - la prueba;
  - los dos flujos (`publicar` y la APK).
- **Dónde se publica:**
  - en las Pages de `MetroZero` (`/MetroZero/3d/`);
  - el `/metro/` que vive en las Pages de BicicletasUno no se toca;
  - el título es «El Metro 3D», con el ícono de El Metro;
  - la APK con id `…elmetro3d` (mira el id de `android/app/build.gradle*`).
- **Prueba honesta:**
  - entra por sus botones;
  - el código del juego es byte a byte el de El Metro;
  - nada 2D encima del jugador;
  - sin «Orbe» ni «Run City» a la vista;
  - guardado `elmetro.v1`;
  - `node tools/test.mjs 100` en verde.

## 3. La investigación: cómo hacer el juego jugable, intuitivo y atractivo
**Es la base para la próxima revolución.** Cada apartado dice qué hacer y cómo medirlo. Las fuentes son conocidas y se pueden consultar.

### 3.1 Centro y periferia: llenar el mundo, no achicarlo
**El problema.** En Run Scooter siempre hay un objetivo al frente: el centro manda y la periferia es decorado. En el valle abierto la periferia es enorme y vacía. Quien juega no sabe qué hacer y el mundo se siente muerto.

**La meta: densidad de cosas con sentido.**

**1. Algo interesante cada 20 a 40 segundos de recorrido**, a la vista o al alcance.
- Así lo hacen los mundos abiertos que funcionan:
  - **GTA**, con sus actividades a los lados;
  - **Breath of the Wild**, con la regla del triángulo: el relieve esconde y revela, y la torre o el santuario siempre asoman;
  - **Spider‑Man (Insomniac)**, con delitos y coleccionables repartidos por la ciudad.
- **Se mide** con la herramienta de escaneo: los puntos de interés por km² de cada comuna. La meta es de 20 a 40 en lo urbano.

**2. Tres capas de objetivos:**

| Capa | Qué trae |
|---|---|
| **La historia** | La trama de cada juego. |
| **Lo secundario** | Los oficios, los encargos de los vecinos, las misiones de barrio, los torneos en las canchas y los domicilios. |
| **Lo pequeño y espontáneo** | «Llega antes de que cambie el semáforo»; «salta este andén»; la foto del día; los murales por descubrir; las palomas; un perro que se escapa; un vendedor al que se le riega la fruta. |

**3. El mundo avisa qué hacer**, con señales que se ven en el mundo:
- luces, gente que llama, humo de un asado, música;
- ícono en el minimapa.
- **Nunca rayas en el suelo.**

**4. Cada barrio es un centro con su razón de ir:**
- un skatepark;
- un mercado;
- un mirador;
- una estación con quien da misiones;
- una cancha con partido.

**5. Sistemas sencillos que se cruzan.**
- El tráfico, los semáforos, la gente, el clima, la hora y los eventos se cruzan y crean historias sin escribirlas.
- Un aguacero vacía las calles y llena los paraderos.
- Un partido en el Atanasio llena las vías de camisetas.

**6. Lo que se gana se ve en el mundo:** vehículos, trucos, ropa, la reputación del barrio y el mapa completado por comuna.

**7. Partidas de 3 a 8 minutos.** En el celular siempre hay algo que se termina en una sentada.

### 3.2 Controles e interfaz en el celular (la estructura de los botones)
**1. Las zonas del pulgar.**
- La mitad izquierda es para moverse (joystick flotante).
- La mitad derecha es para actuar: de 1 a 3 botones fijos y **uno contextual**.
- Lo que se usa poco va en un menú.
- El centro es del juego.

**2. Jerarquía.**
- Primero, lo que se usa jugando: la misión, la velocidad y la hora.
- Después, lo secundario.
- Cifras tabulares y el HUD en las esquinas, translúcido (skill `run-city-estilo-e-interfaz` § 3).

**3. Una familia de íconos y una sola forma de botón.**
- Hoy se mezclan emojis, letras y dibujos: se ve armado a pedazos.
- Un set propio de íconos de trazo (SVG en línea, sin librerías), del mismo grosor, en círculos translúcidos de 56 a 64 px.
- El texto solo la primera vez; después, solo el ícono.

**4. «Jugo» (*juice*): cada acción responde al instante con un golpe, un sonido, una vibración corta y una cifra.**
- Referencias:
  - *Juice it or lose it* (Jonasson y Purho, GDC Europe 2012);
  - *The Art of Screenshake* (Jan Willem Nijman, Vlambeer, 2013).
- Ya está en la skill `run-city-arcade`; se lleva a todos los modos.

**5. Enseñar jugando.**
- Los primeros 60 segundos enseñan moverse, la acción principal y el primer objetivo, sin muros de texto.
- Un dedo animado solo cuando hace falta (ya existe «Arrastra»).

**6. Accesibilidad** según *Game Accessibility Guidelines* (gameaccessibilityguidelines.com):
- contraste AA;
- movimiento reducido;
- el lado del joystick a elegir;
- el tamaño de los botones;
- subtítulos.

**7. Patrones de referencia:**
- **Game UI Database** (gameuidatabase.com), para comparar menús, HUD y ajustes de juegos reales;
- **GTA Chinatown Wars (iOS)**, la referencia del autor para la cámara;
- **Pokémon GO**, por su minimalismo;
- **Alto’s Odyssey** y **Skate City**, por sus gestos.

### 3.3 Estética y filtros: más detalle sin pesar
**Se conserva el acabado híbrido:** la tinta, el color de tarde y la viñeta. Se le suma:

| Técnica | Por qué |
|---|---|
| **Degradado por vértice** (más claro arriba, más oscuro abajo) | Hace de oclusión ambiental gratis. |
| **Luz de hemisferio más un sol** | La sombra real solo cerca del jugador (un mapa de sombra que lo sigue); la gente lejana lleva una sombra de mancha suave, que es la sombra del modelo, no un aviso. |
| **Gradación de color por hora** (una tabla 3D de 16³) | Amanecer, mediodía, tarde y noche con carácter. Cuesta una consulta de textura. |
| **Resplandor solo en lo emisivo**, a media resolución | Postes, avisos, ventanas de noche y la luz de los cables. |
| **Luz de borde en los personajes** | Se leen sobre cualquier fondo, como en los juegos cenitales. |
| **Detalle por *shader*** en vez de geometría | Las ventanas de los edificios, el ladrillo, el revoque y las manchas de humedad, con ruido procedural y sin texturas grandes. |
| **Piezas sueltas instanciadas que dan Medellín** | Rejas de ventana, balcones, tiendas con toldo, motos parqueadas, vendedores, canecas, bancas, kioscos, murales y guayacanes. |

**Se mide con el benchmark de rendimiento.** Ningún filtro entra si sube el p95 del cuadro por encima del presupuesto del § 3.4.

### 3.4 Memoria y densidad: más gente y más tráfico en el mismo celular
**1. Presupuesto** en un celular de referencia (Android 7 con WebView 119, iPhone 8):

| Medida | Límite |
|---|---|
| Llamadas de dibujo | 150 o menos |
| Triángulos a la vista | 300 000 o menos |
| Memoria de JS | 150 MB o menos |
| Memoria gráfica | 200 MB o menos |
| Cuadro | 16,7 ms (p95 de 25 ms o menos) |

**2. Multitudes animadas en la GPU.** Las animaciones se horneadan en una textura: VAT (*vertex animation textures*) o los huesos en textura.
- Cada arquetipo de persona es **una** malla instanciada.
- Cada instancia lleva su fase y su clip.
- Son miles de personas animadas en pocas llamadas.

**3. Niveles de detalle (LOD) para la gente:**

| Distancia | Cómo se dibuja |
|---|---|
| Hasta 40 m | Personajes con esqueleto completo, unos 12 |
| De 40 a 150 m | VAT instanciado |
| Más de 150 m | Nada, o puntos e impostores |

**4. El tráfico en dos niveles.**
- **Lejos:** posiciones 1D sobre el grafo de carriles, sin física y barato.
- **Cerca:** física completa.
- Aparecen y desaparecen en un anillo alrededor del jugador, fuera de cuadro (nada aparece de golpe a la vista).
- Una semilla por sector, para que la ciudad se sienta la misma al volver.

**5. Menos basura de memoria:**
- arreglos tipados y estructura de arreglos (SoA) para lo que se mueve;
- *pools* de geometría y de objetos;
- nada de objetos nuevos por cuadro.

**6. Un *Web Worker*** para leer los sectores, armar su geometría y buscar rutas. `OffscreenCanvas` si existe, con respaldo de 20 líneas o menos.

**7. Los sectores** ya van en formato compacto (formato 2):
- cuantizar a Int16 con deltas;
- leerlos como `ArrayBuffer`;
- soltar lo lejano (ya está desde la 0.21.1).

### 3.5 Personajes y habitantes con esqueleto (el salto gráfico)
**Hoy:** `comun/modelos/personaje.js` es un cuerpo de piezas rígidas (cajas y cilindros) con poses procedurales. Es liviano, pero tieso.

**La meta:** mallas con piel (`THREE.SkinnedMesh`) y un **esqueleto humano estándar**.
- De 20 a 25 huesos, con nombres al estilo Mixamo para poder pasar animaciones de uno a otro.
- De 1 000 a 2 000 triángulos por personaje.
- **Una sola textura de paleta**, para que la ropa cambie por color, sin materiales nuevos. Así se combinan las 20 tipologías y las 20 personalidades.

**De dónde salen (la licencia manda, y se anota en `docs/propiedad-intelectual/`):**

| Opción | Qué es | Cuándo |
|---|---|---|
| **A · Lo propio** (preferida) | El esqueleto y la piel se arman en código, desde primitivas, con pesos por hueso. No hay archivos de terceros y la autoría es del proyecto. | Por defecto. |
| **B · Paquetes CC0** | Quaternius («Ultimate Animated Character Pack», «Universal Animation Library») y Kenney («Animated Characters»): libres para todo. | Si la A no alcanza la calidad. |
| **C · Mixamo** (Adobe) | Sirve dentro de un juego, pero **no** se pueden redistribuir sus archivos sueltos y pide cuenta. | Mejor no. |

**El formato:** glTF (`.glb`) cargado con el `GLTFLoader` de three.js, guardado en `motor/vendor` como el resto de three.js. Sin internet y sin compresión que pida decodificadores grandes.

**Las animaciones:**
- **Mezclas por rapidez:** quieto, caminar y correr.
- **El pedaleo atado a la rapidez real** (la cadencia), para que los pies no patinen.
- **El patín:** empujar y tallar.
- **Los trucos y el parkour:** § 3.6.
- **Las caídas:** un ragdoll liviano que se mezcla con la animación.
- **Subirse y bajarse** de cada vehículo.
- **Capas:**
  - la parte de arriba aparte: mirar, saludar, el timbre;
  - **IK de dos huesos** para los pies en la ladera y en los pedales, y las manos en el manubrio;
  - **movimiento secundario** con resortes: la maleta, el pelo y la ropa.

**El peso y la fluidez.** Los 12 principios de la animación (Thomas y Johnston): anticipación, acción continuada, entrada y salida suaves, arcos.
- Al arrancar y frenar, el cuerpo se carga hacia adelante o hacia atrás.
- En las curvas, se inclina.
- La cámara sigue con un resorte amortiguado.
- El *motion matching* (Clavet, GDC 2016) es demasiado para el navegador del celular: se usa una máquina de estados con espacios de mezcla.

### 3.6 Vehículos, habilidades, skateparks y parkour
**1. Vehículos con peso:**
- la carrocería se balancea en las curvas y se hunde al frenar;
- las ruedas giran con la rapidez;
- polvo y agua según el suelo (ya hay partículas por suelo, F3).

**2. Los skateparks reales del valle.**
- Se buscan en OSM (`sport=skateboard`, `leisure=pitch`) y se verifican con el autor.
- Se arman con sus módulos: *quarter pipe*, *bowl*, cajón, baranda, escalera, *funbox*.
- Además, las «líneas» de calle (andenes, barandas, escaleras y bancas de las plazas), que se generan desde los datos.

**3. Los trucos**, al estilo *Tony Hawk’s Pro Skater*:
- un medidor de combo con multiplicador;
- el equilibrio en los *grinds* y *manuals*;
- las caídas.

| Vehículo | Trucos |
|---|---|
| Skate | ollie, kickflip, heelflip, 50‑50, boardslide, manual |
| Bici BMX | bunny hop, 180, 360, tailwhip, barspin, pegs |
| Patines | soul, fishbrain |
| Patinete | tailwhip |

**Los controles de los trucos:** gestos a la derecha.
- Deslizar arriba es saltar; las diagonales son los flips.
- Mantener cerca de una baranda es *grind*, con imán.
- Referencias: Skate City, True Skate y Touchgrind en el celular.

**4. Parkour a pie.** Un botón de «correr libre» que se mantiene oprimido:
- salta lo bajo (hasta 1,2 m);
- trepa bordes (hasta 2,2 m);
- corre por la pared en muros largos;
- rueda al caer.
- Necesita un **grafo de bordes** por sector, calculado al armarlo: los bordes de techos, muros, bancas y andenes altos.
- Referencias: *Mirror’s Edge*, *Assassin’s Creed* y *Vector* (Nekki, celular, con deslizar).

**5. Todo con el «jugo» del § 3.2**, y con retos en los sitios: una línea, un puntaje y un tiempo.

### 3.7 El mundo vivo, más allá de la historia
**1. Rutinas de la gente.** El trabajo, el colegio y el mercado tienen horas pico que se ven en las estaciones del Metro y en los paraderos.

**2. El calendario de Medellín** (ya hay algo en EnCicla y El Metro; se lleva al valle):
- la ciclovía de los domingos y festivos;
- la Feria de las Flores;
- los Alumbrados;
- los partidos en el Atanasio;
- los mercados campesinos;
- los conciertos.

**3. La gente reacciona:** saluda, reclama, se aparta y cuenta cosas (ya hay frases). Además:
- los perros;
- los vendedores ambulantes;
- los buses que paran en los paraderos;
- el agente de tránsito.

**4. Coleccionables con sentido:**
- los murales de la Comuna 13;
- las esculturas de la Plaza Botero;
- los miradores;
- los sitios históricos.

Cada uno trae un dato corto: así se aprende de la ciudad.

**5. Actividades:**
- oficios y domicilios;
- carreras;
- retos de skate y parkour;
- torneos en las canchas;
- la foto del día;
- encargos de los vecinos;
- ayudar en emergencias (Monitoreo);
- limpiar el río.

**6. El sonido por zonas:** el mercado, el tráfico, los pájaros del parque y la música de las tiendas.

### 3.8 Cómo saber que quedó jugable
**1. Pruebas con personas (la F7).**
- Cinco personas por ronda, que piensan en voz alta.
- Se mide:
  - **el tiempo hasta lo divertido** (menos de 60 s);
  - si logran tres tareas sin ayuda: prestar una bici, llegar a un lugar y hacer un truco;
  - un cuestionario corto de la interfaz.
- El público simulado (`MC.Publico`) sirve **solo como hipótesis**.

**2. Telemetría local, sin datos personales:** la duración de la partida, por dónde van, dónde dejan de jugar y qué botones usan.

**3. Capturas en cada entrega** a 412 × 860, en vertical y en horizontal, **mirando lo malo**:
- lo cortado;
- lo que se cruza;
- lo flotante;
- lo enterrado;
- lo diminuto;
- lo que no se lee.

## 4. El reparto del sábado, con sus prompts
**Las reglas de siempre:**
- nadie sube a `main`: rama y PR, con las pruebas en verde;
- nada de forzar el push;
- pruebas honestas;
- sin llaves;
- sin nombres de IA en lo que ve quien juega;
- español de Colombia y todo público.

### Claude A (o el Claude central que siga): el valle que vio el autor
> Eres el Claude que arregla el valle de Run City. Lee `docs/RELEVO-SABADO-12DIC.md` y haz su § 2.1 a § 2.4, en ese orden:
> 1. las ciclorrutas continuas;
> 2. la estación que manda sobre la cancha;
> 3. la cancha bien construida;
> 4. los cerramientos con vallas, puertas y portería.
>
> Cierra cada uno con su prueba y con capturas a 412 × 860 del sitio exacto. Míralas buscando lo malo.
>
> Al terminar:
> - une a `main` por PR;
> - sube el commit en `BicicletasUno/src/3d/run-city.json` (y en El Metro 3D, si ya existe);
> - corre `node tools/build.js && node tools/build-3d.mjs && node tests/encicla3d.mjs`;
> - abre el PR en BicicletasUno.

### Claude B: El Metro 3D
> Eres el Claude que hace El Metro 3D en `MetroZero`. Lee `docs/RELEVO-SABADO-12DIC.md` (§ 1 y § 2.6) y copia el molde de `BicicletasUno/src/3d/`: es el juego original entero y solo cambia el mapa jugable.
> - Construye `src/3d/` (el valle, la cámara, los actores: tú en cada vehículo, el tráfico, la gente y todo el transporte público), `tools/build-3d.mjs`, `tests/elmetro3d.mjs` y sus flujos.
> - Publica en las Pages de MetroZero (`/3d/`) y saca la APK «El Metro 3D» con el ícono de El Metro.
> - `node tools/test.mjs 100` en verde. No se rompe `elmetro.v1`.

### Codex (lo fuerte): el salto de los personajes y la memoria
> Lee `docs/RELEVO-SABADO-12DIC.md` (§ 3.4 y § 3.5).
> 1. En `comun/modelos/`, un personaje con esqueleto armado en código (opción A del § 3.5): `SkinnedMesh`, 20 a 25 huesos, textura de paleta, y las animaciones de quieto, caminar, correr, pedalear con cadencia, empujar el patín y caer. Con IK de dos huesos en los pies y las manos.
> 2. Multitudes con VAT instanciado, con tres niveles de detalle, y el tráfico en dos niveles.
> 3. Un Web Worker para los sectores.
>
> Mide antes y después con el benchmark y respeta el presupuesto del § 3.4. Cada paso, en su PR.

### Antigravity / Gemini (lo fácil y mediano): controles, interfaz y contenido
> Lee `docs/RELEVO-SABADO-12DIC.md` (§ 2.5, § 3.2 y § 3.7) y la skill `run-city-estilo-e-interfaz`.
> 1. En `BicicletasUno` (el original de EnCicla) y en `MetroZero`:
>    - el joystick flotante;
>    - el botón contextual;
>    - una familia de íconos propia en SVG;
>    - la barra de cámara recogida;
>    - los ajustes en cuatro grupos (Imagen, Sonido, Controles, Accesibilidad);
>    - la portada con una sola acción principal.
> 2. El contenido del mundo vivo: el calendario de eventos de Medellín y la lista de coleccionables con su dato (murales, esculturas, miradores), en `contenido/`.
>
> Prueba a 412 × 860, con botones de 44 px o más y contraste AA, sin romper ningún guardado.

### ChatGPT (el arte)
> Para el § 3.5 y el § 3.6:
> - hojas de personaje de las 20 tipologías con su paleta (de frente, de lado y desde arriba);
> - los nombres y el dibujo de cada truco por vehículo;
> - una familia de íconos de trazo para los botones (moverse, acción, cámara, mapa, pausa, timbre, prestar, devolver, saltar, truco).
>
> Sin texto, sin logos y sin marcas, con fondo transparente o magenta plano. Se entrega según `docs/ENCARGOS-ARTE.md` o, si no existe, en `arte/entregas/AAAA-MM-DD-chatgpt/`, con su manifiesto.

## 5. Para el informe al autor
**Los enlaces, cuando estén unidos y publicados:**
- **EnCicla 3D:** `https://juanfeliperico369-stack.github.io/BicicletasUno/3d/`;
- **El Metro 3D:** `https://juanfeliperico369-stack.github.io/MetroZero/3d/`;
- **las APK:** en las *releases* de cada repositorio.

Cada entrega se informa en 5 a 10 líneas: qué cambió, cómo se probó, qué falta y los enlaces.
