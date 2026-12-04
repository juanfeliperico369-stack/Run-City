Warning: truncated output (original token count: 54744)
Total output lines: 1749

# Bitácora · Run City

Formato: fecha · versión · qué cambió · qué se probó · qué falta.

## 4-dic-2026 · 0.23.0 «Diagnóstico del tráfico del Valle»
- Se añadió `node juego/pruebas/diagnostico-trafico-valle.mjs`: reproduce 60 s de la simulación real en tres puertas con una ventana generosa de sectores; no sustituye una prueba jugable ni mide FPS.
- Resultado en calidad baja: Parque Berrío, media de 4,44 carros y máximo 6; Alto de Las Palmas y aeropuerto de Rionegro, 0 altas. No implica que todos los carros sean visibles.
- El tráfico actual admite solamente ciertas vías rectas de dos carriles. Faltan carriles curvos y más tipos de calzada seguros para dar vida a las otras zonas.
- No se alteró la lógica de tráfico sin una solución comprobada; se conservó esta medición para comparar el siguiente cambio. — Eón

## 3-dic-2026 · 0.23.0 (cierre R13) «Buzones anfibios de Guatapé y salida desde Olaya Herrera» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Los 3 buzones postales anfibios del embalse de Guatapé (`juego/src/guatape-postales.js`, `principal.js`, R13 del plan):**
  - Tres boyas postales esculpidas en 3D con mástil continuo, buzón azul/coral de EMSAY, sobre giratorio y baliza luminosa, flotando con vaivén en aguas abiertas reales (`h < -1,5 m`): **Cala Norte** (`[2840, 2520]`), **Isla del Peñón** (`[280, 760]`, junto a La Piedra) y **Cala Sur** (`[2400, 1400]`).
  - Al acercarse en embarcación o nadando (`≤ 16 m`), disparan las 3 postales selladas de `guion-valle-guatape-extendido.json` (`guatape_ext_03`, `guatape_ext_04`, `guatape_ext_05`, anticipando *Turno Cero* y Manhattan), suman `+25 Páginas` cada una, estallan papelitos y persisten en `guardado.valleVistos` sin repetirse.
- **Puerta de salida desde el Aeropuerto Olaya Herrera y conexión directa a Guatapé (`juego/src/principal.js`, R13):**
  - Añadida en tiempo de ejecución (sin tocar `mundo/valle/ciudad/indice.json`) la puerta `aeropuerto_olaya` en la plataforma del Olaya Herrera (`[12235, 22500]`) y el botón `🚤 Ir a Guatapé y la Piedra del Peñol` en la taquilla de conexiones del Valle.
- **Qué se probó:** sección 7 añadida a `juego/pruebas/fase4-valle.mjs` (aguas abiertas reales, diálogos, `+75 Páginas`, persistencia sin repetición), batería completa `todo.mjs --sin-navegador` (`129` módulos), `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar` y revisión visual en Chromium WebGL (`412 × 860`) del buzón flotante en Cala Norte y su hallazgo con confeti (`0` errores; se alargó el mástil a `2,65 m` tras la inspección visual).
- **Qué falta:** unir PR #88 al cerrar su CI y luego este PR #91 sobre `main`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.23.0 «Guatapé, la Piedra y los Actos 2–3» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Guatapé y la Piedra del Peñol integrados (`herramientas/traer-guatape.mjs`, `mundo/guatape/ciudad/`, `comun/modelos/hitos.js`, `juego/src/mundo.js`, `principal.js`, `gps.js`, `viaje.js`, `guardado.js`, `estilos.css`, `herramientas/construir-orbe.mjs`):**
  - Conversor determinista desde `../motorcity/datos/guatape/mundo.mc4` (`Overture + SRTM`): **80 sectores formato 2** (`V0_0`..`V9_7`, `500 m × 500 m`, `619 KB` total, máximo `49 KB/sector`), `474` tramos viales reales con pendiente calculada, `2 499` edificios con paleta de zócalos coloridos, `6,10 km²` de embalse navegable (`tipo: 'embalse'`) y `red-gps.json` liviana (`29 KB`).
  - Dos hitos esculpidos en 3D sin marcas ajenas: **`piedra_penol`** (monolito de granito de `142 m` con faldón hundido `-18 m`, escalera en zigzag y torre mirador) y **`muelle_guatape`** (plazoleta con zócalos azul/coral, rótulo `EMSAY` y embarcadero de madera saliendo hacia el agua).
  - Mapa GPS con **3 pestañas de ciudad** (`🏝 Orbe`, `⛰ Valle de Aburrá`, `🚤 Guatapé`, botones de `51 px`, `0` desbordamiento horizontal), guardado compartido con `posGuatape`, diálogos de bienvenida (`guatape_ext_01`/`guatape_ext_02`), puertas de regreso al Valle y Orbe, y aviso dinámico por embarcación activa (`Lancha rápida`, `Moto de agua`, `Kayak`, `Bote de pedales`).
  - **Corrección gráfica en `juego/src/principal.js` y `mundo.js`:** en Guatapé el plano del embalse usa una malla dedicada `5 200 × 4 200 m` subdividida en `52 × 42` (`100 m/celda`, sin alterar el plano de 2 triángulos de Orbe II), para seguir la curvatura del «mundo redondeado» sin hundirse bajo el fondo (`-2,5 m`); el paso del relieve se calcula dinámicamente como `tamano_m / (nx - 1)`.
  - Empaquetado verificado en `construir-orbe.mjs` (`4d`) y subida oficial a **`0.23.0`** (`VERSION.json` y `build.gradle` con `versionCode 230`, `versionName "0.23.0"`).
- **Qué se probó:** `juego/pruebas/todo.mjs --sin-navegador` (incluyendo `trafico-valle.mjs` de Eón #89 y la sección 6 de Guatapé en `fase4-valle.mjs`), `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs`, `pruebas/compatibilidad.mjs`, `herramientas/traer-motor.mjs --comprobar`, `pruebas/valle-arte-f3.mjs`, `pruebas/vehiculos-partida.mjs`, armado completo `construir-orbe.mjs --publicar` (`4 162` archivos, `148,54 MB`), y **revisión visual en Chromium WebGL (`412 × 860`)** de las 4 escenas clave (Malecón + `EMSAY`, mapa GPS de 3 ciudades, moto de agua sobre el embalse azul y La Piedra del Peñol bajo cielo diurno, `0` errores de consola).
- **Qué falta:** unión de PR #88 tras cierre de CI en verde (incluyendo `recorrido-largo` y emuladores Android 24/35) y pruebas físicas del APK `0.23.0`. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · Tráfico en el Centro · Eón

- En el Centro, el tráfico rechazaba toda vía sin una segunda vía recta conectada, incluso cuando la primera tenía longitud suficiente. Con la partida junto al Parque Berrío no apareció ningún carro durante 90 segundos de espera en navegador.
- Se permiten recorridos sobre un solo carril real de al menos 90 m. Los recorridos conectados siguen teniendo prioridad y el vehículo termina y se retira por el ciclo del motor.
- `trafico-valle.mjs` comprueba altas en sectores reales del Centro. `trafico-valle-navegador.mjs` abre la partida junto a Parque Berrío y conduce con teclado, sin teletransportes: 1 a 2 carros visibles, 9,27 m de avance y sin errores de página.
- Las pruebas rápidas pasaron. El recorrido al aeropuerto sigue con pocos carriles aptos y su tráfico no queda resuelto por este cambio. La verificación de un jugador cediendo o entrando ante un carro queda pendiente.

— Eón

## 3-dic-2026 · 0.23.0 «Fase 4: Actos 2–3, seguridad vial y flota acuática» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Acto 2 («La vida en la ciudad», `M-10` a `M-12`) y Acto 3 («La Gran Vuelta al Valle», `M-13` y `M-14`) 100 % desde JSON (`contenido/run-city/actos-2-3-valle.json`, `guion-actos-2-3-valle.json`, `juego/src/valle.js`):**
  - Al cerrar el Acto 1, `Valle` encadena automáticamente el **Acto 2** (Edificio Inteligente del Río → Universidad → primer implemento de seguridad → carrera por ciclorruta → Estadio Atanasio Girardot → viaje en cable aéreo → encargo al paso) y luego el **Acto 3** (Niquía → La Estrella → Gran Vuelta: Poblado → Envigado → Sabaneta → Parque Berrío). Cero ruptura con `acto1.mjs` ni guardados previos.
- **Implementos de seguridad con efecto real (`contenido/run-city/implementos-seguridad.json`, `juego/src/jugador.js`, `encargos-vivos.js`, `hud.js`, `principal.js`):**
  - Se compran con **Hojas (`❦`)** o **Créditos (`◈`)** en el Garaje (botones `≥ 48 px`, `0` desbordamiento): **Casco certificado EMSAY** (`casco_pro`, `15 ❦`: amortigua golpes/caídas a `0,45×`), **Chaleco reflectivo del valle** (`chaleco_reflectivo`, `10 ◈`: `+20 %` en encargos al paso) y **Luz delantera LED** (`luz_led`, `20 ❦`: haz frontal cálido de noche/lluvia + `+12 %` de agarre con lluvia).
- **Flota acuática de F4 / Guatapé (`juego/src/jugador.js`, `hud.js`, sin tocar los 17 vehículos terrestres):** 4 embarcaciones facetadas seleccionables en el Garaje (**Lancha ligera EMSAY**, **Moto de agua del embalse**, **Kayak de travesía** con pala doble animada y **Bote de pedales zócalo** con toldo alto y rueda de paletas giratoria).
- **Guardado versionado (`juego/src/guardado.js`):** migración limpia para `seguridad`, `acuatico`, `encargosHechos`, `cablesUsados`, `acto2` y `acto3`.
- **Qué se probó:** nueva suite `juego/pruebas/fase4-valle.mjs` incorporada a `juego/pruebas/todo.mjs`, `todo.mjs --sin-navegador`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`, `valle-arte-f3.mjs` y verificación visual en Chromium WebGL (`412 × 860`) del Garaje, los 4 acuáticos y el haz LED (`0` errores; se corrigió la altura del toldo del bote de pedales a `2,44 m` tras la inspección visual).
- **Qué falta:** unir PR #84 (`0.22.1` con #83 de Eón y #85 ya integrados) al cerrar su CI y luego este PR de F4 (`0.23.0`); siguiente hito: craqueo de la zona de Guatapé (embalse y La Piedra) cuando el autor lo apruebe. — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.22.1 «Encargos táctiles y pistas 18/36 · 02/20» · Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Acceso táctil a encargos al paso en móvil (`juego/src/principal.js`):** botón `#z-encargo` (`b48`, `48 px` de alto, `0` desbordamiento) dentro del menú de **Pausa** cuando el jugador está libre (fuera de carrera, racha o paseo), que inicia (`📦 Encargo al paso (EMSAY)`) o cancela (`✕ Cancelar encargo · <título>`) un encargo de la Ruta 3 con un solo toque y sin recargar el HUD de juego.
- **Pistas aéreas realistas en Rionegro y Olaya Herrera (`juego/src/mundo.js`, `0` llamadas de dibujo extra):**
  - números de cabecera pintados sobre el asfalto según el rumbo magnético real (`18`/`36` en Rionegro y `02`/`20` en el Olaya Herrera, con `Y` interpolado a la pendiente del terreno para que nunca se recorten en el Olaya y formato compacto en la cabecera norte `18` de `34 m` en `V122_73`);
  - luces verdes de umbral (`#4ade80`) y balizas de borde cada `60 m` (blancas en pista principal, ámbar en los `300 m` finales);
  - recorte del eje discontinuo fuera de las zonas de umbral y numeración (nunca atraviesa los dígitos) y guarda de borde de sector (`enBorde`) para evitar falsas cabeceras en los cortes de `250 m` entre sectores.
- **Qué se probó:** `juego/pruebas/todo.mjs --sin-navegador` (incluyendo `trafico-descarga.mjs` de Eón + aserciones de `_marcasAeropuerto` sobre `V122_59`, `V122_73`, `V122_60`, `V47_85` y `V49_95` y de `#z-encargo` en `sensacion-y-vuelo.mjs`), `pruebas/comentarios-tragados.mjs`, `pruebas/sintaxis-juego.mjs`, `pruebas/compatibilidad.mjs`, `herramientas/traer-motor.mjs --comprobar` y verificación visual en Chromium WebGL (`412 × 860`) de las 4 cabeceras (`36`, `18`, `02`, `20`) y del botón táctil de Pausa (`0` errores de consola).
- **Qué falta:** cierre de la CI unificada de PR #84 (`0.22.1` sobre `main` con #83 ya integrado) y arranque de F4 (Actos 2–3, Guatapé y vehículos acuáticos). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · 0.22.0 «Cielo, sensación y vida en el valle» · Antigravity (Gemini · retoma el trabajo de Claude y prepara coordinación con ChatGPT 6.2 / Eón)
- **Edificio Inteligente del Río (`inteligente_rio`, § 2c de `RELEVO-2DIC.md`):** ubicado sobre su huella real (`ed310e8ea3c4f4b`, `100,3 × 133,7 m`, `49 m` de alto, en `V54_101`, orientado hacia el Parque de los Pies Descalzos) mediante `herramientas/hitos-valle.mjs` (`10 edificios, 37 piezas, 3 mentores`). En `juego/src/mundo.js`, se corrigió que `this.piezasValle?.objetos[o.id]` se dibuje aunque la huella Overture no traiga `o.hito = true`, y `_pistasCargadas()` ahora revisa `revisionDatos` en vez de `datos.size`.
- **Ruta 4 · La avioneta jugable y pruebas de cielo/agua (`jugador.js`, `aparcar.js`, `principal.js`):**
  - modelo 3D facetado `crearAvioneta` (sin tocar el catálogo de 17 vehículos de Run Scooter), con hélice giratoria, cabeceo y alabeo;
  - disponible con `✈` en recintos aeroportuarios (`enRecintoAeropuerto`: Rionegro y Olaya Herrera) y terminales aéreas (también en Orbe);
  - usa el contrato `jugador.sosteniendo` y `jugador.combustible` (`12 s`, recarga en suelo), planea suave (`-1,5 m/s`), oculta el botón de puerta mientras vuela (`puertaCerca`) y, al bajarse a más de `8 m`, abre automáticamente el **parapente**.
- **Ruta 5 · Animaciones y partículas por suelo (`personaje.js`, `vida.js`):**
  - caminar y correr diferenciados, torsión del torso al girar en bici/moto, brazadas al nadar, poses de parapente/lancha/avioneta y **caída con cuerpo suelto** (`caida`, estilo *Grand Mountain Adventure*, respetando «menos movimiento»);
  - `vida.js` suma, sin llamadas de dibujo extra (mismo `InstancedMesh`), **salpicaduras de agua** (`agua`), **humo de escape** en motos/carros/camiones/avioneta (`humo`), **tierra café**, **arena dorada** y **huellas en arena y tierra** (`huella`).
- **Ruta 3 · Vida en la ciudad desde JSON (`contenido/run-city/vida-ciudad.json`, `juego/src/encargos-vivos.js`):** 6 compañeros de EMSAY, 8 comercios locales sin marcas, 6 encargos/retos al paso hacia nodos viales reales (tecla `E`, `0` llamadas de dibujo en reposo, sin interferir con Prólogo ni Acto 1) y 6 situaciones cotidianas.
- **Dirección de arte G‑4 ampliada y Ruta 6:** `arte-barrios-valle.json` cubre **46 barrios** (`26` del Centro + `20` de Las Palmas, El Poblado, San Diego y El Volador, con la familia `ladera_poblado` y el perfil DEM SRTM de Las Palmas), conectados en `principal.js` y `mundo.js`; `CLAUDE.md`, `AGENTS.md` y `GEMINI.md` incorporan el comando único de skills (`node ../motorcity/motor.mjs skills --integrar --agente <agente>`).
- **Qué se probó:** `juego/pruebas/todo.mjs --sin-navegador` (incluyendo las nuevas `sensacion-y-vuelo.mjs` y `encargos-vivos.mjs`), `pruebas/valle-arte-f3.mjs` (46 barrios + 11 hitos), `herramientas/hitos-valle.mjs --comprobar`, `pruebas/comentarios-tragados.mjs`, `pruebas/compatibilidad.mjs`, `pruebas/sintaxis-juego.mjs`, `pruebas/vehiculos-partida.mjs`, `pruebas/cables-valle.mjs`, `pruebas/techos.mjs`, `herramientas/traer-motor.mjs --comprobar`, y verificación WebGL real en Chromium (`412 × 860`) de avioneta + parapente + encargo vivo + `V54_101` (`Edificio Inteligente del Río`) con `0` errores; `juego/pruebas/cielo-agua.mjs` ampliada para cubrir avioneta y parapente en la CI.
- **Qué falta (ver `docs/RELEVO-3DIC.md`):** para Eón (ChatGPT 6.2), carro que cede el paso en `motorcity/motor-v6` y acceso táctil en HUD para encargos al paso; para Claude central, revisión/unión de este PR (`0.22.0`) y arranque de F4 (Actos 2–3 y Guatapé con vehículos acuáticos; Girardota/Barbosa/Caldas cuando el autor lo apruebe). — **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**

## 3-dic-2026 · Continuidad de la 0.21.1 y descarga del tráfico

- Retomé main 84f1dca, el relevo del 2-dic y el aviso de las 18:35. La prioridad vigente es optimizar y terminar el valle urbano.
- Reproduje una retención en TraficoPrincipal. Después de 60 reemplazos de sector guardaba 244 carriles y 183 nodos, aunque sólo quedaba un sector cargado.
- La red libera los carriles de sectores descargados y sus nodos. Conserva las rutas completas de los actores hasta retirarlos por su ciclo habitual.
- Con el arreglo quedan 6 carriles y 6 nodos durante el viaje, y 4 carriles y 3 nodos después de terminarlo. Son conteos de una prueba sintética con la física real del motor.
- Pasaron trafico-descarga, trafico-principal y todo.mjs --sin-navegador. La nueva regresión se incorpora a esa batería.
- Playwright local quedó bloqueado al iniciar Chromium. Falta el binario /usr/lib/chromium/chromium y la descarga oficial devuelve HTTP 403. La validación gráfica depende de CI y del celular del autor.
- Sigue pendiente cerrar la F3, con Girardota, Barbosa y Caldas aplazados según el último aviso, y terminar animaciones, partículas por suelo y avioneta.

— Eón

## 2-dic-2026 · 0.21.1 · la memoria en los viajes largos, la barra de carga y el GPS a las estaciones · el Claude central (sigue lo de optimizar y terminar)
- **La memoria acotada** (`mundo.js`):
  - **qué pasaba:** el juego soltaba las mallas de los sectores que quedaban lejos, pero guardaba sus datos para siempre. En un viaje de Niquía a La Estrella (22 km) llegó a 542 sectores y 194 MB de memoria de JavaScript, y en el celular un viaje largo en Metro o en cable podía terminar cerrando el juego;
  - **ahora:** una vez cada 60 cuadros suelta los datos (y sus nodos) de los sectores a más de 1,5 km del radio que no están armados, ni pedidos, ni en obra. Sus vecinos están igual de lejos, así que ningún sector armado pierde un nodo;
  - **en el mismo viaje:** entre 52 y 102 sectores y menos de 110 MB (en dos mediciones);
  - **lo que se está asegurando no se suelta:** en un salto largo (el bus del aeropuerto baja más de 10 km), `asegurar()` baja y arma el destino mientras el repartidor sigue donde estaba, y la primera versión soltaba esos sectores por lejanos antes de armarlos. `viajes.mjs` lo cazó con un tiempo agotado. Ahora los sectores que `asegurar()` está trabajando quedan protegidos hasta que termina;
  - **lo que contaba sectores:** el tráfico (`trafico-principal.js`) y la vegetación (`vegetacion.js`) se daban cuenta de los sectores nuevos por cuántos había, y eso solo servía mientras la cuenta crecía. Ahora miran `mundo.revisionDatos`, que sube con cada sector que entra o sale. Si no, un sector que sale y otro que entra en el mismo cuadro dejarían al nuevo sin carros ni parques.
- **La barra de carga avanza** (`mundo.asegurar(x, z, alAvanzar)`): cuenta lo bajado y lo armado de los sectores de alrededor y deja pintar la barra entre sector y sector.
  - Antes se quedaba quieta mientras se armaba el valle.
  - Al empezar va de 30 % a 70 %; en «🚀 Ir aquí» y en los saltos con la pantalla de carga, de 50 % a 100 %.
  - Los paseos no la usan, así que no esperan cuadros de más.
- **El GPS lleva a las estaciones** (`gps.js`): en la lista de lugares del mapa están las del Metro, del tranvía y de los cables, una por nombre («Estación · Prado»). Al elegir una, el GPS traza la ruta por las calles hasta ella. `metro.mjs` lo prueba: 1 213 m de San Antonio a Prado.
- **`herramientas/medir-valle.mjs`** (nueva): para medir antes y después de tocar el rendimiento, siempre con el mismo recorrido. No es una prueba: pone al repartidor a mano.
  - `tirones`: la ladera de Villa Hermosa con la CPU 4× lenta, el trabajo del mundo por cuadro;
  - `memoria`: el viaje de Niquía a La Estrella, los sectores guardados y la memoria.
- **Qué se probó:** en el navegador, `valle`, `navegador`, `techos`, `orbe-ii`, `viajes`, `vuelo-fallo`, `cable`, `metro`, `ruta1`, `cielo-agua` y los presupuestos del Centro; además, la batería del juego sin navegador.

## 2-dic-2026 · 0.21.0 «El valle fluido y el paseo en Metro» · el Claude central (lo que pidió el autor: «ir optimizando y terminando de añadir otras cosas»)
- **El valle fluido.** Antes de cambiar, se midió el juego en la ladera más densa (Villa Hermosa), con la CPU cuatro veces más lenta (412 × 860, SwiftShader) y un recorrido fijo:
  - **qué pasaba:** armar un sector denso tardaba 300 ms la mitad de las veces y hasta 650 ms, y todo en un solo cuadro. El presupuesto de 9 ms solo se miraba entre sector y sector, así que cada sector que entraba daba un tirón;
  - **los sectores se arman en varios cuadros** (`mundo.js`, `_obra`): el armado es el mismo, pero se detiene cada ~6 ms de trabajo y `actualizar()` lo sigue dentro de su presupuesto.
    - Si el jugador se va lejos, la obra se suelta con lo que alcanzó a registrar.
    - El armado de una vez (`asegurar`, al empezar y al llegar de un viaje) termina primero la obra a medias, y así no deja huecos.
    - **Resultado:** el trabajo del mundo por cuadro quedó en 33 ms (p95) y 100 ms el peor (antes, de 390 a 436 y de 570 a 659 ms). En el mismo recorrido se dibujaron 379 cuadros en vez de unos 205.
  - **el barrio de un punto, de 135 a 163 veces más rápido** (`barrioEn`): antes recorría los ~600 barrios con su polígono por cada edificio y dos veces por cada brizna de pasto. Ahora usa una rejilla de 250 m con la caja de cada barrio, en el mismo orden: da el mismo barrio en 108 556 puntos;
  - **la cámara** rehacía sus obstáculos con todos los edificios armados (unos 12 000) cada vez que entraba o salía un sector. Ahora toma solo los de 160 m alrededor del jugador, porque la cámara nunca se aleja más de unos 85 m;
  - **el índice:**
    - `sectorEn` usa una llave numérica (antes armaba una cadena por cada vértice);
    - `cerca(x, z, r)` reemplaza recorrer los 3 797 sectores cada 8 m; `indice.mjs` comprueba que dé lo mismo en 800 consultas;
    - el índice se baja una sola vez (antes dos: 464 KB menos al empezar), y el juego queda listo en 9,5 s en vez de 10,5 s;
  - **los triángulos de la arquitectura** salen sin arreglos de paso, iguales y en el mismo orden;
  - **las llaves de las rejillas de 40 m** pasan de ×1000 a ×100 000: con ×1000, al norte de los 40 km dos celdas chocaban, justo donde llegaría el valle con Girardota y Barbosa.
- **El paseo en Metro y en tranvía** (`juego/src/paseo-riel.js`): tomar el Metro o el tranvía ya no es un salto con la pantalla de carga, sino ir en el tren, como el cable.
  - **El camino:** el eje de la línea, de la estación de salida a la de llegada, por la vía de su sentido.
  - **La marcha:** arranca y frena con 2,5 m/s² y va a 30 m/s como mucho.
  - **La vista:** va en la cabina, a 10,5 m del suelo sobre el viaducto y a 2,5 m en la calle con el tranvía. Los trenes que pasan junto a ella no se dibujan.
  - **El resto, como el cable:** «⏭ Bajarse», la pausa que lo detiene, la llegada con su Crédito y la vista quieta mientras el repartidor llega a la estación.
- **El Transporte Público en el radar:** las líneas con su color, los cables a trazos y las estaciones, como en el mapa del GPS, para ver dónde tomarlos mientras se camina.
- **Qué se probó:**
  - **`juego/pruebas/paseo-riel.mjs`** (nueva, sin navegador): 68 tramos de las líneas A, B y T, en los dos sentidos, de 22 a 83 s; ninguno salta ni retrocede ni pasa de 30 m/s, y con la pausa no avanza;
  - **`juego/pruebas/metro.mjs`** (nueva, en el navegador): de Parque Berrío a San Antonio en el tren, con la vista a 10,5 m del suelo y la llegada con su Crédito. También va en `juego.yml`;
  - en el navegador: `navegador`, `techos`, `orbe-ii` (con su presupuesto), `viajes`, `vuelo-fallo`, `cable`, `ruta1`, `cielo-agua`, los presupuestos del Centro (media y baja: 40 llamadas de dibujo y hasta 126 MB) y `valle`;
  - `valle` ya espera a que termine el paseo de cada viaje en Metro y a que avance el paso del acto. La prueba se fiaba de que eso pasara en el mismo cuadro: con el salto de antes coincidía por suerte, y con el paseo dejó de coincidir;
  - `registro-sectorial`, `indice`, `acto1` y `cables-valle`.
- **Para tener en cuenta:**
  - **la #80 se unió antes de que terminara su prueba larga** (`recorrido-largo`, que empezó tarde por la cola de la CI). El guion que espera la CI vio por un momento solo 4 de las 25 comprobaciones; las otras 23 estaban en verde.
  - **El guion ya no une así:** recuerda cuántas comprobaciones llegó a ver, nunca une con menos y exige el mismo verde dos veces, con un minuto de diferencia.
  - En `main`, el `apk-debug` de la #80 cayó por el 429 de Maven (la infraestructura, como otras veces) y se relanzó. La prueba larga de la #80 terminó en verde, y la 0.20.0 salió publicada (APK de 43,8 MB: las tandas 8 y 9 le sumaron unos 5,7 MB a los 38,0 de la 0.18.0).

## 2-dic-2026 · 0.20.0 «El paseo en cable» · el Claude central (la ruta 2b, tanda 9, y lo que pidió el autor: «continúa y con más»)
- **El paseo en cable** (`juego/src/paseo-cable.js`): tomar el cable ya no es un salto con la pantalla de carga, como el Metro. Es ir en la cabina viendo el valle desde arriba.
  - La cabina del paseo va en el lazo de su línea, con el mismo horario de las demás. Mientras dura el paseo, ese horario corre más rápido para todas (a 25 m/s en la línea y a 5 m/s como mínimo junto a los andenes), así que ninguna se adelanta ni se queda. Un tramo dura de 20 s a 45 s.
  - La vista va desde adentro, a 1,95 m bajo el cable, mirando adelante y un poco abajo, y entra suave desde la cámara del juego.
  - El mundo se carga alrededor de la cabina, y el radar y el nombre del barrio la siguen.
  - «⏭ Bajarse en …» lo termina antes. Al llegar, el repartidor queda en la calle de la estación, con su Crédito y el dato de la línea. Mientras tanto, los controles no mueven al repartidor, las páginas no se recogen desde el aire y la pausa detiene el paseo.
- **Las líneas H y M** llegan con la tanda 9. Los cables quedan en cinco líneas: H, J, K, M y P (9,20 km, 53 vanos).
- **Los cables ya no atraviesan edificios** (`herramientas/cables-valle.mjs`):
  - el cable pasa a 5 m de los techos como mínimo en el corredor de las cabinas (subiendo torres o poniendo una nueva), además de a 10 m del suelo; hay torres que suben a 51 m en las laderas, como en el sistema de verdad;
  - una torre que caía sobre una casa se corre por el vano hasta un sitio libre;
  - los 30 edificios que ocupaban una estación o los primeros 30 m de su llegada van en `despejes`, y el juego no los dibuja ni choca con ellos, como con lo que queda bajo el viaducto;
  - en las estaciones donde la línea gira (Las Torres, 55°), las cabinas siguen la esquina en inglete: antes el camino se devolvía por dentro de la curva y dos cabinas se tocaban.
- **El Transporte Público en el mapa del GPS** (`gps.js`): las líneas A y B y el tranvía con su color, los cables a trazos y las estaciones, con sus nombres de cerca. `rieles-valle.mjs` trae los colores de la red de El Metro.
- **La tanda 9 del valle** (`--zona valle_t9` = `valle_t8` + dos cajas):
  - el centro oriente: las comunas 8 y 9 (Villa Hermosa y Buenos Aires), con la parte alta del norte de El Poblado;
  - la franja que quedó sin craquear entre las cajas de las tandas 1, 6 y 7 (El Poblado alto y el oriente de Envigado).
  - El mundo pasa a 3 797 sectores (147,1 MB en el formato 2; el valle comprimido, 30,5 MB), 556 373 edificios y 3 154 km de vías, con 37 estaciones en la calle.
  - Suma 349 sectores y cambia 205. Algunos de los que cambian están hasta a 750 m de las cajas nuevas, por dos razones:
    - el relleno va por manzanas, y las manzanas de las laderas que cruzaban el borde ahora se rellenan enteras;
    - el relieve de la ciudad se interpola de las vías, y las vías nuevas lo ajustan un poco (las costuras siguen iguales).
- **El tope del paquete RCS1:** dos sectores de Villa Hermosa, los más densos del valle, pasaban los 200 KB de JSON canónico que exige el paquete. `craquear.py` quita en esos sectores los lotes del relleno, del más chico al más grande. Si no alcanza, quita las construcciones reales más chicas, nunca un hito, hasta que quepa con 1 KB de margen: 56 en cada uno (`resumen.json`, `recortes_rcs1`). Los demás sectores no cambian.
- **`validar.py`, siete veces más rápido** (de unos 35 min a unos 5 min con el valle urbano, y en la CI igual), sin cambiar lo que exige:
  - buscaba el sector de cada vértice de cada edificio recorriendo los 3 448 sectores; ahora sale de su id;
  - `orbe.py` comparaba todos los pares de tramos del valle en Python; ahora usa una rejilla de 50 m, como ya lo hacía con los edificios (87 s para el valle entero). Revisa lo mismo y en el mismo orden;
  - comprobado sobre una copia exacta de la tanda 8: la misma línea de resultado, en 4 min 58 s. Las pruebas de `orbe.py` (`test_sectores`, `test_empaquetar`, `test_tejido_orbe`, `test_g3_orbe` y `test_mobiliario_orbe`) siguen en verde.
- **Qué se probó:**
  - `validar.py` en verde: 3 797 sectores, 7 329 costuras iguales, 381 hitos, 597 barrios y todo en RCS1;
  - `hitos-valle.mjs --comprobar` al día; la X‑1 sigue en 730 tramos y 41,81 km;
  - `pruebas/cables-valle.mjs`: los techos a 4,6 m como mínimo, 13 viajes en cable y 24 paseos en la cabina de 22 a 48 s, con la cabina que sale junto a su estación, avanza sin saltos y llega a la otra;
  - **`juego/pruebas/cable.mjs`** (nueva, en el navegador, 412 × 860 táctil):
    - de Andalucía a Popular, la vista va a 30 m del suelo y se cargan 22 sectores alrededor de la cabina;
    - la llegada da su Crédito;
    - a la vuelta, «⏭ Bajarse» lo termina antes;
  - las capturas del paseo sobre la ladera de Popular y del mapa con las líneas en Acevedo.
- **La línea L** sigue fuera: sale de Santo Domingo Savio hacia Arví, por fuera del valle craqueado.
- **Lo que sigue:**
  1. el norte: Girardota y Barbosa;
  2. el sur: Caldas.

## 2-dic-2026 · 0.19.0 «Copacabana, La Estrella y los cables» · el Claude central (la ruta 2b, tanda 8, y los cables)
- **La tanda 8 del valle**, ya en el formato 2 (`--zona valle_t8` = `valle_t7` + dos cajas):
  - **Copacabana:** de Machado y el oriente de Niquía al centro del pueblo, con El Noral, Las Canoas, Peñolcito, La Asunción y su parque principal;
  - **La Estrella:** al occidente de Sabaneta, con Pueblo Viejo, La Bermejala, Ancón Sur y el Parque El Romeral, y la orilla de San Antonio de Prado.
  - El mundo pasa de 3 064 a 3 448 sectores (131,9 MB en el formato 2; el más pesado, de 140 KB; el valle entero comprimido, 27,9 MB), de 475 878 a 508 678 edificios y de 2 763 a 2 964 km de vías.
  - **Con los ids estables:** suma sus 384 sectores (33 011 edificios) y cambia 75 del borde.
- **Los cables** (lo más reconocible de Medellín, que faltaba):
  - **`herramientas/cables-valle.mjs`** trae de El Metro (`MetroZero/src/data/red.js`) las líneas de cable con sus estaciones y arma `mundo/valle/ciudad/cables.json`:
    - los apoyos de cada línea, en orden: las estaciones y una torre cada 200 m como mucho;
    - la cota del cable sobre el relieve del valle: 12 m en las estaciones, 22 m en las torres y nunca a menos de 10 m del suelo en un vano (si no alcanza, sube las torres o pone una nueva);
    - solo las partes de estación a estación que caen en sectores craqueados: hoy la **J** (San Javier–La Aurora, 2,70 km), la **K** (Acevedo–Santo Domingo Savio, 2,04 km) y la **P** (Acevedo–Doce de Octubre, 2,00 km).
  - **`mundo.js`** las dibuja dentro de la malla de cada sector, sin llamadas de dibujo de más: las torres que se adelgazan con su cruceta, las estaciones con sus columnas, el andén y el techo del color de la línea, y los dos cables.
  - **`juego/src/cabinas.js`:** las cabinas, en UNA malla instanciada (319 en las tres líneas; se dibujan las de menos de 700 m).
    - Cada línea es un lazo: van por un cable y vuelven por el otro, y dan la media vuelta en las estaciones de los extremos.
    - Van a 5 m/s en la línea y a 0,4 m/s junto al andén, donde se juntan, como en el sistema de verdad.
    - Cuelgan 3,6 m bajo el cable, con el piso a la altura del andén; se mecen un poco con la marcha y giran parejo.
    - Son del color de su línea, sin letras ni logos.
  - **Tomar el cable** (`valle.js`): junto a una estación, el botón dice «🚡 Cable a …» y lleva a la siguiente, como el Metro: un Crédito y el dato de la línea, que cuenta el Señor Lugares. Acevedo queda de transbordo con la línea A (la taquilla ofrece la A, la K y la P). El índice del valle no cambia.
- **Qué se probó:**
  - `validar.py` en verde: 3 448 sectores, 6 599 costuras iguales, 355 hitos, 578 barrios y todo en RCS1 (tarda unos 35 min aquí y unos 22 en la CI: el tope de `valle.yml` sube de 40 a 75 min);
  - `hitos-valle.mjs --comprobar` al día (37 piezas);
  - la X‑1 sigue en 730 tramos y 41,81 km (las tandas 7 y 8 no suman ciclorrutas);
  - **`pruebas/cables-valle.mjs`** (nueva, en `pruebas/todo.mjs` y en `valle.yml`):
    - cada línea va de estación a estación, sin vanos de más de 200 m;
    - el cable no baja de 10 m sobre el relieve de verdad (medido cada 5 m con los sectores desarmados);
    - el lazo de las cabinas es continuo, dos cabinas nunca se tocan y giran a menos de 30 °/s;
    - 8 viajes en cable con su Crédito y su dato, y el transbordo de Acevedo;
  - `acto1.mjs`, y vistas en el navegador del vano y de la estación Andalucía (las cabinas colgando y juntas en el andén).
- **Para tener en cuenta:**
  - el centro oriente (las comunas 8 y 9: Villa Hermosa y Buenos Aires) sigue sin craquear, y con él las líneas H y M;
  - entre las cajas de las tandas 1, 6 y 7 quedó una franja sin craquear: 84 sectores de El Poblado alto y Envigado, de x 15 500 a 16 500 y de z 14 750 a 21 500;
  - la línea L sale de Santo Domingo Savio hacia Arví, fuera del valle craqueado.
- **Lo que sigue:**
  1. la tanda 9: el centro oriente con los cables H y M, y la franja de El Poblado alto;
  2. el norte: Girardota y Barbosa;
  3. el sur: Caldas.
- **Una corrección:** el trazado de la línea A sí llega a La Estrella, y desde antes de la 0.16.0 (24,83 km, con el viaducto y la estación de Envigado a la vista sobre el río). La nota de la 0.17.0 se equivocaba: `rieles-valle.mjs` recorta a la caja de los límites del índice, que ya llegaba al sur por el corredor de Las Palmas, así que la tanda 7 no tenía cómo alargarlo.

## 2-dic-2026 · 0.18.0 «El valle liviano» · el Claude central (el formato 2 de los sectores, lo que pidió el autor)
- **El pedido:** el autor aprobó el formato compacto de los sectores para que el APK y el repositorio no crezcan tanto con cada tanda.
- **Antes de cambiar, se midió:** sobre 300 sectores al azar, quitar la procedencia repetida no ahorraba casi nada comprimido (99 %). Lo que pesa es la entropía de las coordenadas. Por eso el formato 2 guarda enteros relativos al sector y diferencias:
  - **las huellas,** al decímetro (`huella_dm`). Las que no aguantan el redondeo van al centímetro (`huella_cm`): son 3 444 de 475 878, el 0,7 %, las que se cruzarían, repetirían un vértice, dejarían un lado degenerado para `orbe.py` o cambiarían de área. Ninguna se mueve más de 7 cm;
  - **los puntos de las vías,** al centímetro y sin pérdida (`p_cm`): los extremos caen exactos en sus nodos, como exige `orbe.py` (1e‑8);
  - **el relieve,** al centímetro y sin pérdida (`alturas_cm`): las costuras siguen iguales;
  - **el índice compacto:** cada sector va como `{id, dependencias}`, y la url y el centro salen del id. Pasa de 545 a 409 KB, lejos del tope de 1 MB.
- **Dónde:**
  - `mundo/tuberia/sector_formato.py` (con `--convertir` y `--volver`) y su espejo `comun/sector-formato.js`;
  - el sector sigue en `version: 1`, la del contrato de `orbe.py`, con la marca `formato: 2`;
  - **lo escribe** `craquear.py`;
  - **lo desarman al leer:** el juego (`mundo.js`), el GPS, `hitos-valle.mjs`, el armado, `validar.py`, `orbe.py`, `empaquetar.py`, `red_gps.py`, `auditar_x1.py` y las pruebas que leen sectores (`acto1.mjs` y `pruebas/techos.mjs`);
  - los campos cambiaron de nombre a propósito: un lector que no lo desarme falla a la vista.
- **El resultado** (el valle urbano, 3 064 sectores, convertido sin recraquear):
  - **en crudo,** de 165,9 a 125,8 MB;
  - **comprimido** (lo que pesan el APK, la web y git), de 36,3 a 25,9 MB, el 71 %;
  - **el armado,** de 167,8 a 129,4 MB;
  - la red del GPS sale idéntica, y los hitos se mueven 14 cm a lo más.
- **Qué se probó:**
  - el validador de sectores sin errores y `validar.py` en verde;
  - `hitos-valle.mjs --comprobar`, `pruebas/techos.mjs` (199 010 huellas reales cubiertas), `test_sectores.py`, `test_empaquetar.py`, `valle-arte-f3.mjs`, `acto1.mjs` y `todo.mjs --sin-navegador`;
  - en el navegador: `techos.mjs`, `ruta1.mjs` y `valle.mjs`.
- **Lo que se corrigió en el camino:** las 3 444 huellas que no aguantan el decímetro. La primera vez se vio en `pruebas/techos.mjs`, un techo que no cubría su huella; luego en `orbe.py`, dos sectores con lados degenerados.

## 2-dic-2026 · 0.17.0 «Itagüí, Envigado y Sabaneta» · el Claude central (la ruta 2b, tanda 7)
- **La tanda 7 del valle**, el segundo tramo del sur (`--zona valle_t7` = `valle_t6` + `CAJA_T7`): Itagüí, Envigado y Sabaneta, de Ditaires a la Loma del Escobero.
  - El mundo pasa de 2 614 a 3 064 sectores (165,9 MB; el más pesado, de 182 KB) y de 407 200 a 475 878 edificios, con 212 019 lotes que llevan su tipología.
  - La línea A suma Envigado, Itagüí, Sabaneta y La Estrella.
- **Con los ids estables:** suma sus 450 sectores (24,4 MB) y cambia solo los del borde.
- **Qué se probó:**
  - `validar.py` en verde: 3 064 sectores, 5 865 costuras iguales, 344 hitos, 554 barrios y todo en RCS1. Ya tarda más de 20 min;
  - `hitos-valle.mjs --comprobar` al día (37 piezas);
  - la X‑1 sigue en 730 tramos y 41,81 km.
- **El mapa del GPS ya no baja el valle entero** (arreglo que cazó `ruta1.mjs` en la CI de esta versión):
  - **Qué fallaba:** para dibujar las calles y trazar las rutas, el GPS bajaba y leía todos los sectores con sus edificios: 166 MB con el valle urbano. El hilo principal se llenaba, y el viaje desde el mapa no alcanzaba a responder al toque. En el celular, el mapa del valle se quedaba cargando.
  - **Ahora:** `mundo/tuberia/valle/red_gps.py` arma `red-gps.json`, con solo lo que usa el GPS: 49 503 vías de carros (con los nodos por índice y los puntos al metro, como diferencias), 344 hitos con nombre, los parques y el agua.
    - Pesa 2,3 MB, unas 70 veces menos;
    - el índice lo nombra en `red_gps`, y `gps.js` lo desarma en los tramos de siempre (si no está, baja por sectores, como antes);
    - `craquear.py` lo rehace al terminar;
    - `validar.py` revisa que traiga las mismas vías que los sectores;
    - el paquete lo incluye, por debajo del tope de 5 MB por archivo del modo sin conexión.
  - **Qué se probó:**
    - `ruta1.mjs`, incluido el viaje en avión desde la pestaña del valle en el mapa, y `gps-ii-navegador.mjs`;
    - con la red desarmada en Node, las rutas del Parque Berrío a Niquía (11,1 km), a Sabaneta (12,8 km), a San Javier (5,5 km), a Santo Domingo (6,7 km) y al Olaya Herrera (5,2 km).
- **Para tener en cuenta:**
  - `indice.json` va en 544 KB, y el tope del paquete es 1 MB: con el valle entero puede pasarse, así que habrá que partirlo por zonas o compactarlo;
  - los rieles de la línea A solo crecieron 0,24 km: el trazado de El Metro (`MetroZero/src/data/rieles.js`) no llega al sur del valle. Las estaciones sí están.
- **Lo que sigue:**
  1. el norte del valle: Copacabana, Girardota y Barbosa;
  2. el suroccidente: La Estrella y Caldas;
  3. los cables.

## 2-dic-2026 · 0.16.0 «Belén y la Aguacatala» · el Claude central (la ruta 2b, tanda 6)
- **La tanda 6 del valle**, el primer tramo del sur (`--zona valle_t6` = `valle_t5` + dos cajas):
  - Belén, con Belén Rincón en la ladera;
  - la franja de Guayabal sur, la Aguacatala, Ayurá y Los Balsos, hasta el norte de Envigado.
- **El mundo crece:**
  - de 2 210 a 2 614 sectores (141,5 MB; el más pesado, de 182 KB);
  - de 352 208 a 407 200 edificios, con 173 977 lotes que llevan su tipología;
  - la línea A suma la Aguacatala y Ayurá, con 24,59 km de rieles;
  - las ciclorrutas llegan a 730 tramos y 41,81…34744 tokens truncated…sas bajas en el Malecón; lomas; campo; parques; y el aeropuerto despejado;
    - dónde no se construye: el río con sus orillas, el mar y la playa, el aeropuerto, la plaza y 15 m alrededor de cada hito y de cada pista del Señor Lugares.
  - La escena usa un solo registro (lo que se ve, choca): la cámara y el jugador esquivan también los edificios genéricos, y los troncos de los árboles chocan con el jugador.
  - La caché guarda la isla entera: 24 sectores de unos 5 KB.
- **Qué se probó:**
  - `node pruebas/todo.mjs`;
  - `pruebas/orbe-jugable.mjs` en Chromium móvil con CPU 4×: 31 pruebas, y ningún cuadro falló;
  - con WebGL por software va a 33 fps de mediana (el regulador bajó la resolución a 0,7) y usa 15 MB de memoria JS;
  - en la Alameda se ven 524 edificios y 1.218 árboles en 9 sectores visibles, con 36 llamadas de dibujo.
- **Dos errores que hallaron las capturas, y que quedaron arreglados en el motor:**
  - con la cámara de lejos, la caché no alcanzaba y el cargador lanzaba un error dentro del cuadro;
  - y el bucle se detenía por ese error.
- **Qué falta:**
  - la dirección de arte de cada barrio (G‑3: las paletas de Run Scooter son muy saturadas para fachadas grandes);
  - los modelos de Run Scooter (Claude B);
  - la plaza como plaza (adoquín, bancas y faroles) y no como pasto.

## 28-nov-2026 · Ronda 4: G‑7 Pasadas 3 y 4 en vivo (`juego/orbe/` F1 + PR #15 «Orbe ya es una ciudad») y paquete G‑3 de fachadas, densidad, mobiliario y reconciliación 22/22 (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **G‑7 Pasada 3 en vivo sobre `juego/orbe/` (`09f3fab` + `motorcity` `0e198fa`):** actualizado [`docs/revisiones/2026-11-28-gemini.md`](revisiones/2026-11-28-gemini.md) con **7 capturas reales** en [`docs/revisiones/img-2026-11-28/`](revisiones/img-2026-11-28/) (`01-orbe-inicio-412x860.png` a `07-orbe-puente-rio-mundo-412x860.png`) verificando el cierre completo de F1: `0` errores de consola/página/red, `0` peticiones externas, cámara única del § 5 (`36,0 m` a `50,0°`, `fov 62,0°`) y cámara de persecución en carrera (`16,8 m` a `8,0°`, `fov 62,0°`), transparencia en sombreador (`188` obstáculos, `fantasmas: 4`), palanca flotante/fija con aviso al girar a `860×412`, `0` botones `< 44 px` (`#cerrarGaraje` y `#cerrarOpciones` de `48×48 px`), `80,0 %` libre en inicio, `74,8 %` en carrera, `80,8 %` sobre el Puente del Río Mundo (`nivel: 1`, `y = 20,7 m`) y `90,3 %` en horizontal.
  - **G‑7 Pasada 4 en vivo sobre PR #15 (`c768c1d` + `motorcity` `5f9ee75` + paletas G‑3 `"fachadas"`):** compilada en árbol aislado y auditada en Playwright + Chrome 158 (`412 × 860`) con **3 nuevas capturas reales** (`08-orbe-ciudad-densa-inicio-412x860.png` en Plaza de la Rotativa con anillo doble de árboles `r = 24, 31 m` y ventanas shader, `09-orbe-ciudad-densa-carrera-412x860.png` en carrera entre fachadas G‑3 y guayacanes rosados, y `10-orbe-ciudad-densa-costa-412x860.png` en Malecón del Caribe `zona_08` con casas bajas `'costa'`, `308–366` edificios genéricos, `490–554` obstáculos, `502–537` árboles, `26–30` draw calls, `78,7 %–83,6 %` pantalla libre y `0` errores).
  - **G‑3 Fachadas, Densidad Urbana, Mobiliario de Plaza e Hitos Compuestos de Orbe (pedidos de Claude A en `1501`/`1624` y Codex en § 21.3–22.4):** [`docs/arte/paletas-run-city.json`](arte/paletas-run-city.json) (**blob `46197e8ce9` sincronizado 1:1 con PR #14 `c946293`**, con `60` colores en `"fachadas": [4 colores]` calibrados a `S ≤ 0,48` y `0,40 ≤ L ≤ 0,84`, `"adoquin_plaza"` y `"follaje_arbol"`), [`docs/arte/fachadas-y-densidad-orbe.json`](arte/fachadas-y-densidad-orbe.json) (**blob `2211fded54` sincronizado 1:1 con PR #14 `c946293`**, incluyendo `mobiliario_y_adoquin_plaza_rotativa` con las `27/27` piezas aceptadas por `mobiliario_orbe.py` y `0` colisiones contra los árboles `r = 24, 31 m` de `ciudad.js`), [`docs/arte/plaza-rotativa-y-reconciliacion-g3.json`](arte/plaza-rotativa-y-reconciliacion-g3.json) (**v2 reconciliado · `22/22` sin alertas en `auditar_g3.py` y `0` discrepancias de zona**, con `emsay_podio_imprenta` a techo `28,0 m > 26,35 m`, Patio Norte del Reloj despejado para `orbe_pista_06` en `[1360, 1200]` y las 15 zonas `zona_01..15` alineadas 1:1 con `mundo/orbe/*.json`), [`docs/arte/fachadas-y-densidad-orbe.md`](arte/fachadas-y-densidad-orbe.md) y [`docs/arte/plano-plaza-rotativa-emsay.svg`](arte/plano-plaza-rotativa-emsay.svg) (`0` `<text>`).
  - **Coordinación y relevo:** [`coord/buzon/20261128-1630-gemini-g7-pasada3-f1-y-g3-densidad-fachadas.md`](../coord/buzon/20261128-1630-gemini-g7-pasada3-f1-y-g3-densidad-fachadas.md) y actualización de [`docs/RELEVO-ANTIGRAVITY-GEMINI.md`](RELEVO-ANTIGRAVITY-GEMINI.md).
- **Qué se probó:**
  - `node herramientas/construir-orbe.mjs` + auditoría Playwright + Chrome 158 de las **10 capturas reales** (`01..07` de Pasada 3 sobre `main` y `08..10` de Pasada 4 sobre PR #15 + paletas G‑3) + inspección visual del plano SVG `800 × 800` de la Plaza de la Rotativa;
  - Verificación geométrica de los **22 volúmenes** con `auditar_g3.py` (`22/22` en `plaza-rotativa-y-reconciliacion-g3.json`), verificación de `0` solapes radiales entre las `27` piezas de mobiliario (`r = 19,5 m` y `21,5 m`) y los anillos de árboles (`r = 24,0 m` y `31,0 m`), y verificación de `match=True` en SHA‑1 de blobs compartidos con PR #14 (`c946293`);
  - `node pruebas/todo.mjs` (`40` módulos, `52` pruebas de garaje/partida, `24` sectores `RCS1`, `traer-motor.mjs --comprobar` y `comentarios-tragados.mjs`) en verde.
- **Qué falta:** fusión de PR #14, PR #15 y PR #16; integración de `MobiliarioUrbano` (`datos/orbe/mobiliario.json`), `comun/modelos/` y las 10 misiones del prólogo (`misiones-prologo.json`) en `juego/orbe/` (Claude A / Claude B · F2); y prueba del autor en su celular Android desde GitHub Pages.

## 28-nov-2026 · F1 del motor: la cámara del § 5, la palanca, la sensación del § 12 y Orbe jugable desde motor/ (Claude A)
- **Unidos tras revisarlos (CI en verde):** motorcity #42 (Codex: sectores, RCS1, carrera y respuesta a G‑7; el #43 se cerró solo), Run-City #4 (Codex: X‑0 y X‑2; el #5 se cerró solo), #9, #10 y #12 (Antigravity) y #11 (la tercera revisión central).
- **El motor (motorcity PR #44), en la estructura del plano § 4:**
  - `camara/`: la cámara única del § 5. Lo justo, 36 m a 50°; el zoom de 120 m a 7 m; sigue el rumbo con un resorte sin rebote (90° en ~1,3 s, zona muerta de 12°, tope de 100°/s, quieta no gira); espera 2,5 s tras tocarla; ◎ la centra; sube como grúa o encoge el brazo ante una pared; nunca queda dentro de un edificio; pasa a la persecución de Run Scooter en 0,8 s.
  - `render/oclusion.js`: lo que tapa al jugador se vuelve transparente, en el sombreador, con borde suave.
  - `entrada/`: la palanca fija o flotante (tamaño, opacidad, mano, zona muerta y sensibilidad); dos dedos, pellizco y rueda; teclado y mando; los esquemas directo y manubrio; la recomendación al girar el celular; y los ajustes guardados.
  - `fisica/arcade.js`: `moverArcade`, con el giro de EnCicla.
  - `sonido/guardian.js` y `nucleo/guardado.js`, con versiones y migraciones.
- **En Run-City:**
  - `herramientas/traer-motor.mjs` reubica Three.js a cualquier profundidad.
  - La escena de Orbe pasó del motor a `juego/orbe/` (es del juego), con la cámara, la palanca y la física nuevas; arranca de frente a la sede de EMSAY.
  - `herramientas/construir-orbe.mjs` arma la isla desde `motor/`, `juego/orbe/` y `mundo/orbe/`, con su trabajador de servicio (sin conexión e instalable). Un solo camino: `paquete-orbe.sh` ahora lo llama.
  - `.github/workflows/publicar.yml` la deja en `gh-pages` solo si todo está en verde.
- **Qué se probó:**
  - motor: `camara.mjs` (48), `sensacion.mjs` (1.325 medidas dentro de las metas del § 12), `entrada.mjs` (50), `guardado-sonido.mjs` (23), las de Codex con las rutas nuevas, y `banco-navegador.mjs` (34, en Chromium móvil con CPU 4×);
  - Run-City: `node pruebas/todo.mjs` (con `sintaxis-juego.mjs` y `vehiculos-partida.mjs`: 52) y `pruebas/orbe-jugable.mjs`, que juega la isla en Chromium móvil a 412×860 con CPU 4×: 30 pruebas, entre ellas la carrera con su carril, el garaje de 18, el jetpack, el pellizco, el guardado, el giro del celular, sin conexión y el puente del Río Mundo. Va a 34 fps de mediana con WebGL por software y usa 22 MB de memoria JS; la cámara nunca entró a un edificio y el jugador siempre se vio.
- **Qué falta:**
  - que el autor active Pages (una vez) y lo pruebe en su celular;
  - la densidad y el arte de Orbe (hoy 314 edificios en 6 km², como cajas planas): Codex, Claude B y Antigravity;
  - los modelos de Run Scooter (Claude B);
  - pasar a la cámara única el prototipo de la 4 Sur y traerlo (F3);
  - las APK (Codex, X‑6).

## 28-nov-2026 · Ronda 3 (Pasadas 1 y 2): Revisión visual en vivo G‑7 de Orbe 3D (Playwright), `plano-orbe.svg` 1:1, fichas regionales R13 y misiones JSON de EnCicla y El Metro (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**.
- **Qué cambió:**
  - **G‑7 en vivo (Pasadas 1 y 2 en Playwright + Chrome 158):** [`docs/revisiones/2026-11-28-gemini.md`](revisiones/2026-11-28-gemini.md) + 6 capturas reales actualizadas en [`docs/revisiones/img-2026-11-28/`](revisiones/img-2026-11-28/) (`01-orbe-inicio-412x860.png` a `06-orbe-horizontal-860x412.png`). Tras la Pasada 1 (`184abd0` + `9b0c3e6`), Codex respondió en `3ed9189` + `2c3b2a7` y la **Pasada 2** verificó en vivo el cierre de `H‑1` a `H‑6`: `0` errores de consola/página/red, `camZoom = 0.56`, `cajasCam = 134`, palanca virtual `#joystick` (`126×126 px`), `83,0 %` libre en inicio, `79,1 %` libre en carrera (`≥ 72 %`), `87,2 %` en horizontal, garaje compacto (`46,7 %` centro ocupado) y pausa con `#velo`, dejando documentados 3 ajustes puntuales (`H‑2.1` ancho `#cerrarGaraje` `24 → 48 px`, `H‑2.2` traslado a `Run-City/juego/` con `comun/ui/temas.json` y `H‑2.3` hitos en Plaza de la Rotativa con `comun/modelos/`).
  - **Sincronización 1:1 pedida por Codex (`ORBE-G0.md`):** regenerado [`docs/orbe/plano-orbe.svg`](orbe/plano-orbe.svg) (`1500 × 1000`, `1 px = 2 m`, `0` `<text>`) y armonizadas alturas y `n_terminal_e` en [`docs/orbe/diseno.md`](orbe/diseno.md).
  - **Trabajo extra 4 (Fichas regionales R13 + misiones estructuradas F5/F6):** [`docs/zonas/rionegro-las-palmas.md`](zonas/rionegro-las-palmas.md) (F3), [`docs/zonas/guatape-penol.md`](zonas/guatape-penol.md) (F4), actualización de [`docs/zonas/README.md`](zonas/README.md), [`contenido/encicla/misiones-encicla.json`](../contenido/encicla/misiones-encicla.json) (`11` encargos, moneda única `hojas`) y [`contenido/metro/misiones-metro.json`](../contenido/metro/misiones-metro.json) (`8` capítulos, moneda única `creditos`).
  - **Coordinación y relevo:** [`coord/buzon/20261128-0745-gemini-g7-revision-visual-orbe.md`](../coord/buzon/20261128-0745-gemini-g7-revision-visual-orbe.md), [`coord/buzon/20261128-1420-gemini-g7-pasada2-y-misiones-derivados.md`](../coord/buzon/20261128-1420-gemini-g7-pasada2-y-misiones-derivados.md) y [`docs/RELEVO-ANTIGRAVITY-GEMINI.md`](RELEVO-ANTIGRAVITY-GEMINI.md).
- **Qué se probó:**
  - Ensamble real de Orbe con `herramientas/paquete-orbe.sh` (`Run-City` `3ed9189` + `motorcity` `2c3b2a7`) y auditoría Playwright + Chrome 158 en `412 × 860` y `860 × 412` + inspección visual de las 6 capturas reales y del SVG `1500 × 1000`;
  - Validación cruzada 1:1 de `misiones-encicla.json` ↔ `encicla/guion.json` ↔ `docs/zonas/` y `misiones-metro.json` ↔ `metro/guion.json` ↔ `docs/zonas/`, más auditoría de `0` nombres de IA en `contenido/`;
  - `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** fusión de PR #9 y PR #10 por el Claude central; aplicar `H‑2.1` a `H‑2.3` al montar `Run-City/juego/`; y prueba humana de 5 minutos en un celular Android físico.

## 28-nov-2026 · Ronda 2 completa y trabajo extra: 12 zonas del Valle (G‑4), `comun/ui/` (G‑5), Modelos Livianos 3D y 24 sectores de referencia de Orbe (Antigravity / Gemini)
- **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)**.
- **Qué cambió:**
  - **G‑4 completo (12 zonas detalladas del Valle de Aburrá):** `docs/zonas/README.md` y las 12 fichas visuales (`centro.md`, `eje-civico.md`, `parques-del-rio.md`, `atanasio-girardot.md`, `distrito-norte.md`, `ciudad-del-rio.md`, `puente-4-sur.md`, `poblado.md`, `cerro-nutibara.md`, `comuna-13.md`, `tranvia-ayacucho.md`, `santo-domingo.md`), enlazadas con `motorcity/docs/sitios/sitios.json` y `MetroZero/src/data/{lugares,red}.js` y marcando `por medir` toda dimensión no verificada.
  - **G‑5 completo en `comun/ui/`:** `comun/ui/diseno-ui.md`, `comun/ui/temas.json` (tokens de Run City, EnCicla y El Metro) y 4 maquetas exactas sin texto ni logos en `comun/ui/maquetas/` (`412 × 860` vertical y `860 × 412` horizontal).
  - **Trabajo extra 1 (Modelos Livianos 3D):** `docs/arte/modelos-run-city.md` y `docs/arte/modelos-run-city.json` (21 vehículos + 15 elementos urbanos/transporte con escala real, hitboxes por clase, ruedas separadas y 3 LODs).
  - **Trabajo extra 2 (24 sectores JSON de referencia de Orbe):** `docs/orbe/sectores-referencia/orbe_A1.json`..`orbe_F4.json`, `indice.json` y `README.md` (`17,15 km` vial y `14,31 km` ciclovía conexas, `Puente del Río Mundo` en `nivel: 1`, `15` hitos sin invadir vías, máx. `2.728 B`/sector).
  - **Trabajo extra 3 (G‑6 estructurado y relevo):** `contenido/run-city/misiones-prologo.json`, `contenido/run-city/pistas-senor-lugares.json`, `docs/arte/resumen-guiones-derivados.md`, `docs/RELEVO-ANTIGRAVITY-GEMINI.md` y `coord/buzon/20261128-0730-gemini-ronda2-zonas-ui-modelos-orbe.md`.
- **Qué se probó:**
  - `python3 orbe.py docs/orbe/sectores-referencia/orbe_*.json` (validador de Codex) → **`Validación correcta: 24 sectores`** (`0` errores);
  - Verificación matemática WCAG 2.2 AA en `comun/ui/temas.json` (`4,68:1` a `16,80:1`, 8/8 en verde);
  - Validación estricta de todos los JSON y auditoría de `0` nombres de IA / `0` marcas ajenas en `contenido/`;
  - `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** fusión de PR #9 hacia `main` por el Claude central (PR #7 ya unido a `main`); implementación de F1/F2 por Claude A, Claude B y Codex atendiendo las 5 observaciones de `20261128-0725-claude-central-revision-2.md`; y ejecución en vivo de la revisión visual **G‑7** sobre las primeras capturas jugables en `412 × 860` y `860 × 412`.

## 28-nov-2026 · Paquete maestro de diseño, Orbe, Las Palmas, arte, HUD, guiones, inventario y relevo (Antigravity / Gemini)
- **Qué cambió:**
  - **G‑0 (Orbe y transición al Valle):** `docs/orbe/diseno.md`, `docs/orbe/plano-orbe.png` (`.svg`) y `docs/valle/las-palmas-y-valle.md` con la isla de `3 × 2 km` en `6 × 4` sectores (`A1`–`F4`), los 15 barrios enlazados con `RunRunZero/src/data.js`, hitos con huellas, grafo continuo de ciclovías coral (`#E76F51`) con 18 nodos troncales, 7 pistas del Señor Lugares y la bajada de `4,5 km` por Las Palmas desde Rionegro hasta el Valle, más Olaya Herrera y Guatapé.
  - **G‑1 (Referencias):** `docs/REFERENCIAS.md` ampliado con la matriz de diseño, los informes del motor y las 25 fichas de la Entrega Maestra.
  - **G‑2 (Inventario verificado sin placeholders):** `docs/arte/inventario-valle-guatape.md`, `docs/planos/inventario-contenido.md` y `contenido/{run-city,encicla,metro}/inventario.json` enlazados con archivo y línea reales de `RunRunZero`, `BicicletasUno` y `MetroZero`.
  - **G‑3, G‑5 y G‑7 (Arte, paletas, HUD `412 × 860` y revisión visual):** `docs/arte/direccion-arte.md`, `docs/arte/direccion-run-city.md`, `docs/arte/paletas-run-city.json`, `docs/arte/interfaz-hud.md`, `docs/arte/checklist-revision-visual.md` y las 5 imágenes conceptuales sin texto ni logos.
  - **G‑6 (Guiones y misiones) y Relevo:** `contenido/run-city/guion.json` (`54 líneas`), `contenido/encicla/guion.json`, `contenido/metro/guion.json`, `docs/orbe/resumen-prologo.md` (10 misiones de 3 a 5 min) y `docs/RELEVO-ANTIGRAVITY-GEMINI.md`.
- **Qué se probó:** validación estricta de todos los archivos JSON (`guion.json`, `inventario.json`, `paletas-run-city.json`), verificación de cero texto/logos en las 5 imágenes conceptuales, `node herramientas/traer-motor.mjs --comprobar` y `node pruebas/comentarios-tragados.mjs` en verde.
- **Qué falta:** revisión y unión del PR por el Claude central, conversión de los nodos/sectores de Orbe a datos por Claude B / Codex (`X‑0`) y primera escena 3D jugable en Orbe (`F1`).

## 28-nov-2026 · Editor: CLI real y validación integrada
- Se actualiza el PR #4 con la validación reforzada de su rama base y pruebas de CLI: salida correcta, directorios con espacios, rechazo de sobrescritura y errores geométricos sin resultados parciales.
- `node pruebas/todo.mjs` pasa: 15 pruebas Python, 12 comprobaciones del editor, 3 grupos de integración CLI, huellas del motor y comentarios. Se ejecuta también en CI.
- Orbe real, juego y APK siguen pendientes; este avance prepara las herramientas de datos.

## 28-nov-2026 · Validación de sectores en CI
- El validador rechaza claves repetidas, geometrías autointersectadas, solapes de la misma red y contactos sin nodo compartido; un sector inválido no contamina los restantes.
- `node pruebas/todo.mjs` ejecuta las 15 pruebas de geometría, el fixture, la copia exportada del motor y los comentarios. La CI ejecuta este mismo comando.
- El editor e índice están en el PR #4, apilado sobre esta rama; sus 12 pruebas y su CLI con Python se comprobaron en una copia aislada.
- Sigue pendiente el diseño G-0 de Orbe. Estas pruebas de datos no sustituyen la escena jugable, su validación visual ni la APK.

## 28-nov-2026 · Sectores: contrato y validación inicial
- Se propone un formato JSON común para Orbe y el valle y un validador de redes, pendientes, cruces y huellas. El ejemplo es sintético, no es un mapa de Orbe.
- Se ejecutaron ocho pruebas automatizadas y el comprobador de comentarios.
- Falta el diseño G-0 de Orbe, su conversión a sectores, la edición gráfica y la validación de la ciudad completa. El formato aún no empaqueta relieve ni binarios.

## 28-nov-2026 · Los planes: los guías, Rionegro y Guatapé (Claude) · esperan la luz verde
- **Agregado a los planes:**
  - R12: en Orbe guía la editora de EMSAY, y el Señor Lugares se anuncia allá como un mentor de RPG y aparece en el valle;
  - R13: la llegada por el aeropuerto de Rionegro y la bajada por Las Palmas, la vuelta a Orbe desde Rionegro o el Olaya Herrera, y Guatapé para explorar con vehículos acuáticos y, después, *easter eggs* para una secuela;
  - R14: en Turno Cero, Manhattan es el lugar central.

## 28-nov-2026 · Los planes, adaptados: Orbe primero (Claude) · esperan la luz verde del autor
- **El autor pidió** que la prueba no sea el Centro sino **Orbe**, la isla de EMSAY: allí empieza la historia, y cuando EMSAY abre sede en el valle el personaje viaja allá. Orbe es el campo de prueba de todo antes de escalar al valle.
- **Qué se adaptó:**
  - el plan: la decisión R11, el § 4.0 sobre Orbe, la historia con el prólogo en Orbe y las fases F1–F2 en Orbe y F3–F4 en el valle;
  - los relevos: G‑0, el diseño de Orbe, y X‑0, Orbe en datos;
  - el plano de Run Scooter: sus zonas son los barrios de Orbe;
  - el README.

## 28-nov-2026 · Los planes (Claude)
- **Lo que pidió el autor:** Run City como juego central sin marcas, que es el nuevo Run Scooter, sobre el motor único Motor City; EnCicla y El Metro como juegos derivados sobre el mismo mundo. Antes de crear, los planes terminados y explicados («termina los planes, pero no inicies a crear […] ahí sí te daré la luz verde»).
- **Qué se escribió (solo planeación, sin código del juego ni del motor):**
  - `docs/PLAN-RUN-CITY.md`: el plan que manda, con:
    - las palabras del autor y las decisiones R1–R10;
    - la organización, el mundo, la cámara, la carrera en la ciclorruta real y las historias;
    - la ingeniería inversa, las referencias y las fases F0–F7;
    - las reglas, la sensación de juego con cifras, el craqueo de la ciudad, las monedas y los riesgos;
  - `docs/RELEVOS.md`: los Claude (central, Run City, EnCicla y El Metro), Gemini, Codex y el respaldo;
  - `docs/planos/`: Run Scooter, Motor City, EnCicla, El Metro y Turno Cero;
  - `docs/REFERENCIAS.md`: las del autor, las 13 de Turno Cero y las de los documentos;
  - `CLAUDE.md`, `AGENTS.md` y `GEMINI.md`, `README.md` y `AVISO-LEGAL.md`.
- **Preparado pero NO subido (espera la luz verde):** `herramientas/traer-motor.mjs` (trae Motor City 6 con huellas; probado), la copia del motor, la CI y la revisión de comentarios. Respaldo en la sesión: `run-city-f0-construccion.tgz`.
- **Qué falta:** la luz verde del autor. Después, F0 (la base) y F1 (§ 10 del plan).

## 28-nov-2026 · X-0, complemento de edición e índice
- Editor de nodos, ancho y señalización con validación antes y después; catálogo conservador de dependencias entre sectores.
- 12 pruebas de lógica ejecutadas en JavaScript aislado. CLI, validador Python integrado, CI, datos G-0 y rendimiento en dispositivo pendientes.
- Rama complementaria apilada sobre el contrato inicial, sin editar main ni motor/.

## 28-nov-2026 · X-0 / X-3, pruebas de integración
- Se añaden cinco escenarios CLI y se conectan las pruebas de sectores a CI. Ejecución de los nuevos escenarios pendiente del runner.
- Motor City PR #42: dependencias directas, caché protegida y telemetría; nueve comprobaciones simuladas correctas.
- Pendientes mapa G-0, revisión de física, navegador real y exportación por el integrador.

## 28-nov-2026 · Documento maestro de entrega técnica
- Documento firmado por Eón: docs/ENTREGA-TECNICA-EON.md, con inventario de archivos, commits, pruebas, alcance y pendientes.
- Se conserva la consolidación concurrente 5375f73 y el comando único; no se altera el código del editor en esta actualización.
- Motor City PR #42: banco Playwright de Worker real (f2b4136); resultados según CI enlazada.

## 28-nov-2026 · X-2, empaquetado reversible RCS1
- Se agrega empaquetador binario gzip con límite de 200 KB, CRC, respaldo JSON y contrato opcional de relieve. Nueve pruebas Python nuevas en el comando único; pendientes de CI al redactar.
- Relevo explícito a Codex en el documento maestro, con reconciliación de PR #42/#43 y próximos criterios de integración.

- Evidencia CI 46118566867: nueve pruebas de empaquetado aprobadas; fixture 583 B JSON y 295 B RCS1 (49,4 % de reducción). Pendiente mapa y lector de navegador.

## 28-nov-2026 · Relevo técnico de ChatGPT/Codex
- El autor encarga a Eón asumir ambos trabajos. Motor City #42 apilado sobre #43; reconciliación 5350c6c, lector RCS1, grafo de carrera y pruebas ampliadas hasta b307e54.
- CI 46118783192: recorrido sintético 258,35 m a 30 km/h y demora máxima 83,4 ms; banco RCS1 con CPU 4× aprobado. Últimas ampliaciones pendientes de CI al redactar. No es una escena ni prueba Android.
- Documento único y plan de trabajo: capítulo 12 de ENTREGA-TECNICA-EON.md. Se actualiza el relevo F; no se toca main ni motor/.

## 28-nov-2026 · Validación de terreno entre sectores
- X-2: se agrega verificación de costuras de relieve a distinta resolución, esquinas, cuadrícula y modo estricto --exigir-relieve. No se inventa DEM. Pruebas incorporadas a la CI existente; verificar ejecución.

## 28-nov-2026 · Sexta entrega: escena incremental
- Motor City #42: adaptador 3D y banco WebGL por teclado hasta 39ff455. CI 46119363524 aprobada para componentes Three.js, recorrido y RCS1. Banco WebGL pendiente de confirmación al redactar. Run City CI 46119406256, 12 pruebas de empaquetado aprobadas.
- Documento maestro capítulo 13, con fuentes y siguiente ciclo; sin mapa G-0 ni modificación de main.

- CI corregida 46119486472: éxito confirmado en WebGL y movimiento por teclado entre s0 y s1, frenado en x=263,923 m, 3 lotes residentes y 0 lotes/geometrías registradas al cerrar. La primera prueba falló por confundir mallas residentes y visibles; corregido en 39ff455. No acredita rendimiento móvil.

## 28-nov-2026 · Primera conversión de Orbe G-0
- Se incorpora diseño métrico del PR #7 a 24 sectores reales de diseño, con red, DEM ficticio derivado, huellas y pistas. Se explicitan decisiones y conflictos SVG/texto en mundo/tuberia/ORBE-G0.md. CI pendiente; no se considera ciudad terminada.

## 28-nov-2026 · Entrega jugable de Orbe y salida de borradores
- PR #4 y #42 listos para revisión contra main por indicación central. Bucle oficial integrado en demo, CI 46119771804 verde. Diseño G-0 del PR #7 convertido a 24 sectores; CI 46119947038 verde después de corregir cruces. Motor c16b5f5 y Run City 46bec7e crean paquete ejecutable, nueva CI 46120062322 pendiente al redactar. Documento maestro capítulo 14.

- Resultado final: Orbe · entrega jugable web 46120062322 verde, artefacto 15252864775 (512.691 B), teclado/táctil/pausa/RCS1 y cero solicitudes externas verificados. Descarga: https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120062322/artifacts/15252864775.

## 28-nov-2026 · Octava entrega: carrera, vehículos, guardado y cámara
- Carrera real de Orbe, transición, ramales y señales de ensayo; ZIP 15253431375, CI 46120349618 verde. Motor d46097d y Run City 867145f incorporan garaje de 17 vehículos + correr, jetpack, guardado, audio y cámara manual. CI ampliada 46120530442 en verificación; no publicar como aprobado antes del resultado. Documento maestro capítulo 15.

- CI ampliada 46120530442 aprobada: selección real de 18 modos, jetpack, sonido, zoom, persistencia y carrera. Artefacto 15253801500 (527.163 B): https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120530442/artifacts/15253801500. Se incorpora main d4510eb conservando la entrada de Gemini y la segunda revisión de Claude central.

## 28-nov-2026 · Novena entrega: Orbe y respuesta G-7
- Hidrografía y 310 edificios, puente nivel 1 probado 82,57 m sin choque. CI 46121248274 verde, ZIP 15254032357. Cámara panorámica, cajas de colisión, palanca, garaje y HUD mejorados sobre revisión Gemini #10. CI de interfaz 46153496216 pendiente al registrar. Documento maestro capítulo 16, Eón.

## 28-nov-2026 · X-0 densidad y sede de EMSAY (Eón)
- Retoma desde main integrado 09f3fab según buzón Claude A 1501. Tejido v2 por barrio, sede escalonada y plaza con quiosco; alturas G-0 actualizadas, grafo y fuente intactos. Validación reproducible, presupuesto RCS1 y prueba de mundo en CI. No se toca motor/ ni juego/. Pendiente verificar CI y registrar cifras.

- Resultados X-0: 751 edificios genéricos y 762 volúmenes, máximos JSON 35.110 B/RCS1 8.912 B, CI 46163985408 y 30 pruebas jugables 46163985358 aprobadas. ZIP 15271150839. X-6: caché por alcance/versión, 24 sectores offline y prueba de dos instalaciones; CI 46164132809 según estado al cierre. Registro único capítulo 17, firmado Eón.


## 28-nov-2026 · Ciclorrutas laterales y seguimiento vial (Eón)
- 31 pares laterales validados, 3 exclusivos intactos; CI 46164701465 y 46164701472, 32 pruebas jugables, ZIP 15271052635. Motor PR #45 seguimiento por carril y cola; CI en verificación. Registro capítulo 18.


## 28-nov-2026 · Itinerarios y tráfico instanciado (Eón)
- Motor #45: RedTrafico y CapaTrafico, reserva exclusiva, salida libre, destino y colas, prueba con Orbe fijada a250cb2: 62 carriles, tres cruces Km 0, CI 46165550496 verde. Sin tráfico en juego/ todavía. Coordinación #46/#15, documento maestro capítulo 19.


## 28-nov-2026 · Protección jugador/tráfico y banco WebGL (Eón)
- Motor #45, colisión dinámica independiente del render, barrido relativo, altura y protección de paso. Componentes aprobados; CI WebGL 46166219072 según estado de capítulo 20. No se altera juego/ ni motor/. Revisión de G-3/G-7 de Gemini #16 y preservación de autorías.


## 28-nov-2026 · Rutas automáticas y G-3 exterior (Eón)
- Banco WebGL tráfico 46166353212 verde; planificador 3.544 pares alcanzables sin giro U, 238 no alcanzables, CI 46166660106 verde. Auditoría G-3 detecta 2 alertas y 13 diferencias de zona. Integrados 11 volúmenes exteriores de Gemini, 770 totales, 31 ciclovías intactas, CI 46166835686 verde; prueba jugable 46166835660 en verificación. Documento maestro capítulo 21.


## 28-nov-2026 · Mobiliario G-3 y paletas (Eón)
- CI previa 46166835660 verde, ZIP 15271678150. Blobs originales Gemini actualizados, 27/27 piezas de plaza validadas, inventario compilado y precaché. Motor #45: módulo instanciado y huellas, componentes verdes, prueba real en CI 46167447256. Registro capítulo 22.


## 28-nov-2026 · EMSAY G-3 v2, adoquín y señales (Eón)
- G-3 v2 Antigravity integrado: 22/22 sin alertas, 0 discrepancias, patio 06 libre, 771 volúmenes. CI 46168141314 y 46168141237 verdes. Adoquín C2 2.463 vértices, CI 46168269719 verde. 11 indicadores emplazados, 0 rechazos, reloj común; registro capítulo 23. No integrado render en producción.


## 28-nov-2026 · Composición VidaUrbana (Eón)
- Motor #45: API que reúne tráfico, rutas, señales, mobiliario y adoquín. CI 46170605263 verde; banco compuesto 46170692483 según capítulo 24. Reconciliación de blob G-3 v1 con #16 sin cambiar geometría. Contrato concreto de integración #15, sin modificar juego/ ni motor/.

## 28-nov-2026 · Reconciliación de ramas (Eón)
- #14 actualizado con main 0bb934e, conservados cambios de Claude A y comprobaciones offline de Eón; revisión central pendiente.

## 28-nov-2026 · Relevo Gemini/Antigravity (Eón)
- PR #18: G-6 reconciliado con #17, G-7 ocho capturas CPU4× y hallazgos (HUD inferior a meta, 404, FPS instantáneos bajos); referencia G-5 compacta en CI. Ramas #14/#45 reconciliadas con main; capítulo 25 firmado.

- Actualización G-5: A/B medido, variante mejora ocupación pero overflow detectado; corrección 1595123 en nueva CI. Motor y Orbe #14 reconciliados con CI verde. PR #18 no está listo para aprobación de F2.

## 28-nov-2026 · Relevo G-6/G-7 (Eón)
- Alineación de cinco misiones y guiones al prólogo real de PR #17, auditoría de giro y UI a CPU 4×. Diseño original de Antigravity conservado; nuevos cambios bajo firma documental Eón.

## 28-nov-2026 · PAKO 2 y relevo G-7 (Eón)
- Confirmadas fusiones #14/#17/#18/#20/#21 y motor #45/#47. Referencia PAKO 2 contrastada con fichas oficiales; prototipo de reparto por grafo y HUD R2 en revisión, no producción. Capítulo 26 firmado.

- Eón: reparto 886 pares, recorrido y filtro de tiempo aprobados en prueba de componentes; G-5 R2 81,8% horizontal con overflow detectado, corrección R3 propuesta. Capítulo 26.1.


## 28-nov-2026 · Atajos y HUD de Racha (Eón)
- E-P2: metadato opcional de atajo, validación estricta y cuatro grupos de pruebas; sin modificar el mapa ni conceder recompensas. E-P5: adenda HUD conforme a decisiones de #25. CI pendiente, revisión central requerida.



### E-P6/E-P8 · Guion e iconografía

Se copiaron tres líneas del catálogo de Racha de Claude B (#25, d12ba9c) sin reescribirlas, más dos propuestas de Gómez y Rosalba para el valle (sin promesas de nuevas monedas ni efectos). Cinco fuentes SVG originales en docs/arte/racha, a 48 px, sin texto/logos, vinculadas a los IDs reales iman, brisa, tiempo, escudo, goma. Se agrega prueba estructural al runner general. No se cambia runtime. G-7 visual de iconos y aceptación en navegador pendientes. Referencias comprobadas: README de RunRunZero (17 vehículos y 112 páginas), BicicletasUno (9 oficios, 27 turnos), MetroZero (modos ciudad libre y transporte; mapa OSM/SRTM). No se alteran esos repositorios. Firma documental: Eón.


## 28-nov-2026 · Continuidad de atajos y auditoría Racha (Eón)
- #26 reconciliado con main c0b9096; seis CI previas verdes. Editor de atajos, cuatro grupos de pruebas y roundtrip RCS1 con exportación. Cinco riesgos estáticos de Racha y propuesta para Claude B en docs/revisiones/2026-11-28-eon-racha-casos-limite.md. CI nueva pendiente. Sin modificar mapas, juego/ ni motor/.


## 28-nov-2026 · Auditor de alternativas ciclistas (Eón)
- PR #26: CI anterior c9b180c, seis ejecuciones aprobadas. Auditor de candidatos sobre la ciudad jugada por Claude B, excluye arista, compara distancia y devuelve desvío explícito; no etiqueta automáticamente ni modifica mapa. Umbrales provisionales 30 m/1,25. Prueba sintética y mapa real en runner general. Nueva CI pendiente.

- CI 46207044852 verde: 152 aristas, 102 candidatas brutas, 49 sin alternativa. Se añade filtro local para distinguir cierres de anillo; propuesta ≥15 m y desvío ≤600 m. Firma documental Eón.


- Eón: contraste automatizado de catálogos #30/#31 con ciudad y referencias G0; no se afirma atajos conectados. CI pendiente.

- CI contraste #30/#31 verde: 30 diseños, 18 referencias con ID de ciudad, 26 zonas coherentes, 3 candidatos próximos, 0 atajos conectados verificados. Gus y Tito requieren revisar accesos. 17/17 arquetipos válidos. Eón.


## 28-nov-2026 · Inventario territorial reproducible de Orbe (Eón)
- Lectura de 24 sectores de la ciudad jugable, área de costa 4,855828 km² dentro de 6 km² de caja, inventario métrico, tipos, vías y pendientes; informe en docs/revisiones/2026-11-28-eon-inventario-ciudad.md. Se distingue #27–#34 del mapa integrado, y E-P12 queda con inventario previo, no nueva geometría. Prueba de coherencia contra resumen y presupuesto en runner general. CI pendiente; no se toca main, juego/ ni motor/.

## 29-nov-2026 · Ronda siguiente, arte y Android (Eón)
- E-P11 atlas SVG y tintes de 20 barrios; E-P14 paletas indexadas 8–16 colores; prueba estructural y guía de integración. E-P9 protocolo de medición física, sin resultados. Fuente nueva #27 ed27c70, no se modifica su rama. Estrellas de prestigio sólo Orbe. Firma documental Eón.

- E-P13: G8 de 12 estados a dos orientaciones, CI con checkout fijado de #27 y prueba estructural del arte. Evidencias pendientes. Eón.

- E-P12 ensayo de colina del Faro, regeneración aislada y comparación de pendientes del Mirador; no publica mapa definitivo. CI pendiente. Eón.

- E-P11/14 y G8 CI 46214633736 verdes; 12 estados, 3 recortes de portada horizontal del botón bolsillo (8px). E-P12 CI 46214773915 validador rápido verde, región Faro 6,673→7,464 %, variante no integrada. E-P10 componentes corregidos verdes. Firma Eón.

## 29-nov-2026 · Orbe II: integración experimental (Eón)
- Se incorpora el trabajo de Claude B #37 con siete ejecuciones verdes y los cambios de main f79820d del Claude A. Se conserva autoría y la versión por defecto. El mapa ampliado es optativo y aún no entra al paquete offline. CI combinada pendiente.
## Orbe II · candidato de publicación (Eón)
- Incluye los 94 sectores en el paquete, arranque por defecto, selección histórica explícita, GET cacheable, persistencia de prólogo/Racha, prueba offline en Brisamar y CI de paquete. Viaje largo manual y Android físico pendientes; no afirmar lanzamiento.
## 29-nov · GPS interurbano de Orbe II (Eón)
- Paquete offline 42db7a8 verificado; GPS de #32 adaptado a índice, proyección uniforme y carga mínima del grafo; CI específica y relevo. No se fusiona main.
## 29-nov · Relevo A/B (Eón)
- Motor f77053f exportado por Claude B, combinado con GPS y paquete. Corrige hipótesis de faroles de Brisamar y retira registros por sector; CI pendiente.

## 29-nov · Candidato unificado F2 (Eón)
- Une por ascendencia íntegra los SHA de #41 y #40. Conserva GPS, paquete, viaje largo, integración A-P8 optativa, repartidor adulto, cruces, atajos, atlas y solución de faroles de Antigravity ya aprobada en su CI. Se conserva limpieza de faroles/aspas al liberar sector. Validación combinada pendiente; no declarar F2 cerrada.

- Orbe cinematográfico, primera capa experimental apilada sobre #27: ACES, grano, peatones y perros ambientales, motas. Prueba visual pendiente. Firma documental Eón.
- Eón: resolución 3D adaptativa experimental en #32, opt-in, p95 y recuperación con histéresis; conserva HUD/física/bolsillo. Informe de integración de #33/#34 y motor #52–55. Regresión Racha 46220915053 sigue abierta; no se omite. CI pendiente.

## Consolidación F2 · Eón
- #32 queda incorporado a #42 por ascendencia; se preserva GPS II y HUD actuales. Cine y resolución adaptativa disponibles por parámetros explícitos; pendiente comprobar CI conjunta. Firma Eón.

## 28-nov-2026 · PAKO 2 y auditoría inicial de ciclorrutas
- Se registró la comprobación de Run City frente a la referencia solicitada: «Avanza solo» se probó con toques reales. El video aún no pudo abrirse desde este entorno.
- Un lector de auditoría identifica candidatos en el Motor del Valle y conserva hashes y campos desconocidos. Cinco pruebas sintéticas pasan; falta cotejar con OSM, completar anchos y señales y verificar los 20 puntos del plan. No produce sectores jugables.
## 29-nov-2026 · Relevo técnico de Codex, Android (Eón)
- #23: diagnóstico API24/35, modo avión por servicio/broadcast y CDP de página sin Playwright. Se exige red ausente y pausa real. CI nueva pendiente. Firma Eón.
- X-1 cotejador de 20 puntos con consulta OSM acotada, fuentes y fecha; CI externa pendiente. No crea grafo ni certifica topología. Firma Eón.
## 27. Relevo técnico Codex — X-1 y X-6
**Firma documental: Eón.** PR #23, sin editar main ni motor/. Se constató #19 reemplazado por #20 y #24: 62 archivos idénticos, cinco distintos, una prueba ausente cubierta por orbe-offline.mjs; se cerró #19 conservando rama/historial, según el pedido de Claude A. Android CI 46214507279 falló por modo avión API24 y Browser.setDownloadBehavior API35; commit 32e38cf cambia a CDP página y broadcast sólo emulador, verifica red y pausa sin saltar de escena. Nueva CI 46217036371/46217163974 en curso. Cotejo X-1: cuatro pruebas sintéticas verdes y descarga de fuentes de Motor del Valle confirmada; consulta externa bloqueada 406 y luego conexión fallida, fuente pública alternativa documentada. No afirmar 20 puntos verificados ni Android certificado. General CI 46217229783 verde. X-0/X-2/X-3/X-4 conservan las entregas anteriores, sin declarar cerrada la aceptación del valle; X-5 continúa en CI. Faltan grafo real, cruces, anchos y relieve, firma APK de lanzamiento y las dos APK derivadas, hardware Android 7. Los umbrales de cotejo 20 m y separación 10 m son propuestas técnicas, no medición de campo.
CI 46217036371, API35, WebView 124: nuevo CDP conecta pero detecta URL /juego/orbe/ repetida centenares de veces. El servidor de archivos Capacitor aparentemente entrega index raíz para directorios sin archivo explícito. Se corrige sólo la construcción nativa: destino juego/orbe/index.html o juego/index.html según entrada generada, se reconstruye manifiesto/caché y actualiza VERSION.txt; se añade prueba de ambos casos y falta de entrada. No se cambia el arranque web ni se salta de escena. CI pendiente. Firma Eón.

## Consolidación Android y cotejo territorial F2 · Eón
- #23 queda incorporado por ascendencia completa. Se conserva la evidencia roja del emulador, y la publicación firmada sigue siendo manual. Se añaden los tres tests Python al runner existente sin retirar pruebas actuales. No se afirma que arranque en Android. La documentación original queda íntegra en su rama; se agregan sus aportes de auditoría a las referencias y entrega actuales en un seguimiento.
