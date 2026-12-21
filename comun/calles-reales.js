/* (20‑dic, el autor: «las calles están mal dibujadas… lugares que no conectan con la realidad del juego») las ciclorrutas que en
   los datos van montadas encima de una calzada. En el valle, 35 de los 120 km de ciclovía corren paralelos por dentro de la
   calzada de los carros (el trazo de OpenStreetMap va por el eje de la calle o de lado a lado), y se veía una franja verde
   cruzando los carriles en diagonal. Así es en Medellín: la ciclorruta que va por la calle es una franja junto al bordillo.
   Aquí, al leer el sector, cada punto de una ciclovía que cae dentro de una calzada paralela se corre al borde de esa calzada,
   del lado por donde ya iba (si iba por el eje, a la derecha de la calle). Un nodo se corre solo si todas sus vías son
   ciclovías, y entonces se corren con él las puntas de todas, así la red sigue unida. El dibujo, el piso, el GPS y el mapa
   leen los mismos puntos. Devuelve los metros corridos (para el validador) */
const PARALELA = 0.8, HOLGURA = 0.3, MARGEN = 0.15, PASO = 8;
/* ¿algún punto de Q cae dentro de una calzada? (para no densificar las ciclorrutas que van por su lado) */
function cercaDeCalzada(Q, vias) {
  for (const p of Q) for (const v of vias) { const P = v.puntos, r = v.calzada_m / 2 - HOLGURA;
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; if (!l2) continue;
      const f = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2)); if (Math.hypot(p[0] - a[0] - dx * f, p[1] - a[1] - dz * f) < r) return true; } }
  return false;
}

function cercana(p, u, vias, abs) {
  let mej = null;
  for (const v of vias) {
    const P = v.puntos, r = v.calzada_m / 2;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.1) continue;
      const wx = (b[0] - a[0]) / l, wz = (b[1] - a[1]) / l, s = (p[0] - a[0]) * wx + (p[1] - a[1]) * wz;
      if (s < -0.5 || s > l + 0.5) continue;
      const d = (p[0] - a[0]) * -wz + (p[1] - a[1]) * wx;   // con signo: positivo a la izquierda de la calle
      if (Math.abs(d) >= r - HOLGURA || Math.abs(u[0] * wx + u[1] * wz) < PARALELA) continue;
      if (!mej || Math.abs(d) < Math.abs(mej.d)) { const f = Math.max(0, Math.min(1, s / l)), H = abs(v); mej = { d, r, nx: -wz, nz: wx, h: H ? H[i - 1] + (H[i] - H[i - 1]) * f : null }; }
    }
  }
  return mej;
}

export function cicloAlBorde(s) {
  const T = s.tramos || [], vias = T.filter(t => t.red === 'vial' && !t.nivel && Number.isFinite(t.calzada_m) && t.calzada_m >= 5 && t.puntos?.length > 1);
  if (!vias.length) return 0;
  const deNodo = new Map(); for (const t of T) for (const id of [t.desde, t.hasta]) { if (!deNodo.has(id)) deNodo.set(id, []); deNodo.get(id).push(t); }
  const nodos = new Map((s.nodos || []).map(n => [n.id, n])), corrNodo = new Map();
  /* un nodo en el borde del sector (o en otro sector) lo comparten tramos de dos sectores, y cada uno se decodifica solo: no se corre */
  const o = s.origen || [0, 0], L = s.tamano_m || 250;
  const adentro = id => { const p = nodos.get(id)?.posicion; return !!p && p[0] - o[0] > 0.5 && o[0] + L - p[0] > 0.5 && p[1] - o[1] > 0.5 && o[1] + L - p[1] > 0.5; };
  const soloCiclo = id => adentro(id) && deNodo.get(id).every(t => t.red === 'ciclovia');
  /* la altura de cada punto de una vía en el mismo marco que alturasTramo (calzadas.js): sus alturas, corridas a su nodo */
  const absDe = new Map(), abs = t => { if (absDe.has(t)) return absDe.get(t); const A = t.alturas, n0 = nodos.get(t.desde); const r = A && n0 && A.length === t.puntos.length ? A.map(a => a + n0.altura_m - A[0]) : null; absDe.set(t, r); return r; };
  let metros = 0;
  for (const t of T) {
    if (t.red !== 'ciclovia' || t.nivel || !(t.puntos?.length > 1)) continue;
    /* un punto cada PASO m como mucho, con su altura: un tramo de solo dos puntas (las dos en cruces) no tenía qué correr */
    if (t.puntos.some((p, i) => i && Math.hypot(p[0] - t.puntos[i - 1][0], p[1] - t.puntos[i - 1][1]) > PASO)) {
      const A0 = t.alturas && t.alturas.length === t.puntos.length ? t.alturas : null, Q = [t.puntos[0]], H = A0 ? [A0[0]] : null;
      for (let i = 1; i < t.puntos.length; i++) {
        const a = t.puntos[i - 1], b = t.puntos[i], k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / PASO);
        for (let j = 1; j <= k; j++) { Q.push(j === k ? b : [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); if (H) H.push(A0[i - 1] + (A0[i] - A0[i - 1]) * j / k); }
      }
      if (cercaDeCalzada(Q, vias)) { t.puntos = Q; if (H) t.alturas = H; }
    }
    const P = t.puntos, n = P.length, w = Math.min(3, t.ancho_m || 2.5);
    const mov = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.1) return null;
      const c = cercana(p, [(b[0] - a[0]) / l, (b[1] - a[1]) / l], vias, abs); if (!c) return null;
      const lado = Math.abs(c.d) < 0.3 ? -1 : Math.sign(c.d), meta = Math.max(0, c.r - w / 2 - MARGEN) * lado, k = meta - c.d;
      return Math.abs(k) < 0.2 ? null : [c.nx * k, c.nz * k, c.h];
    });
    for (let i = 0; i < n; i++) {
      const m = mov[i]; if (!m) continue;
      const id = i === 0 ? t.desde : i === n - 1 ? t.hasta : null;
      if (id !== null) { if (!soloCiclo(id)) continue; const q = corrNodo.get(id) || { x: 0, z: 0, k: 0, h: 0, kh: 0 }; q.x += m[0]; q.z += m[1]; q.k++; if (m[2] !== null) { q.h += m[2]; q.kh++; } corrNodo.set(id, q); continue; }
      if (i > 0) metros += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      P[i] = [P[i][0] + m[0], P[i][1] + m[1]];
      /* sobre la calzada, a la altura de la calle: el relieve está cortado bajo ella a esa altura (aplanar-valle.mjs) */
      const A = t.alturas, n0 = nodos.get(t.desde); if (m[2] !== null && A && n0 && A.length === n) A[i] = m[2] - (n0.altura_m - A[0]);
    }
  }
  /* los nodos de solo ciclovías: el promedio de lo que pidió cada una, y las puntas de todas con él */
  for (const [id, q] of corrNodo) {
    const dx = q.x / q.k, dz = q.z / q.k, nd = nodos.get(id), dh = nd && q.kh ? q.h / q.kh - nd.altura_m : 0;
    if (nd) { nd.posicion = [nd.posicion[0] + dx, nd.posicion[1] + dz]; nd.altura_m += dh; }
    for (const t of deNodo.get(id)) {
      const P = t.puntos, A = t.alturas, ok = A && A.length === P.length;
      if (t.desde === id) { P[0] = [P[0][0] + dx, P[0][1] + dz]; if (ok && dh) for (let i = 1; i < A.length; i++) A[i] -= dh; }   // el nodo de salida sube: los demás puntos quedan donde estaban
      if (t.hasta === id && t.desde !== id) { const L = P.length - 1; P[L] = [P[L][0] + dx, P[L][1] + dz]; if (ok && dh) A[L] += dh; }
    }
  }
  return metros;
}

/* (20‑dic) las dos calzadas de una avenida que se montan una en la otra. El craqueo le pone a cada calzada de un solo sentido el
   ancho de la calle entera: en Laureles, las dos de la Calle 39D, de 16 m cada una, van con sus ejes a 9 m, se montan 7 m y el andén
   de cada una quedaba en medio del asfalto de la otra (franjas de baldosa sueltas en la avenida). Aquí, si dos vías a nivel van
   paralelas y sus calzadas se montan, cada una se angosta a lo que cabe dejando un separador de SEPARADOR m entre las dos (la
   distancia entre sus ejes es la mediana de lo que se miden a lo largo, sin las puntas donde se juntan), con sus carriles de 3 m o
   más. Devuelve cuántas calzadas se angostaron */
const SEPARADOR = 1, CALZADA_MIN = 5.5;
export function gemelasSinSolape(s) {
  const V = (s.tramos || []).filter(t => t.red === 'vial' && !t.nivel && t.tipo !== 'peatonal' && Number.isFinite(t.calzada_m) && t.calzada_m >= 5 && t.puntos?.length > 1);
  const nueva = new Map();
  for (const t of V) {
    const muestras = [];
    for (let i = 1; i < t.puntos.length; i++) { const a = t.puntos[i - 1], b = t.puntos[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue; for (let d = 2; d < l - 1; d += 4) muestras.push({ p: [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l], u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }); }
    for (const u of V) {
      if (u === t || u.desde === t.desde && u.hasta === t.hasta) continue;
      const dist = [];
      for (const { p, u: dir } of muestras) {
        let mej = Infinity;
        for (let i = 1; i < u.puntos.length; i++) {
          const a = u.puntos[i - 1], b = u.puntos[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) continue;
          const wx = (b[0] - a[0]) / l, wz = (b[1] - a[1]) / l; if (Math.abs(wx * dir[0] + wz * dir[1]) < 0.9) continue;
          const f = (p[0] - a[0]) * wx + (p[1] - a[1]) * wz; if (f < 0 || f > l) continue;
          mej = Math.min(mej, Math.abs((p[0] - a[0]) * wz - (p[1] - a[1]) * wx));
        }
        if (mej < (t.calzada_m + u.calzada_m) / 2 && mej > 3) dist.push(mej);
      }
      if (dist.length < 3 || dist.length < muestras.length * 0.4) continue;
      dist.sort((a, b) => a - b); const d = dist[dist.length >> 1], c = Math.max(CALZADA_MIN, d - SEPARADOR);
      if (c < t.calzada_m - 0.2) nueva.set(t, Math.min(nueva.get(t) ?? Infinity, c));
    }
  }
  /* la misma calle sigue igual de ancha: el angostamiento pasa a la que continúa por un nodo de solo esas dos vías, con el mismo
     nombre, tipo y ancho (si no, la Avenida de Las Palmas quedaba con un escalón de 15 a 13,35 m sin ningún cruce) */
  const deNodo = new Map(); for (const t of s.tramos || []) if (t.red === 'vial') for (const id of [t.desde, t.hasta]) { if (!deNodo.has(id)) deNodo.set(id, []); deNodo.get(id).push(t); }
  const cola = [...nueva.keys()];
  while (cola.length) {
    const t = cola.pop(), c = nueva.get(t);
    for (const id of [t.desde, t.hasta]) {
      const ts = deNodo.get(id); if (!ts || ts.length !== 2) continue;
      const u = ts[0] === t ? ts[1] : ts[0];
      if (!V.includes(u) || u.nombre !== t.nombre || u.tipo !== t.tipo || u.calzada_m !== t.calzada_m || (nueva.get(u) ?? Infinity) <= c) continue;
      nueva.set(u, c); cola.push(u);
    }
  }
  /* una calle que llega al borde del sector sigue en el vecino, que se decodifica solo y no ve su gemela: esa calle entera queda
     como viene, para que no salte de ancho en la costura */
  const o = s.origen || [0, 0], L = s.tamano_m || 250, pos = new Map((s.nodos || []).map(n => [n.id, n.posicion]));
  const enBorde = id => { const p = pos.get(id); return !p || p[0] - o[0] < 0.5 || o[0] + L - p[0] < 0.5 || p[1] - o[1] < 0.5 || o[1] + L - p[1] < 0.5; };
  const quitar = [...nueva.keys()].filter(t => enBorde(t.desde) || enBorde(t.hasta));
  while (quitar.length) {
    const t = quitar.pop(); if (!nueva.delete(t)) continue;
    for (const id of [t.desde, t.hasta]) {
      const ts = deNodo.get(id); if (!ts || ts.length !== 2) continue;
      const u = ts[0] === t ? ts[1] : ts[0];
      if (nueva.has(u) && u.nombre === t.nombre && u.tipo === t.tipo && u.calzada_m === t.calzada_m) quitar.push(u);
    }
  }
  for (const [t, c] of nueva) {
    const anden = (t.ancho_m - t.calzada_m) / 2;
    t.carriles = Math.max(1, Math.min(t.carriles || 2, Math.floor(c / 3)));
    t.calzada_m = +c.toFixed(2); t.ancho_m = +(c + 2 * anden).toFixed(2);
  }
  return nueva.size;
}
