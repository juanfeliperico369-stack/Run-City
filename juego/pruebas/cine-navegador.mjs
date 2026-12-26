import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {servir} from '../herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=path.resolve(process.argv[2]||'capturas-cine');fs.mkdirSync(dir,{recursive:true});
const srv=await servir(0),nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
const informe={escena:'Orbe PR #27 + capa experimental',software:true,estados:[],errores:[],fallos:[]};
try{
 for(const [hora,clima] of [['manana','despejado'],['noche','llovizna']]){
  for(const activo of [false,true]){
   const ctx=await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   try{
    const p=await ctx.newPage();
    p.on('pageerror',e=>informe.errores.push(String(e)));
    p.on('console',m=>{if(m.type()==='error'&&!/^Failed to load resource/.test(m.text()))informe.errores.push(m.text());});
    p.on('response',r=>{if(r.status()>=400)informe.errores.push(r.status()+' '+r.url());});
    await p.addInitScript(({hora,clima})=>localStorage.setItem('runcity.v1',JSON.stringify({ajustes:{hora,clima,calidad:'media',sonido:false,menosMovimiento:false}})),{hora,clima});
    await p.goto(srv.url+'/juego/?mundo=orbe&semilla=11&cine='+(activo?1:0));
    const esperar=(f,a)=>p.waitForFunction(f,a,{timeout:120000});
    const estado=()=>p.evaluate(()=>window.RUN_CITY.estado());
    await esperar(()=>window.RUN_CITY?.listo&&window.RUN_CITY.estado().portada);
    await esperar(([h,c,a])=>{const e=window.RUN_CITY.estado();return e.ambiente.modo===h&&e.ambiente.clima===c&&e.vegetacion.pendientes===0&&e.sectores.length>=4&&e.cine.activo===a&&(!a||e.cine.peatones>0);},[hora,clima,activo]);
    await p.locator('#p-jugar').tap();
    await esperar(()=>!window.RUN_CITY.estado().portada&&!window.RUN_CITY.estado().pausa);
    const inicial=await estado();
    await esperar(n=>window.RUN_CITY.estado().pasos>=n+60,inicial.pasos);
    const e=await estado();
    assert.equal(e.fallos,0,e.ultimoFallo);assert.equal(e.cine.activo,activo);
    assert.ok(e.cine.peatones<=54&&e.cine.perros<=8&&e.cine.particulas<=36);   /* 1‑dic: más gente en la calle (hasta 54 peatones y 8 perros en calidad alta) */
    if(activo){assert.ok(e.cine.peatones>0);assert.ok(e.cine.perros>=0);if(clima==='llovizna')assert.equal(e.cine.particulas,0);}
    else assert.equal(e.cine.peatones,0);
    const nombre=hora+'-'+clima+'-'+(activo?'cine':'base');
    informe.estados.push({nombre,cine:e.cine,dibujos:e.dibujos,triangulos:e.triangulos,ambiente:e.ambiente,vida:e.vida,vegetacion:e.vegetacion});
    await p.screenshot({path:path.join(dir,nombre+'.png')});
    await p.setViewportSize({width:860,height:412});await esperar(()=>innerWidth===860&&innerHeight===412);
    await p.screenshot({path:path.join(dir,nombre+'-horizontal.png')});
   }finally{await ctx.close();}
  }
 }
 assert.equal(informe.estados.length,4);assert.deepEqual(informe.errores,[]);
}catch(e){informe.fallos.push(String(e));process.exitCode=1;}finally{fs.writeFileSync(path.join(dir,'informe.json'),JSON.stringify(informe,null,2));console.log('CINE '+JSON.stringify(informe));await nav.close();await srv.cerrar();}
