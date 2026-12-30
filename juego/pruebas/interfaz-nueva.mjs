#!/usr/bin/env node
/* Run City · la interfaz de lo nuevo (relevo del 5‑dic, tarea 1 de Claude B), honesta, a 412 × 860 y a 860 × 412, en Orbe II
   (la isla del juego publicado).
   Abre con toques reales, como una persona:
   - la portada, el Garaje y la Historia;
   - en el juego, el Mapa y sus pestañas, y la Pausa.
   Lo nuevo vive ahí: el prestigio, la seguridad, la flota acuática, los compañeros y las estelas en el Garaje; los logros
   y la agenda de los 8 mentores en la Historia; las dos ciudades y «🚀 Ir aquí» en el Mapa.
   En cada pantalla revisa:
   - que todo botón visible mida 44 px o más de alto y de ancho;
   - que nada se salga de la pantalla ni quede recortado a lo ancho (el texto que no cabe);
   - que no haya nombres de IA ni marcas ajenas en lo que ve el jugador;
   - que al bajar hasta el final de un panel largo, el ✕ de cerrar siga a la vista;
   - que la lista de lugares del mapa no repita un nombre (en Orbe II un barrio va partido en varios sectores).
   Uso: node juego/pruebas/interfaz-nueva.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const capturas = process.argv[2] || null;
const PROHIBIDO = /\b(Claude|Gemini|ChatGPT|Codex|Antigravity|OpenAI|Anthropic|Cursor|EnCicla|Coltejer|Metro de Medell[ií]n|Metroplús|Bancolombia|Postobón)\b/i;
const GUARDADO = { prologoVisto: true, paginas: 900, estrellas: 12, hojas: 240, creditos: 60, comprados: ['foot', 'bike', 'skate', 'scooter'], ajustes: { hora: 'dia', clima: 'despejado' } };

/* lo que se revisa en la página: los botones, lo que se sale y lo recortado dentro de «raiz» (o del documento) */
function revisar(selRaiz) {
  const raiz = selRaiz ? document.querySelector(selRaiz) : document.body, W = innerWidth, H = innerHeight, out = { chicos: [], fuera: [], recortes: [], texto: '' };
  if (!raiz) return out;
  const visible = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('[hidden]'); };
  const nombre = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '')) + ' «' + (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 28) + '»';
  for (const el of raiz.querySelectorAll('button, [role=button], select, input[type=range], input[type=checkbox], a[href]')) {
    if (!visible(el)) continue;
    const r = el.getBoundingClientRect();
    /* un control dentro de una lista que se desplaza puede estar fuera de vista: solo cuenta su tamaño */
    if (r.height < 43.5 || r.width < 43.5) out.chicos.push(nombre(el) + ' ' + Math.round(r.width) + '×' + Math.round(r.height));
  }
  for (const el of raiz.querySelectorAll('*')) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if ((cs.position === 'fixed' || el.parentElement === document.body) && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1)) out.fuera.push(nombre(el));
    /* texto recortado: la caja corta lo que no cabe a lo ancho */
    if ((cs.overflowX === 'hidden' || cs.overflow === 'hidden' || cs.textOverflow === 'ellipsis') && el.scrollWidth > el.clientWidth + 2 && el.children.length === 0 && el.textContent.trim()) out.recortes.push(nombre(el));
  }
  out.texto = raiz.innerText || '';
  return out;
}

const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [], hallazgos = [];
try {
  for (const [w, h] of [[412, 860], [860, 412]]) {
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errores.push(w + 'x' + h + ': ' + e));
    await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(GUARDADO));
    await p.goto(srv.url + '/juego/?mundo=orbe-ii');
    await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
    const mirar = async (nombre, sel) => {
      const r = await p.evaluate(revisar, sel);
      if (capturas) await p.screenshot({ path: path.join(capturas, nombre + '-' + w + 'x' + h + '.png') });
      for (const c of r.chicos) hallazgos.push(`${w}x${h} · ${nombre} · botón chico: ${c}`);
      for (const f of r.fuera) hallazgos.push(`${w}x${h} · ${nombre} · se sale de la pantalla: ${f}`);
      for (const c of r.recortes) hallazgos.push(`${w}x${h} · ${nombre} · texto recortado: ${c}`);
      const m = r.texto.match(PROHIBIDO); if (m) hallazgos.push(`${w}x${h} · ${nombre} · palabra prohibida: «${m[0]}»`);
    };
    const panel = async (boton, nombre) => {
      await p.locator(boton).tap();
      await p.waitForFunction(() => !document.getElementById('panel').hidden, null, { timeout: 15000 });
      await mirar(nombre, '#panel');
      /* lo de más abajo del panel también se revisa: se baja con el dedo hasta el final */
      await p.evaluate(() => { for (const c of [document.getElementById('panel'), ...document.querySelectorAll('#panel *')]) { const cs = getComputedStyle(c); if (/(auto|scroll)/.test(cs.overflowY) && c.scrollHeight > c.clientHeight + 2) c.scrollTop = c.scrollHeight; } });
      await p.waitForTimeout(150);
      await mirar(nombre + '-final', '#panel');
      /* abajo del todo, el ✕ sigue a la vista (el encabezado del panel no se va con el contenido) */
      const cerrarVisible = await p.evaluate(() => { const b = document.getElementById('panel-cerrar').getBoundingClientRect(), t = document.querySelector('#panel .tarjeta').getBoundingClientRect(); return b.top >= t.top - 1 && b.bottom <= t.bottom + 1 && b.top >= 0 && b.bottom <= innerHeight; });
      if (!cerrarVisible) hallazgos.push(`${w}x${h} · ${nombre} · al bajar hasta el final, el ✕ de cerrar queda fuera de la vista`);
      await p.locator('#panel-cerrar').tap();
      await p.waitForFunction(() => document.getElementById('panel').hidden, null, { timeout: 15000 });
    };
    await mirar('portada', '#portada');
    await p.locator('#p-mas').tap(); await mirar('portada-mas', '#portada');
    await panel('#p-garaje', 'garaje');
    await panel('#p-historia', 'historia');
    await p.locator('#p-jugar').tap();
    await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && !e.pausa && e.sectores.length > 0; }, null, { timeout: 180000 });
    await mirar('juego', '#hud');
    await panel('#b-gps', 'mapa');
    /* las pestañas del mapa: cada ciudad */
    await p.locator('#b-gps').tap(); await p.waitForFunction(() => !document.getElementById('panel').hidden, null, { timeout: 15000 });
    const pestanas = await p.locator('#panel .gps-mundos button').count();
    for (let i = 0; i < pestanas; i++) {
      await p.locator('#panel .gps-mundos button').nth(i).tap(); await p.waitForTimeout(300); await mirar('mapa-pestana-' + i, '#panel');
      const repetidos = await p.evaluate(() => { const t = [...document.querySelectorAll('#gps-lugar option')].map(o => o.textContent); return [...new Set(t.filter((x, j) => t.indexOf(x) !== j))]; });
      for (const r of repetidos) hallazgos.push(`${w}x${h} · mapa-pestana-${i} · lugar repetido en la lista: «${r}»`);
    }
    await p.locator('#panel-cerrar').tap(); await p.waitForFunction(() => document.getElementById('panel').hidden, null, { timeout: 15000 });
    await panel('#b-pausa', 'pausa');
    /* el estudio de postales: desde la pausa, con sus filtros; la barra cabe con el nombre más largo */
    await p.locator('#b-pausa').tap(); await p.waitForFunction(() => !document.getElementById('panel').hidden, null, { timeout: 15000 });
    await p.locator('#z-postal').tap(); await p.waitForFunction(() => !document.getElementById('postal-barra').hidden, null, { timeout: 15000 });
    const filtros = new Set();
    for (let i = 0; i < 6; i++) {
      const nombre = (await p.locator('#postal-filtro').textContent()).trim();
      if (filtros.has(nombre)) break;
      filtros.add(nombre);
      await mirar('postal-' + filtros.size, null);
      const fuera = await p.evaluate(() => [...document.querySelectorAll('#postal-barra button, #postal-salir')].filter(b => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight; }).map(b => b.textContent.trim()));
      for (const f of fuera) hallazgos.push(`${w}x${h} · postal «${nombre}» · se sale de la pantalla: ${f}`);
      await p.locator('#postal-filtro').tap();
      await p.waitForFunction(n => document.getElementById('postal-filtro').textContent.trim() !== n, nombre, { timeout: 5000 });
    }
    if (filtros.size < 2) hallazgos.push(`${w}x${h} · postal · el botón de filtro no cambia de filtro`);
    await p.locator('#postal-salir').tap();
    await p.waitForFunction(() => document.getElementById('postal-barra').hidden && !document.getElementById('panel').hidden, null, { timeout: 15000 });
    await p.locator('#panel-cerrar').tap(); await p.waitForFunction(() => document.getElementById('panel').hidden && !window.RUN_CITY.estado().pausa, null, { timeout: 15000 });
    await ctx.close();
  }
} finally { await nav.close(); await srv.cerrar(); }
for (const l of hallazgos) console.log('· ' + l);
assert.deepEqual(errores, [], 'sin errores en la página');
assert.equal(hallazgos.length, 0, hallazgos.length + ' hallazgos en la interfaz (arriba)');
console.log('✓ la interfaz de lo nuevo a 412 × 860 y a 860 × 412: botones de 44 px o más, nada fuera de la pantalla ni recortado y sin marcas ni nombres de IA');
