import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {servir} from '../herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const servidor=await servir(0); let navegador;
try {
 navegador=await chromium.launch({...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{}),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await navegador.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),errores=[];p.on('pageerror',e=>errores.push(String(e)));
 const indice=JSON.parse(fs.readFileSync(new URL('../../mundo/valle/ciudad/indice.json',import.meta.url),'utf8'));
 const inicio=indice.puertas.find(x=>x.id==='parada_berrio').posicion;
 await p.addInitScript(posValle=>localStorage.setItem('runcity.v1',JSON.stringify({mundo:'valle',posValle,prologoVisto:true,prologo:{terminado:true},ajustes:{calidad:'baja',sonido:false,hora:'dia',clima:'despejado'}})),inicio);
 await p.goto(servidor.url+'/juego/?mundo=valle');await p.waitForFunction(()=>window.RUN_CITY?.listo,null,{timeout:180000});
 await p.locator('#p-jugar').tap();await p.waitForFunction(()=>!window.RUN_CITY.estado().pausa&&!window.RUN_CITY.estado().portada,null,{timeout:120000});
 try {await p.waitForFunction(()=>window.RUN_CITY.estado().trafico.actores>0,null,{timeout:90000});} catch(e) {console.log('SIN TRAFICO',JSON.stringify(await p.evaluate(()=>window.RUN_CITY.estado().trafico))); throw e;}
 const estadoInicial=await p.evaluate(()=>window.RUN_CITY.estado());
 await p.keyboard.down('KeyW');
 try {await p.waitForFunction(s=>{const e=window.RUN_CITY.estado();return e.pasos>s+180},estadoInicial.pasos,{timeout:120000});}finally{await p.keyboard.up('KeyW');}
 const fin=await p.evaluate(()=>window.RUN_CITY.estado());
 assert.ok(Math.hypot(fin.x-estadoInicial.x,fin.z-estadoInicial.z)>1,'el movimiento debe venir de las teclas');
 assert.equal(fin.fallos,0);assert.deepEqual(errores,[]);
 console.log(JSON.stringify({inicio:estadoInicial.trafico,fin:fin.trafico,metros:Math.hypot(fin.x-estadoInicial.x,fin.z-estadoInicial.z),errores}));
} finally {if(navegador)await navegador.close();await servidor.cerrar();}
