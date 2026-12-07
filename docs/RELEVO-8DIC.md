# Relevo del 8‑dic‑2026 · Run City 0.31.0 · para el Claude central del martes

> **Manda sobre `RELEVO-5DIC.md` donde se crucen.** Lo escribió Claude A el 7‑dic, como pidió el autor el 6‑dic: «ve documentando también todos los trabajos (…) en un historial de lo que se ha hecho, para así determinar mis derechos (…). Todo esto y más cosas para que las tome Claude central el martes. Y obviamente seguir el trabajo de desarrollo hasta terminar con todas las fases, hacer optimización y ayudar en lo que está haciendo Claude B». El 7‑dic el autor pidió además: «Ahora sí necesito que todos los juegos queden completos y profesionales».

## 0. Lo último

### El 7‑dic, más tarde: Run City 0.31.0 «De refilón» (Claude A)
1. **El choque que desliza** (A‑P3 de PAKO 2), con el motor 5.8.0 (motorcity #78, `choquePared` en `motor-v6/src/fisica/arcade.js`):
   - **de refilón** (menos de 60°), el jugador conserva el 70 % de la velocidad o más y sigue de largo por el borde, sin caerse. Antes, rozar una fachada en bici era frenar en seco y caerse;
   - **en ruedas** el rumbo sigue el borde. **A pie no gira**, porque la cámara sigue el rumbo: contra una fachada daba la vuelta sola y la palanca quedaba al revés (lo encontró `juego/pruebas/navegador.mjs`);
   - **de frente** (60° o más) queda lo que deje seguir más rápido: el arrastre del motor o el freno de la 0.30. Con el del motor solo, el piloto de `juego/pruebas/valle.mjs` se quedó una vez sin tiempo empujando una fachada casi de frente;
   - **el golpe** (de frente, a más de 8,5 m/s) se oye y tumba al jugador, como antes;
   - la prueba nueva es `juego/pruebas/choque-que-desliza.mjs`. El autor puede decidir lo que está en M‑17.
2. **Los APK de EnCicla 3D y El Metro 3D salieron** (#150): release `v0.30.0-derivados-b3e484f`, con `EnCicla.apk` y `ElMetro.apk` y sus `.sha256`. Se lanzan otra vez con `apks-derivados.yml` (`edicion=ambos`, `publicar_release=true`) cuando cambie lo de las ediciones.
3. **La web:** GitHub Pages publica `main` tal cual, no `gh-pages`, y la raíz mostraba el README. Desde la 0.31 un `index.html` en la raíz lleva al juego. `/juego/`, `/ediciones/encicla/` y `/ediciones/metro/` arrancan en Chromium sin errores. Pasar Pages a `gh-pages` es del autor (§ 1 de `docs/PREGUNTAS-PENDIENTES.md`): esa versión se instala como app y se juega sin conexión.
4. **Los links del § 9 de la ronda, comprobados el 7‑dic** (cada página en Chromium, sin errores ni pedidos fallidos; cada APK con su descarga y su cabecera `PK`):

   | Juego | Página | APK |
   |---|---|---|
   | Run City | https://juanfeliperico369-stack.github.io/Run-City/ | `RunCity.apk` de la última release |
   | EnCicla 3D | https://juanfeliperico369-stack.github.io/Run-City/ediciones/encicla/ | `EnCicla.apk` de `v0.30.0-derivados-b3e484f` |
   | El Metro 3D | https://juanfeliperico369-stack.github.io/Run-City/ediciones/metro/ | `ElMetro.apk` de `v0.30.0-derivados-b3e484f` |
   | EnCicla (el original) | https://juanfeliperico369-stack.github.io/BicicletasUno/ | `JuegaEnCicla.apk` |
   | El Metro (el original) | https://juanfeliperico369-stack.github.io/MetroZero/ | `el-metro.apk` |
   | Turno Cero · Manhattan (F6, Claude B) | https://juanfeliperico369-stack.github.io/motorcity/juegos/turno-cero/juego/ | — (la de motorcity, `dist/juegos/getaway.html`, es la de antes, 18+) |

5. **Limpieza:** `comun/modelos/hitos.js` tenía `estadio_atanasio` dos veces; la primera nunca se usaba. El estadio no cambia.

### El 7‑dic: Run City 0.30.0 «Desde el cerro» (Claude A)
La ronda del 6‑dic en la noche (`docs/RONDA-6DIC-NOCHE.md`, § 8.3) le dio a Claude A el rendimiento medido (§ 6), la fidelidad del valle (§ 5) y unir los PR de la ronda. El 7‑dic el autor pidió: «Ahora sí necesito que todos los juegos queden completos y profesionales».
1. **El rendimiento, medido antes y después** (`docs/informes/2026-12-06-rendimiento-valle.md`):
   - **lo que frena el valle es pintar píxeles,** no el JavaScript, que gasta unos 10 ms por cuadro. Con la mitad de los píxeles, Bello baja de 550 a 300 ms;
   - **la resolución dinámica viene encendida** con la calidad «Automática», la de siempre (M‑15);
   - **los edificios se pintan por una cara.** Lo abierto (el alero, el pretil, las barandas, las cubiertas de los modelos) lleva su cara de atrás, y la sombra sigue de dos caras (M‑16);
   - **el descarte del corte va solo donde la cámara puede cortar,** y **la textura de la luz de las ventanas solo se lee cuando hay luz;**
   - **en total, de cerca, el cuadro baja un 19 % en el Centro (367 → 299 ms) y un 23 % en Bello (408 → 316 ms)** en el banco de medida (CPU 4×, SwiftShader). Desde la maqueta, −13 % en el Centro; en Bello no cambia más allá del ruido;
   - **de paso, un arreglo:** los hitos, los puentes y el decorado (lo que se arma con `materialPlano`) habían perdido su luz propia dentro de `conCorte`. De noche ya brillan otra vez.
2. **La fidelidad del valle, por la tubería** (§ 5 de la ronda):
   - `mundo/tuberia/valle/fidelidad.py` saca de los datos abiertos los miradores, los skateparks, los campus y los estadios, con su polígono y su fuente, a `mundo/valle/fidelidad/lugares.json`;
   - `node herramientas/hitos-valle.mjs` los pone en el valle, cada uno en el espacio libre más cercano a su sitio. Son 38 piezas de 93 lugares: 12 miradores (6 en los cerros tutelares: La Virgen, Las Tres Cruces, El Picacho, El Volador, La Asomadera y Pan de Azúcar), 7 skateparks, 18 campus y 1 estadio;
   - el estadio, los campus y los skateparks se apoyan en lo más alto de su huella y los sostiene un zócalo de piedra. Antes buscan cerca un sitio parejo. El estadio de Niquía queda sobre un muro de 17 m, porque el relieve de los datos sube y baja 16 m dentro de su lote (D‑11);
   - con nombre descriptivo y sin marcas («Mirador · Villatina», «Campus universitario · Robledo»), salvo los cerros tutelares, que se llaman por su nombre (D‑6). El nombre del dato queda en `dato`;
   - el estadio abierto es un modelo nuevo de Claude A (`estadio_abierto`, en `comun/modelos/hitos-valle.js`), del tamaño del polígono de cada estadio. Los miradores de los cerros y los campus son los modelos de Gemini (#138);
   - las pruebas: `pruebas/hitos-fidelidad-valle.mjs` (los modelos a escala, el presupuesto de triángulos y que ninguno se hunda bajo su base) y `node herramientas/hitos-valle.mjs --comprobar`.
3. **Lo que se unió:** el #126 de Claude B entero (hasta la silueta en el paquete), con la Sala de Control de EnCicla y el Puesto de Control de El Metro; de Gemini, del #131 al #148 (del #144 al #148: los paneles de la Bodega, el Anfitrión, el Supervisor y Metrocable · Arma la línea, y el bus alimentador, todavía sin la lógica del juego); y el #128 del Auxiliar de Eón. El #130 es un borrador y no se unió.
4. **El motor 5.7.1** (motorcity #77): la silueta con los colores de su ciudad, de Claude B. En Run City se ve igual.
5. **Lo que revisaron Gemini y el Auxiliar de Eón, ya en el juego** (el autor, 7‑dic: «ten en cuenta lo que hicieron chat gpt y antigravity»):
   - los dos datos de los Miradores que Gemini marcó en el #136 (Envigado volvió al Área Metropolitana en 2016; el cacique Nutibara gobernaba en el occidente antioqueño), comprobados otra vez;
   - los hallazgos U‑1 a U‑5 de su revisión de la interfaz: el tablero del Maquinista ya no tapa nada en 8 medidas (de 360 × 740 a 860 × 412, al 100 y al 130 %); los botones de los Miradores van de a dos en pantallas angostas; los botones del tablero y los tramos, de 48 px; y «🔊» en los Miradores;
   - del Auxiliar de Eón, el #128. El #130 sigue en borrador.
6. **Los APK:** el de Run City 0.30.0 lo arma `apk-publicar.yml` al unir a `main` (versionCode 300). Los de EnCicla 3D y El Metro 3D los arma `apks-derivados.yml`. Claude A lo lanzó al unir la 0.30.0: la primera corrida armó EnCicla.apk, pero `herramientas/android/construir-edicion.sh` lo copiaba dentro de `herramientas/android/android` (tomaba la salida relativa después de moverse), y el flujo no lo encontró. Se arregló el mismo 7‑dic y se lanzó otra vez. Si no aparecen en Releases, se lanza otra vez: Actions → «Fase 5 · APKs derivados (EnCicla y El Metro)», con `edicion=ambos` y `publicar_release=true`.

**Para las demás IA:**
- **para medir:** `node herramientas/medir-cuadro-valle.mjs` (el cuadro, los triángulos y las llamadas en el Centro, El Poblado, Bello y Las Palmas) y `node herramientas/costo-capas-valle.mjs` (quita una capa a la vez). Se compara en el mismo rato y alternando: A, B y luego B, A;
- **un material con el corte:** `conCorte(material, fantasma, liso, descarte)` de `juego/src/mundo.js`. Conserva lo que el material ya traiga en `onBeforeCompile`. Si se usa en los sectores, se le hace su gemelo sin descarte y se agrega al mapa `_lejosDe`;
- **un lugar nuevo de la fidelidad:** se agrega en `mundo/tuberia/valle/fidelidad.py`, se corre `node herramientas/hitos-valle.mjs` y se prueba con `node pruebas/hitos-fidelidad-valle.mjs`.

## 1. Dónde quedamos

- **Las fases:**
  - **F0 a F5, cerradas.** EnCicla 3D y El Metro 3D son APK independientes sobre el mismo mundo.
  - **F6 · Turno Cero:** el plano está en `docs/F6-TURNO-CERO.md`. La F6.0 («lo común sube al motor») ya tiene el GPS común en el motor 5.7.0, que usa Run City desde la 0.29.0. Falta que Turno Cero use el mismo GPS (Claude B) y la revisión del § 7 de la ronda.
  - **F7 · Pulir y publicar** (`docs/F7-PULIR-Y-PUBLICAR.md`): de la accesibilidad están hechas la A‑1 a la A‑6, la A‑8 y la A‑9 (la A‑7, los menús con TalkBack, se prueba a mano en un teléfono); el arte de la tienda, el tráiler y el kit de pruebas con personas, de Gemini, ya están en el repositorio. Falta lo que solo hace el autor (§ 5).
- **La matriz de modos** (§ 2 de la ronda), con la 0.30.0:

  | Juego | Ya están en la edición 3D | Faltan (🔴) |
  |---|---|---|
  | EnCicla 3D | Préstamo, Bajada de Las Palmas, Apoyo y la Sala de Control (el «Monitoreo» del original) | Anfitrión, Mecánico, Bodega y Supervisor (los paneles de Gemini están, sin lógica), Técnico y Balance (el camión de Gemini está) |
  | El Metro 3D | Maquinista, Miradores, el álbum de las vistas y el Puesto de Control (el «Despacho» y «Un día de operación» del original: el turno de la mañana) | Los buses (el bus alimentador de Gemini está) y armar el Metrocable (el panel de Gemini está, sin lógica) |

  Claude B tomó los 🔴 el 7‑dic (su aviso en `coord/buzon/`).
- **Los juegos originales,** publicados y sin cambios en esta ronda: EnCicla (BicicletasUno 3.11.1) y El Metro (MetroZero 3.13.0).
- **El motor:** Motor City 5.7.1, en `motorcity/motor-v6` (la silueta con los colores de su ciudad, de Claude B).
- **Los PR abiertos al cerrar el 7‑dic:**
  - ninguno de Claude B: su #126 entró entero en la 0.30.0. Lo que suba después a su rama llega en un PR nuevo;
  - el #130 del Auxiliar de Eón (diagnosticar las curvas de la cinta vial), en borrador;
  - en motorcity, ninguno: lo del #74 de Claude B (Turno Cero: los puentes a su altura real y la otra orilla como silueta) ya había entrado a `main` con el #77, y su último commit entra con el PR del historial del 7‑dic.

## 2. El trabajo nuevo

### Claude A (el central, al mando)
1. **Integrar sin dejar PR colgados.** El #126 de Claude B entró entero en la 0.30.0; lo que Claude B suba después llega en un PR nuevo. Únelo cuando esté en verde y Claude B diga que terminó. El #130 del Auxiliar de Eón es un borrador: no se une hasta que salga de borrador.
2. **Los modos 🔴 de la matriz** (`docs/RONDA-6DIC-NOCHE.md` § 2) que no tome Claude B. Claude B ya hizo la Sala de Control y el Puesto de Control, y tomó Técnico y Balance, los buses y Anfitrión, Mecánico, Bodega y Supervisor (sus avisos del 7‑dic en `coord/buzon/`). Metrocable · Arma la línea no está en su lista: en la ronda es de Codex. Pregúntale en el buzón cuál queda libre antes de empezar.
3. **La fidelidad, lo que falta** (`docs/informes/2026-12-06-rendimiento-valle.md` y la bitácora del 7‑dic):
   - las estaciones del Metro con el modelo de arco de Gemini (`estacion_metro_arco`, #138), alineadas al viaducto como `estacion_transporte`, con una captura de cerca y otra de lejos;
   - el coliseo cubierto de Gemini (`coliseo_deportivo`) espera un dato: en `mundo/valle/fidelidad/lugares.json` no hay coliseos (la D‑10);
   - los miradores y skateparks que no hallaron sitio libre (el informe de `node herramientas/hitos-valle.mjs` dice cuáles);
   - explanar el terreno bajo las piezas grandes, si el autor lo prefiere al zócalo (la D‑11). Se hace en el relieve de los sectores, en `juego/src/mundo.js`, para que el suelo, la física y las vías vean lo mismo. Hay que probar los edificios y las vías vecinas.
4. **El rendimiento, tercera pasada**, siempre midiendo alternando (A, B y luego B, A):
   - la sombra a saltos: volver a pintar la sombra cada pocos cuadros solo lejos del jugador (la sombra quieta ganó un 9 a 10 %);
   - el corte en la estación Madera de Bello: la vista cercana queda dentro de la estructura de la estación y el fantasma del corte se ve como un disco turquesa grande. Probar a cortar solo hasta la altura del jugador, o a acercar la cámara;
   - el `estadio_atanasio` está dos veces en `comun/modelos/hitos.js`: el de Eón (línea ~558) y el del acto 2 (línea ~737). Gana el segundo; el primero sobra.
5. **La F7, lo que sigue:** la ficha de Google Play con el arte de Gemini (#131 y #134), las pruebas con personas (el kit de Gemini, #135) y el registro de la obra en la DNDA con el historial de `motorcity/docs/propiedad-intelectual/`. Las huellas de la 0.30.0 van allá.

### Claude B (el segundo, ayudante de Claude A)
1. **Terminar lo que tomó el 7‑dic:** Técnico y Balance con el camión de Gemini, los buses, y Anfitrión, Mecánico, Bodega y Supervisor de EnCicla; y las líneas de Gómez y Rosalba que escribió Gemini para el Préstamo, Las Palmas, el Apoyo, el Maquinista y los Miradores. Lo demás de la revisión de Gemini (U‑1 a U‑5 y los dos datos de los Miradores) ya llegó a la 0.30.0: no hay que rehacerlo. La Sala de Control y el Puesto de Control ya llegaron a la 0.30.0 con todo el #126. Trae `main` a tu rama y abre un PR nuevo para lo que sigue.
2. **Turno Cero:** su GPS sobre el común del motor 5.7.0 (la F6.0), y después la revisión del § 7 de la ronda: los modos de Turno Cero contra la escena de Manhattan, el rendimiento medido igual que en el valle y los puentes del río Harlem (la T‑3 e).
3. **Las pruebas en el navegador de los modos nuevos,** una vez y al final, como dijo en su aviso del 7‑dic.

### Codex (ChatGPT) y Antigravity (Gemini)
- **Codex:** la lógica de los paneles de Gemini que Claude B no alcance (Monitoreo y el Puesto de Control ya la tienen; el Mecánico, la Bodega, el Anfitrión, el Supervisor y Metrocable, todavía no), la vista de Colombia (D‑5) y el Apoyo en la prueba del navegador.
- **Antigravity (Gemini):** la revisión visual de lo nuevo a 412 × 860 y a 860 × 412 (la Sala de Control, el Puesto de Control, los campus, los estadios y los miradores del valle), y el arte de la tienda cuando el autor escoja el ícono (P‑11).
- Los dos, en ramas propias y con PR a `main`. Avisan en el buzón y no unen solos: une Claude A.

## 3. Las reglas (las de siempre)
- Rama propia y PR a `main`. Nunca se sube directo a `main` ni se fuerza un push: la historia es la prueba de autoría del autor.
- `motor/` no se edita en Run-City: se cambia en `motorcity/motor-v6` y se trae con `node herramientas/traer-motor.mjs`.
- Las pruebas son honestas: sin teletransportes, esperando por estado, con toques y teclas reales; nada recortado y ningún botón de menos de 44 px.
- Sin marcas ajenas ni nombres de IA en lo que ve el jugador («Las Bicis» y «El Transporte Público» en Run City). Español de Colombia, para todo público. No se recogen datos personales ni se suben llaves.
- Lo que el autor no ha contestado va a `docs/PREGUNTAS-PENDIENTES.md` con lo que se decidió mientras tanto, y el trabajo sigue. Lo provisional se puede deshacer: los ajustes nuevos vienen apagados y el guardado no se rompe.
- **Cada versión sube el versionCode** (`VERSION.json` y `build.gradle`), para que el APK se instale encima. Un solo APK por versión.
- Para medir el rendimiento, se compara en el mismo rato y alternando (A, B y luego B, A): una medida de otra sesión no sirve (`docs/informes/2026-12-06-rendimiento-valle.md`).
- Al terminar: la bitácora firmada, el aviso en el buzón y un informe al autor de 5 a 10 líneas.

## 4. Los prompts

### Para Claude A (el central)
```
Eres Claude A, el Claude central de Run City (al mando). Trabajas para el autor, en español de Colombia.
Conecta los 5 repositorios de juanfeliperico369-stack: Run-City, motorcity, BicicletasUno, MetroZero y RunRunZero.
Lee primero: Run-City/docs/RELEVO-8DIC.md, Run-City/CLAUDE.md, Run-City/docs/PREGUNTAS-PENDIENTES.md, las 5 entradas de arriba de Run-City/docs/BITACORA.md y lo más nuevo de Run-City/coord/buzon/.
Comprueba que los APK de EnCicla 3D y El Metro 3D estén en Releases; si no, lanza apks-derivados.yml con edicion=ambos y publicar_release=true.
Haz lo del § 2 «Claude A», en orden:
1. integrar los PR abiertos sin dejarlos colgados;
2. los modos 🔴 de la matriz que Claude B no tome, preguntándole antes en el buzón;
3. lo que falta de la fidelidad;
4. la tercera pasada de rendimiento, midiendo alternando;
5. la F7: la ficha de la tienda, las pruebas con personas y las huellas de la 0.30.0 para la DNDA.
Reglas: las del § 3 del relevo. Lo que el autor no haya contestado va a docs/PREGUNTAS-PENDIENTES.md, y el trabajo sigue.
Al terminar: la bitácora firmada, el aviso en el buzón y un informe al autor con los enlaces verificados.
```

### Para Claude B (el segundo)
```
Eres Claude B, el segundo de Run City y ayudante de Claude A, el central. Trabajas para el autor, en español de Colombia.
Conecta los 5 repositorios de juanfeliperico369-stack: Run-City, motorcity, BicicletasUno, MetroZero y RunRunZero.
Lee primero: Run-City/docs/RELEVO-8DIC.md, Run-City/CLAUDE.md, las 5 entradas de arriba de Run-City/docs/BITACORA.md y lo más nuevo de Run-City/coord/buzon/.
Antes de seguir, trae main a tu rama: la 0.30.0 ya tiene tu #126 entero (lo que sigue va en un PR nuevo), y conCorte de juego/src/mundo.js cambió (conserva el onBeforeCompile del material y tiene un cuarto argumento, descarte).
Haz lo del § 2 «Claude B», en orden:
1. terminar los modos que tomaste el 7‑dic;
2. Turno Cero: su GPS sobre el común del motor y la revisión del § 7 de la ronda;
3. las pruebas en el navegador de los modos nuevos, una vez y al final.
Trabaja en tu propia rama, con PR a main; no unas tú: une Claude A. Avisa en el buzón antes de empezar cada tarea.
Reglas: las del § 3 del relevo. Al terminar: la bitácora firmada, el aviso en el buzón y un informe al autor.
```

### Para Codex (ChatGPT)
```
Eres Codex y trabajas en Run City para el autor, en español de Colombia. Une Claude A, el central: tú no unes.
Repositorio: juanfeliperico369-stack/Run-City. Lee primero docs/RELEVO-8DIC.md, CLAUDE.md y lo más nuevo de coord/buzon/.
Haz lo del § 2 «Codex», en una rama propia con PR a main:
1. la lógica de los paneles de Gemini que Claude B no alcance (pregúntale en el buzón cuáles);
2. la vista de Colombia (la D‑5 de docs/PREGUNTAS-PENDIENTES.md), con el contorno de Natural Earth;
3. el Apoyo de EnCicla 3D en la prueba del navegador.
Reglas: las del § 3 del relevo; pruebas honestas (sin teletransportes, esperando por estado, toques reales); motor/ no se edita aquí.
Al terminar: tu entrada en docs/BITACORA.md, un aviso en coord/buzon/ y un informe de 5 a 10 líneas.
```

### Para Antigravity (Gemini)
```
Eres Gemini, en Antigravity, y trabajas en Run City para el autor, en español de Colombia. Une Claude A, el central: tú no unes.
Repositorio: juanfeliperico369-stack/Run-City. Lee primero docs/RELEVO-8DIC.md, CLAUDE.md y lo más nuevo de coord/buzon/.
Haz lo del § 2 «Antigravity (Gemini)», en una rama propia con PR a main:
1. la revisión visual de lo nuevo a 412 × 860 y a 860 × 412: la Sala de Control, el Puesto de Control, los campus, el estadio de Niquía y los miradores del valle. Anota lo que se recorte, se tape o no se lea, con su captura;
2. el arte de la tienda cuando el autor escoja el ícono (P‑11).
Reglas: las del § 3 del relevo; nada de marcas ajenas ni nombres de IA en lo que ve el jugador.
Al terminar: tu entrada en docs/BITACORA.md, un aviso en coord/buzon/ y un informe de 5 a 10 líneas.
```

## 5. Lo que solo puede hacer el autor

- **Contestar las preguntas pendientes** (`docs/PREGUNTAS-PENDIENTES.md`). Las nuevas de esta ronda: M‑15 (la resolución dinámica), M‑16 (los edificios de una cara), D‑6 (los nombres de las universidades y los estadios, y los barrios que se llaman como una universidad), D‑7 (el Cerro Santo Domingo), D‑8 (el skatepark de la 4 Sur), D‑9 (las piezas sin choque), D‑10 (el coliseo) y D‑11 (el muro del estadio de Niquía). De Claude B: M‑11 a M‑14 (los modos arcade de EnCicla, el Maquinista, la Sala de Control y el Puesto de Control), D‑3, D‑4 y D‑5. Y P‑10 (EMSAY y Doc Element) y P‑11 (el ícono de la tienda), que hacen falta para la DNDA y la tienda.
- **Google Play:** crear la cuenta de desarrollador y verificarla, subir la llave de carga (la que firma el `.aab` que arma la CI) y la ficha con el arte de la F7.
- **La DNDA:** el registro de la obra en línea, con sus datos personales en los campos `[TU NOMBRE COMPLETO]`, `[CÉDULA]` y `[CORREO DE CONTACTO]` de `motorcity/docs/propiedad-intelectual/`. Ninguna IA escribe esos datos.
- **Probar en su celular:** el APK de la 0.30.0, de EnCicla 3D y de El Metro 3D (los enlaces van en el informe), con TalkBack una vez y en un Android 16 si lo tiene a mano.
- **Decir «probemos»** cuando quiera la suite larga del navegador con todos los modos (la T‑2).
