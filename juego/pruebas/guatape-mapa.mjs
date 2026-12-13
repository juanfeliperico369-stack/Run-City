import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(0); let nav;
try {
  nav = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? {executablePath:process.env.MC_CHROMIUM} : {}) });
  const ctx = await nav.newContext({viewport:{width:412,height:860},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const p = await ctx.newPage(), errores = [];
  p.on('pageerror', e => errores.push(String(e)));
  await p.addInitScript(() => localStorage.setItem('runcity.v1', JSON.stringify({prologoVisto:true,ajustes:{calidad:'baja',sonido:false,hora:'dia',clima:'despejado'}})));
  await p.goto(srv.url+'/juego/');
  await p.waitForFunction(() => window.RUN_CITY?.listo, null, {timeout:180000});
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().portada && !window.RUN_CITY.estado().pausa, null, {timeout:180000});
  await p.locator('#b-gps').tap();
  await p.locator('#gps-mundo-guatape').tap();
  await p.waitForFunction(() => window.RUN_CITY.estado().gps.mundoVista==='guatape' && [...document.querySelectorAll('#gps-lugar option')].some(o => o.value==='piedra_penol'), null, {timeout:120000});
  const resultado = await p.evaluate(() => {
    const c = document.getElementById('gps-mapa'), ctx = c.getContext('2d'), vista = window.RUN_CITY.estado().gps.vista;
    const punto = (x,z) => {const px=Math.round(c.width/2+(x-vista.cx)/vista.mpp*devicePixelRatio),py=Math.round(c.height/2-(z-vista.cz)/vista.mpp*devicePixelRatio);return {px,py,color:[...ctx.getImageData(px,py,1,1).data]};};
    return {vista,ancho:c.width,alto:c.height,tierra:punto(1700,2000),agua:punto(2000,2000)};
  });
  assert.ok(resultado.tierra.px>=0 && resultado.tierra.px<resultado.ancho && resultado.tierra.py>=0 && resultado.tierra.py<resultado.alto, 'el punto de control debe estar visible');
  const [r,g,b] = resultado.tierra.color;
  /* (13‑dic) la tierra del mapa nuevo es la de EnCicla: verde (o el ladrillo del pueblo), nunca el azul del agua */
  assert.ok(!(b>r && b>g) && (g>b || r>b), 'la ribera debe verse como tierra: '+JSON.stringify(resultado));
  const [ar,ag,ab] = resultado.agua.color;
  assert.ok(ab>ar && ab>ag, 'el embalse debe verse como agua: '+JSON.stringify(resultado));
  await p.locator('#gps-lugar').selectOption('piedra_penol');
  await p.locator('#gps-avion').tap();
  await p.locator('#viaje-saltar').waitFor({state:'visible',timeout:60000});
  await p.locator('#viaje-saltar').tap();
  await p.waitForURL(/mundo=guatape/,{timeout:120000});
  await p.waitForFunction(() => window.RUN_CITY?.listo && window.RUN_CITY.mundo==='guatape', null, {timeout:180000});
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => !window.RUN_CITY.estado().portada && !window.RUN_CITY.estado().pausa, null, {timeout:180000});
  assert.equal((await p.evaluate(() => window.RUN_CITY.estado())).fallos,0);
  assert.deepEqual(errores,[]);
  console.log('✓ Mapa de Guatapé por el GPS: tierra, embalse y lugares reales',JSON.stringify(resultado));
} finally { if(nav) await nav.close(); await srv.cerrar(); }
