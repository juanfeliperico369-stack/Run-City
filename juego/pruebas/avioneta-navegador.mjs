#!/usr/bin/env node
/* Run City · la avioneta y la caída con el cuerpo suelto, en el navegador (prueba honesta, 412 × 860 táctil; espera por el
   estado del juego, no por tiempo; los dedos son toques reales por CDP):
   1. en la pista del Olaya Herrera, en bicicleta: el botón del contexto dice «✈ Avioneta»; al tocarlo, el repartidor sube a la
      avioneta (a pie adentro) y la cámara se aleja;
   2. sosteniendo ⤒ rueda por la pista, despega y sube; al soltar planea y aterriza solo en la pista; quieta, «🚶 Bajarse de la
      avioneta» la deja y el repartidor vuelve a su bicicleta, con la cámara como estaba;
   3. otra vez arriba, «🪂 Saltar en parapente» en el aire: se abre el ala y baja hasta el suelo;
   4. en bicicleta, a toda velocidad contra una pared (un punto de calle frente a un edificio, buscado en los datos del valle):
      se cae con el cuerpo suelto (gira y rebota), se levanta solo y sigue en su bicicleta.
   Sin errores de la página ni recursos que falten. Uso: node juego/pruebas/avioneta-navegador.mjs [carpeta-de-capturas] */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { servir } from '../herramientas/servidor.mjs';
import { decodificar } from '../../comun/sector-formato.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '..', '..'), CIUDAD = path.join(RAIZ, 'mundo', 'valle', 'ciudad');
const capturas = process.argv[2] ? path.resolve(process.argv[2]) : null; if (capturas) fs.mkdirSync(capturas, { recursive: true });

/* los sectores del valle en una caja (x0, z0, x1, z1), ya decodificados */
const sectores = (x0, z0, x1, z1) => {
  const out = [];
  for (let i = Math.floor(x0 / 250); i <= Math.floor(x1 / 250); i++) for (let j = Math.floor(z0 / 250); j <= Math.floor(z1 / 250); j++) {
    const f = path.join(CIUDAD, `V${i}_${j}.json`); if (fs.existsSync(f)) out.push(decodificar(JSON.parse(fs.readFileSync(f, 'utf8'))));
  }
  return out;
};
/* la pista 02/20 del Olaya Herrera: sus tramos van de sur a norte */
const pista = []; for (const s of sectores(11500, 21000, 13000, 24500)) for (const t of s.tramos || []) if (t.tipo === 'pista') pista.push(...t.puntos);
if (pista.length < 2) { console.log('✓ avioneta-navegador.mjs: el valle no trae la pista del Olaya Herrera (nada que probar)'); process.exit(0); }
pista.sort((a, b) => a[1] - b[1]);
const sur = pista[0], norte = pista[pista.length - 1], largo = Math.hypot(norte[0] - sur[0], norte[1] - sur[1]);
assert.ok(largo > 2000, `la pista mide ${largo.toFixed(0)} m`);
const enPista = [sur[0] + (norte[0] - sur[0]) * 0.2, sur[1] + (norte[1] - sur[1]) * 0.2];

/* el punto del choque: en una calle plana cerca del aeropuerto, con la fachada de un edificio de frente a 38–60 m y el paso
   libre (nada antes de la pared a 1,2 m a cada lado). Se busca en los datos para que la prueba no dependa de un número a mano */
const dentro = (p, pol) => { let r = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
const buscarChoque = () => {
  const S = sectores(11500, 21400, 12000, 21900), obs = S.flatMap(s => (s.objetos || []).filter(o => o.huella && o.huella.length > 2));
  const rayo = (p, d) => {
    let m = null;
    for (const o of obs) for (let i = 0; i < o.huella.length; i++) {
      const a = o.huella[i], b = o.huella[(i + 1) % o.huella.length], ex = b[0] - a[0], ez = b[1] - a[1], den = d[0] * ez - d[1] * ex; if (Math.abs(den) < 1e-9) continue;
      const t = ((a[0] - p[0]) * ez - (a[1] - p[1]) * ex) / den, u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
      if (t > 0 && u >= 0 && u <= 1 && (!m || t < m.t)) { const l = Math.hypot(ex, ez); m = { t, cos: Math.abs((-ez * d[0] + ex * d[1]) / l), alto: o.altura_m }; }
    }
    return m;
  };
  const c = [];
  for (const s of S) for (const t of s.tramos || []) {
    if (t.red !== 'vial' || t.tipo === 'pista' || t.tipo === 'peatonal' || (t.ancho_m || 0) < 7 || Math.abs(t.pendiente || 0) > 0.02) continue;
    for (const p of t.puntos) {
      if (p[0] < 11550 || p[0] > 11950 || p[1] < 21450 || p[1] > 21850 || obs.some(o => dentro(p, o.huella))) continue;
      for (let a = 0; a < 16; a++) {
        const f = a * Math.PI / 8, d = [Math.sin(f), Math.cos(f)], h = rayo(p, d);
        if (!h || h.t < 38 || h.t > 60 || h.cos < 0.9 || !(h.alto > 4)) continue;
        if ([-1.2, 1.2].some(k => { const q = [p[0] + d[1] * k, p[1] - d[0] * k], h2 = rayo(q, d); return !h2 || h2.t < h.t - 3; })) continue;
        c.push({ x: p[0], z: p[1], rumbo: f, d: h.t, cos: h.cos });
      }
    }
  }
  c.sort((u, v) => (v.cos - u.cos) || (Math.abs(u.d - 45) - Math.abs(v.d - 45)) || (u.x - v.x) || (u.z - v.z));
  return c[0] || null;
};

const srv = await servir(0), nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
const errores = [];
/* una partida nueva en el valle en [x, z], en bicicleta; devuelve la página lista para jugar */
const abrir = async (pos) => {
  const ctx = await nav.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errores.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errores.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errores.push(r.status() + ' ' + new URL(r.url()).pathname); });
  const g = { prologoVisto: true, mundo: 'valle', posValle: pos, vehiculo: 'bike', comprados: ['foot', 'bike'], ajustes: { manejo: 'libre', palanca: 'fija', hora: 'dia', clima: 'despejado' } };
  await p.addInitScript(g => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('runcity.v1', g); } }, JSON.stringify(g));
  await p.goto(srv.url + '/juego/?mundo=valle&trafico=0');
  await p.waitForFunction(() => window.RUN_CITY && window.RUN_CITY.listo, null, { timeout: 180000 });
  await p.locator('#p-jugar').tap();
  await p.waitForFunction(() => { const e = window.RUN_CITY.estado(); return !e.portada && e.sectores.length > 4; }, null, { timeout: 240000 });
  for (let k = 0; k < 4 && await p.evaluate(() => window.RUN_CITY.estado().pausa && !document.getElementById('panel').hidden); k++) { await p.locator('#panel-cerrar').tap(); await p.waitForTimeout(200); }
  const cdp = await ctx.newCDPSession(p);
  return { ctx, p, cdp };
};
const centro = async (p, sel) => { const b = await p.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const estado = p => p.evaluate(() => window.RUN_CITY.estado());
const esperar = (p, fn, arg, t = 60000) => p.waitForFunction(fn, arg, { timeout: t });

try {
  /* ---- 1. la avioneta en la pista ---- */
  const A = await abrir(enPista), p = A.p;
  await esperar(p, () => !document.getElementById('b-accion').hidden && document.getElementById('b-accion').textContent === '✈ Avioneta');
  assert.equal((await estado(p)).vehiculo, 'bike');
  const zoom0 = (await estado(p)).camara.zoom;
  await p.locator('#b-accion').tap();
  await esperar(p, () => !!window.RUN_CITY.estado().avioneta, null, 10000);
  const e1 = await estado(p);
  assert.equal(e1.vehiculo, 'foot', 'en la avioneta se va a pie (adentro)');
  assert.ok(e1.avioneta.enAire === false && e1.enSuelo, 'empieza en la pista');
  await esperar(p, z => window.RUN_CITY.estado().camara.zoom < z - 0.05, zoom0, 20000);   /* la cámara se aleja */

  /* ---- 2. despegar sosteniendo ⤒, planear al soltar y aterrizar en la pista ---- */
  const [sx, sy] = await centro(p, '#b-saltar');
  await A.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy, id: 1 }] });
  await esperar(p, () => { const a = window.RUN_CITY.estado().avioneta; return a && a.despegues === 1 && a.alto > 35; }, null, 120000);
  const e2 = await estado(p);
  assert.ok(e2.velocidad > 24, `va a ${e2.velocidad.toFixed(1)} m/s`);
  assert.equal(await p.locator('#b-accion').textContent(), '🪂 Saltar en parapente');
  if (capturas) await p.screenshot({ path: path.join(capturas, 'avioneta-vuelo.png') });
  await A.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await esperar(p, () => { const a = window.RUN_CITY.estado().avioneta; return a && a.aterrizajes === 1; }, null, 180000);
  const e3 = await estado(p), dEje = Math.abs((e3.x - sur[0]) * (norte[1] - sur[1]) - (e3.z - sur[1]) * (norte[0] - sur[0])) / largo;
  assert.ok(dEje < 40, `aterrizó en la pista (a ${dEje.toFixed(1)} m del eje)`);
  /* quieta: «🚶 Bajarse de la avioneta» y de vuelta en la bicicleta, con la cámara como estaba */
  await esperar(p, () => document.getElementById('b-accion').textContent === '🚶 Bajarse de la avioneta', null, 60000);
  await p.locator('#b-accion').tap();
  await esperar(p, () => !window.RUN_CITY.estado().avioneta, null, 10000);
  assert.equal((await estado(p)).vehiculo, 'bike', 'de vuelta en la bicicleta');
  await esperar(p, z => Math.abs(window.RUN_CITY.estado().camara.zoom - z) < 0.04, zoom0, 20000);

  /* ---- 3. otra vez arriba y saltar en parapente ---- */
  await esperar(p, () => document.getElementById('b-accion').textContent === '✈ Avioneta', null, 20000);
  await p.locator('#b-accion').tap();
  await esperar(p, () => !!window.RUN_CITY.estado().avioneta, null, 10000);
  await A.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy, id: 2 }] });
  await esperar(p, () => { const a = window.RUN_CITY.estado().avioneta; return a && a.alto > 30; }, null, 120000);
  await A.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.locator('#b-accion').tap();   /* «🪂 Saltar en parapente» */
  await esperar(p, () => { const e = window.RUN_CITY.estado(); return !e.avioneta && e.parapente; }, null, 20000);
  if (capturas) await p.screenshot({ path: path.join(capturas, 'avioneta-parapente.png') });
  await esperar(p, () => { const e = window.RUN_CITY.estado(); return e.enSuelo && !e.parapente; }, null, 120000);
  await A.ctx.close();

  /* ---- 4. la caída: en bicicleta contra una pared ---- */
  const ch = buscarChoque();
  assert.ok(ch, 'hay un punto de calle frente a una pared cerca del aeropuerto');
  const B = await abrir([ch.x, ch.z]), q = B.p;
  /* la palanca hacia la pared: el ángulo relativo a la cámara (adelante en el sector = (−sen yaw, cos yaw)) */
  const yaw = (await estado(q)).camara.yaw, mx = Math.sin(ch.rumbo + yaw), my = Math.cos(ch.rumbo + yaw);
  const [px, py] = await centro(q, '#palanca');
  await B.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: px, y: py, id: 3 }] });
  await B.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: px + mx * 120, y: py - my * 120, id: 3 }] });
  await esperar(q, () => window.RUN_CITY.estado().caida.activa, null, 60000);
  await B.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const c1 = await estado(q);
  assert.equal(c1.caida.tipo, 'choque'); assert.equal(c1.caidas, 1);
  /* mientras cae: el cuerpo gira (el cabeceo pasa de un cuarto de vuelta) y rebota al menos una vez */
  await esperar(q, () => { const c = window.RUN_CITY.estado().caida; return !c.activa || (Math.abs(c.cabeceo) > 1.2 && c.rebotes >= 1); }, null, 20000);
  const c2 = await estado(q);
  assert.ok(c2.caida.activa, 'la caída dura lo bastante para verse');
  if (capturas) await q.screenshot({ path: path.join(capturas, 'caida.png') });
  await esperar(q, () => !window.RUN_CITY.estado().caida.activa, null, 20000);
  const c3 = await estado(q);
  assert.equal(c3.vehiculo, 'bike', 'se levanta y sigue en su bicicleta');
  assert.ok(c3.velocidad === 0 && c3.enSuelo, 'quieto en el suelo al levantarse');
  await B.ctx.close();
  assert.deepEqual(errores, [], 'sin errores en la página');
  console.log(`✓ la avioneta y la caída en el navegador: despegó y aterrizó en la pista del Olaya Herrera (${largo.toFixed(0)} m), volvió a la bicicleta, saltó en parapente y bajó; en bicicleta contra una pared a ${ch.d.toFixed(0)} m se cayó con el cuerpo suelto (${c2.caida.rebotes} rebotes) y se levantó`);
} finally { await nav.close(); srv.cerrar(); }
