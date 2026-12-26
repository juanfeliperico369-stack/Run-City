import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {servir} from '../../juego/herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=path.resolve(process.argv[2]||'capturas-g8');fs.mkdirSync(dir,{recursive:true});
const srv=await servir(0);
const nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
const informe={fuente:process.env.G8_SHA||'checkout local',cpu:4,estados:[],errores:[],fallos:[],pendientes:['evaluación humana del contraste, sombras y detalle','papelitos rebotando y vuelo de aves en horizontal']};
try{
 for(const [hora,clima] of [['noche','despejado'],['noche','llovizna'],['manana','neblina']]){
  const ctx=await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  try{
   const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   p.on('pageerror',e=>informe.errores.push(String(e)));p.on('response',r=>{if(r.status()>=400)informe.errores.push(r.status()+' '+r.url());});
   await p.addInitScript(({hora,clima})=>{if(!sessionStorage.getItem('g8')){sessionStorage.setItem('g8','1');localStorage.setItem('runcity.v1',JSON.stringify({prologoVisto:true,ajustes:{hora,clima,manejo:'libre',sonido:false}}));}},{hora,clima});
   await p.goto(srv.url+'/juego/?mundo=orbe&semilla=11');
   const wait=(f,a)=>p.waitForFunction(f,a,{timeout:120000});
   await wait(()=>window.RUN_CITY?.listo&&window.RUN_CITY.estado().portada);
   await wait(([h,c])=>{const a=window.RUN_CITY.estado().ambiente;return a&&a.modo===h&&a.clima===c&&(c==='llovizna'?a.lluvia>.5:c==='neblina'?a.neblina>.5:a.noche>.9&&a.luces>=1);},[hora,clima]);
   async function capturar(nombre){
    const e=await p.evaluate(()=>{
     const e=window.RUN_CITY.estado(),botones=[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden').map(b=>{const r=b.getBoundingClientRect();return {id:b.id||b.textContent.trim(),w:r.width,h:r.height,x:r.x,y:r.y,lista:!!b.closest('.lista'),recortado:b.scrollWidth>b.clientWidth+1};});
     return {pantalla:[innerWidth,innerHeight],ambiente:e.ambiente,vida:e.vida,bolsillo:e.bolsillo,racha:e.racha?.activa,pixeles:e.pixeles,dibujos:e.dibujos,triangulos:e.triangulos,fallos:e.fallos,botones_malos:botones.filter(b=>b.w<44||b.h<44||b.recortado||(!b.lista&&(b.x<-.5||b.y<-.5||b.x+b.w>innerWidth+.5||b.y+b.h>innerHeight+.5)))};
    });
    informe.estados.push({nombre,...e});await p.screenshot({path:path.join(dir,nombre+'.png')});
   }
   for(const [w,h] of [[412,860],[860,412]]){await p.setViewportSize({width:w,height:h});await wait(([w,h])=>innerWidth===w&&innerHeight===h,[w,h]);await capturar(hora+'-'+clima+'-portada-'+w);}
   await p.setViewportSize({width:412,height:860});
   await p.locator('#p-bolsillo').tap();
   await wait(()=>{const e=window.RUN_CITY.estado();return e.bolsillo&&e.racha.activa&&e.pixeles<1;});
   for(const [w,h] of [[412,860],[860,412]]){await p.setViewportSize({width:w,height:h});await wait(([w,h])=>innerWidth===w&&innerHeight===h,[w,h]);await capturar(hora+'-'+clima+'-bolsillo-'+w);}
  }finally{await ctx.close();}
 }
}catch(e){informe.fallos.push(String(e));}finally{fs.writeFileSync(path.join(dir,'informe.json'),JSON.stringify(informe,null,2));console.log('G8 '+JSON.stringify(informe));await nav.close();await srv.cerrar();}
if(informe.estados.length!==12||informe.fallos.length||informe.errores.length||informe.estados.some(e=>e.fallos))process.exitCode=1;
