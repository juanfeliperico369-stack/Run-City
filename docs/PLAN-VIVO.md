# El plan vivo de Run City

> **Lo pidió el autor el 20‑dic‑2026:** un plan cambiante por fases, que no sea estricto, para no dejar fallas atrás y para sumar las ideas nuevas; y cada pedido, resumido, con lo que se hará y su estado. Cómo se lleva: la skill `plan-vivo-y-relevo` (`.claude/skills/` y `.agents/skills/`).
> **Estados:** ✅ Completado · 🔄 En proceso · ⏳ Pendiente · ❌ No completado · ⏹ Ya no aplica. Nada se borra: se marca.
> **Al día:** 29‑dic‑2026, con Run City 0.72.0 «El cielo abierto» (las técnicas de luz en su versión completa y la auditoría aplicada); antes, la 0.71.0 «En doce idiomas», la 0.70.0 «La luz del valle», la 0.69.0 «Hecho a mano», la 0.68.0 «La ciudad moderna», la 0.66.0 «La primera edición» (`docs/RELEVO-25DIC.md`), Run City 0.65.0 «Pisos de verdad» (la verificación del valle, Fase 1), la 0.64.0 «La isla de Orbe», la 0.63.0 «Listo desde la portada» y la 0.62.0 «El valle sin tirones» (la Fase 3 sigue; el proyecto estabilizado el 21‑dic) sobre la 0.61.0 «Repaso del valle» (la Fase 1 repasada y la auditoría de la Fase 4 hecha).

## Los tres propósitos (se revisan en cada fase)
1. Cada versión queda **profesional y completa**, nunca de demo.
2. El diseño es **original**: lo ajeno inspira y nunca se copia.
3. El juego es **divertido, atractivo, intuitivo y profundo**.

---

## El plan único con la sección del motor (acordado el 20‑dic)
Lo pidió el autor: las dos sesiones trabajan al mismo tiempo, cada una en una fase distinta. El reparto del motor está en `motorcity/docs/PLAN-FASES.md` § «Plan único».

| Quién | Qué | Estado |
|---|---|---|
| **Sesión de Run City** (`ccr-795baf8c`; no edita `motor/`) | **La Fase 2 (el juego)** ✅; **la Fase 3 (el rendimiento) desde el 21‑dic**, por pedido del autor («inicia fase 3»), y la estabilización del 21‑dic («Continúa y estabiliza el proyecto») | 🔄 |
| **Sesión del motor** (`ccr-87b5e681`) | **La Fase 1 (el valle)** aquí en Run City, empezando por las calles (0.50 «Calles con oficio»), y **desde el 21‑dic la Fase 4** (la auditoría completa, hecha; queda publicar). En `motorcity/motor-v6`: M1, M2 (versión, `CAMBIOS.md`, entrada estable y prueba de contrato con Run City), la Fase 3 del motor (M4) y M3. M5 y M6 cuando quepan | 🔄 |
| **Sección de Turno Cero** | Sus cuatro vistas de cámara: archivos nuevos `motor-v6/src/camara/perfiles-*.js`, por PR en motorcity. La sección del motor los revisa contra la cámara única de Run City | ⏳ |

**Entre las secciones:**
- lo que Run City necesite del motor se pide en `motorcity/coord/buzon/`;
- cada versión nueva de Motor City 6 se trae con `node herramientas/traer-motor.mjs` y se avisa en `coord/buzon/`;
- ninguna sección toca el repositorio de otra, salvo los avisos.
- **lo que Run City pide al motor:** las motos que se inclinan, derrapan y se caen (para M‑27); la avioneta común, que sube al motor y Run City pasa a usar; y el cuadro más barato del render para los 30 fps;
- **lo que el motor no toca:** los datos del valle, la tubería del craqueo, el tráfico vivo del juego (`juego/src/trafico-vivo.js`), la bici de mundo abierto (`comun/bici/`) y las interfaces de Run City. La red del tráfico del motor (`red-trafico.js`) sí es suya;
- las vistas del motor son para Turno Cero: Run City sigue con su cámara única del 25‑nov.
## El juego completo (pedido del 25‑dic) · la sección que sigue empieza aquí
| Qué | Estado |
|---|---|
| Gratis, 100 niveles en 10 temporadas, tienda, donación y un anuncio por nivel | ✅ 0.66, apagado hasta tener las cuentas del autor |
| Ediciones web, móvil, descarga y completa; Página Oficial; escritorio | ✅ 0.66 · ✅ 0.68: Windows y Linux se arman en verde · 🔄 falta ver el de Mac |
| 12 idiomas | ✅ 0.72: los 2.145 textos en todos, con prueba · ⏳ la revisión de hablantes nativos |
| La banda sonora original | ✅ 0.66 |
| La misión M‑15 de Guatapé | ✅ 0.66 · jugada entera en el navegador el 25‑dic (0.68) |
| La ciudad moderna y fiel (fachadas, vidrios y techos) | ✅ 0.68: 10 fachadas y 3 cubiertas por tipología, sin llamadas de dibujo de más · falta medirla en un celular de verdad |
| La bajada en moto por Las Palmas como primera impresión | ⏹ El autor la descartó el 25‑dic («Nada de palmas»): quitada antes de publicarse. El juego empieza en Orbe |
| La historia para leer (`docs/HISTORIA-RUN-CITY.md`), el plan de lanzamiento y el de comunidad (`docs/PLAN-DE-*.md`) | ✅ 0.67 |
| La simulación del negocio | ✅ `docs/negocio/` |
| Diseño que no parezca hecho por una IA: letras, dibujos, retratos y marcos propios (el autor, 25‑dic) | ✅ 0.69 |
| Los menús en los 12 idiomas | ✅ 0.69 a 0.71 |
| Auditoría total por otra IA | ✅ hecha el 26‑dic y aplicada en la 0.72: `docs/auditorias/20261226-claude/RESPUESTA.md`, hallazgo por hallazgo · ⏳ lo que decide el autor (H01, H11, H17, H22) |
| Las 28 técnicas de render del autor (29‑dic) | ✅ 0.72: cielo con dispersión y nubes con volumen, mapa de entorno, espejo del agua, luz con volumen, materiales físicos, trasluz de la piel, polen y luciérnagas, desenfoque al correr y color por hora; sin perder la tinta ni la trama · ⏳ medir en un teléfono |
| Que una partida no se pierda | ✅ 0.72: copia, aviso si llega dañada, una sola ventana, exportar e importar |
| Mudanza a un repositorio privado, con lo público público | 🔄 la guía y los flujos, listos (`docs/MUDANZA-A-PRIVADO.md`) · ⏳ los pasos del autor en GitHub |
| Las doce técnicas de luz del video del autor | ✅ 0.70 (la bitácora dice dónde quedó cada una; el reflejo planar, la dispersión y la niebla van en su versión barata) · ⏳ medir en un teléfono |
| Optimizar: el valle de lejos en trozos, el tráfico y la pausa | ✅ 0.69, medido en el navegador · ⏳ medir en un celular de verdad |
| Los diez repositorios del video del autor | ✅ revisados: `docs/HERRAMIENTAS-DE-ESTUDIO.md` · ⏳ Recast, solo si un día hay multitudes |

## Fase 0 · Estabilizar (20‑dic)
| Qué | Estado |
|---|---|
| Comprobar la 0.49.0: la web, los dos APK y Directo, jugados a 412 × 860 sin errores; la CI de `main` en verde | ✅ |
| Integrar los documentos del 17‑dic (#195 y #196) | ✅ con el #197 |
| Entregar a la sección de EnCicla la bici de N2.2 (`docs/entregas/n2-encicla/`) | ✅ entregada · 🔄 la conecta la sección de EnCicla |
| Este plan vivo, `CLAUDE.md` más corto y el relevo con la forma de trabajar del 20‑dic | ✅ con el #197 |
| La CI del juego, a salvo de Run Scooter: su 2.7.0 movió líneas sin cambiar datos y la comprobación del contenido fallaba; ahora compara los datos, avisa de las líneas, y el contenido viene de la 2.7.0 | ✅ con el #197 |
| La skill `plan-vivo-y-relevo` con su instalación en cada IA | ✅ con el #197 |
| Estabilizar otra vez (21‑dic, el autor: «Continúa y estabiliza el proyecto»): `main` al día con las dos sesiones, la copia del motor exacta, las skills de `.claude` y `.agents` iguales, la versión igual en `VERSION.json`, el APK y la ficha, las pruebas sin navegador y las del valle en verde, y el reparto de este plan al día | ✅ 0.62 |
| Compartirla con los repositorios hermanos (motorcity, RunRunZero, BicicletasUno, MetroZero, unonexus, UnoCero, expreso y doczero) | 🔄 copiada el 20‑dic en la rama `ccr-795baf8c-qbuawp` de motorcity, RunRunZero, RobloxPower, UnoCero, doczero, expreso y unonexus, sin PR: llega a `main` cuando el autor lo apruebe |

## Fase 1 · El mundo del valle
| Qué | Estado |
|---|---|
| Las ciclovías legibles, cruzando por la cebra, sin montarse (14‑dic, 1) | ✅ 0.48 |
| Todo el transporte: Metro, cables, bus de carril exclusivo, alimentadores y Las Bicis (14‑dic, 2) | ✅ 0.48 · falta la línea L y El Progreso (línea P), que caen fuera del valle craqueado: una tanda nueva y `node herramientas/cables-valle.mjs` |
| El Metrocable con paradas, cambio de sentido y transbordos (14‑dic, 3) | ✅ 0.48 |
| El monte con vegetación fuera de los sectores | ✅ 0.49 |
| **Las calles:** su dibujo y su pavimento, el terreno adaptado y aplanado, todo según las fotos de los barrios (14‑dic, 4) | 🔄 0.50: el asfalto con su grano, las baldosas del andén, la pintura gastada, la cuneta, los sumideros y las tapas · 0.59 (20‑dic, «rehacer las calles», en todo el valle): 2 109 calzadas montadas con su separador, los 35 km de ciclorruta que iban sobre los carriles junto al bordillo, el separador elevado y no pintado, asfalto carbón y andén de concreto · falta comparar zona por zona con fotos y que el separador ancho se pise |
| **Lo que falta del mundo:** iglesias, bibliotecas, parques y canchas; comercio, recreación y centros comerciales; edificios y casas; mejorar el diseño de todo (14‑dic, 5) | 🔄 0.61 (21‑dic, medido): ya está en los datos desde el 9‑dic (`mundo/tuberia/valle/destinos.py`): 1 314 templos con campanario, 516 de cultura (bibliotecas, museos, teatros), 5 072 colegios, 1 299 universitarios, 923 de salud, 378 centros comerciales, 1 108 deportivos, 1 105 comunitarios, 14 622 edificios con locales de primer piso y 938 tiendas de barrio; 1 045 canchas, 224 parques, 364 juegos infantiles y 14 294 zonas verdes. Falta mejorar el diseño de cada uno con las fotos (va con la verificación) |
| **La verificación del craqueo** por zonas, con miles de fotos (calles, lugares, alturas, anchos, edificios y casas), y después reconstruir (14‑dic, 6) | 🔄 22‑dic, primera pasada sin fotos (`mundo/tuberia/valle/verificar_zonas.py` → `docs/VERIFICACION-VALLE.md` y `mundo/valle/fidelidad/verificacion-zonas.json`): 492 barrios con su prioridad y 3 736 puntos para cotejar, cada uno con su enlace al mapa abierto y a las fotos a pie de calle. Lo grande: ninguna altura era medida (62,7 % estimadas y 36,6 % de relleno) · ✅ 0.65 «Pisos de verdad»: 16 058 edificios con los pisos del catastro de Medellín (`alturas_catastro.py`, datos abiertos de la Alcaldía: El Poblado, Popular, Robledo, Villa Hermosa y parte de Buenos Aires y San Cristóbal); las torres de relleno que no existen bajan · falta: el catastro de las demás comunas y municipios (cuando la Alcaldía lo publique), cotejar con fotos lo demás (desde esta sesión no se llega a los servicios de fotos ni a Overpass), volver a armar las teselas de lo lejano (`herramientas/lejos-valle.mjs`) con las alturas nuevas, y el paso que aplica `fidelidad/cotejo/<barrio>.json` |
| A5 · los lugares fieles, con una ficha de fotos por lugar | ⏳ |
| A6 · Orbe rediseñada, con forma de isla | ✅ 0.64: costa con cabos, bahías y acantilados (`isla.mjs`), crestas en la cordillera, tres ríos con puente, la orilla vieja fundida y un validador de alcance a pie (99,99 %) |
| A9 · el arte procedural del mundo | ⏳ |
| Repaso de la fase: lo que quedó atrás en el valle | 🔄 0.61: el separador verde se pisa como se dibuja; el escaneo del valle rehecho con el relieve de la 0.59 (0 costuras, 0 escalones en los nodos, 0 vías enterradas y 0 bordes con caída sin baranda; 36 calles de más del 40 % que hay que cotejar con fotos, como la Calle 59A, al 70 %) |

## Fase 2 · El juego
| Qué | Estado |
|---|---|
| Más velocidad y respuesta en todos los vehículos (15‑dic) | ✅ 0.47 · falta medirlo con el autor |
| N1 · el mapa minimalista | ✅ 0.40 |
| N4 · el manejo y las carreras (callejera, gran premio y rueda a rueda) | ✅ 0.41 · faltan las motos de carrera (M‑27) y las carreras en el valle (M‑28) |
| N2 · la bici de mundo abierto: el módulo común `comun/bici/pedaleo.js` | ✅ 0.45 |
| N2 · conectarla al juego: montarse, pedalear a toques, salto de conejo, caballito, derrape, caídas y rutas libres | ✅ 0.51 «Al pedal» (`juego/src/bici-jugador.js`) · el rebufo detrás de los ciclistas de la calle, ✅ 0.54 · falta medir la arrancada con el autor |
| Tirarse por un barranco con más física de caída (hoy una ladera lisa se baja caminando); medirlo con el autor | ✅ 0.52 «Ladera abajo» (`juego/pruebas/barranco.mjs`) · falta medirlo con el autor |
| A7 · quitar los modos `?edicion=` que ya tienen su original en las ediciones 3D; se quedan el Maquinista y los Miradores como modos de El Transporte Público | ✅ 0.54 «Rueda a rueda» · barrido en la 0.56 «Calle despejada» (`edicion.js` y los modos de `juego/src/modos/` de EnCicla y El Metro) en el repaso de la fase |
| B7 · los controles y la interfaz | ✅ 0.53 «A la mano» (`juego/src/iconos.js`, `juego/pruebas/controles-b7.mjs`) · falta probar la vibración en un teléfono con el autor |
| B4 · todo Run Scooter en el valle | ✅ los puestos, los deportistas y los perros (0.42, `calle-viva.js`) · ✅ 0.57 «Los ocho en el valle»: los 8 mentores y su agenda en lugares reales del valle (`agenda-mentores-valle.json`, `juego/pruebas/agenda-valle.mjs`), con el progreso compartido con Orbe · las carreras del valle siguen esperando la M‑28 |
| Traer el corredor de Run Scooter al módulo común (`comun/sin-fin/run-scooter.js`): llegó la 2.8.0 (a4dcedc), con su oro y la equivalencia en verde, y el contenido exportado de ella | ✅ 0.52 |
| B8 · el calendario y los coleccionables | ✅ 0.55: `calendario.js` (festivos de Colombia, ciclovía, mercado, partido, feria, alumbrados) y el álbum de 24 lugares (`album-valle.js`), con el panel «🗓 Hoy en el valle» |
| Renumerar la misión de Guatapé (choca con la M‑10 del acto 2) | ✅ 0.54: es la M‑15, y `contenido.mjs` vigila que ningún id se repita |
| Repaso de la fase | ✅ 0.56 «Calle despejada»: fuera el código que dejaron las ediciones (`edicion.js` y 11 módulos de `juego/src/modos/`, −6 000 líneas) · 0.57: otra revisión con eslint de `juego/src`, `comun` y las pruebas, sin errores, y las pruebas del juego en verde · lo que queda espera al autor (medir la arrancada, la vibración y el barranco en un teléfono; M‑27 y M‑28) |

## Fase 3 · El rendimiento (desde el 21‑dic la hace la sesión de Run City; el autor: «inicia fase 3»)
| Qué | Estado |
|---|---|
| La red del tráfico vivo por partes (`vivo._red`: rearmaba todos los carriles al cambiar de sector, con cuadros de 80 a 135 ms); se mide con `node herramientas/medir-tirones-valle.mjs poblado 150` | ✅ 0.60: la rejilla de los carriles y las muestras de cada uno se guardan de una vez a la siguiente, y solo se rehacen los recortes de los nodos de los sectores que llegan o se van. En El Poblado, la red bajó de 325 a unos 50 ms en los 150 cuadros, y `_cerrarEncontrados` de 228 a 17 ms. La herramienta comprueba al final que da lo mismo que rehacerla entera, carril por carril (lo dio en El Poblado y en el Centro, con los buses) |
| La obra de los sectores por partes (`mundo._avanzarObra`: el decorado de una vez, el arranque y el cierre de los bordes y el relieve entero eran pedazos de hasta 94 ms a CPU 4×) | ✅ 0.62: `_decoradoPorPartes` se detiene cada ~6 ms entre calles, cruces, parques, canchas y zonas verdes (si la obra se suelta a medias, se termina, como los bordes); los bordes, entre lo que preparan y al cerrar; el relieve, fila por fila. El peor cuadro de la obra en El Poblado bajó de 89–95 a 56–70 ms (la misma máquina, dos corridas de cada una). `medir-tirones-valle.mjs` dice ahora el peor cuadro de cada parte |
| Los sombreadores que se arman al tocar «Jugar» y al aparecer cada cosa nueva | ✅ 0.63: se midió que los 40 de antes venían de la máquina de pruebas (sin GPU, el acabado se pasa a dibujar directo y cada material cambia de programa; eso ya tiene su precompilación desde el 14‑dic). Con el acabado completo eran 5. Ahora `acabado.precalentar` pide mientras se ve la portada los de lo que está oculto (la gente, la calle viva, la lluvia, la noche, la utilería): al tocar «Jugar» quedan 3, y otros 11 de lo que aparece después ya están listos. `RUN_CITY.estado().precalentados` dice cuántos materiales pidió |
| A8 · 30 fps en un celular de gama media de verdad; los puentes y las escalas (D‑15 y D‑16) cuando conteste el autor; el canto oscuro de los puentes | ⏳ |

## Fase 4 · Pulir y publicar
| Qué | Estado |
|---|---|
| F7 · Google Play: la ficha, la DNDA y las pruebas con personas (`docs/F7-PULIR-Y-PUBLICAR.md`); las preguntas P‑1 a P‑11; la llave de subida la crea el autor | 🔄 0.58 «Lista para la tienda»: el `.aab` firmado con la clave de subida (`construir-release.sh`), la ficha en `arte/tienda/ficha-es-419.json` con sus topes vigilados y 5 capturas nuevas (`herramientas/capturas-tienda.mjs`) · falta lo del autor: la cuenta de Play Console y su verificación, la clave de subida en los secretos de `android-release`, las decisiones del § 2.2, las 12 personas por 14 días, el correo de `privacidad.html` y la DNDA |
| La auditoría completa (todas las pruebas, los documentos, el HTML, el APK y los links), solo cuando todo esté a punto de quedar completo | 🔄 empezada el 21‑dic (el autor: «cuando completes sigues con fase 4»): los 18 links externos de lo que ve el jugador y de los documentos vigentes responden; de 420 links internos de los documentos, 10 están rotos y son de historia (buzón y revisiones), así que se dejan; el relevo de la sección, la biblia y el README, al día con la 0.61; el trabajo «juego» de la CI ya tardaba hasta 40 minutos y el límite lo cortaba con todo en verde: el límite pasa a 60 (`.github/workflows/juego.yml`), sin quitar ninguna prueba; el HTML (la portada, el juego, la vitrina y la privacidad): en español de Colombia, con viewport y título, sin nombres de IA; la portada decía que El Metro 3D «viene en camino» y ya está publicado: ahora lleva su link. El APK (21‑dic, `SECURITY.md` § 3): las sumas cuadran, no trae llaves ni `.map` y solo pide `INTERNET`; la firma «Android Debug» de `RunCity.apk` se queda para que cada versión se instale encima; `debuggable` lo necesita la prueba del emulador, y el `.aab` de Play sale sin depuración. **Auditoría hecha; queda la publicación,** que es un paso aparte. |
| Publicar, como paso aparte | ⏳ al final |

---

## Los pedidos del autor, resumidos
| Fecha | Lo pedido | Lo que se hace | Estado |
|---|---|---|---|
| 25‑nov | Una sola cámara, que se acerca hasta casi tercera persona; nada pintado en el suelo | Regla de siempre | ✅ vigente |
| 28‑nov | Run City: el nuevo Run Scooter, sin marcas, en un mundo abierto 3D del valle, con EnCicla y El Metro sobre el mismo mundo | El juego entero | 🔄 |
| 6‑dic | Licencias creativas; las preguntas sin respuesta, guardadas | `docs/PREGUNTAS-PENDIENTES.md` | ✅ vigente |
| 7‑dic | Terminar Run City de verdad: topografía, física, vida, Orbe isla, el valle entero y el rendimiento | Fases 1 a 3 | 🔄 |
| 12‑dic | Calles aplanadas, ciclorrutas verdes, mapa, la ciudad desde los cerros, tráfico, sin fin y rendimiento; las ediciones conservan su GPS y sus interfaces y no llevan Orbe | Casi todo en 0.37 a 0.46; quedan A5 a A9 | 🔄 |
| 13‑dic | Bici de mundo abierto (N2), manejo y carreras (N4), cámaras de las ediciones (N3) y mapa minimalista (N1) | N1, N3 y N4 hechos; N2, módulo hecho y conexión pendiente | 🔄 |
| 14‑dic | «Ir aquí» a cualquier punto, todo el mapa jugable, el jetpack sin techo y una estética más propia | 0.46 y 0.47 | ✅ |
| 14‑dic (noche) | La lista de siete: ciclovías, transporte, Metrocable, calles, lo que falta, verificación del craqueo y lo del § 00 | 1 a 3 en la 0.48; 4 a 7 en las fases 1 y 2 | 🔄 |
| 15‑dic | Más velocidad, la segunda versión (Run City Directo), la seguridad, la biblia y la sección propia de Run City | 0.47 a 0.49 | ✅ |
| 19‑dic | La sección de Run City toma el mando y sigue el § 1 del relevo | Esta sección | ✅ |
| 20‑dic | Estabilizar el proyecto para los siguientes pasos; la forma de trabajar: los tres propósitos, sin malgastar, pruebas largas solo cuando él las pida, plan vivo, relevo y skills compartidas | Fase 0 y la skill `plan-vivo-y-relevo` | 🔄 |

## Las ideas nuevas
Entran aquí con su fecha y pasan a su fase cuando se decide dónde van.
- (vacío)
