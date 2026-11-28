# Plano de Juega EnCicla → el juego EnCicla sobre el mundo de Run City (ingeniería inversa, 28‑nov‑2026)

> **De dónde sale:** `BicicletasUno` 3.11.1, con 100 archivos y unas 18.900 líneas en `src/js`, más el Motor del Valle (`motor-valle/`). **EnCicla es un juego derivado** (R6): conserva su nombre, va en APK aparte sobre el mismo mundo de Run City, con **Gómez** de guía y **solo hojas** como moneda (R5). Dentro de Run City, el mismo sistema se llama **«Las Bicis»**.
> **Lo termina el Claude de EnCicla** en la fase F5. Este plano es su punto de partida.

## 1. Lo que se lleva (lo que gusta y funciona)

| Sistema de hoy | Dónde | Al juego nuevo |
|---|---|---|
| **La sensación arcade de la bici:** acelera, frena, rueda sola y gira ágil | `25-vehiculos.js` (bici: máx. 60, acel. 30, freno 72, rodada 40 ×WK; a pie: máx. 26, acel. 90, freno 170) y `30-ride.js` | **Es la vara de la R10 para los 3 juegos.** Se miden sus tiempos (de 0 al máximo ~2 s en bici, frenar ~0,8 s, a pie casi al instante) y se copian. |
| **Los 9 oficios:** Usuario (Ciudadanía), Anfitrión (Operación de estación), Mecánico y Bodega (Taller), Apoyo, Técnico y Balance (Operación de campo), Monitoreo (Centro de control) y Supervisor (Coordinación) | `50-modes.js`, `72-oficios2.js` | **La trama de trabajo:** Gómez te da trabajo y subes por los 9 oficios por niveles y metas. Menos turnos, y mejores. |
| **El escalafón** (🏆) | `98n-abierto.js` | **Se exporta:** los niveles y las metas, de Barbosa a Caldas |
| **El modo libre por el valle real,** con ciclorrutas, subidas y bajadas | `20-map.js`, `30-ride.js` y Motor del Valle | **Lo da el mundo de Run City,** ya en 3D |
| **El turismo:** 12 sitios y la estación más cercana | `99zz2-turismo.js` | **Se rehace como turismo guiado:** ruta visible y sello al llegar |
| **Los consejos del sistema** (`TIPS`): inscribirse, prestar, devolver, el casco y la inteligencia vial | `10-data*.js` | **Se exportan a JSON:** son la enseñanza real del juego |
| **Las hojas** | (varios) | **La moneda única de EnCicla** |
| **Los minijuegos** | `6x-*`, `99*` | **Se quedan solo los buenos.** Los esbozos que señaló la auditoría (`MGPlaneador`, `MGMetro2D`, `MGPalmas`…) se dejan. |
| **La revista pixel** | (estilo) | Se queda en los modos ya establecidos (R del pedido: el pixel solo en sus modos) |
| **El guardado** (EnCicla 3.x) | `00-core.js` | **Se importa con migración** |

## 2. Lo que no se lleva
- El mundo 2D plano con sus trozos y bocetos: lo reemplaza el mundo 3D de Run City.
- Las cámaras zombis escondidas y los parches `99z*` que envuelven `Ride.update` muchas veces: se rehace limpio.
- Las pruebas que exigen «al menos N opciones o minijuegos» (`revolucion-encicla.js`): se reemplazan por pruebas honestas.

## 3. La historia de EnCicla (borrador, para el autor)
1. **Llegas al valle** y creas tu personaje. Gómez te recibe, te inscribes en EnCicla y prestas tu primera bici.
2. **Conoces la ciudad pedaleando:** el turismo guiado, ir al trabajo o a la universidad en tu bici o en la de EnCicla, y las hojas que te dan implementos de seguridad que sirven en el juego.
3. **Gómez te da trabajo:** de Usuario a Anfitrión… hasta Supervisor, por niveles y metas, recorriendo el valle de Barbosa a Caldas.
4. **Al final,** diseños exclusivos.

## Inventario automático: Juega EnCicla 3.11.1 (src/js) (100 archivos, 18951 líneas)

| Archivo | Líneas | Qué dice su encabezado |
|---|---:|---|
| `00-core.js` | 259 | JUEGA EN CICLA · núcleo (utilidades, guardado, sonido, entrada, vista) |
| `00b-sonido-guardian.js` | 50 | GUARDIÁN DEL SONIDO (Juega EnCicla 3.9.1 · Claude, 25‑nov‑2026) |
| `10-art.js` | 274 | ARTE PIXEL procedural (sin imágenes externas) |
| `19-lugares.js` | 138 | LUGARES REALES DEL VALLE DE ABURRÁ (latitud, longitud) |
| `20-map.js` | 547 | MAPA REAL DEL VALLE DE ABURRÁ (de Caldas a Barbosa) |
| `21-map-art.js` | 105 | DIBUJOS PIXEL DE LOS LUGARES CON POSTAL (se pintan sobre el mapa real) |
| `22-sitios.js` | 277 | SITIOS REALES (v1.5): los lugares importantes del valle con la forma, la altura y el estilo de sus |
| `25-vehiculos.js` | 45 | ---------- Vehículos: un solo registro para los de siempre y los que vienen ---------- |
| `30-ride.js` | 500 | SIMULACIÓN DE ESTACIONES + MOTOR DE RECORRIDO (vista cenital) |
| `35-life.js` | 165 | VIDA URBANA: Tranvía de Ayacucho, Metrocable, peatones y luces nocturnas |
| `40-mg.js` | 589 | MINIJUEGOS (vista panorámica / lateral). Lógica separada del dibujo: |
| `45-mg2.js` | 263 | MINIJUEGOS v0.4 — inspirados en clásicos de puzzle/arcade: |
| `46-mg3.js` | 285 | MINIJUEGOS DE LA OPERACIÓN REAL (v0.7) |
| `50-modes.js` | 688 | MODOS DE JUEGO (escalafón EnCicla) + novedades + mejoras |
| `52-oficios.js` | 422 | OFICIOS REALES DE ENCICLA (v0.7) |
| `55-carrera.js` | 86 | CARRERA DE POSTALES (multijugador): contra un bot o contra un amigo (WebRTC) |
| `57-equipo.js` | 147 | TURNO EN EQUIPO (cooperativo en red, 2 a 4 jugadores) |
| `60-ui.js` | 523 | INTERFAZ + BUCLE DEL JUEGO |
| `65-extra.js` | 90 | LOGROS · INTRODUCCIÓN "¿QUÉ ES ENCICLA?" · TARJETA DE RESULTADO |
| `66-historia.js` | 99 | HISTORIA: un capítulo por turno real (19). Cada turno aprobado |
| `67-personaje.js` | 152 | TU PERSONAJE, RANKINGS, PERSONAJES Y CONTROLES (v0.7) |
| `68-ciudad.js` | 151 | CIUDAD VIVA (v0.8): motos, camiones, ciclistas en las ciclorrutas, caminar en el modo libre |
| `69-calendario.js` | 119 | CALENDARIO REAL (v0.9): el juego sabe qué día es. |
| `69-libre.js` | 316 | MODO LIBRE CON VIDA PROPIA (v0.9) |
| `70-net.js` | 103 | RED: salas de hasta 4 dispositivos con WebRTC, sin servidor propio. |
| `71-tutor.js` | 79 | TUTORIAL OPCIONAL: un compañero del oficio te acompaña en el turno. |
| `72-oficios2.js` | 368 | OFICIOS NUEVOS: PAUSAS ACTIVAS Y RESCATE DE BICIS |
| `72-qr.js` | 249 | QR · codificador propio (modo byte UTF-8, versiones 1–40, ECC L–H) |
| `73-musica.js` | 134 | MÚSICA INTERACTIVA POR ESTILOS: jazz, lo-fi, soft rock y electrónica. |
| `74-sistema.js` | 102 | EL SISTEMA METRO COMO EN «EL METRO» (v1.7.1): trenes, tranvía, Metroplús, Metrocable y sus estaciones con los |
| `75-graficos.js` | 653 | GRÁFICOS: ciudad 3D (suelo dibujado, edificios con volumen y perspectiva) o pixel clásico, |
| `75-lugares3d.js` | 435 | LUGARES EMBLEMÁTICOS EN 3D (ciudad suave, sin cubos) |
| `76-altura.js` | 398 | LO QUE VA EN ALTO (v1.7): el metro en viaducto con sus estaciones elevadas y los puentes de las vías, |
| `76-red-libre.js` | 104 | MUNDO LIBRE EN RED Y COMPETENCIAS PERSONALIZADAS |
| `77-piloto.js` | 212 | VERSIÓN PILOTO: colores para daltonismo, retos con código QR, |
| `78-ciudad-viva.js` | 149 | CIUDAD VIVA: ciclistas y peatones que recorren toda la red de calles hacia un destino, |
| `79-interfaz.js` | 33 | INTERFAZ DEL JUEGO: los avisos aparecen al frente y por poco tiempo, |
| `80-limpieza.js` | 149 | BRIGADA DE LIMPIEZA (una vez al mes): dos supervisores y el anfitrión limpian el habitáculo. |
| `81-controles.js` | 91 | CONTROLES: tipo (joystick fijo, arrastrar en cualquier parte, flechas o inclinar el celular), |
| `82-prestamo.js` | 69 | PRÉSTAMO ENCICLA EN EL MODO LIBRE |
| `83-guion.js` | 197 | GUION (contenido/guion, lo embebe tools/build.js como GUION): |
| `84-mapa-vivo.js` | 91 | MAPA VIVO: el nombre de la comuna o del municipio aparece al entrar, palomas en plazas y parques |
| `85-direcciones.js` | 88 | DIRECCIONES PAISAS (idea de El Metro, hecha para EnCicla) |
| `86-maqueta.js` | 107 | MAQUETA 2:1 en el mapa grande (adaptada de El Metro, src/js/24-iso.js, mismo autor) |
| `87-placas.js` | 77 | PLACAS DE LO POCO CONOCIDO (idea de la auditoría de El Metro): datos curiosos del valle, cada uno en su |
| `88-camara.js` | 185 | CÁMARA (v1.7): pellizcar para acercar o alejar, girar con dos dedos, inclinar (dos dedos hacia arriba o abajo), |
| `89-paseo.js` | 69 | PASEO GUIADO (v1.7; idea del «modo paseo» de El Metro 1.2.0): en el modo libre, la bici va sola de un |
| `90-bot.js` | 59 | BOT DE PRUEBAS: juega partidas automáticas y busca errores |
| `91-modos.js` | 38 | ---------- Modos: registro para sumar juegos nuevos al menú (la carrera sin fin de Run Scooter, por ejemplo) ---------- |
| `91-runner.js` | 488 | RUN ENCICLA · CARRERA SIN FIN EN 3D (v1.8 · M4) |
| `91-taller-arte.js` | 204 | EnCicla · Canvas 2D. Coordenadas locales en metros: x derecha, y frente, z altura. |
| `92-ciclovia.js` | 133 | Contrato MG del juego. La posición longitudinal se mide en metros del vector de ciclorruta. |
| `92-vehiculos.js` | 501 | VEHÍCULOS DEL MUNDO LIBRE Y MEJORAS GRÁFICAS (v1.8 · M3 + M5) |
| `93-trama.js` | 253 | TRAMA DEL MUNDO LIBRE: «RUEDAS Y RIELES DEL ABURRÁ» (v1.8 · M6) |
| `94-revolucion.js` | 118 | LA REVOLUCIÓN v2.0: las dos entregas del plan único, en un solo juego |
| `95-promo.js` | 32 | ARTE PROMOCIONAL: íconos de la app e imagen para compartir (OG) |
| `96-accesible.js` | 28 | ACCESIBLE Y FIEL (traído de la rama revolucion-v2, 2.0.1, al unir las ramas el 20-nov-2026) |
| `97-motor30.js` | 74 | MOTOR CITY 3.0 EN JUEGA ENCICLA (adaptado a su forma: mapa de casillas de 10 m y sprites) |
| `98n-abierto.js` | 34 | MUNDO ABIERTO PRIMERO (Claude, 21‑nov‑2026) · regla del autor para todos los juegos de Motor City: |
| `98o-arreglos.js` | 42 | ARREGLOS DE ENCICLA (Claude, 21‑nov‑2026) · los que Codex describió en coord/buzon/20261120-2121-codex-relevo.md |
| `98p-efectos.js` | 116 | EFECTOS PARA TODO PÚBLICO (v2.1) · portados de Motor City 4.5 (js/88-efectos.js, MC.Efectos) a la vista cenital |
| `98q-manejo.js` | 115 | MANEJO DE LA 4.5 EN LA BICI (v2.1) · lo que el autor pidió para Motor City («ahí yace toda la jugabilidad»), |
| `98r-hud.js` | 64 | HUD LIMPIO (v2.1) · «que nada tape el centro» (MC.UI.verificar de Motor City) y la lectura limpia de los juegos |
| `98s-lectura.js` | 59 | LECTURA CENITAL (v2.1) · la forma de *Hunter Assassin* (Ruby Games) que admira el autor, adaptada a una ciclorruta: |
| `98t-rostros.js` | 124 | ROSTROS DE MOTOR CITY 4.5 EN JUEGA ENCICLA (v2.1) · manera B del informe: el módulo suelto (motor-city/js/71-rostros.js) |
| `98u-caras.js` | 69 | CARAS DE LA GENTE DE ENCICLA (v2.1) · con los rostros de Motor City 4.5 (98t-rostros.js). |
| `98v-claves.js` | 23 | REGISTRO DE CLAVES DEL GUARDADO (v2.1) · tarea 10 de TAREAS-IA.md, traída de la rama `revolucion-v2` (82b242d) |
| `98w-guatape.js` | 365 | RUTA A GUATAPÉ EN BICI (v2.1 · encargo C‑E40 de Motor City 4.0) · un reto de cicloturismo opcional, para todo público. |
| `98x-red.js` | 97 | LA RED COMPLETA DEL METRO, TRAÍDA DE EL METRO (v2.1) · pedido del autor: «usa El Metro para terminar de adaptar las |
| `98y-tamano.js` | 64 | TAMAÑOS E ICONOS (v2.1) · pedido del autor: «mejora los iconos y la información que se muestra en pantalla: a veces hay |
| `98z-portada-viva.js` | 53 | PORTADA VIVA (3.9.1 · Claude, 25‑nov‑2026): el panel animado de la portada sale en el primer instante |
| `99-boot.js` | 23 | ARRANQUE |
| `99a-fluidez.js` | 86 | FLUIDEZ Y CONTROLES (ronda 3.0, Claude) · el autor: «hay modos donde todo está roto y es injugable: los vehículos no se |
| `99b-actividades.js` | 63 | LOS MÓDULOS DENTRO DEL MUNDO ABIERTO (ronda 3.0, Claude) · regla del autor: «todo módulo de juego debe estar presente en el |
| `99c-trucos.js` | 106 | CARRERA SIN FIN EN CICLOVÍAS Y ZONAS DE TRUCOS (ronda 3.0, Claude) · el autor: «el endless runner solo aplica en ciclovías: |
| `99d-mundo3d.js` | 169 | UN SOLO MUNDO 3D (ronda 3.0, Claude) · el autor: «el mundo debe ser 3D, pero no debes crear otro cuando pases a primera o |
| `99e-pulido.js` | 117 | PULIDO DE LOS MODOS «A MEDIAS» (ronda 3.2, Claude) · lo que marcaron la auditoría (tests/auditoria-modos.js) y las capturas: |
| `99f-mundo3d-transporte.js` | 112 | EL TRANSPORTE EN EL MUNDO 3D (ronda 3.2, Claude) · lo que la cenital ya tenía (76-altura.js, 74-sistema.js y 35-life.js), |
| `99g-freerun.js` | 268 | FREERUN EN LA COMUNA 13 Y TRUCOS CON GESTO (ronda 3.2, Claude) · el autor: «lugares tipo skating para hacer paradas o trucos, |
| `99h-valle-vivo.js` | 178 | EL VALLE QUE RECUERDA (ronda 3.2, Claude) · lo 🔜 pequeño del plan (§ 4.2, 4.4 y 4.5) para que el mundo abierto tenga |
| `99i-perdon.js` | 31 | EL PERDÓN EN LOS SALTOS (ronda 3.3, Claude) · como en Celeste («Celeste & Forgiveness», Maddy Thorson): el juego hace lo que |
| `99j-primer-minuto.js` | 48 | EL PRIMER MINUTO FLUIDO (ronda 3.3, Claude) · medido con el perfilador de Chromium y la CPU 4× lenta: cada trozo de ciudad |
| `99k-hoy-valle.js` | 88 | HOY EN EL VALLE (ronda 3.3, Claude) · un solo «siguiente» claro, sin cerrar nada. En el valle compiten por tu atención muchos |
| `99l-vecinos.js` | 85 | LOS ENCARGOS DE LOS VECINOS (ronda 3.3, Claude) · del plan § 4.5: «vecinos con encargos encadenados, 3 a 5 encargos cada |
| `99m-modo-prueba.js` | 73 | 🧪 MODO PRUEBA (ronda 3.3, Claude) · para probar el juego con personas reales (niños, abuelos, amigos) sin internet y sin |
| `99n-controles-liberado.js` | 411 | CONTROLES ÁGILES, TODO LIBERADO, 5 MODOS INFINITY Y TURNO ROGUELITE (v3.3 · Gemini/Antigravity) |
| `99o-mundo3d-camaras.js` | 959 | UN SOLO MUNDO 3D + CÁMARAS COHERENTES + ARTE 3D/2D/PIXEL (v2.2 · Ronda 3.0 · Gemini/Antigravity) |
| `99p-ciclovia-skate-runner.js` | 1067 | MODOS EVOLUCIÓN 3.3 + 5 SKATEPARKS ABIERTOS + RUNNER EN CICLORRUTA (Gemini · Antigravity) |
| `99q-mundo-vivo-rpg.js` | 374 | MUNDO ABIERTO VIVO + HUB DE 22+ ACTIVIDADES + REPUTACIÓN + ARCOS DE MENTORES (v3.3 · Gemini/Antigravity) |
| `99r-ciclo-geometria-gpt6.js` | 106 | OpenAI GPT-6 · Geometría de ciclorrutas y acceso situado al runner (22-11-2026). |
| `99s-ciudad-responde.js` | 77 | LA CIUDAD TE RESPONDE (ronda 3.5, Claude) · traído de Motor City 5.2 «Ciudad viva» (MC.CiudadViva con tono 'familia') y |
| `99t-medir-y-saltar.js` | 76 | 📏 MEDIR ESTE CELULAR Y 🚀 LLEGAR YA (ronda 3.5, Claude) · de Motor City: la página de medición de la 5.2 (`?medir`) y el |
| `99u-todo-junto.js` | 177 | TODO JUNTO (ronda 3.5, Claude) · como el «Todo junto» de Motor City 5.1: lo que hicieron las tres IA, en una sola experiencia. |
| `99v-rendimiento.js` | 150 | RENDIMIENTO QUE SE NOTA (ronda 3.8, Claude) · para pasar la compuerta de publicar.yml (la prueba de GPT-6: 2 km por una |
| `99w-chunks-progresivos.js` | 131 | K-1 · OpenAI GPT-6 + Codex · EnCicla 3.6 |
| `99x-capas-laterales.js` | 64 | K-2 · OpenAI GPT-6/Codex · fondos laterales opcionales. Sin red. |
| `99y-cenital.js` | 83 | 99y · EL CENITAL NUEVO EN EL MODO LIBRE (renacimiento cenital, Fase 2 · Claude, 24‑nov‑2026) |
| `99z-huellas.js` | 101 | 99z · LAS HUELLAS REALES EN EL MODO LIBRE (renacimiento cenital, Fase 3 · Claude, 25‑nov‑2026) |
| `99zz-camara-unica.js` | 65 | LA CÁMARA ÚNICA (3.10.0 · Claude, 25‑nov‑2026) |
| `99zz2-turismo.js` | 78 | MODO TURISMO (3.11.0 · Claude, 26‑nov‑2026) |
