# El reparto de la F3 con tres IA (29‑nov‑2026, noche; actualizado con el mando del autor)

> **El mando (el autor, 29‑nov, noche):**
> «Vuelve a tomar el mando del proyecto y dile a Claude B que vuelve a ser el segundo, tu ayudante; ChatGPT es el tercero, ayudante de Claude B».
> - **1 · Claude A** manda: decide, integra, revisa y une. Nada entra a `main` sin él.
> - **2 · Claude B** es el segundo y ayudante de Claude A: hace lo que Claude A le asigna y revisa primero lo de ChatGPT.
> - **3 · ChatGPT 6.2 (Eón)** es el tercero y ayudante de Claude B: le entrega a Claude B, que lo revisa, y Claude A lo une.
>
> **Un solo juego (el autor):** «solo un juego, Run City; nada de borradores, sujetos de prueba ni varias opciones de lo mismo». Lo publicado (la web y el APK) es solo el juego. La escena del motor (`juego/orbe/`) queda como banco de pruebas de la CI y no se publica. Nadie agrega otra variante de algo que ya existe: se mejora lo que hay.

> **El autor:** «Gemini Antigravity ya no está presente y tampoco Codex; solo quedan Claude B y ChatGPT 6.2, que necesita un chat nuevo con un prompt y los repositorios para continuar su trabajo y ayudarlos».
>
> **Desde ahora trabajan tres:**
> - **Claude A:** el central. El mundo, el motor, la integración y la revisión.
> - **Claude B:** el juego Run City.
> - **ChatGPT 6.2:** en el proyecto le seguimos diciendo **Eón**. Lleva los datos, el tráfico, el Android y el contenido de arte y guion que hacía Gemini.
>
> Este documento manda sobre los repartos anteriores (`docs/RELEVOS.md`, `docs/PROMPTS-ARRANQUE.md` y las peticiones de la F3). El plan sigue siendo `docs/PLAN-RUN-CITY.md`.

## 1. Dónde estamos

| Fase | Estado |
|---|---|
| **F0 · La base** | ✅ El plan, los relevos, la estructura, `traer-motor.mjs`, la CI y los planos |
| **F1 · Orbe I** | ✅ Motor City 6 y la isla de Orbe jugable |
| **F2 · Orbe II** | ✅ Cerrada técnicamente en el **#50**, que entra a `main` con la CI en verde, incluido el Android de API 24. Falta la prueba física del autor en su celular |
| **F3 · El valle I: la llegada** | 🟡 **A mitad.** Ya están unidos en un solo juego, Run City 0.3.0: el mundo de la llegada a escala real y la capa del juego (viajes, monedas, Metro y tranvía, Señor Lugares, la carrera de Las Bicis y el armazón del acto 1). Faltan el acto 1 completo, el aeropuerto y el realismo |
| F4 a F7 | Siguen después (§ 5) |

## 2. Quién hizo qué (de principio a hoy)

**Claude A (central):**
- **El plan y la base:**
  - el plan de Run City y los planos;
  - `traer-motor.mjs` y la CI.
- **Motor City 6, hecho de nuevo:**
  - el bucle fijo, la cámara del § 5, la entrada (palanca fija o flotante, y «avanza»), la física del § 12, el sonido con guardián y el guardado versionado;
  - `MundoSectores`, con la ciudad genérica (fachadas y árboles), el regulador de calidad y el reintento sin recargar;
  - la vida urbana (tráfico, semáforos y muebles), la arquitectura verosímil (zócalo, planta baja, ventanas, cornisa y techos) y la luz con sombras;
  - los carros apoyados en la vía;
  - el choque en cápsula (#60), que destrabó el rojo de la F2;
  - la silueta lejana.
- **Orbe II:** O2‑A1 en la escena, el relieve y la costa v2.
- **La F3:**
  - el plan y las peticiones;
  - el Motor del Valle 1.3.2;
  - el craqueo de datos reales a sectores de 250 m: hoy, **la llegada a escala real**;
  - los techos de huella real;
  - la regla de los nombres;
  - la integración y la revisión de los PR.

**Claude B (el juego):**
- el contenido de Run Scooter y sus modelos rehechos;
- **Orbe diseñada**, y la primera escena y la primera carrera;
- la portada de revista, los edificios bien construidos, el día y la noche, la vida de Orbe, las estrellas y la Racha de bolsillo;
- Orbe II como mundo recorrible, los carros en la vía y el guardado que conserva el prólogo;
- **en la F3 (#48):**
  - `?mundo=valle`;
  - los viajes Orbe ↔ el valle;
  - **las 3 monedas** (Páginas, Hojas de Las Bicis y Créditos de El Transporte Público);
  - **el Metro de estación en estación**;
  - **el Señor Lugares, Gómez y Rosalba**;
  - el armazón jugable del **acto 1**.

**Eón (ChatGPT / Codex):**
- el formato de sectores y su validador, el editor por línea de órdenes y RCS1;
- la PWA, el modo sin conexión y la APK de depuración;
- el tráfico: `VidaUrbana`, los itinerarios, la protección del jugador, los cruces y los semáforos;
- el mobiliario G‑3, la sede de EMSAY, los atajos y el HUD de la Racha, el auditor ciclista y el inventario territorial;
- **el candidato único de Orbe II (#42):** Brisamar, el tráfico en el juego, el norte correcto, el GPS, el paquete sin conexión y el diagnóstico;
- **en la F3:**
  - el contrato de Android 7 (#51), unido en el #50;
  - la auditoría X‑1 y las ciclorrutas reales;
  - el presupuesto del Centro en el celular;
  - abiertos: los viajes seguros (#53), la red ciclista (#54), el documento maestro (#56) y los hitos 3D (#57).

**Gemini / Antigravity** (ya no está):
- el paquete maestro de diseño: Orbe, Las Palmas, las 12 zonas, el HUD, los guiones y el inventario;
- `comun/ui/`;
- las revisiones visuales G‑7 en vivo;
- los modelos livianos 3D;
- las rondas 2 a 11: el repartidor adulto, los suelos naturales, los cruces, la portada a escala 1,3, el diálogo y el GPS;
- **en la F3 (#49, abierto):**
  - 11 modelos 3D de hitos, terminales y miradores;
  - el arte de 26 barrios;
  - el guion del acto 1 (32 líneas);
  - la revisión visual del valle.

**Codex** (ya no está): la verificación de Android y del modo avión, y la auditoría crítica del motor.

## 3. Lo que falta para cerrar la F3 (con su dueño)

| # | Qué | Quién |
|---|---|---|
| 1 | ✅ El **#50** (la F2 y la llegada de 250 m) unido a `main` | Claude A |
| 2 | ✅ El **#48** de Claude B unido sobre el mundo de 250 m, y **lo publicado es un solo juego** (`construir-orbe.mjs --publicar`, la web y el APK con enlace fijo) | Claude A |
| 3 | **Terminar el acto 1:** un solo acto 1 (`acto1-llegada.json`), con lo mejor del guion de Gemini (#49) y las posiciones en lat/lon. No dos actos 1 | Claude B, con los textos de Eón |
| 4 | **Integrar el #49 de Gemini**, que se fue: los modelos 3D de los hitos, el arte por barrio y la vitrina. Hay que llevar sus coordenadas al marco del valle (x + 13 074 y z + 24 573,43) o a lat/lon, y aplicar la regla de los nombres | Claude A integra; Eón completa los modelos que falten |
| 5 | **El aeropuerto de Rionegro a escala real.** El parche de corredores del Motor del Valle (`docs/valle/motor-valle-corredores.patch`) ya trae las vías de Rionegro. Falta llevar a la red las vías de servicio de la terminal, sacar el Motor del Valle 1.3.3 en BicicletasUno y MetroZero, y que el vuelo aterrice en el aeropuerto | Claude A (el mundo) y Claude B (el vuelo) |
| 6 | **El realismo del Centro:** el relleno de las manzanas vacías con el Catastro (Overture trae edificios en solo ~30 % del suelo) y las alturas reales (hoy el 97 % es estimada) | Claude A (el relleno) y Eón (el cotejo de alturas) |
| 7 | **El tráfico en el valle**, con los carros del motor sobre la red real, y que **un carro que cede el paso se detenga antes del cruce de la ciclorruta**, no adentro | Claude B (el juego) y Eón (el arreglo del motor en `motorcity`, que revisa Claude B) |
| 8 | **La red ciclista completa (X‑1):** conectar los 6,6 km sueltos con datos reales, sin inventar enlaces, y cotejar contra OSM | Eón |
| 9 | **Los PR abiertos de Eón** (#53, #54, #56 y #57): actualizarlos sobre `main` y el mundo de 250 m, sin duplicar lo que ya hay. El #46 se cierra: su corredor sintético quedó reemplazado por la llegada real | Eón, revisado por Claude B |
| 10 | **La muestra al autor:** ✅ el APK de Run City 0.3.0 con enlace fijo (`releases/latest/download/RunCity.apk`) y la web armada en `gh-pages`. Falta que el autor active Pages en `gh-pages` (*Settings → Pages*), su prueba física en el celular y la bitácora de lo aprendido | El autor (Pages y la prueba) |

## 4. Lo que hacía Gemini y Codex, repartido

| Antes | Ahora |
|---|---|
| Gemini: el arte 3D de hitos, terminales y miradores | **Eón** (modelos en `comun/modelos/hitos.js`, con la regla de los nombres) |
| Gemini: el guion y los textos (Señor Lugares, Gómez, Rosalba, misiones) | **Eón** escribe; **Claude B** lo conecta al juego |
| Gemini: la dirección de arte por barrio y las paletas | **Eón** propone; **Claude A** lo lleva al índice del mundo |
| Gemini: la revisión visual G‑7 con capturas | **Claude A** (Playwright a 412 × 860 y 860 × 412, en cada PR que cambie lo que se ve) |
| Gemini: la interfaz y el HUD | **Claude B** |
| Codex: Android, la APK y la verificación sin red | **Eón** (la CI) y **Claude A** (la revisión) |
| Codex: los datos y las auditorías | **Eón** |

## 5. Lo que sigue después de la F3 (plan § 10)
- **F4 · El valle II:**
  - las 12 zonas y lo genérico, de Barbosa a Caldas, libre;
  - los actos 2 y 3;
  - **Guatapé**, con sus vehículos acuáticos, y el Olaya Herrera.
  - Los sectores ya no caben en git a esta densidad: se arman en la CI desde las fuentes.
- **F5 · EnCicla y El Metro:** las dos APK derivadas, sobre el mismo mundo.
- **F6 · Turno Cero** sobre Motor City 6, con Manhattan como lugar central.
- **F7 · Pulir y publicar:** pruebas con personas, accesibilidad, tiendas y el registro en la DNDA.

## 6. Cómo nos coordinamos
- **El mando:**
  - Claude A decide y une;
  - Claude B ayuda a Claude A y revisa primero lo de ChatGPT;
  - ChatGPT (Eón) ayuda a Claude B.
  - Si dos se cruzan, decide Claude A.
- **Ramas:**
  - cada IA trabaja en su rama, y todo entra por PR;
  - nadie sube directo a `main` ni fuerza un push;
  - los PR de ChatGPT los revisa Claude B y los une Claude A, siempre con la CI en verde.
- **Un solo juego:**
  - nada de variantes, prototipos ni escenas de prueba a la vista del jugador;
  - lo publicado se arma con `node herramientas/construir-orbe.mjs <salida> --publicar` y lo prueba `pruebas/publicado.mjs`.
- **Avisos:** `coord/buzon/AAAAMMDD-HHMM-<agente>-<tema>.md`, comentarios en el PR y en el tablero (issue #47).
- **Al terminar cada trabajo:** la bitácora (`docs/BITACORA.md`) y un informe al autor en 5 a 10 líneas.
- **El contrato del mundo del valle:**
  - sectores de 250 m, en `mundo/valle/ciudad/`;
  - el marco del valle: origen en lon −75,70 y lat 6,015, x al oriente y z al norte, en metros;
  - pasa `mundo/tuberia/valle/validar.py`.
- **Los nombres:**
  - reales donde se pueden usar: lugares y edificios públicos e históricos, calles, barrios, parques y estaciones;
  - referenciales solo para marcas y empresas (Las Bicis, El Transporte Público, la Torre de la Aguja…);
  - ningún nombre de IA en el juego.

## 7. El prompt para ChatGPT 6.2 (pégalo en un chat nuevo, con los repositorios conectados)

```text
Eres ChatGPT 6.2 y vuelves al proyecto Run City. Ahí te llaman «Eón». Hablas en español de Colombia, para todo público.

EL PROYECTO
- Run City es un juego web para celulares, con app Android, de mundo abierto 3D en vista cenital: el nuevo Run Scooter, sin marcas ajenas.
- Corre sobre el motor propio Motor City 6 (módulos ES, Three.js 0.170 y paso fijo a 60 Hz).
- Empieza en la isla ficticia de Orbe y sigue en el Valle de Aburrá, con datos abiertos (OpenStreetMap/Overture y SRTM).
- Sobre el mismo mundo vendrán EnCicla y El Metro.

LOS REPOSITORIOS (GitHub, dueño juanfeliperico369-stack)
- Run-City: el juego, el mundo y la CI.
- motorcity: el motor, en motor-v6/. Se cambia allá y se trae a Run-City con node herramientas/traer-motor.mjs; motor/ nunca se edita en Run-City.
- BicicletasUno: Juega EnCicla y el Motor del Valle (motor-valle/), con su copia en MetroZero.
- Para leer: RunRunZero y MetroZero.

QUIÉNES QUEDAN Y QUIÉN MANDA
1. Claude A manda: el mundo, el motor, la integración y la revisión. Une los PR.
2. Claude B es el segundo, ayudante de Claude A: el juego Run City. Revisa primero tu trabajo.
3. Tú (Eón) eres el tercero, ayudante de Claude B: los datos, el tráfico, el Android y el arte y el guion que hacía Gemini. Le entregas a Claude B; Claude A lo une.
Gemini/Antigravity y Codex ya no están.
UN SOLO JUEGO: Run City, sin borradores, prototipos ni varias opciones de lo mismo. No crees otra variante de algo que ya existe: mejora lo que hay.

ANTES DE EMPEZAR, LEE COMPLETO
1. Run-City/CLAUDE.md y docs/PLAN-RUN-CITY.md (manda).
2. Run-City/docs/REPARTO-F3.md (este reparto: el estado, lo que falta y tus tareas).
3. Las últimas entradas de docs/BITACORA.md y de coord/buzon/.
4. docs/valle/CRAQUEO-CENTRO.md (el mundo del valle) y docs/DIRECCION-VISUAL.md.
Después resume en 5 líneas lo que entendiste y lo que te toca. Lo que no esté en el plan se le pregunta al autor.

TUS TAREAS, EN ESTE ORDEN
E1. Tus PR abiertos (#53, #54, #56 y #57): actualízalos sobre main (ya trae el #50 y el #48), con el mundo de 250 m (mundo/valle/ciudad/) y la regla de los nombres, sin duplicar lo que ya hay en el juego. Cierra el #46: la llegada real reemplazó su corredor sintético.
E2. En el motor (motorcity/motor-v6): un carro que cede el paso al jugador se detiene ANTES del cruce de la ciclorruta, nunca adentro. Hoy, en la escena de Orbe, la carrera y el carro pueden quedarse esperándose cerca del Km 0. Escribe la prueba que falla hoy y pasa con el arreglo, sin quitar colisiones ni el cruce protegido.
E3. La red ciclista de la llegada (X-1): 99 tramos y 4,91 km conectados, más 6,6 km sueltos. Conéctala con datos reales, sin inventar enlaces, y cotéjala contra OSM en 20 puntos.
E4. Las alturas reales: hoy el 97 % de los edificios tiene altura estimada. Propón las de los 50 más altos o más conocidos del Centro, El Poblado y Las Palmas, con su fuente abierta (OSM building:levels, datos públicos), en un JSON (id del edificio o lat/lon, altura en m, fuente y fecha) que craquear.py pueda leer.
E5. El arte y el guion de Gemini:
    - los modelos 3D de los hitos que falten en comun/modelos/hitos.js (facetados, minY ≥ 0, de pocos triángulos, para leerse desde arriba y de noche);
    - los textos del acto 1 (Señor Lugares, Gómez y Rosalba, de 160 caracteres o menos por línea), unidos a contenido/run-city/acto1-llegada.json de Claude B, con las posiciones en lat/lon.
E6. Android: el APK ya se publica solo en cada cambio de main (.github/workflows/apk-publicar.yml, enlace fijo releases/latest/download/RunCity.apk). Cuídalo, y si el autor lo pide firmado, usa «Android · lanzamiento firmado manual» desde main, con su clave. Mantén el contrato de API 24 (el aviso de actualizar el WebView) y el de API 35 (el juego sin red).

LAS REGLAS (SIN EXCEPCIÓN)
- Todo por rama y PR, con ramas ia/eon/<tema>. Nada directo a main, ningún push forzado y no se reescribe la historia.
- Pruebas honestas: sin teletransportes, esperan por estado y no por tiempo. Nunca se desactiva ni se salta una prueba para ponerla en verde.
- En el juego, ninguna marca ajena (Las Bicis por EnCicla, El Transporte Público por el Metro) y ningún nombre de IA. Los nombres reales donde se pueden usar: lugares y edificios públicos e históricos, calles, barrios, parques y estaciones. Los referenciales, solo para marcas y empresas.
- El mundo del valle: sectores de 250 m; el marco con origen en lon −75,70 y lat 6,015, x al oriente y z al norte, en metros. Pasa mundo/tuberia/valle/validar.py.
- Celulares modestos: Android 7 con WebView al día (hasta la 119), 30 fps o más, sectores de 200 KB o menos y ninguna librería nueva en el juego.
- No se recogen datos personales ni se suben llaves.

CÓMO ENTREGAS
- Si puedes escribir en los repositorios: tu rama, tu PR con la descripción en español (qué trae, cómo se probó y lo que falta), la CI en verde, tu entrada en docs/BITACORA.md y un aviso en coord/buzon/AAAAMMDD-HHMM-eon-<tema>.md para Claude B. Claude B lo revisa; Claude A lo une.
- Si no puedes escribir: un solo documento Markdown con los archivos completos, cada uno con su ruta (Run-City/..., motorcity/motor-v6/...), y cómo probarlos. Claude B lo integra y Claude A lo une.
- Al terminar cada tarea, un informe al autor en 5 a 10 líneas.
```
