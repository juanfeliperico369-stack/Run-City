import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {servir} from '../herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=path.resolve(process.argv[2]||'capturas-cine');fs.mkdirSync(dir,{recursive:true});
const srv=await servir(0),nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
const informe={software:true,CPU:4,estados:[],errores:[]};
try{
 for(const activo of [false,true]){
  const ctx=await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1.5});
  try{
   const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   p.on('pageerror',e=>informe.errores.push(String(e)));
   p.on('response',r=>{if(r.status()>=400)informe.errores.push(r.status()+' '+r.url());});
   await p.addInitScript(()=>localStorage.setItem('runcity.v1',JSON.stringify({ajustes:{hora:'manana',clima:'despejado',calidad:'media',sonido:false,menosMovimiento:false}})));
   await p.goto(srv.url+'/juego/?mundo=orbe&semilla=11&resolucion='+(activo?'auto':'fija'));
   const esperar=(f,a)=>p.waitForFunction(f,a,{timeout:120000});
   const estado=()=>p.evaluate(()=>window.RUN_CITY.estado());
   await esperar(()=>window.RUN_CITY?.listo&&window.RUN_CITY.estado().portada);
   await p.locator('#p-jugar').tap();await esperar(()=>!window.RUN_CITY.estado().portada&&!window.RUN_CITY.estado().pausa);
   const inicial=await estado();
   await p.keyboard.down('KeyW');
   try{await esperar(n=>window.RUN_CITY.estado().pasos>=n+180||window.RUN_CITY.estado().pausa,inicial.pasos);}finally{await p.keyboard.up('KeyW');}
   let e=await estado();assert.equal(e.fallos,0,e.ultimoFallo);assert.equal(e.resolucion.activo,activo);
   assert.ok(e.pixeles>=e.resolucion.base*.65-1e-8&&e.pixeles<=e.resolucion.base+1e-8);
   assert.ok(Math.hypot(e.x-inicial.x,e.z-inicial.z)>.2,'desplazamiento real por teclado');
   if(!activo)assert.equal(e.resolucion.cambios,0);
   if(activo&&!e.pausa)await esperar(()=>window.RUN_CITY.estado().resolucion.ventanas>=1||window.RUN_CITY.estado().pausa);
   e=await estado();
   informe.estados.push({activo,distancia:Math.hypot(e.x-inicial.x,e.z-inicial.z),pausa:e.pausa,pixeles:e.pixeles,resolucion:e.resolucion,fps:e.fps,dibujos:e.dibujos,triangulos:e.triangulos,heapMB:e.memoria});
   await p.screenshot({path:path.join(dir,'resolucion-'+(activo?'auto':'fija')+'.png')});
  }finally{await ctx.close();}
 }
 assert.deepEqual(informe.errores,[]);assert.equal(informe.estados.length,2);
}catch(e){informe.fallo=String(e);process.exitCode=1;}finally{fs.writeFileSync(path.join(dir,'resolucion.json'),JSON.stringify(informe,null,2));console.log('RESOLUCION '+JSON.stringify(informe));await nav.close();await srv.cerrar();}
