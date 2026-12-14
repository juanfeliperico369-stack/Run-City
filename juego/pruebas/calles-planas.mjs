#!/usr/bin/env node
/* Run City · las calles a ras (A1 del pedido del autor del 12‑dic: «la calzada va plana de lado a lado; su rasante, suave, sin
   lomos ni hundimientos; el cruce, a una sola altura, y el relieve se corta o se rellena debajo»). Desde la 0.38.0 el relieve del
   valle se corta bajo cada vía y cada cruce en la tubería (herramientas/aplanar-valle.mjs), y el juego ya no sube ninguna: antes,
   MundoOrbe._aNivel subía 53 616 de las 63 773 vías y ciclovías a nivel, y _alzaNodo, 27 035 de los 50 361 cruces.
   1. El valle entero, con las funciones del juego: ninguna vía, ciclovía ni cruce a nivel sube sobre el relieve.
   2. La herramienta, en nueve sectores del Centro copiados aparte:
      - con un lomo de 2 m sobre la Carrera 52 (cuatro vértices del relieve), la comprobación lo encuentra;
      - la herramienta lo corta: los vértices del lomo bajan, del archivo cambia solo el relieve (y algún zócalo), y la comprobación
        queda en verde;
      - (13‑dic) lo que sube, el relleno bajo las vías que quedaban por encima del relieve, queda junto a una vía y no tapa nada:
        ninguna casa queda enterrada y ninguna cancha sube;
      - otra corrida no cambia nada: sale igual cada vez.
   Uso: node juego/pruebas/calles-planas.mjs */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { decodificar } from '../../comun/sector-formato.js';
import { alturasTramo } from '../src/calzadas.js';
import { densa, RADIO_CRUCE } from '../src/mundo.js';

const raiz = fileURLToPath(new URL('../..', import.meta.url));
const HERRAMIENTA = path.join(raiz, 'herramientas/aplanar-valle.mjs'), CIUDAD = path.join(raiz, 'mundo/valle/ciudad');
const correr = (...args) => spawnSync(process.execPath, [HERRAMIENTA, ...args], { cwd: raiz, encoding: 'utf8', maxBuffer: 1 << 26 });
const linea = (r, re) => ((r.stdout || '') + (r.stderr || '')).split('\n').find(l => re.test(l)) || ((r.stderr || '').trim().split('\n').pop() || '(sin salida)');
let fallos = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fallos++; };

/* 1. el valle entero */
const r1 = correr('--comprobar');
ok(r1.status === 0 && /✓ las calles del valle van a ras/.test(r1.stdout), 'el valle entero, con _aNivel y _alzaNodo del juego: ' + linea(r1, /vías y ciclovías a nivel/));

/* 2. la herramienta, aparte */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'calles-planas-'));
try {
  const ids = [];
  for (let i = 57; i <= 59; i++) for (let j = 103; j <= 105; j++) ids.push('V' + i + '_' + j);
  for (const id of ids) fs.copyFileSync(path.join(CIUDAD, id + '.json'), path.join(tmp, id + '.json'));
  const leer = () => new Map(ids.map(id => [id, fs.readFileSync(path.join(tmp, id + '.json'), 'utf8')]));
  /* a. la copia sola: fuera de los nueve sectores no hay nada, y el juego (y la herramienta) toman el vértice más cercano del
     sector de la vía; la primera corrida deja la copia a ras con ese borde */
  const ra = correr('--dir', tmp);
  ok(ra.status === 0, 'nueve sectores del Centro, aparte, a ras: ' + linea(ra, /vías y ciclovías a nivel/));

  /* b. el lomo: los cuatro vértices de una celda de 10 m por donde pasa la Carrera 52, 2 m por encima de la calle */
  const ID = 'V58_104', archivo = path.join(tmp, ID + '.json'), texto = fs.readFileSync(archivo, 'utf8'), s = decodificar(JSON.parse(texto));
  const nodos = new Map();
  for (const id of ids) for (const n of decodificar(JSON.parse(fs.readFileSync(path.join(tmp, id + '.json'), 'utf8'))).nodos) nodos.set(n.id, n);
  let lomo = null;
  const candidatas = s.tramos.filter(t => t.red === 'vial' && !t.nivel && t.puntos?.length >= 2 && nodos.has(t.desde)).sort((a, b) => (b.nombre === 'Carrera 52') - (a.nombre === 'Carrera 52'));
  for (const t of candidatas) {
    for (const p of densa(alturasTramo(t, nodos.get(t.desde).altura_m), 4)) {
      const i = Math.floor((p[0] - s.origen[0]) / 10), j = Math.floor((p[2] - s.origen[1]) / 10);
      if (i >= 1 && i <= 23 && j >= 1 && j <= 23) { lomo = { t, p, i, j }; break; }
    }
    if (lomo) break;
  }
  ok(!!lomo, lomo ? `el lomo, sobre la ${lomo.t.nombre || lomo.t.id}, en la celda (${lomo.i}, ${lomo.j}) de ${ID}` : 'no hay una vía a nivel adentro de ' + ID);
  if (!lomo) throw Error('sin lomo');
  const m = texto.match(/"alturas_cm":\[([^\]]*)\]/), c = m[1].split(',').map(Number), A = [];
  for (let k = 0, a = 0; k < c.length; k++) { a += c[k]; A.push(a); }
  const ks = [0, 1, 26, 27].map(d => lomo.j * 26 + lomo.i + d), arriba = Math.round((lomo.p[1] + 2) * 100);
  for (const k of ks) A[k] = Math.max(A[k], arriba);
  const c2 = A.map((v, k) => k ? v - A[k - 1] : v);
  fs.writeFileSync(archivo, texto.replace(m[0], '"alturas_cm":[' + c2.join(',') + ']'));
  const hLomo = ks.map(k => A[k] / 100);
  const rb = correr('--dir', tmp, '--comprobar');
  ok(rb.status === 1 && /: [1-9]\d* suben con _aNivel/.test(rb.stdout), 'la comprobación encuentra el lomo: ' + linea(rb, /vías y ciclovías a nivel/));

  /* c. la herramienta lo corta */
  const antes = leer(), rc = correr('--dir', tmp), despues = leer();
  ok(rc.status === 0 && /^pasada 1: [1-9]/m.test(rc.stdout), 'la herramienta lo corta: ' + linea(rc, /^pasada 1/) + ' · ' + linea(rc, /vías y ciclovías a nivel/));
  const sinRelieve = t => t.replace(/"alturas_cm":\[[^\]]*\]/, '').replace(/,"zocalo_m":-?[0-9.eE+-]+/g, '');
  let otro = 0, suben = 0;
  for (const id of ids) {
    const a = antes.get(id), b = despues.get(id);
    if (sinRelieve(a) !== sinRelieve(b)) otro++;
    const ha = decodificar(JSON.parse(a)).relieve.alturas_m, hb = decodificar(JSON.parse(b)).relieve.alturas_m;
    for (let k = 0; k < ha.length; k++) if (hb[k] > ha[k] + 1e-9) suben++;
  }
  ok(!otro, 'del archivo cambia solo el relieve (y algún zócalo)' + (otro ? `: en ${otro} sectores cambió algo más` : ''));
  /* (13‑dic) el relleno: lo que sube, sube junto a una vía a nivel (cerca de su borde o de su cruce: la malla es de 10 m) y no tapa
     nada: ninguna casa queda enterrada (lo más alto bajo su huella, por debajo de su base) y ninguna cancha sube */
  const sa = new Map([...antes].map(([id, t]) => [id, decodificar(JSON.parse(t))])), sd = new Map([...despues].map(([id, t]) => [id, decodificar(JSON.parse(t))]));
  const sueloDe = (S, x, z) => {
    const s = S.get('V' + Math.floor(x / 250) + '_' + Math.floor(z / 250)); if (!s) return null;
    const h = s.relieve.alturas_m, u = (x - s.origen[0]) / 10, v = (z - s.origen[1]) / 10, i = Math.max(0, Math.min(24, Math.floor(u))), j = Math.max(0, Math.min(24, Math.floor(v)));
    const f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j)), k = j * 26 + i;
    return f + g <= 1 ? h[k] * (1 - f - g) + h[k + 1] * f + h[k + 26] * g : h[k + 27] * (f + g - 1) + h[k + 26] * (1 - f) + h[k + 1] * (1 - g);
  };
  const ejes = [];
  for (const s of sd.values()) for (const t of s.tramos) if (!t.nivel && t.puntos?.length >= 2) for (let n = 1; n < t.puntos.length; n++) ejes.push([t.puntos[n - 1], t.puntos[n], t.ancho_m / 2 + 0.25]);
  const aBorde = (x, z) => { let d = Infinity; for (const [a, b, r] of ejes) { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, q = L2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2)) : 0; d = Math.min(d, Math.hypot(x - a[0] - dx * q, z - a[1] - dz * q) - r); } return d; };
  let lejos = 0, enterradas = 0, canchas = 0;
  for (const id of ids) {
    const a = sa.get(id), b = sd.get(id), ha = a.relieve.alturas_m, hb = b.relieve.alturas_m;
    for (let k = 0; k < ha.length; k++) if (hb[k] > ha[k] + 1e-9 && aBorde(b.origen[0] + (k % 26) * 10, b.origen[1] + Math.floor(k / 26) * 10) > RADIO_CRUCE + 15) lejos++;
    for (const o of b.objetos || []) {
      if (!o.huella || !Number.isFinite(o.base_m)) continue;
      const alto = S => Math.max(...o.huella.map(([x, z]) => sueloDe(S, x, z) ?? -Infinity));
      if (alto(sd) > Math.max(alto(sa), o.base_m - 0.05) + 0.005) enterradas++;
    }
    for (const h of b.hitos || []) if (h.tipo === 'cancha' && h.centro && sueloDe(sd, ...h.centro) > sueloDe(sa, ...h.centro) + 0.005) canchas++;
  }
  ok(!lejos && !enterradas && !canchas, `lo que sube (el relleno, ${suben} vértices) queda junto a una vía y no tapa nada` + (lejos || enterradas || canchas ? `: ${lejos} vértices lejos de las vías, ${enterradas} casas enterradas y ${canchas} canchas que suben` : ': ninguna casa enterrada ni cancha que suba'));
  const h2 = decodificar(JSON.parse(despues.get(ID))).relieve.alturas_m, bajan = ks.map((k, n) => hLomo[n] - h2[k]), media = bajan.reduce((a, b) => a + b, 0) / bajan.length;
  ok(media >= 1, `los cuatro vértices del lomo bajan ${media.toFixed(2)} m en promedio (de ${bajan.map(b => b.toFixed(2)).join(', ')} m)`);
  const rd = correr('--dir', tmp, '--comprobar');
  ok(rd.status === 0, 'y la comprobación queda en verde: ' + linea(rd, /vías y ciclovías a nivel/));

  /* d. otra corrida no cambia nada */
  const re = correr('--dir', tmp), otra = leer();
  ok(re.status === 0 && ids.every(id => otra.get(id) === despues.get(id)), 'otra corrida no cambia nada: sale igual cada vez');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (fallos) { console.error(`✗ las calles a ras: ${fallos} fallos`); process.exit(1); }
console.log('✓ las calles a ras: el valle entero, y la herramienta que las aplana');
