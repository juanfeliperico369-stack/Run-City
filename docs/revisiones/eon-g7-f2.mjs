import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {servir} from '../../juego/herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=path.resolve(process.argv[2]||'capturas-g7');fs.mkdirSync(dir,{recursive:true});
const srv=await servir(0),nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
const compacto=process.argv.includes('--compacto');
const informe={base:'Claude B PR #17',variante:compacto?'G5 compacta de referencia':'escena existente',cpu:4,estados:[],errores:[],http:[],externas:[],fallos:[]};
try{
 const ctx=await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 p.on('pageerror',e=>informe.errores.push(String(e)));p.on('console',m=>{if(m.type()==='error')informe.errores.push(m.text());});
 p.on('response',r=>{if(r.status()>=400)informe.http.push({status:r.status(),url:r.url()});});
 p.on('request',r=>{if(!r.url().startsWith(srv.url)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))informe.externas.push(r.url());});
 const esperar=(fn,arg,timeout=90000)=>p.waitForFunction(fn,arg,{timeout});
 const estado=()=>p.evaluate(()=>window.RUN_CITY.estado());
 async function medir(nombre){
  const data=await p.evaluate(()=>{
   const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
   const bounds=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
   const modal=[...document.querySelectorAll('.capa')].filter(visible).at(-1);
   const raiz=modal||document;
   const botones=[...raiz.querySelectorAll('button')].filter(visible).map(b=>({id:b.id||b.textContent.trim(),...bounds(b),recortado:b.scrollWidth>b.clientWidth+1,lista:!!b.closest('.lista')}));
   const malos=botones.filter(b=>b.w<44||b.h<44||b.recortado||(!b.lista&&(b.x<-.5||b.y<-.5||b.x+b.w>innerWidth+.5||b.y+b.h>innerHeight+.5)));
   const dialogo=document.getElementById('dialogo'),txt=document.getElementById('dialogo-texto');
   const solapes=[];for(let i=0;i<botones.length;i++)for(let j=i+1;j<botones.length;j++){const a=botones[i],b=botones[j];if(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>2&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>2)solapes.push([a.id,b.id]);}
   const hud=['billetera','lugar','arriba-der','mision','aviso','b-accion','palanca','botones','dialogo','girar'].map(id=>document.getElementById(id)).filter(visible).map(bounds);
   let libre=0,total=0;for(let y=2;y<innerHeight;y+=4)for(let x=2;x<innerWidth;x+=4){total++;if(!hud.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h))libre++;}
   const e=window.RUN_CITY.estado();
   return {viewport:[innerWidth,innerHeight],botones:botones.length,malos,solapes,dialogo:visible(dialogo)?{cabe:txt.scrollHeight<=txt.clientHeight+1,texto:txt.textContent}:null,libre_pct:modal?null:Math.round(libre/total*1000)/10,e:{x:e.x,z:e.z,pausa:e.pausa,pasos:e.pasos,vehiculo:e.vehiculo,paginas:e.paginas,mision:e.mision,fps:e.fps,heap_js_mb:e.memoria,camara:e.camara}};
  });
  informe.estados.push({nombre,...data});await p.screenshot({path:path.join(dir,nombre+'.png')});
 }
 const t0=Date.now();await p.goto(srv.url+'/juego/?mundo=orbe');await esperar(()=>window.RUN_CITY?.listo,undefined,120000);informe.arranque_ms=Date.now()-t0;
 if(compacto)await p.addStyleTag({content:fs.readFileSync(new URL('../../comun/ui/referencia-hud-compacto.css',import.meta.url),'utf8')});
 await medir('01-portada-vertical');await p.locator('#p-jugar').tap();await esperar(()=>!window.RUN_CITY.estado().portada&&!window.RUN_CITY.estado().pausa);
 await medir('02-prologo-vertical');const antes=await estado();
 await p.setViewportSize({width:860,height:412});await esperar(()=>innerWidth===860&&innerHeight===412);
 await medir('03-prologo-horizontal');const despues=await estado();
 informe.giro={mision:antes.mision.mision===despues.mision.mision,paginas:antes.paginas===despues.paginas,vehiculo:antes.vehiculo===despues.vehiculo,desplazamiento_m:Math.hypot(antes.x-despues.x,antes.z-despues.z)};
 await p.locator('#b-pausa').tap();await esperar(()=>window.RUN_CITY.estado().pausa);await medir('04-pausa-horizontal');
 const congelado=await estado();await p.keyboard.down('KeyW');await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n>12?r():requestAnimationFrame(f);requestAnimationFrame(f);}));await p.keyboard.up('KeyW');const otro=await estado();informe.pausa={pasos:congelado.pasos===otro.pasos,posicion:congelado.x===otro.x&&congelado.z===otro.z};
 await p.locator('#z-seguir').tap();await esperar(()=>!window.RUN_CITY.estado().pausa);await p.setViewportSize({width:412,height:860});await esperar(()=>innerWidth===412&&innerHeight===860);
 await p.locator('#b-vehiculo').tap();await esperar(()=>!!document.querySelector('#panel:not([hidden]) button[data-v="bike"]'));await medir('05-garaje-vertical');
 await p.setViewportSize({width:860,height:412});await esperar(()=>innerWidth===860&&innerHeight===412);await medir('06-garaje-horizontal');
 await p.locator('button[data-v="bike"]').tap();await esperar(()=>window.RUN_CITY.estado().vehiculo==='bike'&&!window.RUN_CITY.estado().pausa);await medir('07-bici-horizontal');
 await p.setViewportSize({width:412,height:860});await esperar(()=>innerWidth===412&&innerHeight===860);await medir('08-bici-vertical');
}catch(e){informe.fallos.push(String(e));}finally{
 fs.writeFileSync(path.join(dir,'informe.json'),JSON.stringify(informe,null,2));console.log('G7-RESULTADO '+JSON.stringify(informe));await nav.close();await srv.cerrar();
}
if(informe.fallos.length||informe.estados.length!==8)process.exitCode=1;
