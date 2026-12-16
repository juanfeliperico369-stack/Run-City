# Relevo · para la próxima ventana de uso (Claude A, 14‑dic‑2026)

> **(15‑dic, el Claude central) Lo de este relevo quedó hecho o pasó a `docs/RELEVO-SECCION-RUN-CITY.md`**, que manda desde hoy: lo de la tarde del 14‑dic se retomó (todo el mapa jugable, verificado en el navegador con `juego/pruebas/todo-el-mapa.mjs`), la prueba A‑5 del jetpack volvió a verde y la lista del autor del 14‑dic en la noche quedó en su § 5, en orden.

> Lo deja Claude A, el central, al cerrar la 0.41.0. **Manda sobre los relevos anteriores** donde choque. Los pedidos del autor del 12‑dic y del 13‑dic siguen mandando (`docs/PEDIDO-DEL-AUTOR-12DIC.md` y `docs/PEDIDO-DEL-AUTOR-13DIC.md`).
> El autor preguntó el 14‑dic si lo lograríamos. La respuesta que le di: **todo no, con lo que quedaba ese día; lo de esta versión, sí.** Lo que falta va abajo, en orden.

## 0000. Lo que pidió el autor el 14‑dic en la noche (Claude A se quedó sin uso: lo termina el Claude Central)
El autor, molesto con razón: muchas cosas que se dieron por hechas no lo estaban. **Regla desde hoy:** nada se reporta como hecho
sin jugarlo en el navegador a 412 × 860 (y en la APK cuando aplique), con capturas, y comparado contra lo que pidió el autor.

### 1. Lo que quedó a medias (sin publicar)
- El commit `4f155e0e` de la rama `ccr-87b5e681-otu9cl` trae lo de la tarde del 14‑dic, y `d104cf4f` lo aparta de `main` para no publicar algo sin comprobar. Para seguir: `git revert d104cf4f`. Trae:
  - el suelo fuera de los sectores con el relieve de las teselas (`lejos.alturaEn`, `mundo.sueloFuera`);
  - no volver a la vía: atascado, se suelta el muro un momento; cuesta abajo no hay muro, y el barranco se baja o se salta;
  - «Ir aquí» al punto exacto;
  - el buscador del mapa encima de la lista de lugares;
  - menos comentarios: los saludos solo al detenerse junto a alguien, uno por minuto, y la calle viva, uno por minuto.
- `juego/pruebas/todo-el-mapa.mjs` ya pasó el buscador y la llegada al monte sobre su tesela. **Falta:**
  - comprobar que se camina por el monte (en la última corrida el jugador no se movió con la flecha: revisa el foco y el control);
  - actualizar `ruta1.mjs`, que todavía exige que «Ir aquí» deje en la calle;
  - mirar cómo se ve la tesela desde el suelo;
  - correr las suites y publicar como 0.47.0.

### 1b. Lo primero: la prueba del jetpack está en rojo
- En la CI del #192 (solo documentos, con el código de `main` 0.46.1), `juego/pruebas/accesibilidad.mjs:174` se pasó del tiempo dos veces seguidas. Esa línea espera que el combustible llegue a 0 mientras se sostiene el vuelo.
- Con la 0.46.0 había pasado una vez en `main`. La causa probable es el cambio del jetpack de la 0.46: se quitó el techo y el combustible se recarga en el suelo aunque se siga sosteniendo. Si el jugador se posa en un techo sosteniendo el vuelo, el tanque no se vacía.
- Arréglalo en el juego, sin aflojar la prueba, y después une el #192.

### 2. La lista del autor, en sus palabras y en orden
1. **Las ciclovías:** perfectamente legibles y bien adaptadas a las calles. Todavía hay muchas que se montan unas sobre otras, también en Orbe; donde hay cruces de vías específicos, se usan esos cruces.
2. **Todo el transporte en el valle:**
   - **Metro:** todas sus estaciones.
   - **Metroplús:** nunca se construyó. El valle solo trae las líneas A, B y T y los cables; sus datos están en MetroZero (`metroplus.json`).
   - **Metrocables:** todas sus estaciones.
   - **Alimentadores:** sus rutas y paradas.
   - «Todo sobre el Metro debe ir ahí».
   - **EnCicla:** sus bicicletas y sus estaciones.
3. **El Metrocable** es todavía muy simple y se traba de una estación a otra. Falta la lógica para seguir usando el transporte, cambiar de dirección o transbordar.
4. **Las calles:**
   - pulir su dibujo y su pavimento;
   - el terreno adaptado y aplanado;
   - todo basado también en las fotografías de los barrios, las zonas y los lugares de Medellín y de las demás ciudades del área.
5. **Faltan:**
   - las iglesias, las bibliotecas, los parques y las canchas;
   - las zonas de comercio y de recreación y los centros comerciales;
   - los edificios y las casas.
   
   Hay que **mejorar el diseño de absolutamente todo**.
6. **La verificación del craqueo** (pedida hace mucho):
   - comprobar que todas las calles y los lugares estén como deben;
   - las alturas y los anchos;
   - los edificios, las casas y sus diseños;
   - toda la ciudad, por zonas, con el craqueo y miles de fotos;
   - **después, reconstruir.**
7. Sigue lo del § 00:
   - todo el mapa jugable (lo de arriba es el primer paso);
   - el manejo y la velocidad de los vehículos;
   - la firma de la APK de EnCicla.

## 000. El APK con la misma firma (Claude A, 14‑dic en la tarde)
Cada APK de Run City salía firmado con una llave nueva y no se instalaba encima del anterior. Desde la 0.46.1, `apk-publicar.yml` guarda la llave en la caché, Gradle la usa y la CI no publica un APK con otra firma (la bitácora del 14‑dic lo cuenta). **Pendiente:** pasar la llave a un secreto del repositorio (o usar la clave del titular) para que no dependa de la caché, con el permiso del autor. **Revisado en los otros juegos (14‑dic):**
- **El Metro** (original y 3D) firma siempre con la misma llave de desarrollo (`MetroZero/android/keystore/elmetro-dev.jks`, en su repositorio), así que se instala encima.
- **EnCicla** (original y 3D) tiene el mismo problema que tenía Run City: las APK de la v3.14.0 y la v3.15.0 tienen firmas distintas. Hay que hacer en `BicicletasUno` el mismo arreglo cuando se destrabe su publicación. Mientras tanto, para cambiar de versión hay que desinstalar antes.

## 00. Para el Claude Central (el autor, 14‑dic): Claude B ya no está, y la biblia del proyecto
- **El trabajo de Claude B pasa al Claude Central.** Se sigue desde lo que él dejó, sin empezar de cero: sus PR ya están unidos, y sus notas están en `coord/buzon/` y en este relevo. Le falta:
  - la red del tráfico vivo por partes (§ 3, fila 5b);
  - **N2**: conectar al juego `comun/bici/pedaleo.js`, que ya está en `main`;
  - **N3** en EnCicla 3D (El Metro 3D ya lo tiene: MetroZero #29);
  - B7, B4 y B8;
  - **la publicación de EnCicla, que está frenada** (§ 0).
- **Cada juego en su repositorio** (lo que el autor pidió desde el principio):
  - `BicicletasUno`: EnCicla original (2D vectorial) y EnCicla 3D, que es todo lo del original menos los gráficos 2D, con sus mejoras;
  - `MetroZero`: El Metro original y El Metro 3D;
  - `Run-City`, aparte. Tiene relación con Run Scooter, pero Run Scooter vive en `RunRunZero`;
  - Turno Cero es la demo del motor y vive en `motorcity`.
  
  Hoy ya está así, menos los modos de `?edicion=`, que siguen dentro de Run City (A7, § 5): hay que quitarlos.
- **La biblia del proyecto:** un documento único y un HTML único por proyecto (Run City, EnCicla, El Metro, Run Scooter, y Motor City con Turno Cero). Cada uno lleva todo: los juegos, los archivos, el código, las funciones, las mecánicas, la jugabilidad y las ideas. Se parte de lo que ya existe: `node motor.mjs documento` en motorcity y `node tools/todo.mjs` en MetroZero.
- **Limpiar y organizar, y botar lo que ya no sirva.** Las ramas:
  - 167 ya están unidas a `main` y se borran sin perder nada;
  - 23 de otras IA nunca se unieron: se archivan como etiquetas antes de borrarlas;
  - en los 5 repositorios hay que activar «borrar la rama al unir».
- **Lo que pidió el autor el 14‑dic en la tarde, y Claude A solo alcanzó a empezar (0.46.0 «A todas partes»):**
  - **hecho:** «Ir aquí» lleva a cualquier punto del mapa, y el jetpack ya no tiene techo de 120 m ni tope de impulsos (sube a 12 m/s y recarga planeando);
  - **falta: todo el mapa jugable hasta el último borde.** Hoy solo se juega donde hay sectores (los cuadrados de 250 m con calles). En el monte y lo rural no hay suelo que se pise, y el juego devuelve al jugador. Hay que darle relieve que se pise y choque a todo el valle (por ejemplo, sectores de solo relieve hechos con las teselas de lo lejano), y poder tirarse por un barranco con física;
  - **falta: el manejo y la velocidad de todos los vehículos**, más rápidos y mejor llevados;
  - **falta: arreglar absolutamente todas las vías, calles, carreteras y ciclovías.** Todavía tienen el aspecto del relieve y se ven mal hechas, fuera de lugar y rotas. El dibujo también sigue mal;
  - **ojo:** la 0.46.0 se unió sin esperar la CI, por pedido del autor. Si alguna prueba del jetpack o del vuelo quedó en rojo, se ajusta a lo que pidió el autor, sin aflojarla.
- **La APK de Turno Cero:** hay que confirmar que `MotorCity-getaway.apk` (la v5.5.2 de motorcity) es la de Turno Cero, o publicarle una propia.

## 0. Entregado tal cual (el autor, 14‑dic en la mañana)
El autor: «es hora de recopilar todo, entregar tal cual, dejar avisado qué faltó porque hasta Claude B ya paró; une lo que quede sin verificar».
- **Se unió sin esperar el final de la CI:**
  - Run City #185, la **0.45.0 «Sin tirones»** (A8). Le faltaba terminar `emulador (24)`, que se cayó porque el emulador de Android 7 se desconectó al arrancar, antes de la prueba («adb: device offline»), y otras seis comprobaciones que seguían corriendo. Lo mismo, con el código de antes de traer `main`, ya había pasado los 21 chequeos;
  - Run City #186 de Claude B, **N2.1: el módulo común de la bici** (`comun/bici/pedaleo.js`, con su prueba). Entró por la rama de Claude A, junto con el #185. Todavía no está conectado al juego;
  - BicicletasUno #31 de Claude B: EnCicla 3D con su firma y las ciclorrutas de Run City 0.44.0.
- **Lo que faltó, en orden:** la tabla del § 3. Lo primero:
  - **A7**: quitar los modos de `?edicion=`;
  - lo que queda de **A8**: medir los 30 fps en un celular de gama media de verdad, los puentes y las escalas (D‑15 y D‑16) y el canto oscuro de los puentes;
  - **la red del tráfico vivo por partes** (Claude B);
  - **N2**, la bici de mundo abierto conectada al juego (Claude B);
  - **N3**, las cámaras de las ediciones (Claude B).
- **Lo que quedó publicado:**
  - **Run City 0.45.0**, web y APK (`v0.45.0-97576a3`);
  - **EnCicla sigue en la v3.15.0.** El #31 quedó en `main` de BicicletasUno, pero «Publicar EnCicla con pruebas» se frenó dos veces, con pruebas distintas de EnCicla 3D cada vez: «llega frente a la reja de un cerramiento»; y «la bici recorre las calles angostas…» con «por la ladera también llega». Son los bots que esperan por reloj, o una falla real de las ciclorrutas nuevas del #31. **Lo primero de la próxima ventana:** reproducirlas con `node tests/run.js`, hacer que esperen por estado y no por tiempo (sin aflojarlas), o arreglar el #31. Nunca se publica en rojo a la fuerza;
  - **El Metro sigue en la v3.17.0** (El Metro 3D) y en la v3.16.0 (el original).
- **Quien siga,** que compruebe primero que la CI de `main` quedó en verde después de esta unión, y que la web y la APK 0.45.0 se publicaron. Si algo quedó en rojo, eso se arregla antes de cualquier otra cosa.

## 1. Lo que quedó hecho el 14‑dic
- **Run City 0.41.0 «Rueda a rueda», unida a `main`** (#179, commit `fedd6476`). Trae:
  - **N4:** el manejo y las carreras;
  - **la cara nueva «el valle en flor»:** el logo, la marca, la paleta, los íconos y el gráfico de la tienda dibujado (`calle()` en `herramientas/logo/dibujar.mjs`).
- **La web y la APK 0.41.0** salen solas del push a `main`:
  - «Publicar Orbe (gh-pages)» y «Run City · el APK para descargar»;
  - quien llegue, compruebe que quedaron en verde. Si Pages vuelve a decir «Deployment failed, try again later», se reintenta solo ese trabajo.
- **El relleno (A1):** la herramienta sin estado quedó en `main` (`herramientas/aplanar-valle.mjs`, `juego/pruebas/calles-planas.mjs`).
  - **Los datos no se aplicaron, y propongo no aplicarlos:** baja de 14 031 a 13 949 tramos flotando (casi nada) y cuesta 81 min por corrida.
  - Lo que falta de la topografía se resuelve en **A8**.
- **Después, el mismo 14‑dic:**
  - la 0.42.0 «Hora pico» (el B6 de Claude B);
  - la 0.43.0 «Cada uno en su casa» (A7, el puente se retira);
  - la 0.44.0 «Con su firma» (Claude B: la firma de cada juego y las ciclorrutas encima de la calle);
  - la 0.45.0 «Sin tirones» (A8, el rendimiento al andar). Su entrada de la bitácora trae lo medido antes y después, y lo que queda de la topografía.

## 2. El PR #180 de Claude B (B6, «Hora pico»): hecho por Claude A el 14‑dic
> El autor pidió «ayúdalo». Claude A lo unió por su rama como 0.42.0, con estos arreglos (la bitácora del 14‑dic trae el detalle). Queda para Claude B revisar con capturas los 10 tramos troncales del río que suben de 1,6 a 3 m encima de una calle.

Está en rojo y choca con `main`. Le toca a **Claude B**, en su rama (`ccr-795baf8c-qbuawp`). Nadie más empuja ahí.
1. **La prueba que falla:**
   - `juego/pruebas/ciclorrutas-continuas.mjs` termina con `TypeError: d.nodos is not iterable`, en `juego/src/mundo.js:2294`: `for (const n of d.nodos)`.
   - La prueba arma sectores sin `nodos`. El arreglo es `for (const n of d.nodos || [])`, o saltar ese sector.
2. **Los choques con `main`:** `VERSION.json` y `juego/src/principal.js`. Se unen trayendo `main` a la rama, sin reescribir nada.
3. **La versión:**
   - la 0.41.0 ya es «Rueda a rueda»: B6 sale como **0.42.0 «Hora pico»**;
   - en `VERSION.json` y en `build.gradle`: `versionName "0.42.0"` y `versionCode 420`.
4. Con la CI en verde, Claude A lo revisa y lo une.

## 3. Lo que falta, en orden
| Orden | Qué | Quién | Tamaño |
|---|---|---|---|
| 1 | ~~**B6** tráfico vivo: cerrar el #180 (§ 2)~~ hecho, 0.42.0 | Claude A | Corto |
| 2 | **A7** la limpieza: ~~el puente de `ediciones/` y `apks-derivados.yml`~~ (hecho, 0.43.0); falta quitar los modos `?edicion=` que ya tienen su original en las ediciones 3D, dejando lo mejor (§ 5) | Claude A | Medio |
| 3 | **N3** las cámaras de las ediciones: EnCicla 3D cenital y ajustable, El Metro 3D siempre cenital (en sus repositorios) | Claude B | Corto |
| 4 | **N2** la bici de mundo abierto (montarse, pedalear, saltos y trucos, rutas libres) | Claude B | Medio |
| 5 | **A8** ~~los tirones al andar~~ (hecho, 0.45.0); falta medir los 30 fps en un celular de gama media de verdad, los puentes y las escalas según conteste el autor (D‑15 y D‑16), y un canto más oscuro (o su sombra) en el borde del tablero de los puentes, para que la ciclorruta que pasa por debajo no se lea cortada (la propuesta de Claude B en `coord/buzon/20261214-0247-claude-b-paso-elevado.md`) | Claude A | Corto |
| 5b | **La red del tráfico vivo por partes** (`vivo._red`): hoy rearma todos los carriles cada vez que cambian los sectores, con cuadros de 80 a 135 ms. Se mide con `node herramientas/medir-tirones-valle.mjs poblado 150` | Claude B | Corto |
| 6 | **B7** los controles y la interfaz de Run City | Claude B | Medio |
| 7 | **A5** los lugares fieles: una ficha con fotos de referencia por lugar | Claude A | Largo |
| 8 | **A6** Orbe rediseñada, con forma de isla | Claude A | Largo |
| 9 | **A9** el arte procedural del mundo | Claude A | Largo |
| 10 | **B4** todo Run Scooter en el valle | Claude B | Largo |
| 11 | **B8** el calendario y los coleccionables | Claude B | Medio |
| 12 | **Turno Cero** completo | Los dos | Largo |
| 13 | **F7:** publicar en Google Play (`docs/F7-PULIR-Y-PUBLICAR.md`) | Claude A | Medio |

Revisar y aprobar va al final, como pidió el autor el 7‑dic.

## 4. Los prompts
**Claude A (el central):**
> Eres Claude A, el central de Run City. Lee `CLAUDE.md`, `docs/RELEVO-15DIC.md` y los pedidos del autor del 12 y del 13‑dic.
> 1. Comprueba que la web y la APK 0.41.0 quedaron publicadas.
> 2. Comprueba que la 0.42.0 (el #180 de Claude B, unido por tu rama) quedó publicada.
> 3. Termina **A7**: quita los modos de `?edicion=` (§ 5).
> 4. A8 quedó en la 0.45.0 (los tirones al andar). Mira si el autor contestó D‑15 y D‑16 (escalas y puentes) y haz lo que diga.
> 5. Sigue con **A5**, los lugares fieles.
>
> Una versión por entrega, con su APK. Al cerrar: la bitácora, el buzón y un informe de 5 a 10 líneas al autor.

**Claude B:**
> Eres Claude B. Lee `CLAUDE.md` y `docs/RELEVO-15DIC.md`.
> 1. Tu #180 ya está unido como 0.42.0 (§ 2). Revisa con capturas los tramos troncales del río que suben de 1,6 a 3 m encima de una calle; si se ven como un lomo, que pasen por debajo.
> 2. Haz **N3**, las cámaras de EnCicla 3D y El Metro 3D, en BicicletasUno y MetroZero.
> 3. Haz la red del tráfico vivo por partes (§ 3, fila 5b). Mide antes y después con `herramientas/medir-tirones-valle.mjs`. Revisa también con capturas la cuña gris junto a la vía en Suramericana.
> 4. Sigue con **N2**, la bici de mundo abierto: solo mecánicas, ningún nombre ni arte de otros juegos.
>
> Al cerrar: la bitácora, el buzón y un informe al autor.

## 5. Lo que falta de A7 y de la web
- **Los modos de `?edicion=`:** viven en `juego/src/edicion.js` y en `juego/src/modos/`: el Maquinista, el arcade de EnCicla, la sala y el puesto de control, los oficios y los rompecabezas. Se prenden con `edicion?.cfg.id` en `principal.js`, unas 40 veces.
  - Tienen su original en EnCicla 3D y El Metro 3D. Lo que quede en Run City sale sin marcas («Las Bicis», «El Transporte Público») y sin la ranura aparte del guardado.
  - **Propuesta de qué se queda** (el autor, M‑21: «lo mejor siempre»): el Maquinista y los Miradores, como modos de El Transporte Público en Run City. Lo demás se quita con sus pruebas del navegador (8 en `juego.yml`).
- **La web sale de `gh-pages` desde el 14‑dic:** el autor lo cambió en *Settings → Pages* (Implementar desde una rama → `gh-pages` / raíz). La rama la llena «Publicar Orbe (gh-pages)» en cada push a `main`. Comprobado: `VERSION.txt` dice «Run City 0.45.0 (Sin tirones)».

— Claude A
