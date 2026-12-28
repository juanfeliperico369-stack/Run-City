---
name: palabras-desarrollo
description: Trabajar en Palabras (repositorio palabras), el juego de rueda de letras y crucigrama que enseña once lenguas con la historia de Nilo y Errata. Cubre el mapa del código, cómo agregar textos, palabras, ciudades, piezas o idiomas, las tres ediciones, el puente con Android e iPhone, las pruebas y el relevo. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# Palabras: cómo se trabaja
JavaScript sin librerías. `tools/construir.mjs` une `src/*.js` en orden alfabético, los textos, el léxico y las letras en un solo HTML por edición.

## Mapa
| Archivo | Qué hace |
|---|---|
| `src/1-nucleo.js` | `LENGUAS`, `Lexico`, `azar` (semillas), tableros, romanización y repaso |
| `src/2-estado.js` | `S` (partida `palabras.v1`), `EDICION`, `CATS`, `pieza(ciudad, clase)` |
| `src/3-sonido.js` | Música, efectos, `decir` y `escuchar` |
| `src/4-arte.js` | `PALETA`, `panorama(c)`, `nilo(ropa, cara)`, `errata(color, gesto, letra)` |
| `src/5-juego.js` | `jugarTablero(o)` y `EJ`: parejas, oido, escribe, erratas, frase y habla |
| `src/6-pantallas.js` | Pantallas, `nivelar`, `libre`, `postal`, `baul`, `anuncio`, ajustes y arranque |
| `textos/xx.txt` | Secciones `# ui`, `# ciudades`, `# paginas`, `# cartas` y `# frases` |
| `web/pagina.html` | Página oficial; toma sus textos de `# ui` con `data-t` |

## Recetas
- **Texto de interfaz:** la clave va en los diez `textos/*.txt` y se usa con `t('clave')`. El constructor falla si falta en español y las pruebas si falta en otro.
- **Páginas y frases:** cien por lengua y en el mismo orden. La frase 7 dice lo mismo en todas.
- **Significado raro:** `SALTA` (no usar esa acepción), `SENTIDO` (cuál acepción) o `PREFIERE` (qué palabra) en `tools/lexico.py`. Nunca en `datos/lexico/`.
- **Pieza nueva:** respeta `ciudad * 10 + clase`; las partidas guardan ese número.
- **Pantalla nueva:** `pantalla(html, acciones)` con `data-a`. Todo texto pasa por `esc`.

## Reglas
- Una partida vieja siempre abre: los campos nuevos nacen con valor por defecto.
- Lo que llega de afuera (archivo, micrófono, tienda) es ajeno: se valida y se escapa.
- Un anuncio por nivel, solo en la edición `normal` y nunca con `todo`.
- La edición se decide con `<html data-edicion>`: `web`, `normal` o `completo`.
- Prueba vertical (360 × 640), acostado (667 × 375) y computador. Botones de 44 px o más.
- Letra a letra: usa `e.t`, no `e.w.length`; en japonés, chino, hindi y coreano una casilla puede tener varios signos.

## Puente con las apps
El juego llama `window.AndroidBridge` (en iPhone, además, `webkit.messageHandlers.palabras`): `barra`, `hayVoz`, `hablar`, `escuchar`, `guardar`, `compartir`, `comprar`, `precios`, `restaurar`, `anuncio` y `privacidadAnuncios`. Las apps contestan con `alOir`, `alComprar`, `alPrecios`, `msgTienda`, `finAnuncio`, `alPausar`, `bordes` y `atrasAndroid`.

## Antes de entregar
`npm run -s construir && npm run -s prueba`, y un `node pruebas/recorrido.mjs` si cambió una pantalla. Después, `docs/PLAN-VIVO.md`, `docs/BITACORA.md` y `docs/RELEVO.md`.
