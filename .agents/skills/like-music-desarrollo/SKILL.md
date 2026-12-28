---
name: like-music-desarrollo
description: Trabajar en Like Music (repositorio Like-Music), el reproductor y contador de música para Android y web, en nueve idiomas, que junta todas las versiones de una canción. Cubre el mapa del código, cómo se reconoce una obra y su versión, el conteo de escuchas, los puentes con Spotify, YouTube y otras apps, el guardado y la APK. Úsala al cambiar cualquier parte de Like Music, o al necesitar en otro proyecto reconocer canciones por título, contar escuchas o leer lo que suena en Android.
---
# Like Music: cómo trabajar

**Comprobar:** `npm run construir && npm run prueba` (1 segundo). El constructor falla si un archivo importa un nombre que no existe, si hay nombres repetidos o un error de sintaxis.

## Mapa
| Archivo | Qué hace |
|---|---|
| `web/js/identidad.js` | `analizar()` → obra (`artista\|titulo`) y versión; `afinar()` con el catálogo; `describir()` arma la frase |
| `web/js/metricas.js` | Funciones puras: `cuenta()`, `construirObras()`, `resumir()`, `hallazgos()` |
| `web/js/historia.js` | Funciones puras del tiempo: `tramoAnterior()`, `hitos()`, `comoHoy()`, `mezcla()`, `coleccion()`, `capitulos()` y `ROCAS` del Corte |
| `web/js/estado.js` · `almacen.js` | Estado único y IndexedDB; `agregarEscuchas()` evita repetidas |
| `web/js/catalogo.js` | MusicBrainz (una consulta por segundo) y Wikipedia |
| `web/js/importar.js` · `etiquetas.js` | Historiales y ZIP · etiquetas de los audios |
| `web/js/reproductor.js` | Cola y controles; `<audio>` en web, servicio nativo en Android |
| `web/js/puentes.js` | Servicios que se abren, YouTube y eventos nativos. **No** volver a conectar la API de Spotify: prohíbe anuncios, trivia y estadísticas |
| `web/js/relatos.js` | Pantallas: Corte, calendario, día y mezcla |
| `web/js/sonido.js` | Ecualizador y volumen parejo en la web; `gananciaAnotada()` y `volumenMedio()` puras. En Android los hacen `ServicioMusica` y `Volumen.java` con la misma regla |
| `web/js/letra.js` | Letras propias: `leerLrc()`, `escribirLrc()`, `lineaEn()` puras; se guardan por versión en `varios/letras` |
| `web/js/esteticas.js` | Estéticas: colores y carátulas. La forma de las piezas, en `estilos.css` por `data-e` |
| `web/js/acogida.js` · `privacidad.js` | Bienvenida, escoger estética y pantalla de datos · texto único de privacidad, también para `privacidad.html` |
| `web/js/cultura.js` · `saber.js` · `trivia.js` | Preguntas (puras, con azar por semilla) · las escritas a mano · rondas, guardado y pantallas |
| `web/js/nube.js` · `cuenta.js` | Juntar equipos (puras) · Drive, archivo propio, cuándo se pone al día y su pantalla |
| `web/js/rastro.js` · `oido.js` | Huella de una grabación (pura) · «¿Qué suena?»: aprender, oír y buscar |
| `web/js/deseos.js` | «Por oír» y resúmenes: `leerCompartido()` y `leerResumen()` puras |
| `web/js/espejo.js` | El espejo: cuentas puras y su pantalla |
| `tools/letras.py` → `web/letras.css`, `web/js/trazos.js` | Letras y contornos. No se editan a mano (`docs/LETRAS.md`) |
| `web/js/salida.js` | «Abrir y contar»: a dónde se fue la persona y qué sonó |
| `android/…/Cuenta.java` · `Archivo.java` | Permiso de Google Drive · archivo que escoge la persona |
| `tools/base.mjs` → `web/base.json` | La base de canciones, de Wikidata (CC0). No se edita a mano |
| `web/js/perfiles.js` · `sala.js` · `sonido.js` · `escoger.js` | Curvas, aparatos, noche y rondas para escoger (puras) · pantalla de Sonido · motor web (`perfilTotal()` suma todo; `oirAsi(p)` suena con un perfil prestado) · escoger con tu canción. Lo que cambie en `deNoche`, `alzaDe` o `correccion` cambia también en `Retrato.java` (`pruebas/retrato.sh`) |
| `Motor.java` · `Capas.java` · `Fino.java` | Reproductor propio de Android: solo entra si se separan capas o se piden bajos por armónicos o espacio de cuarto |
| `web/js/capas.js` = `Capas.java` | Separa voz, batería, bajo y resto. Los dos deben sonar igual: `bash pruebas/capas.sh` |
| `web/js/reconocer.js` | Nombre, álbum y letra desde LRCLIB. `elegirNombre()` y `elegirLetra()` prefieren callar |
| `web/js/mando.js` · `puentes.js` | Mando · `enFoco()` es la única respuesta a «qué suena ahora», aquí o en otra app |
| `web/js/altura.js` | `Altura`: sube o baja el tono sin cambiar la velocidad. `nodoHilo` en vivo (capas + tono) y `tratar` para un archivo completo |
| `web/js/cantar.js` | Turnos a dúo, tu tono, grabar y coser la voz, y la mezcla final. Lo puro no toca la pantalla |
| `web/js/karaoke.js` · `letra.js` | Karaoke: `tonoEn()` (YIN) y `distancia()` sin importar la octava · letras |
| `web/js/buscador.js` · `cinta.js` · `Cinta.java` | Buscar en todo · Video de una escena y MP4 propio · AAC y galería en Android |
| `web/js/vivo.js` · `dial.js` · `dedos.js` | El oído de la radio en vivo · el dial y lo que ha sonado · la luz que sigue la mano en las escenas |
| `web/js/partitura.js` · `prestada.js` | `sabida(f)`: el dibujo de lo que suena, venga de donde venga, aun sin poder oírlo · el reproductor para lo de otras apps, los enlaces pegados y la página de cada app |
| `web/js/mundo.js` · `radio.js` | Costas para el globo (Natural Earth, no se edita) · Radio Browser |
| `web/js/disquera.js` · `tools/canales.mjs` | Busca una canción en el canal oficial del artista con el reproductor de YouTube, sin llave · saca los canales de Wikidata |
| `web/js/toca.js` · `web/js/temas.js` | Mezclas de un toque, sin historial · temas del reproductor y formas de carátula: agregar uno es una línea en `TEMAS`, su dibujo en `tapa()` y su CSS en `.tapa` |
| `web/js/aqui.js` · `extension/` | Reproductores oficiales adentro de la web · extensión que cuenta otras pestañas |
| `web/js/baul.js` | El baúl: los recuerdos de cada canción, con foto y voz |
| `web/js/barrio.js` | Otro barrio: artistas que no se han oído, como una calle |
| `web/js/generos.js` · `tinta.js` | Listas por género · escena de caricatura |
| `web/js/mapa.js` · `amigos.js` · `escenas2.js` | Árbol de géneros · código de gustos sin servidor · siete escenas más |
| `android/…/Efectos.java` · `ServicioSonido` | Sonido de todo el celular; si el fabricante no deja, app por app |
| `web/js/larga.js` | Listas de cualquier largo: `larga(lista, fila)` y `montarLargas()` justo después de escribir el HTML |
| `web/js/lente.js` · `escenas3.js` · `web/sombras/*.glsl` | WebGL compartido con nitidez que se ajusta sola · escenas por dentro · sus sombras (`comun.glsl` va delante de todas) |
| `web/js/inmersion.js` | Esconder botones, mirar moviendo el celular (`MIRADA`), pantalla encendida |
| `web/js/sentimiento.js` · `emocion.js` · `velo.js` | Qué siente la canción: `sentirDe()` y `arcoDe()` puras · su pantalla y el puente de ánimo · la luz, el aire y el objeto que viaja. Un sentimiento nuevo es una línea en `SENTIRES` |
| `web/js/obertura.js` | La apertura de cada estética (`MODOS_O`). La comparte Like Book |
| `web/js/compania.js` | Los personajes: quiénes son, quién sale en cada escena y sus caras. La comparte Like Book: se cambia aquí y se copia allá |
| `web/js/hermana.js` · `leer.js` | El puente con Like Book: canal en la web, enlaces en Android y tres libros por sentimiento (**igual en las dos apps**) · música para leer |
| `web/js/camino.js` · `buscador.js` | Las cinco pestañas y de cuál cuelga cada pantalla (`MADRES`) · el mapa de funciones (`FUNCIONES`, una puerta por destino) |
| `web/js/desarme.js` | La canción vuelta notas para jugar. Puro |
| `web/js/ficha.js` | Tu perfil. Igual en Like Book: lo que cambie aquí se copia allá. `fichaLimpia` antes de pintarlo |
| `web/js/garganta.js` · `fonemas.js` · `lecturas.js` · `voces/` | Voces propias (Kitten TTS 2 Nano en un worker) en seis idiomas (`IDIOMAS_G`; `estadoG(l)` dice si están) y sus `RECETAS`: `ti` timbre, `me` melodía · lectura del español · números, siglas y enlaces en los demás idiomas · pesos partidos en trozos (`docs/VOCES.md`) |
| `web/idiomas/` · `tools/idiomas.mjs` | Traducciones por texto en español · separa los textos, los revisa y arma el cargador |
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
6. El color de una versión es de su **familia** y va con su nombre. La paleta está validada para daltonismo en claro y oscuro: no cambiar un tono sin correr `node tools/paleta.mjs`.
7. En Android el puente `LMAndroid` exige una clave que solo conoce la página propia. Una orden que haga sonar música va por `iniciar()`.
8. Un solo HTML sin librerías; Java sin librerías, salvo `play-services-auth` para la cuenta; mínimo Android 7.

9. Un camino nuevo de escuchas lleva su propio `via`; `mismaEscucha()` evita contar dos veces la misma.
10. Un archivo nuevo de `web/js/` se agrega a `ORDEN` en `tools/construir.mjs`.

## Diseño (1.2, pedido del autor: minimalista, intuitivo, neón, complementarios, amable con la vista)
- **Cifras de capas** (`cifraCapas()` en `arte.js`): dígitos dibujados por nosotros; cada capa de color es una familia de versión, con la original abajo. Son el sello de la app: una por pantalla.
- **Color:** fondo índigo profundo, nunca negro puro. Aguamarina (`--accion`) es lo que se toca; coral (`--contra`) es su complementario, para el acento y lo que baja. El reproductor y la barra toman `tonoDe(canción)`.
- **El brillo** solo va en la cifra principal y en el botón de reproducir. Sin degradados, sin sombras decorativas, sin líneas entre filas.
- Al cambiar un color: `node tools/paleta.mjs` (contraste y daltonismo) debe pasar en claro y oscuro.

## Cada pantalla (3.16)
- Vacío: `<cara-de quien="…">`, una frase y un botón que saque de ahí. Espera: `class="nota busca"`.
- La pantalla se mira en las siete estéticas, de día y de noche, a 360, 393, 820, 1280 y en la tele. Cartel y Onda son las que más ensanchan la letra.
- Nada flotante tapa un control: `acomodarBola()` recoge a Mr Music. Un elemento fijo nuevo pasa por ahí o se esconde.
- El buscador no abre el teclado solo en pantallas táctiles.

## Para todas las personas (3.17)
- Las ocho reglas están en `docs/PARA-TODAS-LAS-PERSONAS.md`. La que más se olvida: un estado nunca se dice solo con color.
- Botón con ficha propia que deba verse igual en las siete estéticas: `all:unset` con `:root[data-e]` y sin `::before` ni `::after`, que ya los usan Cartel y Viñeta.
- Donde se toca al ritmo (escenas, DJ, estudio, karaoke), «Toques firmes» no actúa. Una pantalla nueva así se agrega a esa lista en `app.js`.

## Estéticas (1.6)
- Lo de «Diseño» vale para Neón. Para sumar una estética: ficha en `ESTETICAS`, juegos de cinco colores en `COLORES` (el primero el más oscuro, los dos últimos los más vivos), función en `DIBUJOS`, y en `estilos.css` sus dos bloques `[data-e=x]` y `.oscuro[data-e=x]`. Agregarla también en `tools/paleta.mjs`, que debe pasar.
- La estética cambia letra, forma y dibujo; nunca el orden, los tamaños de toque ni el significado de un color.
- El contorno de las cifras es un filtro (`--brillo`); en las tarjetas lo repite `--contorno` (color, grosor, corrido en x y en y).
- `esteticaDe(semilla)` decide; en «Cambiante» manda el artista. `vestir()` en `app.js` la aplica.
- Si la app empieza a enviar o guardar algo nuevo, se cambia `privacidad.js` en la misma versión.

## Mano propia (1.9)
- **Nada de lo que sale solo:** ni degradados, ni tarjetas redondeadas iguales, ni íconos de catálogo, ni letra de sistema. Cada estética tiene su letra (`--cond`, `--cuerpo`, `--peso`), su marco (`::before`/`::after` con `--m1` a `--m4`) y su manera de marcar la pestaña.
- Un ícono nuevo se dibuja en `arte.js` con dos o tres trazos chuecos a propósito y se mira a 24 px. Un dibujo de carátula nuevo se construye con `pluma`, `pieza`, `redondel` y `rayado` de `esteticas.js`; motivos de aquí (picó, acordeón, requinto, colibrí), no del repertorio de siempre.
- Una pieza con marco se agrega a las listas de selectores de las cuatro estéticas.

## Reconocer, Por oír y espejo (1.9)
- El rastro son pares de picos a 11.025 Hz, uno por archivo en `varios/rastro:<id de pista>`. Si cambia `rastro.js`, los guardados ya no sirven: cambia también el prefijo.
- `reconocer()` prefiere callar: pide 14 coincidencias y el doble que la segunda **obra**.
- Lo compartido siempre se muestra en un formulario antes de guardarse. En Android llega por `compartido`; en la web, por `?titulo=&texto=&enlace=`.
- Un resumen nunca se suma a las escuchas. `ajustes.deseos` (`d:`) y `ajustes.resumenes` (`w:`) viajan en la copia; `varios/espejo` no.
- El espejo habla de costumbres, no de personalidad ni de salud, y cada idea dice de dónde sale.
- `lm-entrada` en `localStorage` es la última pantalla de Inicio, para abrir de una. Todo borrado de datos la quita también.
- `analizar(e)` recuerda por objeto: no cambies `ti`, `ar`, `al` ni `f` de una escucha ya leída; crea otra.

## Idiomas (1.10 y 2.0)
- **El código se escribe en español y no se toca para traducir.** Al compilar, cada texto (cadena o pedazo de plantilla entre etiquetas) se cambia por un número; el cargador arma el código en el idioma de la persona. Los `${…}` son `{0}`, `{1}`… y la traducción puede cambiarlos de orden.
- **Al agregar o cambiar un texto:** `node tools/idiomas.mjs` dice cuántos faltan y cuáles sobran; `node tools/idiomas.mjs faltan en` los lista. Se escriben en **cada** `web/idiomas/*.json`. La prueba falla si falta uno.
- Si la misma palabra cambia de sentido según el archivo: llave `archivo:texto`. Lo que no se traduce (marcas, nombres del ejemplo) va en `igual.txt`.
- **Nunca** compares un texto visible con una expresión en español (`/^La versión/`): en otro idioma no coincide. Usa un dato.
- Palabras en minúscula sueltas solo se detectan en plurales y en la lista `PALABRAS`; si una se escapa, agrégala ahí.
- Fechas y números: siempre con `'es-CO'` en el código, que también se cambia. Listas con `enLista()`, porcentajes con `porciento()`, lugares de la base con `lugarEn()`.
- Países y lugares: `node tools/nombres.mjs` (Wikidata); los que Wikidata confunde, en `nombres-a-mano.json`.
- **Un idioma más:** su línea en `LISTA` (`tools/idiomas.mjs`) y en `acogida.js`, su `.json`, la palabra «canción» en `catalogo.js`, su `values-xx/textos.xml` (indonesio es `values-in`), `Idioma.java`, su nombre en `igual.txt` y `node tools/nombres.mjs`.
- Sirven los idiomas que arman la frase como el español y tienen un solo plural. Japonés, coreano, ruso o árabe piden rehacer antes las frases partidas en pedazos.
- La hora va con `horaDe(h)`; una etiqueta en mitad de frase, con `enMedio(t)` (en alemán no se baja la mayúscula).
- Portugués de Brasil, con «você»; inglés de Estados Unidos.

## Sonido, mando y radio (2.0)
- Nunca se le sube nada a un audífono médico (`RECOMENDADOS.auditivo` va en cero) y todo refuerzo resta su `colchon()` antes para no reventar.
- No prometas lo que Android no da: la antena FM, el códec de Bluetooth ni separar voces en otras apps. La pantalla lo dice.
- Un nombre encontrado se guarda en `varios/nombres`; el original queda en `ti0`/`ar0` y lo que escribe la persona vale más.
- Solo se cuenta una emisora cuando dice qué canción pone; si no, suma tiempo de radio.

## El camino (2.3)
- `camino.js` es puro y manda sobre la navegación: un camino por pestaña. Nunca usar `history.back()` ni `location.replace`: se vuelve con la acción `volver` y se abre con un enlace `#/…` o `andarA(ruta)`.
- Una pantalla nueva se agrega a `MADRES` (de qué pestaña cuelga si se llega de la nada); si va encima de lo que suena, a `ENCIMA`; si se cambia de lado (mes, escena), a `DE_LADO`.
- La cabecera lleva `soloIcono('volver', 'atras', 'Volver')` como hijo directo de `.cab` y un `h1`: `ponerHilo` escribe solo el nombre de la pantalla anterior.
- La pestaña que se ve «Ajustes» usa la ruta `#/puentes`.

## Experiencias, juegos, Jam y carro (3.0)

- **Carro (3.9):** andando siempre hay función. Quien maneja: `carretera.js`, un paisaje sin caras, letra ni destellos (`luzSuave` limita cuánto cambia la luz). Pasajeros: el Cine completo. No pongas el Cine con letra o personajes en la pantalla de quien maneja.
- **Lee `docs/EXPERIENCIAS.md`** antes de tocar escenas. `director.js` decide (puro), `viaje.js` y `cine.js` lo llevan, `cuerpo.js` da poses, `elenco.js` pinta a quien actúa.
- **Escena nueva:** sombra en `web/sombras/` o función en `elenco.js`; ficha en `ESCENAS`; al menos una vibra que la use. Probar con «menos movimiento».
- **Destellos:** nada parpadea más de tres veces por segundo, y lo fuerte solo si la persona lo encendió. Se pregunta siempre en `acceso.js`.
- **Cambio de canción:** el cine se disuelve; no se vuelve a abrir la escena ni se muestran los botones escondidos.
- **Personaje nuevo:** ficha en `COMPANIA`, cara en `ROSTROS` (radio 1, mirando al frente) y su vibra en `LLEVA`. No poner al Alma en todo: es para el cosmos y el teatro.
- **Juegos** (`juegos.js`): van encima de la escena, en `#j-capa`; `escenaConJuego` los abre y `sinEscena` los cierra. El nivel sale de los golpes medidos y la hora sale de `posFoco()`, nunca de un reloj propio. Con radio la hora es la de la página y el nivel crece con `alimentar`.
- **Bolita** (`bola.js`): no tapa controles y no aparece en el cine de quien maneja.
- **Jam** (`docs/JAM.md`): `jam.js` puro; todo lo que llega de otro celular se recorta y pasa por `esc()`. La música nunca viaja por internet.
- **Mezclar sola:** `fusion.js` (puro) y `corrido.js`. Solo archivos propios.
- **Nitidez de las escenas:** la cuida solo el lente (`ceder`, `RITMO` en `lente.js`); `abrirEscena` cuida las escenas sin lente. Una sombra nueva no debe hacer su propio reescalado. El grano va multiplicado por `Y`.
- **El buscador a la mano:** `alcance.js`; el botón es `data-a="alcance"`. `artePista(p, t)` y `arteObra(k, t)` piden la carátula del tamaño en que se ve: 250, 500 o 1200.
- **El baúl:** `baul.js`, `#/baul`. Un recuerdo vive en `ajustes.notas[k]` como `{ t, x, cu, a, lu, co, de, q, f, v }` (`a` año, `cu` lo escrito en «¿Cuándo?», `de` de quién es, `q` guardado aparte, `f` tiene foto, `v` segundos de voz). La foto y la voz están en `varios`, llaves `baul-f:<t>` y `baul-v:<t>`. `limpioBa` cuida lo que llega de una copia. En la nube, `n:` lleva el texto y `e:` lo demás. `vistas.js` lo pinta por `DEL_BAUL`, porque va antes en `ORDEN`. Preguntas nuevas: en `HILOS_BA`, sin «tú» ni «usted», y siempre al final (lo respondido se guarda por su número).
- **Otro barrio:** `barrio.js`, `#/barrio` (la calle de hoy) y `#/barrio/<artista>`. Puras: `semillasB`, `sumarB`, `calleB`, `segundaB`, `temaB` y `casaB`. Estado en `ajustes.barrio` (`d` distancia, `v` lo mostrado, `hoy`); `unirBarrio` lo junta al traer una copia. ListenBrainz: en el POST de `acr-lookup` las llaves van sin corchetes, y `similar-artists` recibe un solo código por llamada.
- **El locutor:** `locutor.js`. `pasoLocutor()` corre con cada cambio y decide si es otra canción. Puras: `huecoPara` (dónde cabe sin pisar un verso), `caben`, `datosLocutor`, `guionLocutor` y `armarPrograma`. Solo dice lo que la app sabe. Una pantalla donde no deba hablar va en `CALLADO`. Para bajar otra página: orden `volumen` en `aqui.js`; si no lo permite, `baja: 'espera'`.
- **Nunca un comentario `//` a mitad de renglón con código después:** se lo traga. Dejó muda la radio de la web de la 2.7 a la 3.4. Hay prueba.
- **Carro:** quien maneja no ve letra, video ni nada para leer. Android Auto solo admite listas y controles.
- **Marca** (`marca.js`): sale del dibujo del autor. Artistas reales, solo como arquetipo.
- **Reconocer:** escucha a los 3,8 / 6,5 / 10 / 14,6 s y al final prueba otras velocidades.

## Web: otras páginas y géneros (3.3)
- **Un solo canal:** `ponerExternas(de, lista, orden)` llena `S.externa` en la web, igual que `EscuchaExterna.java` en Android. `aqui` es la ventanita y `nave` la extensión. Mando, letra y escenas no saben de dónde viene.
- **Página nueva adentro:** su ficha en `CAJAS` (`url`, `lee`, `orden`), `puedeAqui` en `puentes.js`, su enlace en `enlaceDe` y `frame-src` en `web/index.html`. Solo reproductores oficiales, visibles y sin tapar.
- **Un toque y suena:** `abrirAqui` prueba sola las demás páginas; `fija` solo cuando la persona escogió a mano. Nada que instalar en el camino principal.
- **No se inventan escuchas:** un fragmento de 30 segundos no cuenta; si la página no avisa, la persona la suma.
- **Extensión:** `cuenta.js` es puro y se prueba; `fondo.js` guarda a cada paso porque el navegador lo apaga. Lo contado se borra solo cuando la app responde `guardadas`. Al cambiarla, sube su versión.
- **Géneros:** `deEtiqueta` → base → artista → MusicBrainz. Lo que la persona corrige manda y viaja en la copia.
- **Marca:** `PIEZAS_MARCA` y `PIEZAS_LIBROS` en `marca.js`. Nada va encima de las dos cabezas. Íconos: `node tools/iconos.mjs`; tarjeta del enlace: `node tools/tarjeta.mjs`.

## Tele (3.1)
- `tele.js` manda. `ES_TV` (en `base.js`) sale de `window.LM_TV`, del navegador o de `?tv`. Para probar: `dist/index.html?tv` a 960×540 y solo con flechas, Enter y Escape.
- **Pantalla nueva:** todo debe alcanzarse con flechas. Solo se enfocan `a, button, input, select, textarea, summary`; si algo se maneja arrastrando, necesita botones o se esconde con `.tv`.
- **Foco inicial:** `enfocarPrimero()` prefiere `.central`, luego `.principal` a la vista. Después de pintar algo que tarda, se llama otra vez.
- **Panel:** nada brillante se queda quieto en el mismo sitio. `NO_REPOSO` son las pantallas que ya se mueven.
- **Recibir por wifi:** `Recibidor.java` atiende solo con la hoja abierta (y un minuto más), en red privada y con clave. Las canciones van a `Cinta.guardarRecibida`; lo demás llega a la página como `entrada`. `web/recibir.html` lleva sus nueve idiomas adentro.
- El letrero de Android TV se rehace con `node tools/letrero.mjs`.

## DJ, estudio, cine, fila, radio y letra (2.7)
- **DJ:** `golpe.js` (tempo, rejilla y tono, puro) → `mesa.js` (platos, igualar, efectos, grabar) → `dj.js` (pantalla). **Estudio:** `taller.js` suma las notas a mano y solo usa OfflineAudio para sala y compresor: con miles de nodos tardaba 14 s; así, uno. Los sonidos se calculan; nunca meter grabaciones.
- **Lo que se quita, vuelve:** `avisar(texto, volver)` pone «Deshacer». Toda función nueva que borre o saque algo le pasa cómo volver.
- **La mano** (`mano.js`): deslizar, escoger varias y ordenar funcionan en toda fila `<li class="fila" data-ob="clave">`. Una lista nueva de canciones usa `filaBib`, `filaGrupo` o `filaObra` y ya los trae. `listaAjena` y `escribirM3u` (`importar.js`) traen y llevan listas.
- **Lo que sigue** (`fila.js`, `SIGUE`) manda en archivos, video y otras apps. En Android la misma lista viaja como `reserva` para seguir con la pantalla cerrada, y como `ext-fila` a la otra app.
- **Cine:** `guionDe` es puro y no deja que dos cuadros se monten. Cada dirección trae su escena.
- **Mr Music:** una pantalla nueva suma su lección en `LECCIONES` (selector y texto) y, si resuelve una duda, su fila en `RESPUESTAS_MR`.
- **Segundo plano:** `ServicioMusica` entra con `adelante()` cada vez que vuelve a sonar, también tras ceder el sonido. No soltar el primer plano en una pausa pasajera.
- **Radio en vivo:** `ponerLuego(t, niveles)` recibe cada medida con la hora en que se va a oír; `notasVivas()` y `vivoVa()` dan notas, paso, `adelanto` y `hablan`. En la web mide un AudioWorklet: nunca con un reloj de la pantalla, que se atrasa. No le pongas tope de 100 a los niveles: borra los golpes de las emisoras fuertes. Para comprobar la hora, compara el sonido que sale con `OV.notas` y busca el desfase; un promedio de fuerza engaña con música densa.
- **Radio:** `leerDicho` limpia lo que escribe la emisora y `enOrden` decide artista y título contra canciones conocidas. El título viaja con su trozo de sonido (`Sintonia`), no con el momento en que llegó. Las escenas usan `Vista.propia`, sin micrófono.
- **Letra:** todo lo que siga la letra usa `msLetra()`, nunca `posFoco()`. El desfase se guarda por canción (`ajustes.desfases`) y por salida (`ajustes.desfaseSalida`). `correrLetra` devuelve `null` si no es claro: no adivinar.
- **Tablet:** en el código se escribe «celular»; `paraTableta` lo cambia al mostrar.

## Accesibilidad (2.6)
- Los ajustes viven en `S.acceso` y se preguntan con `rige('…')`. Toda animación nueva pregunta `sinMover()`; toda escena con golpes de luz respeta `t.liso`.
- Una pantalla nueva lleva `h1` (de ahí salen el título y el foco), botones con nombre, y se revisa al 200 % de letra: nada cortado.
- Un aviso de texto nunca depende solo del color ni del sonido.
- **Una orden de voz nueva** se agrega a `DICHOS` (`voz.js`) y a `hacerVoz` (`app.js`). La primera frase es la que se enseña; cada idioma escribe las suyas, no una traducción literal, y ninguna puede servir para dos órdenes (hay prueba).
- La voz se entiende en el equipo si se puede; Like Music recibe texto y no lo guarda. `noVoz()` calla y deja de oír.

## Retrato, video y despertador (2.5)
- **`retrato.js` y `Retrato.java` son la misma cuenta.** Si cambia una (filtros, zonas, metas o topes), cambia la otra, y `sh pruebas/retrato.sh` debe dar 0,00 dB. Las metas por género viven solo en `ESTILOS_F`; Android las recibe con la orden `familias`.
- La corrección se queda corta a propósito: perdona diferencias pequeñas, corrige menos de la mitad y nunca pasa de 4 dB por zona. Antes de 1970 no se suben los extremos; en vivo va la mitad; con audífono médico, nada.
- Con otras apps solo se leen niveles y se guardan diez números. Nunca se graba el sonido.
- **Video:** solo el reproductor oficial (`youtube-nocookie.com`), visible, de 200×200 o más, sin tapar nada y solo cuando la persona lo pide. No se descarga ni se deja sonando oculto: YouTube lo prohíbe.
- **Alarmas:** la web manda la lista completa con `mandarAlarmas()`; `Despertador.java` calcula la hora y la repone al reiniciar. Si la emisora no abre en 25 s, timbra el tono del celular: una alarma nunca queda muda.
- Los nombres de primer nivel son únicos en **todos** los archivos de `web/js`: al compilar quedan juntos.

## Buscar y filmar (2.4)
- **Una función nueva de la app se agrega a `FUNCIONES`** (`buscador.js`): grupo, nombre, qué hace, destino y otras palabras con que alguien la buscaría. Así aparece en «Buscar» y en el índice.
- El buscador primero exige que todo coincida; solo si no hay nada perdona errores al escribir (`TODO.tolera`).
- **Video:** `cinta.js` crea otra copia de la escena (`HACER[id]`) y la dibuja con un reloj inventado (`t.ahora`, `t.ms`), nunca con el real. Una escena nueva no debe usar `Date.now()` ni `performance.now()` al pintar. `t.nitido` indica que se está filmando: ahí no se escriben relojes ni textos de pantalla.
- `armarMp4` y `mejorTramo` son puras y tienen prueba. Los lados del video son múltiplos de 16 y el perfil de H.264 no lleva cuadros B: cambiarlo rompe la compatibilidad.
- Archivos grandes hacia Android: siempre con `pasarArchivo` (por pedazos), nunca en un solo texto.

## Radio y viaje (2.2)
- **Sonido en Android:** `Corriente` (conexión, listas .pls y .m3u, títulos) y `Tramas` (corta MP3 y AAC) no usan Android: se prueban con `sh pruebas/radio.sh direcciones.txt`. `Sintonia` guarda unos segundos, decodifica, suena y se reconecta. Lo que no sea MP3 ni AAC (HLS, Ogg) vuelve a `ServicioMusica`, que lo abre con el reproductor del sistema.
- En la radio nunca se salta sola a otra emisora: se queda en la escogida y dice qué pasó (`error` viaja en cada estado).
- **Directorio:** `web/emisoras.json` solo trae lugares y cuántas hay; las emisoras se piden a Radio Browser por zona, país o género. No bajar el directorio entero desde la app.
- `res/xml/red.xml` permite http solo por las emisoras; todo servicio nuevo se agrega ahí como cifrado.
- **Viaje:** `partesDe(pulso)` encuentra los cambios y `rutaDe(partes, azar)` escoge los lugares; las dos son puras. Un lugar nuevo es una escena de `HACER` que se agrega a las listas de `rutaDe`. `D` en las sombras es la distancia recorrida.

## Listas y escenas por dentro (2.1)
- Una lista que pueda pasar de 60 filas va con `larga()`; todas sus filas miden lo mismo. Nada de «Mostrar más». Las acciones leen los datos, nunca las filas del documento: las que no se ven no existen.
- La altura se mueve con `irAltura()`, no con `scrollTo()`.
- **Una escena con lente:** `web/sombras/x.glsl` con `main()`, su ficha en `ADENTRO` y su función en `HACER`. Recibe `T` tiempo, `G` graves, `A` agudos, `B` golpe, `Q` avance de la canción, `N` semilla, `I` mirada, `P[4]` toques (x, y, edad, 1), `V` destello y `C0` a `C4` los colores de la canción. Los textos del GLSL no se traducen.
- Destellos de pantalla: con `destello()`, mínimo 5 segundos entre uno y otro (hay personas sensibles a la luz).
- Se dibuja en un lienzo aparte y se copia al común: así sirve el cartel y todo lo demás de `abrirEscena`.

## Trivia y base (1.7)
- Una pregunta es `{id, q, ops, bien, sabido, raro}` y sale de una función que devuelve `null` si no puede hacerla bien. Ante la duda, `null`: una pregunta falsa cuesta más que una que falta.
- Para sumar un tipo: función en `DE_BASE` o `DE_TUYA` de `cultura.js` y su nombre en `PESO`. Para sumar cultura: fila en `saber.js`, con la correcta de primera y un dato poco conocido comprobado.
- La fecha de la base es de la canción, no de la grabación (`cuadra()`); `claro()` deja fuera raíces dudosas.
- Solo las preguntas sin `k` (las que no dependen de tus escuchas) vuelven como repaso y mueven el nivel.
- `ajustes.trivia` viaja en la copia (`unirTrivia()`).

## Tu cuenta (1.8)
- Cada cosa que viaja es una llave suelta (`g:` gusta, `u:` unión, `a:` acto, `n:` nota, `t:` letra, `l:` lista, `m:` canción de una lista, `e:` escucha quitada) con la hora de su último cambio. Gana la más nueva; un borrado es la hora sin valor.
- **Que algo falte en la copia nunca es un borrado:** si dos equipos escriben a la vez, la siguiente vuelta repone lo perdido.
- Un ajuste nuevo que deba viajar: a `aplanar()`, `desplegar()` y `desempacar()` en `nube.js`, y a `abrirCopia()`. Lo propio de cada equipo (estética, sonido, periodo) no viaja.
- Todo cambio de datos pasa por `guardarAjustes()`, `agregarEscuchas()` o `ponerLetra()`, que avisan por `ENGANCHE.cambio`.
- Si cambia el formato, sube `FORMATO`: una app vieja se niega a tocar una copia nueva.
- `CLIENTE_WEB` vacío esconde Google. Para probar, se cambia al servir el HTML y se simulan `accounts.google.com` y `googleapis.com`.

## Arte y escucha (1.3)
- `pulso.js` mide graves, agudos y golpes del archivo real cada 50 ms. En Android el archivo llega por `/sonido/<id>` (`MainActivity.sonido`).
- `escenas.js`: cada escena es una función `hacer…(o)` que devuelve `pintar(c, w, h, t)` y, si se toca, `toque(...)`. Para sumar una: su ficha en `ESCENAS`, su función en `HACER` y nada más. No repintar la vista mientras el lienzo vive (`pintarEscena` en `app.js`).
- `galeria.js`: obras de tus escuchas; la misma función pinta la pantalla y el cartel. `actos.js`: textos propios con un solo `%s` (la canción).
- Regla: lo que se ve tiene causa (el archivo o tus escuchas) y dice de dónde viene. Referencias: `docs/INVESTIGACION-ARTISTICA.md`.
- `ejemplo.js`: pieza original y nombres inventados; sus ids empiezan por `ej:`. Nunca poner música ni artistas reales.
- Página de muestra: `node tools/construir.mjs && node tools/enlace.mjs`.

## Cara a cara, museo y recuerdos (1.4)
- `versus.js`: `alinear(p, q)` da `t2 = t1 · r + d`; si el parecido es bajo devuelve `seguro: false` y se cambia en el mismo segundo. Solo suena una versión a la vez. No suma escuchas.
- A ciegas no puede haber pistas: ni nombre, ni duración, ni el lado que ya sonaba.
- `ajustes.notas`, `ajustes.duelos` y `ajustes.actos` viajan en la copia: si se agrega otro campo así, sumarlo en `abrirCopia`.

## Livianas (3.18.0)
- **Dos páginas del mismo código:** `dist/index.html` es la web, con el español adentro y los otros idiomas en `dist/idiomas/`. La completa, sin internet, va en `android/app/src/main/assets/index.html` y en la página suelta. Para ver otro idioma en la web hay que servir `dist/` entero.
- **R8 recorta el APK.** Lo que la página llame va con `@JavascriptInterface`. Lo que se busque por su nombre necesita una línea en `android/app/reglas.pro`.
- **Nada se dibuja si nada cambia.** Un lienzo quieto no pide cuadros: usa `G.sacudir()` como el globo de la radio. Lo que late de adorno va en CSS con `transform` u `opacity`.
- **Con poca batería** (`AHORRO.si`) toda escena nueva va a 30 cuadros y con menos puntos.
- Los comentarios de línea entera no llegan a la app: comenta sin miedo.
- **3.20 · Infinite Tree:** `arbol.js` (fuentes abiertas, puro: `PIDE`, `LEE`, `juntarA`) y `raices.js` (pantallas) son **idénticos en Like Book**: se cambian allá o acá y se copian. Lo propio entra por `iniciarRaices(k)` en `app.js`. Una fuente nueva va en `PIDE`, `LEE`, la CSP de `web/index.html` y el texto de privacidad. Rutas `#/arbol/<búsqueda>` y `#/arbol/-/obra`. Nunca enlazar copias sin permiso. Las apps son siempre gratis: no proponer cobros.
- **3.22:** `acordes.js` (croma, acordes, posturas; puro y en el obrero), `pentagrama.js` y `musicxml.js` (puros), `escucha.js` (micrófono compartido: `oirMic(alOir, 'nota'|'acorde')`, `tocarN`, `rasgar`), `atril.js`, `escuela.js`, `grabadora.js`. Una medida nueva que use otro módulo puro se agrega a `ORDEN` y a la lista del obrero en `tools/construir.mjs`. El tono que se muestra sale de `tonoDeAcordes`, no del croma solo.
- **3.21:** `enlengua.js` (traducción y significado de la letra), `cantalo.js` (`#/cantar`, letra → base → karaoke), `tierra.js` (`#/tierra`), `nombres.js`. `jerga.js` y `traductor.js` son idénticos en Like Book. Las listas de países se rehacen con `node tools/artistas.mjs <carpeta con los JSON>`; se leen de la web pública, no van dentro del APK.
- **3.23:** `rastro.js` (huellas de audio), `tonadas.js` (melodía de cada canción) y `tarareo.js` (compara la forma de la melodía) son puros; `oido.js` los junta: el tarareo entra desde el tercer intento. `hueco.js` es `#/escuela/idiomas`.
