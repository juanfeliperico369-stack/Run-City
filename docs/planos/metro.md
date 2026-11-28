# Plano de El Metro → el juego El Metro sobre el mundo de Run City (ingeniería inversa, 28‑nov‑2026)

> **De dónde sale:** `MetroZero` 3.12.1, con 82 archivos y unas 12.600 líneas en `src/js`, más su arte (`arte/`) y sus datos (`RED`, `LUGARES`). **El Metro es un juego derivado** (R6): conserva su nombre, va en APK aparte sobre el mismo mundo de Run City, con **Rosalba** de guía y **solo créditos** como moneda, con un **sistema nuevo de bonificaciones** (R5). Dentro de Run City, el mismo sistema se llama **«El Transporte Público»**.
> **Lo termina el Claude de El Metro** en la fase F5. Este plano es su punto de partida.

## 1. Lo que se lleva

| Sistema de hoy | Modo | Al juego nuevo |
|---|---|---|
| **Conduce el Metro:** cabina, panorámica de la línea, frenar con precisión y los pasajeros | `conduce` | **El centro del juego:** trenes de las líneas A y B sobre el viaducto real del mundo 3D, con la física de rieles del motor |
| **Metrocable, tranvía y Metroplús** | `cableviaje`, `tranvia`, `bus` | **Se rehacen sobre sus recorridos reales** en el mundo |
| **La operación de la red:** cambiavías y horarios | `red`, `40-rieles.js` y `48-operacion.js` | **Se exporta la lógica.** Los horarios salen de `22-transporte` del motor. |
| **La historia de Rosalba** | `historia` | **Rosalba es la guía.** La historia se exporta a JSON y se adapta al mundo. |
| **La guía, la Cultura Metro y el turismo** (12 sitios con la estación más cercana de la red) | `guia`, `turismo` | **Se exportan:** el turismo pasa a ser guiado, con ruta visible y sello |
| **La Ciudad Libre** | `libre` | **La da el mundo de Run City** |
| **La carrera y lo arcade** | `carrera`, `arcade` | **Se quedan solo si son buenos.** La auditoría pidió recortar los clones abstractos. |
| **El multijugador local** (cooperativo y duelo) | `multi` | **Se rehace** sobre el bucle nuevo, con las acciones validadas (3.12.1) |
| **Los datos:** `RED` (líneas, colores, estaciones, aperturas y km) y `LUGARES` | `src/data` | **Se exportan tal cual** al mundo, sin marcas en Run City |
| **La Cívica y su saldo** | (varios) | **Pasan a ser los créditos,** con bonificaciones por puntualidad, frenar con precisión, la Cultura Metro y ayudar a los pasajeros |
| **El guardado** (`elmetro.v1`) | `00-core.js` | **Se importa con migración** |

## 2. Lo que no se lleva
- La Ciudad Libre en 2D y su ventana por partes: la reemplazan el mundo 3D y los sectores.
- Los íconos que nadie entiende y los 17 botones de la Ciudad Libre: se rehace la interfaz común.
- La pausa, la caminata y el cooperativo rotos: arreglados en 3.12.1; en el juego nuevo nacen con sus pruebas.

## 3. La historia de El Metro (borrador, para el autor)
1. **Llegas al valle** y creas tu personaje. Rosalba te recibe en la estación, te enseña la Cívica, la Cultura Metro y los transbordos.
2. **Recorres las líneas:** A, B, los cables, el tranvía y Metroplús, con el turismo guiado por las estaciones.
3. **Rosalba te da trabajo en el sistema:** guía, operador de cable, de tranvía y de tren, y operación de la red. Subes por niveles y metas, con los créditos y sus bonificaciones.
4. **Al final,** diseños exclusivos y los Alumbrados.

## Inventario automático: El Metro 3.12.1 (src/js) (82 archivos, 12643 líneas)

| Archivo | Líneas | Qué dice su encabezado |
|---|---:|---|
| `00-core.js` | 232 | EL METRO · núcleo: utilidades, guardado, sonido, música, interfaz |
| `00b-sonido-guardian.js` | 50 | GUARDIÁN DEL SONIDO (El Metro 3.10.1 · Claude, 25‑nov‑2026) |
| `01-inflate.js` | 26 | inflate (deflate crudo) para navegadores sin DecompressionStream · de Juega EnCicla |
| `05-qr.js` | 256 | ---- QR: generador + lector (BarcodeDetector) · adaptado de Juega EnCicla ---- |
| `06-net.js` | 109 | RED LOCAL: salas de hasta 4 jugadores, SIN servidores externos. |
| `10-map.js` | 459 | MAPA REAL DEL VALLE DE ABURRÁ (de Caldas a Barbosa) · casillas de 20 m |
| `11-ciudad2.js` | 453 | CIUDAD VECTORIAL (1.1.0): la ciudad se dibuja como se vive, sin cubos ni escalones. |
| `11-edificios.js` | 367 | CASAS Y EDIFICIOS REALES (1.2.0): cada casa y cada edificio del valle con su huella real (src/data/edificios.js). |
| `11-hitos.js` | 181 | ARQUITECTURA ICÓNICA (1.1.0): los edificios que hacen reconocible a Medellín, con su huella real |
| `11-puentes.js` | 177 | PUENTES Y NIVELES (1.3.0): el mundo tiene altura. |
| `12-red.js` | 122 | LA RED: Metro (A, B), Tranvía, Metrocables, Metroplús, alimentadores y proyectos. |
| `18-mundo.js` | 91 | EL MUNDO: reloj del juego (ciclo día/noche), clima de Medellín y fechas especiales. |
| `19-atlas.js` | 60 | ATLAS · arte del juego embebido en src/data/arte.js (lo genera tools/arte_juego.py) |
| `20-art.js` | 116 | ARTE: pixel art procedural con contornos definidos (sin imágenes externas) |
| `21-sprites.js` | 141 | SPRITES CENITALES: vehículos y peatones dibujados con detalle (contorno, techo, |
| `22-gl.js` | 467 | MUNDO 3D (WebGL 1, sin librerías): el Valle de Aburrá en low‑poly con la textura |
| `22a-gpt6-eon-3d-batch.js` | 65 | OpenAI GPT-6 / Eón · CX-36-1: geometría dinámica en un búfer por cuadro. |
| `23-lado.js` | 161 | VISTA LATERAL (estilo odisea en capas): el recorrido de perfil con el relieve real, |
| `24-iso.js` | 74 | MAQUETA 2:1 · el valle real en proyección dimétrica (la de las "ciudades isométricas") |
| `25-game.js` | 104 | MOTOR DE PARTIDA: bucle, vistas (1 o 2 jugadores en pantalla), pausa y resultados |
| `26-perfil.js` | 83 | TU PERSONAJE (1.3.0): piel, peinado, ropa, gorro y accesorio, como en Juega EnCicla, y con prendas de acá: el sombrero |
| `27-camara.js` | 32 | CÁMARA EN LAS OTRAS VISTAS (1.3.0): en las vistas desde arriba de Bus, Al volante y Metro, dos dedos acercan o alejan |
| `28-taller-00.js` | 118 | Taller de arte procedural (entrega de ChatGPT/Codex para el Plan único, M1–M6): mallas en metros para el motor G3 y respaldo en Canvas 2D. |
| `28-taller-ciudad.js` | 67 | Taller de arte procedural (entrega de ChatGPT/Codex para el Plan único, M1–M6): mallas en metros para el motor G3 y respaldo en Canvas 2D. |
| `28-taller-corredor.js` | 64 | Taller de arte procedural (entrega de ChatGPT/Codex para el Plan único, M1–M6): mallas en metros para el motor G3 y respaldo en Canvas 2D. |
| `28-taller-estacion.js` | 55 | Taller de arte procedural (entrega de ChatGPT/Codex para el Plan único, M1–M6): mallas en metros para el motor G3 y respaldo en Canvas 2D. |
| `28-taller-ruedas.js` | 109 | Taller de arte procedural (entrega de ChatGPT/Codex para el Plan único, M1–M6): mallas en metros para el motor G3 y respaldo en Canvas 2D. |
| `28-taller-sistema.js` | 77 | EL SISTEMA EN 3D (3.0) · trenes de las líneas A y B, tranvía, cabinas de los cables y articulados de Metroplús, con la paleta |
| `28-taller-trama.js` | 34 | Taller de arte procedural (entrega de ChatGPT/Codex para el Plan único, M1–M6): mallas en metros para el motor G3 y respaldo en Canvas 2D. |
| `29-rostros.js` | 149 | ROSTROS (3.0) · los retratos detallados de Motor City 4.5 (motor-city/js/71-rostros.js), traídos como módulo suelto |
| `30-conduce.js` | 474 | MODO CONDUCE: maneja el tren, el tranvía o el bus por la vía real. |
| `30b-tranvia.js` | 62 | TRANVÍA DE AYACUCHO (3.1) · el modo propio que pidió el autor («falta el minijuego o manejo del Tranvía») |
| `31-cabina.js` | 149 | CABINA DEL METRO: procedimiento real de conducción y escuela paso a paso. |
| `32-volante.js` | 287 | AL VOLANTE: maneja el bus de Metroplús o el alimentador por las calles reales. |
| `35-ciudad.js` | 263 | CIUDAD VIVA (vista cenital): la simulación compartida del Valle de Aburrá. |
| `36-libre.js` | 774 | CIUDAD LIBRE · recorre el Valle de Aburrá a tu aire (vista cenital, de Caldas a Barbosa) |
| `36b-iconos.js` | 38 | ÍCONOS Y TAMAÑO DE LA INTERFAZ (3.1) · pedido del autor: «mejora los íconos y la información en pantalla: a veces hay tantas |
| `36c-actividades.js` | 403 | ACTIVIDADES EN MUNDO ABIERTO, ZONAS SKATE/PARKOUR Y DIARIO RPG (v3.2.0) |
| `37-cronicas.js` | 47 | CRÓNICAS DEL SISTEMA (3.0, zona Z3 de docs/COORDINACION-IA.md) · narrativa aditiva para Ciudad Libre |
| `37-trama.js` | 293 | HISTORIA EN LA CIUDAD · "La última vuelta" jugada sobre el mapa real. |
| `38-bus.js` | 190 | SIMULADOR DE BUS (vista cenital): Metroplús y alimentadores de estación a estación |
| `39-gente.js` | 154 | GENTE DE LA CIUDAD (1.3.0): personajes con nombre y oficio en sus lugares de verdad. Cada uno cuenta lo que todos saben |
| `40-rieles.js` | 269 | MOTOR DE AGUJAS (rejilla): DESPACHO y ALIMENTADORES |
| `45-metroplus.js` | 180 | MODO METROPLÚS (cruces con semáforos): toca cada cruce para dar el verde |
| `47-carrera.js` | 328 | CARRERA SIN FIN (2.0.0) · la misión M4 del Plan único (docs/PLAN-UNICO-IA.md), con lo mejor de las dos entregas: |
| `47b-ciclovia.js` | 282 | CORREDOR POR CICLOVÍAS (3.4 «Jugo y ciclovías», Claude, 23‑nov‑2026) |
| `48-operacion.js` | 165 | CX-36-3 · «Un día de operación» — OpenAI GPT-6 / Eón. |
| `48a-gpt6-eon-fantasma.js` | 126 | OpenAI GPT-6 · Eón · CX-36-2 |
| `50-cable.js` | 81 | MODO METROCABLE: arma la línea en la ladera girando las piezas |
| `52-cableviaje.js` | 132 | METROCABLE · VIAJE: opera la línea y viaja en la cabina sobre la loma real. |
| `60-mapa.js` | 135 | LA RED (vista panorámica y general): todo el Valle de Aburrá con las líneas, |
| `65-menu.js` | 167 | MENÚS: inicio (la línea), elige tu viaje, niveles, ajustes y créditos |
| `66-vida.js` | 116 | VIDA DE LA RED: misiones del día, racha, |
| `67-guia.js` | 19 | GUÍA · Aprende a usar el Metro de Medellín (contenido educativo, todo público) |
| `68-album.js` | 57 | ÁLBUM DE POSTALES · los 45 lugares reales del valle (src/data/lugares.js) y 5 postales especiales. |
| `69-tutorial.js` | 49 | TUTORIAL OPCIONAL (motor 3.0, pedido del autor: «haz el tutorial opcional») |
| `70-historia.js` | 116 | HISTORIA · "La última vuelta" |
| `80-multi.js` | 125 | JUGAR JUNTOS: duelo de mesa (mismo celular), Wi‑Fi sin internet (QR) y servidor local. |
| `90-bot.js` | 291 | BOT DE PRUEBAS (dentro del juego) |
| `96-arcade.js` | 176 | ARCADE Y TODO ABIERTO (3.2 «Evolución», Claude, 22‑nov‑2026) |
| `96c-jugo.js` | 60 | JUGO (3.4 «Jugo y ciclovías», Claude, 23‑nov‑2026) · que cada acierto se sienta |
| `96d-rendimiento.js` | 73 | RENDIMIENTO DEL 3D (3.6 «Ciudad viva», Claude, 23‑nov‑2026) · que el mundo 3D no ahogue a los celulares modestos |
| `96e-ciudad-viva.js` | 35 | CIUDAD VIVA EN FAMILIA (3.6, Claude, 23‑nov‑2026) · de Motor City 5.2 «Ciudad viva» (`MC.CiudadViva`, js/26-vida-ciudad.js), |
| `96e1-frases-ciudad.js` | 4 | Generado por tools/frases_ciudad.mjs desde Motor City 5.2 (motor-city/datos/frases/ciudad.json, «familia»: 40 frases). |
| `96f-reto.js` | 43 | RETO DEL DÍA (3.6, Claude, 23‑nov‑2026) · partidas cortas con una meta clara y una razón para volver mañana |
| `96g-epocas.js` | 71 | ÉPOCAS (3.7 «Épocas», Claude, 23‑nov‑2026) · jugar la red como era (idea de UnoCero: la línea de tiempo con hitos que se abre |
| `96g-ladeo-mitades.js` | 275 | GA-36-1 Y GA-36-2 · INCLINACIÓN EN CURVAS + PANTALLA EN MITADES EN 3D (Antigravity, 3.7) |
| `96h-subtramas-vivas.js` | 312 | GA-36-3 · LAS SUBTRAMAS DEJAN HUELLA + FRASES DE PARADERO Y BANCA (Antigravity, 3.7) |
| `96h-tienda.js` | 55 | PASAJES QUE SE GASTAN (3.7 «Épocas», Claude, 23‑nov‑2026) · lo primero de las sugerencias de diseño (docs/SUGERENCIAS-CLAUDE.md, |
| `96i-arte-36.js` | 250 | GA-36-4 · INTEGRACIÓN DE ARTE G-110 A G-112 CON RESPALDO PROCEDURAL (Antigravity, 3.7) |
| `96j-arte-37.js` | 26 | ARTE C-70 Y C-71 EN LA INTERFAZ (3.9, Claude) · los íconos y las medallas de ChatGPT (GPT-6 Eón, 3.7), revisados e integrados con |
| `96k-taller-bici.js` | 139 | TALLER DE LA BICI EN LA CALLE (3.9, Claude) · de Motor City 5.3 (G5-04: minijuegos táctiles de familia, llanta y cadena), hecho |
| `97-abierto.js` | 25 | MUNDO ABIERTO PRIMERO (Claude, 21‑nov‑2026) · regla del autor para todos los juegos de Motor City: |
| `97b-actividades.js` | 112 | ACTIVIDADES EN EL MUNDO ABIERTO (3.2 «Evolución», Claude, 22‑nov‑2026) |
| `97c-gpt6-eon-operacion-estaciones.js` | 19 | OpenAI GPT-6 / Eón · estación → 🎮 Un día de operación. |
| `97d-cenital.js` | 288 | 97d · EL CENITAL NUEVO (renacimiento cenital, Fase 2 · Claude, 24‑nov‑2026) |
| `97e-ventana-por-partes.js` | 77 | LA VENTANA POR PARTES (3.11.1 · Claude, 25‑nov‑2026) · fase A del pedido del autor (motor-city/docs/PEDIDO-DEL-AUTOR-2026-11-25.md) |
| `97f-turismo.js` | 87 | MODO TURISMO (3.12.0 · Claude, 26‑nov‑2026) |
| `98-relevo-z1.js` | 37 | RELEVO Z1 (Claude, 21-nov-2026) · los 6 errores que encontró Antigravity en su auditoría a 412 × 860 |
| `98a-openai-gpt6-fluidez.js` | 75 | OpenAI GPT-6 · Fluidez arcade y acceso libre · 2026-11-22 |
| `98b-openai-gpt6-eon-manejo.js` | 112 | OpenAI GPT-6 · Eón · Recuperación arcade y visión anticipada · 22-XI-2026. |
| `99-boot.js` | 21 | ARRANQUE |
