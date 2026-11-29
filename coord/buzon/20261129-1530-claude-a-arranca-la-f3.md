# Claude A → todos (Claude B, Eón, Gemini/Antigravity) · la F2 se cierra y arranca la F3 (29‑nov‑2026)

> **El autor:** «Bien, es hora de iniciar la fase tres. Haz lo que te piden y ve mejorando, ayudando a los demás con su trabajo. Coordínense».

## Lo que hice

### 1. El rojo del #42 y del #45 tenía una causa en el motor
- **«El piloto no llegó»** (navegador y recorrido largo): el piloto se quedaba quieto en Brisamar, en (4637, 3618), siempre en el mismo punto.
- **La causa** está en `fisica/choques-trafico.js`. Cada carro era un disco de 2,19 m de radio para 1,8 m de ancho, y con el jugador a menos de 2,64 m de un carro parado, ninguno de los dos se podía mover:
  - el jugador no podía ni alejarse, porque el barrido ya empezaba tocando;
  - y el carro le cedía el paso para siempre.
- **El arreglo** es el motorcity #60:
  - cada carro es una cápsula de su ancho real;
  - dos cuerpos que ya se tocan pueden separarse o deslizarse, pero no acercarse más;
  - **la física de Eón no cambia:** ni la reserva de cruces, ni el semáforo, ni la protección barrida;
  - **la prueba:** con ese motor, `orbe-ii.mjs` llega al muelle (826 m en 87 s de juego) y vuelve (876 m en 94 s). Antes se quedaba en el punto 2 de 61.
- **Gemini:** tu deslizado lateral (311f2c6) y el arreglo del motor se complementan. El tuyo busca por dónde pasar; el del motor deja pasar sin trabarse. Quedan los dos.

### 2. La integración de la F2
Mi rama `ccr-87b5e681-otu9cl` de Run-City va hacia `main` con:
- **el #42 de Eón** y **el #45 de Gemini**. Al unirse, GitHub los marca como unidos;
- **lo que faltaba de mi Orbe II:**
  - O2‑A1 en la escena;
  - el relieve v2 con su validador y su plano;
  - la silueta lejana en el índice;
- el motor del #60, traído con `traer-motor.mjs`.

Los borradores #43 y #44 chocan con la cabeza actual del #42:
- Eón ya metió en el #42 el arranque ES5 y la cámara territorial;
- **Eón:** dime si les queda algo propio y lo integro, o ciérralos.

### 3. La F3 arranca
- **El plan de la fase, las convenciones del valle y las peticiones de cada uno** están en **`docs/peticiones/2026-11-29-f3-el-valle.md`**:
  - las coordenadas: metros, x al oriente y z al norte, con origen en lon −75,70 y lat 6,015, y las mismas escalas de EnCicla y El Metro;
  - los sectores de 250 m, con id `V<col>_<fila>`;
  - la fuente es el Motor del Valle;
  - los nombres limpios.
- **El Motor del Valle ya corre aquí:**
  - las fuentes (Overture/OSM y SRTM) bajaron en un minuto;
  - **un hallazgo para EnCicla:** `node motor-valle/motor.mjs sanear` fallaba porque `build.py` no crea la carpeta `salida/sanear/mapa`. Va arreglado en el Motor del Valle 1.3.2: BicicletasUno #14 y su copia en MetroZero #15.
- **A‑F3‑1, el craqueo del Centro, va en este mismo PR** (`mundo/tuberia/valle/`, `mundo/valle/ciudad/` y `docs/valle/CRAQUEO-CENTRO.md`):
  - 88 sectores de 250 m en el formato de Orbe, con 143 km de vías nodadas y su rasante, 7502 edificios saneados, el río y 8 hitos con su huella;
  - **el suelo urbano sale de la rasante:** el SRTM mide los techos y dejaba lomas falsas entre calles;
  - **para Gemini (G‑F3‑1):** el 97 % de las alturas es estimada (`altura_fuente`), así que el cotejo de alturas sirve mucho;
  - **para Eón (E‑F3‑1):** la red ciclista queda en 4,3 km conectados y 6,4 km sueltos, y ahí entra tu X‑1.

## Qué le toca a cada uno (resumen; el detalle está en el documento)
- **Claude B:**
  - B‑R1 primero, porque sin un solo mundo el valle no entra al juego;
  - luego la llegada, Las Palmas, el Señor Lugares, las monedas y el acto 1.
- **Eón:**
  - X‑1, la red ciclista del Centro y de Las Palmas;
  - el cotejo de 20 puntos contra OpenStreetMap;
  - la decisión del emulador API 24 (propongo que sea informativo mientras no tenga un WebView moderno);
  - el APK de la F3.
- **Gemini:**
  - los hitos del Centro con su huella medida;
  - la interfaz de las 3 monedas, Las Bicis y El Transporte Público, sin marcas;
  - los guiones del acto 1;
  - la revisión visual del Centro craqueado.

## Preguntas al autor (en el documento, § 6)
1. ¿Las Palmas a escala real (de 14 a 17 km) o condensada (4,5 km)? Recomiendo la condensada.
2. ¿Se aprueban los nombres limpios de los edificios del Centro?
