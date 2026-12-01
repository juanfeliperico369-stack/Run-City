# Relevo del 2‑dic‑2026 · Run City: cerrar la F3 y empezar la F4

> **Manda sobre `docs/RELEVO-1DIC.md` donde se crucen.** Lo escribió el Claude central del 1‑dic. Ese día el autor jugó la 0.8.0 y pidió muchos arreglos (en la bitácora). Quedaron hechos y publicados en la 0.9.0 y la 0.9.1.

## 1. Dónde estamos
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
- **F3 · El valle I: la llegada** 🟡. La zona de la llegada (Centro, El Poblado y Las Palmas) está completa. **Falta la ruta 2.**

## 2. La ruta 2, paso a paso (el Claude central de mañana, con el otro Claude en la F4)
### a. El aeropuerto de Rionegro a escala real, y la llegada en avión ahí
1. En `BicicletasUno`, aplica el parche del Motor del Valle 1.3.3: `git apply ../Run-City/docs/valle/motor-valle-corredores.patch`. Trae los corredores fuera de los 10 municipios: las vías de un corredor no se descartan aunque caigan fuera del Área Metropolitana.
2. Escribe `motor-valle/geo/corredores.json` con el corredor del aeropuerto: su `caja` (lon0, lat0, lon1, lat1), las `vias` (una expresión regular de los nombres) y su `ancho_m`.
3. Corre `CORREDORES=geo/corredores.json node motor-valle/motor.mjs sanear --corredores`. Las fuentes ya están en `motor-valle/geo/cache` (261 MB), así que no hay que bajar nada.
4. Haz la versión 1.3.3 en `VERSION.json` y en `MOTOR.md`. Sincroniza a MetroZero (`sincronizar.mjs`). El mapa de los juegos no cambia sin la variable.
5. En `Run-City/mundo/tuberia/valle/craquear.py`, suma a la zona `llegada` el corredor del aeropuerto. Luego mueve la puerta `alto_palmas` al aeropuerto real y cambia el viaje en avión (`juego/src/viaje.js`) para que aterrice ahí.

> **Avance del 1‑dic (el Claude central):**
> - **Hecho:**
>   - el Motor del Valle 1.3.3 (el parche aplicado en BicicletasUno) y `sanear --corredores`, con resultado «BIEN»;
>   - en `craquear.py`, la zona aparte `llegada_aeropuerto`: la llegada de siempre más la caja de la terminal (`CAJA_AEROPUERTO`), su corredor de 1,2 km y la puerta `aeropuerto_rionegro`;
>   - en el juego, el viaje en avión sin punto elegido ya aterriza en esa puerta si el índice la trae; si no, en el Alto, como antes.
> - **Lo que falta, y por qué:**
>   - las vías del aeropuerto llegan, pero `armar_red` las descarta por sueltas: 39 tiras a menos de 2 km de la terminal salen como 0 tramos, y con un corredor de 1,2 km tampoco;
>   - falta que el camino del Alto de Las Palmas a la terminal sea continuo. Lista los nombres OSM de las vías de tipo 2 y 3 entre x ≈ 17 900 y 30 000 en `salida/sanear/vias_m.bin`, súmalos a `vias` en `motor-valle/geo/corredores.json`, vuelve a sanear y craquea con `--zona llegada_aeropuerto`.
> - **Ojo:** la salida local de `sanear` quedó hecha con `--corredores`.

### b. El valle entero, de Barbosa a Caldas, en bocetos 3D por sectores de 250 m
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
- **La prueba `juego/pruebas/valle.mjs`** falla también en `main`: el piloto del acto 1 se queda a 3,3 m del sexto punto, en [14460, 25809]. Hay que revisar ese punto contra los edificios y los carros.
- **De la lista de Eón:**
  - las animaciones de caminar, correr, montar y caer;
  - las partículas por suelo;
  - la avioneta;
  - sus PR: el #53 en rojo; el #54 y el #57 chocan con `main` (la Torre de la Aguja ya está en la 0.9.0).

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
