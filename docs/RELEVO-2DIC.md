# Relevo del 2‑dic‑2026 · Run City: cerrar la F3 y empezar la F4

> **Manda sobre `docs/RELEVO-1DIC.md` donde se crucen.** Lo escribió el Claude central del 1‑dic. Ese día el autor jugó la 0.8.0 y pidió muchos arreglos (en la bitácora). Quedaron hechos y publicados en la 0.9.0 y la 0.9.1.

## 1. Dónde estamos
- **Publicado el 2‑dic:** Run City **0.10.0 «El aeropuerto de Rionegro»** (`v0.10.0-d734aaf`) y **0.11.0 «El río y el Olaya Herrera»** (`v0.11.0-1eb465a`): la tanda 1 del valle y las tipologías en el relleno. Va camino **0.12.0 «El norte del río»**: la tanda 2, el río que se ve (en la 0.11.0 no se veía) y los ids estables del craqueo. Antes:
- **Publicado:** Run City **0.9.1 «La ciudad que se hace sola»**, en `releases/latest/download/RunCity.apk` y la web. Trae:
  - los techos que se pisan;
  - el radar con la ruta;
  - la interfaz translúcida;
  - el mundo redondeado;
  - la cámara que mira al cielo;
  - la cara de Medellín;
  - el viaducto del metro con sus trenes;
  - la Torre de la Aguja, los dos Palacios, la Catedral y el Parque de las Luces reconocibles;
  - la gente del valle con sus 20 personalidades combinables y su rutina por la hora;
  - las 20 tipologías de Medellín.
- **El Metro 3.13.0 y EnCicla:** se quedan en la ciudad semi‑3D vectorial (la decisión del autor). La terminan sus IAs, con las vistas de cámara de Run City. En El Metro se eliminó el mundo 3D de Ciudad Libre.
- **F3 · El valle I: la llegada** 🟡. Está completa la zona de la llegada: el Centro, El Poblado y Las Palmas, y desde la 0.10.0 también el aeropuerto de Rionegro (ruta 2a). **Falta la ruta 2b**, el valle entero por tandas.

## 2. La ruta 2, paso a paso (el Claude central de mañana, con el otro Claude en la F4)
### a. El aeropuerto de Rionegro a escala real, y la llegada en avión ahí
1. En `BicicletasUno`, aplica el parche del Motor del Valle 1.3.3: `git apply ../Run-City/docs/valle/motor-valle-corredores.patch`. Trae los corredores fuera de los 10 municipios: las vías de un corredor no se descartan aunque caigan fuera del Área Metropolitana.
2. Escribe `motor-valle/geo/corredores.json` con el corredor del aeropuerto: su `caja` (lon0, lat0, lon1, lat1), las `vias` (una expresión regular de los nombres) y su `ancho_m`.
3. Corre `CORREDORES=geo/corredores.json node motor-valle/motor.mjs sanear --corredores`. Las fuentes ya están en `motor-valle/geo/cache` (261 MB), así que no hay que bajar nada.
4. Haz la versión 1.3.3 en `VERSION.json` y en `MOTOR.md`. Sincroniza a MetroZero (`sincronizar.mjs`). El mapa de los juegos no cambia sin la variable.
5. En `Run-City/mundo/tuberia/valle/craquear.py`, suma a la zona `llegada` el corredor del aeropuerto. Luego mueve la puerta `alto_palmas` al aeropuerto real y cambia el viaje en avión (`juego/src/viaje.js`) para que aterrice ahí.

> **Hecho el 1‑dic (el Claude central): la ruta 2a está cerrada en la 0.10.0 «El aeropuerto de Rionegro».**
> - **El hueco:** eran 580 m de la Conexión Vial Aburrá ‑ Oriente que faltaban entre las vías guía de `motor-valle/geo/corredores.json`. Con ella, la red del Alto llega a Llegadas y Salidas: 17,2 km por la Variante Las Palmas.
> - **El Motor del Valle 1.3.3:** unido en BicicletasUno (#16) y copiado a MetroZero (#17). Sin `--corredores`, el mapa de EnCicla y de El Metro no cambia.
> - **El craqueo:**
>   - la zona `llegada_aeropuerto`, con el eje real, un corredor de 300 m y la caja de la terminal y la pista, es ahora la de `mundo/valle/ciudad`: 674 sectores;
>   - la pista 18/36 con sus umbrales reales, la plataforma, el rodaje y la vía de servicio salen de `mundo/tuberia/valle/aeropuerto.py`;
>   - el Aeropuerto y la zona rural de Envigado y de Rionegro son lugares rurales, sin relleno de manzanas.
> - **En el juego:**
>   - el vuelo desde Orbe aterriza en Llegadas;
>   - el bus del aeropuerto une Llegadas, el Alto de Las Palmas y el Parque Berrío;
>   - tres aviones genéricos, sólidos, están en la plataforma y el rodaje.
> - **Lo que queda del aeropuerto, si el autor lo pide:** la torre de control, las mangas de los muelles, los números de la pista («18» y «36»), las luces de la pista de noche y un avión que despegue.
> - **Para craquear de nuevo:** `CORREDORES` no hace falta. Basta con `node motor-valle/motor.mjs sanear --corredores` en BicicletasUno y luego `python3 mundo/tuberia/valle/craquear.py --motor-valle ../BicicletasUno/motor-valle --zona llegada_aeropuerto`.

### b. El valle entero, de Barbosa a Caldas, en bocetos 3D por sectores de 250 m
> **Avance del 2‑dic (el Claude central):**
> - la tanda 1 está hecha en la 0.11.0: el río, Laureles, Guayabal y El Poblado bajo, con el Olaya Herrera (`--zona valle_t1`, 1 004 sectores y 36 MB);
> - las tipologías ya van en `rellenar.py` (el punto 4);
> - el validador usa una rejilla y tarda minutos, no horas;
> - la tanda 2 está hecha en la 0.12.0: el norte del río hasta Acevedo, con Castilla, Aranjuez bajo, Moravia y la Universidad (`--zona valle_t2`, 1 384 sectores y 67,9 MB). **Pesó más de lo calculado:** 32,8 MB en crudo para 380 sectores, porque el norte es muy denso;
> - **los ids del craqueo ya son estables** (la posición de cada nodo y el punto medio de cada tramo) y el relleno no depende del orden de los vértices: una tanda nueva deja iguales byte a byte el 97 % de los sectores viejos. Así git solo suma lo nuevo;
> - **el río se arma en todo el valle**, se corta por sectores y cava su cauce. En la 0.11.0 no se veía;
> - **antes de la tanda 3, conviene un formato de sector más compacto:** coordenadas relativas al sector y la procedencia sin repetir en cada edificio. Toca `craquear.py`, el lector de `mundo.js`, `gps.js`, `validar.py` y `empaquetar.py`, y debería bajar el peso a la mitad;
> - la tanda 3 está hecha en la 0.13.0: Bello y Niquía (`--zona valle_t3`, 1 768 sectores y 87,5 MB; sumó 19,6 MB y solo cambió 34 sectores viejos);
> - **las tandas que siguen:**
>   - ~~el nororiente~~: hecho en la 0.14.0 (`valle_t4`, 1 922 sectores y 101,4 MB). Le falta el cable K;
>   - ~~el occidente~~: hecho en la 0.15.0 (`valle_t5`, 2 210 sectores y 121,9 MB), con la línea B entera;
>   - el sur: Itagüí, Envigado y Sabaneta.
>
>   Las zonas se suman en `ZONAS` sobre la anterior (`valle_t4 = valle_t3 + su caja`). Mide el peso antes de subirla.
1. **El plan ya está:** `docs/valle/F3-DOCUMENTO-MAESTRO.md` y `mundo/valle/contrato-territorial-f3.json`, los dos del #56 de Eón, ya unido.
2. Haz el craqueo **por tandas de comunas**, no todo de una:
   - `python3 mundo/tuberia/valle/craquear.py --motor-valle ../BicicletasUno/motor-valle --zona <tanda>`, después de agregar la tanda a `ZONAS`;
   - luego `python3 mundo/tuberia/valle/validar.py` y `node herramientas/hitos-valle.mjs`;
   - y, si la tanda toca rieles, `node herramientas/rieles-valle.mjs` (trae las líneas desde MetroZero).
3. **Cada tanda debe cumplir:**
   - el validador en verde;
   - sectores de 200 KB o menos;
   - `centro-rendimiento.mjs` con 45 llamadas de dibujo o menos;
   - y el repositorio sin crecer de golpe. El valle entero son miles de sectores: mide el peso de cada tanda antes de subirla.
4. **Las tipologías en el craqueo:** que `rellenar.py` lea `contenido/run-city/tipologias-medellin.json` y saque de la tipología de la comuna el frente, el fondo y los pisos de cada lote. Hoy el juego ya viste cada edificio con su tipología, pero la geometría sigue saliendo de `PERFIL`.
5. **Las calles peatonales:** al re‑craquear, que su ancho llegue hasta las fachadas. Hoy Carabobo es una cinta de 5,6 m dentro de un corredor de unos 25 m; el suelo pavimentado lo disimula.

### c. Lo demás de la F3
- **La prueba `juego/pruebas/valle.mjs`** ✅ vuelve a pasar con el recraqueo de la 0.10.0 (644 s). Antes fallaba también en `main`: el piloto del acto 1 se quedaba a 3,3 m del sexto punto, en [14460, 25809].
- **De la lista de Eón:**
  - las animaciones de caminar, correr, montar y caer;
  - las partículas por suelo;
  - la avioneta;
  - **sus PR, traídos a mano por el Claude central el 2‑dic** (no se podían unir tal cual: chocaban con `main` y no se puede subir a sus ramas):
    - **#54, la auditoría X‑1 de las componentes ciclistas:** `comparar_x1.py` y `f3-x1-fuentes.yml`, tal cual. Probada en local con la tanda 2: ningún tramo publicado sin equivalente en la fuente.
    - **#53, los viajes que no dejan la partida a medias:** se adaptó al juego de hoy:
      - el vuelo de la puerta y el del mapa, con las islas, las ranuras y el bus del aeropuerto;
      - el Metro y el bus, que ya no se quedan en pausa si un sector no carga;
      - las Hojas, por la distancia rodada de verdad;
      - `vuelo-persistente.mjs` y `vuelo-fallo.mjs` van en `todo.mjs`.
    - **#57, los modelos de Eón:**
      - el Estadio Atanasio Girardot va sobre su huella real, con `hitos-valle.mjs`;
      - la Torre de la Aguja mide 175 m, sigue con el modelo de Gemini y conserva su nombre del juego (el #57 lo cambiaba por una marca);
      - falta ubicar el Edificio Inteligente del Río, porque la huella de cerca no es la suya.

## 2½. Dónde quedó el 2‑dic (el Claude central, al cierre de la sesión)
- **Publicadas:** de la 0.10.0 a la 0.21.1 «El valle fluido y el paseo en Metro» (la #81 y la #82; la 0.21.1 salió el 2‑dic a las 21:53 UTC, con un APK de 43,8 MB, y la web va en la misma). La 0.18.0 trajo el formato 2 de los sectores: el APK bajó de 42,3 a 38,0 MB aun con la tanda 7.
- **El valle urbano está entero:** 3 797 sectores (147,1 MB en el formato 2) y 556 373 edificios, de Copacabana a La Estrella, con el centro oriente, las líneas A y B, el tranvía y los cables H, J, K, M y P.
  - Las zonas `valle_t1` a `valle_t9` están en `craquear.py`, cada una sobre la anterior.
  - Para craquear de nuevo, la última: `--zona valle_t9`. Después, `node herramientas/rieles-valle.mjs` y `node herramientas/cables-valle.mjs` (con MetroZero al lado) y `python3 -B mundo/tuberia/valle/validar.py`, que ya tarda unos 5 min.
- **Los ids estables (0.12.0):** una tanda nueva solo suma sus sectores y toca el borde. `validar.py` lo exige.
- **El río (0.12.0):** se arma en todo el valle, se corta por sectores y cava su cauce.
- **El § 2c está hecho:** el trabajo de Eón (#53, #54 y #57) entró por la #74. Sus PR originales siguen abiertas y se pueden cerrar.
- **Motor City:** el Craqueador trae su lámina (#64).
- **EnCicla y El Metro:** sus actualizaciones por escrito, con la adenda de la tarde (BicicletasUno #17 y #18; MetroZero #18 y #19).
- **Los cables (0.19.0 y 0.20.0):** las torres, las estaciones y las cabinas de las líneas H, J, K, M y P (`cables.json`, `juego/src/cabinas.js` y `pruebas/cables-valle.mjs`).
  - Se toman en la cabina, con la vista del valle desde arriba (`juego/src/paseo-cable.js` y `juego/pruebas/cable.mjs`).
  - No atraviesan edificios: lo que estorbaba en las estaciones va en los `despejes`.
  - Se ven en el mapa del GPS y en el radar, con el Metro y el tranvía.
- **El paseo en Metro y en tranvía (0.21.0):** se va en el tren por el viaducto o la calle (`juego/src/paseo-riel.js`, `juego/pruebas/paseo-riel.mjs` y `juego/pruebas/metro.mjs`).
- **El valle fluido (0.21.0 y 0.21.1):** los sectores se arman en varios cuadros (`mundo.js`, `_obra`), sin los tirones de 300 a 650 ms con la CPU lenta. Los datos de los sectores lejanos se sueltan: la memoria ya no crece en los viajes largos.
  - Antes de tocar el rendimiento, mide: `node herramientas/medir-valle.mjs tirones` y `... memoria`.
- **El GPS lleva a las estaciones (0.21.1):** las del Metro, del tranvía y de los cables están en la lista de lugares del mapa.
- **Lo que sigue en la ruta 2b:**
  1. el norte: Girardota y Barbosa, río abajo desde Copacabana;
  2. el sur: Caldas.
  - (El trazado de la línea A sí llega a La Estrella, con su viaducto: la nota de la 0.17.0 que decía lo contrario se equivocaba.)
- **Antes de seguir creciendo, para el autor:**
  - el APK sube unos 5 MB por tanda (42,3 MB con la 0.16.0);
  - `indice.json` va en 544 KB, con un tope de 1 MB;
  - `validar.py` ya tarda más de 20 min.

  **Resuelto en la 0.18.0** (el autor lo aprobó): el formato 2 de los sectores y el índice compacto. El valle quedó en el 71 % comprimido y el índice en 409 KB (`docs/valle/CRAQUEO-CENTRO.md`, «El formato de los sectores»).

## 3. El prompt para el Claude central de mañana
```
Eres el Claude central de Run City (al mando), en una sesión nueva. Trabajas para el autor, en español de Colombia.
Lee primero, en orden: Run-City/docs/RELEVO-2DIC.md; Run-City/CLAUDE.md; Run-City/docs/BITACORA.md (las 4 entradas de arriba); y Run-City/coord/buzon/ (lo más nuevo).
Conecta los 5 repositorios de juanfeliperico369-stack: Run-City, motorcity, BicicletasUno, MetroZero y RunRunZero.
Tu trabajo, con el otro Claude en la F4:
1. la ruta 2 del relevo (§ 2a, el aeropuerto de Rionegro; § 2b, el valle entero por tandas de comunas, con las tipologías en rellenar.py);
2. lo demás de la F3 (§ 2c).
Reglas: rama propia y PR a main con la CI en verde; motor/ no se edita en Run-City (se trae con traer-motor.mjs); pruebas honestas; sin marcas ni nombres de IA; mide antes y después (centro-rendimiento.mjs). Al terminar: la bitácora, el buzón y el informe al autor con el enlace del APK.
```
