# Relevo · Run City pasa a su propia sección (15‑dic‑2026)

> **Lo decidió el autor el 15‑dic‑2026:**
> - Run City es un juego aparte de EnCicla, El Metro, Run Scooter, el motor y su demo. Desde hoy tiene **su propia sección** (otra conversación de Claude), que toma el mando definitivo.
> - **EnCicla 3D** la termina la sección de EnCicla (repositorio `BicicletasUno`) y **El Metro 3D** la sección de El Metro (`MetroZero`).
> - **El Claude central** (el que escribió esto) vuelve a su proyecto principal: **el motor, Motor City**, y después **Turno Cero**, que deja de ser una demo y se vuelve un juego de carreras de verdad (`motorcity/docs/turno-cero/`).
>
> Este documento es todo lo que necesita la sección nueva: el prompt para pegar, los repositorios, las instrucciones y el contexto. **Manda sobre los relevos anteriores**; los pedidos del autor siguen mandando sobre todo.
>
> **Al día el 20‑dic‑2026** (la sección de Run City): el prompt trae la forma de trabajar que pidió el autor ese día, y lo que falta pasó a `docs/PLAN-VIVO.md`.

---

## 1. El prompt (pégalo tal cual en la sección nueva)

> Eres el Claude a cargo de **Run City**, desde hoy con el mando definitivo del juego. Run City es el juego central del proyecto, sin marcas: el nuevo Run Scooter en un mundo abierto 3D, en la isla de Orbe y en el Valle de Aburrá (Medellín y su área), sobre el motor **Motor City 6**. Es aparte de EnCicla, El Metro, Run Scooter y Turno Cero, que tienen sus propias secciones.
>
> **Repositorios** (pídelos a la sesión si no están):
> - `juanfeliperico369-stack/Run-City`: el tuyo. Ahí trabajas, en tu rama y con PR a `main`.
> - `juanfeliperico369-stack/motorcity`: el motor (`motor-v6/`). Aquí no lo editas: se trae con `node herramientas/traer-motor.mjs`. Un cambio al motor se propone allá con un PR, y el Claude del motor lo revisa.
> - `juanfeliperico369-stack/RunRunZero`: Run Scooter. Su lógica del sin fin se copia con `node herramientas/traer-run-scooter.mjs` y se comprueba con `--comprobar`.
> - `juanfeliperico369-stack/BicicletasUno` y `juanfeliperico369-stack/MetroZero`: solo lectura para ti. EnCicla 3D y El Metro 3D toman tu mundo del valle desde un commit fijo de Run City.
>
> **Lee, en este orden, antes de tocar nada:**
> 1. `CLAUDE.md`;
> 2. `docs/RELEVO-SECCION-RUN-CITY.md` (este relevo: el estado, las reglas y los límites con las otras secciones);
> 3. `docs/PLAN-VIVO.md`: lo que falta, por fases, y cada pedido del autor con su estado;
> 4. la skill `plan-vivo-y-relevo` (`.claude/skills/` y `.agents/skills/`): la forma de trabajar que pidió el autor el 20‑dic;
> 5. los pedidos del autor: `docs/PEDIDO-DEL-AUTOR-12DIC.md`, `docs/PEDIDO-DEL-AUTOR-13DIC.md` y la lista del 14‑dic en la noche (`docs/RELEVO-15DIC.md`, § 0000.2);
> 6. `docs/BIBLIA-RUN-CITY.md`, que es todo el juego en un documento;
> 7. `docs/PREGUNTAS-PENDIENTES.md`, lo que el autor no ha contestado y lo que se decidió mientras tanto.
>
> **La forma de trabajar (el autor, 20‑dic):** tres propósitos en cada versión: profesional y completa, nunca de demo; diseño original, donde lo ajeno inspira y nunca se copia; y un juego divertido, atractivo, intuitivo y profundo. El código se trabaja a fondo y se verifica por su sintaxis y la conexión de sus archivos; las pruebas largas, solo cuando el autor las pida después de decir qué está bien y qué está mal. Sin malgastar el plan, la sesión, la memoria ni el contexto: preciso y quirúrgico, casi nada de chat de avance ni de capturas, y avísale cuando algo pida más nivel de esfuerzo o de modelo. Lo de las otras secciones no se audita: se integra y se sigue. La auditoría completa llega solo cuando todo esté a punto de quedar completo, y publicar es un paso aparte.
>
> **Reglas que no se negocian:**
> - nadie sube directo a `main`, nunca se fuerza un push y nunca se reescribe la historia: es la prueba de autoría del autor;
> - las pruebas son honestas: sin teletransportes, esperan por estado y no por tiempo, con pausa, sonido y controles reales, nada recortado y ningún botón de menos de 44 px;
> - lo publicado tiene que abrir y jugarse: antes de dar algo por hecho, una pasada corta en el navegador a 412 × 860 (y en la APK cuando aplique), comparada contra lo que pidió el autor; las capturas, solo si hacen falta, y mirándolas bien;
> - ninguna marca ajena ni nombre de IA en lo que ve el jugador: «Las Bicis» por EnCicla y «El Transporte Público» por el Metro;
> - de los juegos que nombra el autor como referencia solo se toman mecánicas, nunca nombres, arte, música ni niveles;
> - español de Colombia y para todo público; no se recogen datos personales; nunca subas llaves ni contraseñas (`SECURITY.md`);
> - no rompas el guardado (`runcity.v1` y `runcity-directo.v1`).
>
> **Tu trabajo, en orden:** el plan vivo (`docs/PLAN-VIVO.md`), fase por fase. Lo primero es comprobar que la última versión quedó publicada (web, APK y Run City Directo) y que la CI de `main` está en verde; si algo está en rojo, eso va antes que todo.
>
> **Cada entrega:** una versión con su número en `VERSION.json` y en `build.gradle` (el versionCode sube), su web y su APK (salen solas del push a `main`), los estados del plan vivo, la entrada en `docs/BITACORA.md`, un aviso en `coord/buzon/` y un informe al autor de 5 a 10 líneas con los links. Lo que cambie en las skills se copia a los repositorios hermanos (la instalación está en `.claude/skills/plan-vivo-y-relevo/INSTALAR.md`). Si se te va a acabar el contexto, pon antes al día este relevo y el plan vivo.

---

## 2. Los repositorios y cómo se relacionan

| Repositorio | Qué es | Qué haces tú ahí |
|---|---|---|
| **`Run-City`** | El juego: `juego/` (el código del juego), `motor/` (la copia del motor), `mundo/` (Orbe, Orbe II, el valle y Guatapé, con su tubería de datos), `comun/` (lo que se comparte con las ediciones), `herramientas/`, `pruebas/` y `docs/` | Todo, en tu rama y con PR |
| `motorcity` | Motor City; `motor-v6/` es el motor de Run City | Nada directo. Si el motor necesita un cambio, PR en `motorcity` y aviso al Claude del motor en `coord/buzon/` de los dos repositorios |
| `RunRunZero` | Run Scooter, el juego original del sin fin | Solo lees; su lógica se copia con `traer-run-scooter.mjs` |
| `BicicletasUno` | EnCicla original y EnCicla 3D (sección de EnCicla) | Nada. Ellos fijan un commit tuyo en `src/3d/run-city.json` |
| `MetroZero` | El Metro original y El Metro 3D (sección de El Metro) | Nada. Igual que EnCicla; además tiene datos del transporte que sí puedes leer (`metroplus.json`, las rutas y estaciones) |

**El contrato con las ediciones 3D.** `BicicletasUno/tools/build-3d.mjs` y `MetroZero/tools/build-3d.mjs` buscan Run City junto a su repositorio (`../run-city`), comprueban que esté en el commit anotado en `src/3d/run-city.json` y toman de ahí el motor three.js, `juego/src/mundo.js` y lo que lo rodea, el acabado, los modelos y los datos de `mundo/valle/ciudad`. Por eso:
- puedes cambiar todo eso, pero **sin romper su interfaz** (los nombres de las funciones y de los datos que ellos usan);
- cuando cambies algo que les sirve (las ciclorrutas, el transporte, los edificios, el suelo fuera de los sectores), **avísales** en `coord/buzon/` con el commit, para que ellos suban el suyo cuando quieran;
- nunca metas en el valle nada que diga «Orbe», «Run City» o Turno Cero: el valle lo ven también las ediciones.

---

## 3. Lo que hay hoy: Run City 0.70.0 «La luz del valle» (26‑dic)

**Los links** (los de `main`):
- **Web:** https://juanfeliperico369-stack.github.io/Run-City/
- **APK:** https://github.com/juanfeliperico369-stack/Run-City/releases/latest/download/RunCity.apk
- **Run City Directo (la segunda versión):** web https://juanfeliperico369-stack.github.io/Run-City/directo/ · APK https://github.com/juanfeliperico369-stack/Run-City/releases/latest/download/RunCityDirecto.apk

**Lo nuevo de la 0.65 a la 0.69** (22 al 25‑dic):
- 0.65 «Pisos de verdad»: 16 058 edificios del valle con los pisos del catastro de Medellín.
- 0.66 «La primera edición»: gratis, 100 niveles en 10 temporadas, 12 idiomas, banda sonora propia y la misión de Guatapé. La tienda, los anuncios y las donaciones están programados y apagados.
- ⏹ La bajada en moto por Las Palmas (iba a ser la 0.67): el autor la descartó el 25‑dic y se quitó antes de publicarla. Una partida nueva empieza en Orbe.
- 0.69 «Hecho a mano»: letras, dibujos, retratos y marcos propios (`juego/taller.css`, `herramientas/tipos/tallar.py`), los menús en los 12 idiomas y la optimización del valle de lejos y del tráfico.
- 0.68 «La ciudad moderna»: una fachada y una cubierta por tipo de edificio (`comun/modelos/fachadas.js`), la historia (`docs/HISTORIA-RUN-CITY.md`) y el plan de lanzamiento (`docs/PLAN-DE-LANZAMIENTO.md`).

**Lo nuevo de la 0.50 a la 0.64** (20 y 21‑dic; el detalle en `docs/BITACORA.md` y el estado en `docs/PLAN-VIVO.md`). Desde el 20‑dic trabajan dos sesiones a la vez, cada una en su fase (§ «El reparto» del plan vivo):
- **Fase 1, el valle:**
  - 0.50 «Calles con oficio»: la superficie de las calles;
  - 0.59 «Calles de verdad»: las calzadas de las avenidas ya no se montan y tienen su separador, las ciclorrutas van junto al bordillo y el relieve se cortó otra vez bajo las calles;
  - 0.61 «Repaso del valle»: el separador se pisa como se dibuja y el escaneo del valle está al día.
  - 0.64 «La isla de Orbe» (A6): Orbe II es una isla entera, con costa de cabos y bahías, crestas, tres ríos con su puente y alcance a pie comprobado.
- **Fase 2, el juego:** 0.51 «Al pedal», 0.52 «Ladera abajo», 0.53 «A la mano», 0.54 «Rueda a rueda», 0.55 «Hoy en el valle», 0.56 «Calle despejada» y 0.57 «Los ocho en el valle».
- **Fase 3, el rendimiento:** 0.60 «Tráfico sin tirones», la red del tráfico vivo por partes; 0.62 «El valle sin tirones», la obra de los sectores (el decorado, los bordes y el relieve) por partes, y el proyecto estabilizado; 0.63 «Listo desde la portada», los sombreadores de lo oculto se arman mientras se ve la portada.
- **Fase 4, la tienda:** 0.58 «Lista para la tienda», con el `.aab` firmado, la ficha (`arte/tienda/ficha-es-419.json`, cuyas novedades deben ser las de la versión: lo vigila `pruebas/arte-tienda.mjs`) y las capturas.

**Historia de esta sección.** **Lo nuevo de la 0.48.0 y la 0.49.0** (16‑dic; el detalle en `docs/BITACORA.md`):
- **Lo publicado va limpio:** sin comentarios ni notas de trabajo (`herramientas/limpiar-codigo.mjs`, comprobado por `pruebas/publicado.mjs`).
- **Las ciclorrutas** se cruzan por la cebra y no se montan sobre las calzadas ni unas sobre otras.
- **El Metrocable ya no se traba:** en cada estación se elige seguir, devolverse, transbordar o bajarse. Lo mismo en el Metro y el tranvía.
- **Los buses del valle:** tres líneas de carril exclusivo y quince alimentadores (`mundo/valle/ciudad/buses.json`), que se toman como el Metro.
- **El monte** (`juego/src/monte.js`): bosques, potreros, arbustos y piedras alrededor del jugador, fuera de los sectores.
- **El buscador del mapa** ya no pierde el toque cuando llega la red de calles.

**Lo nuevo de la 0.47.0** (el detalle en `docs/BITACORA.md`, 15‑dic):
- **El manejo de todos los vehículos de ciudad**, más rápido y mejor llevado (`juego/src/dinamica.js`): la bici llega a 25 km/h en 5,8 s (antes 7,9), gira 90° en 1,7 s (antes 2,5) y sube el 26 % de Las Palmas a 13 km/h (antes 7,5). Los carros de carrera no cambiaron.
- **Todo el mapa se juega:** fuera de los sectores, el suelo es el relieve de las teselas de lo lejano; ya no hay que volver a la vía; «🚀 Ir aquí» lleva al punto exacto que se toca, y un lugar de la lista, a la calle más cercana, su frente; el mapa tiene buscador; y el monte se camina (antes `agua()` tomaba todo lo de fuera por mar y el jugador quedaba quieto como en la orilla).
- **El jetpack** se ve vacío 1,2 s antes de recargarse (la prueba A‑5 volvió a verde).
- **Menos comentarios constantes** de la calle viva (uno por minuto como mucho).
- **La seguridad:** la política de contenido de la página (CSP), el token de las pruebas que solo lee, las llaves de firma cifradas en la caché con un secreto, y `SECURITY.md` con lo que el autor tiene que activar en GitHub.
- **Run City Directo:** la segunda versión, con su propia firma y su propio `applicationId` (`com.runcity.directo`). Es el mismo juego, con las mejoras que propone el Claude central: empieza en el valle, en bici, con la cámara más cerca y sin el prólogo de Orbe. Su guardado es aparte (`runcity-directo.v1`). Todo en `docs/SEGUNDA-VERSION.md`.

**Cómo se publica:**
- **La web:** `publicar.yml`, en cada push a `main`, arma `node herramientas/construir-orbe.mjs build/publicar --publicar`, corre `pruebas/publicado.mjs` y llena `gh-pages` (Pages sale de esa rama desde el 14‑dic).
- **Las APK:** `apk-publicar.yml`, en cada push a `main`, hace un solo release por versión (`v<versión>-<commit>`) con `RunCity.apk` y `RunCityDirecto.apk` y sus `.sha256`. Cada una tiene su llave y la CI no publica una APK con otra firma.
- **Las llaves:** hoy viven en la caché de Actions. Cuando el autor cree los secretos `RUN_CITY_FIRMA_CLAVE` y `RUN_CITY_DIRECTO_FIRMA_CLAVE` (`SECURITY.md`, § 4), quedan cifradas con AES‑256 y la caché vieja se borra. **Nunca** las subas al repositorio.

**Cómo se prueba** (lo mismo que la CI):
- `node pruebas/todo.mjs`: datos, copia del motor, módulos y el valle;
- `node juego/pruebas/todo.mjs --sin-navegador`;
- las pruebas del navegador de `.github/workflows/juego.yml`, una por una (`node juego/pruebas/<nombre>.mjs`). Entre ellas, desde el 15‑dic, `todo-el-mapa.mjs`;
- `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs`.

---

## 4. Las reglas de trabajo

Están completas en `CLAUDE.md` (las 8 que no se negocian). Además:
- **Una sola cámara** (el pedido del autor del 25‑nov, en `motorcity/docs/PEDIDO-DEL-AUTOR-2026-11-25.md`): se acerca hasta casi tercera persona, y nada queda pintado en el suelo.
- **El acabado híbrido** (tinta, color de tarde y viñeta) siempre encendido. La skill `run-city-estilo-e-interfaz` dice cómo tocar la portada, los ajustes y el HUD sin romper nada.
- **Lo provisional se hace para poder deshacerlo:** los ajustes nuevos vienen apagados, y lo que no está en el plan se anota en `docs/PREGUNTAS-PENDIENTES.md` con lo que se decidió mientras tanto. La pregunta no detiene el trabajo.
- **Las skills del proyecto** están en `.claude/skills/` y `.agents/skills/`: `plan-vivo-y-relevo` (la forma de trabajar del autor, 20‑dic; con `INSTALAR.md`, la instalación en cada IA), `run-city-arcade`, `run-city-contemplacion`, `run-city-estilo-e-interfaz` y `run-city-simulacion`. Las del motor (`motor-city-*`) también aplican. Los plugins de Claude Code van en `.claude/settings.json`.

---

## 5. Lo que falta

**Desde el 20‑dic vive en `docs/PLAN-VIVO.md`,** por fases (0 estabilizar, 1 el mundo del valle, 2 el juego, 3 el rendimiento y 4 pulir y publicar) y con el estado de cada cosa y de cada pedido del autor. Ahí quedaron, con su detalle, la lista del autor del 14‑dic en la noche y la tabla que venía (A5 a A9, N2, B4, B7, B8 y F7). La lista tal como estaba el 15‑dic sigue en la historia de este archivo (`git log -p`).

**Revisar y aprobar va al final**, como pidió el autor el 7‑dic; la auditoría completa, cuando todo esté a punto de quedar completo (20‑dic).

---

## 6. Los límites con las otras secciones

| Sección | Repositorio | Qué le toca | Cómo se coordina contigo |
|---|---|---|---|
| **Run City** (tú) | `Run-City` | Run City y Run City Directo, el mundo del valle, Orbe y Guatapé | — |
| **EnCicla** | `BicicletasUno` | EnCicla original y EnCicla 3D, su firma, sus cámaras (N3) y su publicación | Toma tu valle desde un commit fijo. Le avisas por el buzón |
| **El Metro** | `MetroZero` | El Metro original y El Metro 3D, sus cámaras (N3) y su publicación | Igual. Sus datos del transporte te sirven para el punto 2 del § 5 |
| **Motor City y Turno Cero** (el Claude central) | `motorcity` | El motor (`motor-v6/` y el de los juegos 2D), el Craqueador y Turno Cero | Los cambios al motor van por PR en `motorcity` |
| **Run Scooter** | `RunRunZero` | El juego original | Su lógica del sin fin se copia y se comprueba |

**El buzón:** cada sección deja sus avisos en `coord/buzon/AAAAMMDD-HHMM-<sección>-<tema>.md` del repositorio que toca, y lee los nuevos al empezar. Un aviso dice qué cambió, el commit y qué tiene que hacer el otro, si algo.

---

## 7. Dónde está cada cosa

| Para qué | Dónde |
|---|---|
| Todo el juego en un documento | `docs/BIBLIA-RUN-CITY.md`; y todo junto, con el código, en un MD y un HTML: `node herramientas/biblia.mjs` (sale en `build/biblia/`) |
| El plan de fondo | `docs/PLAN-RUN-CITY.md` |
| Lo que falta y el estado de cada pedido | `docs/PLAN-VIVO.md` |
| Los pedidos del autor | `docs/PEDIDO-DEL-AUTOR-*.md` (7, 12 y 13‑dic) y `motorcity/docs/PEDIDO-DEL-AUTOR-2026-11-25.md` |
| La historia de cada versión | `docs/BITACORA.md` y `VERSION.json` |
| Lo que el autor no ha contestado | `docs/PREGUNTAS-PENDIENTES.md` |
| La segunda versión | `docs/SEGUNDA-VERSION.md` |
| La seguridad | `SECURITY.md` |
| Publicar en Google Play | `docs/F7-PULIR-Y-PUBLICAR.md` |
| El mercado, el futuro y el lanzamiento | `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md` (copia de la de `motorcity`) |
| La propiedad intelectual (derechos de autor, patentes y cómo reclamar) | `motorcity/docs/propiedad-intelectual/` |

— El Claude central, 15‑dic‑2026
