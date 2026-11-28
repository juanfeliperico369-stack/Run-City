# Inventario Estructural de Contenido · Run City, EnCicla, El Metro y Guatapé (Encargo G‑2)

> **Propósito:** Catálogo maestro verificado contra el código fuente de `RunRunZero` (v2.5.1), `BicicletasUno` (v3.11.1) y `MetroZero` (v3.12.1), sin marcas reales en **Run City** («Las Bicis» y «El Transporte Público») y sin nombres de IA, clasificando cada activo con **`se conserva`**, **`se mejora`** o **`se deja`**.
> **Archivos JSON compañeros:** `contenido/run-city/inventario.json`, `contenido/encicla/inventario.json` y `contenido/metro/inventario.json`.

---

## 1. Herencia de Run Scooter (`RunRunZero`) — Base de Orbe y progresión de Run City

| Categoría | Cantidad verificada | Fuente exacta en `RunRunZero` | Destino en `Run-City` | Decisión (`estado`) | Regla de adaptación |
|---|---:|---|---|---|---|
| **Vehículos base** | `17` vehículos (`foot` a `jetpack`) | `src/data.js:2-20`, `src/models.js:191-238`, `src/models2.js:46-103` | `contenido/run-city/vehiculos.json` + `comun/modelos/` | **se conserva** (datos) / **se mejora** (mallas) | Mantener multiplicadores (`0.62` a `1.18`), precios y ventajas; separar las ruedas del chasis para que giren en 3D y escalar hitboxes por categoría. |
| **Zonas / Barrios de Orbe** | `15` zonas (`ZRAW[0..14]`) | `src/data.js:91-123, 230-231` | `docs/arte/paletas-run-city.json` + `mundo/orbe/` | **se conserva** | Se convierten en los 15 barrios físicos de la isla de Orbe (`docs/orbe/diseno.md`) y en los temas por tramos de lo genérico en el valle. |
| **Páginas perdidas de EMSAY** | `112` páginas (`6` secciones: `h, f, n, l, e, d`) | `src/story.js:2-115` | `contenido/run-city/paginas.json` | **se conserva** (12 de historia) / **se mejora** (distribución) | Las 112 páginas se reparten entre Orbe (`1–32`), Las Palmas y el Valle (`33–92`), y Guatapé (`93–112`), y son la moneda central de la trama (R5). |
| **Mentores de Orbe** | `8` mentores (`kiko`, `pati`, `correo`, `tito`, `freno`, `ollie`, `gus`, `cometa`) | `src/data.js:197-206`, `src/ui.js:61-80` | `contenido/run-city/mentores.json` | **se conserva** | Habitan sus barrios de Orbe, enseñan sus 7 habilidades + el Jetpack y participan en el prólogo junto a la Editora de EMSAY. |
| **Misiones, retos y logros** | `18` tipos de misión (`MIS`), `9` retos (`DRILL`), `30` logros (`ACH`) y `7` eventos (`EVT`) | `src/data.js:61-77, 132-164, 215-223` | `contenido/run-city/misiones.json` | **se conserva** | Se integran con las 10 misiones narrativas (`M-01` a `M-10`) y el tablero diario. |
| **Consejos viales y de juego** | `15` consejos (`TIPS`) | `src/data.js:178-194` | `contenido/run-city/inventario.json` | **se conserva** | Enseñan semáforos en rojo, entregas en verde, frenado en bajada y mentores. |
| **Cosméticos y creador** | `5` pieles, `8` peinados, `6` cascos, `9` ropas, `9` pinturas, `5` estelas, `4` mascotas | `src/data.js:23-57` | `comun/personaje/` | **se conserva** | Base del creador de personaje para los 3 juegos, sumando prendas paisas de *El Metro* (`26-perfil.js`). |
| **Sonidos sintetizados** | `30` efectos WebAudio + guardián | `src/audio.js:1-127`, `src/sonido-guardian.js:1-52` | `motor/src/sonido/` | **se conserva** | Se suma el sonido y partículas de escarcha para eliminar el «hielo silencioso» (`game.js:440`). |
| **Copia vieja de `motor-city/`** | `50 MB` en `RunRunZero/motor-city/` | `RunRunZero/motor-city/` y `motorcity/js/50-run.js` | — | **se deja** | Peso muerto no utilizado; en Run City el motor vive exclusivamente en `motorcity/motor-v6` y se trae con `traer-motor.mjs`. |

---

## 2. «Las Bicis» (en Run City) y el juego derivado *EnCicla* — Líder: Gómez (Origen: `BicicletasUno` v3.11.1)

Dentro de **Run City**, toda referencia institucional se presenta sin marcas como **«Las Bicis»**, dirigida por **Gómez**, y otorga **Hojas**. En su APK derivada, el juego se llama **EnCicla** y usa **solo Hojas** como moneda (R5, R6).

| Elemento | Nombre limpio en Run City | Fuente exacta en `BicicletasUno` | Decisión (`estado`) | Rol visual y jugable |
|---|---|---|---|---|
| **Personaje guía** | **Gómez** | `docs/PLAN-RUN-CITY.md` (R4, R6) y `docs/planos/encicla.md` | **se conserva** | Director de *Las Bicis* en Run City y guía principal de *EnCicla*; misiones de ciclorruta, registro, turismo y trabajo. |
| **Sensación arcade de la bici** | **Física base R10** | `src/js/25-vehiculos.js:1-45`, `src/js/30-ride.js:1-180` | **se conserva** (es la vara R10) | De quieto a máxima velocidad en `1,5–2 s` (bici `10–12 m/s`) y `≤ 0,3 s` a pie; frenado en `0,6–0,8 s`; giro en `≤ 1 cuadro`. |
| **Los 9 oficios y sus mentores** | Escalafón de trabajo (Usuario → Supervisor) | `src/js/50-modes.js:1-120`, `src/js/52-oficios.js:1-422`, `src/js/66-historia.js:6-56` (`CAST` e `HISTORIA`) | **se mejora** | Los 9 mentores (`Doña Luz`, `Santi`, `Don Jairo`, `Yuli`, `Kevin`, `Ing. Paola`, `Wilson`, `Cata`, `Don Rubén`) y sus 19 capítulos pasan a JSON; menos turnos repetitivos y más integrados al mundo 3D. |
| **Guion «Un día del valle» y frases** | `16` capítulos horarios y voces de peatones | `src/js/83-guion.js:8-100`, `contenido/guion/dia_del_valle.json`, `ciudad.json`, `tutor.json` | **se conserva** | Diálogos por hora del día (`4:00 a. m.` a `10:30 p. m.`), clima y fiestas del calendario. |
| **Consejos del sistema (`TIPS`)** | `13` consejos de préstamo y seguridad | `src/js/60-ui.js:6-20` | **se conserva** | Inscripción gratuita, préstamo de máximo 1 hora, horarios (`5:30 a. m.` a `10:00 p. m.`), casco, semáforos y estaciones manuales/automáticas. |
| **Turismo guiado por el valle** | `12` sitios emblemáticos + estación más cercana | `src/js/19-lugares.js:1-138`, `src/js/22-sitios.js:1-277`, `src/js/99zz2-turismo.js:12-65` | **se mejora** | `botero`, `palacio`, `cerro`, `pies`, `explora`, `botanico`, `udea`, `mamm`, `lleras`, `comuna13`, `memoria`, `estadio`: pasa a turismo guiado en 3D con ruta visible y sello al llegar. |
| **Estaciones e infraestructura** | **Estaciones de Las Bicis** y **Ciclorrutas** | `src/js/20-map.js` y `motor-valle/` | **se mejora** | Módulos 3D de techo curvo azul cielo (`#3A86FF`) y ciclorrutas coral (`#E76F51`) continuas y validadas sobre relieve real. |
| **Parches `99z*` y minijuegos en esbozo** | `MGPlaneador`, `MGMetro2D`, `MGPalmas`, cámaras 2D envueltas | `src/js/99d-mundo3d.js` a `99zz-camara-unica.js` | **se deja** | Se descartan los parches que envolvían `Ride.update` y los minijuegos incompletos señalados en la auditoría. |

---

## 3. «El Transporte Público» (en Run City) y el juego derivado *El Metro* — Líder: Rosalba (Origen: `MetroZero` v3.12.1)

Dentro de **Run City**, el sistema masivo se presenta sin marcas ni logos como **«El Transporte Público»**, dirigido por **Rosalba**, y otorga **Créditos**. En su APK derivada, el juego se llama **El Metro** y usa **solo Créditos** con bonificaciones (R5, R6).

| Elemento | Nombre limpio en Run City | Fuente exacta en `MetroZero` | Decisión (`estado`) | Rol visual y jugable |
|---|---|---|---|---|
| **Personaje guía y elenco** | **Rosalba**, Don Efraín, Doña Marleny, Wílmar, Agente de tránsito | `src/js/70-historia.js:6-66`, `src/js/37-trama.js:8-90`, `src/js/39-gente.js:1-154` | **se conserva** | Rosalba guía la operación de trenes, cables, tranvía y buses articulados; sus 12 capítulos de *«La última vuelta»* se exportan a JSON. |
| **Guía del viajero y Cultura Metro** | `5` pestañas educativas (`Tarjeta/Créditos`, `Cómo viajar`, `Líneas`, `Convivencia`, `¿Sabías?`) | `src/js/67-guia.js:4-18` | **se conserva** | Línea amarilla, dejar salir antes de entrar, ceder silla prioritaria, escaleras eléctricas a la derecha y transbordos integrados. |
| **Modos de conducción y red** | Trenes (Líneas A y B), Cables de ladera (`K, J, H, M, P, L`), Tranvía (`T`) y Buses (`MP1, MP2`, alimentadores) | `src/js/12-red.js:1-122`, `src/js/30-conduce.js`, `30b-tranvia.js`, `31-cabina.js`, `32-volante.js`, `40-rieles.js`, `52-cableviaje.js`, `src/data/red.js` | **se mejora** | Se rehacen sobre sus recorridos y viaductos 3D reales en el mundo único, con la física de rieles y cables de Motor City 6. |
| **Sistema de Créditos y bonificaciones** | **Créditos** (reemplaza el saldo de pasajes) | `docs/PLAN-RUN-CITY.md` (§ 14, R5) y `src/js/67-guia.js:9` | **se mejora** | Bonificaciones activas por puntualidad en estación, frenado suave en la marca (el tinto de Rosalba sin regarse), respetar semáforos y orientar pasajeros. |
| **Turismo por estaciones** | `12` paradas turísticas con su estación y líneas más cercanas | `src/js/97f-turismo.js:17-65`, `src/js/68-album.js`, `src/data/lugares.js` | **se mejora** | Unificado con el turismo de *Las Bicis* sobre las 12 zonas detalladas del Valle de Aburrá. |
| **Ciudad Libre 2D y clones arcade** | Ventana por partes 2D, 17 botones en HUD y minijuegos abstractos | `src/js/36-libre.js`, `96-arcade.js`, `97e-ventana-por-partes.js` | **se deja** | Reemplazados por el mundo 3D por sectores y la interfaz común limpia de `412 × 860 px`. |

---

## 4. Guatapé — Exploración Acuática (R13 · Fases F4 y F7)

| Elemento | Diseño limpio en Run City | Origen / Base | Decisión (`estado`) | Rol visual y jugable |
|---|---|---|---|---|
| **Carretera de acceso** | Tema `Carretera · Bosque de lagos` (`ZRAW[14]`) | `RunRunZero/src/data.js:121-122` y `BicicletasUno/src/js/98w-guatape.js` | **se mejora** | Une el oriente del valle con el embalse entre pinos y espejos de agua. |
| **Terreno, Peñón y Pueblo** | Embalse turquesa, Peñón de `~220 m` con escaleras en zigzag, malecón y casas con zócalos | Datos de Guatapé en `motorcity` (`docs/PLAN-RUN-CITY.md` § 4.1) | **se mejora** | Escenario 3D abierto para navegar, explorar islas y descubrir los *easter eggs* de la secuela. |
| **Vehículos acuáticos** | **Lancha Ligera EMSAY**, **Moto de Agua**, **Kayak Editorial**, **Bote de Pedales** | Nuevos diseños con estética facetada de Run Scooter (`docs/planos/run-scooter.md` § 2) | **nuevo** | Física arcade sobre agua (R10) con deriva controlada y estelas triangulares blancas. |

---

## 5. Economía unificada de las 3 monedas (§ 14 del plan)

| Moneda | En qué juego existe (R5) | Cómo se obtiene | Para qué sirve |
|---|---|---|---|
| **Páginas de revista** | Solo en **Run City** | Recogerlas brillando en verde menta en las ciclovías y completar entregas de EMSAY | **Avanzar en la historia principal** (las 112 páginas perdidas) y desbloquear vehículos del garaje de Run Scooter. |
| **Hojas** | En **Run City** y como **moneda única en EnCicla** | Rodar en bici, trazadas limpias en curvas/bajadas (Las Palmas), préstamos en *Las Bicis* y turnos de los 9 oficios | Comprar **implementos de seguridad que sirven de verdad en el juego** (casco que amortigua tropiezos, luces nocturnas, chaleco) y accesorios de bici. |
| **Créditos** | En **Run City** y como **moneda única en El Metro** | Usar y operar *El Transporte Público*, con **bonificaciones** por puntualidad, frenado preciso en andén, convivencia y ayuda al pasajero | Pasajes, viajes y atajos intermodales por el sistema, mejoras de vehículos y diseños del transporte. |
