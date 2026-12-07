#!/usr/bin/env node
/* Metrocable desde El Metro: toques reales, sin capturas ni teletransportes. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const srv=await servir(0); let nav;
try {
  nav=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
  const ctx=await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await ctx.newPage(),errores=[];
  p.on('pageerror',e=>errores.push(String(e)));
  const inicial={mundo:'valle',vehiculo:'foot',comprados:['foot'],creditos:0,ajustes:{calidad:'baja',sonido:false},edicionProg:{bienvenidaVista:true}};
  await p.addInitScript(g=>{if(!sessionStorage.getItem('metrocable-prueba')){sessionStorage.setItem('metrocable-prueba','1');localStorage.clear();localStorage.setItem('runcity.v1.metro',JSON.stringify(g));}},inicial);
  await p.goto(srv.url+'/juego/?edicion=metro&mundo=valle&trafico=0');
  await p.waitForFunction(()=>window.RUN_CITY?.listo,null,{timeout:180000});
  await p.locator('#p-jugar').tap(); await p.waitForFunction(()=>!window.RUN_CITY.estado().portada&&!window.RUN_CITY.estado().pausa,null,{timeout:120000});
  await p.locator('#b-pausa').tap(); await p.locator('#z-arma-cable').tap(); await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion?.activo,null,{timeout:30000});
  await p.waitForFunction(()=>[...document.querySelectorAll('link[data-oficio]')].some(l=>l.href.includes('metrocable-linea-metro.css')&&l.sheet),null,{timeout:15000});
  const medir=()=>p.evaluate(()=>{const W=innerWidth,malos=[];for(const b of document.querySelectorAll('#oficio button')){const r=b.getBoundingClientRect();if(r.width&&r.height&&(r.width<44||r.height<44||r.left<-.5||r.right>W+.5))malos.push(b.textContent.trim());}const e=document.querySelector('#oficio .mc-panel');if(!e||e.scrollWidth>W+1)malos.push('desborde');return malos;});
  assert.deepEqual(await medir(),[],'controles visibles y táctiles en vertical');
  await p.setViewportSize({width:860,height:412}); assert.deepEqual(await medir(),[],'controles visibles y táctiles en horizontal'); await p.setViewportSize({width:412,height:860});
  await p.locator('#oficio [data-accion="pausar"]').tap(); await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion.pausado);
  await p.waitForFunction(()=>document.querySelector('#oficio [data-accion="ajustar_cabinas"][data-delta="2"]')?.disabled); assert.equal((await p.evaluate(()=>window.RUN_CITY.estado().cableConstruccion)).cabinas,8,'pausa bloquea las obras');
  await p.locator('#oficio [data-accion="pausar"]').tap(); await p.waitForFunction(()=>!window.RUN_CITY.estado().cableConstruccion.pausado);
  for(const n of [2,4]) {await p.locator(`#oficio [data-accion="seleccionar_tramo"][data-tramo="${n}"]`).tap(); await p.waitForFunction(n=>window.RUN_CITY.estado().cableConstruccion.tramoSeleccionado===n,n); await p.locator(`#oficio [data-accion="colocar_estructura"][data-tramo="${n}"][data-tipo="pilona_alta"]`).tap(); await p.waitForFunction(n=>window.RUN_CITY.estado().cableConstruccion.tramos[n-1]==='pilona_alta',n);}
  await p.locator('#oficio [data-accion="ajustar_cabinas"][data-delta="2"]').tap(); await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion.cabinas===10);
  await p.locator('#oficio [data-accion="probar_linea"]').tap(); await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion.pruebaEstado==='aprobada');
  assert.equal(await p.evaluate(()=>window.RUN_CITY.estado().creditos),40,'la aprobación paga una vez');
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('runcity.v1.metro')).edicionProg.modos.metrocable.completados),['nororiental']);
  await p.locator('#oficio [data-accion="cerrar"]').tap();await p.waitForFunction(()=>document.querySelector('#oficio .mc-rosalba')?.textContent.includes('Toca ✕ otra vez'));
  await p.locator('#oficio [data-accion="cerrar"]').tap();await p.waitForFunction(()=>!window.RUN_CITY.estado().cableConstruccion.activo);
  assert.equal(await p.evaluate(()=>document.getElementById('hud').inert),false,'al salir vuelven los controles');
  // Recargar la aplicación con el guardado real; repetir no paga otra vez.
  await p.reload(); await p.waitForFunction(()=>window.RUN_CITY?.listo,null,{timeout:180000});
  await p.locator('#p-jugar').tap(); await p.waitForFunction(()=>!window.RUN_CITY.estado().portada&&!window.RUN_CITY.estado().pausa,null,{timeout:120000});
  await p.locator('#b-pausa').tap(); await p.locator('#z-arma-cable').tap(); await p.locator('#panel [data-empezar]').tap();
  await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion?.activo,null,{timeout:30000});
  await p.waitForFunction(()=>[...document.querySelectorAll('link[data-oficio]')].some(l=>l.href.includes('metrocable-linea-metro.css')&&l.sheet));
  assert.equal(await p.evaluate(()=>window.RUN_CITY.estado().cableConstruccion.premioDisponible),false,'el premio sigue registrado tras recargar');
  const armar=async (obras,cabinas)=>{
    for(const [n,tipo] of obras){
      await p.locator(`#oficio [data-accion="seleccionar_tramo"][data-tramo="${n}"]`).tap();
      await p.waitForFunction(n=>window.RUN_CITY.estado().cableConstruccion.tramoSeleccionado===n,n);
      await p.locator(`#oficio [data-accion="colocar_estructura"][data-tramo="${n}"][data-tipo="${tipo}"]`).tap();
      await p.waitForFunction(([n,tipo])=>window.RUN_CITY.estado().cableConstruccion.tramos[n-1]===tipo,[n,tipo]);
    }
    for(let n=8;n<cabinas;n+=2){await p.locator('#oficio [data-accion="ajustar_cabinas"][data-delta="2"]').tap();await p.waitForFunction(n=>window.RUN_CITY.estado().cableConstruccion.cabinas===n,n+2);}
    await p.locator('#oficio [data-accion="probar_linea"]').tap(); await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion.pruebaEstado==='aprobada');
  };
  await armar([[2,'pilona_alta'],[4,'pilona_alta']],10);assert.equal(await p.evaluate(()=>window.RUN_CITY.estado().creditos),40,'repetir no duplica créditos');
  await p.locator('#oficio [data-accion="siguiente_corredor"]').tap(); await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion.corredorIdx===1);
  await armar([[1,'pilona_media'],[3,'pilona_media'],[4,'pilona_media']],14);assert.equal(await p.evaluate(()=>window.RUN_CITY.estado().creditos),80);
  await p.locator('#oficio [data-accion="siguiente_corredor"]').tap(); await p.waitForFunction(()=>window.RUN_CITY.estado().cableConstruccion.corredorIdx===2);
  await armar([[2,'pilona_media'],[4,'pilona_media']],12);assert.equal(await p.evaluate(()=>window.RUN_CITY.estado().creditos),120);
  await p.locator('#oficio [data-accion="siguiente_corredor"]').tap(); await p.waitForFunction(()=>!window.RUN_CITY.estado().cableConstruccion.activo);
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('runcity.v1.metro')).edicionProg.modos.metrocable.completados),['nororiental','occidente','centro_oriente']);
  assert.deepEqual(errores,[]);
  console.log('✓ Metrocable en El Metro: tres laderas, pausa, recarga y premios únicos con toques');
} finally {if(nav)await nav.close();await srv.cerrar();}
