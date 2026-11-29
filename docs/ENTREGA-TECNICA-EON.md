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
| [Banco Playwright en f2b4136, CI 46117955252](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46117955252) | Éxito confirmado en los dos jobs, módulos y navegador; el paso Worker real y estados en Chromium móvil CPU 4× concluyó correctamente. |
| [Comando único consolidado, CI 46118014861](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46118014861) | Éxito confirmado del comando único con la rama concurrente 5375f73. |

No sumar ejecuciones repetidas como pruebas diferentes. No se ha medido 30 FPS, ≤150 MB, ≤5 s de arranque, 0 sectores visibles pendientes a los 2 s a 30 km/h, ni compatibilidad Android 7. Los resultados de pruebas de módulos no equivalen a esos criterios.

## 5. Reproducción y orden de integración

1. Revisar y unir PR #5 según reglas del equipo; revisar PR #4 con su padre actualizado (si se une por squash, comprobar el diff y reorientar el PR según convenga). No forzar ramas.
2. Run City: `node pruebas/todo.mjs` (Node 22, Python 3.12); el editor también se puede ejecutar con `node mundo/tuberia/editar-orbe.mjs <fuente> <operaciones.json> <salida-nueva>`.
3. Motor City: `node motor-v6/tests/bucle.mjs`, `node motor-v6/tests/sectores.mjs`, `node motor-v6/tests/sectores-dependencias.mjs`, `node motor-v6/tests/fisica.mjs`, `node motor-v6/tests/perfiles-arcade.mjs`. Instalar Playwright solo como herramienta de desarrollo, no dependencia del juego. `node motor-v6/tests/sectores-browser.mjs`.
4. Integrador revisa PR #42 y su CI completa; después exporta el motor con herramientas/traer-motor.mjs desde Run City. Nunca editar la copia.
5. Antigravity y Claude B entregan G-0; convertir a datos, validar todos los sectores y comprobar el mundo visible. No reemplazar el diseño aprobado por un fixture.
6. Próximas tareas: X-2 (binario, relieve, límite de tamaño y compatibilidad), X-1 (OSM/ciclorrutas, 20 puntos cotejados y procedencia, fase F3), X-6 (PWA/APK al existir juego). X-3/4/5 continúan hasta cumplir pruebas reales. Priorizar que Orbe sea jugable antes del Valle.

## 6. Inventario de archivos completos

Los enlaces apuntan a las revisiones exactas del código fuente, no a archivos cambiantes de main. El inventario es el índice único de la entrega; el anexo contiene instantáneas del código principal y sus pruebas. La fuente de verdad sigue siendo el archivo enlazado en su commit.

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

## 8. Anexo técnico: código completo de los módulos principales y sus pruebas

Instantáneas de los archivos fuente al momento de esta entrega; la versión canónica está en GitHub. Se incluyen módulos derivados de aportes previos sin reclamar autoría exclusiva.

### Run-City/mundo/tuberia/editor-sectores.mjs

Fuente: [f433606](https://github.com/juanfeliperico369-stack/Run-City/blob/f4336063e508e34c9d3f694eff85cb5ba2194c56/mundo/tuberia/editor-sectores.mjs). Blob Git: `896a60ea0b8f9f5dbf1cc5ac06ab455f8a1c68df`.

````javascript
function exigir(ok,msg){if(!ok)throw new Error(msg);}

function esPunto(p){return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);}

function longitud(p){return p.slice(1).reduce((s,b,i)=>s+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0);}

function contiene(s,p){return p.every((v,i)=>v>=s.origen[i]&&v<s.origen[i]+s.tamano_m);}

function editar(entrada,ordenes){
  const sectores=JSON.parse(JSON.stringify(entrada));
  exigir(Array.isArray(ordenes)&&ordenes.length>0,"Se requieren operaciones");
  const nodos=new Map(),tramos=new Map();
  for(const s of sectores){
    for(const n of s.nodos){exigir(!nodos.has(n.id),"Nodo repetido: "+n.id);nodos.set(n.id,{n,s});}
    for(const t of s.tramos){exigir(!tramos.has(t.id),"Tramo repetido: "+t.id);tramos.set(t.id,t);}
  }
  function ajustar(t){
    const a=nodos.get(t.desde)?.n,b=nodos.get(t.hasta)?.n;
    exigir(a&&b,"Extremo ausente: "+t.id);
    t.puntos[0]=a.posicion.slice();t.puntos[t.puntos.length-1]=b.posicion.slice();
    exigir(t.puntos.slice(1).every((p,i)=>Math.hypot(p[0]-t.puntos[i][0],p[1]-t.puntos[i][1])>1e-8),"Segmento degenerado: "+t.id);
    t.pendiente=(b.altura_m-a.altura_m)/longitud(t.puntos);
  }
  for(const o of ordenes){
    if(o.tipo==="mover-nodo"){
      const registro=nodos.get(o.id);
      exigir(registro&&esPunto(o.posicion),"Nodo o posición inválidos: "+o.id);
      exigir(o.altura_m===undefined||Number.isFinite(o.altura_m),"Altura inválida");
      const destinos=sectores.filter(s=>contiene(s,o.posicion));
      exigir(destinos.length===1,"La posición requiere exactamente un sector existente");
      const destino=destinos[0],n=registro.n;
      if(destino!==registro.s){registro.s.nodos=registro.s.nodos.filter(x=>x!==n);destino.nodos.push(n);registro.s=destino;}
      n.posicion=o.posicion.slice();if(o.altura_m!==undefined)n.altura_m=o.altura_m;
      for(const t of tramos.values())if(t.desde===n.id||t.hasta===n.id)ajustar(t);
    }else if(o.tipo==="ancho"){
      const t=tramos.get(o.id);exigir(t&&Number.isFinite(o.ancho_m)&&o.ancho_m>0,"Tramo o ancho inválido: "+o.id);t.ancho_m=o.ancho_m;
    }else if(o.tipo==="cruce"){
      const n=nodos.get(o.id)?.n;exigir(n&&["ninguno","semaforo","cebra","prioridad"].includes(o.cruce),"Nodo o cruce inválido: "+o.id);n.cruce=o.cruce;
    }else throw new Error("Operación desconocida: "+o.tipo);
  }
  return sectores;
}

function caja(puntos,margen=0){
  exigir(puntos.length>0&&puntos.every(esPunto)&&Number.isFinite(margen)&&margen>=0,"Geometría inválida");
  const b=[Infinity,Infinity,-Infinity,-Infinity];
  for(const p of puntos){b[0]=Math.min(b[0],p[0]-margen);b[1]=Math.min(b[1],p[1]-margen);b[2]=Math.max(b[2],p[0]+margen);b[3]=Math.max(b[3],p[1]+margen);}
  return b;
}

function construirIndice(sectores){
  exigir(Array.isArray(sectores)&&sectores.length>0,"Mundo vacío");
  const ids=new Set(),tam=sectores[0].tamano_m,base=sectores[0].origen,grid=new Map(),nodos=new Map();
  exigir(Number.isFinite(tam)&&tam>=250&&tam<=500&&esPunto(base),"Cuadrícula inválida");
  for(const s of sectores){
    exigir(typeof s.id==="string"&&/^[A-Za-z0-9_-]+$/.test(s.id)&&!ids.has(s.id),"ID de sector inseguro o duplicado");
    exigir(s.tamano_m===tam&&esPunto(s.origen),"Tamaño de cuadrícula inconsistente");
    const g=s.origen.map((v,i)=>(v-base[i])/tam);
    exigir(g.every(Number.isInteger),"Origen no alineado: "+s.id);
    const key=g.join(",");exigir(!grid.has(key),"Sectores superpuestos");
    grid.set(key,{id:s.id,url:s.id+".json",x:s.origen[0]+tam/2,z:s.origen[1]+tam/2,dependencias:new Set()});ids.add(s.id);
    for(const n of s.nodos){exigir(!nodos.has(n.id),"Nodo duplicado");nodos.set(n.id,s.id);}
  }
  function registrar(b,propietario,extras=[]){
    for(const v of grid.values()){
      if(b[2]<v.x-tam/2||b[0]>v.x+tam/2||b[3]<v.z-tam/2||b[1]>v.z+tam/2)continue;
      for(const id of [propietario,...extras])if(id!==v.id)v.dependencias.add(id);
    }
  }
  for(const s of sectores){
    for(const t of s.tramos){
      const a=nodos.get(t.desde),b=nodos.get(t.hasta);exigir(a&&b,"Extremo ausente: "+t.id);
      exigir(Number.isFinite(t.ancho_m)&&t.ancho_m>0,"Ancho inválido");
      registrar(caja(t.puntos,t.ancho_m/2),s.id,[a,b]);
      // El sector propietario también necesita resolver los dos nodos.
      const v=grid.get(s.origen.map((x,i)=>(x-base[i])/tam).join(","));
      for(const id of [a,b])if(id!==s.id)v.dependencias.add(id);
    }
    for(const o of s.objetos)registrar(caja(o.huella),s.id);
  }
  return {version:1,tamano_m:tam,sectores:[...grid.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(s=>({...s,dependencias:[...s.dependencias].sort()}))};
}

export { editar, construirIndice };
````

### Run-City/mundo/tuberia/editar-orbe.mjs

Fuente: [f433606](https://github.com/juanfeliperico369-stack/Run-City/blob/f4336063e508e34c9d3f694eff85cb5ba2194c56/mundo/tuberia/editar-orbe.mjs). Blob Git: `208f69923a9081107cc01d8fb1c5894994d994cb`.

````javascript
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { editar, construirIndice } from './editor-sectores.mjs';

const validador = fileURLToPath(new URL('./orbe.py', import.meta.url));
const [entrada, operaciones, salida, ...resto] = process.argv.slice(2);
let temporal;
try {
  if (!entrada || !operaciones || !salida || resto.length) throw new Error('Uso: node editar-orbe.mjs <directorio de sectores> <operaciones.json> <directorio nuevo>');
  if (fs.existsSync(salida)) throw new Error('El directorio de salida ya existe');
  const archivos = fs.readdirSync(entrada).filter(n => n.endsWith('.json') && n !== 'indice.json').sort().map(n => path.resolve(entrada,n));
  if (!archivos.length) throw new Error('No hay sectores JSON');
  function validar(rutas) {
    const r = spawnSync(process.env.PYTHON || 'python3',[validador,...rutas],{encoding:'utf8',maxBuffer:4*1024*1024});
    if (r.error || r.status !== 0) throw new Error('Validación rechazada: '+(r.error?.message || r.stdout+ r.stderr));
  }
  validar(archivos);
  const sectores = editar(archivos.map(p=>JSON.parse(fs.readFileSync(p,'utf8'))),JSON.parse(fs.readFileSync(operaciones,'utf8')));
  const indice = construirIndice(sectores);
  if (sectores.some(s=>s.id==='indice')) throw new Error('ID reservado: indice');
  temporal = fs.mkdtempSync(path.join(path.resolve(path.dirname(salida)),'.sectores-'));
  const rutas = sectores.map(s=>{
    const p=path.join(temporal,s.id+'.json');fs.writeFileSync(p,JSON.stringify(s)+'\n',{flag:'wx'});return p;
  });
  validar(rutas);
  fs.writeFileSync(path.join(temporal,'indice.json'),JSON.stringify(indice,null,2)+'\n',{flag:'wx'});
  if(fs.existsSync(salida)) throw new Error('La salida apareció durante la edición');
  fs.renameSync(temporal,salida);temporal=undefined;
  console.log('Sectores validados y exportados: '+rutas.length);
} catch(e) {
  console.error(e.message);process.exitCode=1;
} finally {
  if(temporal)fs.rmSync(temporal,{recursive:true,force:true});
}
````

### Run-City/pruebas/editor-sectores.mjs

Fuente: [f433606](https://github.com/juanfeliperico369-stack/Run-City/blob/f4336063e508e34c9d3f694eff85cb5ba2194c56/pruebas/editor-sectores.mjs). Blob Git: `62f668d10255180e0ec584705b965f35410abc32`.

````javascript
import { editar, construirIndice } from '../mundo/tuberia/editor-sectores.mjs';
function exigir(ok,msg){if(!ok)throw new Error(msg);}
function pruebas(){
  const iguales=(a,b,m)=>exigir(JSON.stringify(a)===JSON.stringify(b),m||"Valores distintos");
  const falla=(fn,m)=>{let error;try{fn()}catch(e){error=e}exigir(error&&error.message.includes(m),"No se detectó: "+m);};
  const crear=()=>[
    {id:"oeste",origen:[0,0],tamano_m:250,nodos:[{id:"a",posicion:[10,20],altura_m:0,cruce:"ninguno"}],tramos:[{id:"c",desde:"a",hasta:"b",ancho_m:2,pendiente:0,puntos:[[10,20],[280,20],[510,20]]}],objetos:[]},
    {id:"centro",origen:[250,0],tamano_m:250,nodos:[],tramos:[],objetos:[]},
    {id:"este",origen:[500,0],tamano_m:250,nodos:[{id:"b",posicion:[510,20],altura_m:0,cruce:"ninguno"}],tramos:[],objetos:[]}
  ];
  const tests=[
    ["edición inmutable",()=>{const a=crear(),antes=JSON.stringify(a);const b=editar(a,[{tipo:"ancho",id:"c",ancho_m:4}]);iguales(b[0].tramos[0].ancho_m,4);iguales(JSON.stringify(a),antes);}],
    ["mover a sector vecino",()=>{const b=editar(crear(),[{tipo:"mover-nodo",id:"a",posicion:[260,20],altura_m:10}]);iguales(b[0].nodos.length,0);iguales(b[1].nodos[0].id,"a");iguales(b[0].tramos[0].puntos[0],[260,20]);iguales(b[0].tramos[0].pendiente,-10/250);}],
    ["cruce explícito",()=>iguales(editar(crear(),[{tipo:"cruce",id:"a",cruce:"cebra"}])[0].nodos[0].cruce,"cebra")],
    ["rechaza hueco",()=>falla(()=>editar(crear(),[{tipo:"mover-nodo",id:"a",posicion:[900,20]}]),"exactamente un sector")],
    ["rechaza degeneración",()=>falla(()=>editar(crear(),[{tipo:"mover-nodo",id:"a",posicion:[280,20]}]),"degenerado")],
    ["rechaza ancho inválido",()=>falla(()=>editar(crear(),[{tipo:"ancho",id:"c",ancho_m:0}]),"ancho inválido")],
    ["tramo transfronterizo",()=>{const i=construirIndice(crear());iguales(i.sectores.find(s=>s.id==="centro").dependencias,["este","oeste"]);iguales(i.sectores.find(s=>s.id==="oeste").dependencias,["este"]);}],
    ["huella cruza frontera",()=>{const a=crear();a[0].objetos.push({id:"edificio",huella:[[249,100],[252,100],[252,102]]});exigir(construirIndice(a).sectores.find(s=>s.id==="centro").dependencias.includes("oeste"),"Falta propietario");}],
    ["rechaza superposición",()=>{const a=crear();a[1].origen=[0,0];falla(()=>construirIndice(a),"superpuestos");}],
    ["rechaza ID de archivo inseguro",()=>{const a=crear();a[0].id="../x";falla(()=>construirIndice(a),"inseguro");}],
    ["rechaza nodo inexistente",()=>{const a=crear();a[2].nodos=[];falla(()=>construirIndice(a),"Extremo ausente");}],
    ["orden determinista",()=>{const a=crear();iguales(construirIndice(a),construirIndice(a.reverse()));}]
  ];
  for(const [nombre,fn] of tests){fn();}return tests.map(([n])=>n);
}
for (const nombre of pruebas()) console.log('OK: '+nombre);
````

### Run-City/pruebas/editor-sectores-cli.mjs

Fuente: [f433606](https://github.com/juanfeliperico369-stack/Run-City/blob/f4336063e508e34c9d3f694eff85cb5ba2194c56/pruebas/editor-sectores-cli.mjs). Blob Git: `8df2d172702b874f13e4e61f65dff9ce4dcc8b80`.

````javascript
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../mundo/tuberia/editar-orbe.mjs', import.meta.url));
const fixture = fileURLToPath(new URL('./fixtures/sectores/ejemplo.json', import.meta.url));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'run-city-editor-'));
try {
  const entrada = path.join(root, 'fuente');
  const operaciones = path.join(root, 'operaciones.json');
  const salida = path.join(root, 'salida');
  const fuente = path.join(entrada, 'ejemplo.json');
  fs.mkdirSync(entrada);
  fs.copyFileSync(fixture, fuente);
  const antes = fs.readFileSync(fuente, 'utf8');
  const ejecutar = (ops, destino=salida) => {
    fs.writeFileSync(operaciones, JSON.stringify(ops));
    const r = spawnSync(process.execPath, [cli, entrada, operaciones, destino], { encoding: 'utf8' });
    assert.ifError(r.error);
    return r;
  };
  const ok = ejecutar([{tipo:'mover-nodo',id:'a',posicion:[12,10],altura_m:1},{tipo:'ancho',id:'calle',ancho_m:7},{tipo:'cruce',id:'b',cruce:'cebra'}]);
  assert.equal(ok.status, 0, ok.stderr);
  const datos = JSON.parse(fs.readFileSync(path.join(salida,'ejemplo.json'),'utf8'));
  const indice = JSON.parse(fs.readFileSync(path.join(salida,'indice.json'),'utf8'));
  assert.deepEqual(datos.nodos.find(n=>n.id==='a').posicion,[12,10]);
  assert.equal(datos.tramos.find(t=>t.id==='calle').pendiente,-1/28);
  assert.equal(datos.nodos.find(n=>n.id==='b').cruce,'cebra');
  assert.deepEqual(indice.sectores,[{id:'ejemplo',url:'ejemplo.json',x:125,z:125,dependencias:[]}]);
  assert.equal(fs.readFileSync(fuente,'utf8'),antes);
  console.log('OK: exportación válida, catálogo, pendiente e inmutabilidad');
  const snapshot = fs.readFileSync(path.join(salida,'ejemplo.json'),'utf8');
  const duplicado = ejecutar([{tipo:'ancho',id:'calle',ancho_m:8}]);
  assert.equal(duplicado.status,1);
  assert.equal(fs.readFileSync(path.join(salida,'ejemplo.json'),'utf8'),snapshot);
  console.log('OK: no sobrescribe salida existente');
  const invalido = path.join(root,'invalido');
  const colision = ejecutar([{tipo:'ancho',id:'calle',ancho_m:20}],invalido);
  assert.equal(colision.status,1);
  assert.match(colision.stderr,/invade/);
  assert.equal(fs.existsSync(invalido),false);
  assert.equal(fs.readdirSync(root).some(n=>n.startsWith('.sectores-')),false);
  console.log('OK: rechazo de colisión y limpieza temporal');
  const sinSenal = ejecutar([{tipo:'cruce',id:'b',cruce:'ninguno'}],invalido);
  assert.equal(sinSenal.status,1);
  assert.match(sinSenal.stderr,/sin señalización/);
  assert.equal(fs.existsSync(invalido),false);
  console.log('OK: rechazo de cruce sin señal');
  fs.writeFileSync(fuente,'{}');
  const fuenteMala = ejecutar([{tipo:'ancho',id:'calle',ancho_m:7}],invalido);
  assert.equal(fuenteMala.status,1);
  assert.match(fuenteMala.stderr,/Validación rechazada/);
  assert.equal(fs.existsSync(invalido),false);
  console.log('OK: fuente inválida no se exporta');
} finally {
  fs.rmSync(root,{recursive:true,force:true});
}
````

### motorcity/motor-v6/src/sectores.js

Fuente: [f2b4136](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/src/sectores.js). Blob Git: `902893441974d98bbdd9269aad6657d2dd7e299e`.

````javascript
/* Motor City 6: carga de sectores y dependencias directas; coordenadas SI. */
export class CargadorSectores {
  constructor({catalogo,baseUrl,tope=32,concurrencia=2,trabajador,alCargar=()=>{},alError=()=>{},alExpulsar=()=>{},reloj=()=>Date.now(),reintentoMs=1000}){
    if(!Number.isInteger(tope)||tope<1||!Number.isInteger(concurrencia)||concurrencia<1||!Number.isFinite(reintentoMs)||reintentoMs<0)throw new RangeError('Límites inválidos');
    this.catalogo=new Map();
    for(const s of catalogo){
      if(this.catalogo.has(s.id)||typeof s.id!=='string'||!s.id||typeof s.url!=='string'||!s.url||!Number.isFinite(s.x)||!Number.isFinite(s.z)||!Array.isArray(s.dependencias??[]))throw new TypeError('Catálogo inválido');
      const deps=[...new Set(s.dependencias??[])];
      if(deps.some(d=>typeof d!=='string'||d===s.id))throw new TypeError('Dependencia inválida');
      this.catalogo.set(s.id,{...s,url:baseUrl?new URL(s.url,baseUrl).href:s.url,dependencias:deps});
    }
    for(const s of this.catalogo.values())for(const d of s.dependencias)if(!this.catalogo.has(d))throw new RangeError('Dependencia desconocida: '+d);
    Object.assign(this,{tope,concurrencia,alCargar,alError,alExpulsar,reloj,reintentoMs});
    this.cache=new Map();this.pendientes=new Map();this.fallos=new Map();this.cola=[];this.deseados=new Set();this.requeridos=new Set();this.cerrado=false;
    this.trabajador=trabajador||new Worker(new URL('./mundo/trabajador-sectores.js',import.meta.url),{type:'module'});
    this.recibir=e=>this._recibir(e.data);
    this.trabajador.addEventListener('message',this.recibir);
  }
  actualizar({x,z,rumbo=0,visibles=[],radio=500}){
    if(this.cerrado)throw new Error('Cargador cerrado');
    if(![x,z,rumbo,radio].every(Number.isFinite)||radio<0)throw new RangeError('Posición o radio inválido');
    const vista=new Set(visibles),requeridos=new Set(vista);
    for(const id of vista){
      const s=this.catalogo.get(id);if(!s)throw new RangeError('Sector desconocido: '+id);
      for(const d of s.dependencias)requeridos.add(d);
    }
    if(requeridos.size>this.tope)throw new RangeError('La caché no alcanza para visibles y dependencias');
    const candidatos=[...this.catalogo.values()].map(s=>{
      const dx=s.x-x,dz=s.z-z,distancia=Math.hypot(dx,dz);
      return {s,distancia,prioridad:distancia-(dx*Math.sin(rumbo)+dz*Math.cos(rumbo))*.35};
    }).filter(c=>requeridos.has(c.s.id)||c.distancia<=radio)
      .sort((a,b)=>Number(requeridos.has(b.s.id))-Number(requeridos.has(a.s.id))||Number(vista.has(b.s.id))-Number(vista.has(a.s.id))||a.prioridad-b.prioridad||a.s.id.localeCompare(b.s.id)).slice(0,this.tope);
    this.requeridos=requeridos;this.deseados=new Set(candidatos.map(c=>c.s.id));
    for(const id of this.fallos.keys())if(!this.deseados.has(id))this.fallos.delete(id);
    for(const {s} of candidatos)if(this.cache.has(s.id))this.obtener(s.id);
    const ahora=this.reloj();
    this.cola=candidatos.map(c=>c.s).filter(s=>!this.cache.has(s.id)&&!this.pendientes.has(s.id)&&(!this.fallos.has(s.id)||ahora>=this.fallos.get(s.id)));
    this._despachar();
  }
  _despachar(){
    while(!this.cerrado&&this.pendientes.size<this.concurrencia&&this.cola.length){
      const s=this.cola.shift();this.pendientes.set(s.id,s);
      try{this.trabajador.postMessage({id:s.id,url:s.url});}
      catch(e){this.pendientes.delete(s.id);this.fallos.set(s.id,this.reloj()+this.reintentoMs);this.alError(s.id,String(e.message||e));}
    }
  }
  _recibir({id,sector,error}){
    if(!this.pendientes.has(id)||this.cerrado)return;
    this.pendientes.delete(id);
    try{
      if(error||!sector||sector.id!==id){
        if(this.deseados.has(id)){this.fallos.set(id,this.reloj()+this.reintentoMs);this.alError(id,error||'ID de sector no coincide');}
      }else if(this.deseados.has(id)){
        this.fallos.delete(id);
        if(!this.cache.has(id)&&this.cache.size>=this.tope){
          const expulsar=[...this.cache.keys()].find(k=>!this.deseados.has(k));
          if(expulsar===undefined)throw new Error('Invariante de caché violada');
          const anterior=this.cache.get(expulsar);this.cache.delete(expulsar);this.alExpulsar(expulsar,anterior);
        }
        this.cache.set(id,sector);this.alCargar(id,sector);
      }
    }finally{this._despachar();}
  }
  obtener(id){if(!this.cache.has(id))return undefined;const v=this.cache.get(id);this.cache.delete(id);this.cache.set(id,v);return v;}
  estado(){
    const faltantes=[...this.requeridos].filter(id=>!this.cache.has(id));
    return {requeridos:this.requeridos.size,faltantes,pendientes:this.pendientes.size,cola:this.cola.length,cache:this.cache.size,fallos:[...this.fallos.keys()]};
  }
  cerrar(){
    if(this.cerrado)return;
    this.cerrado=true;this.cola=[];this.pendientes.clear();this.fallos.clear();this.deseados.clear();this.requeridos.clear();
    this.trabajador.removeEventListener('message',this.recibir);this.trabajador.terminate();
    const anteriores=[...this.cache];this.cache.clear();for(const [id,sector] of anteriores)this.alExpulsar(id,sector);
  }
}
````

### motorcity/motor-v6/src/fisica/arcade.js

Fuente: [f2b4136](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/src/fisica/arcade.js). Blob Git: `e8c20715cf53ceac63dd3863a1a6576ecf26849a`.

````javascript
/* Movimiento arcade en SI: metros, segundos y radianes. Valores de diseño,
 * no una simulación de fuerzas: plan Run City §12, calibrado a EnCicla
 * (BicicletasUno/src/js/25-vehiculos.js y 30-ride.js).
 * Cinemática uniforme: v = v0 + a·t; x = x0 + (v0+v)·t/2.
 * Véase OpenStax University Physics vol. 1, §3.4, Motion with Constant Acceleration.
 */
export const VELOCIDADES = Object.freeze({ caminar: 3.5, correr: 7, bici: 11 });
// RunRunZero/src/data.js VEH.spd; bici normalizada a su multiplicador 0.96.
export const MULTIPLICADORES = Object.freeze({ quad: .8, inline: .86, skate: .84, long: .88, scooter: .85, uni: .83, bike: .96, trike: .88, ebike: 1, escooter: .98, euc: 1, moped: 1.06, moto: 1.14, auto: 1.18, camion: 1.05, jetpack: 1.1 });
export function velocidadVehiculo(id) {
  if (!Object.prototype.hasOwnProperty.call(MULTIPLICADORES, id)) throw new RangeError(`Vehículo desconocido: ${id}`);
  return VELOCIDADES.bici * (MULTIPLICADORES[id] / MULTIPLICADORES.bike);
}
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
/** Actualiza un cuerpo plano; rumbo 0 avanza hacia +z. Mando [-1,1]. */
export function pasoArcade(estado, control, dt, { velocidadMax = 11, pie = false } = {}) {
  if (!Number.isFinite(dt) || dt < 0 || !Number.isFinite(velocidadMax) || velocidadMax <= 0) throw new RangeError('dt y velocidad máxima inválidos');
  const { x = 0, z = 0, velocidad = 0, rumbo = 0 } = estado;
  if (![x, z, velocidad, rumbo, control.avance ?? 0, control.giro ?? 0].every(Number.isFinite) || velocidad < 0 || velocidad > velocidadMax) throw new RangeError('Estado o mando inválido');
  const avance = limitar(control.avance ?? 0, 0, 1), giro = limitar(control.giro ?? 0, -1, 1);
  const objetivo = velocidadMax * avance;
  // Aceleración 1,8 s en ruedas, 0,25 s a pie; freno 0,7 s, rodar 1,35 s.
  const tiempo = control.freno ? .7 : avance === 0 ? 1.35 : pie ? .25 : 1.8;
  const meta = control.freno ? 0 : objetivo;
  const cambio = velocidadMax * dt / tiempo;
  const v = velocidad + limitar(meta - velocidad, -cambio, cambio);
  // 90° en 0,5 s a media velocidad; la respuesta se aplica en el primer paso.
  const rumboNuevo = rumbo + giro * Math.PI * dt;
  const distancia = (velocidad + v) * dt / 2;
  const angulo = (rumbo + rumboNuevo) / 2;
  return { ...estado, x: x + Math.sin(angulo) * distancia, z: z + Math.cos(angulo) * distancia, velocidad: v, rumbo: rumboNuevo };
}

/* Perfil del mundo abierto: foot tiene velocidades propias, no su multiplicador de carrera 0.62. */
export function perfilArcade(id,{correr=false}={}){
  if(id==='foot')return {velocidadMax:correr?VELOCIDADES.correr:VELOCIDADES.caminar,pie:true};
  return {velocidadMax:velocidadVehiculo(id),pie:false};
}

/* Al cambiar de modalidad, conservar posición y rumbo; ajustar velocidad al nuevo límite. */
export function adaptarVelocidad(estado,perfil){
  if(!Number.isFinite(estado.velocidad)||estado.velocidad<0||!Number.isFinite(perfil.velocidadMax)||perfil.velocidadMax<=0)throw new RangeError('Estado o perfil inválido');
  return {...estado,velocidad:Math.min(estado.velocidad,perfil.velocidadMax)};
}
````

### motorcity/motor-v6/tests/sectores-dependencias.mjs

Fuente: [f2b4136](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/tests/sectores-dependencias.mjs). Blob Git: `5c873876872ab1276e1710b4e4c80e1b22189210`.

````javascript
import { CargadorSectores } from '../src/sectores.js';
function comprobar(ok,msg){if(!ok)throw new Error(msg);}
class TrabajadorFalso{
  constructor(){this.envios=[];}
  addEventListener(_,fn){this.fn=fn;}
  removeEventListener(){this.fn=null;}
  postMessage(m){this.envios.push(m);}
  responder(id,sector={id}){this.fn({data:{id,sector}});}
  error(id){this.fn({data:{id,error:'fallo'}});}
  terminate(){this.terminado=true;}
}
function probar(){
  const iguales=(a,b)=>comprobar(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({a,b}));
  const falla=(fn,msg)=>{let e;try{fn()}catch(x){e=x}comprobar(e&&e.message.includes(msg),msg);};
  const cat=[{id:'visible',x:0,z:0,url:'v.json',dependencias:['remoto']},{id:'remoto',x:2000,z:0,url:'r.json',dependencias:['otro']},{id:'otro',x:4000,z:0,url:'o.json'},{id:'cerca',x:0,z:100,url:'c.json'}];
  const crear=(opts={})=>{const w=new TrabajadorFalso(),c=new CargadorSectores({catalogo:cat,tope:3,concurrencia:1,trabajador:w,...opts});return {w,c};};
  const update=c=>c.actualizar({x:0,z:0,visibles:['visible'],radio:150});
  const tests=[
    ['prioridad visible, dependencia remota, sin recursión',()=>{const {c,w}=crear();update(c);iguales(w.envios.map(x=>x.id),['visible']);w.responder('visible');iguales(w.envios.map(x=>x.id),['visible','remoto']);w.responder('remoto');w.responder('cerca');iguales(c.estado().faltantes,[]);iguales(c.cache.size,3);comprobar(!c.cache.has('otro'),'carga recursiva');}],
    ['rechazo de presupuesto sin mutar estado',()=>{const {c}=crear({tope:1});falla(()=>update(c),'caché');iguales(c.estado().requeridos,0);}],
    ['rechazo de dependencia inexistente',()=>falla(()=>crear({catalogo:[{...cat[0],dependencias:['x']}]}),'desconocida')],
    ['peticiones deduplicadas y concurrencia',()=>{const {c,w}=crear({concurrencia:2});update(c);update(c);iguales(w.envios.map(x=>x.id),['visible','remoto']);}],
    ['respuesta obsoleta no se inserta',()=>{const {c,w}=crear();update(c);c.actualizar({x:4000,z:0,visibles:['otro'],radio:0});w.responder('visible');comprobar(!c.cache.has('visible'),'obsoleto');iguales(w.envios[1].id,'otro');}],
    ['error y reintento espaciado',()=>{let t=0;const {c,w}=crear({reloj:()=>t,reintentoMs:1000});update(c);w.error('visible');w.responder('remoto');w.responder('cerca');update(c);iguales(w.envios.length,3);t=1000;update(c);iguales(w.envios[3].id,'visible');w.responder('visible');iguales(c.estado().faltantes,[]);}],
    ['ID incorrecto no entra a caché',()=>{const {c,w}=crear();update(c);w.responder('visible',{id:'otro'});comprobar(!c.cache.has('visible'),'ID inválido');iguales(c.estado().fallos,['visible']);}],
    ['expulsión y cierre liberan recursos',()=>{const expulsados=[];const {c,w}=crear({tope:2,alExpulsar:id=>expulsados.push(id)});update(c);w.responder('visible');w.responder('remoto');c.actualizar({x:4000,z:0,visibles:['otro'],radio:0});w.responder('otro');iguales(c.cache.size,2);iguales(expulsados.length,1);c.cerrar();c.cerrar();iguales(c.cache.size,0);iguales(expulsados.length,3);comprobar(w.terminado,'worker no terminado');}],
    ['rumbo y distancia en precarga',()=>{const {c,w}=crear({catalogo:[{id:'a',x:0,z:-100,url:'a'},{id:'b',x:0,z:100,url:'b'}],tope:1});c.actualizar({x:0,z:0,radio:200});iguales(w.envios[0].id,'b');}]
  ];
  for(const [n,fn] of tests){fn();}return tests.map(([n])=>n);
}
for(const n of probar()) console.log('OK: '+n);
````

### motorcity/motor-v6/tests/perfiles-arcade.mjs

Fuente: [f2b4136](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/tests/perfiles-arcade.mjs). Blob Git: `341c624fc984352dab26208733cfc22645025ee3`.

````javascript
import assert from 'node:assert/strict';
import { perfilArcade, adaptarVelocidad, MULTIPLICADORES, pasoArcade } from '../src/fisica/arcade.js';
// Fuente: RunRunZero/src/data.js, blob c17abf254d3670fc78b4b36e71c7be4af57df7de, const VEH.
const original = {"foot":0.62,"quad":0.8,"inline":0.86,"skate":0.84,"long":0.88,"scooter":0.85,"uni":0.83,"bike":0.96,"trike":0.88,"ebike":1,"escooter":0.98,"euc":1,"moped":1.06,"moto":1.14,"auto":1.18,"camion":1.05,"jetpack":1.1};
assert.equal(Object.keys(original).length,17);
assert.deepEqual(MULTIPLICADORES,Object.fromEntries(Object.entries(original).filter(([id])=>id!=='foot')));
assert.deepEqual(perfilArcade('foot'),{velocidadMax:3.5,pie:true});
assert.deepEqual(perfilArcade('foot',{correr:true}),{velocidadMax:7,pie:true});
assert.deepEqual(perfilArcade('bike'),{velocidadMax:11,pie:false});
assert.throws(()=>perfilArcade('otro'),RangeError);
const estado={x:2,z:3,rumbo:1,velocidad:11};
const pie=adaptarVelocidad(estado,perfilArcade('foot'));
assert.deepEqual(pie,{x:2,z:3,rumbo:1,velocidad:3.5});
assert.equal(estado.velocidad,11);
assert.doesNotThrow(()=>pasoArcade(pie,{avance:1},1/60,perfilArcade('foot')));
assert.throws(()=>adaptarVelocidad({velocidad:-1},perfilArcade('foot')),RangeError);
console.log('OK: catálogo, perfiles a pie, bici y transición de modalidad');
````

### motorcity/motor-v6/tests/sectores-browser.mjs

Fuente: [f2b4136](https://github.com/juanfeliperico369-stack/motorcity/blob/f2b413619dace35271605a50d79f9b276e1608fd/motor-v6/tests/sectores-browser.mjs). Blob Git: `096b9ca551d114e76d38c2a63e6cd7f86a3697ba`.

````javascript
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const modulos = new Map([
  ['/motor/sectores.js', new URL('../src/sectores.js', import.meta.url)],
  ['/motor/mundo/trabajador-sectores.js', new URL('../src/mundo/trabajador-sectores.js', import.meta.url)]
]);
const peticiones = new Map();
const server = createServer(async (req,res)=>{
  const ruta=new URL(req.url,'http://localhost').pathname;
  try {
    if (modulos.has(ruta)) {
      res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'});
      res.end(await readFile(modulos.get(ruta))); return;
    }
    if(ruta==='/') { res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Banco de sectores</title>');return; }
    if(ruta.startsWith('/datos/')){
      const id=ruta.slice(7,-5);
      peticiones.set(id,(peticiones.get(id)||0)+1);
      res.setHeader('Content-Type','application/json');
      if(id==='fallo'&&peticiones.get(id)===1){res.writeHead(503);res.end('{}');return;}
      if(id==='grande'){res.end(JSON.stringify({id,relleno:'x'.repeat(200001)}));return;}
      if(id==='invalido'){res.end('{');return;}
      if(id==='otro-id'){res.end(JSON.stringify({id:'intruso'}));return;}
      res.end(JSON.stringify({id,version:1,nodos:[],tramos:[],objetos:[]}));return;
    }
    res.writeHead(404);res.end();
  }catch(e){res.writeHead(500);res.end(String(e));}
});
let browser;
try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const origen='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
  const errores=[];
  page.on('pageerror',e=>errores.push(String(e)));
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await page.goto(origen);
  await page.evaluate(async ()=>{
    const { CargadorSectores }=await import('/motor/sectores.js');
    const eventos={carga:[],error:[],expulsion:[]};
    const catalogo=[
      {id:'a',x:0,z:0,url:'a.json',dependencias:['b']},
      {id:'b',x:2000,z:0,url:'b.json'},
      {id:'c',x:3000,z:0,url:'c.json'},
      ...['fallo','grande','invalido','otro-id'].map((id,i)=>({id,x:4000+i*1000,z:0,url:id+'.json'}))
    ];
    const c=new CargadorSectores({catalogo,baseUrl:new URL('/datos/indice.json',location.href),tope:2,concurrencia:1,reintentoMs:0,alCargar:id=>eventos.carga.push(id),alError:(id,error)=>eventos.error.push({id,error}),alExpulsar:id=>eventos.expulsion.push(id)});
    window.banco={c,eventos};
  });
  const actualizar=id=>page.evaluate(id=>window.banco.c.actualizar({x:0,z:0,radio:0,visibles:[id]}),id);
  const listo=()=>page.waitForFunction(()=>window.banco.c.estado().faltantes.length===0,{},{timeout:15000});
  const errorDe=id=>page.waitForFunction(id=>window.banco.eventos.error.some(e=>e.id===id),id,{timeout:15000});
  await actualizar('a');await actualizar('a');await listo();
  assert.deepEqual(await page.evaluate(()=>window.banco.eventos.carga),['a','b']);
  assert.equal(peticiones.get('a'),1);assert.equal(peticiones.get('b'),1);
  console.log('OK: Worker real, URL relativa, dependencia remota y deduplicación');
  await actualizar('c');await listo();
  assert.equal(await page.evaluate(()=>window.banco.c.estado().cache),2);
  assert.equal(await page.evaluate(()=>window.banco.eventos.expulsion.length),1);
  console.log('OK: cambio de zona y expulsión con tope');
  await actualizar('fallo');await errorDe('fallo');await actualizar('fallo');await listo();
  assert.equal(peticiones.get('fallo'),2);
  console.log('OK: HTTP 503 y reintento controlado');
  for(const id of ['grande','invalido','otro-id']){
    await actualizar(id);await errorDe(id);
    assert.equal(await page.evaluate(id=>window.banco.c.cache.has(id),id),false);
  }
  console.log('OK: rechazo de exceso de tamaño, JSON inválido e ID incorrecto');
  await page.evaluate(()=>window.banco.c.cerrar());
  assert.equal(await page.evaluate(()=>window.banco.c.estado().cache),0);
  assert.deepEqual(errores,[]);
  console.log('OK: cierre y sin errores de página');
} finally {
  try { if(browser) await browser.close(); } finally { await new Promise(resolve=>server.close(resolve)); }
}
````

## 9. Declaración de cierre

Se declara únicamente lo comprobado por código, commits y resultados enlazados. No se afirma firma criptográfica, producto terminado ni integración a main. Los pendientes se transfieren al equipo sin alterar decisiones del autor.

**Firmado documentalmente: Eón — asistencia técnica de ChatGPT, 28-nov-2026.**


## 10. Cuarta entrega: X-2 — empaquetado binario reversible

Se implementa RCS1 como propuesta, con JSON canónico comprimido gzip, cabecera de 16 bytes, longitud acotada y CRC32. Mantiene la salida JSON original para el cargador vigente. No se modifica el motor durante esta entrega por la evolución paralela del [PR #43](https://github.com/juanfeliperico369-stack/motorcity/pull/43). Se preservan campos de relieve, edificios, hitos y barrios; no se generan datos de Orbe. Se incluye rejilla opcional de relieve con fuente explícita y se deja pendiente la continuidad entre bordes.

Archivos de esta revisión: `mundo/tuberia/empaquetar.py`, `mundo/tuberia/RCS1.md`, `pruebas/test_empaquetar.py`, `pruebas/todo.mjs`. Nueve casos Python escritos y conectados al comando único: **9/9 aprobados**, junto a las 15 pruebas geométricas y los demás escenarios existentes, en [GitHub Actions 46118566867](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46118566867). El log confirma 9 pruebas en 0,006 s y un sector sintético de 583 B JSON canónico frente a 295 B RCS1 (288 B menos; reducción del 49,4 %). Esta es una medición de un único fixture, no una garantía de compresión de la isla, rendimiento en dispositivo ni X-2 completo.

### Especificación íntegra de RCS1

# X-2 · RCS1: paquete binario reversible (propuesta)

Fuente de verdad: JSON v1 editado y validado. RCS1 es un contenedor comprimido, no una malla GPU ni un nuevo contrato geométrico. Se conserva todo campo JSON, incluidos barrios, hitos, alturas y metadatos. Ningún dato geográfico se inventa.

| Offset | Bytes | Tipo | Valor |
|---|---:|---|---|
| 0 | 4 | ASCII | RCS1 |
| 4 | 4 | uint32 LE | Longitud UTF-8 JSON canónico |
| 8 | 4 | uint32 LE | Longitud gzip |
| 12 | 4 | uint32 LE | CRC32 del JSON sin comprimir |
| 16 | variable | gzip RFC 1952 | JSON canónico, sin fecha ni nombre |

Cada archivo comprimido y su JSON descomprimido <=200.000 bytes; se rechaza el exceso, truncado, CRC incorrecto y streams adicionales. La compresión no garantiza reducción para todos los datos; medir con sectores reales. CRC es integridad accidental, no autenticación criptográfica. La salida JSON sigue siendo la ruta url que acepta el motor actual; url_binaria es opcional y todavía no se consume. La publicación debe incluir ambos formatos hasta que el cargador binario y el respaldo Android estén probados. El empaquetador conserva las dependencias del índice generado por el editor; valida existencia, unicidad y centro, no recalcula geometría del índice. Exportación a un directorio nuevo, no ejecutar procesos concurrentes contra el mismo destino.

Relieve opcional: relieve={nx,nz,alturas_m,fuente}. Rejilla regular de 2 a 129 muestras por eje, fila z y columna x, incluido borde, con paso tamano_m/(nx-1) y tamano_m/(nz-1), origen del sector. Alturas en metros y fuente explícita. No hay datos reales; no se valida continuidad de alturas entre celdas ni se crea malla; Codex debe agregar comprobación de costuras y nodata antes de usar DEM.

## Uso
Primero generar el índice con el editor y validar todo el mapa. Luego:
```sh
python3 mundo/tuberia/empaquetar.py sectores-editados sectores-publicados
python3 -B -m unittest discover -s pruebas -p 'test_empaquetar.py' -v
```
El comando único pruebas/todo.mjs ejecuta también estas pruebas. El lector Python está destinado a verificar el paquete durante construcción. Para el navegador integrar un decodificador en motorcity/motor-v6, con lectura acotada y fallback JSON si falta DecompressionStream o la plataforma no admite el binario. No editar motor/ de Run City. No afirmar compatibilidad Android 7 sin pruebas. No usar gzip servido con Content-Encoding automático para el archivo RCS1 completo.

Fuente normativa del contenedor gzip: RFC 1952 (https://www.rfc-editor.org/rfc/rfc1952). Propuesta técnica de Eón; las decisiones sobre formato final, cuantización, particionado, DEM y compatibilidad deben revisarse con Codex y el integrador.


### Código del empaquetador

````python
#!/usr/bin/env python3
"""X-2: empaqueta sectores JSON v1 en RCS1, con respaldo JSON sin pérdidas."""
import argparse
import json
import math
import re
import shutil
import struct
import tempfile
import zlib
from pathlib import Path

from orbe import validar, objeto_json, finito

LIMITE = 200_000
CABECERA = struct.Struct('<4sIII')
MAGIA = b'RCS1'
ID = re.compile(r'[A-Za-z0-9_-]{1,100}\Z')


def leer_json(raw):
    def constante(v):
        raise ValueError(f'constante no permitida: {v}')
    return json.loads(raw.decode('utf-8'), object_pairs_hook=objeto_json,
                      parse_constant=constante)


def json_canonico(s):
    return json.dumps(s, ensure_ascii=False, allow_nan=False, sort_keys=True,
                      separators=(',', ':')).encode('utf-8')


def extensiones(s):
    """Contrato opcional de relieve. No crea ni interpola alturas."""
    if 'relieve' not in s:
        return
    rel = s['relieve']
    if not isinstance(rel, dict):
        raise ValueError('relieve debe ser objeto')
    nx, nz = rel.get('nx'), rel.get('nz')
    if type(nx) is not int or type(nz) is not int or not (2 <= nx <= 129 and 2 <= nz <= 129):
        raise ValueError('dimensiones de relieve inválidas')
    h = rel.get('alturas_m')
    if not isinstance(h, list) or len(h) != nx * nz or not all(finito(v) for v in h):
        raise ValueError('muestras de relieve inválidas')
    if not isinstance(rel.get('fuente'), str) or not rel['fuente'].strip():
        raise ValueError('relieve sin fuente')


def empaquetar(s):
    extensiones(s)
    raw = json_canonico(s)
    if not 1 <= len(raw) <= LIMITE:
        raise ValueError('JSON canónico supera el límite de 200 KB')
    # zlib/gzip RFC 1952: nivel fijo, sin fecha ni nombre de archivo.
    c = zlib.compressobj(9, zlib.DEFLATED, 31)
    payload = c.compress(raw) + c.flush()
    blob = CABECERA.pack(MAGIA, len(raw), len(payload), zlib.crc32(raw)) + payload
    if len(blob) > LIMITE:
        raise ValueError('RCS1 supera el límite de 200 KB; subdividir el sector')
    return blob


def desempaquetar(blob):
    if not CABECERA.size < len(blob) <= LIMITE:
        raise ValueError('tamaño RCS1 inválido')
    magic, n, m, crc = CABECERA.unpack_from(blob)
    if magic != MAGIA or not 1 <= n <= LIMITE or m != len(blob) - CABECERA.size:
        raise ValueError('cabecera RCS1 inválida')
    try:
        d = zlib.decompressobj(31)
        raw = d.decompress(blob[CABECERA.size:], n + 1)
        if len(raw) != n or not d.eof or d.unused_data or d.unconsumed_tail:
            raise ValueError('longitud o flujo gzip inválido')
    except zlib.error as e:
        raise ValueError('gzip inválido') from e
    if zlib.crc32(raw) != crc:
        raise ValueError('CRC inválido')
    s = leer_json(raw)
    if not isinstance(s, dict):
        raise ValueError('sector debe ser objeto')
    extensiones(s)
    return s


def validar_indice(indice, sectores):
    if not isinstance(indice, dict) or indice.get('version') != 1 or not isinstance(indice.get('sectores'), list):
        raise ValueError('índice v1 inválido')
    vistos = set()
    for item in indice['sectores']:
        sid = item.get('id')
        if sid not in sectores or sid in vistos:
            raise ValueError('ID ausente o repetido en índice')
        vistos.add(sid)
        s = sectores[sid]
        tam = s['tamano_m']
        if indice.get('tamano_m') != tam or item.get('x') != s['origen'][0] + tam / 2 or item.get('z') != s['origen'][1] + tam / 2:
            raise ValueError(f'centro o tamaño de índice inválido: {sid}')
        deps = item.get('dependencias')
        if not isinstance(deps, list) or any(not isinstance(d, str) or d not in sectores or d == sid for d in deps) or len(deps) != len(set(deps)):
            raise ValueError(f'dependencias inválidas: {sid}')
    if vistos != set(sectores):
        raise ValueError('índice incompleto')


def exportar(entrada, salida):
    entrada, salida = Path(entrada), Path(salida)
    if salida.exists():
        raise ValueError('la salida ya existe')
    rutas = sorted(p for p in entrada.glob('*.json') if p.name != 'indice.json')
    if not rutas:
        raise ValueError('no hay sectores JSON')
    errores = validar(rutas)
    if errores:
        raise ValueError('geometría rechazada: ' + '; '.join(errores))
    sectores = {}
    for ruta in rutas:
        s = leer_json(ruta.read_bytes())
        sid = s['id']
        if not ID.fullmatch(sid) or sid == 'indice':
            raise ValueError(f'ID no apto para archivo: {sid}')
        sectores[sid] = s
    indice = leer_json((entrada / 'indice.json').read_bytes())
    validar_indice(indice, sectores)
    if not salida.parent.is_dir():
        raise ValueError('el directorio padre de salida no existe')
    tmp = Path(tempfile.mkdtemp(prefix='.rcs1-', dir=salida.parent))
    try:
        nuevo = {**indice, 'formato_binario': 'RCS1', 'sectores': []}
        for item in indice['sectores']:
            sid = item['id']
            s = sectores[sid]
            raw = json_canonico(s)
            blob = empaquetar(s)
            if desempaquetar(blob) != s:
                raise ValueError(f'roundtrip fallido: {sid}')
            (tmp / (sid + '.json')).write_bytes(raw)
            (tmp / (sid + '.rcs')).write_bytes(blob)
            # url conserva la ruta JSON que usa el motor actual.
            nuevo['sectores'].append({**item, 'url': sid + '.json',
                                      'url_binaria': sid + '.rcs',
                                      'bytes_json': len(raw), 'bytes_binarios': len(blob)})
        (tmp / 'indice.json').write_bytes(json_canonico(nuevo) + b'\n')
        if salida.exists():
            raise ValueError('la salida apareció durante la exportación')
        tmp.rename(salida)
        return nuevo
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('entrada', type=Path)
    p.add_argument('salida', type=Path)
    args = p.parse_args()
    try:
        indice = exportar(args.entrada, args.salida)
        for s in indice['sectores']:
            print(f"{s['id']}: JSON={s['bytes_json']} B, RCS1={s['bytes_binarios']} B")
        print(f"OK: {len(indice['sectores'])} sectores verificados")
        return 0
    except (OSError, ValueError, KeyError, TypeError, RecursionError) as e:
        print('ERROR:', e)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
````

### Pruebas automatizadas

````python
import copy
import json
import struct
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'mundo' / 'tuberia'))
from empaquetar import (empaquetar, desempaquetar, exportar, json_canonico,
                         CABECERA, MAGIA, LIMITE)

FIXTURE = ROOT / 'pruebas' / 'fixtures' / 'sectores' / 'ejemplo.json'


class RCS1(unittest.TestCase):
    def setUp(self):
        self.s = json.loads(FIXTURE.read_text(encoding='utf-8'))

    def test_roundtrip_y_determinismo(self):
        self.s['barrio'] = 'Edición Neón'
        self.s['objetos'][0]['altura_m'] = 5.125
        self.s['hitos'] = [{'id': 'emsay', 'posicion': [10, 20]}]
        blob = empaquetar(self.s)
        self.assertEqual(desempaquetar(blob), self.s)
        self.assertEqual(blob, empaquetar(copy.deepcopy(self.s)))
        self.assertLessEqual(len(blob), LIMITE)

    def test_relieve(self):
        self.s['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [1, 2, 3, 4],
                             'fuente': 'fixture sintético'}
        self.assertEqual(desempaquetar(empaquetar(self.s)), self.s)
        self.s['relieve']['alturas_m'].pop()
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_relieve_sin_fuente(self):
        self.s['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [1, 2, 3, 4]}
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_truncado_y_magic(self):
        b = empaquetar(self.s)
        for corrupto in (b[:-1], b'XXXX' + b[4:], b + b'x'):
            with self.subTest(corrupto=len(corrupto)):
                with self.assertRaises(ValueError):
                    desempaquetar(corrupto)

    def test_crc(self):
        b = bytearray(empaquetar(self.s))
        b[12] ^= 1
        with self.assertRaises(ValueError):
            desempaquetar(b)

    def test_longitud_falsa_y_expansion_acotada(self):
        b = empaquetar(self.s)
        _, n, m, crc = CABECERA.unpack_from(b)
        for falso in (n - 1, LIMITE + 1):
            with self.assertRaises(ValueError):
                desempaquetar(CABECERA.pack(MAGIA, falso, m, crc) + b[16:])

    def test_json_grande(self):
        self.s['relleno'] = 'x' * LIMITE
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_exportacion_integrada(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            entrada = d / 'fuente'
            entrada.mkdir()
            (entrada / 'ejemplo.json').write_bytes(FIXTURE.read_bytes())
            idx = {'version': 1, 'tamano_m': 250,
                   'sectores': [{'id': 'ejemplo', 'url': 'ejemplo.json',
                                 'x': 125, 'z': 125, 'dependencias': []}]}
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            salida = d / 'resultado'
            indice = exportar(entrada, salida)
            item = indice['sectores'][0]
            raw = (salida / item['url']).read_bytes()
            blob = (salida / item['url_binaria']).read_bytes()
            self.assertEqual(raw, json_canonico(self.s))
            self.assertEqual(desempaquetar(blob), self.s)
            self.assertEqual(item['bytes_json'], len(raw))
            self.assertEqual(item['bytes_binarios'], len(blob))
            print(f'FIXTURE: JSON={len(raw)} bytes, RCS1={len(blob)} bytes')
            self.assertEqual((entrada / 'ejemplo.json').read_bytes(), FIXTURE.read_bytes())
            with self.assertRaises(ValueError):
                exportar(entrada, salida)
            idx['sectores'][0]['dependencias'] = ['ausente']
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            with self.assertRaises(ValueError):
                exportar(entrada, d / 'invalido')
            self.assertFalse((d / 'invalido').exists())

    def test_exportacion_rechaza_geometria(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            fuente = d / 'fuente'
            fuente.mkdir()
            self.s['tramos'][0]['ancho_m'] = 50
            (fuente / 'ejemplo.json').write_bytes(json_canonico(self.s))
            with self.assertRaisesRegex(ValueError, 'geometría rechazada'):
                exportar(fuente, d / 'salida')
            self.assertFalse((d / 'salida').exists())


if __name__ == '__main__':
    unittest.main()
````

## 11. Relevo directo a Codex — encargo del autor

Codex: toma este documento como índice único y los commits enlazados como fuente de verdad. El autor solicita que **pulas, mejores y agregues el trabajo de Eón** a la versión de desarrollo, no que lo copies ciegamente ni sustituyas el trabajo de otros agentes. Continúa sobre el plan R1–R14 y la sección F de RELEVOS. Antes de programar, revisa PR #4/#5 de Run City y PR #42/#43 de Motor City, compara sus diffs, ramas y CI y coordina con Claude A. No unir a main sin su aprobación; no forzar push ni borrar autoría.

Orden de trabajo:
1. Reconciliar PR #42 y #43: tomar cancelación por token, validación de esquema, descarga acotada, timeout y recorrido de prueba de #43; conservar la capacidad de reportar faltantes requeridos y avisar al expulsar sectores de #42, los perfiles explícitos a pie y sus pruebas. Unificar baseURL/baseUrl en una API compatible. Evaluar reintentos con backoff, caída fatal, limpieza y límites reales de bytes y recursos. Evitar duplicar workflows y pruebas.
2. Auditar X-0: conservar validador de #5 y editor de #4; probar límites, conectividad, cruces a distinto nivel, geometría paralela, dependencias conservadoras y escalabilidad. Recibir G-0 y convertir el mapa aprobado de Orbe; no usar fixture como mapa final.
3. Pulir X-2: revisar RCS1, implementar lector acotado en Worker del motor y fallback JSON sin librerías nuevas de juego; verificar CRC, tamaño, UTF-8, errores y compatibilidad. Medir compresión, CPU y memoria; preferir JSON si el binario no beneficia. Agregar DEM real de fuente trazable, nodata, costuras compartidas, alturas de objetos y partición de sectores; mantener <=200.000 B. Validar los sectores y la dependencia del índice, no inventar geometría.
4. Mejorar X-3/X-4/X-5: integrar carga y física en la escena de Orbe a paso fijo 60 Hz, medir 0 visibles pendientes a los 2 s a 30 km/h en recorrido real, FPS y memoria, y comprobar cámara, colisiones, vuelo, manejo individual y transporte guiado. Usar Playwright con entradas reales, esperar por estado, no teletransportar. Distinguir tests de módulo sintético de métricas del juego.
5. X-1: cuando la fase F3 lo permita, preparar red del Valle con fuentes abiertas y confianza, cotejar 20 puntos contra OSM. X-6: PWA y APK cuando exista una escena estable, probar instalación y modo avión, sin llaves en repositorio.
6. Actualizar este mismo documento con cada decisión, diff, autoría, commit, evidencia CI, medición, riesgo y lo pendiente. Publicar por PR y dejar aviso en coord/buzon/. El integrador exporta motor/ mediante traer-motor.mjs; nadie modifica la copia a mano. Conservar el código y las pruebas que aporten valor y eliminar duplicaciones solo mediante revisión.

Criterio de cierre: integración demostrada con un recorrido de Orbe jugable, sin regresión de contratos, sin falsa afirmación de rendimiento Android, y PR con CI verde y evidencia reproducible.

**Firmado documentalmente: Eón — asistencia técnica de ChatGPT, 28-nov-2026.** Esta firma atribuye el informe, no certifica criptográficamente los commits.


## 12. Quinta entrega — relevo y liderazgo técnico ChatGPT

**Decisión expresa del autor, 28-nov-2026:** Codex agotó su uso. Eón asume las tareas pendientes de Codex y las propias de ChatGPT, desarrolla, audita, mejora y agrega ambos trabajos. El encargo del capítulo 11 queda como antecedente histórico; no se espera que Codex ejecute nada. No implica sustituir a Claude A/B, Antigravity u otros responsables de integración, diseño de Orbe y narrativa. El autor y el integrador conservan las decisiones de publicación; no tocar main ni motor/ exportado.

### 12.1. Consolidación de ramas y autoría

Antes de editar se verificaron las cabezas Run City PR #4 (9d4f66b) y #5 (f413ac4), Motor City PR #42 (f2b4136) y #43 (6ad7aba). Se incorporan los dos padres del motor en [5350c6c](https://github.com/juanfeliperico369-stack/motorcity/commit/5350c6c8c4bd334805e308094eb09d6eeea58bef): historia de Eón y trabajo concurrente de Codex, sin push forzado. El árbol de trabajo toma la implementación avanzada de #43 y agrega las características propias que faltaban. Los antiguos bancos y documentación de #42 permanecen accesibles en f2b4136 y en anexos anteriores; no se duplican implementaciones ejecutables. [PR #42](https://github.com/juanfeliperico369-stack/motorcity/pull/42) queda apilado sobre la rama de [PR #43](https://github.com/juanfeliperico369-stack/motorcity/pull/43); al verificar, la comparación muestra la rama de #42 adelantada y sin atraso sobre #43, mergeable. El orden recomendado es revisión #43 y luego #42 (si el integrador usa squash, revisar nuevamente la base y el diff). No se han unido los PR a main.

| Commit | Cambio de esta entrega |
|---|---|
| [5350c6c](https://github.com/juanfeliperico369-stack/motorcity/commit/5350c6c8c4bd334805e308094eb09d6eeea58bef) | Reconciliación de carga/física, telemetría, perfiles y RCS1 optativo. |
| [24a8d40](https://github.com/juanfeliperico369-stack/motorcity/commit/24a8d40431a598cd87739ab5de5c03b1d3251a14) | Grafo de carrera por ciclorruta, prueba y banco de fallback por URL propia. |
| [4003fe4](https://github.com/juanfeliperico369-stack/motorcity/commit/4003fe435f3b082998cd75588f0f77494d662052) | Extremos exactos y protección de adyacencia parcial. |
| [b307e54](https://github.com/juanfeliperico369-stack/motorcity/commit/b307e54ba43a90362592daed5a5c38d81510a3dc) | Conserva cobertura HTTP 503, deduplicación, JSON e ID inválidos y expansión en navegador. |
| Este commit de Run City | Registro único, actualización de relevos y código de referencia. |

### 12.2. Arquitectura reconciliada

El cargador conserva timeout, tokens y cancelación de obsoletos, reintentos limitados, validación de esquema, prioridad por rumbo y dependencias directas. Agrega baseUrl como alias de baseURL, estado() con faltantes requeridos, colas, caché, bytes de transferencia de entradas residentes, formato, fallo fatal y hasta 16 errores de callbacks. Los callbacks alCargar/alExpulsar/alError no deben reentrar en el cargador; se aíslan excepciones. alExpulsar permite liberar mallas cuando el sector se elimina o se cierra el cargador. Se mantiene el límite de cantidad de sectores y se prohíbe expulsar un deseado para incorporar otro deseado; una violación se reporta como fatal. Los bytes reportados no equivalen a memoria de objetos, GPU ni heap.

RCS1: se usa la url_binaria del índice de Run City solo al activar preferirBinario:true y si el Worker ofrece DecompressionStream y Blob.stream. De lo contrario, se conserva JSON. El lector comprueba 200.000 B de entrada y salida, cabecera LE, trailer gzip, longitud y CRC; descarga y descompresión se hacen en Worker. Si un binario seleccionado es inválido, se reporta error; no se oculta sustituyéndolo por JSON. No se garantiza identidad con todos los rechazos de Python (ej. concatenación de miembros gzip); estudiar con corpus cruzado Python/JS. No confundir fallback de compresión con compatibilidad de módulos/Worker de módulo en Android 7.

La física preserva los 17 multiplicadores originales (foot incluido para carrera), corrige el cálculo de distancia cuando se alcanza la meta antes del fin del paso y conserva recorrido tridimensional por longitud de arco de Codex para futuras vías guiadas. Los perfiles de mundo abierto caminan a 3,5 m/s, corren a 7 m/s y pedalean a 11 m/s. El cambio de modalidad acota velocidad sin modificar posición. Pendiente inercia de transición, conducción individual, colisiones, vuelo, estaciones, catenaria y horarios.

### 12.3. Grafo de carrera sobre la misma ciclorruta

Nuevo módulo puro motor-v6/src/fisica/red-ciclo.js: construye nodos y tramos bidireccionales del contrato v1, recorre polilíneas por distancia horizontal, interpola altura de extremos y calcula rumbo, pendiente firmada, ancho y carriles según parámetro de diseño (1 m de ancho nominal). proyectarCiclo retorna candidato dentro del semiancho, origen sin modificar y sentido por rumbo; no teletransporta. avanzarCiclo consume como máximo un tramo y devuelve restante_m para gestionar cruces y bifurcaciones: 'cruce' sin permiso de tráfico, 'bifurcacion' sin elección, 'sin_datos' ante adyacencia no confirmada, 'transicion' al elegir rama, 'fin' cuando se sabe que termina. Los extremos toman exactamente las coordenadas y alturas del nodo. Un conjunto parcial no se trata como final de mundo; solo declarar nodosCompletos si el integrador verificó sus conexiones. Una rama conocida puede elegirse expresamente. Esta base no incluye controles, offset lateral continuo, señales reales, altura DEM intermedia, cámara, objetos ni UI; debe integrarse manteniendo la posición del jugador y la transición de 0,8 s. No es una escena jugable.

### 12.4. Evidencias y límites

[CI 46118783192](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46118783192) de 5350c6c: **éxito** en componentes, recorrido continuo con Worker y banco binario. Log del job 140898435484:
- Recorrido sintético HTTP local: distancia 258,3516667 m, 30 km/h, 1.862 cuadros del banco, sectores visibles s0 y s1, 3 episodios pendientes, demora máxima 83,4 ms, caché máxima 3, solicitudes simultáneas 2, errores [].
- Se aprueba el umbral de 2 s en ese banco sintético, no en una escena ni en Orbe.
- Worker real con RCS1/JSON/fallback, CRC, truncado, límite y CPU 4× aprobado. El recorrido continuo y el banco CPU 4× son pruebas separadas: no atribuir los 83,4 ms al banco con CPU ralentizada.
- [CI 46118881560](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46118881560) del commit 4003fe4: éxito confirmado de componentes (incluye grafo, extremos exactos y datos parciales), recorrido 258,464 m, demora máxima 83,4 ms y banco RCS1/fallback CPU 4×. Éxito confirmado de la CI del último código b307e54, incluido el banco ampliado de errores HTTP/JSON y deduplicación. [CI 46118910003](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46118910003).
- Run City RCS1 Python: 9/9 y 583 B → 295 B en fixture ([CI 46118566867](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46118566867)).
- FPS reales, 150 MB, arranque 5 s, Android 7, modo avión y APK siguen sin medición. No interpretar cuadros del banco como FPS de una escena.

### 12.5. Siguiente ciclo — plan del responsable técnico

| Prioridad | Acción | Criterio de aceptación |
|---|---|---|
| P0 | Confirmar CI del último commit; resolver diferencias de ramas y revisión del integrador | #43 y #42 coherentes, pruebas del Worker y grafo verdes, sin regresión 5.x. |
| P1 | Construir adaptador de escena 3D de sectores (mallas por lotes, IDs globales, alta/baja de mallas, terreno) | Recorrido con límites observables de mallas/memoria, sin huecos ni dobles objetos, exportación reproducible. |
| P1 | Integrar grafo de carrera con entrada/salida y modo de jugador | Cruces reales, señales, elección de ramas, carril sin teletransporte, salida en misma posición, transición ~0,8 s. |
| P1 | Robustecer X-2: corpus Python/JS, continuidad DEM, validación de índice, mediciones | RCS1 optativo, equivalencia comprobada, sectores ≤200.000 B, bordes sin costuras, fuentes explícitas. |
| P2 | Física de vehículos y transporte guiado; rendimiento y compatibilidad | Pruebas a paso fijo, controles reales, colisiones, cámara, pausa y sonido; 30 FPS, ≤150 MB, ≤5 s y 2 s a 30 km/h en escena real. |
| P3 | X-1 y X-6 en fase correspondiente | 20 cotejos OSM con procedencia y confianza; las 3 APK instalan y abren en modo avión. |

Dependencias: sigue faltando mapa G-0 aprobado en las ramas inspeccionadas; no se inventa Orbe ni DEM. Coordinar con diseño y Claude B para integrar F1, con Claude A para exportar el motor, y reservar Valle F3. Cada nuevo paso debe incluir código, pruebas, evidencia medible, PR, bitácora y aviso al buzón. Mantener este documento único y preservar atribuciones. No prometer trabajo en segundo plano: cada entrega se valida antes de declarar terminada.

### 12.6. Inventario de fuentes y anexo de código vigente

Los siguientes archivos corresponden a la cabeza integrada b307e54. Son fuente de verdad en GitHub; la copia textual se conserva para revisión y relevo. El recorrido 3D es aporte original de Codex, el cargador/Worker y arcade son derivados de ambas implementaciones; el grafo y nuevos bancos son aportes de esta entrega.

#### motor-v6/src/sectores.js

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/src/sectores.js) — blob d35f7ef8356a4369343df114f181215dd47e77d9.

````javascript
/* Carga por cercanía. Catálogo {id,url,x,z}, centro en metros. Para formato v1
 * de Run City: x=origen[0]+tamano_m/2, z=origen[1]+tamano_m/2.
 * El juego decide visibilidad y crea/descarta mallas. La caché limita cantidad;
 * cada respuesta JSON tiene como máximo 200.000 bytes antes del parseo. */
export class CargadorSectores {
  constructor({ catalogo, tope = 32, concurrencia = 2, timeoutMs = 8000, reintentos = 1, baseUrl, baseURL = baseUrl ?? globalThis.document?.baseURI, preferirBinario = false, trabajador, alCargar = () => {}, alError = () => {}, alExpulsar = () => {} }) {
    if (!Number.isInteger(tope) || tope < 1 || !Number.isInteger(concurrencia) || concurrencia < 1 || !Number.isFinite(timeoutMs) || timeoutMs <= 0 || !Number.isInteger(reintentos) || reintentos < 0) throw new RangeError('Límites inválidos');
    this.catalogo = new Map();
    for (const s of catalogo) {
      if (this.catalogo.has(s.id) || typeof s.id !== 'string' || !s.id || typeof s.url !== 'string' || !s.url || !Number.isFinite(s.x) || !Number.isFinite(s.z)) throw new TypeError('Catálogo inválido');
      if (s.dependencias !== undefined && (!Array.isArray(s.dependencias) || !s.dependencias.every(id => typeof id === 'string' && id))) throw new TypeError('Dependencias inválidas');
      let url, urlBinaria;
      try { url = new URL(s.url, baseURL).href; if (s.url_binaria) urlBinaria = new URL(s.url_binaria, baseURL).href; } catch { throw new TypeError(`URL inválida para ${s.id}`); }
      this.catalogo.set(s.id, { ...s, url, urlBinaria, dependencias: [...new Set(s.dependencias || [])] });
    }
    for (const s of this.catalogo.values()) for (const id of s.dependencias) if (!this.catalogo.has(id)) throw new RangeError(`Dependencia desconocida: ${id}`);
    Object.assign(this, { tope, concurrencia, timeoutMs, reintentos, preferirBinario, alCargar, alError, alExpulsar });
    this.cache = new Map(); this.pesos = new Map(); this.requeridos = new Set(); this.erroresCallbacks = []; this.pendientes = new Map(); this.cola = []; this.deseados = new Set(); this.intentos = new Map(); this.fallidos = new Set(); this.secuencia = 0; this.cerrado = false; this.fatal = null;
    this.trabajador = trabajador || new Worker(new URL('./mundo/trabajador-sectores.js', import.meta.url), { type: 'module' });
    this.recibir = e => this._recibir(e.data);
    this.errorTrabajador = e => this._fatal(e.message || 'Falló el trabajador de sectores');
    this.trabajador.addEventListener('message', this.recibir);
    this.trabajador.addEventListener('error', this.errorTrabajador);
    this.trabajador.addEventListener('messageerror', this.errorTrabajador);
  }
  actualizar({ x, z, rumbo = 0, visibles = [], radio = 500 }) {
    if (this.cerrado || this.fatal) throw new Error(this.fatal || 'Cargador cerrado');
    if (![x, z, rumbo, radio].every(Number.isFinite) || radio < 0) throw new RangeError('Posición o radio inválido');
    const vista = new Set(visibles);
    for (const id of vista) if (!this.catalogo.has(id)) throw new RangeError(`Sector desconocido: ${id}`);
    // El índice contiene todos los propietarios y nodos necesarios por celda.
    // Sus dependencias son directas: recorrerlas de nuevo extendería la carga
    // por toda la red vial aunque solo una celda esté visible.
    const directas = (id, elegidos) => {
      const nuevos = new Set();
      for (const actual of [id, ...this.catalogo.get(id).dependencias]) if (!elegidos.has(actual)) nuevos.add(actual);
      return nuevos;
    };
    const elegidos = new Set();
    for (const id of vista) for (const dependencia of directas(id, elegidos)) elegidos.add(dependencia);
    if (elegidos.size > this.tope) throw new RangeError('La caché no alcanza para los sectores visibles y sus dependencias');
    const obligatorios = new Set(elegidos);
    const candidatos = [...this.catalogo.values()].map(s => {
      const dx = s.x - x, dz = s.z - z, distancia = Math.hypot(dx, dz);
      return { s, distancia, prioridad: distancia - (dx * Math.sin(rumbo) + dz * Math.cos(rumbo)) * .35 };
    }).filter(c => elegidos.has(c.s.id) || c.distancia <= radio)
      .sort((a, b) => Number(vista.has(b.s.id)) - Number(vista.has(a.s.id)) || Number(elegidos.has(b.s.id)) - Number(elegidos.has(a.s.id)) || a.prioridad - b.prioridad || a.s.id.localeCompare(b.s.id));
    // Cada candidato adicional se incorpora con todas sus dependencias, o se omite.
    for (const { s } of candidatos) {
      if (elegidos.has(s.id)) continue;
      const nuevos = directas(s.id, elegidos);
      if (elegidos.size + nuevos.size <= this.tope) for (const id of nuevos) elegidos.add(id);
    }
    // Las dependencias directas visibles preceden a la precarga, incluso fuera del radio.
    const ordenados = [...vista, ...[...obligatorios].filter(id => !vista.has(id))];
    for (const { s } of candidatos) if (elegidos.has(s.id) && !obligatorios.has(s.id)) ordenados.push(s.id);
    for (const id of elegidos) if (!ordenados.includes(id)) ordenados.push(id);
    const seleccionados = ordenados.map(id => this.catalogo.get(id));
    this.requeridos = obligatorios; this.deseados = elegidos;
    for (const id of this.intentos.keys()) if (!this.deseados.has(id)) { this.intentos.delete(id); this.fallidos.delete(id); }
    for (const [id, p] of this.pendientes) if (!this.deseados.has(id)) this._cancelar(id, p);
    for (const s of seleccionados) if (this.cache.has(s.id)) { const v = this.cache.get(s.id); this.cache.delete(s.id); this.cache.set(s.id, v); }
    this.cola = seleccionados.filter(s => !this.cache.has(s.id) && !this.pendientes.has(s.id) && !this.fallidos.has(s.id));
    this._despachar();
  }
  _cancelar(id, p) {
    clearTimeout(p.timer); this.pendientes.delete(id);
    this.trabajador.postMessage({ tipo: 'cancelar', token: p.token });
  }
  _despachar() {
    while (!this.cerrado && !this.fatal && this.pendientes.size < this.concurrencia && this.cola.length) {
      const s = this.cola.shift(), token = ++this.secuencia;
      this.intentos.set(s.id, (this.intentos.get(s.id) || 0) + 1);
      const timer = setTimeout(() => this._terminar(s.id, token, null, 'Tiempo de espera agotado'), this.timeoutMs);
      this.pendientes.set(s.id, { token, timer });
      try { this.trabajador.postMessage({ tipo: 'cargar', id: s.id, url: s.url, urlBinaria: this.preferirBinario ? s.urlBinaria : undefined, token }); }
      catch (e) { this._fatal(`No se pudo enviar al trabajador: ${e.message}`); }
    }
  }
  _recibir(data) {
    if (!data || typeof data !== 'object') return;
    const { id, token, sector, error, bytes, formato } = data;
    if (!error && (!sector || sector.id !== id || !Number.isInteger(bytes) || bytes < 0 || bytes > 200000)) return this._terminar(id, token, null, 'Respuesta inválida del trabajador');
    this._terminar(id, token, sector, error, bytes, formato);
  }
  _terminar(id, token, sector, error, bytes, formato) {
    const p = this.pendientes.get(id);
    if (!p || p.token !== token || this.cerrado || this.fatal) return;
    if (error) this._cancelar(id, p); else { clearTimeout(p.timer); this.pendientes.delete(id); }
    if (!this.deseados.has(id)) return this._despachar();
    if (error) {
      if (this.intentos.get(id) <= this.reintentos) this.cola.unshift(this.catalogo.get(id));
      else { this.fallidos.add(id); try { this._avisar('alError', id, error); } finally { this._despachar(); } return; }
    } else {
      this.intentos.delete(id);
      if (!this.cache.has(id) && this.cache.size >= this.tope) {
        const expulsar = [...this.cache.keys()].find(clave => !this.deseados.has(clave));
        if (expulsar === undefined) { this._fatal('Invariante de caché violada'); return; }
        this._expulsar(expulsar);
      }
      this.cache.delete(id); this.cache.set(id, sector);
      this.pesos.set(id, { bytes, formato: formato || 'json' });
      try { this._avisar('alCargar', id, sector); } finally { this._despachar(); } return;
    }
    this._despachar();
  }
  _fatal(error) {
    if (this.fatal || this.cerrado) return;
    this.fatal = `Trabajador de sectores: ${error}`;
    const ids = new Set([...this.pendientes.keys(), ...this.cola.map(s => s.id)]);
    for (const p of this.pendientes.values()) clearTimeout(p.timer);
    this.pendientes.clear(); this.cola = [];
    this.trabajador.terminate();
    for (const id of ids) this._avisar('alError', id, this.fatal);
  }
  _avisar(nombre, ...args) {
    try { this[nombre](...args); } catch (e) {
      this.erroresCallbacks.push({ callback: nombre, id: args[0], error: String(e.message || e) });
      if (this.erroresCallbacks.length > 16) this.erroresCallbacks.shift();
    }
  }
  _expulsar(id) {
    const sector = this.cache.get(id);
    this.cache.delete(id); this.pesos.delete(id);
    this._avisar('alExpulsar', id, sector);
  }
  estado() {
    return {
      requeridos: this.requeridos.size,
      faltantes: [...this.requeridos].filter(id => !this.cache.has(id)),
      pendientes: this.pendientes.size, cola: this.cola.length, cache: this.cache.size,
      bytesDescargadosCache: [...this.pesos.values()].reduce((n, p) => n + p.bytes, 0),
      formatos: Object.fromEntries([...this.pesos].map(([id,p]) => [id,p.formato])),
      fallos: [...this.fallidos], fatal: this.fatal, erroresCallbacks: this.erroresCallbacks.map(e => ({...e}))
    };
  }
  obtener(id) { if (!this.cache.has(id)) return undefined; const v = this.cache.get(id); this.cache.delete(id); this.cache.set(id, v); return v; }
  cerrar() {
    if (this.cerrado) return;
    this.cerrado = true; this.cola = [];
    for (const p of this.pendientes.values()) clearTimeout(p.timer);
    this.pendientes.clear();
    for (const id of [...this.cache.keys()]) this._expulsar(id);
    this.requeridos.clear(); this.deseados.clear(); this.intentos.clear(); this.fallidos.clear();
    this.trabajador.removeEventListener('message', this.recibir);
    this.trabajador.removeEventListener('error', this.errorTrabajador);
    this.trabajador.removeEventListener('messageerror', this.errorTrabajador);
    this.trabajador.terminate();
  }
}
````

#### motor-v6/src/mundo/trabajador-sectores.js

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/src/mundo/trabajador-sectores.js) — blob 9f05a81d06bf5b2f8a39e8b26f4667953efed734.

````javascript
/* Descarga acotada y parseo fuera del hilo de dibujo. Una petición lleva un
 * identificador único: cancelar una no afecta otras descargas del trabajador. */
const activos = new Map();
const LIMITE = 200000;
const punto = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const nombre = v => typeof v === 'string' && v.length > 0;
function validar(s, id) {
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.id !== id || s.version !== 1 || s.unidad !== 'm' ||
      !punto(s.origen) || !Number.isFinite(s.tamano_m) || s.tamano_m < 250 || s.tamano_m > 500 ||
      !Array.isArray(s.nodos) || !Array.isArray(s.tramos) || !Array.isArray(s.objetos)) throw new Error('Cabecera de sector inválida');
  if (!s.nodos.every(n => n && nombre(n.id) && punto(n.posicion) && Number.isFinite(n.altura_m) && ['ninguno', 'semaforo', 'cebra', 'prioridad'].includes(n.cruce)) ||
      !s.tramos.every(t => t && nombre(t.id) && ['vial', 'ciclovia'].includes(t.red) && nombre(t.desde) && nombre(t.hasta) && Number.isFinite(t.ancho_m) && t.ancho_m > 0 && Number.isFinite(t.pendiente) && Number.isInteger(t.nivel) && Array.isArray(t.puntos) && t.puntos.length >= 2 && t.puntos.every(punto)) ||
      !s.objetos.every(o => o && nombre(o.id) && Array.isArray(o.huella) && o.huella.length >= 3 && o.huella.every(punto))) throw new Error('Contenido de sector inválido');
}
async function leer(respuesta, controller) {
  const longitud = respuesta.headers.get('content-length');
  if (longitud !== null && Number(longitud) > LIMITE) { controller.abort(); throw new Error('Sector supera 200 KB'); }
  if (!respuesta.body || !respuesta.body.getReader) {
    const bytes = await respuesta.arrayBuffer();
    if (bytes.byteLength > LIMITE) throw new Error('Sector supera 200 KB');
    return new Uint8Array(bytes);
  }
  const lector = respuesta.body.getReader(), partes = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await lector.read();
      if (done) break;
      total += value.byteLength;
      if (total > LIMITE) { controller.abort(); throw new Error('Sector supera 200 KB'); }
      partes.push(value);
    }
  } finally { lector.releaseLock(); }
  const bytes = new Uint8Array(total);
  let pos = 0; for (const parte of partes) { bytes.set(parte, pos); pos += parte.byteLength; }
  return bytes;
}
// RCS1: cabecera LE de 16 B, gzip y CRC32 del JSON. No se importa código
// ni se descomprime fuera del Worker; la salida se limita a la longitud declarada.
function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}
async function leerRCS1(bytes, controller) {
  if (bytes.length <= 16 || bytes.length > LIMITE || bytes[0] !== 82 || bytes[1] !== 67 || bytes[2] !== 83 || bytes[3] !== 49) throw new Error('Cabecera RCS1 inválida');
  const cab = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const n = cab.getUint32(4,true), m = cab.getUint32(8,true), crc = cab.getUint32(12,true);
  if (n < 1 || n > LIMITE || m !== bytes.length - 16 || m < 18) throw new Error('Longitudes RCS1 inválidas');
  if (cab.getUint32(bytes.length-8,true) !== crc || cab.getUint32(bytes.length-4,true) !== n) throw new Error('Trailer gzip RCS1 inválido');
  const lector = new Blob([bytes.subarray(16)]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  const raw = new Uint8Array(n); let pos = 0;
  const cancelar = () => { lector.cancel().catch(()=>{}); };
  controller.signal.addEventListener('abort', cancelar, {once:true});
  try {
    while (true) {
      if (controller.signal.aborted) throw new Error('Cancelado');
      const {done,value} = await lector.read();
      if (done) break;
      if (pos + value.byteLength > n) { await lector.cancel(); throw new Error('Expansión RCS1 excede límite declarado'); }
      raw.set(value,pos); pos += value.byteLength;
    }
    if (controller.signal.aborted) throw new Error('Cancelado');
  } finally {
    controller.signal.removeEventListener('abort',cancelar);
    lector.releaseLock();
  }
  if (pos !== n || crc32(raw) !== crc) throw new Error('Longitud o CRC RCS1 inválido');
  return raw;
}
self.addEventListener('message', async ({ data }) => {
  if (data.tipo === 'cancelar') { activos.get(data.token)?.abort(); return; }
  const { id, url, urlBinaria, token } = data;
  const controller = new AbortController(); activos.set(token, controller);
  try {
    const binario = !!urlBinaria && typeof DecompressionStream === 'function' && typeof Blob === 'function' && typeof Blob.prototype.stream === 'function';
    const respuesta = await fetch(binario ? urlBinaria : url, { signal: controller.signal });
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const bytes = await leer(respuesta, controller);
    const raw = binario ? await leerRCS1(bytes, controller) : bytes;
    const sector = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw));
    validar(sector, id);
    self.postMessage({ id, token, sector, bytes: bytes.byteLength, formato: binario ? 'RCS1' : 'json' });
  } catch (error) {
    if (!controller.signal.aborted) self.postMessage({ id, token, error: String(error.message || error) });
    else if (String(error.message).includes('200 KB')) self.postMessage({ id, token, error: String(error.message) });
  } finally { activos.delete(token); }
});
````

#### motor-v6/src/fisica/arcade.js

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/src/fisica/arcade.js) — blob 843988fdd4d87309819fc177ac2d54ee655bb620.

````javascript
/* Movimiento arcade en SI: metros, segundos y radianes. Valores de diseño,
 * no una simulación de fuerzas: plan Run City §12, calibrado a EnCicla
 * (BicicletasUno/src/js/25-vehiculos.js y 30-ride.js).
 * Cinemática uniforme: v = v0 + a·t; x = x0 + (v0+v)·t/2.
 * Véase OpenStax University Physics vol. 1, §3.4, Motion with Constant Acceleration.
 */
export const VELOCIDADES = Object.freeze({ caminar: 3.5, correr: 7, bici: 11 });
// RunRunZero/src/data.js VEH.spd; bici normalizada a su multiplicador 0.96.
export const MULTIPLICADORES = Object.freeze({ foot: .62, quad: .8, inline: .86, skate: .84, long: .88, scooter: .85, uni: .83, bike: .96, trike: .88, ebike: 1, escooter: .98, euc: 1, moped: 1.06, moto: 1.14, auto: 1.18, camion: 1.05, jetpack: 1.1 });
export function velocidadVehiculo(id) {
  if (!Object.prototype.hasOwnProperty.call(MULTIPLICADORES, id)) throw new RangeError(`Vehículo desconocido: ${id}`);
  return VELOCIDADES.bici * (MULTIPLICADORES[id] / MULTIPLICADORES.bike);
}
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
/** Actualiza un cuerpo plano; rumbo 0 avanza hacia +z. Mando [-1,1]. */
export function pasoArcade(estado, control, dt, { velocidadMax = 11, pie = false } = {}) {
  if (!Number.isFinite(dt) || dt < 0 || !Number.isFinite(velocidadMax) || velocidadMax <= 0) throw new RangeError('dt y velocidad máxima inválidos');
  const { x = 0, z = 0, velocidad = 0, rumbo = 0 } = estado;
  if (![x, z, velocidad, rumbo, control.avance ?? 0, control.giro ?? 0].every(Number.isFinite) || velocidad < 0 || velocidad > velocidadMax) throw new RangeError('Estado o mando inválido');
  const avance = limitar(control.avance ?? 0, 0, 1), giro = limitar(control.giro ?? 0, -1, 1);
  const objetivo = velocidadMax * avance;
  // Aceleración 1,8 s en ruedas, 0,25 s a pie; freno 0,7 s, rodar 1,35 s.
  const tiempo = control.freno ? .7 : avance === 0 ? 1.35 : pie ? .25 : 1.8;
  const meta = control.freno ? 0 : objetivo;
  const cambio = velocidadMax * dt / tiempo;
  const v = velocidad + limitar(meta - velocidad, -cambio, cambio);
  // 90° en 0,5 s a media velocidad; la respuesta se aplica en el primer paso.
  const rumboNuevo = rumbo + giro * Math.PI * dt;
  // Integrar por tramos: al alcanzar la meta se mantiene hasta terminar dt.
  const activo = Math.min(dt, Math.abs(meta - velocidad) * tiempo / velocidadMax);
  const distancia = (velocidad + v) * activo / 2 + v * (dt - activo);
  const angulo = (rumbo + rumboNuevo) / 2;
  return { ...estado, x: x + Math.sin(angulo) * distancia, z: z + Math.cos(angulo) * distancia, velocidad: v, rumbo: rumboNuevo };
}

/** Perfil del mundo abierto: foot conserva 0.62 en carrera, no para caminar. */
export function perfilArcade(id, { correr = false } = {}) {
  return id === 'foot' ? { velocidadMax: correr ? VELOCIDADES.correr : VELOCIDADES.caminar, pie: true } : { velocidadMax: velocidadVehiculo(id), pie: false };
}
/** Transición inicial de modalidad: conserva posición y rumbo, acota velocidad. */
export function adaptarVelocidad(estado, perfil) {
  if (!Number.isFinite(estado.velocidad) || estado.velocidad < 0 || !Number.isFinite(perfil.velocidadMax) || perfil.velocidadMax <= 0) throw new RangeError('Estado o perfil inválido');
  return { ...estado, velocidad: Math.min(estado.velocidad, perfil.velocidadMax) };
}
````

#### motor-v6/src/fisica/recorrido.js

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/src/fisica/recorrido.js) — blob aba9a84f5bdec139e61a45388343091cc0e77597.

````javascript
/* Trayectoria poligonal 3D en metros. Interpolación lineal por longitud de
 * arco: OpenStax, University Physics vol. 1, §2.3 (vectores y componentes).
 * Es una guía geométrica, no simula tracción, estaciones ni catenaria. */
export function crearRecorrido(puntos) {
  if (!Array.isArray(puntos) || puntos.length < 2) throw new RangeError('Se requieren al menos dos puntos');
  const copia = puntos.map(p => {
    if (!p || ![p.x, p.y, p.z].every(Number.isFinite)) throw new RangeError('Punto inválido');
    return Object.freeze({ x: p.x, y: p.y, z: p.z });
  });
  const tramos = []; let longitud = 0;
  for (let i = 1; i < copia.length; i++) {
    const a = copia[i - 1], b = copia[i];
    const largo = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    if (!Number.isFinite(largo) || largo === 0 || !Number.isFinite(longitud + largo)) throw new RangeError('Tramo inválido');
    tramos.push(Object.freeze({ a, b, inicio: longitud, largo })); longitud += largo;
  }
  return Object.freeze({ longitud, tramos: Object.freeze(tramos) });
}

/** s en metros desde el inicio; velocidad firmada en m/s y dt en segundos.
 * Se detiene en los extremos, sin extrapolar ni invertir automáticamente. */
export function avanzarRecorrido(recorrido, s, velocidad, dt) {
  if (!recorrido || !Array.isArray(recorrido.tramos) || !recorrido.tramos.length || !Number.isFinite(recorrido.longitud) || recorrido.longitud <= 0 ||
      ![s, velocidad, dt].every(Number.isFinite) || s < 0 || s > recorrido.longitud || dt < 0) throw new RangeError('Recorrido o movimiento inválido');
  const nueva = Math.max(0, Math.min(recorrido.longitud, s + velocidad * dt));
  const tramo = recorrido.tramos.find(t => nueva < t.inicio + t.largo) ?? recorrido.tramos.at(-1);
  const u = (nueva - tramo.inicio) / tramo.largo;
  const { a, b } = tramo;
  return { s: nueva, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u,
    extremo: nueva === 0 || nueva === recorrido.longitud };
}
````

#### motor-v6/src/fisica/red-ciclo.js

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/src/fisica/red-ciclo.js) — blob 9253310530ecf9f7daa7af967a46dcbc51c2964f.

````javascript
/* Grafo de carrera sobre polilíneas de sectores v1; metros y radianes.
 * Modelo geométrico de centro de vía, sin tráfico, mallas ni control lateral.
 * Longitud horizontal por componentes de vector: OpenStax University Physics 1 §2.3.
 */
const cruces = new Set(['ninguno','semaforo','cebra','prioridad']);
const punto = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const idValido = id => typeof id === 'string' && id.length > 0;
const mismos = (a,b) => a[0] === b[0] && a[1] === b[1];
const acotar = (v,a,b) => Math.min(b,Math.max(a,v));
export function crearRedCiclo(sectores, { completo = false, nodosCompletos = [] } = {}) {
  const nodos = new Map(), tramos = new Map(), conexiones = new Map();
  for (const sector of sectores) for (const n of sector.nodos) {
    if (!idValido(n.id) || !punto(n.posicion) || !Number.isFinite(n.altura_m) || !cruces.has(n.cruce) || nodos.has(n.id)) throw new RangeError('Nodo inválido o repetido');
    nodos.set(n.id, {...n,posicion:[...n.posicion]}); conexiones.set(n.id,[]);
  }
  const ausentes = [], vistos = new Set(), incompletos = new Set();
  const confirmados = new Set(nodosCompletos);
  for (const id of confirmados) if (!nodos.has(id)) throw new RangeError('Nodo completo desconocido');
  for (const sector of sectores) for (const t of sector.tramos) {
    if (t.red !== 'ciclovia') continue;
    if (!idValido(t.id) || vistos.has(t.id) || !Array.isArray(t.puntos) || t.puntos.length < 2 || !t.puntos.every(punto) || !Number.isFinite(t.ancho_m) || t.ancho_m <= 0 || !Number.isFinite(t.pendiente) || !Number.isInteger(t.nivel)) throw new RangeError('Tramo inválido o repetido');
    vistos.add(t.id);
    const a=nodos.get(t.desde), b=nodos.get(t.hasta);
    if (!a || !b) { ausentes.push(t.id); if(a)incompletos.add(a.id); if(b)incompletos.add(b.id); continue; }
    if (!mismos(a.posicion,t.puntos[0]) || !mismos(b.posicion,t.puntos.at(-1))) throw new RangeError('Extremos no coinciden con nodos');
    const puntos=t.puntos.map(p=>[...p]), segmentos=[];let largo=0;
    for(let i=1;i<puntos.length;i++){
      const a=puntos[i-1],b=puntos[i],dx=b[0]-a[0],dz=b[1]-a[1],m=Math.hypot(dx,dz);
      if(!Number.isFinite(m)||m<=0||!Number.isFinite(largo+m))throw new RangeError('Segmento degenerado');
      segmentos.push({a,b,dx:dx/m,dz:dz/m,inicio:largo,largo:m});largo+=m;
    }
    const tramo={...t,puntos,segmentos,largo};
    tramos.set(t.id,tramo);
    conexiones.get(t.desde).push({tramo:t.id,sentido:1});
    conexiones.get(t.hasta).push({tramo:t.id,sentido:-1});
  }
  if(completo && ausentes.length)throw new RangeError('Red completa con extremos ausentes');
  for(const id of confirmados) if(incompletos.has(id))throw new RangeError('Nodo declarado completo con extremo ausente');
  for(const c of conexiones.values())c.sort((a,b)=>a.tramo.localeCompare(b.tramo)||a.sentido-b.sentido);
  return {nodos,tramos,conexiones,completo,ausentes,nodosCompletos:confirmados};
}
function tramoEstado(red,e){
  const t=red.tramos.get(e.tramo);
  if(!t || ![1,-1].includes(e.sentido) || !Number.isFinite(e.s) || e.s<0 || e.s>t.largo)throw new RangeError('Estado de carrera inválido');
  return t;
}
export function muestraCiclo(red,e,{anchoCarril=1}={}){
  if(!Number.isFinite(anchoCarril)||anchoCarril<=0)throw new RangeError('Ancho de carril inválido');
  const t=tramoEstado(red,e);
  const g=e.sentido===1?(t.segmentos.find(g=>e.s<g.inicio+g.largo)??t.segmentos.at(-1)):(t.segmentos.find(g=>e.s<=g.inicio+g.largo)??t.segmentos.at(-1));
  const u=acotar(e.s-g.inicio,0,g.largo), a=red.nodos.get(t.desde),b=red.nodos.get(t.hasta);
  const pos=e.s===0?a.posicion:e.s===t.largo?b.posicion:u===0?g.a:u===g.largo?g.b:[g.a[0]+u*g.dx,g.a[1]+u*g.dz];
  const y=e.s===0?a.altura_m:e.s===t.largo?b.altura_m:a.altura_m+(b.altura_m-a.altura_m)*e.s/t.largo;
  return {x:pos[0],z:pos[1],y,rumbo:Math.atan2(g.dx*e.sentido,g.dz*e.sentido),ancho_m:t.ancho_m,carriles:Math.max(1,Math.floor(t.ancho_m/anchoCarril)),pendiente:t.pendiente*e.sentido,nivel:t.nivel};
}
/** Candidato de entrada, sin modificar al jugador. Distancia hasta centro de vía.
 * Si hay puentes superpuestos, el consumidor debe pasar su nivel real.
 * El consumidor conserva origen y realiza transición lateral, no teletransporta.
 */
export function proyectarCiclo(red,{x,z,rumbo=0,nivel}){
  if(![x,z,rumbo].every(Number.isFinite))throw new RangeError('Posición inválida');
  let mejor=null;
  for(const t of red.tramos.values()){
    if(nivel!==undefined&&t.nivel!==nivel)continue;
    for(const g of t.segmentos){
      const u=acotar((x-g.a[0])*g.dx+(z-g.a[1])*g.dz,0,g.largo);
      const px=g.a[0]+u*g.dx,pz=g.a[1]+u*g.dz,d=Math.hypot(x-px,z-pz);
      if(d>t.ancho_m/2)continue;
      const alineacion=Math.sin(rumbo)*g.dx+Math.cos(rumbo)*g.dz;
      const candidato={tramo:t.id,s:g.inicio+u,sentido:alineacion<0?-1:1,distancia_m:d,origen:{x,z},alineacion:Math.abs(alineacion)};
      if(!mejor||d<mejor.distancia_m||(d===mejor.distancia_m&&(candidato.alineacion>mejor.alineacion||(candidato.alineacion===mejor.alineacion&&t.id.localeCompare(mejor.tramo)<0))))mejor=candidato;
    }
  }
  return mejor;
}
/** Un paso como máximo hasta el siguiente nodo. Devuelve distancia sobrante;
 * el integrador decide cuándo continuar. Nunca consume distancia durante espera.
 * pasoPermitido es autorización externa de tráfico; no simula semáforos.
 */
export function avanzarCiclo(red,e,metros,{rama,pasoPermitido=false}={}){
  if(!Number.isFinite(metros)||metros<0)throw new RangeError('Distancia inválida');
  const t=tramoEstado(red,e), extremo=e.sentido===1?t.largo:0;
  const d=Math.abs(extremo-e.s), recorrido=Math.min(metros,d);
  let estado={tramo:e.tramo,s:recorrido===d?extremo:e.s+e.sentido*recorrido,sentido:e.sentido};
  const restante_m=metros-recorrido;
  if(recorrido<d)return {estado,restante_m,evento:'avance',posicion:muestraCiclo(red,estado)};
  const nodo=red.nodos.get(e.sentido===1?t.hasta:t.desde);
  const opciones=red.conexiones.get(nodo.id).filter(r=>r.tramo!==t.id);
  const base={estado,restante_m,nodo:nodo.id,cruce:nodo.cruce,opciones,posicion:muestraCiclo(red,estado)};
  if(nodo.cruce!=='ninguno'&&!pasoPermitido)return {...base,evento:'cruce'};
  if(!red.completo && !red.nodosCompletos.has(nodo.id) && (rama===undefined || !opciones.some(o=>o.tramo===rama)))return {...base,evento:'sin_datos'};
  if(!opciones.length)return {...base,evento:'fin'};
  if(rama===undefined&&opciones.length>1)return {...base,evento:'bifurcacion'};
  const elegida=rama===undefined?opciones[0]:opciones.find(o=>o.tramo===rama);
  if(!elegida)throw new RangeError('Rama no conectada');
  const siguiente=red.tramos.get(elegida.tramo);
  estado={...elegida,s:elegida.sentido===1?0:siguiente.largo};
  return {...base,estado,posicion:muestraCiclo(red,estado),evento:'transicion'};
}
````

#### motor-v6/tests/relevo-sectores.mjs

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/tests/relevo-sectores.mjs) — blob 173c5d4b3334baa0a8d035469f595f39c0d65e51.

````javascript
import assert from 'node:assert/strict';
import { CargadorSectores } from '../src/sectores.js';
import { perfilArcade, adaptarVelocidad, pasoArcade, MULTIPLICADORES } from '../src/fisica/arcade.js';
class W {
  constructor(){this.eventos={};this.envios=[];}
  addEventListener(t,f){this.eventos[t]=f;}
  removeEventListener(t){delete this.eventos[t];}
  postMessage(m){this.envios.push(m);}
  terminate(){this.cerrado=true;}
  responder(id,bytes=100,formato='json'){const m=this.envios.filter(m=>m.tipo==='cargar'&&m.id===id).at(-1);this.eventos.message({data:{id,token:m.token,sector:{id},bytes,formato}});}
}
const w=new W(), expulsados=[];
const catalogo=[{id:'a',url:'a.json',url_binaria:'a.rcs',x:0,z:0,dependencias:['b']},{id:'b',url:'b.json',x:2000,z:0},{id:'c',url:'c.json',x:4000,z:0}];
const c=new CargadorSectores({catalogo,baseUrl:'https://example.test/datos/indice.json',preferirBinario:true,tope:2,concurrencia:1,trabajador:w,alExpulsar:id=>expulsados.push(id),alCargar:id=>{if(id==='a')throw Error('callback simulado');}});
try{
  c.actualizar({x:0,z:0,visibles:['a'],radio:0});
  assert.equal(w.envios[0].urlBinaria,'https://example.test/datos/a.rcs');
  assert.deepEqual(c.estado().faltantes,['a','b']);
  w.responder('a',50,'RCS1'); w.responder('b',100);
  assert.deepEqual(c.estado().faltantes,[]);
  assert.equal(c.estado().bytesDescargadosCache,150);
  assert.deepEqual(c.estado().formatos,{a:'RCS1',b:'json'});
  assert.equal(c.estado().erroresCallbacks.length,1);
  c.actualizar({x:4000,z:0,visibles:['c'],radio:0});w.responder('c',120);
  assert.equal(c.estado().cache,2);assert.equal(expulsados.length,1);
  assert.deepEqual(c.estado().faltantes,[]);
}finally{c.cerrar();}
assert.equal(c.estado().bytesDescargadosCache,0);assert.equal(expulsados.length,3);assert.ok(w.cerrado);
assert.equal(Object.keys(MULTIPLICADORES).length,17);
assert.deepEqual(perfilArcade('foot'),{velocidadMax:3.5,pie:true});
assert.deepEqual(perfilArcade('foot',{correr:true}),{velocidadMax:7,pie:true});
assert.deepEqual(perfilArcade('bike'),{velocidadMax:11,pie:false});
const original={x:2,z:3,rumbo:1,velocidad:11};
const pie=adaptarVelocidad(original,perfilArcade('foot'));
assert.deepEqual(pie,{x:2,z:3,rumbo:1,velocidad:3.5});
assert.equal(original.velocidad,11);
assert.doesNotThrow(()=>pasoArcade(pie,{avance:1},1/60,perfilArcade('foot')));
console.log('OK: perfiles, alias URL, faltantes, contabilidad de bytes de transferencia, callbacks y cierre');
````

#### motor-v6/tests/red-ciclo.mjs

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/tests/red-ciclo.mjs) — blob 915d9da18cbc4a672589d8b061e24be566c95d69.

````javascript
import assert from 'node:assert/strict';
import { crearRedCiclo, muestraCiclo, proyectarCiclo, avanzarCiclo } from '../src/fisica/red-ciclo.js';
const nodo=(id,x,z,h=0,cruce='ninguno')=>({id,posicion:[x,z],altura_m:h,cruce});
const tramo=(id,desde,hasta,puntos,ancho_m=2,pendiente=0,nivel=0)=>({id,desde,hasta,puntos,ancho_m,pendiente,nivel,red:'ciclovia'});
const datos=[{nodos:[nodo('a',0,0),nodo('b',10,10,2,'semaforo'),nodo('c',20,10,2),nodo('d',10,20,2)],tramos:[tramo('ab','a','b',[[0,0],[10,0],[10,10]],2,.1),tramo('bc','b','c',[[10,10],[20,10]],3),tramo('bd','b','d',[[10,10],[10,20]],1.5)]}];
const red=crearRedCiclo(datos,{completo:true});
assert.equal(red.tramos.get('ab').largo,20);
assert.deepEqual(muestraCiclo(red,{tramo:'ab',s:5,sentido:1}),{x:5,z:0,y:.5,rumbo:Math.PI/2,ancho_m:2,carriles:2,pendiente:.1,nivel:0});
assert.equal(muestraCiclo(red,{tramo:'ab',s:15,sentido:-1}).pendiente,-.1);
assert.equal(muestraCiclo(red,{tramo:'ab',s:10,sentido:-1}).rumbo,-Math.PI/2);
const entrada=proyectarCiclo(red,{x:5,z:.5,rumbo:-Math.PI/2,nivel:0});
assert.equal(entrada.tramo,'ab');assert.equal(entrada.sentido,-1);assert.deepEqual(entrada.origen,{x:5,z:.5});assert.equal(entrada.distancia_m,.5);
assert.equal(proyectarCiclo(red,{x:5,z:3}),null);
assert.equal(proyectarCiclo(red,{x:5,z:0,nivel:1}),null);
const inicio={tramo:'ab',s:19,sentido:1};
const cruce=avanzarCiclo(red,inicio,3);
assert.equal(cruce.evento,'cruce');assert.equal(cruce.restante_m,2);assert.equal(cruce.posicion.x,10);assert.equal(cruce.posicion.z,10);
const bifurca=avanzarCiclo(red,cruce.estado,2,{pasoPermitido:true});
assert.equal(bifurca.evento,'bifurcacion');assert.deepEqual(bifurca.opciones.map(x=>x.tramo),['bc','bd']);
assert.throws(()=>avanzarCiclo(red,cruce.estado,2,{pasoPermitido:true,rama:'inexistente'}),/Rama/);
const transicion=avanzarCiclo(red,cruce.estado,2,{pasoPermitido:true,rama:'bc'});
assert.equal(transicion.evento,'transicion');assert.equal(transicion.restante_m,2);
assert.equal(transicion.posicion.x,cruce.posicion.x);assert.equal(transicion.posicion.z,cruce.posicion.z);assert.equal(transicion.posicion.y,cruce.posicion.y);
assert.equal(transicion.posicion.carriles,3);
const avance=avanzarCiclo(red,transicion.estado,transicion.restante_m);
assert.equal(avance.posicion.x,12);assert.equal(avance.posicion.z,10);
const final=avanzarCiclo(red,avance.estado,20);assert.equal(final.evento,'fin');assert.equal(final.posicion.x,20);
const parcial=crearRedCiclo(datos);assert.equal(avanzarCiclo(parcial,avance.estado,20).evento,'sin_datos');
assert.equal(avanzarCiclo(parcial,cruce.estado,2,{pasoPermitido:true}).evento,'sin_datos');
assert.equal(avanzarCiclo(parcial,cruce.estado,2,{pasoPermitido:true,rama:'bc'}).evento,'transicion');
const confirmada=crearRedCiclo(datos,{nodosCompletos:['b']});
assert.equal(avanzarCiclo(confirmada,cruce.estado,2,{pasoPermitido:true}).evento,'bifurcacion');
const diagonal=crearRedCiclo([{nodos:[nodo('x',.1,.2,.3),nodo('y',3.14159,8.2,2.71828)],tramos:[tramo('xy','x','y',[[.1,.2],[3.14159,8.2]])]}],{completo:true});
const finDiagonal=avanzarCiclo(diagonal,{tramo:'xy',s:0,sentido:1},100);
assert.equal(finDiagonal.posicion.x,3.14159);assert.equal(finDiagonal.posicion.z,8.2);assert.equal(finDiagonal.posicion.y,2.71828);
assert.throws(()=>crearRedCiclo([{nodos:[datos[0].nodos[0]],tramos:datos[0].tramos}],{completo:true}),/ausentes/);
console.log('OK: polilínea, reversa, entrada, nivel, semáforo, bifurcación, ancho, continuidad de posición y datos pendientes');
````

#### motor-v6/tests/rcs1-navegador.mjs

[Fuente exacta](https://github.com/juanfeliperico369-stack/motorcity/blob/b307e54ba43a90362592daed5a5c38d81510a3dc/motor-v6/tests/rcs1-navegador.mjs) — blob 68dbecf897cb36baf940016f5d269ad5d5bfa86b.

````javascript
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { gzipSync, crc32 } from 'node:zlib';
const { chromium }=createRequire(import.meta.url)('playwright');
const fuentes=new Map([['/sectores.js',new URL('../src/sectores.js',import.meta.url)],['/mundo/trabajador-sectores.js',new URL('../src/mundo/trabajador-sectores.js',import.meta.url)]]);
const cuerpo=id=>({version:1,unidad:'m',id,origen:[0,0],tamano_m:250,nodos:[],tramos:[],objetos:[],barrio:'Neón'});
function paquete(raw){
  const gz=gzipSync(raw), h=Buffer.alloc(16);
  h.write('RCS1');h.writeUInt32LE(raw.length,4);h.writeUInt32LE(gz.length,8);h.writeUInt32LE(crc32(raw),12);
  return Buffer.concat([h,gz]);
}
const pedidos=[];
const server=createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname;
    if(path==='/favicon.ico'){res.writeHead(204);res.end();return;}
    if(path==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>RCS1</title>');return;}
    if(path==='/legacy/sectores.js'){res.setHeader('Content-Type','text/javascript');res.end(await readFile(fuentes.get('/sectores.js')));return;}
    if(path==='/legacy/mundo/trabajador-sectores.js'){res.setHeader('Content-Type','text/javascript');res.end('globalThis.DecompressionStream = undefined;\n'+await readFile(fuentes.get('/mundo/trabajador-sectores.js'),'utf8'));return;}
    if(fuentes.has(path)){res.setHeader('Content-Type','text/javascript');res.end(await readFile(fuentes.get(path)));return;}
    const m=/^\/datos\/([a-z]+)\.(json|rcs)$/.exec(path);
    if(m){
      const [,id,ext]=m;pedidos.push(id+'.'+ext);
      const raw=Buffer.from(JSON.stringify(id==='otro'?cuerpo('intruso'):cuerpo(id)));
      if(ext==='json'){
        if(id==='fallo'&&pedidos.filter(x=>x==='fallo.json').length===1){res.writeHead(503);res.end('{}');return;}
        res.setHeader('Content-Type','application/json');res.end(id==='invalido'?'{':raw);return;
      }
      const b=paquete(raw);
      if(id==='crc')b[12]^=1;
      if(id==='truncado'){res.end(b.subarray(0,-1));return;}
      if(id==='grande')b.writeUInt32LE(200001,4);
      if(id==='expansion'){b.writeUInt32LE(1,4);b.writeUInt32LE(1,b.length-4);}
      res.setHeader('Content-Type','application/octet-stream');res.end(b);return;
    }
    res.writeHead(404);res.end();
  }catch(e){res.writeHead(500);res.end(String(e));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({headless:true,...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
  const page=await browser.newPage({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
  const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  const errores=[];page.on('pageerror',e=>errores.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.evaluate(async()=>{
    const {CargadorSectores}=await import('/sectores.js');
    const catalogo=['bien','json','crc','truncado','grande','expansion','fallo','invalido','otro'].map((id,i)=>({id,url:id+'.json',url_binaria:id+'.rcs',x:i*1000,z:0}));
    const opts={catalogo,baseURL:new URL('/datos/indice.json',location.href),tope:1,concurrencia:1,reintentos:0};
    window.banco=new CargadorSectores({...opts,preferirBinario:true});
    window.json=new CargadorSectores({...opts,reintentos:1});
  });
  async function pedir(id,inst='banco',error=false){
    await page.evaluate(({id,inst})=>{ const q={x:0,z:0,visibles:[id],radio:0};window[inst].actualizar(q);window[inst].actualizar(q); },{id,inst});
    await page.waitForFunction(({id,inst,error})=>error?window[inst].estado().fallos.includes(id):window[inst].estado().faltantes.length===0,{id,inst,error},{timeout:15000});
    return page.evaluate(({id,inst})=>({s:window[inst].obtener(id),estado:window[inst].estado()}),{id,inst});
  }
  const bien=await pedir('bien');assert.deepEqual(bien.s,cuerpo('bien'));assert.equal(bien.estado.formatos.bien,'RCS1');
  const normal=await pedir('json','json');assert.deepEqual(normal.s,cuerpo('json'));assert.equal(normal.estado.formatos.json,'json');
  for(const id of ['crc','truncado','grande','expansion']){const mal=await pedir(id,'banco',true);assert.equal(mal.s,undefined);}
  assert.equal(pedidos.filter(x=>x==='bien.rcs').length,1);assert.equal(pedidos.filter(x=>x==='json.json').length,1);assert.ok(!pedidos.includes('bien.json'));
  const recuperado=await pedir('fallo','json');assert.deepEqual(recuperado.s,cuerpo('fallo'));assert.equal(pedidos.filter(x=>x==='fallo.json').length,2);
  for(const id of ['invalido','otro']){const mal=await pedir(id,'json',true);assert.equal(mal.s,undefined);assert.equal(pedidos.filter(x=>x===id+'.json').length,2);}
  // Servir una copia de prueba del Worker sin API, sin interceptación de red.
  await page.evaluate(async()=>{const {CargadorSectores}=await import('/legacy/sectores.js');window.fallback=new CargadorSectores({catalogo:[{id:'bien',url:'/datos/bien.json',url_binaria:'/datos/bien.rcs',x:0,z:0}],preferirBinario:true,tope:1,reintentos:0});});
  const respaldo=await pedir('bien','fallback');assert.equal(respaldo.estado.formatos.bien,'json');assert.deepEqual(respaldo.s,cuerpo('bien'));
  await page.evaluate(()=>{window.banco.cerrar();window.json.cerrar();window.fallback.cerrar();});
  assert.deepEqual(errores,[]);
  console.log('OK: RCS1 real, JSON optativo y fallback sin API, CRC, truncado, expansión, deduplicación, HTTP 503, JSON e ID inválidos; CPU 4x');
}finally{try{if(browser)await browser.close();}finally{await new Promise(resolve=>server.close(resolve));}}
````

### 12.7. Firma y constancia

**Firmado documentalmente: Eón — responsable técnico de los pedidos ChatGPT/Codex, 28-nov-2026.** Se reconoce la autoría compartida, no es una firma digital criptográfica. Este documento reemplaza la delegación a Codex del capítulo 11; el autor mantiene la dirección del proyecto y los integradores mantienen su función.


## 13. Sexta entrega — escena incremental tridimensional y continuidad del relieve

**Responsable:** Eón, encargos ChatGPT/Codex. Fecha: 28-nov-2026. El diseño G-0 sigue ausente en las ramas inspeccionadas (mundo/orbe solo .gitkeep). No sustituirlo por el banco sintético. Se conserva el slice fijo del Puente 4 Sur y el motor vendorizado de Run City; no se modifica main.

### 13.1. Registro de cambios

| Repositorio y commit | Trabajo |
|---|---|
| [Motor City 08ff31e](https://github.com/juanfeliperico369-stack/motorcity/commit/08ff31e0c5d9fcbb7fe32ba92f216ea0f3487252) | Adaptador MundoSectores, terreno, vías, edificios, disposición de recursos y pruebas Three.js. |
| [Run City 577d6fb](https://github.com/juanfeliperico369-stack/Run-City/commit/577d6fb96e830de66942cf6dadb4547fe5a5e0b2) | Validación DEM de bordes y esquinas, modo estricto de exportación. |
| [Motor City befe96e](https://github.com/juanfeliperico369-stack/motorcity/commit/befe96e93b31376180592c0b1b3d0cff4a73dbf8) | Banco WebGL interactivo por teclado, Worker y paso fijo, consulta de altura sin revalidar todas las muestras en cada frame. |
| [Motor City 39ff455](https://github.com/juanfeliperico369-stack/motorcity/commit/39ff4551f92540f8ba185d9fb0d8d0a42c70e643) | Distingue mallas residentes de llamadas efectivamente visibles (frustum) en el banco WebGL. |
| Este commit de Run City | Documento maestro, fuentes, evidencias y siguiente paso. |

### 13.2. Diseño del adaptador

MundoSectores está en src/mundo-sectores.js (nivel raíz de src para que traer-motor.mjs reescriba el import Three.js correctamente). Usa Three 0.170 ya vendorizado. Recibe índice v1, origenRender SI opcional, máximo de vértices por lote y opciones de CargadorSectores. Construye solo celdas con datos y dependencias residentes. Separa descarga Worker de construcción de geometría: callbacks marcan cambio; procesar({maxLotes:1}) consume una cantidad limitada de lotes por frame, no un plazo garantizado en ms. El plan reúne propietarios requeridos, verifica correspondencia de centros con índice e IDs globales y selecciona vías/edificios por intersección de cajas conservadoras con celdas listas. Cada lote se identifica por propietario y tipo. Se emite la entidad completa una vez, aunque cruce una frontera. Se conserva la firma de lote sin cambios; al salir de la vista se elimina el grupo y se dispone su BufferGeometry. Materiales compartidos se disponen al cerrar. No se afirma LOD, instancing, recorte exacto ni tiempo de construcción de 100 ms.

Terreno: malla de rejilla indexada con triángulos a,c,b y b,c,d. Consulta de altura emplea la misma interpolación triangular de la malla, no bilineal. No inventa suelo ni altura si falta relieve. Vías: cinta de ancho completo, unión limitada al semiancho para mantener la cobertura del índice y altura interpolada entre nodos por arco horizontal. Offsets 0,02 m vial y 0,035 m ciclovía; parámetros visuales provisionales. No se resuelven pasos elevados físicamente ni rasante DEM intermedia. Edificios: altura_m positiva relativa a base_m absoluta explícita; triangulación con ShapeUtils y paredes, omisión si faltan datos. No se adivinan niveles. Tope 512 vértices de huella y 120.000 vértices por lote por defecto. Telemetría de cantidad, vértices, triángulos y bytes de arrays, no medición de heap/VRAM. listo requiere todas las celdas solicitadas, lotes completos y sin omisiones ni errores. La consulta altura() se usa tras procesar y devuelve undefined si falta suelo visible; el consumidor debe detener movimiento en ese caso.

API documentada en [motor-v6/docs/mundo-sectores.md](https://github.com/juanfeliperico369-stack/motorcity/blob/39ff4551f92540f8ba185d9fb0d8d0a42c70e643/motor-v6/docs/mundo-sectores.md). No se conecta automáticamente a PersonajeController ni a demo.html; el integrador mantiene su función. El banco sintético usa teclado y paso arcade a 60 Hz, cámara de prueba, representación simple y renderer real; no sustituye la escena ni el diseño de Orbe.

### 13.3. Relieve y costuras

El empaquetador Python verifica cuadrícula uniforme alineada, celdas no superpuestas, perfiles de bordes y esquinas diagonales. Si las resoluciones difieren, compara en la unión de parámetros de ambas rejillas: entre muestras sucesivas las alturas lineales tienen diferencia lineal, de modo que basta evaluar los extremos de cada intervalo. Tolerancia provisional 0,001 m; no ajusta ni inventa datos. Exportación --exigir-relieve rechaza sectores sin DEM; el modo de edición permite ausencia. El DEM deberá venir de fuente real documentada, con política nodata explícita, y el mapa aprobado debe conservar ese dato. La comprobación matemática no garantiza que no haya costuras visuales de normales, T-junctions ni diferencias de precisión de coma flotante.

### 13.4. Verificación

- [Motor City CI 46119363524](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46119363524): éxito, log del job 140900228453 confirma Three real, relieve, altura en borde, dependencias, lotes sin duplicar, presupuesto, expulsión y cierre; también recorrido y RCS1 anteriores. Fixture Node: dos terrenos, una cinta, un edificio transfronterizo, 18 triángulos, 4 lotes; al cambiar de celda se conserva la vía sin reconstrucción y se liberan lotes; caso sin relieve y presupuesto excesivo rechazados.
- [Run City CI 46119406256](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46119406256): éxito. 12/12 pruebas de empaquetado, incluidas tres nuevas de costura, esquina, resolución desigual, cuadrícula y modo estricto. No afirmar compresión de isla real.
- Banco WebGL real: prueba sintética con teclado ArrowUp/ArrowDown, espera de estado, cambio de sector sin teletransporte, suelo de destino cargado, llamadas de dibujo observadas y cierre. La primera ejecución [46119441991](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46119441991) falló en el banco, no en los componentes: assert drawCalls>=4 confundía mallas residentes con mallas visibles; Three puede descartar un edificio fuera del frustum. Se corrigió en 39ff455 para exigir avatar y entorno realmente dibujados (>=2 llamadas y >12 triángulos), manteniendo los tres lotes residentes, movimiento por teclado, freno y disposición como comprobaciones separadas. **Ejecución corregida [46119486472](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46119486472): éxito confirmado**, job 140900616150. El banco arranca en x=244, z=125 y termina frenado en x=263,9230709876545, z=125: 19,923 m recorridos por entrada de teclado y paso fijo, desde s0 a s1. 219 cuadros del banco, no una medición FPS. Al inicio y al final: 3 lotes residentes, 40 vértices, 14 triángulos del entorno, 972 bytes de arrays geométricos; renderer registra 3 draw calls, 16 triángulos dibujados y 3 geometrías, sin errores ni omisiones. Al cerrar: 0 lotes y 0 geometrías registradas por el renderer. El banco usa WebGL headless con SwiftShader, avatar simple y tres sectores sintéticos (no Orbe); no acredita RAM, VRAM ni FPS Android. El resultado confirma cambio de sector, suelo disponible, freno y liberación en el caso ensayado. El main de Run City avanzó concurrentemente a b5a5396 por otros cambios; la inspección todavía encuentra mundo/orbe/.gitkeep solamente. Revisar el nuevo main antes de integrar los PR; no se modificó directamente desde esta entrega.
- No hay medición de 30 FPS, memoria total 150 MB, inicio 5 s ni Android 7 en una escena real. El render headless puede usar SwiftShader; no representa GPU de teléfono.

### 13.5. Siguiente ciclo del líder técnico

P0: cerrar la verificación del banco WebGL y revisar los límites de construcción por frame. P1: acordar con diseño/Claude B los campos de alturas y datos G-0; transformar un sector real aprobado, exportar con --exigir-relieve y cargar mediante Motor City 6 sin editar motor/. P1: integrar adaptador con cámara y personaje existentes, introducir colisión con huellas y alturas, posicionamiento de carrera sin salto lateral, cruces y bifurcaciones. P1: incorporar presupuesto temporal real y mallas divididas por límite, LOD de terreno compatible entre bordes, separación de mallas estáticas y dinámicas, datos de tráfico y liberación medible. P2: ampliar banco de controles táctiles, pausa, giro, cámara, salida de carrera, memoria y latencia; pruebas reales Android y modo avión al existir versión. P3: Valle F3 y distribución X-6, sin adelantarse al diseño de Orbe. Integración de PR #5→#4 y #43→#42 según autorización del integrador; mantener evidencia, autoría, bitácora y aviso. No confundir el banco de tres sectores planos sintéticos con una ciudad jugable.

### 13.6. Código reproducible de la entrega

Fuentes canónicas fijadas por commit. El empaquetador completo sustituye la instantánea anterior; se mantienen anteriores como historia de trabajo.

#### motor-v6/src/mundo-sectores.js

[Fuente](https://github.com/juanfeliperico369-stack/motorcity/blob/39ff4551f92540f8ba185d9fb0d8d0a42c70e643/motor-v6/src/mundo-sectores.js) · blob 225493cfc8e5afac9782a0ac3937132b9de3b807

```javascript
/* Motor City 6: escena incremental de sectores v1, sin datos inventados.
 * Three.js es la misma copia fija 0.170 que utiliza el motor. Este módulo vive
 * en src/ (no src/mundo/) para que el exportador reubique su import correctamente.
 */
import * as THREE from '../../js/vendor/three-0.170.0.module.min.js';
import { CargadorSectores } from './sectores.js';

const fin = Number.isFinite;
const punto = p => Array.isArray(p) && p.length === 2 && p.every(fin);
const limite = (v,a,b) => Math.max(a,Math.min(b,v));
function caja(ps,m=0) {
  const b=[Infinity,Infinity,-Infinity,-Infinity];
  for(const [x,z] of ps){b[0]=Math.min(b[0],x-m);b[1]=Math.min(b[1],z-m);b[2]=Math.max(b[2],x+m);b[3]=Math.max(b[3],z+m);}
  return b;
}
const toca=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
const celda=(s,t)=>[s.x-t/2,s.z-t/2,s.x+t/2,s.z+t/2];

function relieveValido(s){
  const r=s.relieve;
  return !!r&&Number.isInteger(r.nx)&&Number.isInteger(r.nz)&&r.nx>=2&&r.nz>=2&&r.nx<=129&&r.nz<=129&&Array.isArray(r.alturas_m)&&r.alturas_m.length===r.nx*r.nz&&r.alturas_m.every(fin)&&typeof r.fuente==='string'&&!!r.fuente.trim();
}
/** Altura de la MISMA triangulación que la malla, no interpolación bilineal. */
export function alturaSector(s,x,z){
  if(!relieveValido(s)||!fin(x)||!fin(z)||!punto(s.origen)||!fin(s.tamano_m)||s.tamano_m<=0)return undefined;
  return alturaValidada(s,x,z);
}
function alturaValidada(s,x,z){
  if(!fin(x)||!fin(z))return undefined;
  const r=s.relieve,u=(x-s.origen[0])/s.tamano_m*(r.nx-1),v=(z-s.origen[1])/s.tamano_m*(r.nz-1);
  if(u<0||v<0||u>r.nx-1||v>r.nz-1)return undefined;
  const i=Math.min(r.nx-2,Math.floor(u)),j=Math.min(r.nz-2,Math.floor(v)),fx=u-i,fz=v-j,k=j*r.nx+i,h=r.alturas_m;
  const a=h[k],b=h[k+1],c=h[k+r.nx],d=h[k+r.nx+1];
  return fx+fz<=1?a+fx*(b-a)+fz*(c-a):d+(1-fx)*(c-d)+(1-fz)*(b-d);
}
function triangulo(dst,a,b,c,origen,max){
  if(dst.length/3+3>max)throw new RangeError('Límite de vértices de lote');
  for(const p of [a,b,c])dst.push(p[0]-origen[0],p[1]-origen[1],p[2]-origen[2]);
}
function geometria(dst){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(dst,3));
  g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function mallaRelieve(s,origen,max){
  const r=s.relieve;
  if(r.nx*r.nz>max)throw new RangeError('Límite de vértices de relieve');
  const posiciones=[],indices=[];
  for(let j=0;j<r.nz;j++)for(let i=0;i<r.nx;i++)posiciones.push(s.origen[0]+i*s.tamano_m/(r.nx-1)-origen[0],r.alturas_m[j*r.nx+i]-origen[1],s.origen[1]+j*s.tamano_m/(r.nz-1)-origen[2]);
  for(let j=0;j<r.nz-1;j++)for(let i=0;i<r.nx-1;i++){const a=j*r.nx+i,b=a+1,c=a+r.nx,d=c+1;indices.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(posiciones,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function cinta(t,a,b,dst,origen,max){
  const ps=t.puntos,dirs=[],dist=[0];
  if(!punto(a.posicion)||!punto(b.posicion)||!fin(a.altura_m)||!fin(b.altura_m)||!Array.isArray(ps)||ps.length<2||!ps.every(punto)||!fin(t.ancho_m)||t.ancho_m<=0)throw new Error('Tramo inválido');
  if(ps[0][0]!==a.posicion[0]||ps[0][1]!==a.posicion[1]||ps.at(-1)[0]!==b.posicion[0]||ps.at(-1)[1]!==b.posicion[1])throw new Error('Extremos de vía no coinciden');
  for(let i=1;i<ps.length;i++){
    const dx=ps[i][0]-ps[i-1][0],dz=ps[i][1]-ps[i-1][1],l=Math.hypot(dx,dz);
    if(!fin(l)||l<=0)throw new Error('Segmento degenerado');
    dirs.push([-dz/l,dx/l]);dist.push(dist.at(-1)+l);
  }
  const total=dist.at(-1),izq=[],der=[],medio=t.ancho_m/2;
  // Junta acotada al semiancho: no expande la huella de dependencias del índice.
  for(let i=0;i<ps.length;i++){
    const u=dirs[Math.max(0,i-1)],v=dirs[Math.min(dirs.length-1,i)],nx=u[0]+v[0],nz=u[1]+v[1],l=Math.hypot(nx,nz);
    if(l<1e-8)throw new Error('Retorno de 180 grados sin nodo intermedio');
    const ox=nx/l*medio,oz=nz/l*medio;
    const y=a.altura_m+(b.altura_m-a.altura_m)*dist[i]/total+(t.red==='ciclovia'?.035:.02);
    izq.push([ps[i][0]+ox,y,ps[i][1]+oz]);der.push([ps[i][0]-ox,y,ps[i][1]-oz]);
  }
  for(let i=1;i<ps.length;i++){
    triangulo(dst,izq[i-1],izq[i],der[i-1],origen,max);
    triangulo(dst,izq[i],der[i],der[i-1],origen,max);
  }
}
function edificio(o,base,dst,origen,max){
  const ps=o.huella,h=o.altura_m;
  if(!Array.isArray(ps)||ps.length<3||ps.length>512||!ps.every(punto)||!fin(base)||!fin(h)||h<=0)throw new Error('Huella/altura inválida');
  const area=ps.reduce((s,p,i)=>{const q=ps[(i+1)%ps.length];return s+(p[0]-ps[0][0])*(q[1]-ps[0][1])-(q[0]-ps[0][0])*(p[1]-ps[0][1]);},0);
  if(Math.abs(area)<1e-8)throw new Error('Huella sin área');
  const caras=THREE.ShapeUtils.triangulateShape(ps.map(p=>new THREE.Vector2(p[0]-ps[0][0],p[1]-ps[0][1])),[]);
  if(caras.length!==ps.length-2)throw new Error('Triangulación incompleta');
  const techo=p=>[p[0],base+h,p[1]],pie=p=>[p[0],base,p[1]];
  for(const [i,j,k] of caras){
    const a=ps[i],b=ps[j],c=ps[k],signo=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    triangulo(dst,techo(a),techo(signo>0?c:b),techo(signo>0?b:c),origen,max);
  }
  for(let i=0;i<ps.length;i++){
    let a=ps[i],b=ps[(i+1)%ps.length];if(area<0)[a,b]=[b,a];
    triangulo(dst,pie(a),techo(a),pie(b),origen,max);
    triangulo(dst,pie(b),techo(a),techo(b),origen,max);
  }
}
function soltar(g){
  g.removeFromParent();
  g.traverse(o=>{if(o.geometry)o.geometry.dispose();});
}

/** Escena por lotes: carga de datos separada de construcción GPU.
 * Índice completo v1; los sectores residentes son inmutables durante su vida.
 * Llamar actualizar con posición global y procesar una vez por frame.
 */
export class MundoSectores {
  constructor({indice,origenRender=[0,0,0],maxVerticesLote=120000,opcionesCarga={}}){
    if(!indice||indice.version!==1||!fin(indice.tamano_m)||indice.tamano_m<250||indice.tamano_m>500||!Array.isArray(indice.sectores)||!indice.sectores.length||!Array.isArray(origenRender)||origenRender.length!==3||!origenRender.every(fin)||!Number.isInteger(maxVerticesLote)||maxVerticesLote<3)throw new RangeError('Índice u opciones de escena inválidos');
    this.indice=indice;this.origen=[...origenRender];this.maxVerticesLote=maxVerticesLote;
    this.catalogo=new Map(indice.sectores.map(s=>[s.id,s]));
    this.raiz=new THREE.Group();this.raiz.name='MundoSectoresV1';
    this.materiales={suelo:new THREE.MeshStandardMaterial({color:0x879a72,roughness:1}),vial:new THREE.MeshStandardMaterial({color:0x56585e,roughness:1}),ciclovia:new THREE.MeshStandardMaterial({color:0x398451,roughness:.9}),edificio:new THREE.MeshStandardMaterial({color:0xe4d7bc,roughness:.85})};
    this.lotes=new Map();this.versiones=new Map();this.secuencia=0;this.visibles=[];this.cola=[];this.errores=[];this.omisiones=[];this.faltantes=[];this.sucio=true;this.cerrado=false;
    const {alCargar,alExpulsar,...opts}=opcionesCarga;
    this.cargador=new CargadorSectores({...opts,catalogo:indice.sectores,alCargar:(id,s)=>{this.versiones.set(id,++this.secuencia);this.sucio=true;alCargar?.(id,s);},alExpulsar:(id,s)=>{this.versiones.delete(id);this.sucio=true;alExpulsar?.(id,s);}});
  }
  actualizar({x,z,rumbo=0,radio=500,radioVisible=160,visibles}){
    if(this.cerrado||![x,z,rumbo,radio,radioVisible].every(fin)||radioVisible<0)throw new RangeError('Escena cerrada o posición inválida');
    const t=this.indice.tamano_m;
    const ids=[...new Set(visibles??this.indice.sectores.filter(s=>{const b=celda(s,t),dx=Math.max(b[0]-x,0,x-b[2]),dz=Math.max(b[1]-z,0,z-b[3]);return Math.hypot(dx,dz)<=radioVisible;}).map(s=>s.id))].sort();
    this.cargador.actualizar({x,z,rumbo,radio,visibles:ids});
    if(ids.join('\0')!==this.visibles.join('\0')){this.visibles=ids;this.sucio=true;}
  }
  _planificar(){
    const datos=this.cargador.cache,t=this.indice.tamano_m,validas=[],propietarios=new Set();
    this.errores=[];this.omisiones=[];this.faltantes=[];
    for(const id of this.visibles){
      const c=this.catalogo.get(id),req=[id,...(c.dependencias||[])];
      if(req.some(d=>!datos.has(d))){this.faltantes.push(id);continue;}
      validas.push(c);for(const d of req)propietarios.add(d);
    }
    const nodos=new Map(),planes=new Map(),idsTramo=new Set(),idsObjeto=new Set(),cajas=validas.map(s=>celda(s,t));
    for(const id of propietarios){
      const s=datos.get(id),c=this.catalogo.get(id);
      if(!s||s.id!==id||s.tamano_m!==t||!punto(s.origen)||s.origen[0]+t/2!==c.x||s.origen[1]+t/2!==c.z)throw new Error('Sector no coincide con índice: '+id);
      for(const n of s.nodos){if(nodos.has(n.id))throw new Error('Nodo global duplicado: '+n.id);nodos.set(n.id,{n,id});}
    }
    // Terrain only for visible cells; roads and objects owned by dependencies
    // are emitted once, when their conservative box intersects a ready cell.
    for(const c of validas){
      const s=datos.get(c.id);
      if(!relieveValido(s)){this.omisiones.push({id:c.id,tipo:'relieve_sin_datos'});continue;}
      planes.set('suelo:'+s.id,{tipo:'suelo',s,firma:String(this.versiones.get(s.id))});
    }
    for(const id of propietarios){
      const s=datos.get(id),partes={vial:[],ciclovia:[],edificio:[]},firmas={vial:[],ciclovia:[],edificio:[]};
      for(const tramo of s.tramos){
        if(idsTramo.has(tramo.id))throw new Error('Tramo global duplicado: '+tramo.id);idsTramo.add(tramo.id);
        const limites=caja(tramo.puntos,tramo.ancho_m/2);
        if(!cajas.some(b=>toca(b,limites)))continue;
        const a=nodos.get(tramo.desde),b=nodos.get(tramo.hasta);
        if(!a||!b){this.omisiones.push({id:tramo.id,tipo:'extremos_sin_datos'});continue;}
        if(!['vial','ciclovia'].includes(tramo.red))throw new Error('Red desconocida');
        partes[tramo.red].push({tramo,a:a.n,b:b.n});firmas[tramo.red].push([tramo.id,this.versiones.get(a.id),this.versiones.get(b.id)]);
      }
      for(const o of s.objetos){
        if(idsObjeto.has(o.id))throw new Error('Objeto global duplicado: '+o.id);idsObjeto.add(o.id);
        const limites=caja(o.huella);
        if(!cajas.some(b=>toca(b,limites)))continue;
        // Altura de edificio relativa a su base explícita. No adivinar niveles.
        if(!fin(o.altura_m)||o.altura_m<=0||!fin(o.base_m)){this.omisiones.push({id:o.id,tipo:'edificio_sin_alturas'});continue;}
        partes.edificio.push(o);firmas.edificio.push(o.id);
      }
      for(const tipo of Object.keys(partes))if(partes[tipo].length)planes.set(tipo+':'+id,{tipo,partes:partes[tipo],firma:JSON.stringify([this.versiones.get(id),firmas[tipo]])});
    }
    for(const [k,l] of this.lotes)if(planes.get(k)?.firma!==l.firma){soltar(l.grupo);this.lotes.delete(k);}
    this.cola=[...planes].filter(([k])=>!this.lotes.has(k));
  }
  _crear(k,p){
    const grupo=new THREE.Group();grupo.name=k;
    let g;
    try{
      if(p.tipo==='suelo')g=mallaRelieve(p.s,this.origen,this.maxVerticesLote);
      else{
        const dst=[];
        for(const v of p.partes){if(p.tipo==='edificio')edificio(v,v.base_m,dst,this.origen,this.maxVerticesLote);else cinta(v.tramo,v.a,v.b,dst,this.origen,this.maxVerticesLote);}
        g=geometria(dst);
      }
      const m=new THREE.Mesh(g,this.materiales[p.tipo]);m.receiveShadow=true;grupo.add(m);
      const vertices=g.attributes.position.count,triangulos=(g.index?.count??vertices)/3;
      const bytes=Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(g.index?.array.byteLength??0);
      this.raiz.add(grupo);this.lotes.set(k,{grupo,firma:p.firma,vertices,triangulos,bytes});
    }catch(e){g?.dispose();grupo.removeFromParent();throw e;}
  }
  procesar({maxLotes=1}={}){
    if(this.cerrado||!Number.isInteger(maxLotes)||maxLotes<1)throw new RangeError('Presupuesto de lotes inválido');
    if(this.sucio){
      this.sucio=false;
      try{this._planificar();}catch(e){for(const l of this.lotes.values())soltar(l.grupo);this.lotes.clear();this.cola=[];this.errores.push({id:'plan',error:String(e.message||e)});}
    }
    let hechos=0;
    while(hechos<maxLotes&&this.cola.length){const [k,p]=this.cola.shift();try{this._crear(k,p);}catch(e){this.errores.push({id:k,error:String(e.message||e)});}hechos++;}
    return this.estado();
  }
  altura(x,z){
    // Preferir el suelo visible de celda semiabierta; el borde externo es válido.
    const t=this.indice.tamano_m,candidatos=this.visibles.map(id=>this.catalogo.get(id)).filter(c=>this.lotes.has('suelo:'+c.id));
    const dentro=c=>x>=c.x-t/2&&x<c.x+t/2&&z>=c.z-t/2&&z<c.z+t/2;
    for(const c of [...candidatos.filter(dentro),...candidatos.filter(c=>!dentro(c))]){
      const s=this.cargador.cache.get(c.id);if(!s)continue;
      const h=alturaValidada(s,x,z);if(h!==undefined)return h;
    }
    return undefined;
  }
  estado(){
    const carga=this.cargador.estado(),l=[...this.lotes.values()];
    return {carga,visibles:[...this.visibles],faltantesDatos:[...this.faltantes],pendientesLotes:this.cola.length,lotes:l.length,vertices:l.reduce((n,v)=>n+v.vertices,0),triangulos:l.reduce((n,v)=>n+v.triangulos,0),bytesGeometria:l.reduce((n,v)=>n+v.bytes,0),omisiones:this.omisiones.map(o=>({...o})),errores:this.errores.map(e=>({...e})),listo:!this.cerrado&&!this.sucio&&!carga.fatal&&!carga.faltantes.length&&!this.faltantes.length&&!this.cola.length&&!this.errores.length&&!this.omisiones.length};
  }
  cerrar(){
    if(this.cerrado)return;
    this.cerrado=true;this.cargador.cerrar();
    for(const l of this.lotes.values())soltar(l.grupo);
    this.lotes.clear();this.cola=[];this.visibles=[];this.faltantes=[];this.omisiones=[];this.raiz.removeFromParent();
    for(const mat of Object.values(this.materiales))mat.dispose();
  }
}
```

#### motor-v6/tests/mundo-sectores.mjs

[Fuente](https://github.com/juanfeliperico369-stack/motorcity/blob/39ff4551f92540f8ba185d9fb0d8d0a42c70e643/motor-v6/tests/mundo-sectores.mjs) · blob 64ac2bf3634705d067182373d86b3084b8c98ace

```javascript
import assert from 'node:assert/strict';
import { MundoSectores, alturaSector } from '../src/mundo-sectores.js';
class W{
  constructor(){this.e={};this.m=[];}
  addEventListener(k,f){this.e[k]=f;}
  removeEventListener(k){delete this.e[k];}
  postMessage(m){this.m.push(m);}
  terminate(){this.terminado=true;}
  enviar(s){const m=this.m.filter(m=>m.tipo==='cargar'&&m.id===s.id).at(-1);assert.ok(m);this.e.message({data:{id:s.id,token:m.token,sector:s,bytes:123}});}
}
const idx={version:1,tamano_m:250,sectores:[{id:'a',x:125,z:125,url:'a.json',dependencias:['b']},{id:'b',x:375,z:125,url:'b.json',dependencias:['a']},{id:'c',x:625,z:125,url:'c.json',dependencias:[]}]};
const n=(id,x,z,h=0)=>({id,posicion:[x,z],altura_m:h,cruce:'ninguno'});
const sector=(id,x,nodos=[],tramos=[],objetos=[],alturas_m=[0,0,0,0])=>({id,version:1,unidad:'m',origen:[x,0],tamano_m:250,nodos,tramos,objetos,relieve:{nx:2,nz:2,alturas_m,fuente:'fixture'}});
const a=sector('a',0,[n('n1',240,20,1)],[{id:'t',red:'ciclovia',desde:'n1',hasta:'n2',puntos:[[240,20],[250,22],[260,20]],ancho_m:2,pendiente:0,nivel:0}],[{id:'o',huella:[[245,30],[255,30],[255,40],[245,40]],altura_m:4,base_m:0}],[0,1,2,5]);
const b=sector('b',250,[n('n2',260,20,1)],[],[],[1,1,5,5]),c=sector('c',500);
assert.equal(alturaSector(a,0,0),0);
assert.equal(alturaSector(a,62.5,62.5),.75);
assert.equal(alturaSector(a,187.5,187.5),3.25);
assert.equal(alturaSector(a,250,125),3);
assert.equal(alturaSector(b,250,125),3);
assert.equal(alturaSector(a,-1,5),undefined);
const w=new W(),m=new MundoSectores({indice:idx,opcionesCarga:{baseURL:'https://example.test/indice.json',tope:2,concurrencia:2,trabajador:w}});
try{
  m.actualizar({x:250,z:20,visibles:['a','b'],radio:0});
  w.enviar(a);m.procesar();assert.equal(m.estado().lotes,0);assert.deepEqual(m.estado().faltantesDatos,['a','b']);
  w.enviar(b);let e=m.procesar();assert.equal(e.lotes,1);assert.equal(e.pendientesLotes,3);assert.equal(e.listo,false);
  e=m.procesar({maxLotes:3});assert.equal(e.lotes,4);assert.equal(e.listo,true);
  assert.equal(m.raiz.children.filter(g=>g.name==='ciclovia:a').length,1);
  assert.equal(m.raiz.children.filter(g=>g.name==='edificio:a').length,1);
  assert.equal(e.triangulos,18); // dos suelos (4), vía (4), edificio (10)
  assert.ok(e.bytesGeometria>0);assert.equal(m.altura(250,125),3);
  const original=m.raiz.children.find(g=>g.name==='ciclovia:a');
  const normales=original.children[0].geometry.attributes.normal;assert.ok(normales.getY(0)>0);
  let liberados=0;for(const g of m.raiz.children)g.children[0].geometry.addEventListener('dispose',()=>liberados++);
  m.actualizar({x:375,z:20,visibles:['b'],radio:0});m.procesar({maxLotes:4});
  assert.equal(m.estado().lotes,3);assert.equal(liberados,1);assert.equal(m.raiz.children.find(g=>g.name==='ciclovia:a'),original);
  m.actualizar({x:625,z:20,visibles:['c'],radio:0});m.procesar();assert.equal(m.estado().lotes,0);assert.equal(liberados,4);
  w.enviar(c);e=m.procesar();assert.equal(e.lotes,1);assert.ok(e.listo);assert.equal(m.altura(0,0),undefined);
}finally{m.cerrar();}
assert.equal(m.raiz.children.length,0);assert.equal(m.estado().bytesGeometria,0);assert.ok(w.terminado);
const w2=new W(),m2=new MundoSectores({indice:{...idx,sectores:[idx.sectores[2]]},opcionesCarga:{baseURL:'https://example.test/indice.json',trabajador:w2}});
try{m2.actualizar({x:625,z:10,visibles:['c']});const sin={...c};delete sin.relieve;w2.enviar(sin);const e=m2.procesar();assert.equal(e.listo,false);assert.deepEqual(e.omisiones,[{id:'c',tipo:'relieve_sin_datos'}]);assert.equal(m2.altura(625,10),undefined);}finally{m2.cerrar();}
const w3=new W(),m3=new MundoSectores({indice:{...idx,sectores:[idx.sectores[2]]},maxVerticesLote:3,opcionesCarga:{baseURL:'https://example.test/indice.json',trabajador:w3}});
try{m3.actualizar({x:625,z:10,visibles:['c']});w3.enviar(c);const e=m3.procesar();assert.equal(e.listo,false);assert.match(e.errores[0].error,/Límite/);assert.equal(e.lotes,0);}finally{m3.cerrar();}
console.log('OK: Three real, relieve, altura en borde, dependencias, lotes sin duplicar, presupuesto, expulsión y cierre');
```

#### motor-v6/tests/mundo-banco.js

[Fuente](https://github.com/juanfeliperico369-stack/motorcity/blob/39ff4551f92540f8ba185d9fb0d8d0a42c70e643/motor-v6/tests/mundo-banco.js) · blob 5640def8635655e4b7ee0b84c00450994921b67d

```javascript
// Banco interactivo sintético: no es Orbe ni el videojuego de producción.
import * as THREE from '../../js/vendor/three-0.170.0.module.min.js';
import { MundoSectores } from '../src/mundo-sectores.js';
import { pasoArcade, perfilArcade } from '../src/fisica/arcade.js';
const escena=new THREE.Scene();escena.background=new THREE.Color(0x9ab6ca);
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:false});
renderer.setSize(412,860,false);renderer.setPixelRatio(1);
const cam=new THREE.PerspectiveCamera(48,412/860,.1,600);
escena.add(new THREE.HemisphereLight(0xffffff,0x777777,2));
const sol=new THREE.DirectionalLight(0xffffff,2);sol.position.set(100,150,50);escena.add(sol);
const indice=await fetch('/datos/indice.json').then(r=>{if(!r.ok)throw Error('Índice');return r.json();});
const mundo=new MundoSectores({indice,opcionesCarga:{baseURL:new URL('/datos/indice.json',location.href),tope:2,concurrencia:2}});
escena.add(mundo.raiz);
const avatar=new THREE.Mesh(new THREE.BoxGeometry(.8,1.7,.8),new THREE.MeshStandardMaterial({color:0x176fc0}));
escena.add(avatar);
let estado={x:244,z:125,velocidad:0,rumbo:Math.PI/2},entrada=false,fin=false,prev=performance.now(),acum=0,cuadros=0;
let ultima={};
const input=new Set();
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();input.add(e.code);}});
addEventListener('keyup',e=>input.delete(e.code));
addEventListener('blur',()=>input.clear());
function frame(ahora){
  if(fin)return;
  acum=Math.min(.1,acum+(ahora-prev)/1000);prev=ahora;
  mundo.actualizar({...estado,radio:260,radioVisible:5});
  const antes=mundo.procesar({maxLotes:1});
  const y=mundo.altura(estado.x,estado.z);
  while(acum>=1/60){
    const propuesta=pasoArcade(estado,{avance:input.has('ArrowUp')?1:0,freno:input.has('ArrowDown')},1/60,perfilArcade('bike'));
    // Limita la prueba al terreno existente; el jugador no teletransporta.
    if(antes.listo && y!==undefined && mundo.altura(propuesta.x,propuesta.z)!==undefined){estado=propuesta;entrada=true;}
    else estado={...estado,velocidad:0};
    acum-=1/60;
  }
  const altura=mundo.altura(estado.x,estado.z);
  if(altura!==undefined)avatar.position.set(estado.x,altura+.85,estado.z);
  avatar.rotation.y=estado.rumbo;
  cam.position.set(estado.x-23,30,estado.z+18);cam.lookAt(estado.x+7,0,estado.z);
  renderer.render(escena,cam);cuadros++;
  ultima={...estado,entrada,cuadros,escena:mundo.estado(),render:{drawCalls:renderer.info.render.calls,triangulos:renderer.info.render.triangles,geometrias:renderer.info.memory.geometries}};
  requestAnimationFrame(frame);
}
window.banco={estado:()=>ultima,cerrar:()=>{
  fin=true;input.clear();mundo.cerrar();avatar.geometry.dispose();avatar.material.dispose();avatar.removeFromParent();
  renderer.render(escena,cam);
  const resultado={lotes:mundo.estado().lotes,geometrias:renderer.info.memory.geometries};
  renderer.dispose();return resultado;
}};
requestAnimationFrame(frame);
```

#### motor-v6/tests/mundo-sectores-navegador.mjs

[Fuente](https://github.com/juanfeliperico369-stack/motorcity/blob/39ff4551f92540f8ba185d9fb0d8d0a42c70e643/motor-v6/tests/mundo-sectores-navegador.mjs) · blob 5bdb07955b03a4e65a40557d07f93c9176d95b26

```javascript
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const raiz=new URL('../../',import.meta.url);
const modulos=new Set(['/motor-v6/tests/mundo-banco.js','/motor-v6/src/mundo-sectores.js','/motor-v6/src/sectores.js','/motor-v6/src/mundo/trabajador-sectores.js','/motor-v6/src/fisica/arcade.js','/js/vendor/three-0.170.0.module.min.js']);
const idx={version:1,tamano_m:250,sectores:[0,1,2].map(i=>({id:'s'+i,url:'s'+i+'.json',x:i*250+125,z:125,dependencias:[]}))};
function sector(i){
  const x=i*250,id='s'+i;
  return {version:1,unidad:'m',id,origen:[x,0],tamano_m:250,nodos:[{id:id+'a',posicion:[x+10,125],altura_m:0,cruce:'ninguno'},{id:id+'b',posicion:[x+240,125],altura_m:0,cruce:'ninguno'}],
    tramos:[{id:id+'v',red:'ciclovia',desde:id+'a',hasta:id+'b',ancho_m:2,pendiente:0,nivel:0,puntos:[[x+10,125],[x+240,125]]}],
    objetos:[{id:id+'o',huella:[[x+20,140],[x+30,140],[x+30,150],[x+20,150]],altura_m:8,base_m:0}],relieve:{nx:2,nz:2,alturas_m:[0,0,0,0],fuente:'fixture'}};
}
const server=createServer(async(req,res)=>{
  try{
    const p=new URL(req.url,'http://localhost').pathname;
    if(p==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><canvas></canvas><script type="module" src="/motor-v6/tests/mundo-banco.js"></script>');return;}
    if(p==='/favicon.ico'){res.writeHead(204);res.end();return;}
    if(modulos.has(p)){res.setHeader('Content-Type','text/javascript');res.end(await readFile(new URL(p.slice(1),raiz)));return;}
    if(p==='/datos/indice.json'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(idx));return;}
    const m=/^\/datos\/s([012])\.json$/.exec(p);if(m){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(sector(Number(m[1]))));return;}
    res.writeHead(404);res.end();
  }catch(e){res.writeHead(500);res.end(String(e));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
  const page=await browser.newPage({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
  const errores=[];page.on('pageerror',e=>errores.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>window.banco?.estado().escena?.listo,undefined,{timeout:20000});
  const inicial=await page.evaluate(()=>window.banco.estado());
  assert.equal(inicial.x,244);// La cámara puede descartar edificios lejanos; exigir avatar y entorno realmente dibujados.
  assert.ok(inicial.render.drawCalls>=2);assert.ok(inicial.render.triangulos>12);assert.equal(inicial.escena.lotes,3);
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(()=>window.banco.estado().x>260&&window.banco.estado().escena?.listo,undefined,{timeout:20000});
  await page.keyboard.up('ArrowUp');await page.keyboard.down('ArrowDown');
  await page.waitForFunction(()=>window.banco.estado().velocidad<.001,undefined,{timeout:10000});
  await page.keyboard.up('ArrowDown');
  const ultimo=await page.evaluate(()=>window.banco.estado());
  assert.ok(ultimo.x>260&&ultimo.x<300);assert.ok(ultimo.cuadros>inicial.cuadros);assert.ok(ultimo.entrada);
  assert.deepEqual(ultimo.escena.visibles,['s1']);assert.equal(ultimo.escena.lotes,3);assert.ok(ultimo.render.geometrias<=4);
  assert.deepEqual(errores,[]);
  const cierre=await page.evaluate(()=>window.banco.cerrar());
  assert.deepEqual(cierre,{lotes:0,geometrias:0});
  console.log('OK: escena WebGL sintética, movimiento por teclado, terreno listo, reemplazo de lotes y disposición GPU',JSON.stringify({inicial,ultimo,cierre}));
}finally{try{if(browser)await browser.close();}finally{await new Promise(resolve=>server.close(resolve));}}
```

#### mundo/tuberia/empaquetar.py

[Fuente](https://github.com/juanfeliperico369-stack/Run-City/blob/577d6fb96e830de66942cf6dadb4547fe5a5e0b2/mundo/tuberia/empaquetar.py) · blob b26095a159161088dda7da319a800e78f0770658

```python
#!/usr/bin/env python3
"""X-2: empaqueta sectores JSON v1 en RCS1, con respaldo JSON sin pérdidas."""
import argparse
import json
import math
import re
import shutil
import struct
import tempfile
import zlib
from pathlib import Path

from orbe import validar, objeto_json, finito

LIMITE = 200_000
CABECERA = struct.Struct('<4sIII')
MAGIA = b'RCS1'
ID = re.compile(r'[A-Za-z0-9_-]{1,100}\Z')


def leer_json(raw):
    def constante(v):
        raise ValueError(f'constante no permitida: {v}')
    return json.loads(raw.decode('utf-8'), object_pairs_hook=objeto_json,
                      parse_constant=constante)


def json_canonico(s):
    return json.dumps(s, ensure_ascii=False, allow_nan=False, sort_keys=True,
                      separators=(',', ':')).encode('utf-8')


def extensiones(s):
    """Contrato opcional de relieve. No crea ni interpola alturas."""
    if 'relieve' not in s:
        return
    rel = s['relieve']
    if not isinstance(rel, dict):
        raise ValueError('relieve debe ser objeto')
    nx, nz = rel.get('nx'), rel.get('nz')
    if type(nx) is not int or type(nz) is not int or not (2 <= nx <= 129 and 2 <= nz <= 129):
        raise ValueError('dimensiones de relieve inválidas')
    h = rel.get('alturas_m')
    if not isinstance(h, list) or len(h) != nx * nz or not all(finito(v) for v in h):
        raise ValueError('muestras de relieve inválidas')
    if not isinstance(rel.get('fuente'), str) or not rel['fuente'].strip():
        raise ValueError('relieve sin fuente')


def empaquetar(s):
    extensiones(s)
    raw = json_canonico(s)
    if not 1 <= len(raw) <= LIMITE:
        raise ValueError('JSON canónico supera el límite de 200 KB')
    # zlib/gzip RFC 1952: nivel fijo, sin fecha ni nombre de archivo.
    c = zlib.compressobj(9, zlib.DEFLATED, 31)
    payload = c.compress(raw) + c.flush()
    blob = CABECERA.pack(MAGIA, len(raw), len(payload), zlib.crc32(raw)) + payload
    if len(blob) > LIMITE:
        raise ValueError('RCS1 supera el límite de 200 KB; subdividir el sector')
    return blob


def desempaquetar(blob):
    if not CABECERA.size < len(blob) <= LIMITE:
        raise ValueError('tamaño RCS1 inválido')
    magic, n, m, crc = CABECERA.unpack_from(blob)
    if magic != MAGIA or not 1 <= n <= LIMITE or m != len(blob) - CABECERA.size:
        raise ValueError('cabecera RCS1 inválida')
    try:
        d = zlib.decompressobj(31)
        raw = d.decompress(blob[CABECERA.size:], n + 1)
        if len(raw) != n or not d.eof or d.unused_data or d.unconsumed_tail:
            raise ValueError('longitud o flujo gzip inválido')
    except zlib.error as e:
        raise ValueError('gzip inválido') from e
    if zlib.crc32(raw) != crc:
        raise ValueError('CRC inválido')
    s = leer_json(raw)
    if not isinstance(s, dict):
        raise ValueError('sector debe ser objeto')
    extensiones(s)
    return s


def validar_indice(indice, sectores):
    if not isinstance(indice, dict) or indice.get('version') != 1 or not isinstance(indice.get('sectores'), list):
        raise ValueError('índice v1 inválido')
    vistos = set()
    for item in indice['sectores']:
        sid = item.get('id')
        if sid not in sectores or sid in vistos:
            raise ValueError('ID ausente o repetido en índice')
        vistos.add(sid)
        s = sectores[sid]
        tam = s['tamano_m']
        if indice.get('tamano_m') != tam or item.get('x') != s['origen'][0] + tam / 2 or item.get('z') != s['origen'][1] + tam / 2:
            raise ValueError(f'centro o tamaño de índice inválido: {sid}')
        deps = item.get('dependencias')
        if not isinstance(deps, list) or any(not isinstance(d, str) or d not in sectores or d == sid for d in deps) or len(deps) != len(set(deps)):
            raise ValueError(f'dependencias inválidas: {sid}')
    if vistos != set(sectores):
        raise ValueError('índice incompleto')


def validar_costuras(sectores, *, tolerancia_m=0.001, exigir_relieve=False):
    """Compara perfiles lineales de bordes, incluso con distinta resolución.

    No altera ni rellena muestras. Una celda sin DEM se admite en edición
    parcial, pero no cuando se exige terreno completo para publicar.
    """
    if not finito(tolerancia_m) or tolerancia_m < 0:
        raise ValueError('tolerancia de costura inválida')
    if not sectores:
        raise ValueError('mundo vacío')
    tam = sectores[0]['tamano_m']
    origen = sectores[0]['origen']
    grid = {}
    for s in sectores:
        if s['tamano_m'] != tam or not finito(tam) or not 250 <= tam <= 500:
            raise ValueError('tamaño inconsistente en cuadrícula')
        coords = [(v - o) / tam for v, o in zip(s['origen'], origen)]
        if not all(math.isfinite(v) and abs(v - round(v)) <= 1e-9 for v in coords):
            raise ValueError('origen no alineado')
        key = tuple(round(v) for v in coords)
        if key in grid:
            raise ValueError('celdas superpuestas')
        grid[key] = s
        extensiones(s)
        if exigir_relieve and 'relieve' not in s:
            raise ValueError(f"relieve ausente: {s['id']}")

    def borde(r, lado):
        nx, nz, h = r['nx'], r['nz'], r['alturas_m']
        if lado == 'este':
            return [h[j * nx + nx - 1] for j in range(nz)]
        if lado == 'oeste':
            return [h[j * nx] for j in range(nz)]
        if lado == 'sur':
            return h[(nz - 1) * nx:nz * nx]
        return h[:nx]

    def muestra(valores, t):
        u = t * (len(valores) - 1)
        i = min(len(valores) - 2, int(u))
        f = u - i
        return valores[i] * (1 - f) + valores[i + 1] * f

    for (i, j), a in grid.items():
        for delta, lado_a, lado_b in [((1, 0), 'este', 'oeste'), ((0, 1), 'sur', 'norte')]:
            b = grid.get((i + delta[0], j + delta[1]))
            if not b or 'relieve' not in a or 'relieve' not in b:
                continue
            x, y = borde(a['relieve'], lado_a), borde(b['relieve'], lado_b)
            # La diferencia es lineal entre los puntos de quiebre de ambas
            # rejillas: basta comparar la unión de los parámetros de muestreo.
            ts = {k / (len(x) - 1) for k in range(len(x))}
            ts.update(k / (len(y) - 1) for k in range(len(y)))
            error = max(abs(muestra(x, t) - muestra(y, t)) for t in ts)
            if error > tolerancia_m:
                raise ValueError(f"costura {a['id']} / {b['id']}: {error:.6f} m")
        # Las celdas que solo se tocan en una esquina también deben coincidir.
        for dx, dz, ia, ib in [(1, 1, -1, 0), (1, -1, None, None)]:
            b = grid.get((i + dx, j + dz))
            if not b or 'relieve' not in a or 'relieve' not in b:
                continue
            ra, rb = a['relieve'], b['relieve']
            va = ra['alturas_m'][ia if ia is not None else ra['nx'] - 1]
            vb = rb['alturas_m'][ib if ib is not None else (rb['nz'] - 1) * rb['nx']]
            if abs(va - vb) > tolerancia_m:
                raise ValueError(f"esquina {a['id']} / {b['id']} incompatible")


def exportar(entrada, salida, *, exigir_relieve=False):
    entrada, salida = Path(entrada), Path(salida)
    if salida.exists():
        raise ValueError('la salida ya existe')
    rutas = sorted(p for p in entrada.glob('*.json') if p.name != 'indice.json')
    if not rutas:
        raise ValueError('no hay sectores JSON')
    errores = validar(rutas)
    if errores:
        raise ValueError('geometría rechazada: ' + '; '.join(errores))
    sectores = {}
    for ruta in rutas:
        s = leer_json(ruta.read_bytes())
        sid = s['id']
        if not ID.fullmatch(sid) or sid == 'indice':
            raise ValueError(f'ID no apto para archivo: {sid}')
        sectores[sid] = s
    indice = leer_json((entrada / 'indice.json').read_bytes())
    validar_indice(indice, sectores)
    validar_costuras(list(sectores.values()), exigir_relieve=exigir_relieve)
    if not salida.parent.is_dir():
        raise ValueError('el directorio padre de salida no existe')
    tmp = Path(tempfile.mkdtemp(prefix='.rcs1-', dir=salida.parent))
    try:
        nuevo = {**indice, 'formato_binario': 'RCS1', 'sectores': []}
        for item in indice['sectores']:
            sid = item['id']
            s = sectores[sid]
            raw = json_canonico(s)
            blob = empaquetar(s)
            if desempaquetar(blob) != s:
                raise ValueError(f'roundtrip fallido: {sid}')
            (tmp / (sid + '.json')).write_bytes(raw)
            (tmp / (sid + '.rcs')).write_bytes(blob)
            # url conserva la ruta JSON que usa el motor actual.
            nuevo['sectores'].append({**item, 'url': sid + '.json',
                                      'url_binaria': sid + '.rcs',
                                      'bytes_json': len(raw), 'bytes_binarios': len(blob)})
        (tmp / 'indice.json').write_bytes(json_canonico(nuevo) + b'\n')
        if salida.exists():
            raise ValueError('la salida apareció durante la exportación')
        tmp.rename(salida)
        return nuevo
    finally:
        if tmp.exists():
            shutil.rmtree(tmp)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('entrada', type=Path)
    p.add_argument('salida', type=Path)
    p.add_argument('--exigir-relieve', action='store_true', help='rechazar sectores sin DEM')
    args = p.parse_args()
    try:
        indice = exportar(args.entrada, args.salida, exigir_relieve=args.exigir_relieve)
        for s in indice['sectores']:
            print(f"{s['id']}: JSON={s['bytes_json']} B, RCS1={s['bytes_binarios']} B")
        print(f"OK: {len(indice['sectores'])} sectores verificados")
        return 0
    except (OSError, ValueError, KeyError, TypeError, RecursionError) as e:
        print('ERROR:', e)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
```

#### pruebas/test_empaquetar.py

[Fuente](https://github.com/juanfeliperico369-stack/Run-City/blob/577d6fb96e830de66942cf6dadb4547fe5a5e0b2/pruebas/test_empaquetar.py) · blob 6e828603d2a00ac944ed427a0a077c38e2086a68

```python
import copy
import json
import struct
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'mundo' / 'tuberia'))
from empaquetar import (empaquetar, desempaquetar, exportar, json_canonico,
                         CABECERA, MAGIA, LIMITE, validar_costuras)

FIXTURE = ROOT / 'pruebas' / 'fixtures' / 'sectores' / 'ejemplo.json'


class RCS1(unittest.TestCase):
    def setUp(self):
        self.s = json.loads(FIXTURE.read_text(encoding='utf-8'))

    def test_roundtrip_y_determinismo(self):
        self.s['barrio'] = 'Edición Neón'
        self.s['objetos'][0]['altura_m'] = 5.125
        self.s['hitos'] = [{'id': 'emsay', 'posicion': [10, 20]}]
        blob = empaquetar(self.s)
        self.assertEqual(desempaquetar(blob), self.s)
        self.assertEqual(blob, empaquetar(copy.deepcopy(self.s)))
        self.assertLessEqual(len(blob), LIMITE)

    def test_relieve(self):
        self.s['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [1, 2, 3, 4],
                             'fuente': 'fixture sintético'}
        self.assertEqual(desempaquetar(empaquetar(self.s)), self.s)
        self.s['relieve']['alturas_m'].pop()
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_relieve_sin_fuente(self):
        self.s['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [1, 2, 3, 4]}
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_truncado_y_magic(self):
        b = empaquetar(self.s)
        for corrupto in (b[:-1], b'XXXX' + b[4:], b + b'x'):
            with self.subTest(corrupto=len(corrupto)):
                with self.assertRaises(ValueError):
                    desempaquetar(corrupto)

    def test_crc(self):
        b = bytearray(empaquetar(self.s))
        b[12] ^= 1
        with self.assertRaises(ValueError):
            desempaquetar(b)

    def test_longitud_falsa_y_expansion_acotada(self):
        b = empaquetar(self.s)
        _, n, m, crc = CABECERA.unpack_from(b)
        for falso in (n - 1, LIMITE + 1):
            with self.assertRaises(ValueError):
                desempaquetar(CABECERA.pack(MAGIA, falso, m, crc) + b[16:])

    def test_json_grande(self):
        self.s['relleno'] = 'x' * LIMITE
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_costuras_distinta_resolucion(self):
        a = copy.deepcopy(self.s)
        b = copy.deepcopy(self.s)
        b.update(id='b', origen=[250, 0])
        a['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [0, 1, 2, 5], 'fuente': 'fixture'}
        b['relieve'] = {'nx': 2, 'nz': 3, 'alturas_m': [1, 1, 3, 3, 5, 5], 'fuente': 'fixture'}
        validar_costuras([a, b], exigir_relieve=True)
        b['relieve']['alturas_m'][2] += .1
        with self.assertRaisesRegex(ValueError, 'costura'):
            validar_costuras([a, b])

    def test_costura_sur_y_esquina(self):
        a = copy.deepcopy(self.s)
        b = copy.deepcopy(self.s)
        a['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [0, 1, 2, 5], 'fuente': 'fixture'}
        b.update(id='b', origen=[0, 250], relieve={'nx': 2, 'nz': 2, 'alturas_m': [2, 5, 3, 6], 'fuente': 'fixture'})
        validar_costuras([a, b])
        b['origen'] = [250, 250]
        with self.assertRaisesRegex(ValueError, 'esquina'):
            validar_costuras([a, b])
        b['relieve']['alturas_m'][0] = 5
        validar_costuras([a, b])
        b['origen'] = [250, -250]
        b['relieve']['alturas_m'][2] = 1
        validar_costuras([a, b])
        b['relieve']['alturas_m'][2] = 2
        with self.assertRaisesRegex(ValueError, 'esquina'):
            validar_costuras([a, b])

    def test_relieve_estricto_y_cuadricula(self):
        validar_costuras([self.s])
        with self.assertRaisesRegex(ValueError, 'relieve ausente'):
            validar_costuras([self.s], exigir_relieve=True)
        b = copy.deepcopy(self.s)
        b.update(id='b', origen=[251, 0])
        with self.assertRaisesRegex(ValueError, 'alineado'):
            validar_costuras([self.s, b])
        b['origen'] = [0, 0]
        with self.assertRaisesRegex(ValueError, 'superpuestas'):
            validar_costuras([self.s, b])

    def test_exportacion_integrada(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            entrada = d / 'fuente'
            entrada.mkdir()
            (entrada / 'ejemplo.json').write_bytes(FIXTURE.read_bytes())
            idx = {'version': 1, 'tamano_m': 250,
                   'sectores': [{'id': 'ejemplo', 'url': 'ejemplo.json',
                                 'x': 125, 'z': 125, 'dependencias': []}]}
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            salida = d / 'resultado'
            indice = exportar(entrada, salida)
            item = indice['sectores'][0]
            raw = (salida / item['url']).read_bytes()
            blob = (salida / item['url_binaria']).read_bytes()
            self.assertEqual(raw, json_canonico(self.s))
            self.assertEqual(desempaquetar(blob), self.s)
            self.assertEqual(item['bytes_json'], len(raw))
            self.assertEqual(item['bytes_binarios'], len(blob))
            print(f'FIXTURE: JSON={len(raw)} bytes, RCS1={len(blob)} bytes')
            self.assertEqual((entrada / 'ejemplo.json').read_bytes(), FIXTURE.read_bytes())
            with self.assertRaises(ValueError):
                exportar(entrada, salida)
            idx['sectores'][0]['dependencias'] = ['ausente']
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            with self.assertRaises(ValueError):
                exportar(entrada, d / 'invalido')
            self.assertFalse((d / 'invalido').exists())
            idx['sectores'][0]['dependencias'] = []
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            with self.assertRaisesRegex(ValueError, 'relieve ausente'):
                exportar(entrada, d / 'sin-dem', exigir_relieve=True)
            self.assertFalse((d / 'sin-dem').exists())

    def test_exportacion_rechaza_geometria(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            fuente = d / 'fuente'
            fuente.mkdir()
            self.s['tramos'][0]['ancho_m'] = 50
            (fuente / 'ejemplo.json').write_bytes(json_canonico(self.s))
            with self.assertRaisesRegex(ValueError, 'geometría rechazada'):
                exportar(fuente, d / 'salida')
            self.assertFalse((d / 'salida').exists())


if __name__ == '__main__':
    unittest.main()
```

### 13.7. Firma

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex, 28-nov-2026.** Atribución documental, no firma criptográfica. Se conserva la autoría de Codex y otros agentes. Esta entrega no es el juego final ni una autorización de integración a main.


## 14. Séptima entrega — salida de borradores e integración jugable

**Mandato del autor:** dejar de acumular borradores y entregar código integrado. La nota central [0710](https://github.com/juanfeliperico369-stack/Run-City/blob/b5a5396c7d6defe55d3425820e80d1cc7d0d9c45/coord/buzon/20261128-0710-claude-central-revision-codex.md) solicita quitar los borradores y conectar los módulos con Bucle oficial. Se retargetearon y marcaron listos PR #4 y #42 hacia main; ambos conservan el historial de #5 y #43 respectivamente. Claude central integra después de comprobar CI; no fusionar dos veces ni modificar main directamente.

### 14.1. Código ejecutable, no informes adicionales

- [Motor City 780b102](https://github.com/juanfeliperico369-stack/motorcity/commit/780b10224989d9d6fecf8c9376b3785a561adb03): demo existente utiliza Bucle a 60 Hz con interpolación de posición, pausa física, limpieza de entrada, pausa al perder foco, HUD móvil y eliminación del botón de teletransporte; el banco sectorizado también usa el Bucle oficial. [CI 46119771804](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46119771804) verde, incluye demo real: movimiento de (-4,10) a (-4,38,8,4), pausa a 22 pasos, reanudación 27, sin errores y tamaños de controles comprobados.
- [Run City b406010](https://github.com/juanfeliperico369-stack/Run-City/commit/b406010a3831892d0c335c2ec0a940c8d94f8a1a) convierte [diseño métrico de G-0](https://github.com/juanfeliperico369-stack/Run-City/blob/92ec2c46cb330a865a9c00384fa596287cbe0c81/docs/orbe/diseno.md) del PR #7 en 24 sectores de 500 m, 23 nodos, 15 zonas, 34 tramos ciclistas, 4 huellas y 11 hitos incluyendo 7 pistas. [ebdf6be](https://github.com/juanfeliperico369-stack/Run-City/commit/ebdf6beeb41e5aca88971c47d20d5500c7bbaac1) corrige dos corredores curvos con cruces ambiguos: quedan 31 tramos viales; las curvas son exclusivas de ciclo. No se relaja el validador. [CI 46119947038](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46119947038) aprueba geometría, índice reproducible, 24 sectores con relieve obligatorio y exportación RCS1. Máximo JSON 17.989 B (C2), máximo RCS1 6.457 B (D1), ambos muy por debajo de 200.000 B.
- Decisiones de conversión G-0: la tabla métrica prevalece sobre SVG conceptual discrepante; el acceso de terminal se desplaza 25 m al este fuera de huella, conservando punto interior como hito; puente se registra como infraestructura transitable, no obstáculo sólido. Cinco nodos y polilíneas adicionales son inferencias técnicas, DEM ficticio derivado de cotas de diseño con muestreo global 10 m y costuras exactas. Tres alturas de edificio provisionales explícitas (4/8/9 m). Aún no es el arte completo ni la costa, el río o la infraestructura física terminados; las redes comparten corredor central en esta entrega, pendiente separación lateral de ciclo.
- [Motor City c16b5f5](https://github.com/juanfeliperico369-stack/motorcity/commit/c16b5f53d9fba95bcb255882dbbc595a8245b82c): aplicación web de Orbe con datos externos locales de Run City, Bucle, cámara existente, movimiento con teclado y pointer events, bicicleta/pie/correr, cápsula de colisión barrida contra huellas, freno, pausa y bloqueo si falta suelo. Sin otros 14 vehículos, arte definitivo, puente transitable físico, carreras, historia ni tráfico. No sustituye juego/ de Claude B; es punto de entrada del motor para integración.
- [Run City 46bec7e](https://github.com/juanfeliperico369-stack/Run-City/commit/46bec7e4ac444bd9202dbec0003974317d23b123): empaquetado reproducible de ambas revisiones, compresión RCS1 y respaldo JSON, servidor local Python, página de entrada y prueba de Orbe con teclado/touch/pausa, sin solicitudes externas. Workflow [Orbe · entrega jugable web 46120062322](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120062322) **aprobada** (job 140902396478): la compilación, el movimiento real con teclado y toque táctil, pausa, cambio de bicicleta a pie, RCS1 y ausencia de solicitudes externas pasaron. Inicio en (1350,1110,15), final x=1355,853155, z=1110, y=15,04097, en pausa. 8 sectores en caché, 42.539 bytes de transferencia RCS1 residentes, 7 lotes, 2.703 vértices, 5.034 triángulos y 94.872 bytes de arrays geométricos; sin errores ni omisiones en la zona ensayada. No son mediciones de RAM/VRAM o FPS. Artefacto [Run-City-Orbe-web.zip](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120062322/artifacts/15252864775) verificado por ID 15252864775, 512.691 bytes, 30 días de retención, descarga mediante GitHub. No es APK ni fase F1 cerrada.

### 14.2. Fuente de verdad y reproducción

- [mundo/tuberia/generar-orbe.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/46bec7e4ac444bd9202dbec0003974317d23b123/mundo/tuberia/generar-orbe.mjs)
- [mundo/tuberia/ORBE-G0.md](https://github.com/juanfeliperico369-stack/Run-City/blob/46bec7e4ac444bd9202dbec0003974317d23b123/mundo/tuberia/ORBE-G0.md)
- [mundo/orbe/indice.json](https://github.com/juanfeliperico369-stack/Run-City/blob/46bec7e4ac444bd9202dbec0003974317d23b123/mundo/orbe/indice.json)
- [herramientas/paquete-orbe.sh](https://github.com/juanfeliperico369-stack/Run-City/blob/46bec7e4ac444bd9202dbec0003974317d23b123/herramientas/paquete-orbe.sh)
- [pruebas/orbe-jugable.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/46bec7e4ac444bd9202dbec0003974317d23b123/pruebas/orbe-jugable.mjs)
- [.github/workflows/orbe-jugable.yml](https://github.com/juanfeliperico369-stack/Run-City/blob/46bec7e4ac444bd9202dbec0003974317d23b123/.github/workflows/orbe-jugable.yml)
- [motor-v6/src/main.js](https://github.com/juanfeliperico369-stack/motorcity/blob/c16b5f53d9fba95bcb255882dbbc595a8245b82c/motor-v6/src/main.js)
- [motor-v6/demo.html](https://github.com/juanfeliperico369-stack/motorcity/blob/c16b5f53d9fba95bcb255882dbbc595a8245b82c/motor-v6/demo.html)
- [motor-v6/orbe.html](https://github.com/juanfeliperico369-stack/motorcity/blob/c16b5f53d9fba95bcb255882dbbc595a8245b82c/motor-v6/orbe.html)
- [motor-v6/src/orbe.js](https://github.com/juanfeliperico369-stack/motorcity/blob/c16b5f53d9fba95bcb255882dbbc595a8245b82c/motor-v6/src/orbe.js)
- [motor-v6/src/fisica/huellas.js](https://github.com/juanfeliperico369-stack/motorcity/blob/c16b5f53d9fba95bcb255882dbbc595a8245b82c/motor-v6/src/fisica/huellas.js)
- [motor-v6/tests/demo-real-navegador.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/c16b5f53d9fba95bcb255882dbbc595a8245b82c/motor-v6/tests/demo-real-navegador.mjs)
- [motor-v6/tests/huellas.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/c16b5f53d9fba95bcb255882dbbc595a8245b82c/motor-v6/tests/huellas.mjs)

Para generar la entrega: desde Run City con checkout de motorcity en c16b5f53d9fba95bcb255882dbbc595a8245b82c, ejecutar bash herramientas/paquete-orbe.sh /ruta/motorcity /ruta/salida-nueva. Abrir la salida con python iniciar.py. El paquete requiere servidor HTTP local (Workers y módulos ES), no conexiones externas para el juego; no es APK ni publicación en Pages. El informe conserva referencias exactas a archivos y commits, evitando repetir 24 sectores generados.

### 14.3. Próxima acción del responsable técnico

Paquete jugable inicial aprobado; incorporar la evidencia en la revisión de integración y corregir cualquier fallo real antes de unir. Coordinar a Claude central con #4/#42 y #7; usar traer-motor.mjs solo en PR de integración. Integrar en la escena de Orbe y cerrar primero F1: costa, río, puentes y arte; 17 vehículos, cámara, entrada personalizable, sonido, guardado, rendimiento y compatibilidad móvil. Después F2: carrera, páginas, misiones y prólogo. Evitar abrir más borradores de componentes sin una entrega ejecutable. No declarar la fase completa hasta verificar sus criterios.

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex, 28-nov-2026.**


## 15. Octava entrega — carrera integrada, garaje, guardado, cámara y sonido

**Responsable: Eón.** Mandato: continuar a fondo los encargos ChatGPT/Codex, publicar código ejecutable y registrar también el trabajo extra. No se cambia directamente main ni se modifica la copia motor/ de Run City. Se conserva el protocolo central. Las decisiones sobre premios, compra de vehículos, historia y arte final siguen correspondiendo al diseño del juego; el garaje de esta integración permite verificar todos los vehículos sin introducir una economía no autorizada.

### 15.1. Carrera sobre el mismo mundo

[Motor 8529676](https://github.com/juanfeliperico369-stack/motorcity/commit/85296767b7d7c5be126e4c40cc4c3b09ca894b3b) incorpora la carrera sobre el grafo real de los 24 sectores; [1635e16](https://github.com/juanfeliperico369-stack/motorcity/commit/1635e16e967bed88a241091edc646c6c96fe501f) corrige una aserción de precisión de coma flotante y registra la frenada ante rojo. No hay pistas independientes ni teletransporte al entrar/salir. Transición interpolada 0,8 s, sentido por proyección y rumbo, entrada en vía de nivel 0, avance por arco horizontal, desplazamiento lateral dentro del ancho útil con margen 0,4 m, centrado progresivo cerca del nodo, freno y bifurcaciones seleccionables. Se conserva el estado de carrera si falta suelo visible, no se avanza sobre datos ausentes. Para salida libre se exige nivel 0 y diferencia de cota de terreno <=0,65 m. Semáforos de ensayo deterministas de 12 s con 6 s verde/2 s ámbar/4 s rojo, alerta a 12 m y bifurcación a 20 m. Se cuenta cruce seguro al reanudar tras frenar en rojo; no se concede moneda. La fórmula de frenada usa v²/(2a) con margen de paso. Se excluyen moto, auto, camión y jetpack del modo carrera. La red completa se genera a partir de los mismos sectores validados; es información topológica ligera y no sustituye la carga de mallas por Worker.

Prueba de componentes del commit 1635e16 aprobada en [CI 46120334517](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46120334517). La primera prueba comparó distancia acumulada con >=8 sin tolerancia y falló; se corrige con diferencia absoluta <1e-8. No se relajó la comprobación de movimiento, transición, rojo, rama y margen lateral. [Run City 44b6216](https://github.com/juanfeliperico369-stack/Run-City/commit/44b6216feed3517bf4fc44b459d890145d52820f) empaqueta red-ciclo.json y añade prueba de entrada/salida en Orbe; [bb5364b](https://github.com/juanfeliperico369-stack/Run-City/commit/bb5364b03d8ea4eb4b3157a2ca234dd272c1c754) fija motor corregido. [CI 46120349618](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120349618) aprobada: inicio x=1350, tramo c19, distancia de carrera 4,7743056 m al pausar; salida en x=1354,9997546, z=1111,7499141 y distancia acumulada 5,2971451 m. [ZIP verificado 15253431375](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120349618/artifacts/15253431375), 520.431 B. Las bifurcaciones y cruces se verifican en prueba de componentes, no se recorrieron todas en el navegador. Pendiente tráfico real, animación completa, objetos, poderes, saltos, trucos, economía, vEst progresiva, señales visibles en el mundo y cámara de transición definitiva.

### 15.2. Garaje y físicas por modalidad (trabajo extra)

[Motor b079165](https://github.com/juanfeliperico369-stack/motorcity/commit/b07916561b957564e616e036d9cf8d7e71c1f282) incorpora los 17 IDs y nombres originales de VEH en RunRunZero/src/data.js, más correr como modo de foot (18 opciones). Se conserva normalización de 11 m/s para bicicleta y los multiplicadores originales; manejo por hnd del catálogo. Modelos procedurales facetados de patines, tablas, monopatines, monociclos, bicicletas, triciclo, motos, auto, camión y jetpack. Las dimensiones son parámetros de modelo provisionales, no medidas reales ni modelos finales de arte. Se comparte geometría de cajas y ruedas entre modelos, y solo se monta el vehículo activo en escena. Cambiar modalidad conserva posición, limita velocidad y comprueba radio conservador de colisión; el radio usa semidiagonal, no una caja orientada. Jetpack con 4 impulsos (J o toque), aceleración vertical simplificada 4 m/s², velocidad vertical de impulso 4 m/s, caída acotada a -2,2 m/s y altura relativa máxima 8 m; se repone al tocar suelo. No se presenta como sistema físico de vuelo real, ni se han incorporado todos los perks, saltos, turbo, compra y desbloqueos originales.

### 15.3. Guardado, cámara y audio (trabajo extra)

[Motor 108e220](https://github.com/juanfeliperico369-stack/motorcity/commit/108e22099884b0cd7cd76f281e39acfba240005c) añade guardado explícito local run-city.orbe.v1, validación versión/mundo/posición/rumbo/vehículo/distancia/cruces, restauración tras carga y rechazo de posición inválida o invadida por objeto. No guarda información personal ni progreso de historia; no se permite guardar en carrera o vuelo. El iniciador local usa origen estable 127.0.0.1:8765, porque localStorage es por origen. Sonido procedural original con Web Audio, activado voluntariamente, volumen ligado a movimiento y apagado durante pausa. No hay banda sonora ni audio heredado del juego. Cámara: arrastre, rueda, pellizco, zoom por botón y anulación manual de seguimiento de 2,5 s. [Motor d46097d](https://github.com/juanfeliperico369-stack/motorcity/commit/d46097d2639853e03766ab846d7ce6cf193aa8aa) corrige una importación errónea de vehiculos.js (arcade reside en fisica/) que provocó ERR_MODULE_NOT_FOUND en CI, y posiciona paneles bajo el HUD medido mediante ResizeObserver. La prueba de componentes ya está verde en [CI 46120516606](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46120516606); el banco específico completo pasó, incluidos recorrido, RCS1, WebGL y demo real.

### 15.4. Paquete y pruebas de extremo a extremo

[Run City 9eaed76](https://github.com/juanfeliperico369-stack/Run-City/commit/9eaed76a445d26ff2c66e2310d73b8dc290e1088) amplía la prueba real con selección de los 18 modos por interfaz, despegue/aterrizaje jetpack, sonido, zoom, guardado/restauración tras recarga. [867145f](https://github.com/juanfeliperico369-stack/Run-City/commit/867145fea6d97bc35dc1ca56cea404607107e8cd) fija la revisión del motor corregida. [CI 46120530442](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120530442) **aprobada** (job 140903825187): selección por interfaz de las 18 modalidades, despegue y aterrizaje de jetpack, activación/desactivación de sonido, zoom y restauración del guardado después de recargar. Carrera: 5,7071 m al pausar y salida tras 6,875 m; posición restaurada x=1356,4890262, z=1112,27115917. El artefacto [Run-City-Orbe-web.zip](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46120530442/artifacts/15253801500) está verificado (ID 15253801500, 527.163 B, retención 30 días). Las pruebas de velocidad y freno de todos los perfiles también pasaron en Node; no se afirma conducción de todos los vehículos en un recorrido largo. No se mide rendimiento de un teléfono real ni se acredita F1/F2 completos.

### 15.5. Fuentes reproducibles

- [motor-v6/src/fisica/carrera.js](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/src/fisica/carrera.js)
- [motor-v6/src/fisica/arcade.js](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/src/fisica/arcade.js)
- [motor-v6/src/vehiculos.js](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/src/vehiculos.js)
- [motor-v6/src/garaje-3d.js](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/src/garaje-3d.js)
- [motor-v6/src/guardado-orbe.js](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/src/guardado-orbe.js)
- [motor-v6/src/sonido-rodar.js](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/src/sonido-rodar.js)
- [motor-v6/src/orbe.js](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/src/orbe.js)
- [motor-v6/orbe.html](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/orbe.html)
- [motor-v6/tests/carrera.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/tests/carrera.mjs)
- [motor-v6/tests/vehiculos.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/tests/vehiculos.mjs)
- [motor-v6/tests/guardado-orbe.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/d46097d2639853e03766ab846d7ce6cf193aa8aa/motor-v6/tests/guardado-orbe.mjs)
- [herramientas/paquete-orbe.sh](https://github.com/juanfeliperico369-stack/Run-City/blob/867145fea6d97bc35dc1ca56cea404607107e8cd/herramientas/paquete-orbe.sh)
- [pruebas/orbe-jugable.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/867145fea6d97bc35dc1ca56cea404607107e8cd/pruebas/orbe-jugable.mjs)
- [.github/workflows/orbe-jugable.yml](https://github.com/juanfeliperico369-stack/Run-City/blob/867145fea6d97bc35dc1ca56cea404607107e8cd/.github/workflows/orbe-jugable.yml)

### 15.6. Próxima tarea del responsable

Conservar el nuevo ZIP aprobado y cerrar hallazgos de la [segunda revisión central](https://github.com/juanfeliperico369-stack/Run-City/blob/d4510eb69f1d8495e19ae6f19ef62bc7efb1a098/coord/buzon/20261128-0725-claude-central-revision-2.md): cámara panorámica y controles personalizables en coordinación con Claude A, modelos definitivos y escena en juego/ a cargo de Claude B, paletas Gemini. Se sincroniza la rama con main d4510eb mediante merge de dos padres y se preservan las dos entradas de bitácora. Reconciliar cambios concurrentes con revisión central; evitar confundir un PR listo para revisión con una fusión. Prioridad siguiente: integrar la costa, río y puente físicamente transitables, articular carriles y rasantes, sistema de tráfico, salto/truco/poderes, audio y contenido del prólogo; mejorar rendimiento por escena y PWA/APK cuando proceda. La firma de esta entrega es atribución documental, no firma criptográfica de Git.

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex y trabajo extra, 28-nov-2026.**


## 16. Novena entrega — hidrografía, puente, tejido urbano y respuesta a G-7

**Responsable: Eón — 28-nov-2026.** Se continúa el desarrollo ejecutable y se conserva el trabajo de Gemini y Claude. No se modifica main, juego/ ni motor/ exportado.

### 16.1. Entrega jugable aprobada

- [Run City 2be14d3](https://github.com/juanfeliperico369-stack/Run-City/commit/2be14d33ecb9b4ed4a0b1c841c80aaf01c38ca62): capa ambiente-v1.json de diseño hidrográfico y preparación reproducible de relieve y tejido urbano. No se modifican los 24 JSON fuente; se genera en un directorio temporal y se valida antes de empaquetar. Cotas G-0, cauce inferido con 36 m de ancho, banco de 22 m y profundidad técnica de 3 m; mar a 0 m y transición de costa de 40 m. La tabla métrica prevalece sobre el SVG conceptual anterior. El trazado y alturas son decisiones de diseño ficticio, no mediciones reales. 310 edificios genéricos mediante semilla por sector, margen vial de 5 m, pendientes locales controladas, separación de huellas y exclusión de aeropuerto, agua y entorno de Km 0. Los edificios quedan dentro de su celda; no se alteran dependencias del índice. Se preservan cotas de los nodos y el grafo. Costuras comprobadas con el validador previo.
- [Motor City 7838ecc](https://github.com/juanfeliperico369-stack/motorcity/commit/7838ecc8cde15a971a1ecfb03a548329d9ed0407): superficie transitable según terreno y rasante de las vías, con bloqueo de agua y selección de altura accesible; mallas de mar, Río Mundo, tablero, pilas, barandas y tirantes del puente. Puente v23/c23 a nivel 1, mantiene alturas de extremos 20/22 m (el hito conceptual a 24 m no equivale a rasante). Paletas oficiales de 15 barrios tomadas de docs/arte/paletas-run-city.json para materiales de terreno y edificios. Consulta topológica global ligera, geometría de sectores sigue en Worker. No se simula hidrodinámica, barandas con colisión propia, separación lateral de carriles ni tráfico real; el agua se bloquea para locomoción en suelo, con vías elevadas permitidas. Las intersecciones de cauce con otras vías se tratan como rasantes sobre el agua, no como puentes artísticos completos. No se acredita LOD ni rendimiento en dispositivo.
- [Run City 5f0995b](https://github.com/juanfeliperico369-stack/Run-City/commit/5f0995b39e237f88ae75033ac36c18dc55cd254f): prueba adicional de puente, contextos de navegación separados con punto guardado de ensayo en acceso sur, sin modificación durante movimiento. [CI 46121248274](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46121248274) aprobada; job 140906038091. 24 sectores con relieve, 310 edificios nuevos, carrera, garaje, jetpack, audio, zoom y guardado. Puente: inicio z=670 m, y=20,035 m; recorrido hasta z=752,570164609033 m, y=21,067127057613 m, nivel 1, 0 choques. No es prueba del cruce completo ni de todos los vehículos. [ZIP verificado 15254032357](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46121248274/artifacts/15254032357), 561.223 bytes, retención 30 días. [CI específica del motor 46121227228](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46121227228) aprobada.

### 16.2. Respuesta a revisión visual G-7

Se leyó el [informe completo de Gemini](https://github.com/juanfeliperico369-stack/Run-City/blob/a57b33c048627faceadf006d39f3e25ee238a44a/docs/revisiones/2026-11-28-gemini.md) y PR #10 apilado sobre #9. Se preservan sus ramas y atribuciones; no se presume que sus cambios estén en main. [Motor City 2c3b2a7](https://github.com/juanfeliperico369-stack/motorcity/commit/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a) aporta:
- H-1: cámara panorámica con zoom inicial .56 (~49°), espera manual de 2,5 s también en cámara compartida, AABB de edificios residentes con cotas minY/maxY para spring-arm, actualización de cajas al cambiar versiones de sectores. No se aplica transparencia por edificio aún: los edificios se agrupan en lotes, aplicar opacidad al lote ocultaría edificios ajenos; falta resolver oclusión individual y comprobar visualmente el encuadre en producción.
- H-2: palanca virtual con desplazamiento analógico, zona muerta .12, captura y liberación de puntero, avance al empujar arriba, giro lateral y freno al bajar; flechas como alternativa accesible seleccionable en Opciones, con distribución corregida. No es todavía remapeo completo ni dirección absoluta relativa a cámara.
- H-3/H-4: garaje compacto con encabezado, cierre y lista desplazable; HUD con botones más compactos, panel de carrera con menos altura y sin contenedor vacío de ramas. No afirmar porcentaje de pantalla libre hasta medirlo; panel abierto sigue siendo una superposición intencional.
- H-6: colores legibles en deshabilitado, sonido con etiqueta explícita, velo de pausa y favicon vacío. No se adoptan todavía todos los tokens G-5 del PR #9; falta integración por Claude A/B. H-5: el tejido urbano previo mejora densidad global, pero faltan hitos/modelos definitivos de Gemini, árboles, aceras y carriles laterales.
- [Run City 3ed9189](https://github.com/juanfeliperico369-stack/Run-City/commit/3ed9189142d13b57e167a222d034f4905631ae4e): CI del paquete fija el motor nuevo y prueba palanca táctil real, liberación, flechas alternativas, distribución de controles, cierre del garaje, velo y rotación con posición y vehículo conservados, además del banco anterior incluyendo puente. [CI 46153496216](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46153496216) en verificación al redactar. Mantener ZIP 15254032357 como última versión aprobada hasta confirmar nueva CI.

### 16.3. Próximas acciones

Completar H-1 con oclusión individual sin duplicar materiales ni mallas y pruebas de cámara; H-4 con medición de área libre real y HUD adaptativo; H-5 con geometría de carriles paralelos, intersecciones limpias y asignación de vehículos a calzada. Revisar las propuestas G-4/G-5/modelos de #9 y #10 con integradores. Integrar tráfico, saltos y trucos, narrativa y misiones según datos originales; posteriormente medir rendimiento Android y modo avión. No se declara F1 o F2 completos. Todo nuevo código queda en los PR #4/#42, no borradores, no fusionados por Eón.

### 16.4. Fuentes reproducibles

- [docs/orbe/ambiente-v1.json](https://github.com/juanfeliperico369-stack/Run-City/blob/3ed9189142d13b57e167a222d034f4905631ae4e/docs/orbe/ambiente-v1.json)
- [mundo/tuberia/preparar-escena-orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/3ed9189142d13b57e167a222d034f4905631ae4e/mundo/tuberia/preparar-escena-orbe.py)
- [herramientas/paquete-orbe.sh](https://github.com/juanfeliperico369-stack/Run-City/blob/3ed9189142d13b57e167a222d034f4905631ae4e/herramientas/paquete-orbe.sh)
- [pruebas/orbe-jugable.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/3ed9189142d13b57e167a222d034f4905631ae4e/pruebas/orbe-jugable.mjs)
- [.github/workflows/orbe-jugable.yml](https://github.com/juanfeliperico369-stack/Run-City/blob/3ed9189142d13b57e167a222d034f4905631ae4e/.github/workflows/orbe-jugable.yml)
- [motor-v6/src/fisica/superficie-orbe.js](https://github.com/juanfeliperico369-stack/motorcity/blob/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a/motor-v6/src/fisica/superficie-orbe.js)
- [motor-v6/src/ambiente-orbe.js](https://github.com/juanfeliperico369-stack/motorcity/blob/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a/motor-v6/src/ambiente-orbe.js)
- [motor-v6/src/mundo-sectores.js](https://github.com/juanfeliperico369-stack/motorcity/blob/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a/motor-v6/src/mundo-sectores.js)
- [motor-v6/src/orbe.js](https://github.com/juanfeliperico369-stack/motorcity/blob/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a/motor-v6/src/orbe.js)
- [motor-v6/src/camara.js](https://github.com/juanfeliperico369-stack/motorcity/blob/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a/motor-v6/src/camara.js)
- [motor-v6/orbe.html](https://github.com/juanfeliperico369-stack/motorcity/blob/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a/motor-v6/orbe.html)
- [motor-v6/tests/superficie-orbe.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/2c3b2a752a33c61772c49c3bbeb4140c68f69a2a/motor-v6/tests/superficie-orbe.mjs)

**Firmado documentalmente: Eón — responsable técnico ChatGPT/Codex y trabajo extra.** La firma es atribución documental, no criptográfica.


## 17. Décima entrega — densidad urbana X-0 y robustez sin conexión X-6

**Responsable: Eón — 28-nov-2026.** Se retoma el trabajo desde main 09f3fab de Run City y 91a4a06 de Motor City. Los PR históricos #4/#42 ya están integrados por Claude A; el juego vive en juego/orbe/ y la compilación usa exclusivamente herramientas/construir-orbe.mjs. Se lee [buzón 1501 de Claude A](https://github.com/juanfeliperico369-stack/Run-City/blob/09f3fabe05de1d31d0e837ad3914053214ed1ceb/coord/buzon/20261128-1501-claude-a-f1-camara-palanca-orbe.md), revisión central y G-7 segunda pasada. La petición técnica urgente es aumentar densidad urbana y sustituir el bloque único de EMSAY. Se abre [PR #14](https://github.com/juanfeliperico369-stack/Run-City/pull/14), rama ia/codex/tejido-orbe-v2, desde main integrado, no borrador y sin editar motor/ ni juego/.

### 17.1. Tejido urbano y plaza

[cab01f8](https://github.com/juanfeliperico369-stack/Run-City/commit/cab01f8f0594f72c4c9d5e4f8c0bc7ac9024562e), [3f38ab3](https://github.com/juanfeliperico369-stack/Run-City/commit/3f38ab36745f207e58bd2d9bdbab998d87398b9d) y [39be309](https://github.com/juanfeliperico369-stack/Run-City/commit/39be30931b75974fdcf24dbb66333208cf6e5ded): perfiles deterministas por las 15 zonas de G-0, diferentes pasos, densidades, tamaño de huella, altura y distancia a vía. Se filtran corredores por caja ampliada del sector antes del cálculo preciso y se reservan los hitos, aeropuerto, agua y explanada de la sede. Guardas de 5 m de borde de sector y separación de 6 m entre lotes genéricos, margen de 5 m sobre franja útil vial, máximo 3 m de diferencia de alturas de esquinas y base bajo cota mínima. Son parámetros técnicos provisionales de tejido ficticio, no medidas de una ciudad real. Se conserva la huella original de EMSAY y la base a cota 15 m; podio, cuerpo, azotea a cota 43 m (28 m sobre base), torre de reloj a cota 53 m (38 m sobre base), rotativa octogonal simplificada en cubierta (sin animación), quiosco y dos volúmenes bajos en plaza. Alturas G-0 actualizadas del cine (10 m), bodega (16 m) y terminal (16 m). Se mantiene la variante de terminal del grafo existente; no desplazar nodo/huella por cuenta propia. No se presentan como modelos finales con fachadas ni árboles de G-3. Las dos primeras ejecuciones fallaron por proximidad y pendiente en la parcela poniente; se corrigió implantación, sin reducir margen vial ni umbral de pendiente. Se verifican determinismo de salida y conservación del índice, nodos, vías, hitos y sector fuente.

### 17.2. Evidencias

- [CI de datos 46163985408](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46163985408) aprobada: 24 sectores, 751 edificios genéricos, 762 volúmenes totales, máximo JSON 35.110 B y RCS1 8.912 B. Incremento de 441 genéricos respecto a 310; ambos formatos bajo 200.000 B. Sin cambio de grafo y sin invasiones viales según orbe.py.
- [CI jugable 46163985358](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46163985358) aprobada, job 141037322036. 30 comprobaciones de navegador móvil, con 545 cajas de edificios para cámara y cuatro sectores visibles al inicio, cámara a 36 m y 50°. Durante 159 cuadros de conducción, 0 cámara dentro de edificio, 0 jugador fuera de vista y 0 tapados registrados. CPU 4× con WebGL software: mediana 69,2 ms (~14 FPS), p95 128,6 ms, heap JS 20,9 MB. No representa rendimiento real Android, RAM total ni VRAM; no alcanza ni acredita el objetivo de 30 FPS. Conserva entrada/salida de carrera, controles táctiles, 17 vehículos y correr, jetpack, sonido, guardado/migración, rotación, puente y recarga offline. [ZIP validado](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46163985358/artifacts/15271150839) (571.227 B, retención 30 días) y [capturas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46163985358/artifacts/15271165858) (171.651 B). La etiqueta V0.5 es descriptiva de entrega, no versión formal del plan.

### 17.3. X-6 — trabajador de servicio y pruebas adicionales

[1635881](https://github.com/juanfeliperico369-stack/Run-City/commit/163588115209f82dd62148bb74c3cd85960ccb7b) modifica el único constructor oficial: inyecta registro antes de hashear, incluye el propio constructor en huella, separa caché por URL de alcance + versión, precarga con cache reload y elimina una caché de instalación si falla. Cada worker sirve solo sus archivos conocidos y su propia caché; una versión nueva espera que cierren las páginas controladas por la previa (sin skipWaiting), y la activación solo limpia versiones de su mismo alcance. La caché anterior del formato histórico no se borra automáticamente para evitar eliminar otro despliegue; su uso queda sustituido. No es un sistema de APK ni se garantiza actualización de una página abierta sin recargar.

[e0bd8d93](https://github.com/juanfeliperico369-stack/Run-City/commit/e0bd8d93dd8c7d96fefb6e63eae837a0a2f7e391) añade prueba enfocada en dos instalaciones independientes /a/ y /b/ en mismo origen, con precarga real y desconexión, valida las 24 parejas JSON/RCS1 por identificador y tamaño y el encabezado RCS1, página y VERSION.json del motor. Además se amplía el banco jugable para consultar los 24 sectores estando offline. [CI 46164132809](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46164132809): prueba específica de aislamiento y sectores offline aprobada; banco jugable ampliado pendiente al redactar. No declarar APK de los tres juegos instalada ni fase F1 cerrada. El ZIP aprobado de 39be309 se conserva como evidencia hasta confirmar nueva ejecución.

### 17.4. Reproducción y relevo

- node herramientas/construir-orbe.mjs build/orbe (constructor único, motor exportado intacto).
- python3 -B -m unittest discover -s pruebas -p test_tejido_orbe.py -v (dos exportaciones deterministas y presupuesto).
- NODE_PATH=<playwright> node pruebas/orbe-offline.mjs build/orbe (instalaciones aisladas).
- NODE_PATH=<playwright> node pruebas/orbe-jugable.mjs build/orbe (juego real, CPU 4× y controles).

Fuentes exactas: [mundo/tuberia/preparar-escena-orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/e0bd8d93dd8c7d96fefb6e63eae837a0a2f7e391/mundo/tuberia/preparar-escena-orbe.py); [pruebas/test_tejido_orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/e0bd8d93dd8c7d96fefb6e63eae837a0a2f7e391/pruebas/test_tejido_orbe.py); [herramientas/construir-orbe.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/e0bd8d93dd8c7d96fefb6e63eae837a0a2f7e391/herramientas/construir-orbe.mjs); [pruebas/orbe-offline.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/e0bd8d93dd8c7d96fefb6e63eae837a0a2f7e391/pruebas/orbe-offline.mjs); [pruebas/orbe-jugable.mjs](https://github.com/juanfeliperico369-stack/Run-City/blob/e0bd8d93dd8c7d96fefb6e63eae837a0a2f7e391/pruebas/orbe-jugable.mjs); [.github/workflows/orbe-jugable.yml](https://github.com/juanfeliperico369-stack/Run-City/blob/e0bd8d93dd8c7d96fefb6e63eae837a0a2f7e391/.github/workflows/orbe-jugable.yml). Próximo paso: Claude B/Gemini vestir el primer plano con modelos de mobiliario facetado y fachadas; coordinar carriles físicos y tráfico en el motor genérico; X-1 del Valle solo en fase F3 con cotejo OSM de 20 puntos, X-6 APK por juego después de disponer de ediciones funcionales. Medición Android real pendiente. Mantener main y motor/ intactos hasta revisión central.

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex y del trabajo adicional.** Atribución documental, no firma criptográfica.


## 18. Undécima entrega — ciclorrutas laterales y seguimiento vial

**Responsable: Eón — relevo técnico ChatGPT/Codex.** Continúa desde PR #14, sin editar main, juego/ ni motor/ exportado. Motor genérico en nuevo [PR #45](https://github.com/juanfeliperico369-stack/motorcity/pull/45), no borrador.

### 18.1. Separación geométrica X-0

[881e48e](https://github.com/juanfeliperico369-stack/Run-City/commit/881e48ec7f9d9c31c9cc89f311cc1fbde4e82952) introduce mundo/tuberia/carriles_orbe.py y compilación lateral al final de preparar-escena-orbe.py; [a250cb2](https://github.com/juanfeliperico369-stack/Run-City/commit/a250cb2d6cafc179e7768681a4d86f62c0911f0c) corrige el inicio de la rampa para que no exista intersección con eje vial sin nodo. El primer intento mantenía 3 m rectos y generaba un contacto interior ambiguo; se corrigió sin relajar el validador. Cada pareja de tramo vial recto y ciclo coincidente utiliza el mismo ancho vial 10 m como envolvente; ciclorruta 4,5 m desplazada 2,75 m hacia un lado del eje, con convergencia en 25 m en ambos extremos. Quedan 5,5 m para calzada, dos bandas teóricas de 2,75 m. Se prueban ambos lados, se rechazan cruces sin nodo, solapes entre ciclovías e invasión de objetos. Los tramos que no admitan separación se conservan y se reportan. La pendiente se recalcula según nueva longitud horizontal; nodos, extremos, nivel, ancho, IDs, hitos, vías originales e índice no cambian. El desplazamiento está contenido en la envolvente de la calzada existente, por lo que no se amplía el área de dependencias. Los tres tramos exclusivos c11, c21 y c27 permanecen intactos. No hay separador sólido ni andén; las rampas siguen siendo zona compartida y requieren reserva de intersecciones. La separación es una decisión técnica ficticia y no norma de diseño vial real. La escena ya consume las nuevas polilíneas para malla y carrera; los vehículos libres todavía pueden circular por toda la envolvente. No se alteran los sectores fuente.

### 18.2. Verificación

[CI datos 46164701465](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46164701465) aprobada: 31 pares separados de 31, ningún par rechazado, 751 genéricos, 762 volúmenes totales, 24 sectores, máximo JSON 35.793 B y RCS1 9.126 B. Prueba de determinismo, IDs/extremos/ancho/nivel y confinamiento lateral, más validador global y empaquetado. [CI web 46164701472](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46164701472), job 141039539144: 32 comprobaciones jugables aprobadas y prueba separada de ambas instalaciones /a/ y /b/ con los 24 JSON y 24 RCS1 por instalación, página y motor offline. Se conserva puente nivel 1 y carrera, guardado, cámara y controles. CPU 4×, WebGL software, mediana 63,1 ms (~16 FPS), p95 129,1 ms, heap JS 17,7 MB, 162 cuadros sin cámara dentro del edificio o jugador fuera de vista, 0 tapados. No es RAM total, GPU real ni garantía de FPS. [ZIP validado](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46164701472/artifacts/15271052635) 578.910 B, [capturas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46164701472/artifacts/15271072421) 164.844 B. La entrega offline previa 46164132809 también terminó verde. V0.6 es etiqueta descriptiva, no lanzamiento formal.

### 18.3. Motor: base de tráfico X-4

[Motor be248a0](https://github.com/juanfeliperico369-stack/motorcity/commit/be248a0bff30783d22ce19e6f5efb471cc88ddee), PR #45, añade motor-v6/src/fisica/trafico.js. API crearCarrilesViales(sectores) deriva dos bandas por pareja lateral, sentido, nivel, ancho y rasante. muestraVial(c,s) devuelve posición y rumbo lateral con transición a los extremos. pasoTrafico(red,actores,dt,opciones) actualiza en orden longitudinal, seguimiento de cola con 2 m entre parachoques, frenado con distancia v²/(2a), velocidad límite de ensayo 8,33 m/s, aceleración 2,2 m/s² y frenado 4 m/s². Paso fijo recomendado 1/60 s, máximo 0,1 s. Por defecto se detiene antes de la rampa final; permiso externo permite alcanzar nodo y detenerse. No extrapola fuera del corredor. Parámetros provisionales; s es distancia en eje, no arco exacto de trayectoria lateral. Se rechaza superposición inicial en mismo carril. No hay transición automática entre carriles, reserva de intersecciones, colisión entre sentidos o con jugador, peatones, semáforos reales ni renderizado; no está integrado en Orbe. El integrador debe implementar esas capas antes de usarlo como tráfico visible. Prueba sintética de 2.800 pasos con seguimiento, cola, permiso y detención, ruta inclinada y estados inválidos. [CI motor 46164832472](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46164832472): componentes aprobados, banco completo en verificación.

### 18.4. Fuentes y siguiente relevo

- [carriles_orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/a250cb2d6cafc179e7768681a4d86f62c0911f0c/mundo/tuberia/carriles_orbe.py), [preparar-escena-orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/a250cb2d6cafc179e7768681a4d86f62c0911f0c/mundo/tuberia/preparar-escena-orbe.py), [test_tejido_orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/a250cb2d6cafc179e7768681a4d86f62c0911f0c/pruebas/test_tejido_orbe.py).
- [trafico.js](https://github.com/juanfeliperico369-stack/motorcity/blob/be248a0bff30783d22ce19e6f5efb471cc88ddee/motor-v6/src/fisica/trafico.js), [test](https://github.com/juanfeliperico369-stack/motorcity/blob/be248a0bff30783d22ce19e6f5efb471cc88ddee/motor-v6/tests/trafico.mjs), [contrato](https://github.com/juanfeliperico369-stack/motorcity/blob/be248a0bff30783d22ce19e6f5efb471cc88ddee/motor-v6/docs/trafico.md).
- Siguiente: reserva de intersecciones y conexión de itinerarios sin saltos; coordinación Claude A/B para exportación y escena; separación física con andenes y mobiliario, visualización y verificación de tráfico; no editar juego/ ni motor/ a mano. Rendimiento real en dispositivo y APK pendientes. No se acredita F1/F2 cerrado.

**Firmado documentalmente: Eón — responsable de los encargos ChatGPT/Codex y trabajo extra.** No es firma criptográfica de Git.


## 19. Duodécima entrega — itinerarios, reservas de cruce y tráfico instanciado

**Responsable documental: Eón, relevo ChatGPT/Codex.** Se continúa PR #45 de Motor City y PR #14 de Run City; no se modifica main ni juego/ ni la copia exportada motor/. La CI del primer seguimiento vial [46164832472](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46164832472) terminó verde, al igual que la CI de la rama Run City 9343de8. Se leen nuevos PR #46 del motor y #15 de Run City, ambos de Claude A. Su generador runtime de manzanas, árboles, fachadas, registro de obstáculos y regulador de calidad es trabajo de Claude, no de Eón; no se duplica ni se sobrescribe. El [buzón 1624](https://github.com/juanfeliperico369-stack/Run-City/blob/c768c1d585e929f51cf4fe14780d2144ad4dc66b/coord/buzon/20261128-1624-claude-a-orbe-ciudad-generica.md) permite conservar el tejido de ensayo porque el generador respeta objetos existentes. Recomendación de integración: retener EMSAY/plaza y trazado lateral de #14, medir la densidad combinada y decidir con Claude A si retirar genéricos compilados; no prometer que el rendimiento comunicado por #15 se conserva al combinar ambas ramas. Su PR #15 aún no es main.

### 19.1. Simulación de itinerarios y cruces

[Motor a828603](https://github.com/juanfeliperico369-stack/motorcity/commit/a828603c9c48bcd9520f697143b564ca10459772) añade RedTrafico sobre carriles laterales. Itinerario explícito de IDs consecutivos, validación de conexión/ancho/longitud y alta fuera de zonas de convergencia. Un actor en el frente de su carril solicita reserva al llegar a la línea de espera; prioridad por antigüedad y desempate por ID. Reserva exclusiva por nodo, comprobación de permiso verde/libre y salida despejada. La reserva permanece desde la aproximación hasta que el actor rebasa la transición de salida con margen; no se cancela a mitad del cruce por cambio de señal. Se conserva posición en el nodo al transferir al siguiente carril, se reinicia velocidad para no saltar, odómetro longitudinal continuo, sin extrapolación. Destino al final del itinerario en la línea de parada antes del nodo, estacionado hasta retirada explícita. [22010da](https://github.com/juanfeliperico369-stack/motorcity/commit/22010daa3a92f215a9358bb463c1d6073606f486) corrige la prueba que exigía a un vehículo alcanzar el destino ocupado por otro; se comprueba bloqueo real en cola, retirada explícita del actor terminado y continuación. Primera CI 46165419294 roja por dicha aserción; no se relaja la seguridad ni se afirma que una red saturada siempre progresa. Componentes corregidos aprobados en [46165480337](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46165480337). No se simulan todavía colisiones fuera del grafo, peatones, prioridad del jugador, movimientos de giro suavizados, ni solución universal de interbloqueos. Reservas conservadoras: un vehículo a la vez por nodo, incluso si dos niveles podrían cruzarse independientemente.

### 19.2. Capa de tráfico y prueba con Orbe

[Motor b60fefc](https://github.com/juanfeliperico369-stack/motorcity/commit/b60fefc05c8b758a3984bf3b73acbbfc22302639) añade CapaTrafico con tres InstancedMesh (carrocería, cabina y cuatro ruedas simplificadas), geometría compartida, color determinista por ID, tope configurable y selección por distancia; huellas orientadas con cotas para el registro dinámico de obstáculos. Tres lotes no equivalen a una medición de tres llamadas de dibujo en toda la escena. Se prueba creación de instancias y disposición de recursos con Three.js real en Node, no todavía un render del juego en WebGL. Las ruedas son representaciones geométricas provisionales, no arte final.

[CI 46165550496](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46165550496), job 141042168875, aprobada: checkout fijado Run City a250cb2, compila los 24 sectores con carriles laterales; 62 carriles de 2,75 m, todos sus extremos coinciden con los nodos; tres itinerarios distintos atraviesan n_km0 con reserva exclusiva, se comprueba rojo previo, distancia máxima por paso 0,140 m, tres lotes y huellas, limpieza de recursos. No es una prueba de conducción en la escena publicada. [CI motor general 46165550463](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46165550463): componentes aprobados, banco en verificación. Se conserva el ZIP de la entrega anterior como último artefacto jugable propio, no se genera un ZIP que simule tener tráfico integrado.

### 19.3. Contrato concreto para Claude A/B

1. Integrar #46 y #45, reconciliar el workflow motor-v6-sectores.yml conservando ambas listas de pruebas; exportar el motor con traer-motor.mjs, no copiar módulos manualmente. Integrar #14 y #15 con revisión de BITACORA.md y pruebas offline completas, sin perder separación lateral ni EMSAY.
2. En juego/orbe/orbe.js, construir crearCarrilesViales(topologia) y RedTrafico al arrancar, crear CapaTrafico y añadir su raiz a escena. Alta de pocos vehículos en rutas conectadas, fuera de rampas (s>=transicion+semilargo+margen y <=largo-transicion-semilargo). No reutilizar el ID de un vehículo activo. No circular por corredores sin metadatos laterales.
3. En actualizar(dt) del Bucle, llamar paso(dt,{verde,libre}) con semáforos compartidos con carrera y comprobación de jugador en zonas de cruce; no dar permiso por defecto al integrar. Antes de permitir movimiento, añadir comprobación dinámica de la trayectoria del jugador y distancia entre actores de corredores diferentes; una reserva de nodo no sustituye una colisión física. El integrador decide retirada de destino fuera de vista y renovación de actores, nunca teletransporte visible. Guardar sólo lo que exige la partida, no todos los actores efímeros.
4. En dibujar, actualizar CapaTrafico con estado de la simulación y radio coherente con la cámara. Exponer sus huellas en el registro dinámico de choques, separadas de los edificios estáticos. No reconstruir todo el registro estático cada frame. Disponer instancias al cerrar. La prueba de navegador debe verificar tráfico visible, señal roja, pausa sin pasos, jugador sin atravesar vehículos, y cruce de varios actores por el Km 0 sin superposición ni pérdida de guardado. Medir FPS y memoria con regulador #46, sin atribuir sus mejoras a este módulo.

Fuentes: [red-trafico.js](https://github.com/juanfeliperico369-stack/motorcity/blob/b60fefc05c8b758a3984bf3b73acbbfc22302639/motor-v6/src/fisica/red-trafico.js), [render/trafico.js](https://github.com/juanfeliperico369-stack/motorcity/blob/b60fefc05c8b758a3984bf3b73acbbfc22302639/motor-v6/src/render/trafico.js), [red-trafico.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/b60fefc05c8b758a3984bf3b73acbbfc22302639/motor-v6/tests/red-trafico.mjs), [trafico-orbe.mjs](https://github.com/juanfeliperico369-stack/motorcity/blob/b60fefc05c8b758a3984bf3b73acbbfc22302639/motor-v6/tests/trafico-orbe.mjs), [CI específica](https://github.com/juanfeliperico369-stack/motorcity/blob/b60fefc05c8b758a3984bf3b73acbbfc22302639/.github/workflows/motor-v6-trafico-orbe.yml). No se declara F1/F2 cerrado, ni APK ni Android real probado.

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex y trabajo extra.** No firma criptográfica de Git.


## 20. Decimotercera entrega — colisiones dinámicas y banco WebGL de tráfico

**Responsable: Eón — relevo ChatGPT/Codex.** Se continúa sobre PR #45 del motor y #14 de Run City. Se revisan los PR #15/#46 de Claude y #16 de Gemini (Ronda 4, G-7 y G-3): se preservan sus fuentes y atribuciones. Gemini propone arquitectura compuesta de EMSAY, ocho edificios de marco de plaza y colores de fachadas; son diseños nuevos que deberán reconciliarse con los volúmenes técnicos de #14, no se confunden con arte propio ni se sobrescribe su rama. No se altera main, juego/ ni motor/ exportado. La CI previa del motor 46165550463 terminó verde.

### 20.1. Protección dinámica independiente de dibujo

[34ddf30](https://github.com/juanfeliperico369-stack/motorcity/commit/34ddf30b6ff2432c6031de9088aea589288cba1c) incorpora autorizarPaso en pasoTrafico y RedTrafico.paso, sin cambiar el contrato anterior por defecto. El paso candidato se rechaza antes de modificar s si invade un obstáculo, y la velocidad se pone a cero; no se aplica un impulso físico ni daño. El módulo fisica/choques-trafico.js define choqueRelativo, cuerpoVehiculo, bloqueaJugador y pasoProtegidoJugador. En el orden recomendado, probar el movimiento del jugador contra los actores previos y aceptar o detener; después reservar su posición durante el paso de tráfico. No depende de CapaTrafico, distancia de cámara o visibilidad. Barrido relativo de centros con discos circunscritos conservadores y rangos verticales de cuerpos; diferencia de altura permite no confundir un puente con una vía inferior. No es colisión OBB exacta, no resuelve una superposición inicial, no incorpora frenado predictivo suave: una emergencia detiene inmediatamente al candidato. [05f4f57](https://github.com/juanfeliperico369-stack/motorcity/commit/05f4f57f385c29ed1849418478e0298bcbee983f) conserva barridos aceptados entre corredores distintos y evita falsos positivos de los discos entre bandas rectas, disjuntas, del mismo corredor cuando ambos cuerpos están completamente fuera de transiciones. Misma banda se protege con el seguimiento longitudinal existente. No demuestra ausencia de todos los bloqueos posibles en una red saturada. Las colisiones se consultan sobre todos los actores, no sólo los dibujados.

Prueba de componentes [46166219084](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46166219084): paso de componentes aprobado. 1020 pasos de simulación: vehículo detenido ante el jugador, bloqueo del barrido del jugador, diferencia vertical, avance al liberar vía; pruebas adicionales de cruce de segmentos relativos. El banco general continúa hasta confirmación final.

### 20.2. Banco WebGL con datos compilados de Orbe

[05f4f57](https://github.com/juanfeliperico369-stack/motorcity/commit/05f4f57f385c29ed1849418478e0298bcbee983f) añade trafico-banco.js y trafico-navegador.mjs al flujo de CI específico que compila el G-0 fijado a a250cb2. Usa cámara propia y una representación mínima del suelo y de líneas de la red cerca de Km 0, Three.js real, un coche instanciado, un avatar y Bucle fijo. No es escena de producción ni simulación de la totalidad del arte. Se comprueba presencia de instancias, bloqueo de coche por jugador, desplazamiento real por teclado para liberar vía, reanudación, pausa sin avance y permiso verde para transferir al siguiente carril. [b8ff1a3](https://github.com/juanfeliperico369-stack/motorcity/commit/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe) orienta la maniobra de prueba transversal al corredor que realmente elige el grafo, en vez de asumir el eje X. [CI 46166219072](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46166219072): prueba de topología e instancias aprobada, banco WebGL en verificación al registrar; no se atribuye al juego publicado ni se promete un nuevo ZIP de producción. Se guardará captura de CI si pasa.

### 20.3. Integración y limitaciones

Integrador: importar choqueRelativo/bloqueaJugador/pasoProtegidoJugador desde el motor exportado, formar cuerpo del jugador con x,y,z,radio,alto; mantener estado de todos los actores del paso previo; filtrar el movimiento libre o carrera, luego ejecutar pasoProtegidoJugador con posición aceptada y verde/libre compartidos. No usar huellas del render como única fuente de colisión. Renderizar sólo actores cercanos con CapaTrafico, sin borrar los demás de la física. Falta coordinar con Claude A/B la escena, semáforos físicos, prioridades de cruces y pruebas sobre el juego completo. El banco no acredita tráfico visible en producción, ni FPS Android ni APK. Mantener el último ZIP verificado 15271052635 hasta integrar y probar una nueva edición.

Fuentes: [choques-trafico.js](https://github.com/juanfeliperico369-stack/motorcity/blob/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe/motor-v6/src/fisica/choques-trafico.js), [trafico.js](https://github.com/juanfeliperico369-stack/motorcity/blob/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe/motor-v6/src/fisica/trafico.js), [red-trafico.js](https://github.com/juanfeliperico369-stack/motorcity/blob/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe/motor-v6/src/fisica/red-trafico.js), [prueba de colisiones](https://github.com/juanfeliperico369-stack/motorcity/blob/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe/motor-v6/tests/choques-trafico.mjs), [banco](https://github.com/juanfeliperico369-stack/motorcity/blob/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe/motor-v6/tests/trafico-banco.js), [prueba WebGL](https://github.com/juanfeliperico369-stack/motorcity/blob/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe/motor-v6/tests/trafico-navegador.mjs), [workflow](https://github.com/juanfeliperico369-stack/motorcity/blob/b8ff1a31dc63c53ad8cf1c0118fcb06261f086fe/.github/workflows/motor-v6-trafico-orbe.yml).

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex y trabajo adicional.** No firma criptográfica de Git.


## 21. Decimocuarta entrega — tráfico WebGL cerrado en banco, rutas automáticas y G-3 exterior

**Responsable técnico: Eón — relevo ChatGPT/Codex, 28-nov-2026.** Se retoman #14 y #45; main permanece sin cambios directos. Se revisa el buzón de [Gemini Ronda 4](https://github.com/juanfeliperico369-stack/Run-City/blob/a3542d819bdd75d81cddb00ced00095ceaf64017/coord/buzon/20261128-1630-gemini-g7-pasada3-f1-y-g3-densidad-fachadas.md) y su archivo G-3 original. Se conserva el blob exacto 9dbe248782a06d9326222f576f891ff5abd7b295, con firma Antigravity, en la misma ruta para que el merge #16 no introduzca una segunda copia divergente. No se modifica juego/ ni motor/ exportado.

### 21.1. Corrección de la prueba de tráfico

La CI WebGL anterior 46166219072 falló al liberar la vía: el desplazamiento perpendicular elegido podía acercar inicialmente al jugador al vehículo. [579a229](https://github.com/juanfeliperico369-stack/motorcity/commit/579a2299e888e07eb828cb91f37e865ddd333672) selecciona el sentido que aleja al jugador según la posición relativa y registra diagnóstico. [CI 46166353212](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46166353212) aprobada, job 141044646020: vehículo avanzó de s=378,8000 a 386,1334 m antes del bloqueo, velocidad cero; jugador lo libera por teclado, pausa congelada, verde y transferencia de carril; 8 draw calls en banco y cantidades de instancias 1/1/4. [Captura](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46166353212/artifacts/15272335240). El banco general 46166348685 terminó verde. No se trata de escena de producción, ni de prueba móvil física ni RAM real. No se ha integrado tráfico autónomo al juego principal.

### 21.2. Planificación de rutas

[5a8b67a](https://github.com/juanfeliperico369-stack/motorcity/commit/5a8b67a3d9413e285852cb7b559848c42d206e25) añade RutasViales: Dijkstra sobre carriles dirigidos, estado del último carril, coste no negativo configurable, ancho y longitud mínimos según perfil, filtro de cierres, exclusión por defecto de giros en U, desempate determinista; devuelve null si no hay ruta. El coste por defecto suma longitudes de los carriles posteriores al inicial, no distancia parcial del origen o destino; no incluye congestión salvo función de coste del consumidor. No reserva cruces. [e057f21](https://github.com/juanfeliperico369-stack/motorcity/commit/e057f219be428891b5317ad298ccc717d9b41441) verifica todos los pares ordenados distintos del grafo compilado de Orbe, conexión de extremos, no repetición de carril y ausencia de giros U. [CI 46166660106](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46166660106) verde: 62 carriles elegibles, 3.544 pares alcanzables, 238 no alcanzables bajo restricción de giro U (3.782 pares), máximo 13 tramos. No se inventan conexiones; extremos de la red pueden requerir retorno autorizado. También repite banco WebGL aprobado y tres itinerarios por Km 0. [CI general 46166660161](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46166660161) aprobada. Fuente [rutas-viales.js](https://github.com/juanfeliperico369-stack/motorcity/blob/e057f219be428891b5317ad298ccc717d9b41441/motor-v6/src/fisica/rutas-viales.js), [pruebas](https://github.com/juanfeliperico369-stack/motorcity/blob/e057f219be428891b5317ad298ccc717d9b41441/motor-v6/tests/rutas-viales.mjs), [topología](https://github.com/juanfeliperico369-stack/motorcity/blob/e057f219be428891b5317ad298ccc717d9b41441/motor-v6/tests/trafico-orbe.mjs).

### 21.3. Auditoría e integración parcial G-3

[7e1f657](https://github.com/juanfeliperico369-stack/Run-City/commit/7e1f6578f1687e4c1f07f759cf84876f5363c639) incorpora auditoría determinista sobre los 22 volúmenes del JSON firmado por Antigravity, contra sectores fuente, vías (semiancho + 5 m), cauce/costa, hitos, base/techo y apoyos propuestos. Muestreo del relieve hasta 5 m, solapes de cajas delimitadoras (no cálculo exacto de sólidos ni certificación arquitectónica). [CI 46166713244](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46166713244) verde: 20/22 sin alertas de estos controles, 0 invasiones de margen vial, 0 invasiones hidrográficas, 13 discrepancias de zona entre tabla G-3 y sectores G-0. Un volumen sin alertas puede solapar un edificio original que habría que sustituir; no implica listo para incorporar. Alertas concretas: emsay_podio_imprenta techo a 21,5 m mientras relieve muestreado llega a 26,35 m; emsay_torre_central contiene orbe_pista_06 a (1360,1200), cota 23 m. El hito ya se encontraba dentro del sólido fuente: no se declara acceso resuelto. Debe coordinarse nivelación localizada del terreno o nueva volumetría y punto accesible de pista con diseño/narrativa. Las zonas discrepantes A2/A4/F2/C3/D3/B4/C4/D4/A1/B1/C1/D1/E4 conservan IDs G-0, no se aplica a ciegas tabla de densidad alternativa.

[ca6058c](https://github.com/juanfeliperico369-stack/Run-City/commit/ca6058cf296ba70f5d798e3f5f4863cc0328f556) consume 11 volúmenes seguros de G-3 en compilación: plaza_quiosco_tinta, plaza_cafe_imprenta, plaza_libreria_km0, plaza_taller_ruedas, plaza_galeria_prensa, plaza_archivo_sonoro, plaza_esquina_puente_o/e; aero_nave_terminal, aero_marquesina_embarque y aero_torre_control. Retira las tres cajas provisionales de plaza de Eón, preserva sede escalonada previa, terminal original y sus hitos; los nuevos edificios del aeropuerto son exteriores complementarios, no se traslada la terminal. Cimentación baja hasta mínimo del relieve muestreado menos 0,05 m si hace falta, manteniendo la altura absoluta de cubierta de diseño; se conserva huella exacta, rol cromático y base/altura de diseño como metadatos. Colores G-3 aún no consumidos por el render vigente; no se afirma que la técnica vertexColors haya sido implementada aquí. Las nueve piezas de puerto/malecón/EMSAY restantes sin alertas incluyen solapes intencionales con originales; se mantienen los hitos actuales y se pospone sustitución de esos conjuntos. No duplicar volúmenes originales ni modificar pistas por cuenta propia. Se valida margen vial, hidrografía, huellas simples, cotas, solape, sector y hitos antes de insertar. [CI 46166835686](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46166835686) aprobada: 751 genéricos, 770 volúmenes totales, 31/31 ciclovías laterales, 24 sectores, máximo JSON 38.685 B y RCS1 9.731 B; determinismo y preservación de grafo/hitos. [CI jugable 46166835660](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46166835660): offline aprobado, banco jugable en verificación al registrar. No se publica ZIP nuevo como aprobado hasta confirmación. Fuente [auditoría](https://github.com/juanfeliperico369-stack/Run-City/blob/ca6058cf296ba70f5d798e3f5f4863cc0328f556/mundo/tuberia/auditar_g3.py), [compilador](https://github.com/juanfeliperico369-stack/Run-City/blob/ca6058cf296ba70f5d798e3f5f4863cc0328f556/mundo/tuberia/preparar-escena-orbe.py), [prueba G-3](https://github.com/juanfeliperico369-stack/Run-City/blob/ca6058cf296ba70f5d798e3f5f4863cc0328f556/pruebas/test_g3_orbe.py), [prueba tejido](https://github.com/juanfeliperico369-stack/Run-City/blob/ca6058cf296ba70f5d798e3f5f4863cc0328f556/pruebas/test_tejido_orbe.py).

### 21.4. Relevo siguiente

Claude central: reconciliar #14/#15/#16 y #45/#46; conservar el blob G-3 original, ambas bitácoras y todos los tests. Gemini/Claude B: resolver podio enterrado y pista 06, y reconciliar las zonas de densidad. Claude A/B: exportar motor e integrar tráfico, utilizar RutasViales y semáforos compartidos, controlar alta/baja fuera de vista, colisiones dinámicas y batería de pruebas en escena completa. No sustituir las pruebas de producción por el banco WebGL. Android real y APK pendientes.

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex y trabajo adicional.** La autoría del diseño G-3 pertenece a Antigravity (Gemini). No firma criptográfica de Git.


## 22. Decimoquinta entrega — mobiliario G-3 y paletas arquitectónicas

**Responsable técnico: Eón — relevo ChatGPT/Codex, 28-nov-2026.** Continúa sobre PR #14/#45, con #15/#16/#46 aún abiertos. No se modifica main, juego/ ni copia motor/. Se confirma que la CI web previa [46166835660](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46166835660) terminó verde: [ZIP](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46166835660/artifacts/15271678150) 580.808 B y [capturas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46166835660/artifacts/15271189111) 164.509 B. Esa edición contiene 770 volúmenes, 31 laterales y modo offline; no contiene tráfico o mobiliario integrado visualmente.

### 22.1. Datos originales de Antigravity (Gemini)

Se lee la ampliación G-3 del PR #16, commit 0429438a4c4b369acbc51a92e40efa9b07cc6add. [ffa3fae](https://github.com/juanfeliperico369-stack/Run-City/commit/ffa3faeff360cde6d2735e226a2cefe92708fd64) actualiza los dos blobs exactos, sin reescribir la firma o el diseño: docs/arte/fachadas-y-densidad-orbe.json (2211fded5488d376dc927a04d14dec808d8c713d) y docs/arte/paletas-run-city.json (46197e8ce9f6e803b715a40101c1bb6ef5f814f8). Contienen cuatro colores de fachada por cada uno de los 15 barrios, color de adoquín y follaje, 14 bancas, 13 faroles y definición de disco de adoquín de radio 34 m y medallón Km 0. El constructor copia paletas al paquete; el render de Claude #46 consume fachadas, pendiente su integración central. No se declara que el render actual consuma todos los colores ni que el adoquinado esté dibujado.

### 22.2. Compilación y validación física de mobiliario

Nuevo módulo mundo/tuberia/mobiliario_orbe.py, ejecutado por el único constructor herramientas/construir-orbe.mjs después del empaquetado. Produce datos/orbe/mobiliario.json, incluido en el inventario de caché del SW. Se usan las coordenadas y orientación originales de Gemini, pero se deriva una altura local del relieve compilado por huella, no se fija todo a y=15. Dimensiones técnicas provisionales: banca 1,8×0,65×1 m, farol huella 0,45×0,45 m y altura de diseño 4,2 m. No son los modelos definitivos de arte. Comprueba margen vial semiancho +0,6 m sobre ambas redes, intersección de huellas con edificios dentro de cotas, distancia de 2 m de hitos, solape de mobiliario y desnivel máximo 0,5 m. Los rechazados se registran con razones, nunca se eliminan del diseño fuente. No añade piezas a objetos de edificio ni cambia los sectores originales. El disco de adoquín se conserva como especificación decorativa no colisionable, con requisito adaptar_relieve; no dibujar placa horizontal sobre relieve inclinado. [CI datos 46167339217](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46167339217) aprobada, job 141047684835: 27/27 piezas aceptadas, 0 rechazadas, 770 volúmenes, 751 genéricos, 31 laterales, máximo JSON 38.685 B/RCS1 9.731 B, determinismo. [CI web 46167339065](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46167339065): prueba offline 24 sectores aprobada, banco jugable aprobado. No hay nuevo ZIP validado al registrar; conservar el de 46166835660. La prueba offline existente valida sectores, no una solicitud individual del nuevo inventario; está incluido en precaché por recorrido de archivos.

### 22.3. Renderizador reutilizable

[Motor 4afc36b](https://github.com/juanfeliperico369-stack/motorcity/commit/4afc36bd0b82882709a07c3312b8067166c8cfb3) añade MobiliarioUrbano: capacidad explícita, tres InstancedMesh para madera, metal y luminaria con geometrías compartidas y materiales sin luces dinámicas. Banca con asiento, respaldo y cuatro patas; farol con fuste, base, linterna y remate. Orientación y escala según inventario. huellas() devuelve copias de huellas, cotas y alturas independientes de la visibilidad; cerrar libera geometrías, materiales e instancias. Prueba sintética de carga, duplicados, capacidad, limpieza y copias de huellas en [CI 46167384564](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46167384564), componentes aprobados. [Motor 6c784ab](https://github.com/juanfeliperico369-stack/motorcity/commit/6c784ab59c824949bc7960cce0ea7b30256b549a) añade prueba con inventario real G-3 generado desde checkout Run City ffa3fae: exige 27 piezas y 136 instancias (28 madera, 95 metal, 13 luz), tres lotes, 27 huellas y liberación. [CI específica 46167447256](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46167447256): prueba de mobiliario aprobada. Tres lotes no es medida de llamadas de dibujo de la escena completa. No hay modelo GLTF definitivo, textura, sombra o luz nocturna dinámica. No se integra aún visualmente en producción.

### 22.4. Relevo y pruebas pendientes

Integrar #45 y #46; exportar por traer-motor.mjs. Claude A/B: leer datos/orbe/mobiliario.json, crear MobiliarioUrbano, añadir raíz y registrar huellas junto a obstáculos estáticos (sin duplicar las piezas genéricas); ajustar el adoquín a triangulación del terreno para evitar z-fighting, debajo de vías y ciclorrutas, y probar paso del jugador y cámara. Coordinar árbol/anillo de ciudad.js con emplazamientos, pues no se verifica aquí colisión con árboles generados runtime de #15. Acreditar en Chromium escena de producción, tráfico, mobiliario, rendimiento y offline; no confundir prueba de componentes con juego final. Se mantienen conflictos de podio y pista 06 de EMSAY y discrepancias de 13 barrios hasta resolución de Gemini/Claude B. No se afirma cierre F1/F2 ni APK ni rendimiento Android real.

Fuentes: [mobiliario_orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/ffa3faeff360cde6d2735e226a2cefe92708fd64/mundo/tuberia/mobiliario_orbe.py), [test_mobiliario_orbe.py](https://github.com/juanfeliperico369-stack/Run-City/blob/ffa3faeff360cde6d2735e226a2cefe92708fd64/pruebas/test_mobiliario_orbe.py), [constructor](https://github.com/juanfeliperico369-stack/Run-City/blob/ffa3faeff360cde6d2735e226a2cefe92708fd64/herramientas/construir-orbe.mjs), [G-3](https://github.com/juanfeliperico369-stack/Run-City/blob/ffa3faeff360cde6d2735e226a2cefe92708fd64/docs/arte/fachadas-y-densidad-orbe.json), [paletas](https://github.com/juanfeliperico369-stack/Run-City/blob/ffa3faeff360cde6d2735e226a2cefe92708fd64/docs/arte/paletas-run-city.json), [motor](https://github.com/juanfeliperico369-stack/motorcity/blob/6c784ab59c824949bc7960cce0ea7b30256b549a/motor-v6/src/render/mobiliario.js), [prueba de inventario](https://github.com/juanfeliperico369-stack/motorcity/blob/6c784ab59c824949bc7960cce0ea7b30256b549a/motor-v6/tests/mobiliario-orbe.mjs).

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex y trabajo adicional.** Autoría del diseño, posiciones y colores: Antigravity (Gemini). Firma no criptográfica de Git.


## 23. Decimosexta entrega — reconciliación G-3 v2, adoquín exacto e indicadores de cruce

**Responsable técnico: Eón — relevo ChatGPT/Codex, 28-nov-2026.** Continúa PR #14 de Run City y #45 de Motor City, sin editar directamente main, juego/ ni copia motor/. Se confirma CI de mobiliario anterior 46167447256 verde. Antigravity responde a la auditoría del capítulo 21 con PR #16, commit 5821104b7ed7bb43de602dc63a0bf7d7225a8f52; se incorpora exactamente su archivo nuevo, sin reescribir su diseño ni firma. Los PR #15/#46 de Claude siguen pendientes de integración central.

### 23.1. Reconciliación de EMSAY y barrios

[166293b](https://github.com/juanfeliperico369-stack/Run-City/commit/166293b509f6a9098ffcdce893517b22999bc8a8) restaura fachadas-y-densidad-orbe.json al blob original de Gemini 9dbe248782a06d9326222f576f891ff5abd7b295 y añade plaza-rotativa-y-reconciliacion-g3.json (b697812b0253a4aced1ad453f8594b1e8c2f8540). El compilador pasa a usar v2; se retira el sólido EMSAY de la compilación y los cuatro volúmenes provisionales propios, se incorporan los seis volúmenes del diseño v2, con podio a cubierta cota 28 m (antes 21,5 m; relieve máximo previo 26,35 m) y huella retraída hasta z=1196. Se reserva patio norte (1310,1196)-(1395,1225) antes de parcelar, y la pista 06 a (1360,1200), cota narrativa 23, queda fuera de todas las huellas de edificios. No se cambia la coordenada narrativa, DEM fuente ni vía. Las cimentaciones de pórtico y podio pueden bajar para mantener contacto con el terreno; piezas altas conservan cotas de diseño y cubierta. No se acredita que el jugador alcance la pista, ni que la cota del hito coincida con el suelo: hace falta prueba narrativa de acceso y recogida. Se mantienen los 11 exteriores integrados anteriormente, no se sustituyen aún los hitos regionales originales puerto/malecón/terminal. El nuevo archivo alinea las 15 zonas G-0; no se aplican automáticamente nuevas metas de densidad sobre el generador Claude #15.

[CI 46168141314](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168141314) verde: auditoría v1 mantiene 20/22 y 13 discrepancias para reproducir diagnóstico; v2 22/22 sin alertas de esos controles y 0 discrepancias. Compilación con 751 genéricos, 771 volúmenes totales, 31 laterales, 27 mobiliarios sin rechazo, máximo JSON 39.986 B y RCS1 9.914 B, preservación de grafo, huellas y cotas. [CI jugable 46168141237](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168141237) aprobada, 32 pruebas Chromium, 24 sectores offline y control de cámara/carrera/puente. [ZIP validado](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168141237/artifacts/15272044668) 584.094 B y [capturas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168141237/artifacts/15272362423) 165.734 B. V0.8 es etiqueta descriptiva, no versión formal. La arquitectura nueva está en la compilación jugable; el tráfico, adoquín y mobiliario renderizado no están todavía en producción.

### 23.2. Adoquinado sobre triangulación real

[Motor 263cde6](https://github.com/juanfeliperico369-stack/motorcity/commit/263cde6331dfa56fa5036d12cbd25342d2f019a1) añade render/adoquin.js, API crearAdoquin(sector,diseno,{exclusiones,offset,maxVertices}) y exclusionesViales(tramos,{margen,centro,radio}). Recorre triángulos del DEM con la misma diagonal que MundoSectores, recorta contra disco poligonal exterior (32 segmentos), resta rectángulos conservadores de ambas redes, y divide disco/anillo/medallón mediante diferencias de polígonos convexos sin superposición. Interpola y en cada vértice cortado sobre el plano original; offset +0,012 m y polygonOffset, sin cambiar física. Un BufferGeometry y material con vertexColors; tope 60.000 vértices, máximo 512 exclusiones, geometría/disposición propias. Las exclusiones se extienden longitudinal y lateralmente por semiancho +0,15 m; pueden dejar márgenes decorativos más anchos, deliberadamente conservadores. El medallón se recorta también: puede quedar oculto por la calzada en Km 0, no se dibuja encima de carriles. No se afirma ausencia de z-fighting en WebGL hasta conectar a escena completa.

[558b323](https://github.com/juanfeliperico369-stack/motorcity/commit/558b3233d90a741acd54d0bb3f488c738e629ec8) prueba en sector C2 de Orbe v2 con datos compilados. [CI 46168269719](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46168269719) verde, job 141050612333: 2.463 vértices, 10 exclusiones viales, error máximo medido de altura 0,000003 m (vértices y centroides muestreados), margen mínimo comprobado 0,150 m, un lote. Pruebas sintéticas de presupuesto, relieve inclinado y exclusiones aprobadas; se repite banco WebGL de tráfico, no render de adoquín en producción. Integrador debe añadir malla al cargar C2, liberarla al descargar, no usar su superficie como piso físico y medir lectura visual/contraste.

### 23.3. Indicadores físicos sincronizados

[Run City 00d9f70](https://github.com/juanfeliperico369-stack/Run-City/commit/00d9f708d50d231ab57f8984368a678ebb2c1ab8) extiende mobiliario_orbe.py: un indicador por nodo cruce=semaforo, búsqueda determinista en anillos 7,5–22 m, 24 direcciones por anillo, huella 0,5×0,5 m y altura 3,6 m. Comprueba sector, relieve local y desnivel, diferencia de cota con nodo, agua/costa, margen vial 0,6 m, huellas de edificios, hitos y mobiliario ya aceptado; reporta sin emplazamiento en lugar de invadir vía. No cambia el grafo ni los 27 muebles, exporta claves semaforos/semaforos_rechazados en inventario. [CI 46168339438](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168339438) verde: 11 aceptados, 0 rechazados. CI web [46168339522](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168339522) offline aprobada, juego aprobado; [Run-City-Orbe-web](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168339522/artifacts/15273045547) (584875 B); [Run-City-Orbe-capturas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46168339522/artifacts/15272354052) (165457 B). No se garantiza separación de árboles generados runtime de #15.

[Motor c22763b](https://github.com/juanfeliperico369-stack/motorcity/commit/c22763be770a25081bf1d591414744f29ac39abf) añade IndicadoresCruce y permisoSemaforo. Usa luzCruce(nodo,tJuego) de carrera sin duplicar tiempos; tres colores, dos lotes (postes/cajas y luces de color instanciado), sin luces puntuales por poste, huellas independientes, actualización de color sólo al cambiar fase. La autorización verde no sustituye reserva exclusiva de RedTrafico. Un indicador por nodo con fase común de 12 s, no semáforo direccional de fases contrapuestas, no modelo de señalización real. Prueba sintética de tres fases, prioridad, nodo desconocido, huellas y liberación de recursos aprobada en componentes [46168373142](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46168373142). [0e2d54f](https://github.com/juanfeliperico369-stack/motorcity/commit/0e2d54fd75bc26e6f7beec2d2a42ba9909cb4010) incorpora prueba de datos reales de 11 indicadores, 55 instancias en dos lotes, 48 muestras de reloj; [CI 46168439562](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46168439562): prueba de inventario y reloj aprobada al registrar. No se presenta como señalización visible en el juego todavía.

### 23.4. Contrato y pendientes

Claude A/B: integrar #45/#46, exportar motor por herramienta, leer inventario nuevo; añadir MobiliarioUrbano e IndicadoresCruce y registrar sus huellas, compartir tJuego fijo entre pasoCarrera, permisoSemaforo y actualizar(tJuego); entregar permiso verde más comprobación jugador y reserva de nodo. Construir adoquín con sector C2 y exclusiones de topología, coordinar árboles y fachadas #15/#16. Verificar nueva pista 06 con mecánica real, no modificar hitos narrativos por cuenta propia. Probar tráfico y decoraciones visibles, pausa, offline, colisiones, carreras y rendimiento en móvil. Android físico y APK siguen pendientes; no afirmar fase final. Mantener firmas de Antigravity y Claude, sin duplicar sus implementaciones.

Fuentes: [G-3 v2](https://github.com/juanfeliperico369-stack/Run-City/blob/00d9f708d50d231ab57f8984368a678ebb2c1ab8/docs/arte/plaza-rotativa-y-reconciliacion-g3.json), [compilador](https://github.com/juanfeliperico369-stack/Run-City/blob/00d9f708d50d231ab57f8984368a678ebb2c1ab8/mundo/tuberia/preparar-escena-orbe.py), [inventario](https://github.com/juanfeliperico369-stack/Run-City/blob/00d9f708d50d231ab57f8984368a678ebb2c1ab8/mundo/tuberia/mobiliario_orbe.py), [adoquín](https://github.com/juanfeliperico369-stack/motorcity/blob/0e2d54fd75bc26e6f7beec2d2a42ba9909cb4010/motor-v6/src/render/adoquin.js), [indicadores](https://github.com/juanfeliperico369-stack/motorcity/blob/0e2d54fd75bc26e6f7beec2d2a42ba9909cb4010/motor-v6/src/render/semaforos.js), [prueba C2](https://github.com/juanfeliperico369-stack/motorcity/blob/0e2d54fd75bc26e6f7beec2d2a42ba9909cb4010/motor-v6/tests/adoquin-orbe.mjs), [prueba inventario](https://github.com/juanfeliperico369-stack/motorcity/blob/0e2d54fd75bc26e6f7beec2d2a42ba9909cb4010/motor-v6/tests/mobiliario-orbe.mjs).

**Firmado documentalmente: Eón — responsable técnico de los encargos ChatGPT/Codex y trabajo adicional.** Autoría del G-3 v2: Antigravity (Gemini); no firma criptográfica de Git.


## 24. Decimoséptima entrega — composición de vida urbana y banco sectorial

**Responsable técnico: Eón — relevo ChatGPT/Codex, 28-nov-2026.** Revisión de AGENTS.md, RELEVOS.md, orbe.js de Claude A (c768c1d), PR #14/#15/#16 y motor #45/#46. Main no fusionado; no se toca juego/ ni motor/ exportado. Se confirma CI 46168439562 del inventario de 11 señales y reloj aprobada, así como ZIP web de arquitectura/datos previo 15273045547, 584.875 B.

### 24.1. Composición reutilizable

[93b7176](https://github.com/juanfeliperico369-stack/motorcity/commit/93b71768b634d4ac5cd218352ced7057e0a7207b) añade mundo/vida-urbana.js. VidaUrbana recibe topología dirigida y mobiliario.json versión 1, construye crearCarrilesViales, RedTrafico, RutasViales, CapaTrafico, MobiliarioUrbano, IndicadoresCruce y una raíz Three.Group. agregar({id,inicio,destino,s,jugador,velocidad}) calcula ruta y comprueba ocupación previa de jugador y coches mediante discos conservadores; no crea actores aleatorios automáticamente. bloquear(desde,hasta) devuelve tipo/id si invade tráfico o las 38 huellas estáticas (27 muebles y 11 señales), con altura y barrido; no sustituye la colisión de edificio/árbol/terreno. paso(dt,t,jugador,{libre,autorizarPaso}) actualiza tráfico con permisoSemaforo(nodos,t,n) y reloj monotónico externo; dibujar({x,z,radio}) actualiza instancias y fases, sin avanzar física. sincronizarPlaza(sector|null) construye adoquín sólo al recibir un sector nuevo y libera al salir; no recompila en cada cuadro. quitar sólo retira actores terminados; cerrar libera raíz, lotes y adoquín. Todas las coordenadas son globales; no soporta aún origen render desplazado. Las huellas estáticas existen independientemente de su visibilidad; las señales y muebles se mantienen en lotes globales, no se hace culling sectorial de éstos. No hay generación automática de flujo persistente, ni interpolación gráfica de tráfico entre pasos, ni colisión exacta OBB, ni resolución de todos los bloqueos.

[CI 46170605263](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46170605263) verde, job 141057935608: prueba VidaUrbana sobre mapa compilado Orbe, alta segura, rechazo por ocupación del jugador, parada y reanudación, cruce, reloj de señales, 38 huellas, reconstrucción y liberación de adoquín. El banco WebGL de tráfico anterior también aprobado.

### 24.2. Banco compuesto en WebGL

[d653ec1](https://github.com/juanfeliperico369-stack/motorcity/commit/d653ec17496f3d4839be5175bd2328144ee2cd3d) añade vida-urbana-banco.js y vida-urbana-navegador.mjs, sirve por HTTP sectores JSON compilados, carga Worker real de MundoSectores, instancia el mundo y la capa urbana, coloca cámara fija orientada a plaza, muestra coche, jugador, inventario y adoquín. Prueba state-based: espera mundo listo y lotes, 27 muebles, 11 señales, 38 huellas, 2.463 vértices de adoquín, coche visible según radio, bloqueo, maniobra de teclado, pausa congelando reloj y fases, cruce y limpieza. El avatar de banco se mueve a altura inicial fija durante maniobra lateral; no representa la física completa de vehículo, terreno, carrera y cámara de producción. No se confunde con juego/orbe. [CI 46170692483](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46170692483): componentes de composición aprobados, banco anterior aprobado, banco compuesto aprobado. No se afirma nueva versión jugable de producción ni rendimiento móvil real.

### 24.3. Instrucciones de integración concreta en PR #15

- En iniciar({datos}) de juego/orbe/orbe.js agregar 'mobiliario.json' al Promise.all con índice, topología, ambiente y paletas; crear VidaUrbana tras MundoSectores y añadir vida.raiz. Usar coordenadas globales de la escena actual. Motor se trae por traer-motor.mjs después de integrar #45/#46, no editar copia. Conservar ventanas, generador, regulador y oclusión de Claude.
- En choca/intento y la aceptación de posicionCarrera, construir cuerpo desde/hasta con x,y,z,radioVehiculo(V()) y alto del modelo; consultar vida.bloquear además de obst y troncos. No reemplazar pisoInfo ni choca existente. Tras aceptar movimiento, ejecutar vida.paso(dt,bucle.t,cuerpo,{libre,autorizarPaso}) exactamente una vez por paso listo, tanto carrera (antes del return) como modo libre; no desde dibujar ni durante pausa. libre debe comprobar intersección y trayectoria del jugador/carrera, autorizarPaso las colisiones adicionales de escena. Usar mismo bucle.t en pasoCarrera y vida; no avanzar en carga. No llamar permiso verde de modo independiente a reloj de juego.
- En dibujar después de mundo.procesar, obtener C2 si existe malla suelo:C2 y caché; vida.sincronizarPlaza(sector o null), vida.dibujar({x:estado.x,z:estado.z,radio:radioVisible}). Registrar huellas en el sistema de obstáculos para cámara sin duplicarlas; actualizar troncos evitando las huellas de señales y muebles. Mantener físicos todos los actores fuera del filtro visual. Dar de alta vehículos sólo en espacios seguros, nunca sobre un jugador guardado ni durante carrera; conservar ID y no quitar uno visible al llegar a destino. El reinicio y cambio de vehículo deben evitar superposiciones; limpiar VidaUrbana al desmontar escena. Añadir pruebas de lectura de estado, sin comandos de teletransporte, para circulación, colisión, pausa, offline, rendimiento, pista 06 y coexistencia con generador. El adaptador no reemplaza el juego, los premios o narración; se requiere revisión de Claude A/B.

### 24.4. Compatibilidad con Gemini

Se inspecciona Pasada 4 de Antigravity en f85f408496f7973dc1b5ebd91ed00350319ee4c3: su revisión de #15 reporta 366 genéricos y 502 árboles en plaza/carrera, 26–30 draw calls, lectura de fachadas; son mediciones de Gemini en su árbol aislado, no de nuestra composición. La afirmación radial de 2,5 m entre faroles y anillo interior no incluye el nuevo conjunto de 11 indicadores; validar huellas reales con árboles de runtime. Su rama volvió al blob 2211fded5488d376dc927a04d14dec808d8c713d de fachadas v1; se verifica por comparación estructural que los 22 volúmenes y grupos son idénticos, la única clave nueva es mobiliario_y_adoquin_plaza_rotativa. Se sincroniza ese blob exacto para minimizar conflicto add/add; el original 9dbe2487 permanece íntegro en historial 166293b y el v2 b697812b no cambia ni deja de ser fuente de compilación. Se conservan firmas y el diagnóstico v1/v2.

Fuentes: [VidaUrbana](https://github.com/juanfeliperico369-stack/motorcity/blob/d653ec17496f3d4839be5175bd2328144ee2cd3d/motor-v6/src/mundo/vida-urbana.js), [prueba composición](https://github.com/juanfeliperico369-stack/motorcity/blob/d653ec17496f3d4839be5175bd2328144ee2cd3d/motor-v6/tests/vida-urbana-orbe.mjs), [banco sectorial](https://github.com/juanfeliperico369-stack/motorcity/blob/d653ec17496f3d4839be5175bd2328144ee2cd3d/motor-v6/tests/vida-urbana-banco.js), [prueba navegador](https://github.com/juanfeliperico369-stack/motorcity/blob/d653ec17496f3d4839be5175bd2328144ee2cd3d/motor-v6/tests/vida-urbana-navegador.mjs), [revisión Gemini](https://github.com/juanfeliperico369-stack/Run-City/blob/f85f408496f7973dc1b5ebd91ed00350319ee4c3/docs/revisiones/2026-11-28-gemini.md).

**Firmado documentalmente: Eón — responsable técnico de encargos ChatGPT/Codex y trabajo adicional.** No firma criptográfica Git. Se mantienen las autorías de Claude y Antigravity.


## 25. Decimoctava entrega — relevo de Antigravity/Gemini y nueva auditoría F2

**Responsable documental: Eón (ChatGPT), 28-nov-2026.** El autor solicita explícitamente asumir también los encargos de Gemini y Antigravity. Continúa el relevo ChatGPT/Codex y se añaden G-0 a G-7 según docs/RELEVOS.md § E: arte, referencias, inventario, interfaz, guiones y revisión visual. Se preservan las firmas y contribuciones históricas de Antigravity, no se firma en su nombre. No se asume por ello el cargo de Claude central ni se modifican main, juego/ o motor/ exportado. Claude A fusionó #15 de Run City y #46 del motor; main al comenzar: Run City 0bb934efeac013a9bcbd0ce9040ab0dc7e8666be, motor b59ae40e260f7dee76baca87bb2555548aa0f499. Claude B publicó #17 con una segunda escena en juego/, F2 parcial/prologo, modelos y otro mapa de Orbe. No se decide por cuenta propia qué mapa y escena prevalecen.

### 25.1. Inventario y relevo G-6

Se reabren [RELEVO-ANTIGRAVITY-GEMINI.md](https://github.com/juanfeliperico369-stack/Run-City/blob/f85f408496f7973dc1b5ebd91ed00350319ee4c3/docs/RELEVO-ANTIGRAVITY-GEMINI.md), [buzón Claude B](https://github.com/juanfeliperico369-stack/Run-City/blob/f96456ce114a6f6bad5276429291a4b2b3e9aa09/coord/buzon/20261128-1520-claude-b-orbe-jugable.md), plan §7 y fuentes reales de contenido. G-0 a G-7 históricos declarados entregados por Gemini, no significa que su aplicación en F2 esté cerrada. Nueva rama ia/gemini/eon-relevo-g6-g7-f2 y [PR #18](https://github.com/juanfeliperico369-stack/Run-City/pull/18), apilado sobre #17 (ccr-795baf8c-qbuawp). [9b5a44a](https://github.com/juanfeliperico369-stack/Run-City/commit/9b5a44a61e7400aba7429ce2cd20b1cda6231abb) modifica sólo catálogos/guiones/pistas, auditoría, CI, bitácora/buzón. M-01..05: premio de páginas 40,60,70,90,120 (380 por completar; no incluye páginas recogidas), copiado de prologo.json de Claude B; no altera premios runtime. Plan §7 ubica aparición de hojas/créditos en acto 1 del valle; se respeta hasta nueva decisión explícita del autor. M-06..10 siguen propuestas no implementadas. Corrige mayúsculas, diálogos y objetivos de semáforos físicos, elimina promesas no verificadas de hojas/créditos, bonificaciones y tiempos de atajo; pista 02 propone placa vertical en relieve, no tiza en pavimento. Arte de dicha placa aún no integrado. Pista 06 del catálogo B [1435,1235,23] y patio G-3 de #14 [1360,1200] no se reconcilian hasta que central decida mapa. eon-g6.mjs verifica cinco premios idénticos al runtime, siete pistas, 54 líneas únicas, referencias y reglas de guion. [CI 46180971970](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46180971970) aprobada. Fuente [informe G6/G7](https://github.com/juanfeliperico369-stack/Run-City/blob/197ab4989be9f0a3f3f0564b0df82131a8633d43/docs/revisiones/2026-11-28-eon-relevo-g6-g7.md).

### 25.2. Nueva pasada G-7 (no cierre de F2)

Auditoría independiente sobre #17 + catálogo reconciliado, Chromium móvil, CPU4×; no teletransportes. Ocho estados con portada, prólogo vertical y horizontal, pausa, garaje en ambas orientaciones, bici vertical y horizontal. Auditor mide unión aproximada de cajas de HUD por rejilla 4px, no área real de píxeles opacos. Resultado CI 46180971970 job 141090186935: 8/8 estados; cero botones menores de 44px, recortados o solapados en los estados medidos; cero peticiones externas; un mensaje 404 no identificado; arranque 1369ms hasta RUN_CITY.listo; giro conserva misión, páginas, vehículo y posición; pausa conserva pasos y posición; diálogo medido sin overflow en esos estados. Pantalla libre: 64,7% prólogo vertical, 59,8% horizontal, 70,1% bici vertical, 67,0% horizontal; metas tokens 72% vertical y 76% horizontal NO alcanzadas. FPS instantáneos 5,7–9,1 y JS heap 30–42MB; no tasa sostenida ni RAM total ni Android físico, no se afirma presupuesto. No se prueba aquí completar M-01..05 ni vuelo ni pista 06, tampoco carrera/contraste/LOD Las Palmas; la ejecución verde del auditor registra hallazgos y no significa aceptación de los 12 criterios. [8 capturas e informe JSON](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46180971970/artifacts/15276999786), 1.010.449 B. Se añade una propuesta concreta [197ab49](https://github.com/juanfeliperico369-stack/Run-City/commit/197ab4989be9f0a3f3f0564b0df82131a8633d43): comun/ui/referencia-hud-compacto.css, variante aplicada sólo por auditor antes de empezar partida, mantiene 48px, compacta diálogo y objetivo durante diálogo, restaura objetivo al cerrarlo; no cambia archivos juego/ ni estilos de producción. Extiende registro HTTP por URL, prueba A/B en CI [46181181752](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181181752), estado al registrar: en verificación. Si no cumple, no integrar sin iterar; el integrador debe comprobar repaginación al giro, avisos, accesibilidad y partida completa. Las cifras previas son de la escena existente, no variante.

### 25.3. Reconciliación técnica con main

Motor [3af2feb](https://github.com/juanfeliperico369-stack/motorcity/commit/3af2febab6bef13622d2d7bd6bdd45a9cc449e30) merge de dos padres sobre rama #45, conserva generador, ventanas, regulador de calidad y bucle robusto de Claude A, todos los módulos propios y ambas listas de pruebas, añade firma a BITACORA.md raíz. [CI tráfico/vida urbana 46181048369](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46181048369) verde después de reconciliar; [CI general 46181048363](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46181048363) success. Run City [e2b2dc7](https://github.com/juanfeliperico369-stack/Run-City/commit/e2b2dc75feb3004f1aecefc510d4aa6bd302b861) merge dos padres en #14 desde main 0bb934e, conserva escena y motor exportado de Claude A, conserva todos los cambios propios y entradas de bitácora, reconcilia pruebas orbe-jugable con contador de fallos/calidad/árboles de Claude más verificación 24 pares offline de Eón. [CI raíz 46181112153](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181112153) verde; [CI web 46181105942](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181105942) success. No se afirma nuevo ZIP combinado hasta CI web verde; no se edita copia motor/ ni se hace push directo a main. El generador de Claude y los 771 volúmenes compilados de #14 podrían elevar densidad y coste combinados; medir y evitar duplicados, no atribuir rendimiento previo a combinación.

### 25.4. Prioridades del relevo ampliado

G-5: comparar referencia compacta y escena, llevar sólo diseño medido a Claude B. G-7: repetir con escena unificada, carrera, M-01..05 por entrada real, pista 06, dos orientaciones, cámara, errores y presupuesto. G-3: completar placa vertical, compatibilidad de árboles/señales/mobiliario y fachadas con mapa único. G-4/X-1: Las Palmas y Centro, datos reales con procedencia y cotejo; no inventar trazado. G-6: revisar continuidad entre vuelo y F3, conservar decisiones de monedas y cosméticos pendientes del autor. Claude central sigue siendo el integrador según plan. Próximas aportaciones firmadas Eón bajo rol de relevo Gemini/Antigravity y técnico ChatGPT/Codex.

**Firmado documentalmente: Eón — responsable de los encargos ChatGPT/Codex y relevo de Gemini/Antigravity (diseño, arte, interfaz, narrativa y G-7).** No firma criptográfica de Git; autorías históricas de Gemini y Claude preservadas.

### 25.5. Resultado de la comparación G-5 y actualización de CI

La [CI 46181181752](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181181752) completó ambas pasadas, con [16 capturas y dos informes JSON](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181181752/artifacts/15277532091). Referencia compacta: 72,2% prólogo vertical frente a 64,7%; 68,4% horizontal frente a 59,8%; 78,8% bici vertical frente a 70,1%; 78,4% bici horizontal frente a 67,0%. Se detectó overflow de diálogo en tres estados iniciales; no se aprueba la propuesta. [1595123](https://github.com/juanfeliperico369-stack/Run-City/commit/159512349bf4405f03214bdb1618e111f9bf9f24) fija columna de botón a 104 px y conserva min 48px alto para estabilizar paginación; [CI 46181318122](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181318122). La CI de la corrección de columna 104 px sigue en verificación al registrar. El 404 sigue sin URL en las respuestas observadas; no se atribuye a favicon sin evidencia. La prueba general de #17 [46180971820](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46180971820) llegó al final pero falló al verificar dos mensajes 404; no se elimina la aserción ni se oculta el error. La nueva ejecución general [46181318085](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181318085) en verificación. No se cambia juego/ para respetar propiedad de Claude B.

Reconciliación técnica: CI motor [46181048363](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46181048363) y CI específica 46181048369 verdes; CI web Orbe #14 [46181105942](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181105942) verde, [ZIP](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181105942/artifacts/15277756721) 597.785 B y [capturas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46181105942/artifacts/15277601927) 318.931 B. Es la escena de Orbe de Claude A combinada con datos #14, no el prólogo de #17 ni VidaUrbana integrada. Ramas #14, #45 y #18 mergeable=true en última comprobación, no fusionadas por Eón.

**Firma documental: Eón — relevo Gemini/Antigravity y ChatGPT/Codex.**


## 26. Relevo PAKO 2 — revisión de diseño, prototipo de reparto y G-7

**Eón — 28-nov-2026.** Main 9f014cc: se confirma #14, #17, #18, #20 y #21 fusionados, motor #45 y #47 fusionados. Claude central exportó motor 7066a56; vida urbana aún pendiente de conectar a escena según su aviso 2025. PR #19 sigue abierto aunque su trabajo se incorporó por #20; no se afirma APK probada físicamente. PR #21 documenta que el vídeo del autor es PAKO 2 y añade Avanza solo, sin cambiar Libre por defecto. En esta sesión el vídeo exacto no fue accesible; se contrastan fichas oficiales Steam y Google Play, no se inventa análisis de fotogramas. [Informe de diseño y transferencia](referencias/pako-2-eon.md). Prototipo independiente en docs/revisiones/reparto-ensayo.mjs y prueba sobre mapa Claude B: grafo real, selección por distancia, semilla, máquina de estados, reloj fijo, pausa, puntaje temporal. No se cambia juego/, motor/ ni economía; modo opcional propuesto, no aprobado como modo principal. Se conserva el trabajo de Claude, Gemini y Antigravity.

CI G-7 46183851423 verde: 8 estados por variante; sin errores de consola, botones malos ni solapes, diálogo cabe. Baseline 64,7/59,8% prólogo vertical/horizontal; compacta 78,9/68,4%, bici 78,0/77,6%. Propuesta R2 de diseño para mejorar horizontal, sin importar CSS a producción; comprobar nueva CI y registrar resultados. No se acredita meta de FPS ni memoria total. Firma documental Eón.

### 26.1. Resultados del primer ensayo y corrección de HUD

[e6fc53b](https://github.com/juanfeliperico369-stack/Run-City/commit/e6fc53bccfbf8be315f4fcdc8a924c4a6ebbaa99): [CI 46187254990](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46187254990) completó prueba de reparto y dos auditorías de ocho estados. 24 sectores Claude B, 98 puntos medios candidatos, 94 con destino, 886 pares dirigidos entre 100–450 m de recorrido de grafo. Primera variante R2: 72,2% libre prólogo vertical y 81,8% horizontal (producción 64,7% y 65,6%); bici 78,0% vertical y 81,8% horizontal (producción 72,2% y 67,0%). Cero botones malos, solapes y errores de consola en estados capturados. PERO el diálogo horizontal de la variante desborda; producción también desbordó en un estado de garaje vertical. No se aprueba R2. [16 capturas e informes](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46187254990/artifacts/15280097264). Se corrige el ancho del diálogo horizontal a 380 px máximo para igualar capacidad de texto vertical, conservando columna botón 104 px; propuesta R3, pendiente de CI. No se cambia CSS de juego, y ocultar objetivo/aviso durante diálogo es una hipótesis de interfaz que exige comprobación de accesibilidad y restauración, no aceptación automática.

[a2eae79](https://github.com/juanfeliperico369-stack/Run-City/commit/a2eae79deb1cb6e6ddddbc7e1f3c632d0e6e70c3): Dijkstra devuelve recorrido de polilínea, cota interpolada, secuencia de tramos y distancia; filtro previo de contratos que caben en reloj (7 m/s de referencia +8 s de margen). La prueba de componentes de [46187337464](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46187337464) pasó: simula desplazamiento continuo de ≤7/60 m por paso hasta destino; no es jugabilidad real. Se requiere aún validar checkpoint con piso/edificios/agua y probar ruta con controles reales. No se altera modo por defecto ni economía, ni se finge recompensa de campaña. Prototipo en docs/revisiones, no en juego.

Se confirma nueva compilación central [46186616884](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46186616884) verde, [ZIP web](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46186616884/artifacts/15279573800) 1.153.063 B, [APK debug compilada](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46186616884/artifacts/15279678386) 4.783.467 B (no acredita instalación ni juego en emulador o móvil), [capturas](https://github.com/juanfeliperico369-stack/Run-City/actions/runs/46186616884/artifacts/15280001747). Estos son artefactos de main del trabajo integrado, no contienen nuestro prototipo opcional. PR #22 es propuesta revisable, no fusionada por Eón. 

**Firma documental: Eón — relevo Gemini/Antigravity y ChatGPT/Codex.**


## Relevo adicional · E-P2/E-P5 (28-nov-2026)

# Relevo PAKO 2 · E-P2/E-P5

**Firma documental: Eón.** Base 9f014cc167c013d4a709c0f5777c426f65b02ffb. Se valida el metadato opcional de atajo (tipo/recompensa) sin relajar la geometría existente y se añaden cuatro grupos de pruebas al conjunto test_sectores.py que ya ejecuta pruebas/todo.mjs. Adenda HUD reconciliada con #25: sólo páginas en Orbe, señalización 3D y modo Racha independiente. No se editan mapas, juego/, motor/ ni main. Recompensa 1–3 es una propuesta de contrato; no altera la economía ni se paga por cruzar una arista. CI pendiente al publicar; no se afirma prueba local ni Android. Claude B puede consumir este contrato después de revisión y demostrar dos atajos reales por barrio; comprobar editor/RCS1 y runtime antes de cerrar E-P2. E-P3/E-P4/E-P6/E-P8 quedan pendientes de integración o auditoría.


### E-P6/E-P8 · Guion e iconografía

Se copiaron tres líneas del catálogo de Racha de Claude B (#25, d12ba9c) sin reescribirlas, más dos propuestas de Gómez y Rosalba para el valle (sin promesas de nuevas monedas ni efectos). Cinco fuentes SVG originales en docs/arte/racha, a 48 px, sin texto/logos, vinculadas a los IDs reales iman, brisa, tiempo, escudo, goma. Se agrega prueba estructural al runner general. No se cambia runtime. G-7 visual de iconos y aceptación en navegador pendientes. Referencias comprobadas: README de RunRunZero (17 vehículos y 112 páginas), BicicletasUno (9 oficios, 27 turnos), MetroZero (modos ciudad libre y transporte; mapa OSM/SRTM). No se alteran esos repositorios. Firma documental: Eón.


## 28-nov-2026 · Auditor de alternativas ciclistas (Eón)
- PR #26: CI anterior c9b180c, seis ejecuciones aprobadas. Auditor de candidatos sobre la ciudad jugada por Claude B, excluye arista, compara distancia y devuelve desvío explícito; no etiqueta automáticamente ni modifica mapa. Umbrales provisionales 30 m/1,25. Prueba sintética y mapa real en runner general. Nueva CI pendiente.


## 28-nov-2026 · Inventario territorial reproducible de Orbe (Eón)
- Lectura de 24 sectores de la ciudad jugable, área de costa 4,855828 km² dentro de 6 km² de caja, inventario métrico, tipos, vías y pendientes; informe en docs/revisiones/2026-11-28-eon-inventario-ciudad.md. Se distingue #27–#34 del mapa integrado, y E-P12 queda con inventario previo, no nueva geometría. Prueba de coherencia contra resumen y presupuesto en runner general. CI pendiente; no se toca main, juego/ ni motor/.

## 27. Relevo técnico Codex — X-1 y X-6
**Firma documental: Eón.** PR #23, sin editar main ni motor/. Se constató #19 reemplazado por #20 y #24: 62 archivos idénticos, cinco distintos, una prueba ausente cubierta por orbe-offline.mjs; se cerró #19 conservando rama/historial, según el pedido de Claude A. Android CI 46214507279 falló por modo avión API24 y Browser.setDownloadBehavior API35; commit 32e38cf cambia a CDP página y broadcast sólo emulador, verifica red y pausa sin saltar de escena. Nueva CI 46217036371/46217163974 en curso. Cotejo X-1: cuatro pruebas sintéticas verdes y descarga de fuentes de Motor del Valle confirmada; consulta externa bloqueada 406 y luego conexión fallida, fuente pública alternativa documentada. No afirmar 20 puntos verificados ni Android certificado. General CI 46217229783 verde. X-0/X-2/X-3/X-4 conservan las entregas anteriores, sin declarar cerrada la aceptación del valle; X-5 continúa en CI. Faltan grafo real, cruces, anchos y relieve, firma APK de lanzamiento y las dos APK derivadas, hardware Android 7. Los umbrales de cotejo 20 m y separación 10 m son propuestas técnicas, no medición de campo.
