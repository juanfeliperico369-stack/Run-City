---
name: formula-x-desarrollo
description: Trabajar en Fórmula X (repositorio Formulax), el juego de carreras 3D con novela gráfica de One Zero · Infinite Tree. Cubre el mapa del código, la mecánica de la X, los niveles, los textos en nueve idiomas, las ediciones, el arte por código, la simulación, la publicación y el relevo. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# Fórmula X: cómo se trabaja
Módulos de JavaScript sin marco, three.js r170 incluida y esbuild. Todo sale en un solo HTML sin internet.

## Mapa
| Dónde | Qué |
|---|---|
| `src/principal.js` | Arranque, bucle, enlaces `#n=34` y `#x=1234` |
| `src/config.js` | Nombre, direcciones y tiendas |
| `src/juego/niveles.js` | Los 100 niveles y `sinfin(semilla)` |
| `src/juego/fisica.js` | `mover()`: la única física de carros |
| `src/juego/carrera.js` | Pista: la X, rivales, rebufo, tiza, `guia()` y `carril()` |
| `src/juego/calle.js` · `vuelo.js` | Ciudad (entrega, fuga, caza, libre) · aire |
| `src/juego/comic.js` | Caras y viñetas en SVG |
| `src/juego/pantallas.js` · `tablero.js` | Menús · lo que se ve al correr |
| `src/juego/catalogo.js` · `negocio.js` | Vehículos y cosméticos · anuncios y compra |
| `src/mundo/` | Material único, pistas, decorado, ciudad y autos |
| `src/idiomas/` | Nueve idiomas con la misma forma; manda `es.js` |
| `src/nucleo/guardado.js` | La partida (`formulax.v1`) y `sanear()` |

## Reglas
- La X es matemática: `d = (v² − u²) / 2b`. Nunca la pongas a mano.
- Nada se crea por cuadro: reutiliza vectores y geometrías. Todo material sale de `MAT`.
- Un texto nuevo va en los nueve idiomas, en el mismo lugar.
- Un campo nuevo de la partida se agrega en `base()` y en `sanear()`; nunca se quita uno.
- Un vehículo es invención propia: ni marca ni silueta reconocible.
- Todo nivel se puede pasar con un solo dedo.
- La edición `movil` es la única que se abre poco a poco. Lo pagado nunca da ventaja.

## Comprobar
```
npm run revisar                     # 1 segundo: ediciones, idiomas, niveles, marcas y llaves
npm run construir                   # página y juego en publicar/
node herramientas/simular.mjs 1 25  # solo si tocaste física, rivales o ciudad; parte los 100 en tandas
npm run docs                        # guion, datos y el HTML con todo
herramientas/apk.sh                 # APK sin Gradle
```
Las pruebas largas, solo cuando el autor las pida.

## Al cerrar
Estados en `docs/PLAN-VIVO.md`, una línea en `docs/BITACORA.md`, `docs/RELEVO.md` al día. Rama y PR; nunca directo a `main` ni `push --force`.
