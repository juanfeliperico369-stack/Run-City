# Plano de Motor City → Motor City 6 (ingeniería inversa, 28‑nov‑2026)

> **De dónde sale:** `motorcity/js`, con 89 fragmentos y unas 12.000 líneas (versión 5.5.2), más el prototipo `motorcity/motor-v6` de Gemini (8 módulos ES con Three.js 0.170).
> **La decisión del autor:** un solo motor para todos, rehecho desde cero con estos planos y mejorado con cada juego (R1). Run City es el primero que lo usa, y Turno Cero el segundo (R8).
> **Cómo se lee:**
> - **Rescata:** la idea o las fórmulas pasan a Motor City 6, reescritas como módulo ES limpio;
> - **Rehace:** se hace nuevo con otra técnica;
> - **Reemplaza:** lo cubre el render único;
> - **Turno Cero:** se guarda para cuando se reconstruya Turno Cero;
> - **Fuera:** no entra.

## 1. Lo que se arregla de raíz (lo que señalaron las auditorías)

| Hoy | En Motor City 6 |
|---|---|
| **8 formas de dibujar:** 2D, panorámica, raster por software, WebGL 1, mundo 3D, Three.js (dos copias), historieta, clásicos | **Una:** Three.js 0.170 fijo, con WebGL 2, instancias, niveles de detalle, recorte por cámara y atlas de texturas. Respaldo mínimo para equipos sin WebGL. |
| **4 físicas de carro** | **Una física** (a pie, ruedas y motor), con las fórmulas de `02-ciencia` y `37-dinamica`, a paso fijo de 60 Hz |
| **Un HTML de 30 MB con todo incrustado** | Módulos ES y **datos por sector** (como máximo 200 KB cada uno), con service worker sin conexión |
| **Parches sobre parches** (envolver prototipos) | Módulos con `import`/`export`, sin envolver nada; cada módulo con sus pruebas |
| **`MC.Bucle`** (paso fijo) existía y nadie lo usaba | **Es el corazón:** todos los juegos corren sobre el bucle fijo con interpolación del dibujo |
| **Mobiliario que no se ve pero choca** | Lo que choca se ve, y lo que se ve choca: un solo registro de objetos |

## 2. Los módulos de hoy y su destino

**Núcleo y ciencia:**

| Hoy | Destino |
|---|---|
| `00-nucleo` | **Rehace:** el núcleo de módulos ES (registro, eventos y versión) |
| `01-inflate` | **Rescata:** descompresión sin librerías (o `DecompressionStream`, con respaldo) |
| `01-sonido-guardian` | **Rescata tal cual:** al salir de la app todo calla |
| `02-ciencia`, `03-economia` y `04-escala` | **Rescata:** las fórmulas con fuente (SI), la economía (las 3 monedas) y la escala real (con `motor-v6/escala.js`) |
| `05-gpu` | **Rescata:** el regulador de calidad y `MC.Bucle` → `nucleo/bucle.js` |

**El mundo y sus datos:**

| Hoy | Destino |
|---|---|
| `10-mundo` (MC4), `10-raster-sector` y `10-sectores` | **Rehace:** sectores binarios por cercanía; se rescata la caché con tope (LRU) |
| `11-red` | **Rescata, y es clave:** el grafo de calles y ciclorrutas, con nodos en los cruces y la curva real de cada tramo. **Es la base de la carrera en la ciclorruta real.** |
| `12-generador` y `14-ondas` | **Rescata:** las reglas de lo genérico (manzanas y casas por comuna, a la manera de Townscaper) |
| `13-cosmos`, `13-globo-gpu` y `13-planeta` | **Turno Cero:** el planeta de ciudades unidas por carreteras |
| `15-terreno` | **Rescata:** las colisiones y los límites reales, y se corrige el mobiliario fantasma |
| `16-estilos` | **Reemplaza:** la dirección de arte de Run City (las paletas de Run Scooter por tema) |
| `valle.js` | **Rescata:** el lector del Motor del Valle, que es la fuente del mapa |

**La ciudad viva:**

| Hoy | Destino |
|---|---|
| `20-tiempo` | **Rescata:** el reloj, el calendario colombiano y el cielo por hora |
| `21-trafico` | **Rescata las reglas,** y se rehacen en 3D con instancias: carros, motos, busetas y peatones, con los semáforos de los cruces |
| `22-transporte` | **Rescata:** los horarios del sistema, que son de El Transporte Público (Rosalba) |
| `24-ambiente` y `89-quimica-mundo` | **Rescata:** el clima, la lluvia, los charcos y el viento |
| `25-ia` y `26-vida-ciudad` | **Rescata la idea:** la gente oye, ve y reacciona. Se rehace en 3D. |
| `26-urbe` y `86-necesidades` | **Fuera** por ahora |
| `27-mobiliario`, `28-naturaleza` y `29-arboleda` | **Rehace en 3D con instancias:** postes, bancas, paraderos, árboles. **Nada pintado en el suelo.** |
| `28-busqueda`, `28-accion-pie` y `28-persecucion` | **Turno Cero** (la persecución sin violencia sirve también para las carreras) |

**El cuerpo, los vehículos y el control:**

| Hoy | Destino |
|---|---|
| `30-personaje` | **Rescata:** un solo cuerpo, que es la base del **creador de personaje** |
| `31-vehiculos` | **Rescata:** un solo registro, más **los 17 de Run Scooter** |
| `32-fisica`, `37-dinamica` y `37-manejo` | **Rehace una sola física**, con sus fórmulas y **la sensación arcade de EnCicla** (R10) |
| `32-objetos`, `32-piezas`, `32-rotos`, `38-vuelcos` y `88-efectos` | **Rescata:** objetos livianos que se rompen y salen volando (Reckless Getaway 2) |
| `33-controles` y `37-flexibilidad` | **Rescata y amplía:** palanca fija o flotante, botones, deslizar, inclinar, zurdo, tamaño y opacidad, y la recomendación al girar el celular |
| `34-camara` | **Rehace:** la cámara de Run City (§ 5 del plan). Se rescatan el perfil cenital, el resorte y el seguimiento del rumbo. |
| `35-seres` y `36-taller` | **Turno Cero** |
| `38-sprites` y `87-pieles` | **Fuera** del mundo 3D. Los paquetes de arte pasan a ser temas. |
| `39-sombras` | **Rehace en Three.js:** el sol por hora y sombras de contacto livianas |

**El dibujo** (todo lo cubre el render único):

| Hoy | Destino |
|---|---|
| `40-dibujo`, `41-vista2d`, `42-vehiculos-lado`, `43-panoramica`, `44-raster`, `45-gl`, `45-gl3d`, `45-z-r6b`, `46-vistas`, `47-clasicos`, `47-colormap`, `47-paralaje-biomas` y `90-three` | **Reemplaza** |
| `45-glb` | **Rescata:** leer modelos glTF |
| `45-pvs` | **Rescata la idea:** la visibilidad calculada antes |
| `45-tres` | **Rehace:** fue el primer Three.js; se rehace sin copias ni cortes |
| `45-y-sitios` | **Rescata:** las fichas de los sitios icónicos, que son **los hitos de las 12 zonas** |
| `47-historieta` | **Rescata el estilo:** el sombreado plano y el contorno de Chinatown Wars, como opción gráfica |
| `47-pista` | **Turno Cero:** las carreras retro pseudo‑3D, como su propio modo |
| `47-seguir` y `50-run` | **Rescata:** seguir la vía real y la idea de «Run en la ciclovía». Ahora es **la carrera de Run Scooter sobre la ciclorruta real**. |

**El juego, la interfaz y el sonido:**

| Hoy | Destino |
|---|---|
| `48-interiores` y `49-hogar` | **Turno Cero** (o después) |
| `60-musica` y `61-sonido` | **Rescata:** la música procedural y el paisaje sonoro |
| `70-interfaz` | **Rehace:** la interfaz común (botones de 44 px o más, sin tapar la vista) |
| `70-mapa` | **Rescata:** el mapa grande, como el de EnCicla |
| `71-rostros` | **Rescata:** los retratos del Señor Lugares, Gómez y Rosalba |
| `80-mecanicas`, `82-lugares` y `85-historias` | **Rescata:** piezas de jugabilidad, lugares con qué hacer y la trama con diversión, reflexión y conciencia |
| `88-vida` | **Rescata:** peso y vida en el mundo |
| `89-exportar` | **Fuera** |
| `90-telemetria` y `92-publico` | **Rescata:** la medición honesta y el público simulado para las pruebas |
| `91-contratos` y `92-guardado` | **Rescata:** el guardado versionado, con migraciones |

## 3. El prototipo de Gemini (`motor-v6`)

| Módulo | Qué se hace con él |
|---|---|
| `escala.js` (escala real) | **Se queda:** pasa a `nucleo/escala.js` con sus pruebas |
| `terreno.js` (relieve SRTM) | **Se queda,** revisado; se une a los sectores |
| `camara.js` (sigue el rumbo, brazo con resorte y transparencia) | **Base de la cámara,** con el § 5 del plan y las pruebas de Codex |
| `texturas.js` | **Se adapta:** colores planos y facetas al estilo Run Scooter, en vez de PBR |
| `personaje.js` (parkour y patineta) | **Se queda la lógica:** coyote time, búfer de salto, saltar muros, deslizar y grind |
| `mundo.js` (zonas detalladas más lo genérico con instancias) | **Se queda la idea;** se rehace con los sectores |
| `skatepark.js` y `main.js` | **Son contenido de juego, no motor:** pasan a Run City |

## 4. La estructura de Motor City 6 (en `motorcity/motor-v6/src`)

```text
nucleo/      bucle fijo con interpolación, eventos, escala, regulador de calidad y guardado versionado
render/      Three.js: escena, materiales de color plano y facetas, instancias, nivel de detalle, transparencia y cielo
camara/      la cámara única (§ 5 del plan)
entrada/     táctil, teclado y mando: esquemas, sensibilidad y personalización
mundo/       sectores por cercanía, relieve, red (grafo de calles y ciclorrutas), lo genérico y los hitos
fisica/      a pie, ruedas, motor, rieles y cables; colisiones
vida/        tráfico, gente, tiempo y clima
sonido/      guardián, efectos y música procedural
ui/          piezas de interfaz comunes
```
