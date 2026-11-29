/* Regresiones pendientes de corrección en la escena de Orbe.
 * MC_CHROMIUM=/usr/bin/chromium node pruebas/orbe-errores-navegador.mjs /ruta/al/paquete */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const raiz=resolve(process.argv[2]||'build/orbe');
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.rcs':'application/octet-stream','.webmanifest':'application/manifest+json','.png':'image/png'};
let modo='normal';
const server=createServer(async(req,res)=>{try{
  const p=new URL(req.url,'http://localhost').pathname;
  if(p==='/favicon.ico'){res.writeHead(204);res.end();return;}
  if(modo==='http'&&/\/datos\/orbe\/[^/]+\.(?:json|rcs)$/.test(p)&&!/\/(?:indice|red-ciclo|ambiente|paletas)\.json$/.test(p)){res.writeHead(503);res.end();return;}
  if(modo==='worker'&&p.endsWith('/trabajador-sectores.js')){res.setHeader('Content-Type','text/javascript');res.end('throw new Error("fallo simulado del trabajador")');return;}
  const f=resolve(raiz,'.'+(p.endsWith('/')?p+'index.html':p));if(!f.startsWith(raiz+sep)){res.writeHead(403);res.end();return;}
  res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(await readFile(f));
}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser, fallos=0;
try{
  browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
  const url='http://127.0.0.1:'+server.address().port+'/';
  async function caso(nombre,fn){
    if(process.env.TEST_CASO&&process.env.TEST_CASO!==nombre)return;
    const context=await browser.newContext({viewport:{width:412,height:860}}),page=await context.newPage();
    try{await fn(page);console.log('OK:',nombre);}catch(e){fallos++;console.error('FALLÓ:',nombre,'—',e.message);}finally{await context.close();}
  }
  await caso('http',async page=>{
    modo='http';await page.goto(url+'juego/orbe/');
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().carga?.carga?.fallos?.length>0,undefined,{timeout:30000});
    const carga=page.locator('#carga');assert.equal(await carga.isVisible(),true);
    assert.match(await carga.textContent(),/no se pudo cargar/i,'el fallo de red debe informarse, no dejar «Cargando»');
  });
  await caso('worker',async page=>{
    modo='worker';await page.goto(url+'juego/orbe/');
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().fallos>0||window.RUN_CITY_MOTOR?.estado().carga?.carga?.fatal,undefined,{timeout:30000});
    const s=await page.evaluate(()=>window.RUN_CITY_MOTOR.estado());
    assert.equal(s.fallos,0,'la caída del trabajador no debe producir errores en cada cuadro');
    assert.equal(s.listo,false);assert.equal(await page.locator('#carga').isVisible(),true);
    assert.match(await page.locator('#carga').textContent(),/no se pudo cargar/i);
  });
  await caso('worker-en-marcha',async page=>{
    modo='normal';await page.addInitScript(()=>{
      const Base=window.Worker;
      window.Worker=class extends Base{constructor(...args){super(...args);window.workerPrueba=this;}};
    });
    await page.goto(url+'juego/orbe/');await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo,undefined,{timeout:30000});
    await page.keyboard.down('KeyW');await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().velocidad>1,undefined,{timeout:10000});
    const antes=await page.evaluate(()=>{const e=window.RUN_CITY_MOTOR.estado();window.workerPrueba.dispatchEvent(new ErrorEvent('error',{message:'fallo simulado'}));return {x:e.x,z:e.z};});
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().fallos>0||!window.RUN_CITY_MOTOR.estado().listo,undefined,{timeout:10000});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const estado=await page.evaluate(()=>window.RUN_CITY_MOTOR.estado());
    assert.equal(estado.listo,false,'un trabajador caído debe impedir seguir jugando');
    assert.deepEqual({x:estado.x,z:estado.z},antes,'la física debe detenerse al fallar el trabajador');
    assert.equal(estado.fallos,0);
    assert.match(await page.locator('#carga').textContent(),/no se pudo cargar/i);
  });
  await caso('pausa',async page=>{
    modo='normal';await page.addInitScript(()=>{
      const Audio=window.AudioContext||window.webkitAudioContext,original=Audio.prototype.createGain;
      window.gananciasPrueba=[];
      Audio.prototype.createGain=function(){const nodo=original.call(this),set=nodo.gain.setTargetAtTime.bind(nodo.gain);nodo.gain.setTargetAtTime=(v,t,c)=>{window.gananciasPrueba.push(v);return set(v,t,c);};return nodo;};
    });
    await page.goto(url+'juego/orbe/');await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().listo,undefined,{timeout:30000});
    await page.locator('#ajustes').click();await page.locator('#sonido').click();
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().sonido,undefined,{timeout:5000});
    await page.keyboard.down('KeyW');await page.waitForFunction(()=>window.gananciasPrueba.some(v=>v>0),undefined,{timeout:10000});
    const r=await page.evaluate(()=>{window.gananciasPrueba.length=0;document.querySelector('#pausa').click();return {pausa:window.RUN_CITY_MOTOR.estado().pausa,ganancia:window.gananciasPrueba.slice()};});
    assert.equal(r.pausa,true);assert.ok(r.ganancia.includes(0),'la pausa debe programar silencio antes del siguiente cuadro');
  });
  /* Claude A: sin red, la isla vuelve a pedir lo que falta sin recargar la página (motor: CargadorSectores.reintentar),
     con «Reintentar» y sola, cada 8 s */
  for(const conToque of [true,false]) await caso(conToque?'red-vuelve-con-reintentar':'red-vuelve-sola',async page=>{
    modo='http';await page.goto(url+'juego/orbe/');
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR?.estado().carga?.carga?.fallos?.length>0,undefined,{timeout:30000});
    await page.locator('#reintentar').waitFor({state:'visible'});
    await page.evaluate(()=>{window.sinRecargar=true;});modo='normal';
    if(conToque)await page.locator('#reintentar').click();
    await page.waitForFunction(()=>window.RUN_CITY_MOTOR.estado().listo,undefined,{timeout:conToque?20000:30000});
    assert.equal(await page.evaluate(()=>window.sinRecargar),true,'la isla siguió sin recargar la página');
    assert.equal(await page.locator('#carga').isVisible(),false);
    assert.equal((await page.evaluate(()=>window.RUN_CITY_MOTOR.estado())).fallos,0);
  });
}finally{try{if(browser)await browser.close();}finally{await new Promise(resolve=>server.close(resolve));}}
if(fallos)process.exitCode=1;
