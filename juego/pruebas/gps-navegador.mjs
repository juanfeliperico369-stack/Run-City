import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {servir} from '../herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=path.resolve(process.argv[2]||'capturas-gps');fs.mkdirSync(dir,{recursive:true});
const srv=await servir(0),nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
const errores=[],informe={};
try{
 const ctx=await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const p=await ctx.newPage();p.on('pageerror',e=>errores.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&!/^Failed to load resource/.test(m.text()))errores.push(m.text());});p.on('response',r=>{if(r.status()>=400)errores.push(r.status()+' '+r.url());});
 await p.addInitScript(()=>localStorage.setItem('runcity.v1',JSON.stringify({ajustes:{calidad:'media',sonido:false,hora:'tarde',clima:'despejado'}})));
 await p.goto(srv.url+'/juego/?semilla=11&cine=1');
 const estado=()=>p.evaluate(()=>window.RUN_CITY.estado());
 const espera=(f,a)=>p.waitForFunction(f,a,{timeout:120000});
 await espera(()=>window.RUN_CITY?.listo);await p.locator('#p-jugar').tap();await espera(()=>!window.RUN_CITY.estado().pausa&&!window.RUN_CITY.estado().portada);
 await p.locator('#b-gps').tap();await espera(()=>document.querySelectorAll('#gps-lugar option').length>10);
 const opciones=await p.locator('#gps-lugar option').evaluateAll(a=>a.map(o=>o.value).filter(Boolean));
 let destino=null;
 for(const id of opciones){await p.locator('#gps-lugar').selectOption(id);const e=await estado();if(e.gps.activo&&e.gps.metros>300){destino=id;break;}}
 assert.ok(destino,'Hay un destino real a más de 300m');
 informe.seleccion=await estado();
 assert.equal(informe.seleccion.pausa,true);
 await p.screenshot({path:path.join(dir,'01-mapa.png')});
 await p.locator('#gps-ir').tap();await espera(()=>!window.RUN_CITY.estado().pausa&&window.RUN_CITY.estado().gps.activo&&!document.querySelector('#gps-mini').hidden);
 const inicial=await estado();await espera(n=>window.RUN_CITY.estado().pasos>=n+60,inicial.pasos);
 informe.navegando=await estado();assert.equal(informe.navegando.fallos,0);assert.ok(informe.navegando.gps.metros>0);
 await p.screenshot({path:path.join(dir,'02-minimapa.png')});
 await p.setViewportSize({width:860,height:412});await espera(()=>innerWidth===860&&innerHeight===412);
 await p.screenshot({path:path.join(dir,'03-horizontal.png')});
 await p.locator('#b-gps').tap();await espera(()=>document.querySelectorAll('#gps-lugar option').length>10);
 await p.locator('#gps-cancelar').tap();assert.equal((await estado()).gps.activo,false);await p.locator('#panel-cerrar').tap();
 await espera(()=>!window.RUN_CITY.estado().pausa);
 assert.equal((await estado()).fallos,0);assert.deepEqual(errores,[]);informe.cancelado=true;
}catch(e){informe.fallo=String(e);process.exitCode=1;}finally{informe.errores=errores;fs.writeFileSync(path.join(dir,'informe.json'),JSON.stringify(informe,null,2));console.log('GPS-NAVEGADOR '+JSON.stringify({seleccion:informe.seleccion?.gps,navegando:informe.navegando?.gps,cancelado:informe.cancelado,fallo:informe.fallo,errores}));await nav.close();await srv.cerrar();}
