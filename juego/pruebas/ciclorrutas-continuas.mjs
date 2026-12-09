/* Run City · prueba sin navegador de las cintas a nivel sobre el relieve (pedido del autor del 9‑dic en la noche: «nuevamente las
   ciclorrutas están cortadas»). El relieve es una malla de triángulos cada 10 m y las cintas iban rectas entre los puntos de su
   tramo, que no siguen el relieve: en el valle, el relieve tapaba el 17 % del largo de las vías y el 28 % del de las ciclovías, y
   se veían cortadas en serrucho. Con el mismo código del juego (MundoOrbe._aNivel y enLaMalla, juego/src/mundo.js):
   1. de juguete: un tramo cruza una loma; la cinta lleva un vértice en cada arista de la malla y, en todo su eje, va 2 cm o más
      sobre el relieve; un tramo que ya va por encima queda igual (null);
   2. en una muestra del valle (un sector de cada siete, con sus ocho vecinos cargados), a cada metro, en el eje y en los dos bordes
      de lo que se dibuja, el relieve queda por debajo de la cinta en casi todo el largo, y lo poco que queda, a centímetros; con
      las cintas rectas de antes, la misma medida da más del 10 %. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MundoOrbe, enLaMalla } from '../src/mundo.js';
import { alturasTramo } from '../src/calzadas.js';
import { decodificar, normalizarIndice } from '../../comun/sector-formato.js';
import { indexarSectores } from '../src/indice-sectores.js';

const RAIZ = new URL('../../', import.meta.url).pathname, CIUDAD = RAIZ + 'mundo/valle/ciudad/';

/* 1. de juguete: un sector de 250 m con una loma de 4 m a lo largo de z = 120 */
{
  assert.deepEqual(enLaMalla([[1, 0, 1], [29, 0, 1]]).map(p => p[0]), [1, 9, 10, 19, 20, 29], 'un vértice en cada línea x = 10 k y en cada diagonal x + z = 10 k');
  const nx = 26, alturas = []; for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) alturas.push(1500 + (j === 12 ? 4 : 0) + (j === 13 && i > 10 ? 1.5 : 0));
  const s = { id: 'T0_0', origen: [0, 0], tamano_m: 250, relieve: { nx, nz: nx, alturas_m: alturas }, tramos: [] };
  const W = Object.create(MundoOrbe.prototype); W.idx = indexarSectores({ sectores: [{ id: 'T0_0', x: 125, z: 125 }] }, 250); W.datos = new Map([['T0_0', s]]);
  for (const red of ['vial', 'ciclovia']) {
    const nuevo = id => ({ id, red, tipo: 'local', ancho_m: 6, calzada_m: 6, nivel: 0, pendiente: 0, puntos: [[5, 60], [245, 180]] }), t = nuevo('loma-' + red), p3 = [[5, 1500, 60], [245, 1500, 180]];
    const r = W._aNivel(t, p3, s); assert.ok(r && r.sube.some(Boolean), `la cinta de la ${red} sube sobre la loma`);
    const dy = red === 'vial' ? 0.07 : 0.11;
    for (let k = 1; k < r.q.length; k++) { const a = r.q[k - 1], b = r.q[k], L = Math.hypot(b[0] - a[0], b[2] - a[2]);
      for (let d = 0; d <= L; d += 0.25) { const f = d / L, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f, y = a[1] + (b[1] - a[1]) * f + dy;
        assert.ok(W.altura(x, z) <= y - 0.02 + 1e-9, `la ${red} va sobre el relieve en (${x.toFixed(1)}, ${z.toFixed(1)}): ${(W.altura(x, z) - y).toFixed(3)} m`); } }
    const alta = nuevo('alta-' + red); assert.equal(W._aNivel(alta, [[5, 1520, 60], [245, 1520, 180]], s), null, `la ${red} que ya va por encima queda igual`);
  }
}

/* 2. en el valle */
{
  const W = Object.create(MundoOrbe.prototype); W.indice = normalizarIndice(JSON.parse(fs.readFileSync(CIUDAD + 'indice.json', 'utf8'))); W.idx = indexarSectores(W.indice, 250);
  const leer = id => { const f = CIUDAD + id + '.json'; return fs.existsSync(f) ? decodificar(JSON.parse(fs.readFileSync(f, 'utf8'))) : null; };
  const ids = fs.readdirSync(CIUDAD).filter(f => /^V\d+_\d+\.json$/.test(f)).map(f => f.slice(0, -5)), est = {};
  const medir = (e, q, w, dy) => { let tap = false;
    for (let k = 1; k < q.length; k++) { const a = q[k - 1], b = q[k], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (!L) continue; const nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L;
      for (let d = 0; d < L; d += 1) { const f = d / L, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f, y = a[1] + (b[1] - a[1]) * f + dy; e.m++; let mx = -1e9;
        for (const o of [-w, 0, w]) { const xx = x + nx * o, zz = z + nz * o; if (W.datos.has(W.idSector(xx, zz))) mx = Math.max(mx, W.altura(xx, zz) - y); }
        if (mx > 0.02) { e.tap++; tap = true; e.peor = Math.max(e.peor, mx); } } }
    if (tap) e.tramosTap++; };
  for (let n = 0; n < ids.length; n += 7) {
    const [i, j] = ids[n].slice(1).split('_').map(Number); W.datos = new Map(); const nodos = new Map();
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const v = leer(`V${a}_${b}`); if (v) { W.datos.set(`V${a}_${b}`, v); for (const o of v.nodos || []) nodos.set(o.id, o); } }
    const s = W.datos.get(ids[n]); if (!s || !s.relieve) continue;
    for (const t of s.tramos) {
      if (t.nivel >= 1 || (t.red !== 'vial' && t.red !== 'ciclovia') || /aeropuerto|pista|rodaje|plataforma/.test(t.tipo || '')) continue; const n0 = nodos.get(t.desde); if (!n0) continue;
      const red = t.red === 'vial' ? (t.tipo === 'peatonal' ? 'peatonal' : 'vial') : 'ciclovia', dy = t.red === 'vial' ? 0.07 : 0.11, w = t.red === 'vial' ? t.ancho_m / 2 : t.ancho_m / 2 + 0.25;
      const e = est[red] || (est[red] = { ahora: { m: 0, tap: 0, peor: 0, tramosTap: 0 }, antes: { m: 0, tap: 0, peor: 0, tramosTap: 0 }, tramos: 0 }); e.tramos++;
      const p3 = alturasTramo(t, n0.altura_m), r = W._aNivel(t, p3, s);
      medir(e.ahora, r ? r.q : p3, w, dy); medir(e.antes, p3, w, dy);
    }
  }
  const pct = e => 100 * e.tap / e.m, LIM = { vial: [1, 1.2], peatonal: [2, 0.5], ciclovia: [0.6, 0.25] };
  for (const [red, e] of Object.entries(est)) {
    assert.ok(e.ahora.m > 5000, `se midieron ${e.ahora.m} m de ${red}`);
    assert.ok(pct(e.antes) > 10, `con las cintas rectas, el relieve tapaba el ${pct(e.antes).toFixed(1)} % de la ${red}`);
    assert.ok(pct(e.ahora) < LIM[red][0] && e.ahora.peor < LIM[red][1], `${red}: el relieve tapa el ${pct(e.ahora).toFixed(2)} % del largo (antes ${pct(e.antes).toFixed(1)} %), lo peor ${e.ahora.peor.toFixed(2)} m`);
  }
  console.log('✓ las cintas a nivel van sobre el relieve: ' + Object.entries(est).map(([red, e]) => `${red}, tapada el ${pct(e.ahora).toFixed(2)} % del largo (antes el ${pct(e.antes).toFixed(1)} %), lo peor ${e.ahora.peor.toFixed(2)} m`).join('; '));
}
