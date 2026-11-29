# Run City · cómo va el proyecto (29‑nov‑2026)

> Para el autor y para cualquier IA que llegue. Lo escribió el Claude B al cerrar su ronda.
> Hay más detalle en estos documentos:
> - el plan: `docs/PLAN-RUN-CITY.md`;
> - los relevos: `docs/RELEVOS.md`;
> - la bitácora: `docs/BITACORA.md`;
> - las peticiones nuevas: `docs/peticiones/2026-11-29-ronda-siguiente.md`.

## 1. En una frase

**Orbe ya se juega:**
- la portada es una revista de EMSAY;
- el prólogo con la editora y el Señor Lugares;
- la carrera por la ciclovía;
- la Racha editorial y su versión de bolsillo en 2D y con píxeles;
- 17 vehículos;
- el día y la noche, con su tiempo;
- palomas y gaviotas;
- edificios bien construidos;
- las estrellas como prestigio.

Todo funciona en el navegador y en Android, también sin conexión. Lo que sigue es pulir la sensación (PAKO 2), darle a Orbe las actividades de Run Scooter y viajar al valle (F3).

## 2. Para probarlo

| Qué | Dónde |
|---|---|
| **La APK de Android** (depuración) | GitHub → *Actions* → «Orbe · la isla jugable» → la ejecución más reciente del PR #27 → *Artifacts* → **`Run-City-Orbe-Android-debug`**. Se descomprime y se instala la `.apk` (hay que permitir «instalar apps desconocidas») |
| **La versión web** (para abrir en el computador) | El mismo lugar → **`Run-City-Orbe-web`**. Se descomprime y se sirve la carpeta con cualquier servidor local (por ejemplo `python3 -m http.server`); abre directo en el juego |
| **El enlace público** | `https://juanfeliperico369-stack.github.io/Run-City/`. **Hay que activarlo una vez:** *Settings → Pages → Deploy from a branch → `gh-pages` / root*. Se publica al unir a `main` |
| **En la computadora del autor, sin CI** | `node herramientas/construir-orbe.mjs build/orbe` y abrir `build/orbe/` con un servidor local |

Para jugar:
- **«▶ Repartir»** abre el prólogo;
- **Racha**, **Carrera**, **Garaje**, **Historia** y **Racha de bolsillo** son los modos;
- el ⚙ abre los ajustes: manejo, palanca, tamaño de la interfaz, sensibilidad de la cámara, perspectiva, avance automático, hora del día, el tiempo y la calidad.

Con teclado:
- WASD para moverse y K para cambiar de perspectiva;
- F para el avance automático, V para cambiar de vehículo y P para la pausa.

Con mando de consola:
- las palancas para moverse y para la cámara;
- A para saltar, B para correr, X para el garaje y Y para la perspectiva;
- RB para el avance automático y los gatillos para acelerar y frenar.

## 3. Qué se ha hecho (por fases del plan)

| Fase | Estado | Qué hay |
|---|---|---|
| **F0 · la base** | ✅ | El plan, los relevos, los planos y las referencias; `traer-motor.mjs` con la copia de Motor City 6 comprobada en la CI, y la revisión de comentarios que se tragan código |
| **F1 · Orbe jugable** | ✅ | La isla en 24 sectores, con el formato RCS1, el editor y el validador. Tiene relieve e hidrografía, ciudad con barrios, tráfico, semáforos y mobiliario. Usa la cámara única del § 5 con perspectivas, la palanca, el mando y la sensación arcade del § 12. Hay versión web, sin conexión (PWA) y APK |
| **F2 · la carrera y el prólogo** | ✅ casi completa | Se corre por la ciclovía real de Orbe con semáforos y «buen ciudadano». El prólogo tiene su ruta, las páginas perdidas y las pistas del Señor Lugares. A esto se suman la Racha editorial (de PAKO 2) y la Racha de bolsillo |
| **F3 · el valle I: la llegada** | ⏳ siguiente | El aeropuerto de Rionegro, la bajada por Las Palmas, el craqueo de las primeras zonas, Las Bicis, El Transporte Público, las hojas y los créditos |
| **F4 a F6** | 📋 plan | Todo el valle; EnCicla y El Metro sobre el mismo mundo; Turno Cero |

## 4. Quién hizo qué

| Quién | Qué hizo |
|---|---|
| **El autor** | La visión y la misión, las reglas (nada pintado en el suelo, una sola cámara, todo público), las referencias (Run Scooter, EnCicla, El Metro, Chinatown Wars, GTA San Andreas, PAKO 2…) y las decisiones: Orbe primero, las tres monedas, las estrellas de Orbe, el avance automático, la Racha y las perspectivas |
| **Claude A** (el central y el motor) | Los planes y los relevos, y la F0 con su CI. Integró y revisó seis veces los PR de todos. En el motor (`motorcity/motor-v6`) hizo la cámara única del § 5, la física arcade, el cargador de sectores que reintenta sin recargar, el tráfico, la vida urbana y la escena del motor (`juego/orbe/`) |
| **Claude B** (el juego) | El contenido de Run Scooter en JSON, los modelos rehechos (`comun/modelos`), la Orbe diseñada (`mundo/orbe`) y la escena del juego (`juego/`): prólogo, carrera, Racha editorial, perspectivas, avance automático, mandos y Modo Postal. En esta ronda: la portada de revista, la arquitectura, el día y la noche, el tiempo, la fauna, las partículas, las estrellas y la Racha de bolsillo. Además la investigación de PAKO 2 y las pruebas honestas en el navegador |
| **Codex** (ChatGPT) | El formato de sectores RCS1, el editor y su validador; el relieve hidrográfico y el tejido urbano; los carriles, el tráfico y sus itinerarios; el mobiliario, el adoquín y los semáforos de la G‑3; la vida urbana del motor (#45); Orbe sin conexión y la APK (#19); la entrega técnica |
| **Gemini / Antigravity** | El paquete maestro: el diseño de Orbe, Las Palmas, el arte, la interfaz, los guiones, las referencias y el inventario (G‑0 a G‑7). Además las 12 zonas del valle (G‑4), los tokens de la interfaz (G‑5), los modelos livianos, las paletas de fachadas y las cuatro pasadas de revisión visual G‑7. También la investigación de PAKO 2 (10 pilares y 7 debilidades) |
| **Eón** (ChatGPT, con los papeles de Codex y Gemini) | El relevo G‑6 y G‑7: la coherencia del prólogo y la auditoría visual de la F2. También la entrega técnica, el prototipo del reparto (#22) y el modo avión de Android (#23) |

## 5. Lo nuevo de esta ronda (Claude B, 28 y 29 de noviembre)

1. **Las interfaces, más originales:** la portada es una revista de EMSAY, en papel y tinta, con sombras duras de imprenta. Trae la fecha y la hora de Orbe, y la ficha del repartidor con su rango, su vehículo, las barras de páginas perdidas y pistas, las páginas, las estrellas y el récord. La historia muestra la ruta del prólogo por paradas y el garaje trae barras de velocidad y manejo. Se basa en las interfaces de Run Scooter, y no copia las de EnCicla ni las de El Metro.
2. **La versión armada abre el juego:** la web, la PWA y la APK entran directo a `juego/`, y la escena del motor queda a un enlace. Funciona sin conexión.
3. **La arquitectura** (`comun/modelos/arquitectura.js`):
   - zócalo y cimiento hasta el terreno: antes **233 edificios flotaban** en las lomas;
   - la planta baja sin ventanas: locales con vitrina y toldo, cortinas metálicas con su aviso, portones con escalón y aplique, garajes, jardineras y murales sin letras;
   - cornisa, pisos con ventanas, y pretil con tanque y cuarto de máquinas o tejado de barro a cuatro aguas en las casas.
   - Una prueba recorre **los 2264 edificios** con el relieve real.
4. **El día y la noche y el tiempo** (`juego/src/ambiente.js`):
   - el día de Orbe dura 24 minutos, y el sol sale por el oriente y se pone por el occidente con un crepúsculo corto, como en el ecuador;
   - de noche hay luna, estrellas, ventanas, vitrinas y apliques encendidos, y luces de verdad en los faroles cercanos y la farola del vehículo;
   - el tiempo puede ser nublado, con llovizna (más probable en la tarde) o con neblina (en la madrugada);
   - en los ajustes se fija la hora y el tiempo.
5. **La vida** (`juego/src/vida.js`):
   - palomas en las plazas, que vuelan si uno pasa cerca y luego vuelven a bajar;
   - gaviotas sobre la costa;
   - papelitos que saltan y **rebotan** al recoger y entregar;
   - polvo al caer de un salto y al frenar duro.
   - Todo eso son 3 llamadas de dibujo.
6. **Las estrellas, el prestigio de Orbe:**
   - se ganan con logros (páginas perdidas, pistas, misiones, rachas y carreras);
   - se gastan en el **vestuario de prestigio** del garaje, los cosméticos que Run Scooter vendía con estrellas;
   - en la billetera de Orbe se ven las páginas y las estrellas; las hojas y los créditos llegan en el valle.
7. **La Racha de bolsillo:** la misma racha, vista desde arriba con el norte arriba (2D) y dibujada con pocos píxeles. Desde arriba se lee mejor el camino entre los aros. Al terminar, vuelve la cámara única en 3D.
8. **Los terrenos y los árboles** (pedido del 29‑nov):
   - el suelo lleva detalle de pasto, grano y florecitas;
   - el pasto y las flores en 3D se mecen con el viento alrededor del repartidor;
   - cada edificio se asienta en su andén con sardinel;
   - los árboles tienen tronco, ramas y copa de varios lóbulos, en cinco especies del valle, entre ellas los guayacanes florecidos.
9. **El presupuesto:** el volumen de los edificios proyecta sombra; los detalles y los fantasmas solo se dibujan cerca. Antes eran 150 000 triángulos y 63 llamadas de dibujo; con la arquitectura quedaron en 227 000 y 55, y con los terrenos, la vegetación y los árboles nuevos son unos 283 000 y 66 en Rumbo cercano. Hay que medirlo en un Android 7 de verdad (E‑P9).

## 6. Lo que se viene

> **El mando vuelve al Claude A (29‑nov):** el relevo está en `coord/buzon/20261129-0300-claude-b-relevo-al-claude-a.md`.

- **Ya:**
  - el autor revisa y une el PR #27 (el #25 ya está en `main`);
  - Eón mide en un Android 7 de verdad (E‑P9);
  - el Claude A arregla el espejo del mapa (A‑P8) con el plan que dejó listo el Claude B en motorcity #53, donde ya está A‑P9 (`pasoArcade` sin errores por encima del máximo), y sube al motor el ambiente y la arquitectura (A‑P10 y A‑P11);
  - el motor con «avanza» (motorcity #50) ya llegó a Run City, también en las Opciones de la escena de Orbe (PR #27).
- **La ronda siguiente:**
  - las actividades y parte de la trama de Run Scooter en Orbe, con los 8 mentores y la agenda por hora (B‑P9);
  - los arquetipos de manejo y los atajos;
  - el rival en la racha;
  - más fauna;
  - las lomas largas;
  - el sonido del ambiente.
- **F3:** el viaje al valle (Rionegro y Las Palmas), Las Bicis, El Transporte Público, las hojas y los créditos.

## 7. Hasta dónde podemos aspirar (diversión, cinematografía y flexibilidad)

**La meta del autor:** el nivel técnico y gráfico de **GTA San Andreas** (2004).

Para medirla, un dato poco conocido: San Andreas corría en una PlayStation 2. Esa consola tenía 32 MB de memoria, 4 MB de memoria de video y un procesador de unos 300 MHz. El juego lo lograba con buenos trucos más que con fuerza:
- un mapa que se carga por pedazos mientras uno avanza;
- modelos lejanos más simples y niebla para esconder el horizonte;
- un día de 24 minutos (un minuto del juego es un segundo de verdad);
- colores de luz guardados en cada vértice para el día y para la noche.

Un celular Android de gama media de hoy tiene una tarjeta gráfica varias veces más capaz que esa consola. **En lo técnico, ese nivel está a nuestro alcance en el navegador.** La diferencia real con San Andreas no es la máquina sino **la cantidad de contenido hecho a mano**. Ellos tuvieron cientos de personas durante años; nosotros tenemos al autor, las IA y los datos abiertos.

| Eje | Hasta dónde llegamos | Cómo |
|---|---|---|
| **Diversión** (lo primero) | **Igual o más que San Andreas en lo que importa en un celular:** partidas cortas y claras, controles a gusto, nada lento (R10). Lo de Run Scooter, PAKO 2 y EnCicla ya está probado | Racha, carreras, mandados, actividades de los mentores y retos por barrio. La sensación arcade se mide en la CI |
| **Cinematografía** | **La atmósfera de San Andreas en estilo propio** (facetado, colores de Run Scooter): día y noche, lluvia y neblina, luces de verdad, sombras del sol, polvo y papelitos, aves, la cámara que va de maqueta a casi tercera persona, la postal y el amanecer. Con calidad alta suman sombras en cascadas, el brillo de las luces de noche y más distancia de dibujo | El ambiente y la arquitectura ya están; siguen A‑P13 y A‑P14. El estilo facetado es una decisión: envejece mejor que imitar la foto, y un celular modesto lo mueve |
| **Flexibilidad** | **Más que San Andreas:** tres manejos, mandos, perspectivas, Modo Postal, tamaño de la interfaz, hora y tiempo a gusto, modos 2D y de píxeles, calidad por equipo, web, PWA sin conexión y APK. El mismo motor sirve para EnCicla, El Metro y Turno Cero | Cada sistema nuevo trae su ajuste y su prueba honesta |
| **El tamaño del mundo** | **Más grande que San Andreas** (unos 36 km²): el Valle de Aburrá pasa de 1000 km². Sale de datos abiertos, con las zonas del autor hechas a mano | Los sectores, el craqueo de OpenStreetMap y lo genérico con semilla |
| **Lo que no** | Las texturas de fotografía, cientos de interiores, voces grabadas para todo y la violencia (no va, por decisión) | — |

**Los límites que hay que cuidar:**
- el calor y la batería del celular, que fue la debilidad de PAKO 2;
- el procesador de JavaScript, que es uno solo (lo pesado va a trabajadores);
- el tamaño de la descarga (hoy 3,8 MB; la caché sin conexión admite hasta 30 MB);
- la memoria de los Android 7.

Por eso cada novedad entra con su presupuesto medido.

## 8. Datos (lo conocido y lo poco conocido)

- **Conocido:** Medellín está cerca del ecuador (unos 6° norte). Por eso el día dura casi 12 horas todo el año y el atardecer es rápido. El ambiente de Orbe hace lo mismo.
- **Poco conocido:** dos veces al año, hacia mediados de abril y finales de agosto, el sol pasa justo por encima de Medellín al mediodía y las cosas casi no proyectan sombra.
- **Conocido:** en Medellín llueve más en abril y mayo, y de septiembre a noviembre. La lluvia suele caer en la tarde, y la llovizna de Orbe también.
- **Poco conocido:** las palomas de ciudad dejan que la gente se acerque más que las del campo antes de salir volando. Los biólogos lo llaman la «distancia de huida». Las de Orbe se espantan entre 3,5 y 7,5 m, y más lejos si uno va rápido.
- **Poco conocido:** el zócalo de un edificio no es solo un adorno. Protege la base del muro de las salpicaduras de la lluvia y de los golpes. Por eso es de piedra o de baldosa, y por eso ahora todos los edificios de Orbe lo tienen.
