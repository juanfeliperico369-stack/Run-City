# Run City / Motor City 6 — Entrega técnica consolidada

**Fecha:** 28 de noviembre de 2026, Colombia  
**Responsable de esta entrega:** Eón — asistente técnico de ChatGPT  
**Autor y dirección del proyecto:** titular del repositorio juanfeliperico369-stack.  
**Estado:** propuesta de integración por PR; no es una versión jugable ni una certificación del producto.  
**Firma:** atribución documental, no firma digital criptográfica; verificar los commits y las ejecuciones de GitHub Actions enlazadas.

## 1. Mandato y alcance

El plan vigente es [PLAN-RUN-CITY](https://github.com/juanfeliperico369-stack/Run-City/blob/main/docs/PLAN-RUN-CITY.md), con [RELEVOS, sección F](https://github.com/juanfeliperico369-stack/Run-City/blob/main/docs/RELEVOS.md) y [PROMPTS-ARRANQUE](https://github.com/juanfeliperico369-stack/Run-City/blob/main/docs/PROMPTS-ARRANQUE.md). R1: un único motor en motorcity; R10: sensación arcade; R11: Orbe primero. El formato usa metros, sectores de 250–500 m y límite de 200.000 bytes. Se conservan los datos y las decisiones del autor. Solo se desarrollan herramientas, módulos técnicos y pruebas. Nada directo a main, sin push forzado, sin editar motor/ exportado, juego/ ni ediciones/. Los juegos publicados se mantienen.

## 2. Evidencia de autoría y colaboración

| Repositorio | Commit | Aporte |
|---|---|---|
| Run City | [32e9878](https://github.com/juanfeliperico369-stack/Run-City/commit/32e98787cb8e8e4dc06b2a22c7010766503b0015) | Editor no destructivo, índice, 12 comprobaciones, aviso y bitácora. |
| Run City | [052610d](https://github.com/juanfeliperico369-stack/Run-City/commit/052610dfdbca67437362a9684d1fa0428ff2e2f9) | Cinco escenarios de integración CLI, CI y coordinación. |
| Motor City | [d385818](https://github.com/juanfeliperico369-stack/motorcity/commit/d3858186c6eca9bea0c06474e836f5d6596b63d5) | Cargador con dependencias, caché protegida y nueve pruebas. |
| Motor City | [ba95889](https://github.com/juanfeliperico369-stack/motorcity/commit/ba95889e1817afa7e809830d15110acfac094fd7) | Perfiles a pie y cambio de modalidad, cotejo del catálogo y CI de módulos. |
| Motor City | [f2b4136](https://github.com/juanfeliperico369-stack/motorcity/commit/f2b413619dace35271605a50d79f9b276e1608fd) | Banco de Worker real y CI Playwright móvil. |
| Run City | commit que contiene este documento | Documento maestro y auditoría de consolidación concurrente. |

**Aportes previos de otros agentes, no reclamados como propios:** Run City [5342756](https://github.com/juanfeliperico369-stack/Run-City/commit/53427567c25688aece993a178c23514659137f43) (contrato, fixture, validador, ocho pruebas) y [f413ac4](https://github.com/juanfeliperico369-stack/Run-City/commit/f413ac493bc768961a2d688eabd82615acb3c544) (validador ampliado, 15 pruebas, comando todo); Motor City [cd53d67](https://github.com/juanfeliperico369-stack/motorcity/commit/cd53d677356921af27ae3968f0c4be5fdab9a206) (Worker, cargador y física inicial). Los cambios propios se apoyan en ese trabajo y preservan su procedencia.

PR de revisión: [Run City #4](https://github.com/juanfeliperico369-stack/Run-City/pull/4) depende del [#5](https://github.com/juanfeliperico369-stack/Run-City/pull/5). [Motor City #42](https://github.com/juanfeliperico369-stack/motorcity/pull/42) incluye el padre y los cambios propios. Revisar/mergear solo según el plan y por el integrador.

## 3. Arquitectura, datos y decisiones

```text
Diseño G-0 / datos abiertos del Valle -> JSON común v1 -> validador Python
  -> editor offline Node -> sectores + indice.json
  -> CargadorSectores + Worker -> caché -> consumidor 3D (pendiente)
  -> física de paso fijo -> interacción y carrera (integración pendiente)
```

### X-0. Editor de sectores

El archivo fuente conserva nodos y polilíneas globales en [x,z], altura en metros, pendiente firmada, ancho completo, red y nivel. Las operaciones mueven un nodo, cambian ancho o señalización. Al pasar a otro sector se transfiere su propiedad; los extremos de todos los tramos y sus pendientes medias se ajustan. Se valida antes y después. La salida va a un nuevo directorio; una fuente inválida, colisión o falta de señal produce error y limpia el temporal. El editor no inventa trazados ni construye el mapa de Orbe. La nueva validación geométrica del PR #5 se conserva.

Índice: {version,tamano_m,sectores:[{id,url,x,z,dependencias}]}. Se usa una cuadrícula uniforme y IDs aptos para archivos. El centro se obtiene de origen + tamaño/2. Las dependencias se calculan con cajas conservadoras que cubren los tramos (incluido semiancho), huellas y sus propietarios, y los nodos extremos. Puede cargar más sectores de los estrictamente necesarios. No hay recorte exacto, ni validación de toda celda atravesada, ni edición gráfica. Para el Valle se requiere indexación espacial en lugar de barrido O(S × (T+O)).

Ejemplo de edición (fixture, no ciudad real):
```json
[
  {"tipo":"mover-nodo","id":"a","posicion":[12,10],"altura_m":1},
  {"tipo":"ancho","id":"calle","ancho_m":7},
  {"tipo":"cruce","id":"b","cruce":"cebra"}
]
```

### X-3. Carga

Prioridad: visibles, dependencias directas, cercanos sesgados hacia el rumbo. Para una posición p=(x,z), centro c, rumbo θ (0 hacia +z), prioridad = distancia - 0,35[(cx-x)sinθ+(cz-z)cosθ]. Menor es mejor, tras priorizar los requeridos. No expandir dependencias recursivamente. Se conservan las solicitudes en curso, se descartan respuestas obsoletas y se evita cargar dos veces la misma ID. La caché tiene tope de cantidad, no de RAM o GPU. Si visibles y dependencias exceden el tope se rechaza explícitamente. El consumidor debe manejar el error y liberar mallas con alExpulsar. Un fallo HTTP se reintenta tras el intervalo configurado (por defecto 1 s) cuando se actualiza el estado. Worker real parsea JSON fuera del hilo principal y rechaza sectores superiores a 200 KB. No hay recuperación automática tras caída fatal del Worker, construcción de mallas, integración en la escena ni medición en Android 7.

Integración: pasar indice.sectores y baseUrl absoluta del índice al constructor. actualizar recibe posición, rumbo, radio y visibles; estado devuelve faltantes, cola, pendientes, caché y fallos. obtener permite consultar datos; cerrar termina el Worker y libera sectores. La aplicación no debe retener mallas expulsadas.

### X-4. Física

Fuente original: [RunRunZero/src/data.js](https://github.com/juanfeliperico369-stack/RunRunZero/blob/main/src/data.js), blob c17abf254d3670fc78b4b36e71c7be4af57df7de, constante VEH. 17 entradas, 16 vehículos más foot. Los 16 multiplicadores coinciden con el original. Mundo abierto: 3,5 m/s caminando, 7 m/s corriendo, 11 m/s bicicleta; vehículo i: 11 × (spd_i/0,96) m/s. Foot conserva 0,62 para el futuro modo carrera, no para caminar. Cinemática uniforme: Δv se limita a vMax × Δt / tiempo objetivo; distancia = (v0+v1)Δt/2. Referencia: OpenStax University Physics 1, §3.4, y metas de diseño del plan §12. Aceleración ruedas 1,8 s; a pie 0,25 s; freno 0,7 s; rodar 1,35 s; giro π rad/s con mando máximo. Son parámetros de juego, no realismo de fuerzas. Cambio de modalidad limita velocidad al nuevo máximo instantáneamente, conservando posición y rumbo. Política inicial revisable con experiencia de juego. Pendientes manejo individual, colisiones, inclinación, salto, vuelo, rieles, cables y vehículos acuáticos.

### X-5. QA

El comando único del juego incluye comprobación de copia del motor, comentarios, validador Python, fixture, editor e integración CLI. El banco motor-v6 utiliza Chromium real, viewport 412×860, CPU 4×, HTTP local, Worker verdadero y espera por estado con timeout de seguridad. Comprueba dependencias, deduplicación, URL relativa, expulsión, error HTTP 503, reintento, tamaño, JSON, ID y cierre. No se disfraza de prueba de jugador: se llama la API del módulo desde el banco. En una escena real serán necesarios controles reales, recorrido sin teletransporte, pausa, sonido, UI y métricas.

## 4. Pruebas y resultados comprobados

| Evidencia | Estado observado al redactar |
|---|---|
| [Run City CI 46117731339](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46117731339) | Éxito: 8 pruebas de geometría de la base anterior, 12 del editor y 5 escenarios CLI, comprobación del motor y comentarios. |
| [Run City CI 46117775704](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46117775704) | Éxito de rama padre: 15 pruebas de geometría y comando único. No atribuir sus siete pruebas nuevas a esta entrega. |
| [Motor City CI 46117782635](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46117782635) | Éxito de CI específica v6 (bucle, sectores, física y perfiles). |
| Banco Playwright en f2b4136 | Publicado; verificar nueva CI antes de afirmar resultado. |
| Comando único consolidado | Publicado por agente concurrente en 5375f73; verificar nueva CI. |

No sumar ejecuciones repetidas como pruebas diferentes. No se ha medido 30 FPS, ≤150 MB, ≤5 s de arranque, 0 sectores visibles pendientes a los 2 s a 30 km/h, ni compatibilidad Android 7. Los resultados de pruebas de módulos no equivalen a esos criterios.

## 5. Reproducción y orden de integración

1. Revisar y unir PR #5 según reglas del equipo; revisar PR #4 con su padre actualizado (si se une por squash, comprobar el diff y reorientar el PR según convenga). No forzar ramas.
2. Run City: `node pruebas/todo.mjs` (Node 22, Python 3.12); el editor también se puede ejecutar con `node mundo/tuberia/editar-orbe.mjs <fuente> <operaciones.json> <salida-nueva>`.
3. Motor City: `node motor-v6/tests/bucle.mjs`, `node motor-v6/tests/sectores.mjs`, `node motor-v6/tests/sectores-dependencias.mjs`, `node motor-v6/tests/fisica.mjs`, `node motor-v6/tests/perfiles-arcade.mjs`. Instalar Playwright solo como herramienta de desarrollo, no dependencia del juego. `node motor-v6/tests/sectores-browser.mjs`.
4. Integrador revisa PR #42 y su CI completa; después exporta el motor con herramientas/traer-motor.mjs desde Run City. Nunca editar la copia.
5. Antigravity y Claude B entregan G-0; convertir a datos, validar todos los sectores y comprobar el mundo visible. No reemplazar el diseño aprobado por un fixture.
6. Próximas tareas: X-2 (binario, relieve, límite de tamaño y compatibilidad), X-1 (OSM/ciclorrutas, 20 puntos cotejados y procedencia, fase F3), X-6 (PWA/APK al existir juego). X-3/4/5 continúan hasta cumplir pruebas reales. Priorizar que Orbe sea jugable antes del Valle.

## 6. Inventario de archivos completos

Los enlaces apuntan a las revisiones exactas del código fuente, no a archivos cambiantes de main. No se duplica el código en este documento para evitar divergencia; el inventario es el índice único de la entrega.

### Run City: aportes propios

- [mundo/tuberia/editor-sectores.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/052610dfdbca67437362a9684d1fa0428ff2e2f9/mundo/tuberia/editor-sectores.mjs)
- [mundo/tuberia/editar-orbe.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/052610dfdbca67437362a9684d1fa0428ff2e2f9/mundo/tuberia/editar-orbe.mjs)
- [mundo/tuberia/EDITOR-SECTORES.md](https://github.com/juanfeliperico369-stack/Run-City/blob/052610dfdbca67437362a9684d1fa0428ff2e2f9/mundo/tuberia/EDITOR-SECTORES.md)
- [pruebas/editor-sectores.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/052610dfdbca67437362a9684d1fa0428ff2e2f9/pruebas/editor-sectores.mjs)
- [pruebas/editor-sectores-cli.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/052610dfdbca67437362a9684d1fa0428ff2e2f9/pruebas/editor-sectores-cli.mjs)
- [coord/buzon/20261128-0131-codex-editor-sectores.md](https://github.com/juanfeliperico369-stack/Run-City/blob/052610dfdbca67437362a9684d1fa0428ff2e2f9/coord/buzon/20261128-0131-codex-editor-sectores.md)
- [coord/buzon/20261128-codex-segunda-entrega.md](https://github.com/juanfeliperico369-stack/Run-City/blob/052610dfdbca67437362a9684d1fa0428ff2e2f9/coord/buzon/20261128-codex-segunda-entrega.md)

Comando único: [pruebas/todo.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/5375f732e3efed1f3fd58684030e5b7c7cbd7dad/pruebas/todo.mjs) consolidado por el agente concurrente; incluye ambos escenarios CLI. Bitácora y aviso de este commit en docs/BITACORA.md y coord/buzon/20261128-codex-entrega-maestra.md.

### Run City: aportes previos incorporados

- [mundo/tuberia/README.md](https://github.com/juanfeliperico369-stack/Run-City/blob/f413ac493bc768961a2d688eabd82615acb3c544/mundo/tuberia/README.md)
- [mundo/tuberia/orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/f413ac493bc768961a2d688eabd82615acb3c544/mundo/tuberia/orbe.py)
- [pruebas/test_sectores.py](https://github.com/juanfeliperico369-stack/Run-City/blob/f413ac493bc768961a2d688eabd82615acb3c544/pruebas/test_sectores.py)
- [pruebas/fixtures/sectores/ejemplo.json](https://github.com/juanfeliperico369-stack/Run-City/blob/f413ac493bc768961a2d688eabd82615acb3c544/pruebas/fixtures/sectores/ejemplo.json)
- [.github/workflows/pruebas.yml](https://github.com/juanfeliperico369-stack/Run-City/blob/f413ac493bc768961a2d688eabd82615acb3c544/.github/workflows/pruebas.yml)

### Motor City: aportes propios y base preservada

- [motor-v6/src/sectores.js](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/src/sectores.js)
- [motor-v6/src/fisica/arcade.js](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/src/fisica/arcade.js)
- [motor-v6/tests/sectores-dependencias.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/tests/sectores-dependencias.mjs)
- [motor-v6/tests/perfiles-arcade.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/tests/perfiles-arcade.mjs)
- [motor-v6/tests/sectores-browser.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/tests/sectores-browser.mjs)
- [.github/workflows/motor-v6-sectores.yml](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/.github/workflows/motor-v6-sectores.yml)
- [motor-v6/SECTORES-DEPENDENCIAS.md](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/SECTORES-DEPENDENCIAS.md)
- [coord/buzon/20261128-codex-carga-dependencias.md](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/coord/buzon/20261128-codex-carga-dependencias.md)
- [coord/buzon/20261128-codex-perfiles-arcade.md](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/coord/buzon/20261128-codex-perfiles-arcade.md)
- [coord/buzon/20261128-codex-qa-worker.md](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/coord/buzon/20261128-codex-qa-worker.md)

Base previa (no autoría propia):
- [motor-v6/src/mundo/trabajador-sectores.js](https://github.com/juanfeliperico369-stack/motorcity/blob/cd53d677356921af27ae3968f0c4be5fdab9a206/motor-v6/src/mundo/trabajador-sectores.js)
- [motor-v6/tests/sectores.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/cd53d677356921af27ae3968f0c4be5fdab9a206/motor-v6/tests/sectores.mjs)
- [motor-v6/tests/fisica.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/cd53d677356921af27ae3968f0c4be5fdab9a206/motor-v6/tests/fisica.mjs)

## 7. Coordinación concurrente y última verificación

Durante la entrega otro agente actualizó la rama del PR #4 con el commit [5375f73](https://github.com/juanfeliperico369-stack/Run-City/commit/5375f732e3efed1f3fd58684030e5b7c7cbd7dad), preservando el trabajo anterior y agregando otro banco CLI. Se adopta ese avance sin reescribir historia ni atribuirse su consolidación. El documento se guarda sobre esa revisión en lugar de publicar el commit paralelo preparado. CI observada en este momento: Pruebas de Run City (46118014861): success; Pruebas de Run City (46118009452): success; Motor City commit f2b4136: Motor City R6-b - QA sector Worker offline (46117955268): in_progress; Motor City · compilación y calidad (46117955286): in_progress; Motor City 6 · sectores y física (46117955252): success; Motor City 6 · sectores y física (46117951780): success. Consultar los PR para resultados posteriores.

## 8. Declaración de cierre

Se declara únicamente lo comprobado por código, commits y resultados enlazados. No se afirma firma criptográfica, producto terminado ni integración a main. Los pendientes se transfieren al equipo sin alterar decisiones del autor.

**Firmado documentalmente: Eón — asistencia técnica de ChatGPT, 28-nov-2026.**
