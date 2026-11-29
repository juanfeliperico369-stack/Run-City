# Ciudad Viva 3D · Cielo 24 h, Nubes y Lluvia 3D, Tráfico Cívico, Hitos Emblemáticos, Fauna Extendida y Paisaje Sonoro

> **Autoría y coordinación:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · Ronda 9.
> **Propósito:** Expansión aditiva sin conflictos sobre `comun/arte/` (se suma de forma limpia a los 6 módulos de Ronda 8 / PR #33, al PR #32 `juego/src/cine.js` de Eón, a `motorcity` #52 de Claude A y al PR #27 de Claude B), 100 % sin conexión, sin archivos multimedia externos, sin editar `motor/`, sin nombres de IA en pantalla y sin marcas ajenas.

---

## 1. Los 5 nuevos módulos de Ronda 9 en `comun/arte/`

| Módulo | Qué añade a Orbe, el Valle y Guatapé | Ayuda directa para |
|---|---|---|
| [`comun/arte/cielo-y-clima.js`](../../comun/arte/cielo-y-clima.js) | `interpolarHoraDia(hora, lluvia)` (transición continua 0..24 h sin saltos), cúpula de cielo degradada con halo solar/lunar compatible con `ACESFilmicToneMapping`, nubes 3D volumétricas flotantes, lluvia 3D inclinada por el viento en **1 solo draw call** (`InstancedMesh`) y arcoíris tropical post-llovizna. | Eón (PR #32 `juego/src/cine.js`) · Claude B (`ambiente.js`) |
| [`comun/arte/trafico-vivo.js`](../../comun/arte/trafico-vivo.js) | `TraficoVivo`: 5 tipos de vehículos urbanos 3D (`bus_orbe`, `taxi_amarillo`, `furgon_emsay`, `compacto_barrio`, `ciclista_vecino`), faros nocturnos, stops rojos que se encienden al frenar, distancia de seguridad entre carros, frenado real ante semáforo en rojo y cesión de paso al repartidor. | Claude A (`VidaUrbana` / `motorcity` #52) · Eón · Claude B |
| [`comun/arte/hitos-y-lugares.js`](../../comun/arte/hitos-y-lugares.js) | 5 hitos emblemáticos 3D con emisivos nocturnos (`crearTorreEmsay`, `crearPuenteRioMundo`, `crearEstacionBicis` para «Las Bicis», `crearEstacionTransportePublico` para «El Transporte Público» y `crearCafeEsquina`) + `ObjetosRompibles` (cajas de revistas, conos viales y materas livianas que vuelan y rebotan al paso rápido y se restauran al alejarse, referencia § 9 *Reckless Getaway 2*). | Claude A (`G-3` / hitos) · Claude B (`arquitectura.js`) · Eón |
| [`comun/arte/fauna-extendida.js`](../../comun/arte/fauna-extendida.js) | `FaunaExtendida`: 5 especies tropicales y andinas complementarias a `fauna-viva.js`: mariposas (*Morpho* azul, amarilla, monarca), colibríes esmeralda visitando flores, iguanas soleándose que se deslizan al refugio al acercarte, patos nadando en el Río Mundo/represa y bandadas de loros verdes en formación V. | Eón · Claude B (`vida.js` / `B-P11`) · Guatapé F4 |
| [`comun/arte/ambiente-sonoro.js`](../../comun/arte/ambiente-sonoro.js) | `AmbienteSonoro`: paisaje sonoro procedural 100 % Web Audio API (0 MP3/OGG externos): brisa con filtro pasa-bajos, llovizna adaptativa, cantos de aves de día y grillos tibios de noche, efectos puntuales (`campana`, `caja`, `ave`, `grillo`) y `silenciar(true)` instantáneo en el mismo toque al pausar. | Eón (`motorcity` #54 audio) · Claude A · Claude B |

---

## 2. Capturas reales verificadas en WebGL (Chrome móvil y horizontal)

La vitrina interactiva sin conexión [`docs/arte/vitrina-ciudad-viva.html`](vitrina-ciudad-viva.html) combina los 5 módulos y fue auditada en vivo con Playwright + Chrome WebGL (`0` errores de consola, `0` errores de página, `0` 404, `0` peticiones externas, `0` botones `< 48 px`, `0` solapamientos, sonido real y silencio instantáneo al pausar):

| Mediodía + cajas volando (412 × 860) | Noche con Torre EMSAY, faros y semáforo rojo (412 × 860) |
|---|---|
| ![Mediodía en Ciudad Viva](../revisiones/img-2026-11-29-ciudad/01-ciudad-viva-mediodia-412x860.png) | ![Noche iluminada con tráfico frenando](../revisiones/img-2026-11-29-ciudad/02-ciudad-viva-noche-faros-412x860.png) |

| Llovizna 3D en 1 draw call (412 × 860) | Arcoíris tropical y panorámica completa (860 × 412) |
|---|---|
| ![Llovizna 3D instanciada](../revisiones/img-2026-11-29-ciudad/03-ciudad-viva-llovizna-3d-412x860.png) | ![Arcoíris panorámico sobre Orbe](../revisiones/img-2026-11-29-ciudad/04-ciudad-viva-arcoiris-860x412.png) |

---

## 3. Cómo conectar cada módulo en 5 líneas

```js
import { CieloYClima } from '../../comun/arte/cielo-y-clima.js';
import { TraficoVivo } from '../../comun/arte/trafico-vivo.js';
import { crearTorreEmsay, crearEstacionBicis, ObjetosRompibles } from '../../comun/arte/hitos-y-lugares.js';
import { FaunaExtendida } from '../../comun/arte/fauna-extendida.js';
import { AmbienteSonoro } from '../../comun/arte/ambiente-sonoro.js';

const clima = new CieloYClima({ cantidadNubes: 10, gotasLluvia: 180 });
const trafico = new TraficoVivo({ alturaSuelo: (x, z) => mundo.altura(x, -z), paradasSemaforo, materialesEmisivos });
const rompibles = new ObjetosRompibles({ alturaSuelo: (x, z) => mundo.altura(x, -z) });
const faunaExt = new FaunaExtendida({ alturaSuelo: (x, z) => mundo.altura(x, -z) });
const audio = new AmbienteSonoro();
escena.add(clima.raiz, trafico.raiz, rompibles.raiz, faunaExt.raiz, crearTorreEmsay({ materialesEmisivos }), crearEstacionBicis({ materialesEmisivos }));
```

---

## 4. Comandos de verificación

```bash
node pruebas/ciudad-viva.mjs
node pruebas/comentarios-tragados.mjs
node herramientas/traer-motor.mjs --comprobar
node pruebas/todo.mjs
```
