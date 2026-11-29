#!/usr/bin/env node
/* E-F3-4: medir la escena de producción, no el banco ni una imagen fija.
   SwiftShader y CPU 4x son estrés de escritorio, NO equivalen a un Android físico. */
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {servir} from '../herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const calidad=process.argv[2]||'baja',perspectiva=process.argv[3]||'maqueta',out=process.argv[4]||'evidencia-centro';
assert.ok(['baja','media'].includes(calidad)&&['maqueta','cercano'].includes(perspectiva));fs.mkdirSync(out,{recursive:true});
const indice=JSON.parse(fs.readFileSync(new URL('../../mundo/valle/llegada/indice.json',import.meta.url),'utf8'));
const centro=indice.puertas.find(p=>p.id==='parada_berrio');assert.ok(centro);
const srv=await servir(0);let nav;const errores=[];let evidencia={calidad,perspectiva,viewport:[412,860],cpu:4,render:'SwiftShader',fisico:false,origen:centro.posicion};
const pct=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.ceil(s.length*p)-1)];};
try{
 nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
 const ctx=await nav.newContext({viewport:{width:412,height:860},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 p.on('pageerror',e=>errores.push(String(e)));p.on('response',r=>{if(r.status()>=400)errores.push(r.status()+' '+new URL(r.url()).pathname);});p.on('requestfailed',r=>errores.push(r.url()+' '+r.failure()?.errorText));
 await p.addInitScript(({pos,calidad,perspectiva})=>{if(!sessionStorage.getItem('qa-centro')){sessionStorage.setItem('qa-centro','1');localStorage.setItem('runcity.v1',JSON.stringify({mundo:'valle',posValle:pos,prologoVisto:true,prologo:{terminado:true},ajustes:{calidad,perspectiva,hora:'dia',clima:'despejado',sonido:false,manejo:'libre'}}));}},{pos:centro.posicion,calidad,perspectiva});
 await p.goto(srv.url+'/juego/?mundo=valle');await p.waitForFunction(()=>window.RUN_CITY?.listo,null,{timeout:180000});await p.locator('#p-jugar').tap();
 await p.waitForFunction(()=>{const e=window.RUN_CITY.estado();return !e.portada&&!e.pausa&&e.sectores.length>=4&&e.dibujos>1&&e.pasos>30;},null,{timeout:180000});
 const inicial=await p.evaluate(()=>window.RUN_CITY.estado());assert.equal(inicial.perspectiva,perspectiva);
 assert.ok(Math.hypot(inicial.x-centro.posicion[0],inicial.z-centro.posicion[1])<30,'no está en el Centro');
 // 60 muestras de cuadros reales, luego conducción manual y otras 60 muestras.
 const muestrear=()=>p.evaluate(()=>new Promise(ok=>{const a=[];let anterior=performance.now();const f=t=>{const e=window.RUN_CITY.estado();a.push({dt:t-anterior,dibujos:e.dibujos,triangulos:e.triangulos,memoria:e.memoria,sectores:e.sectores.length,fallos:e.fallos,pasos:e.pasos,x:e.x,z:e.z});anterior=t;if(a.length>=60)ok(a);else requestAnimationFrame(f);};requestAnimationFrame(f);}));
 const quieto=await muestrear();await p.keyboard.down('KeyW');let mov;
 try{mov=await muestrear();}finally{await p.keyboard.up('KeyW');}
 const fin=await p.evaluate(()=>window.RUN_CITY.estado());const muestras=[...quieto,...mov],d=muestras.map(x=>x.dibujos),tri=muestras.map(x=>x.triangulos),heap=muestras.map(x=>x.memoria).filter(Number.isFinite),dt=muestras.map(x=>x.dt).filter(x=>x>0);
 evidencia={...evidencia,quieto,mov,fin:{x:fin.x,z:fin.z,fallos:fin.fallos,pasos:fin.pasos},resumen:{frames:muestras.length,drawCalls:{p95:pct(d,.95),max:Math.max(...d)},triangulos:{p95:pct(tri,.95),max:Math.max(...tri)},heapJS_MB:heap.length?Math.max(...heap):null,frame_ms:{p50:pct(dt,.5),p95:pct(dt,.95)},fpsSimulado:1000/(dt.reduce((a,b)=>a+b,0)/dt.length),desplazamiento_m:Math.hypot(fin.x-inicial.x,fin.z-inicial.z),objetivos:{drawCalls:45,ramFisica_MB:150,fpsFisicos:30},supera45Dibujos:pct(d,.95)>45}};
 await p.screenshot({path:path.join(out,'centro.png')});
 assert.ok(fin.pasos>inicial.pasos&&muestras.every(x=>x.fallos===0),'bucle de simulación falló');
 assert.ok(evidencia.resumen.desplazamiento_m>1,'La entrada no produjo movimiento; no es una medición de recorrido');
 assert.deepEqual(errores,[]);console.log(JSON.stringify(evidencia.resumen));
 // El límite de 45 draw calls es un objetivo explícito: reportar y fallar si se excede.
 // FPS y heap del navegador se reportan, pero no certifican memoria total ni FPS físicos.
 assert.ok(!evidencia.resumen.supera45Dibujos,'Centro supera 45 llamadas de dibujo p95');
}catch(e){evidencia.error=String(e);throw e;}finally{evidencia.errores=errores;fs.writeFileSync(path.join(out,'medicion.json'),JSON.stringify(evidencia,null,2));if(nav)await nav.close();await srv.cerrar();}
