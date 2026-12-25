import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp, cp, readFile, writeFile, rm} from 'node:fs/promises';
import {resolve, sep, extname, join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const origen=resolve(process.argv[2]||'build-orbe');
const temporal=await mkdtemp(join(tmpdir(),'orbe-offline-'));
const raiz=join(temporal,'paquete');
await cp(origen,raiz,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.rcs':'application/octet-stream'};
/* «sin red» de verdad: en unos navegadores setOffline no alcanza al trabajador de servicio, así que además el servidor corta */
let fallarIcono=false, cortada=false;
const server=createServer(async(req,res)=>{if(cortada){req.destroy();return;}try{
  const p=new URL(req.url,'http://localhost').pathname;
  if(fallarIcono && p==='/demo/icono-512.png'){res.writeHead(503);res.end();return;}
  if(p==='/monitor'){res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><title>Monitor</title>');return;}
  if(!p.startsWith('/demo/')){res.writeHead(404);res.end();return;}
  let relativo=p.slice(5); if(relativo.endsWith('/')) relativo+='index.html';
  const f=resolve(raiz,'.'+relativo);
  if(!f.startsWith(raiz+sep)){res.writeHead(403);res.end();return;}
  res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-store');res.end(await readFile(f));
}catch(e){res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
  const context=await browser.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
  const base=`http://127.0.0.1:${server.address().port}`; let page=await context.newPage();
  const errores=[];page.on('pageerror',e=>errores.push(String(e)));
  /* la escena del motor (juego/orbe/); la raíz abre el juego (juego/) y se prueba abajo, sin red */
  await page.goto(base+'/demo/juego/orbe/');
  await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo,undefined,{timeout:90000});
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:30000});
  const info=await page.evaluate(async()=>{
    const nombre=(await caches.keys()).find(x=>x.startsWith('run-city-orbe-'));
    const cache=await caches.open(nombre), claves=await cache.keys();
    return {nombre,claves:claves.map(r=>new URL(r.url).pathname)};
  });
  assert.ok(info.claves.includes('/demo/juego/orbe/index.html'));
  assert.ok(info.claves.includes('/demo/datos/orbe/indice.json'));
  const ext='/demo/mundo/orbe/expansion-v2/ciudad/';
  const sectores=JSON.parse(await readFile(join(raiz,'mundo/orbe/expansion-v2/ciudad/indice.json'),'utf8')).sectores;
  assert.equal(sectores.length,94);
  assert.ok(info.claves.includes(ext+'indice.json'));
  assert.ok(sectores.every(s=>info.claves.includes(ext+s.url)),'todos los sectores expandidos en caché');
  assert.ok(info.claves.some(x=>x.endsWith('.rcs')));
  assert.ok(info.claves.includes('/demo/manifest.webmanifest'));
  assert.ok(info.claves.includes('/demo/icono-192.png')&&info.claves.includes('/demo/icono-512.png'));
  await context.setOffline(true);cortada=true;
  await page.goto(base+'/demo/juego/orbe/');
  await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo,undefined,{timeout:90000});
  const inicio=await page.evaluate(()=>window.RUN_CITY_MOTOR.estado());
  await page.keyboard.down('KeyW');
  await page.waitForFunction(p=>{const s=window.RUN_CITY_MOTOR.estado();return Math.hypot(s.x-p.x,s.z-p.z)>1;},inicio,{timeout:30000});
  await page.keyboard.up('KeyW');
  assert.equal((await page.evaluate(()=>window.RUN_CITY_MOTOR.estado())).carga.errores.length,0);
  /* la raíz lleva al juego (juego/: la portada, el prólogo, la racha y la carrera), y también abre sin red, desde la caché */
  await page.goto(base+'/demo/');
  await page.waitForFunction(()=>window.RUN_CITY?.listo===true,undefined,{timeout:90000});
  assert.ok(new URL(page.url()).pathname==='/demo/juego/','la raíz abre el juego');
  assert.equal(await page.evaluate(()=>window.RUN_CITY.mundo),'orbe-ii','el paquete abre la isla ampliada sin red');
  /* El guardado inicial de prueba se sitúa en Brisamar: se prueba la carga offline y movimiento local,
     no se cuenta como viaje desde la capital. La ranura histórica no cambia. */
  const viejo=JSON.stringify({paginas:7,pos:[1350,1099],prologoVisto:true});
  await page.evaluate(v=>{localStorage.setItem('runcity.v1',v);},viejo);
  // Cerrar primero la página activa, pues pagehide guarda su estado. Sembrar desde otra página del mismo origen.
  const preparador=await context.newPage();await preparador.goto(base+'/demo/juego/');
  await preparador.waitForFunction(()=>window.RUN_CITY?.listo===true,undefined,{timeout:90000});
  await page.close();
  await preparador.close();
  const brisamar=await context.newPage();
  brisamar.on('pageerror',e=>errores.push(String(e)));
  await brisamar.addInitScript(()=>{if(!sessionStorage.getItem('orbe-sembrado')){sessionStorage.setItem('orbe-sembrado','1');localStorage.setItem('runcity.v1.orbe-ii',JSON.stringify({paginas:8,pos:[4610,3620],prologoVisto:true,prologo:{mision:0,paso:0,contador:0,terminado:true},vehiculo:'foot',comprados:['foot'],ajustes:{manejo:'libre',sonido:false}}));}});
  await brisamar.goto(base+'/demo/juego/');
  await brisamar.waitForFunction(()=>window.RUN_CITY?.listo===true&&window.RUN_CITY.estado().barrioNombre==='Brisamar',undefined,{timeout:90000});
  const e0=await brisamar.evaluate(()=>window.RUN_CITY.estado());
  assert.equal(e0.paginas,8);
  await brisamar.locator('#p-jugar').tap();
  await brisamar.waitForFunction(()=>!window.RUN_CITY.estado().pausa,undefined,{timeout:30000});
  await brisamar.keyboard.down('KeyW');
  try{await brisamar.waitForFunction(p=>{const s=window.RUN_CITY.estado();return Math.hypot(s.x-p.x,s.z-p.z)>1;},e0,{timeout:30000});}finally{await brisamar.keyboard.up('KeyW');}
  assert.equal(await brisamar.evaluate(()=>window.RUN_CITY.estado().fallos),0);
  assert.equal(await brisamar.evaluate(()=>localStorage.getItem('runcity.v1')),viejo);
  await brisamar.close();
  // Recuperar la página usada por la prueba de actualización de caché.
  const nuevaPagina=await context.newPage();await nuevaPagina.goto(base+'/demo/juego/');
  await nuevaPagina.waitForFunction(()=>window.RUN_CITY?.listo===true,undefined,{timeout:90000});
  page=nuevaPagina;page.on('pageerror',e=>errores.push(String(e)));
  await context.setOffline(false);cortada=false;
  const monitor=await context.newPage();await monitor.goto(base+'/monitor');
  const html=join(raiz,'juego/orbe/index.html');
  await writeFile(html,(await readFile(html,'utf8')).replace('</head>','<meta name="prueba-version" content="nueva"></head>'));
  await page.evaluate(()=>caches.open('run-city-orbe-%2Fotro%2F-ajena'));
  const gen=spawnSync('python3',[resolve('herramientas/pwa/preparar.py'),raiz],{encoding:'utf8'});
  assert.equal(gen.status,0,gen.stderr);
  await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
  await page.evaluate(async()=>{
    const r=await navigator.serviceWorker.getRegistration();
    if(r.waiting) return;
    const w=r.installing;
    if(!w) throw Error('No existe trabajador nuevo');
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('No terminó la instalación')),30000);
      const cambio=()=>{if(w.state==='installed'){clearTimeout(timer);resolve();}else if(w.state==='redundant'){clearTimeout(timer);reject(Error('Falló la instalación'));}};
      w.addEventListener('statechange',cambio);cambio();
    });
  });
  assert.ok((await page.evaluate(()=>caches.keys())).includes(info.nombre),'la caché anterior debe sobrevivir mientras la página esté abierta');
  const activado=monitor.evaluate(async scope=>{
    const r=await navigator.serviceWorker.getRegistration(scope), w=r.waiting;
    if(!w) throw Error('No hay actualización en espera');
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('No se activó la actualización')),30000);
      const cambio=()=>{if(w.state==='activated'){clearTimeout(timer);resolve();}else if(w.state==='redundant'){clearTimeout(timer);reject(Error('Falló la activación'));}};
      w.addEventListener('statechange',cambio);cambio();
    });
  },base+'/demo/');
  // Asegura que el monitor instaló el observador antes de cerrar el último cliente.
  await monitor.evaluate(()=>true);
  await page.close();
  await activado;
  const despues=await monitor.evaluate(()=>caches.keys());
  assert.ok(!despues.includes(info.nombre));
  assert.ok(despues.includes('run-city-orbe-%2Fotro%2F-ajena'));
  await context.setOffline(true);cortada=true;
  const nuevo=await context.newPage();await nuevo.goto(base+'/demo/juego/orbe/');
  await nuevo.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo,undefined,{timeout:90000});
  assert.equal(await nuevo.locator('meta[name=prueba-version]').getAttribute('content'),'nueva');
  assert.ok((await nuevo.evaluate(()=>caches.keys())).includes('run-city-orbe-%2Fotro%2F-ajena'));
  assert.deepEqual(errores,[]);
  console.log(`OK: ${info.claves.length} recursos, recarga y movimiento sin red; actualización espera cierre y limpia caché anterior`);
  await context.close();
  cortada=false;fallarIcono=true;
  const fallido=await browser.newContext();
  const paginaFallida=await fallido.newPage();
  await paginaFallida.goto(base+'/demo/juego/orbe/');
  await paginaFallida.waitForFunction(()=>window.RUN_CITY_PWA?.estado==='error',undefined,{timeout:30000});
  assert.match(await paginaFallida.locator('[role=status]').last().textContent(),/No se pudo preparar/);
  assert.ok(!(await paginaFallida.evaluate(()=>caches.keys())).some(x=>x.startsWith('run-city-orbe-%2Fdemo%2F-')));
  await fallido.close();
  console.log('OK: error de precaché visible y sin caché incompleta');
}finally{try{if(browser)await browser.close();}finally{await new Promise(resolve=>server.close(resolve));await rm(temporal,{recursive:true,force:true});}}
