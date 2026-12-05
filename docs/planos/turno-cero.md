# Plano de Turno Cero → Turno Cero sobre Motor City 6 (ingeniería inversa, para la fase F6)

> **De dónde sale:** `motorcity/juegos/getaway` (Turno Cero 5.5.2, 18+) y los juegos de prueba que viven dentro: Mandados, Carreras retro, Extremo, los modos de EnCicla y el Metro, y Run en la ciclovía.
> **La decisión del autor** (R8): Run City es el puente. **Se tira cómo está construido Turno Cero** y se rehace sobre Motor City 6 con estos planos. Sus juegos de prueba se adaptan **junto con él**, no por aparte. **Turno Cero vive solo en `motorcity`** y nunca entra a los juegos de familia.

> **Lo que decidió el autor el 5‑dic** (`docs/F6-TURNO-CERO.md`) manda sobre este plano donde se crucen:
> - la historia se reescribe, con un guion que el autor aprueba antes;
> - de los juegos de prueba solo se quedan las Carreras (y el Laboratorio, escondido): salen las retro, Extremo y Mandados;
> - a lo secundario se llega por carretera y con viaje rápido;
> - los edificios famosos con marca llevan nombres inventados;
> - el juego vive en `motorcity/juegos/turno-cero/`, y lo común (el mundo por sectores, el GPS, la vida, el tráfico y los vehículos) sube al motor;
> - la APK tiene un tope de 60 MB, y lo demás se descarga aparte;
> - lo 18+ se queda como está.

## 1. Lo que se lleva (a revisar en F6 con el autor y sus referencias)
- **El lugar central** (R14): **Manhattan.** El valle y sus alrededores, incluido Guatapé, son secundarios, y así se quedan.
- **La premisa:** un *thriller* de conducción, espionaje y crimen organizado, 18+ y todo ficción, en un planeta donde se unen ciudades (Nueva York, Medellín y el valle, Guatapé).
- **Las referencias del autor:** GTA (San Andreas, Chinatown Wars, 2), Reckless Getaway 2, Free Gear y Sprint Club Nitro para las carreras retro, Driver y Burnout para la conducción (ver `docs/REFERENCIAS.md`).
- **Las carreras retro pseudo‑3D** (`MC.Pista`, `47-pista`), como su propio modo.
- **El garaje y las cápsulas.**
- **La búsqueda, la policía y las bandas** (`28-busqueda`), y **la persecución** (`28-persecucion`).
- **El planeta de ciudades** (`13-planeta`).
- **La historia:** `docs/TURNO-CERO.md` y la biblia de Codex, revisadas y sin nombres de IA a la vista.

## 2. Lo que se arregla de raíz (las auditorías)
- 30 MB de HTML: pasa a sectores.
- 16 botones en el juego: se rehace la interfaz.
- Minijuegos de familia mezclados en un juego 18+: se separan.
- La cámara sin brazo con resorte: se usa la cámara de Motor City 6.
- Las pruebas que teletransportan: pasan a pruebas honestas.

## Inventario automático: Turno Cero 5.5.2 (juegos/getaway) (21 archivos, 3614 líneas)

| Archivo | Líneas | Qué dice su encabezado |
|---|---:|---|
| `10-contenido.js` | 206 | TURNO CERO · contenido (trama, personajes, lugares, artefactos, vehículos y contratos) |
| `20-juego.js` | 438 | TURNO CERO · el juego (mundos del planeta, manejo, búsqueda, daño, artefactos, transporte y ciclo) |
| `30-historia.js` | 189 | TURNO CERO · la historia (cinco actos por el planeta) y los contratos de Calle libre |
| `40-dibujo.js` | 197 | TURNO CERO · dibujo, interfaz y planeta |
| `50-extras.js` | 87 | TURNO CERO · extras 4.0.2 |
| `55-clasicos.js` | 46 | TURNO CERO · 4.1 · lo de los motores clásicos dentro del juego (MC.Sigilo, MC.Arcade, MC.VoxelSpace del motor) |
| `56-abierto.js` | 49 | TURNO CERO · 4.2 · el mundo abierto primero, la historia se encuentra (como los marcadores de misión de GTA) |
| `57-cine.js` | 64 | TURNO CERO · 4.4 · lo que dejó pendiente Codex (C‑M40 y C‑M32), hecho por Claude |
| `58-sigilo.js` | 24 | TURNO CERO · 4.5 · el sigilo a pie con la forma de Hunter Assassin (Ruby Games) |
| `60-modos.js` | 341 | TURNO CERO · 4.6 · 🎮 MODOS: un solo juego de prueba con todo |
| `61-anillos.js` | 336 | TURNO CERO · 5.0 · G5-02 · ANILLOS DE RECOGER Y ENTREGAR + CONTROLES DE VUELO |
| `63-rescate.js` | 91 | TURNO CERO · 4.8 · RESCATE, «🚀 IR» EN EL MAPA, UN SOLO MAPA Y PANTALLA EN MITADES |
| `64-minijuegos.js` | 637 | TURNO CERO · 5.2 · G5-04 · MINIJUEGOS TÁCTILES CORTOS (idea de Chinatown Wars) |
| `65-guia-cine.js` | 333 | TURNO CERO · 5.2 · G5-05 · GUÍA SIN FLECHA EN 🎬 MODO CINE |
| `66-ciudad-viva.js` | 83 | TURNO CERO · 5.2 · LA CIUDAD VIVA Y EL DESPACHO (fase 2 del plan 5.0) |
| `67-retos-semaforo.js` | 73 | TURNO CERO · 5.2 · RETOS DESDE CUALQUIER SEMÁFORO (G5-06 del plan 5.0, retomado por Claude) |
| `68-medir.js` | 95 | TURNO CERO · 5.2 · 📏 MEDIR EL RENDIMIENTO EN EL CELULAR DEL AUTOR (G5-12 del plan 5.0, retomado por Claude) |
| `69-quimica.js` | 17 | TURNO CERO · 5.2 · G5-08 · PUENTE DE QUÍMICA DEL MUNDO |
| `70-retro.js` | 65 | TURNO CERO · 5.4 · 🏎️ CARRERAS RETRO (renacimiento cenital, Fase 4 · Claude, 25‑nov‑2026) |
| `71-garaje.js` | 118 | TURNO CERO · 5.4 · 🧰 GARAJE Y COLECCIÓN (la cápsula 3, solo la interfaz · renacimiento cenital, Fase 5 · Claude, 25‑nov‑2026) |
| `90-inicio.js` | 125 | TURNO CERO · arranque: portada, controles, botones, menú y teclado |
## Inventario automático: Mandados (juegos/mandados) (1 archivos, 316 líneas)

| Archivo | Líneas | Qué dice su encabezado |
|---|---:|---|
| `juego.js` | 316 | MANDADOS · minijuego de prueba de Motor City (todo lo del motor, junto y jugable) |
