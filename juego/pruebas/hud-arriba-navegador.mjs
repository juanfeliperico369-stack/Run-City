/* Run City · arriba nada se tapa (7‑dic, Claude B). Con el Balance de EnCicla 3D, la tarjeta de la misión crece con los nombres
   largos, el letrero del GPS va al lado del radar, el botón del mapa debajo, y el aviso al centro. Se mide en el celular parado
   (412 × 860 y 360 × 740), acostado (860 × 412) y en una tableta (1024 × 600), con la interfaz al 100 % y al 130 % (el ajuste
   de verdad, guardado en la partida). El aviso largo sale de tocar el cambio de vehículo, que en medio del modo no se deja.
   - Ninguna pareja se cruza: la tarjeta, el letrero, el aviso, el radar y el botón del mapa.
   - El letrero no se sale de la pantalla.
   Las medidas las acomoda Hud.vigilarLetrero (hud.js), sin medir en el bucle. Uso: node juego/pruebas/hud-arriba-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });
const medir = p => p.evaluate(() => {
  const caja = sel => { const el = document.querySelector(sel); if (!el || el.hidden || !el.offsetParent) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; };
  const pares = [['#mision', '#gps-mini.con-ruta span'], ['#mision', '#aviso'], ['#mision', '#gps-mini canvas'], ['#gps-mini.con-ruta span', '#aviso'],
    ['#gps-mini.con-ruta span', '#b-gps'], ['#aviso', '#b-gps'], ['#aviso', '#gps-mini canvas'], ['#aviso', '#lugar']];
  const malos = pares.filter(([x, y]) => { const a = caja(x), b = caja(y); return a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; }).map(par => par.join(' × '));
  const l = caja('#gps-mini.con-ruta span'); if (l && (l.left < 0 || l.right > innerWidth)) malos.push('el letrero del GPS se sale de la pantalla');
  return { malos, aviso: !!caja('#aviso'), letrero: !!l, mision: document.getElementById('mision').textContent };
});
const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
try {
  for (const escalaUi of [1, 1.3]) {
    const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
    /* una partida de EnCicla en bici, en la estación del Parque Berrío, con la interfaz al 100 o al 130 % */
    const g = { mundo: 'valle', posValle: [14627.8, 26012], vehiculo: 'bike', comprados: ['foot', 'bike'], hojas: 0, ajustes: { manejo: 'avanza', calidad: 'baja', hora: 'tarde', clima: 'despejado', escalaUi }, edicionProg: { activa: 'E-01', hechas: [], bienvenidaVista: true } };
    await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.encicla', g); } }, JSON.stringify(g));
    await p.goto(srv.url + '/juego/?edicion=encicla&mundo=valle&trafico=0&depurar');
    await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
    const esperar = (fn, ms = 60000) => p.waitForFunction(fn, null, { timeout: ms });
    assert.equal(await p.evaluate(() => document.documentElement.style.getPropertyValue('--escala-ui')), String(escalaUi), 'la escala de la interfaz es la guardada');
    /* el Balance, desde la portada y el menú Arcade, con toques */
    await p.locator('#p-arcade').tap();
    await esperar(() => !!document.querySelector('#panel [data-arcade="balance"]'), 10000);
    await p.locator('#panel [data-arcade="balance"]').tap();
    await esperar(() => { const a = window.RUN_CITY.estado().arcade; return a?.activo && a.modo === 'balance'; }, 120000);
    await esperar(() => document.getElementById('gps-mini')?.classList.contains('con-ruta') && !document.getElementById('mision').hidden, 20000);
    for (const [w, h] of [[412, 860], [360, 740], [860, 412], [1024, 600]]) {
      await p.setViewportSize({ width: w, height: h });
      /* el aviso largo: el cambio de vehículo responde al toque, aunque en medio del modo no se deje */
      await p.locator('#b-vehiculo').tap();
      await esperar(() => /termínalo para cambiar/.test(document.getElementById('aviso')?.textContent || '') && !document.getElementById('aviso').hidden, 5000);
      await p.waitForFunction(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));   // dos cuadros: el ResizeObserver ya acomodó
      const m = await medir(p), caso = `${w} × ${h} al ${Math.round(escalaUi * 100)} %`;
      assert.ok(m.aviso && m.letrero, 'el aviso y el letrero del GPS se ven (' + caso + ')');
      assert.deepEqual(m.malos, [], 'arriba nada se tapa (' + caso + '): ' + m.mision);
      if (capturas) await p.screenshot({ path: path.join(capturas, `arriba-${w}x${h}-${Math.round(escalaUi * 100)}.png`) });
      console.log(`  ✓ ${caso}: la tarjeta, el letrero del GPS, el aviso, el radar y el botón del mapa, sin cruzarse`);
    }
    await ctx.close();
  }
  assert.deepEqual(errores, [], 'sin errores de la página');
  console.log('✓ hud-arriba-navegador: arriba nada se tapa en 8 casos (4 pantallas, al 100 y al 130 %), sin errores de la página');
} finally { await nav.close(); srv.cerrar?.(); srv.close?.(); }
