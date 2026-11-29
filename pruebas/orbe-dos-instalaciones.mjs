/* X-6 (Codex, del #14): dos instalaciones de la misma isla en dos rutas del mismo origen, como dos copias en Pages, con
   el trabajador de servicio que arma herramientas/pwa (#19). Cada una guarda su caché y la otra no se la borra, y las dos
   tienen sin conexión todos los sectores del índice en JSON y RCS1, la página y el motor. No depende de los FPS ni de WebGL.
   Uso: node pruebas/orbe-dos-instalaciones.mjs build/orbe */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz=resolve(process.argv[2]||'build/orbe');
/* cuántos sectores trae el mundo armado: se lee del índice, no se fija en 24 (O2‑A1) */
const SECTORES=JSON.parse(await readFile(resolve(raiz,'datos','orbe','indice.json'),'utf8')).sectores.length;
const tipos={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.rcs':'application/octet-stream','.webmanifest':'application/manifest+json'};
const srv=createServer(async(req,res)=>{
  try{
    const u=new URL(req.url,'http://localhost');
    const m=/^\/(a|b)\/(.*)$/.exec(decodeURIComponent(u.pathname));
    if(!m){res.writeHead(404);return res.end();}
    if(m[2]==='prueba-sw.html'){
      res.setHeader('Content-Type','text/html');
      return res.end('<!doctype html><script>navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(e=>window.fallo=String(e));</script>');
    }
    const f=resolve(raiz,m[2]||'index.html');
    if(!f.startsWith(raiz+sep)){res.writeHead(403);return res.end();}
    const b=await readFile(f);res.setHeader('Content-Type',tipos[extname(f)]||'application/octet-stream');res.end(b);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
let navegador;
try{
  navegador=await chromium.launch({headless:true,...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
  const ctx=await navegador.newContext();
  const base='http://127.0.0.1:'+srv.address().port;
  const pages=[];
  for(const ambito of ['a','b']){
    const page=await ctx.newPage();pages.push(page);
    await page.goto(base+'/'+ambito+'/prueba-sw.html');
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller||!!window.fallo,undefined,{timeout:60000});
    assert.equal(await page.evaluate(()=>window.fallo),undefined);
  }
  const nombres=await pages[0].evaluate(()=>caches.keys());
  const propias=nombres.filter(k=>k.startsWith('run-city-orbe-'));
  assert.equal(propias.length,2,'la instalación b no debe borrar la caché a');
  await ctx.setOffline(true);
  for(const page of pages){
    const result=await page.evaluate(async()=>{
      const pref=new URL('./',location.href),datos=new URL('datos/orbe/',pref);
      const get=async u=>{const r=await fetch(u);if(!r.ok)throw Error('respuesta '+r.status+' '+u);return r;};
      const index=await (await get(new URL('indice.json',datos))).json();
      const archivos=await Promise.all(index.sectores.map(async s=>{
        const j=await (await get(new URL(s.url,datos))).arrayBuffer(), b=await (await get(new URL(s.url_binaria,datos))).arrayBuffer();
        const a=new Uint8Array(b);
        return JSON.parse(new TextDecoder().decode(j)).id===s.id&&j.byteLength===s.bytes_json&&b.byteLength===s.bytes_binarios&&String.fromCharCode(...a.slice(0,4))==='RCS1';
      }));
      const pagina=await (await get(new URL('juego/orbe/',pref))).text();
      const motor=await (await get(new URL('motor/VERSION.json',pref))).json();
      return {n:archivos.length,ok:archivos.every(Boolean),pagina:pagina.includes('pwa-iniciar.js'),motor:!!motor.commit,scope:navigator.serviceWorker.controller.scriptURL};
    });
    assert.equal(result.n,SECTORES);assert.ok(SECTORES>0);assert.ok(result.ok&&result.pagina&&result.motor);assert.ok(result.scope.startsWith(new URL('./',page.url()).href));
    console.log('OK: alcance '+new URL('./',page.url()).pathname+', '+SECTORES+' JSON + '+SECTORES+' RCS1, página y motor sin conexión');
  }
  await ctx.setOffline(false);
  console.log('OK: dos instalaciones independientes con cachés de versión conservadas');
}finally{if(navegador)await navegador.close();await new Promise(ok=>srv.close(ok));}
