/* Run City · prueba sin navegador de las cintas a nivel sobre el relieve (pedido del autor del 9‑dic en la noche: «nuevamente las
   ciclorrutas están cortadas»). El relieve es una malla de triángulos cada 10 m y las cintas iban rectas entre los puntos de su
   tramo, que no siguen el relieve: en el valle, el relieve tapaba el 17 % del largo de las vías y el 28 % del de las ciclovías, y
   se veían cortadas en serrucho. Con el mismo código del juego (MundoOrbe._aNivel, _alzaNodo y enLaMalla, juego/src/mundo.js):
   1. de juguete:
      - un tramo cruza una loma baja; la cinta lleva un vértice en cada arista de la malla y, en todo su eje, va 2 cm o más sobre el
        relieve; un tramo que ya va por encima queda igual (null);
      - (10‑dic) una loma de 4 m: la cinta no sube más de ALZA_MAX y lo que sube entra y sale en rampa (RAMPA_ALZA por metro);
      - (10‑dic) un túnel (nivel ‑1) no se toca;
      - (10‑dic) dos tramos que llegan a un cruce sobre una loma terminan los dos a la altura del cruce;
   2. en una muestra del valle (un sector de cada siete, con sus ocho vecinos cargados):
      - a cada metro, en el eje y en los dos bordes de lo que se dibuja, el relieve queda por debajo de la cinta en casi todo el
        largo, y lo poco que queda, a centímetros; con las cintas rectas de antes, la misma medida da más del 10 %. (13‑dic, la 0.38
        «Calles a ras») Con el relieve cortado bajo cada cinta en la tubería (herramientas/aplanar-valle.mjs), ninguna sube y el
        relieve no tapa ni un metro de las cintas rectas;
      - (10‑dic, la CI de la racha en Orbe) ninguna cinta sube más de ALZA_MAX ni más de RAMPA_ALZA por metro, los túneles, los
        deprimidos y los puentes quedan como vienen, y las cintas que llegan a un mismo cruce terminan a la misma altura (antes, el
        túnel de la Conexión Aburrá‑Oriente subía 51 m y en los cruces quedaban escalones de más de 0,7 m, que el jugador no sube);
   3. (12‑dic, el autor: «requiero que vuelvan hacer todas las rutas de ciclovías ya que las del mundo 3D están cortadas y hasta se
      pierden, y necesito que vuelvan a ser nuevamente de color verde») la red de ciclorrutas del valle entera, en todos los sectores:
      - mide 115 km o más (el craqueo se quedaba con el pedazo conectado más grande: 42,7 km de los 128,6 de los datos);
      - ninguna ruta se corta más de 1 m entre un tramo y el siguiente: cada tramo empieza y termina en sus nodos, que existen;
      - ningún pedazo mide menos de 20 m (lo que no se alcanza a ver como ciclorruta), ni queda una colita de menos de 12 m que pasa
        de largo un cruce y termina sin llegar a nada (mundo/tuberia/valle/ciclorrutas.py);
      - en el juego, verde como en EnCicla (CICLORRUTA, #2e9d55);
   4. (14‑dic, mañana) la ciclorruta sigue la calle que va por encima de ella, pero no se sube al paso elevado que la cruza:
      - la Ciclorruta Paseo Bolívar sube 5 m o más para ir encima de la Carrera 51, que la tapaba (su cinta va hasta 6 m sobre la
        ladera: el radar del relieve midió el viaducto del Metro);
      - las dos de Las Vegas pasan por debajo del puente de la Calle 4 Sur, que las cruza a 71°: no suben a su estribo (antes,
        4,75 m en rampas del 50 %), solo siguen las orejas paralelas, y nunca más de PASO_BAJO + 0,5 m. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MundoOrbe, enLaMalla, ALZA_MAX, ALZA_VIA, RAMPA_ALZA, RAMPA_VIA, PASO_BAJO, CICLORRUTA } from '../src/mundo.js';
import { alturasTramo } from '../src/calzadas.js';
import { decodificar, normalizarIndice } from '../../comun/sector-formato.js';
import { indexarSectores } from '../src/indice-sectores.js';

const RAIZ = new URL('../../', import.meta.url).pathname, CIUDAD = RAIZ + 'mundo/valle/ciudad/';
/* lo que sube la cinta q sobre el perfil de los datos p3, punto por punto: q es p3 con más vértices (el mismo trazo en planta), así
   que cada punto de q cae en p3 a su mismo largo acumulado */
const alzas = (q, p3) => {
  const S = [0], P = [0];
  for (let k = 1; k < q.length; k++) S.push(S[k - 1] + Math.hypot(q[k][0] - q[k - 1][0], q[k][2] - q[k - 1][2]));
  for (let k = 1; k < p3.length; k++) P.push(P[k - 1] + Math.hypot(p3[k][0] - p3[k - 1][0], p3[k][2] - p3[k - 1][2]));
  let i = 1;
  const L = q.map((p, k) => { while (i < p3.length - 1 && P[i] < S[k]) i++; const a = p3[i - 1], b = p3[i], l = P[i] - P[i - 1], f = l ? Math.min(1, Math.max(0, (S[k] - P[i - 1]) / l)) : 0; return p[1] - (a[1] + (b[1] - a[1]) * f); });
  return { L, S };
};
/* la mayor pendiente de lo que sube (m por m), entre puntos a más de 0,5 m (los muy juntos solo suman redondeo) */
const rampa = ({ L, S }) => { let m = 0; for (let k = 1; k < L.length; k++) { const ds = S[k] - S[k - 1]; if (ds > 0.5) m = Math.max(m, Math.abs(L[k] - L[k - 1]) / ds); } return m; };

/* 1. de juguete: un sector de 250 m */
{
  assert.deepEqual(enLaMalla([[1, 0, 1], [29, 0, 1]]).map(p => p[0]), [1, 9, 10, 19, 20, 29], 'un vértice en cada línea x = 10 k y en cada diagonal x + z = 10 k');
  const sector = loma => { const nx = 26, alturas = []; for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) alturas.push(1500 + loma(i, j)); return { id: 'T0_0', origen: [0, 0], tamano_m: 250, relieve: { nx, nz: nx, alturas_m: alturas }, tramos: [] }; };
  const mundo = s => { const W = Object.create(MundoOrbe.prototype); W.idx = indexarSectores({ sectores: [{ id: 'T0_0', x: 125, z: 125 }] }, 250); W.datos = new Map([['T0_0', s]]); return W; };
  const nuevo = (id, red, extra = {}) => ({ id, red, tipo: 'local', ancho_m: 6, calzada_m: 6, nivel: 0, pendiente: 0, puntos: [[5, 60], [245, 180]], ...extra });
  /* una loma baja (35 cm, y 20 cm más a un lado): la cinta va por encima en todo su eje */
  {
    const s = sector((i, j) => (j === 12 ? 0.35 : 0) + (j === 13 && i > 10 ? 0.2 : 0)), W = mundo(s);
    for (const red of ['vial', 'ciclovia']) {
      const t = nuevo('loma-' + red, red), p3 = [[5, 1500, 60], [245, 1500, 180]];
      const r = W._aNivel(t, p3, s); assert.ok(r && r.sube.some(Boolean), `la cinta de la ${red} sube sobre la loma`);
      const dy = red === 'vial' ? 0.07 : 0.11;
      for (let k = 1; k < r.q.length; k++) { const a = r.q[k - 1], b = r.q[k], L = Math.hypot(b[0] - a[0], b[2] - a[2]);
        for (let d = 0; d <= L; d += 0.25) { const f = d / L, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f, y = a[1] + (b[1] - a[1]) * f + dy;
          assert.ok(W.altura(x, z) <= y - 0.02 + 1e-9, `la ${red} va sobre el relieve en (${x.toFixed(1)}, ${z.toFixed(1)}): ${(W.altura(x, z) - y).toFixed(3)} m`); } }
      assert.equal(W._aNivel(nuevo('alta-' + red, red), [[5, 1520, 60], [245, 1520, 180]], s), null, `la ${red} que ya va por encima queda igual`);
    }
  }
  /* una loma de 4 m: sube ALZA_MAX como mucho, en rampa; el túnel no se toca */
  {
    const s = sector((i, j) => (j === 12 ? 4 : 0)), W = mundo(s), p3 = [[5, 1500, 60], [245, 1500, 180]];
    const r = W._aNivel(nuevo('alta', 'vial'), p3, s), a = alzas(r.q, p3);
    assert.ok(Math.max(...a.L) <= ALZA_MAX + 1e-9 && Math.max(...a.L) > ALZA_MAX - 0.01, `la loma de 4 m sube la cinta ${Math.max(...a.L).toFixed(2)} m, el tope`);
    assert.ok(rampa(a) <= RAMPA_ALZA + 1e-6, `lo que sube entra en rampa: ${rampa(a).toFixed(3)} m por m`);
    assert.equal(W._aNivel(nuevo('tunel', 'vial', { nivel: -1 }), p3, s), null, 'el túnel no sube');
  }
  /* un cruce sobre una loma: los dos tramos que llegan terminan a la altura del cruce, la misma */
  {
    const s = sector((i, j) => (i === 12 && j === 12 ? 0.4 : 0)), W = mundo(s), c = [120, 120];
    W.nodos = new Map([['A', { id: 'A', posicion: [20, 120], altura_m: 1500 }], ['C', { id: 'C', posicion: c, altura_m: 1500 }], ['B', { id: 'B', posicion: [120, 230], altura_m: 1500 }]]);
    const t1 = nuevo('t1', 'vial', { desde: 'A', hasta: 'C', puntos: [[20, 120], c] }), t2 = nuevo('t2', 'vial', { desde: 'C', hasta: 'B', puntos: [c, [120, 230]] });
    const r1 = W._aNivel(t1, [[20, 1500, 120], [c[0], 1500, c[1]]], s), r2 = W._aNivel(t2, [[c[0], 1500, c[1]], [120, 1500, 230]], s);
    const h1 = r1.q[r1.q.length - 1][1], h2 = r2.q[0][1], hc = W._hNodo(s, W.nodos.get('C'));
    assert.ok(hc > 1500.3 && Math.abs(h1 - hc) < 1e-9 && Math.abs(h2 - hc) < 1e-9, `las dos cintas llegan al cruce a su altura: ${h1.toFixed(3)}, ${h2.toFixed(3)} y el cruce ${hc.toFixed(3)}`);
  }
}

/* 2. en el valle */
{
  const W = Object.create(MundoOrbe.prototype); W.indice = normalizarIndice(JSON.parse(fs.readFileSync(CIUDAD + 'indice.json', 'utf8'))); W.idx = indexarSectores(W.indice, 250);
  const leer = id => { const f = CIUDAD + id + '.json'; return fs.existsSync(f) ? decodificar(JSON.parse(fs.readFileSync(f, 'utf8'))) : null; };
  const ids = fs.readdirSync(CIUDAD).filter(f => /^V\d+_\d+\.json$/.test(f)).map(f => f.slice(0, -5)), est = {};
  let alzaMax = 0, alzaCiclo = 0, rampaMax = 0, rampaCiclo = 0, cortosRectos = 0, otrosNiveles = 0, otrosQueSuben = 0, cruces = 0, escalonMax = 0, dondeEscalon = null, subenANivel = 0;
  const medir = (e, q, w, dy) => { let tap = false;
    for (let k = 1; k < q.length; k++) { const a = q[k - 1], b = q[k], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (!L) continue; const nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L;
      for (let d = 0; d < L; d += 1) { const f = d / L, x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f, y = a[1] + (b[1] - a[1]) * f + dy; e.m++; let mx = -1e9;
        for (const o of [-w, 0, w]) { const xx = x + nx * o, zz = z + nz * o; if (W.datos.has(W.idSector(xx, zz))) mx = Math.max(mx, W.altura(xx, zz) - y); }
        if (mx > 0.02) { e.tap++; tap = true; e.peor = Math.max(e.peor, mx); } } }
    if (tap) e.tramosTap++; };
  for (let n = 0; n < ids.length; n += 7) {
    const [i, j] = ids[n].slice(1).split('_').map(Number); W.datos = new Map(); W.nodos = new Map(); W._nodosFijos = new Set();
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const v = leer(`V${a}_${b}`); if (v) { W.datos.set(`V${a}_${b}`, v); for (const o of v.nodos || []) W.nodos.set(o.id, o); } }
    /* como en el juego al llegar cada sector: los nodos de los túneles, los deprimidos y los puentes no suben */
    for (const v of W.datos.values()) for (const t of v.tramos) if (t.nivel) { W._nodosFijos.add(t.desde); W._nodosFijos.add(t.hasta); }
    const s = W.datos.get(ids[n]); if (!s || !s.relieve) continue;
    /* (14‑dic, B6) el mismo pedazo de valle, aparte y con _soloRelieve, como lo comprueba herramientas/aplanar-valle.mjs: ahí se mide
       lo que sube por el relieve. En el juego, la ciclorruta que pasa por la cinta de una calle va encima de ella (_viaEncima): eso
       sube por la calle, no por un lomo, y se mide abajo con lo demás */
    const WR = Object.create(MundoOrbe.prototype); WR.indice = W.indice; WR.idx = W.idx; WR._soloRelieve = true; WR.datos = new Map(); WR.nodos = new Map(); WR._nodosFijos = W._nodosFijos;
    for (const id of W.datos.keys()) { const v = leer(id); WR.datos.set(id, v); for (const o of v.nodos || []) WR.nodos.set(o.id, o); }
    const sR = WR.datos.get(ids[n]);
    const puntas = new Map();
    for (const [k, t] of s.tramos.entries()) {
      if ((t.red !== 'vial' && t.red !== 'ciclovia') || /aeropuerto|pista|rodaje|plataforma/.test(t.tipo || '')) continue; const n0 = W.nodos.get(t.desde); if (!n0) continue;
      const p3 = alturasTramo(t, n0.altura_m), r = W._aNivel(t, p3, s);
      if (t.nivel) { otrosNiveles++; if (r) otrosQueSuben++; continue; }
      if (WR._aNivel(sR.tramos[k], alturasTramo(sR.tramos[k], n0.altura_m), sR)) subenANivel++;
      const red = t.red === 'vial' ? (t.tipo === 'peatonal' ? 'peatonal' : 'vial') : 'ciclovia', dy = t.red === 'vial' ? 0.07 : 0.11, w = t.red === 'vial' ? t.ancho_m / 2 : t.ancho_m / 2 + 0.25;
      const e = est[red] || (est[red] = { ahora: { m: 0, tap: 0, peor: 0, tramosTap: 0 }, antes: { m: 0, tap: 0, peor: 0, tramosTap: 0 }, tramos: 0 }); e.tramos++;
      const q = r ? r.q : p3;
      medir(e.ahora, q, w, dy); medir(e.antes, p3, w, dy);
      /* la rampa, en los tramos de 15 m o más; en los más cortos, si sus dos cruces suben distinto, va recta de uno al otro */
      if (r) { const a = alzas(r.q, p3), largoT = a.S[a.S.length - 1]; if (t.red === 'ciclovia') alzaCiclo = Math.max(alzaCiclo, ...a.L); else alzaMax = Math.max(alzaMax, ...a.L); if (largoT >= 15) { if (t.red === 'ciclovia') rampaCiclo = Math.max(rampaCiclo, rampa(a)); else rampaMax = Math.max(rampaMax, rampa(a)); } else if (rampa(a) > RAMPA_ALZA + 0.01) { cortosRectos++; assert.ok(rampa(a) <= (t.red === 'ciclovia' ? ALZA_VIA : ALZA_MAX) / largoT + 0.01, `el tramo corto ${t.id} va recto entre sus cruces`); } }
      /* la punta de cada cinta, con la altura que pisa: para comparar las que llegan a un mismo cruce */
      if (t.red === 'vial') for (const [id, p] of [[t.desde, q[0]], [t.hasta, q[q.length - 1]]]) { if (!puntas.has(id)) puntas.set(id, []); puntas.get(id).push(p[1]); }
    }
    for (const [id, hs] of puntas) { if (hs.length < 2) continue; cruces++; const d = Math.max(...hs) - Math.min(...hs); if (d > escalonMax) { escalonMax = d; dondeEscalon = { sector: ids[n], nodo: id }; } }
  }
  /* (13‑dic, la 0.38 «Calles a ras») el relieve se corta bajo cada cinta en la tubería (herramientas/aplanar-valle.mjs): la cinta
     recta, como viene, ya va sobre el relieve, el juego no sube ninguna y el relieve no tapa ni un metro de ninguna. Antes de
     cortarlo, esta misma medida daba que el relieve tapaba el 22 % del largo con las cintas rectas y el 2 % con las que subían (lo
     peor, 4,86 m) */
  const pct = e => 100 * e.tap / e.m;
  assert.equal(subenANivel, 0, `con el relieve cortado, ninguna cinta a nivel sube: ${subenANivel} suben`);
  for (const [red, e] of Object.entries(est)) {
    assert.ok(e.ahora.m > 5000, `se midieron ${e.ahora.m} m de ${red}`);
    assert.ok(e.antes.tap === 0 && e.ahora.tap === 0, `${red}: el relieve tapa ${e.antes.tap} m de ${e.antes.m} de las cintas rectas (el ${pct(e.antes).toFixed(2)} %, en ${e.antes.tramosTap} tramos), lo peor ${e.antes.peor.toFixed(2)} m`);
  }
  assert.ok(alzaMax <= ALZA_MAX + 1e-6, `ninguna cinta sube más de ${ALZA_MAX} m: la que más, ${alzaMax.toFixed(2)} m`);
  /* (14‑dic, B6) la ciclorruta que va encima de la cinta de una calle sube hasta ALZA_VIA. (14‑dic, madrugada) En su propia rampa,
     RAMPA_VIA: sigue la cinta de la calle que la tapa, que en las laderas sube más rápido que la de la ciclorruta (las dos van bien
     en planta; es la cinta de la ciclorruta la que sube encima). Las calles, en la rampa del relieve */
  assert.ok(alzaCiclo <= ALZA_VIA + 1e-6, `ninguna ciclorruta sube más de ${ALZA_VIA} m para ir encima de una calle: la que más, ${alzaCiclo.toFixed(2)} m`);
  assert.ok(rampaMax <= RAMPA_ALZA + 0.01, `lo que sube va en rampa de ${RAMPA_ALZA} m por m o menos: la más empinada, ${rampaMax.toFixed(3)}`);
  assert.ok(rampaCiclo <= RAMPA_VIA + 0.01, `la ciclorruta sube encima de una calle en rampa de ${RAMPA_VIA} m por m o menos: la más empinada, ${rampaCiclo.toFixed(3)}`);
  assert.ok(otrosNiveles > 50 && otrosQueSuben === 0, `los túneles, los deprimidos y los puentes quedan como vienen (${otrosQueSuben} de ${otrosNiveles} suben)`);
  assert.ok(cruces > 1000 && escalonMax < 0.1, `las vías que llegan a un mismo cruce terminan a la misma altura: el mayor escalón, ${escalonMax.toFixed(3)} m ${JSON.stringify(dondeEscalon)}`);
  console.log('✓ las cintas a nivel van sobre el relieve cortado, sin subir: ' + Object.entries(est).map(([red, e]) => `${red}, ${Math.round(e.ahora.m / 1000)} km medidos y ni un metro tapado`).join('; ')
    + `; ninguna vía sube más de ${alzaMax.toFixed(2)} m ni una ciclorruta más de ${alzaCiclo.toFixed(2)} m para ir encima de una calle, ni, en 15 m o más, más de ${rampaMax.toFixed(3)} m por m (la ciclorruta encima de una calle, ${rampaCiclo.toFixed(3)}; ${cortosRectos} tramos más cortos van rectos entre sus cruces); ${otrosNiveles} túneles, deprimidos y puentes intactos; ${cruces} cruces sin escalón (el mayor, ${escalonMax.toFixed(3)} m)`);
}

/* 3. la red de ciclorrutas del valle, entera (12‑dic) */
{
  const nodos = new Map(), cic = [], llegan = new Map(), suma = (id) => llegan.set(id, (llegan.get(id) || 0) + 1);
  for (const f of fs.readdirSync(CIUDAD).filter(f => /^V\d+_\d+\.json$/.test(f))) {
    const s = decodificar(JSON.parse(fs.readFileSync(CIUDAD + f, 'utf8')));
    for (const n of s.nodos) nodos.set(n.id, n);
    for (const t of s.tramos) { suma(t.desde); suma(t.hasta); if (t.red === 'ciclovia') cic.push(t); }
  }
  const largo = t => { let L = 0; for (let k = 1; k < t.puntos.length; k++) L += Math.hypot(t.puntos[k][0] - t.puntos[k - 1][0], t.puntos[k][1] - t.puntos[k - 1][1]); return L; };
  const km = cic.reduce((a, t) => a + largo(t), 0) / 1000;
  assert.ok(km >= 115, `la ciclovía del valle mide ${km.toFixed(1)} km (antes del 12‑dic, 42,7)`);
  /* cada tramo empieza y termina en sus nodos: entre un tramo y el siguiente no queda hueco */
  let peorPunta = 0;
  for (const t of cic) for (const [id, p] of [[t.desde, t.puntos[0]], [t.hasta, t.puntos[t.puntos.length - 1]]]) {
    const n = nodos.get(id); assert.ok(n, `el nodo ${id} del tramo ${t.id} está en algún sector`);
    peorPunta = Math.max(peorPunta, Math.hypot(p[0] - n.posicion[0], p[1] - n.posicion[1]));
  }
  assert.ok(peorPunta <= 1, `cada tramo de ciclorruta llega a sus nodos: la punta más lejos, a ${peorPunta.toFixed(3)} m`);
  /* los pedazos: ninguno de menos de 20 m */
  const vec = new Map(), une = (a, b) => { if (!vec.has(a)) vec.set(a, []); vec.get(a).push(b); };
  for (const t of cic) { une(t.desde, t.hasta); une(t.hasta, t.desde); }
  const raiz = new Map(); let pedazos = 0, cortos = 0;
  for (const n0 of vec.keys()) { if (raiz.has(n0)) continue; pedazos++; const pila = [n0]; raiz.set(n0, n0); while (pila.length) for (const m of vec.get(pila.pop())) if (!raiz.has(m)) { raiz.set(m, n0); pila.push(m); } }
  const porPedazo = new Map(); for (const t of cic) porPedazo.set(raiz.get(t.desde), (porPedazo.get(raiz.get(t.desde)) || 0) + largo(t));
  for (const L of porPedazo.values()) if (L < 20) cortos++;
  assert.equal(cortos, 0, `${cortos} pedazos de ciclorruta de menos de 20 m`);
  /* ninguna colita: un tramo de menos de 12 m que sale de un cruce (3 tramos o más) y termina sin llegar a nada */
  const colitas = cic.filter(t => t.desde !== t.hasta && largo(t) < 12 && ((llegan.get(t.desde) === 1 && llegan.get(t.hasta) >= 3) || (llegan.get(t.hasta) === 1 && llegan.get(t.desde) >= 3)));
  assert.equal(colitas.length, 0, `colitas de ciclorruta que pasan de largo un cruce: ${colitas.slice(0, 5).map(t => t.id).join(', ')}`);
  assert.equal(CICLORRUTA, '#2e9d55', 'la ciclorruta es verde, como en EnCicla');
  console.log(`✓ la red de ciclorrutas del valle, entera: ${km.toFixed(1)} km en ${cic.length} tramos y ${pedazos} pedazos (ninguno de menos de 20 m), cada tramo en sus nodos (la punta más lejos, a ${peorPunta.toFixed(3)} m), sin colitas y verde (${CICLORRUTA})`);
}

/* 4. la calle de encima y el paso elevado (14‑dic, mañana) */
{
  const W = Object.create(MundoOrbe.prototype); W.indice = normalizarIndice(JSON.parse(fs.readFileSync(CIUDAD + 'indice.json', 'utf8'))); W.idx = indexarSectores(W.indice, 250);
  const leer = id => { const f = CIUDAD + id + '.json'; return fs.existsSync(f) ? decodificar(JSON.parse(fs.readFileSync(f, 'utf8'))) : null; };
  /* lo más que sube el tramo id del sector sid sobre sus datos, con sus ocho vecinos cargados, como en el juego */
  const sube = (sid, id) => {
    const [i, j] = sid.slice(1).split('_').map(Number); W.datos = new Map(); W.nodos = new Map(); W._nodosFijos = new Set(); W._revNodos = 1;
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const v = leer(`V${a}_${b}`); if (v) { W.datos.set(`V${a}_${b}`, v); for (const o of v.nodos || []) W.nodos.set(o.id, o); } }
    for (const v of W.datos.values()) for (const t of v.tramos) if (t.nivel) { W._nodosFijos.add(t.desde); W._nodosFijos.add(t.hasta); }
    const s = W.datos.get(sid), t = s.tramos.find(u => u.id === id); assert.ok(t, `el tramo ${id} está en ${sid}`);
    const p3 = alturasTramo(t, W.nodos.get(t.desde).altura_m), r = W._aNivel(t, p3, s);
    return r ? Math.max(...alzas(r.q, p3).L) : 0;
  };
  const bolivar = sube('V58_103', 'c2kmmkurxa'), vegas = [sube('V54_83', 'c2eon0a1vd'), sube('V54_83', 'c2epifhn2k')];
  assert.ok(bolivar >= 5, `la Ciclorruta Paseo Bolívar va encima de la Carrera 51: sube ${bolivar.toFixed(2)} m`);
  for (const v of vegas) assert.ok(v <= PASO_BAJO + 0.5, `la Ciclorruta Las Vegas pasa por debajo del puente de la Calle 4 Sur: sube ${v.toFixed(2)} m`);
  console.log(`✓ la ciclorruta sigue la calle de encima (Paseo Bolívar, ${bolivar.toFixed(2)} m sobre la Carrera 51) y pasa por debajo del paso elevado que la cruza (Las Vegas, bajo la Calle 4 Sur: ${vegas.map(v => v.toFixed(2)).join(' y ')} m)`);
}
