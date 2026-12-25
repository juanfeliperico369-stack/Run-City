#!/usr/bin/env node
/* Run City · la edición web en pantallas pequeñas y en horizontal, honesta (25‑dic): 360 × 640, 640 × 360 y 860 × 412.
   Con toques reales: la portada, la página de nivel (sale sola al quedarse quieto), las temporadas, la colección y «Abrir todo».
   Revisa, en cada una, que los botones midan 44 px o más y que nada quede recortado ni fuera de la pantalla. En el juego, que los
   controles fijos no se monten unos sobre otros. Y que «Abrir todo» abra de verdad, no cobre avisos y quede guardado al recargar.
   Uso: node juego/pruebas/web-pantallas.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict'; import path from 'node:path'; import { createRequire } from 'node:module';
import { servir } from '../herramientas/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), capturas = process.argv[2] || null;
/* alguien que ya venía jugando, sin progreso de niveles: al entrar recibe su nivel por lo jugado */
const GUARDADO = { prologoVisto: true, paginas: 900, comprados: ['foot', 'bike'], distancia_m: 9000, entregas: 30, ajustes: { hora: 'dia', clima: 'despejado', calidad: 'baja' } };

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

/* los controles fijos del juego: ninguno encima de otro */
function montados() {
  const ids = ['billetera', 'nivel-hud', 'lugar', 'vel-hud', 'arriba-der', 'mision', 'b-accion', 'palanca', 'b-bajarse', 'b-saltar', 'b-correr', 'b-freno', 'b-vehiculo', 'b-auto'], v = ids.map(i => document.getElementById(i)).filter(e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => [e.id, e.getBoundingClientRect()]), o = [];
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) { const [a, r] = v[i], [b, q] = v[j]; if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 2) o.push(a + ' y ' + b); }
  return o;
}

const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [], hallazgos = [];
try {
  await Promise.all([[360, 640], [640, 360], [860, 412]].map(async ([w, h]) => {
    const p = await (await nav.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })).newPage(), T = w + 'x' + h;
    p.on('pageerror', e => errores.push(T + ' ' + e));
    await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1.orbe-ii', g); } }, JSON.stringify(GUARDADO));
    const E = () => p.evaluate(() => window.RUN_CITY.estado()), abrir = async () => { await p.goto(srv.url + '/juego/?mundo=orbe-ii&negocio=web&idioma=es'); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 180000 }); };
    const mirar = async (nombre, raiz) => { const r = await p.evaluate(revisar, raiz); for (const k of ['chicos', 'fuera', 'recortes']) for (const x of r[k]) hallazgos.push(`${T} · ${nombre} · ${k}: ${x}`); if (capturas) await p.screenshot({ path: path.join(capturas, T + '-' + nombre + '.png') }); };
    const panel = titulo => p.waitForFunction(t => !document.querySelector('#panel').hidden && document.querySelector('#panel').textContent.includes(t), titulo, { timeout: 40000 });
    await abrir(); await mirar('portada', '#portada');
    await p.locator('#p-jugar').tap(); await p.waitForFunction(() => !window.RUN_CITY.estado().portada, null, { timeout: 60000 });
    /* la página de nivel sale sola, en pausa, y se cierra con su botón */
    await p.locator('#nivel-seguir').waitFor({ state: 'visible', timeout: 90000 }); assert.equal((await E()).pausa, true, T + ': la página de nivel pausa el juego');
    await mirar('nivel', '#panel'); await p.locator('#nivel-seguir').tap();
    /* un aviso clasificado, si se debe, se cierra con su botón; después el juego sigue */
    for (let i = 0; i < 40 && (await E()).pausa; i++) { const b = p.locator('#panel-cerrar'); if (await b.isVisible()) { await mirar('aviso', '#panel'); await b.tap(); } else await p.waitForTimeout(250); }
    await p.waitForFunction(() => !window.RUN_CITY.estado().pausa, null, { timeout: 20000 });
    await mirar('jugando', null); for (const m of await p.evaluate(montados)) hallazgos.push(`${T} · jugando · montados: ${m}`);
    /* la colección y «Abrir todo» */
    await p.reload(); await abrir(); await p.locator('#p-temporadas').tap(); await p.locator('#t-tienda').waitFor({ state: 'visible' }); await mirar('temporadas', '#panel');
    await p.locator('#t-tienda').tap(); await p.locator('#ti-todo').waitFor({ state: 'visible' }); await mirar('coleccion', '#panel');
    await p.locator('#ti-todo').tap(); await panel('Tienes el juego completo'); await mirar('abierto', '#panel');
    const G = () => p.evaluate(() => JSON.parse(localStorage.getItem('runcity.v1.orbe-ii')).progreso), g = await G();
    assert.equal(g.abierto, true, T + ': queda guardado'); assert.equal(g.anuncios, 0, T + ': sin avisos pendientes');
    await abrir(); assert.equal((await G()).abierto, true, T + ': sigue abierto al volver');
    console.log('  ' + T + ' revisada');
  }));
  if (hallazgos.length) console.log([...new Set(hallazgos)].join('\n'));
  assert.deepEqual(errores, []); assert.equal(hallazgos.length, 0, hallazgos.length + ' hallazgos');
  console.log('✓ la web en 360 × 640 y en horizontal: portada, nivel, aviso, juego, temporadas y «Abrir todo», sin recortes ni botones montados');
} finally { await nav.close(); await srv.cerrar(); }
