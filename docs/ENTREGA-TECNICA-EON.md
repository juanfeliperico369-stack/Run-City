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
