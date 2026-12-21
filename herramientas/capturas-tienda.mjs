/* Run City · las capturas de la ficha de Google Play (F7 § 2.7), a 1080 × 1920 (360 × 640 a densidad 3), sin ?depurar, con
   la interfaz real: la portada del valle, la bici en el Centro, el mapa, «Hoy en el valle» y Orbe. Los diálogos se pasan con
   su botón. node herramientas/capturas-tienda.mjs [carpeta]   (por defecto, arte/tienda/capturas; la valida pruebas/arte-tienda.mjs) */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../juego/herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = process.argv[2] || fileURLToPath(new URL('../arte/tienda/capturas', import.meta.url));
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errores = [];
async function pagina(g, url) {
  const ctx = await nav.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e)));
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(g));
  await p.goto(srv.url + url);
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 240000 });
  return p;
}
const base = { paginas: 1200, estrellas: 6, ajustes: { manejo: 'libre' } };
const sinDialogo = async p => { for (let i = 0; i < 30 && await p.locator('#dialogo').isVisible(); i++) { await p.locator('#dialogo-seguir').tap(); await p.waitForTimeout(250); } };
const jugar = async p => { await p.locator('#p-jugar').tap(); await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 60000 }); await p.waitForTimeout(1500); await sinDialogo(p); await p.waitForFunction(() => document.getElementById('aviso').hidden, null, { timeout: 20000 }).catch(() => {}); };
/* 1. la portada en el valle, sobre el Parque Berrío */
let p = await pagina({ ...base, mundo: 'valle', posValle: [14600, 25930], vehiculo: 'bike', comprados: ['foot', 'bike'] }, '/juego/?mundo=valle');
await p.waitForTimeout(4000);
await p.screenshot({ path: OUT + '/01-portada-valle.png' });
/* 2. en bici por el Centro */
await jugar(p);
await p.keyboard.down('ArrowUp'); await p.waitForTimeout(4000); await p.keyboard.up('ArrowUp');
await sinDialogo(p);
await p.waitForFunction(() => document.getElementById('aviso').hidden, null, { timeout: 20000 }).catch(() => {});
await p.screenshot({ path: OUT + '/02-bici-centro.png' });
/* 3. el mapa del valle */
await p.locator('#gps-mini').tap();
await p.waitForTimeout(3000);
await p.screenshot({ path: OUT + '/03-mapa-valle.png' });
await p.context().close();
/* 4. Hoy en el valle: el calendario y el álbum, desde el Jardín Botánico */
p = await pagina({ ...base, mundo: 'valle', posValle: [14995, 28150], vehiculo: 'foot', comprados: ['foot', 'bike'] }, '/juego/?mundo=valle');
await jugar(p);
await p.locator('#b-pausa').tap(); await p.locator('#z-hoy').tap();
await p.waitForTimeout(1500);
await p.screenshot({ path: OUT + '/04-hoy-en-el-valle.png' });
await p.context().close();
/* 5. Orbe */
p = await pagina({ ...base, vehiculo: 'scooter', comprados: ['foot', 'scooter'], prologo: { terminado: true } }, '/juego/');
await jugar(p);
await p.keyboard.down('ArrowUp'); await p.waitForTimeout(3000); await p.keyboard.up('ArrowUp');
await sinDialogo(p);
await p.screenshot({ path: OUT + '/05-orbe.png' });
await p.context().close();
console.log('errores', errores);
await nav.close(); srv.cerrar?.(); process.exit(0);
