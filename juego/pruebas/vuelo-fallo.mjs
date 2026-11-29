import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {servir} from '../herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright'),srv=await servir(0);let nav;
try{nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});const ctx=await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await ctx.newPage();
 await p.addInitScript(()=>{if(!sessionStorage.getItem('vuelo-fallo')){sessionStorage.setItem('vuelo-fallo','1');localStorage.setItem('runcity.v1',JSON.stringify({mundo:'orbe',prologoVisto:true,paginas:21,estrellas:4,pos:[2555,868],vehiculo:'foot',ajustes:{sonido:false,hora:'dia',clima:'despejado'}}));}});
 const leer=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('runcity.v1')));
 const listo=async()=>{await p.waitForFunction(()=>window.RUN_CITY?.listo,null,{timeout:120000});await p.locator('#p-jugar').tap();await p.waitForFunction(()=>!window.RUN_CITY.estado().portada&&!document.getElementById('b-accion').hidden,null,{timeout:60000});};
 await p.route('**/mundo/valle/llegada/indice.json',r=>r.request().method()==='GET'?r.fulfill({status:503,body:'no disponible'}):r.continue());
 await p.goto(srv.url+'/juego/?mundo=orbe');await listo();await p.locator('#b-accion').tap();await p.waitForURL(/mundo=valle/);await p.locator('#vuelo-regresar').waitFor({state:'visible',timeout:120000});
 const g=await leer();assert.equal(g.mundo,'orbe');assert.equal(g.vuelo.destino,'valle');assert.equal(g.paginas,21);assert.equal(g.estrellas,4);
 await p.locator('#vuelo-regresar').tap();await p.waitForURL(/mundo=orbe/);await listo();const f=await leer();assert.equal(f.mundo,'orbe');assert.equal(f.vuelo.id,0);assert.equal(f.paginas,21);assert.equal(f.estrellas,4);console.log('✓ HTTP 503 real: se conserva origen y se cancela al volver');
}finally{if(nav)await nav.close();await srv.cerrar();}
