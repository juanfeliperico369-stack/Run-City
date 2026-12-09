/* Run City · prueba sin navegador de los cerramientos (pedido del autor del 9‑dic en la noche: «zonas deportivas, colegios,
   universidades y demás lugares… su paso o entrada no es del todo abierta: hay vallas alrededor, hay puertas, con zonas de
   seguridad y el perímetro en el que operan»). Con el mismo código del juego (MundoOrbe._cerramiento, juego/src/mundo.js) sobre
   los datos reales del valle, sector por sector con sus vecinos:
   1. cada lote cerrado (colegio, universidad, hospital, cementerio, unidad deportiva) tiene un portón entre sus dos pilares: de 4 m
      o más (6 m en la universidad), salvo donde no cabe, y casi siempre a menos de 30 m de una vía;
   2. ninguna reja pisa una vía, una ciclovía o un andén (cada tramo queda fuera del ancho de toda vía a nivel cargada);
   3. ninguna reja se mete en un edificio ni va por el borde del sector, donde el lote viene recortado;
   4. es una pared para la física (rejBaranda, de su alto) y en el valle suma decenas de kilómetros. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MundoOrbe, DEPORTIVA } from '../src/mundo.js';
import { decodificar, normalizarIndice } from '../../comun/sector-formato.js';
import { indexarSectores } from '../src/indice-sectores.js';

const RAIZ = new URL('../../', import.meta.url).pathname, CIUDAD = RAIZ + 'mundo/valle/ciudad/';
const dentro = (p, pol) => { let c = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const distSeg = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2 : 0; t = Math.max(0, Math.min(1, t)); return { d: Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t), t }; };
const rejilla = () => new Map(), meter = (rej, o, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / 40); i <= Math.floor(x1 / 40); i++) for (let j = Math.floor(z0 / 40); j <= Math.floor(z1 / 40); j++) { const k = i * 100000 + j; let L = rej.get(k); if (!L) rej.set(k, L = []); L.push(o); } };

/* el mundo del valle, solo con lo que usa el cerramiento: el índice, los datos de los sectores, las vías y las piezas */
const W = Object.create(MundoOrbe.prototype);
W.indice = normalizarIndice(JSON.parse(fs.readFileSync(CIUDAD + 'indice.json', 'utf8'))); W.idx = indexarSectores(W.indice, 250); W.denso = true;
W.piezasValle = { piezas: JSON.parse(fs.readFileSync(RAIZ + 'contenido/run-city/hitos-valle.json', 'utf8')).piezas, objetos: {} }; W._indexarPiezas();
W.stats = {}; W.datos = new Map();
const cache = new Map(), leer = id => { if (!cache.has(id)) { const f = CIUDAD + id + '.json'; cache.set(id, fs.existsSync(f) ? decodificar(JSON.parse(fs.readFileSync(f, 'utf8'))) : null); } return cache.get(id); };
const cerrable = h => h.tipo === 'verde' && h.poligono && h.poligono.length > 2 && (h.clase === 'campus' || h.clase === 'cementerio' || DEPORTIVA.test(h.nombre || ''));

const ids = fs.readdirSync(CIUDAD).filter(f => /^V\d+_\d+\.json$/.test(f) && fs.readFileSync(CIUDAD + f, 'utf8').includes('"verde"')).map(f => f.slice(0, -5))
  .map(id => [id, ...id.slice(1).split('_').map(Number)]).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
let lotes = 0, cerrados = 0, sinVia = 0, angostos = 0, metros = 0, malas = [];
const clases = {};
for (const [id, i, j] of ids) {
  const s = leer(id); if (!s || !(s.hitos || []).some(cerrable)) continue;
  for (const k of [...cache.keys()]) if (+k.slice(1).split('_')[0] < i - 1) cache.delete(k);   // lo que ya quedó atrás
  W.datos = new Map(); const vecinos = [];
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const v = leer(`V${a}_${b}`); if (v) { W.datos.set(`V${a}_${b}`, v); vecinos.push(v); } }
  /* las vías a nivel de los nueve sectores, como las registra el juego (su medio ancho con el andén); los edificios, por su huella */
  W.rejVia = rejilla(); const obs = rejilla(), tramos = [];
  for (const v of vecinos) {
    for (const t of v.tramos) { tramos.push(t); for (let k = 1; k < t.puntos.length; k++) { const A = t.puntos[k - 1], B = t.puntos[k], r = t.ancho_m / 2 + 0.6; meter(W.rejVia, { a: A, b: B, r, rs: t.ancho_m / 2 + (t.red === 'ciclovia' ? 0.25 : 0), ha: t.nivel >= 1 ? null : 0 }, Math.min(A[0], B[0]) - r, Math.min(A[1], B[1]) - r, Math.max(A[0], B[0]) + r, Math.max(A[1], B[1]) + r); } }
    for (const o of v.objetos || []) if (o.huella && o.huella.length > 2) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const q of o.huella) { x0 = Math.min(x0, q[0]); z0 = Math.min(z0, q[1]); x1 = Math.max(x1, q[0]); z1 = Math.max(z1, q[1]); } meter(obs, o, x0, z0, x1, z1); }
  }
  const cerca = (rej, x, z, r) => { const out = new Set(); for (let a = Math.floor((x - r) / 40); a <= Math.floor((x + r) / 40); a++) for (let b = Math.floor((z - r) / 40); b <= Math.floor((z + r) / 40); b++) for (const o of rej.get(a * 100000 + b) || []) out.add(o); return out; };
  const libreDeVias = (x, z, m) => { for (const t of tramos) for (let k = 1; k < t.puntos.length; k++) if (distSeg([x, z], t.puntos[k - 1], t.puntos[k]).d < t.ancho_m / 2 + m) return false; return true; };
  const junto = (x, z, m) => { for (const o of cerca(obs, x, z, m + 1)) { if (dentro([x, z], o.huella)) return true; const p = o.huella; for (let k = 0; k < p.length; k++) if (distSeg([x, z], p[k], p[(k + 1) % p.length]).d < m) return true; } return false; };
  /* cada lote, con el código del juego; lo que registra en rejBaranda se recoge aquí */
  s.portones = []; s._verdes = null;
  for (const h of s.hitos) if (cerrable(h)) {
    lotes++; const reja = []; W._agregar = (rej, obj) => { reja.push(obj); }; W.rejBaranda = rejilla();
    const antes = s.portones.length, mm = W._cerramiento(s, { h, pol: h.poligono }, libreDeVias, junto);
    if (!mm) { assert.equal(s.portones.length, antes, `${id} ${h.id}: sin reja no hay portón`); continue; }
    cerrados++; const clase = s.portones[s.portones.length - 1]?.clase; clases[clase] = (clases[clase] || 0) + 1;
    /* 1. un portón por lote, de 4 m o más */
    assert.equal(s.portones.length, antes + 1, `${id} ${h.id} (${h.nombre || h.clase}): el lote cerrado tiene su portón`);
    const g = s.portones[antes]; assert.ok(g.ancho >= 2.5, `${id} ${h.id}: el portón mide ${g.ancho.toFixed(1)} m`); if (g.ancho < 3.9) angostos++;
    if (![...cerca(W.rejVia, g.c[0], g.c[1], 30)].some(e => e.ha != null && distSeg(g.c, e.a, e.b).d - e.rs < 30)) { sinVia++; if (process.env.VER) console.log("sin vía", id, h.id, h.clase, h.nombre || "", Math.round(h.area_m2 || 0), g.c.map(Math.round), "vías a 30 m del lote:", h.poligono.some(q => [...cerca(W.rejVia, q[0], q[1], 30)].some(e => e.ha != null && distSeg(q, e.a, e.b).d - e.rs < 30))); }
    /* 2 y 3. cada tramo de reja, en cinco puntos: fuera de toda vía a nivel y de todo edificio, y no por el borde del sector */
    const T = 250, o = s.origen, borde = p => [Math.abs(p[0] - o[0]), Math.abs(p[0] - o[0] - T), Math.abs(p[1] - o[1]), Math.abs(p[1] - o[1] - T)].map(d => d < 0.3);
    for (const e of reja) {
      assert.ok(e.alto >= 2.3 && e.n && Number.isFinite(e.ha) && Number.isFinite(e.hb), `${id} ${h.id}: la reja choca de su alto`);
      const ba = borde(e.a), bb = borde(e.b); assert.ok(!ba.some((x, k) => x && bb[k]), `${id} ${h.id}: ninguna reja va por el borde del sector`);
      metros += Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]);
      for (const f of [0, 0.25, 0.5, 0.75, 1]) { const p = [e.a[0] + (e.b[0] - e.a[0]) * f, e.a[1] + (e.b[1] - e.a[1]) * f];
        for (const v of cerca(W.rejVia, p[0], p[1], 20)) if (v.ha != null && distSeg(p, v.a, v.b).d < v.rs - 0.05) malas.push(`${id} ${h.id} (${h.nombre || h.clase}): la reja pisa una vía en ${p.map(Math.round)}`);
        for (const ob of cerca(obs, p[0], p[1], 1)) if (dentro(p, ob.huella) && ob.huella.every((q, k) => distSeg(p, q, ob.huella[(k + 1) % ob.huella.length]).d > 0.3)) malas.push(`${id} ${h.id}: la reja atraviesa un edificio en ${p.map(Math.round)}`);
      }
    }
  }
}
assert.equal(malas.length, 0, `${malas.length} tramos de reja mal puestos:\n${[...new Set(malas)].slice(0, 12).join('\n')}`);
assert.ok(lotes > 900 && cerrados / lotes > 0.75, `se cierran ${cerrados} de ${lotes} lotes`);
assert.ok(angostos / cerrados < 0.05, `${angostos} de ${cerrados} portones de menos de 4 m (donde no cabe más)`);
assert.ok(sinVia / cerrados < 0.06, `${sinVia} de ${cerrados} portones sin una vía a menos de 30 m`);
assert.ok(metros > 100000, `${(metros / 1000).toFixed(0)} km de reja`);
assert.ok(clases.colegio > 100 && clases.universidad > 20 && clases.cementerio > 10 && clases.deportiva > 10, `de cada clase: ${JSON.stringify(clases)}`);
console.log(`✓ los cerramientos: ${cerrados} de ${lotes} lotes cerrados (${JSON.stringify(clases)}), ${(metros / 1000).toFixed(0)} km de reja que no pisa ninguna vía ni ningún edificio ni el borde de un sector, y cada lote con su portón (${angostos} de menos de 4 m, ${sinVia} sin una vía a menos de 30 m)`);
