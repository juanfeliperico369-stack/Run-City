/* Run City · prueba sin navegador de los cruces (12‑dic, pedido del autor: «aún siguen habiendo demasiadas calles mal construidas y
   mal dibujadas»). En sus capturas, en la Calle 77 las cebras de un cruce en diagonal se montaban unas sobre otras, y en la
   Carrera 52 el cruce era una mancha redonda de asfalto que se comía las esquinas del andén. Al revisarlo en el juego salió otra
   cosa: en las laderas el andén (una cinta plana de todo el ancho de cada vía, debajo del asfalto) asomaba en cuñas por encima del
   asfalto de la calle que la cruza. Ahora (juego/src/calzadas.js):
   - recortesCruce: el recorte de cada vía hasta la más lejana de sus esquinas (donde se cortan los bordillos de dos vías vecinas),
     como en osm2streets; ahí va su cebra;
   - bandasCruce: el andén en dos franjas por vía, que empiezan donde dejan de pisar la calzada de toda vía vecina;
   - piezasCruce: las esquinas del andén entre dos franjas y la cuña de asfalto donde dos vías se abren a más de 180°.
   1. de juguete: el cruce en cruz, la T, derecho y doblando, en diagonal (30°), una vía que se abre en 8° y la vía corta que queda
      dentro de otra (como la Calle 54 en la Carrera 52);
   2. en una muestra del valle (un sector de cada once), en cada nodo con tres o más vías de carros: ninguna parte del andén cae
      sobre una calzada, el centro del cruce queda con asfalto, las cebras de dos vías no se montan ni entran en otra calzada, y
      casi todas las vías largas llevan su cebra. Se cuenta también cuántas cebras se montaban con la regla de antes. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { recortesCruce, bandasCruce, piezasCruce, dentroPoligono, salidaDe } from '../src/calzadas.js';
import { decodificar } from '../../comun/sector-formato.js';

const RAIZ = new URL('../../', import.meta.url).pathname, CIUDAD = RAIZ + 'mundo/valle/ciudad/';
const SIGUE = 40;   // como en calzadas.js: una vía corta cuenta como si siguiera en otro tramo
const unit = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
const brazo = (grados, w, L = 100, W = w + 1.3) => ({ u: unit(grados), w, L, W });
const cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
/* en línea recta: el punto del brazo i a s metros del nodo y «lado» a su izquierda */
const recto = br => (i, s, lado) => { const b = br[i]; return [b.u[0] * s - b.u[1] * lado, b.u[1] * s + b.u[0] * lado]; };
/* ¿p cae en la calzada del brazo b (con tol metros de holgura)? */
const enCalzada = (p, b, tol) => { const s = p[0] * b.u[0] + p[1] * b.u[1], l = -p[0] * b.u[1] + p[1] * b.u[0]; return s > tol && s < Math.max(b.L, SIGUE) - tol && Math.abs(l) < b.w - tol; };
/* el cruce entero: recortes, franjas y piezas */
function cruce(br, op) {
  const r = recortesCruce(br, op); if (!r) return null;
  const bandas = bandasCruce(br), pz = piezasCruce(br, r, bandas, recto(br), [0, 0]);
  return { r, bandas, ...pz };
}
/* las muestras del andén cerca del nodo: cada franja desde donde empieza (a lo largo, 3 m; de través, de su bordillo a su borde) y
   cada esquina (sus puntas, un poco hacia adentro, y su centro) */
function muestrasAnden(br, c) {
  const out = [];
  br.forEach((b, i) => {
    if ((b.W ?? b.w) - b.w < 0.05) return;
    for (const [lado, s0] of [[1, c.bandas.izq[i]], [-1, c.bandas.der[i]]]) {
      for (let ds = 0.1; ds <= 3 && s0 + ds < b.L; ds += 0.7) for (const f of [0.1, 0.5, 0.9]) out.push(recto(br)(i, s0 + ds, lado * (b.w + (b.W - b.w) * f)));
    }
  });
  for (const H of c.esquinas) {
    const m = H.reduce((o, p) => [o[0] + p[0] / H.length, o[1] + p[1] / H.length], [0, 0]);
    out.push(m, ...H.map(p => [p[0] + (m[0] - p[0]) * 0.15, p[1] + (m[1] - p[1]) * 0.15]));
  }
  return out;
}
/* lo que se pisa con asfalto: la calzada de algún brazo o una cuña */
const conAsfalto = (p, br, c, tol = 0.02) => br.some(b => enCalzada(p, b, -tol)) || c.cunas.some(H => dentroPoligono(p, H.map(q => [q[0], q[1]])));
/* el rectángulo de la cebra de un brazo: de d + 0,3 a d + 2,7 a lo largo y todo el ancho de su calzada */
const cebra = (b, d) => { const n = [-b.u[1] * b.w, b.u[0] * b.w], p = s => [b.u[0] * s, b.u[1] * s]; const a = p(d + 0.3), c = p(d + 2.7); return [[a[0] - n[0], a[1] - n[1]], [c[0] - n[0], c[1] - n[1]], [c[0] + n[0], c[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]; };
/* ¿se montan dos polígonos convexos? (separación por ejes, con 5 cm de tolerancia) */
function seMontan(A, B, tol = 0.05) {
  for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], nx = -(b[1] - a[1]), nz = b[0] - a[0], l = Math.hypot(nx, nz) || 1;
    const pr = Q => Q.map(q => (q[0] * nx + q[1] * nz) / l), pa = pr(A), pb = pr(B);
    if (Math.max(...pa) < Math.min(...pb) + tol || Math.max(...pb) < Math.min(...pa) + tol) return false;
  }
  return true;
}
/* ninguna muestra del andén en una calzada (con 15 cm de holgura) */
const andenLimpio = (br, c) => muestrasAnden(br, c).filter(p => br.some(b => enCalzada(p, b, 0.15)));

/* 1. de juguete */
{
  /* el cruce en cruz: dos calzadas de 10 m (w = 5) con andén de 1,3 m */
  const br = [brazo(0, 5), brazo(90, 5), brazo(180, 5), brazo(270, 5)], c = cruce(br);
  assert.ok(c, 'un cruce en cruz es un cruce');
  for (const d of c.r.d) assert.ok(cerca(d, 5.3), `cada vía se recorta hasta el bordillo de la otra, más 0,3 m (${d})`);
  assert.equal(c.r.esquinas.filter(Boolean).length, 4, 'cuatro esquinas');
  for (const e of c.r.esquinas) assert.ok(cerca(Math.abs(e.p[0]), 5) && cerca(Math.abs(e.p[1]), 5), `la esquina cae donde se cortan los bordillos (${e.p})`);
  for (const s of [...c.bandas.izq, ...c.bandas.der]) assert.ok(cerca(s, 5, 0.06), `cada franja del andén empieza en el bordillo de la vecina (${s})`);
  assert.equal(c.esquinas.length, 4, 'cuatro esquinas de andén');
  assert.deepEqual(andenLimpio(br, c), [], 'nada del andén cae en una calzada');
  /* la esquina del andén (a 1 m de los dos bordillos) queda con andén: la cubren las dos franjas; el disco de antes, de 5,6 m, la tapaba */
  assert.ok(!conAsfalto([5.6, 5.6], br, c) && muestrasAnden(br, c).some(p => Math.hypot(p[0] - 5.6, p[1] - 5.6) < 0.8), 'la esquina del andén queda con andén');
  /* la T: la calzada de enfrente de 12 m (w = 6), la que llega de 7 m (w = 3,5) */
  const T = [brazo(0, 6), brazo(180, 6), brazo(90, 3.5)], ct = cruce(T);
  assert.ok(ct, 'una T es un cruce');
  assert.ok(cerca(ct.r.d[0], 3.8) && cerca(ct.r.d[1], 3.8), `la vía de enfrente se recorta hasta el bordillo de la que llega (${ct.r.d})`);
  assert.ok(cerca(ct.r.d[2], 6.3), `la que llega se recorta hasta el bordillo de enfrente (${ct.r.d[2]})`);
  assert.equal(ct.r.esquinas.filter(Boolean).length, 2, 'el lado de enfrente de la T va derecho, sin esquina');
  assert.ok(ct.bandas.der[0] === 0 && ct.bandas.izq[1] === 0, `el andén de enfrente sigue derecho por el nodo (${ct.bandas.der[0]}, ${ct.bandas.izq[1]})`);
  assert.deepEqual(andenLimpio(T, ct), [], 'en la T, nada del andén cae en una calzada');
  /* derecho y doblando */
  assert.equal(recortesCruce([brazo(0, 4), brazo(180, 4)]), null, 'una vía que sigue derecho no hace cruce');
  assert.equal(recortesCruce([brazo(0, 4), brazo(176, 4)]), null, 'ni una que dobla 4°');
  const dobla = [brazo(0, 4), brazo(150, 4)], cd = cruce(dobla, { margen: 0 });
  assert.ok(cd && cd.r.d.every(d => d > 0 && d < 1.2), `una vía que dobla 30° se recorta poco, solo en la cuña de adentro (${cd?.r.d})`);
  assert.equal(cd.cunas.length, 1, 'y lleva la cuña de asfalto del lado de afuera');
  assert.ok(conAsfalto([-0.3, -3.2], dobla, cd) && !conAsfalto([-0.3, -3.2], dobla, { cunas: [] }), 'la cuña tapa el hueco de afuera entre las puntas');
  assert.deepEqual(andenLimpio(dobla, cd), [], 'en la curva, nada del andén cae en una calzada');
  /* en diagonal, como en la Calle 77: dos vías de 9 m (w = 4,5) a 30° y su continuación */
  const D = [brazo(0, 4.5), brazo(30, 4.5), brazo(180, 4.5), brazo(210, 4.5)], cdg = cruce(D);
  for (const [i, j] of [[0, 1], [2, 3]]) {
    assert.ok(!seMontan(cebra(D[i], cdg.r.d[i]), cebra(D[j], cdg.r.d[j])), `las cebras de dos vías a 30° no se montan (${i}, ${j})`);
    /* la regla de antes: de max(calzada)/2 + 1,2 a + 3,6 m del nodo, en cada vía (cebra(b, d) va de d + 0,3 a d + 2,7) */
    assert.ok(seMontan(cebra(D[i], 4.5 + 0.9), cebra(D[j], 4.5 + 0.9)), 'con la regla de antes se montaban');
  }
  assert.ok(cdg.bandas.izq[0] > cdg.r.d[0], `en ángulo agudo, el andén empieza más allá de la esquina (${cdg.bandas.izq[0]} > ${cdg.r.d[0]})`);
  assert.deepEqual(andenLimpio(D, cdg), [], 'en diagonal, nada del andén cae en una calzada');
  /* una vía que se abre de otra en un ángulo muy cerrado (8°): las calzadas se juntan, nada se recorta de más */
  const abre = recortesCruce([brazo(0, 5, 40), brazo(8, 3, 40), brazo(180, 5, 40)]);
  assert.ok(!abre || abre.d.every(d => d <= 40 * 0.45 + 1e-9), 'ningún recorte pasa del 45 % del largo');
  /* la vía corta que queda dentro de otra (la Calle 54, 6 m, en la Carrera 52 de 15 m): queda entera dentro del cruce, sin cebra, y
     el andén de la Carrera 52 no pasa por su boca */
  const C52 = [brazo(90, 7.5, 100, 8.8), brazo(270, 7.5, 100, 8.8), brazo(180, 3.5, 6), brazo(0, 3.5)], c52 = cruce(C52);
  assert.ok(c52.r.d[2] >= 6 - 1e-9 && !c52.r.limpio[2], `la vía corta queda entera dentro del cruce y sin cebra (${c52.r.d[2]})`);
  assert.ok(c52.bandas.izq[0] >= 3.4 && c52.bandas.der[1] >= 3.4, `el andén de la Carrera 52 empieza después de la boca de la Calle 54 (${c52.bandas.izq[0]}, ${c52.bandas.der[1]})`);
  assert.deepEqual(andenLimpio(C52, c52), [], 'junto a la vía corta, nada del andén cae en una calzada');
}

/* 2. una muestra del valle */
{
  const archivos = fs.readdirSync(CIUDAD).filter(f => /^V\d+_\d+\.json$/.test(f)).sort().filter((_, i) => i % 11 === 0);
  let cruces = 0, brazosConCebra = 0, brazosLargos = 0, pares = 0, montadas = 0, antes = 0, paresAntes = 0, calzadaAjena = 0;
  let muestrasA = 0, andenEnCalzada = 0, centro = 0, centroSin = 0, cunas = 0, esquinas = 0;
  for (const f of archivos) {
    const s = decodificar(JSON.parse(fs.readFileSync(CIUDAD + f, 'utf8')));
    const porNodo = new Map();
    for (const t of s.tramos) if (t.red === 'vial' && t.desde !== t.hasta && t.puntos.length > 1 && !['pista', 'rodaje', 'plataforma'].includes(t.tipo))
      for (const id of [t.desde, t.hasta]) { const l = porNodo.get(id); if (l) l.push(t); else porNodo.set(id, [t]); }
    for (const n of s.nodos) {
      const vs = porNodo.get(n.id); if (!vs || vs.length < 3) continue;
      /* como MundoOrbe._cruce: la cebra cabe en casi toda la vía si en su otra punta no hay cruce, y en la mitad si lo hay */
      const br = vs.map(t => { let L = 0; for (let i = 1; i < t.puntos.length; i++) L += Math.hypot(t.puntos[i][0] - t.puntos[i - 1][0], t.puntos[i][1] - t.puntos[i - 1][1]); const otro = t.desde === n.id ? t.hasta : t.desde; return { t, u: salidaDe(t, n.id), w: (t.calzada_m ?? t.ancho_m) / 2, W: Math.max(t.ancho_m, t.calzada_m ?? t.ancho_m) / 2, L, fraccion: (porNodo.get(otro) || []).length >= 3 ? 0.5 : 0.9 }; });
      const c = cruce(br); if (!c) continue;
      const r = c.r;
      cruces++; cunas += c.cunas.length; esquinas += c.esquinas.length;
      /* el andén nunca en una calzada */
      for (const p of muestrasAnden(br, c)) { muestrasA++; if (br.some(b => enCalzada(p, b, 0.15))) andenEnCalzada++; }
      /* el centro del cruce, con asfalto: un anillo a dos tercios del medio ancho de la vía más angosta */
      const rc = Math.min(...br.map(b => b.w)) * 0.66;
      for (let a = 0; a < 16; a++) { centro++; if (!conAsfalto([Math.cos(a * Math.PI / 8) * rc, Math.sin(a * Math.PI / 8) * rc], br, c)) centroSin++; }
      /* las cebras que se dibujan (MundoOrbe._cebras): en los brazos limpios donde cabe entera */
      const con = br.map((b, i) => r.limpio[i] && b.L >= r.d[i] + 3.4);
      for (let i = 0; i < br.length; i++) if (br[i].L >= 12) { brazosLargos++; if (con[i]) brazosConCebra++; }
      for (let i = 0; i < br.length; i++) for (let j = i + 1; j < br.length; j++) {
        if (!con[i] || !con[j]) continue;
        pares++;
        if (seMontan(cebra(br[i], r.d[i]), cebra(br[j], r.d[j]))) montadas++;
      }
      /* ninguna cebra entra en la calzada de otra vía */
      for (let i = 0; i < br.length; i++) if (con[i] && cebra(br[i], r.d[i]).some(p => br.some((b, j) => j !== i && enCalzada(p, b, 0.05)))) calzadaAjena++;
      /* la regla de antes, en todos los brazos de 3,4 m más que su cebra */
      const viejo = Math.max(...br.map(b => b.w)) + 0.9;   // de max(calzada)/2 + 1,2 a + 3,6 m (cebra(b, d) va de d + 0,3 a d + 2,7)
      for (let i = 0; i < br.length; i++) for (let j = i + 1; j < br.length; j++) if (br[i].L >= viejo + 3.4 && br[j].L >= viejo + 3.4) { paresAntes++; if (seMontan(cebra(br[i], viejo), cebra(br[j], viejo))) antes++; }
    }
  }
  console.log(`  ${archivos.length} sectores, ${cruces} cruces (${esquinas} esquinas de andén, ${cunas} cuñas de asfalto); de ${muestrasA} muestras del andén, ${andenEnCalzada} en una calzada; de ${centro} del centro, ${centroSin} sin asfalto; ${brazosConCebra} de ${brazosLargos} vías de 12 m o más llevan cebra; de ${pares} pares de cebras, ${montadas} se montan (con la regla de antes, ${antes} de ${paresAntes}); ${calzadaAjena} entran en otra calzada`);
  assert.ok(cruces > 300, `la muestra trae cruces (${cruces})`);
  assert.ok(andenEnCalzada <= muestrasA * 0.0005, `casi nada del andén cae en una calzada (${andenEnCalzada} de ${muestrasA})`);
  assert.ok(centroSin <= centro * 0.002, `el centro de los cruces queda con asfalto (${centroSin} de ${centro} sin él)`);
  assert.ok(montadas <= pares * 0.002, `casi ninguna cebra se monta en otra (${montadas} de ${pares})`);
  assert.ok(antes > Math.max(50, montadas * 20), `con la regla de antes se montaban muchas más (${antes} contra ${montadas})`);
  assert.ok(calzadaAjena <= brazosConCebra * 0.003, `casi ninguna cebra entra en otra calzada (${calzadaAjena})`);
  assert.ok(brazosConCebra >= brazosLargos * 0.85, `casi todas las vías de 12 m o más llevan cebra (${brazosConCebra} de ${brazosLargos})`);
}
console.log('✓ cruces: el recorte de osm2streets con la cebra en su punta, el andén en franjas que no pisan otra calzada y sus esquinas');
