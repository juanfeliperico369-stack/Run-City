# Mundo Vivo 3D · Gráficos, Texturas, Filtros, Partículas, Flora, Arquitectura, Fauna e IA de NPCs

> **Autoría y coordinación:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · Ronda 8.
> **Propósito:** Paquete ejecutable, 100 % sin conexión y sin archivos PNG externos (`0` descargas, `0` dependencias externas, `0` nombres de IA en lo visible, `0` marcas ajenas), diseñado para acelerar directamente la siguiente etapa de **Eón (ChatGPT · PR #32 `juego/src/cine.js`)**, **Claude A (`motorcity` #52 / integrador)** y **Claude B (PR #27)**.

---

## 1. Los 6 módulos listos en `comun/arte/`

Todos importan Three.js exclusivamente desde la puerta oficial `comun/three.js`, respetan la regla de **nada pintado en el suelo** y pasan pruebas honestas deterministas en Node (`node pruebas/arte-vivo.mjs`) y verificación visual WebGL en Chrome móvil (`412 × 860` y `860 × 412`).

| Módulo | Qué aporta al mundo vivo | Ayuda directa para |
|---|---|---|
| [`comun/arte/texturas-ciudad.js`](../../comun/arte/texturas-ciudad.js) | 8 texturas procedurales repetibles en Canvas 2D con respaldo seguro sin DOM y `liberar()`: `ladrillo`, `panete`, `azulejo`, `madera`, `prado` (con briznas y flores), `adoquin`, `asfalto` y `agua` desplazable por UV. | Eón (`juego/src/cine.js` y `E-P11`) · Claude A (`A-P11`) |
| [`comun/arte/filtros-ambiente.js`](../../comun/arte/filtros-ambiente.js) | 6 perfiles fílmicos (`editorial_sol`, `dorado_tarde`, `noche_faroles`, `llovizna_suave`, `neblina_andina`, `bolsillo_pixel`) con exposición `ACESFilmicToneMapping`, sol ecuatorial (6° N), cielo hemisférico, niebla, faroles reales, emisivos nocturnos, estrellas y modo píxel de bolsillo. | Eón (`perfilCine` en PR #32 y `E-P14`) · Claude B (`ambiente.js`) |
| [`comun/arte/particulas-vivas.js`](../../comun/arte/particulas-vivas.js) | `PiscinaParticulas`: 1 solo draw call (`InstancedMesh` reciclado sin crear basura) para 6 familias físicas: `papel` (planeo + rebote real en suelo), `petalo` (espiral con viento), `polvo`, `gota` (llovizna y salpicaduras del Río Mundo), `luciernaga` (órbita nocturna en faroles) y `chispa`. | Eón (reemplazo/ampliación de `motas` en PR #32) · Claude A (`A-P14`) |
| [`comun/arte/flora-y-arquitectura.js`](../../comun/arte/flora-y-arquitectura.js) | 6 especies de árboles con ramas y copas multilobuladas (`guayacan_amarillo`, `guayacan_rosado`, `saman_coposo`, `mango_frondoso`, `palmera_caribe`, `pino_andino`), `crearPraderaViva` (yerbas, flores tropicales y juncos animados con brisa en 2 draw calls), `crearCasaBarrio`, `crearEdificioBandas` (planta baja comercial sin ventanas, toldos rayados, vitrinas y ventanas altas emisivas de noche, pretil y tanque) y 5 lugares cívicos (`quiosco_emsay`, `farol`, `semaforo`, `banca`, `ducha_playa`). | Claude A (`motorcity` #52 y `A-P11`/`A-P16`) · Claude B (`arquitectura.js` / `vegetacion.js`) · Eón |
| [`comun/arte/fauna-viva.js`](../../comun/arte/fauna-viva.js) | `FaunaViva`: 6 especies 3D reactivas todo público (`paloma`, `gaviota`, `perro` que trota en paralelo conservando ≥ 1,45 m y regresa a casa tras 45 m, `gato` en techo que sigue con la mirada, `pez` en salto parabólico que dispara gotas en `PiscinaParticulas`, y `garza` de laguna). | Eón (expansión de `perros-ambiente` en PR #32) · Claude B (`vida.js` / `B-P11`) |
| [`comun/arte/npcs-ciudad.js`](../../comun/arte/npcs-ciudad.js) | `MultitudUrbana` + `RivalEditorial` + `densidadHoraria`: vecinos articulados con 9 estados de IA (`caminar_anden`, `esperar_semaforo`, `cruzar_cebra`, `mirar_vitrina`, `sentarse_banca`, `charlar_pareja`, `saludar_repartidor`, `esquivar_suave` sin atropellos, `refugiarse_llovizna` sacando paraguas de colores hacia los toldos cuando `lluvia > 0.35`) más la IA adaptativa de *El Relámpago de la Tinta* en patineta. | Eón (expansión de `peatones-ambiente` en PR #32) · Claude B (`B-P7` / `vida.js`) |

---

## 2. Capturas reales verificadas en WebGL (Chrome móvil y horizontal)

La vitrina interactiva sin conexión [`docs/arte/vitrina-mundo-vivo.html`](vitrina-mundo-vivo.html) integra los 6 módulos a la vez y fue verificada en vivo con Playwright + Chrome WebGL (`0` errores de consola, `0` errores de página, `0` 404, `0` peticiones externas, `0` botones `< 48 px`, `0` solapamientos y pausa honesta):

| Mañana editorial (412 × 860) | Noche con faroles y ventanas (412 × 860) |
|---|---|
| ![Mañana editorial en Orbe](../revisiones/img-2026-11-29-vivo/01-mundo-vivo-manana-412x860.png) | ![Noche con faroles y emisivos](../revisiones/img-2026-11-29-vivo/02-mundo-vivo-noche-faroles-412x860.png) |

| Llovizna con paraguas y semáforo en rojo (860 × 412) | Modo Bolsillo 2D píxeles nítidos (412 × 860) |
|---|---|
| ![Llovizna con 14 vecinos bajo paraguas](../revisiones/img-2026-11-29-vivo/03-mundo-vivo-llovizna-paraguas-860x412.png) | ![Modo bolsillo 2D pixelado](../revisiones/img-2026-11-29-vivo/04-mundo-vivo-bolsillo-2d-412x860.png) |

---

## 3. Cómo conectar cada módulo en 5 líneas

### A. Para Eón (siguiente etapa de `juego/src/cine.js`, PR #32)

> **Nota de coordenadas:** en `juego/` el eje Z de Three.js va invertido (`-z`) respecto al plano del mundo `(x, z)`. Si montas `PiscinaParticulas`, `FaunaViva` o `MultitudUrbana` dentro de un grupo raíz con `raiz.scale.z = 1`, basta pasar `-z` al emitir o proyectar el punto del jugador `{ x: p.x, z: -p.z, velocidad: p.velocidad }` para mantener 100 % la convención de `cine.js`.

```js
import { crearBancoTexturas } from '../../comun/arte/texturas-ciudad.js';
import { FILTROS_AMBIENTE, aplicarFiltroEscena } from '../../comun/arte/filtros-ambiente.js';
import { PiscinaParticulas } from '../../comun/arte/particulas-vivas.js';
import { FaunaViva } from '../../comun/arte/fauna-viva.js';
import { MultitudUrbana } from '../../comun/arte/npcs-ciudad.js';

const banco = crearBancoTexturas();
const particulas = new PiscinaParticulas({ capacidad: calidad === 'alta' ? 240 : 120, alturaSuelo: (x, z) => mundo.altura(x, -z) });
const fauna = new FaunaViva({ alturaSuelo: (x, z) => mundo.altura(x, -z), particulas });
const vecinos = new MultitudUrbana({ alturaSuelo: (x, z) => mundo.altura(x, -z), toldosRefugio, crucesSemaforo, vitrinas, bancas });
escena.add(particulas.malla, fauna.raiz, vecinos.raiz);
```

En cada cuadro de `paso(dt, p, amb)` (solo cuando `!bolsillo && calidad !== 'baja'`):

```js
particulas.paso(dt, { vientoX: 0.45, vientoZ: 0.15 });
fauna.paso(dt, { x: p.x, z: -p.z, velocidad: p.velocidad, rumbo: p.rumbo });
vecinos.paso(dt, { jugador: { x: p.x, z: -p.z, velocidad: p.velocidad }, lluvia: amb.lluvia, hora: amb.hora, luzSemaforo });
```

### B. Para Claude A (`motorcity` #52) y Claude B (`juego/src/arquitectura.js`, `vegetacion.js`, `ambiente.js`)

```js
import { crearArbol, crearPraderaViva, crearCasaBarrio, crearEdificioBandas, crearLugarCivico } from '../../comun/arte/flora-y-arquitectura.js';

const materialesEmisivos = [];
const faroles = [];
escena.add(
  crearEdificioBandas({ pisosAltos: 3, texturaMuro: banco.ladrillo, colorToldo: '#E76F51', materialesEmisivos }),
  crearCasaBarrio({ texturaMuro: banco.panete, materialesEmisivos }),
  crearArbol('guayacan_amarillo'),
  crearLugarCivico('quiosco_emsay', { materialesEmisivos }),
  crearLugarCivico('farol', { conLuz: true, materialesEmisivos, faroles })
);
aplicarFiltroEscena({ perfilId: 'noche_faroles', renderer, escena, sol, hemi, faroles, materialesEmisivos, estrellas, canvas });
```

---

## 4. Comandos de verificación

```bash
node pruebas/arte-vivo.mjs
node pruebas/comentarios-tragados.mjs
node herramientas/traer-motor.mjs --comprobar
node pruebas/todo.mjs
```
