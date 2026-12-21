---
name: like-music-desarrollo
description: Trabajar en Like Music (repositorio Like-Music), el reproductor y contador de música para Android y web que junta todas las versiones de una canción. Cubre el mapa del código, cómo se reconoce una obra y su versión, el conteo de escuchas, los puentes con Spotify, YouTube y otras apps, el guardado y la APK. Úsala al cambiar cualquier parte de Like Music, o al necesitar en otro proyecto reconocer canciones por título, contar escuchas o leer lo que suena en Android.
---
# Like Music: cómo trabajar

**Comprobar:** `npm run construir && npm run prueba` (1 segundo). El constructor falla si un archivo importa un nombre que no existe, si hay nombres repetidos o un error de sintaxis.

## Mapa
| Archivo | Qué hace |
|---|---|
| `web/js/identidad.js` | `analizar()` → obra (`artista\|titulo`) y versión; `afinar()` con el catálogo; `describir()` arma la frase |
| `web/js/metricas.js` | Funciones puras: `cuenta()`, `construirObras()`, `resumir()`, `hallazgos()` |
| `web/js/estado.js` · `almacen.js` | Estado único y IndexedDB; `agregarEscuchas()` evita repetidas |
| `web/js/catalogo.js` | MusicBrainz, Wikipedia e iTunes |
| `web/js/importar.js` · `etiquetas.js` | Historiales y ZIP · etiquetas de los audios |
| `web/js/reproductor.js` | Cola y controles; `<audio>` en web, servicio nativo en Android |
| `web/js/puentes.js` | Servicios, YouTube, Spotify PKCE, eventos nativos |
| `web/js/vistas.js` · `arte.js` · `app.js` | HTML · gráfica · rutas y acciones (`data-a`) |
| `android/…/EscuchaExterna.java` | Mide lo que suena en otras apps |
| `android/…/ServicioMusica.java` | Música en segundo plano |
| `android/…/Registro.java` | Escuchas pendientes hasta que la web las confirma |

## Reglas que no se rompen
1. **Se guarda lo que dijo la fuente** (`ti`, `ar`, `al`, `f`), nunca la conclusión. Así, mejorar `analizar()` mejora también las escuchas viejas.
2. **Una escucha:** `{id, t: inicio, d: ms escuchados, dur, ti, ar, al, f: fuente, via, s: 1 si fue salto}`. No cambiar campos sin migrar.
3. Una marca nueva («en vivo», «remix»…) va en `REGLAS`, **en orden de prioridad**, con un caso en `pruebas/unidad.mjs` y otro que parezca marca y no lo sea («Live Forever»).
4. Todo texto que venga de afuera pasa por `esc()`.
5. MusicBrainz: una consulta por segundo, siempre por `enFila()`. El año sale de `release-group`, no de la grabación.
6. El color de una versión es de su **familia** y va con su nombre. La paleta está validada para daltonismo en claro y oscuro: no cambiar un tono sin volver a validar.
7. En Android el puente `LMAndroid` exige una clave que solo conoce la página propia. Una orden que haga sonar música va por `iniciar()`.
8. Un solo HTML sin librerías; Java sin AndroidX; mínimo Android 7.

## Diseño
Los **estratos**: una canción es una pila de capas y cada capa es una versión. Están en el logo, en las carátulas propias y en la barra de cada canción. Títulos en letra condensada gruesa, sin tarjetas flotantes, sin degradados.
