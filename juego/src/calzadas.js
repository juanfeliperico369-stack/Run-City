/* Run City · las calzadas (3‑dic, pedido del autor: «las calles se dibujan mal, cruzándose con otras cosas»). Sin THREE, para
   probarlo sin navegador (juego/pruebas/calzadas.mjs):
   - la rejilla de las calzadas y los discos de los cruces de un sector, y si un punto cae en otra calzada;
   - los pedazos de una línea (borde, eje, carril, separador o baranda) que quedan fuera de otra calzada;
   - el tablero de un puente que sigue su trazado, con su canto.
   Coordenadas del mapa: x al oriente, z al norte; las polilíneas 3D son [x, y, z] y la escena usa −z. */
/* la distancia en planta de p a un segmento [a, b] y el parámetro t (0 en a, 1 en b) del punto más cercano */
export function distSeg(p, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz; let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2 : 0; t = Math.max(0, Math.min(1, t)); return { d: Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz), t }; }
/* la polilínea 3D de un tramo: la rasante recta desde la altura de su primer nodo, con su pendiente */
/* los puntos 3D de un tramo desde la altura h0 de su nodo inicial. Con la cota de cada punto (tramos[].alturas, del craqueo desde
   el 8‑dic) la vía sube y baja con la rasante; sin ella (Orbe y los sectores de antes), recta con su pendiente. reves: de su nodo
   final al inicial (h0 es entonces la del final) */
export function alturasTramo(t, h0, reves = false) {
  const pts = reves ? [...t.puntos].reverse() : t.puntos, A = t.alturas;
  if (A && A.length === pts.length) { const B = reves ? [...A].reverse() : A, d = h0 - B[0]; return pts.map((p, i) => [p[0], B[i] + d, p[1]]); }
  const s = reves ? -1 : 1; let acc = 0; const out = [[pts[0][0], h0, pts[0][1]]];
  for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); out.push([pts[i][0], h0 + s * t.pendiente * acc, pts[i][1]]); }
  return out;
}
/* el punto a s metros a lo largo de una polilínea 3D [x, y, z] (medidos en planta) */
export function enS(p3, s) {
  for (let i = 1; i < p3.length; i++) { const a = p3[i - 1], b = p3[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (s <= l || i === p3.length - 1) { const t = l ? Math.min(1, Math.max(0, s / l)) : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } s -= l; }
  return p3[p3.length - 1];
}
/* el largo en planta de una polilínea 3D, y la misma polilínea corrida «o» metros a su izquierda (la normal de la cinta) */
export function largo(p3) { let L = 0; for (let i = 1; i < p3.length; i++) L += Math.hypot(p3[i][0] - p3[i - 1][0], p3[i][2] - p3[i - 1][2]); return L; }
export function desplazada(p3, o) {
  const n = p3.length;
  return p3.map((p, i) => { const a = p3[Math.max(0, i - 1)], b = p3[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; return [p[0] - dz / l * o, p[1], p[2] + dx / l * o]; });
}
/* las calzadas y los cruces de un sector, para que las líneas, los separadores y las barandas no se metan en otra calzada
   (pedido del autor del 3‑dic: «las calles se dibujan mal, cruzándose con otras cosas»). Una rejilla de 24 m con los segmentos de
   asfalto ({ t, a, b, ha, hb, r }, en planta, con la altura de la vía en cada punta) y los discos de los cruces ({ n, c, h, r }).
   «perfil» da la polilínea 3D con que se dibuja cada tramo (en el juego, un puente hundido en los datos va tendido sobre el suelo) */
export const CELDA_CALZADA = 24, claveCalzada = (i, j) => i * 100003 + j;
export function rejillaCalzadas(tramos, alturaNodo, discos = [], perfil = alturasTramo) {
  const R = new Map(), C = CELDA_CALZADA;
  const poner = (o, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = claveCalzada(i, j), l = R.get(k); if (l) l.push(o); else R.set(k, [o]); } };
  for (const t of tramos) {
    const h0 = alturaNodo(t.desde); if (h0 == null || t.puntos.length < 2) continue;
    const p3 = perfil(t, h0), r = (t.red === 'vial' ? (t.calzada_m ?? t.ancho_m) : t.ancho_m + 0.5) / 2 + 0.1;
    for (let i = 1; i < p3.length; i++) { const a = p3[i - 1], b = p3[i]; poner({ t, a: [a[0], a[2]], b: [b[0], b[2]], ha: a[1], hb: b[1], r }, Math.min(a[0], b[0]) - r, Math.min(a[2], b[2]) - r, Math.max(a[0], b[0]) + r, Math.max(a[2], b[2]) + r); }
  }
  for (const d of discos) poner(d, d.c[0] - d.r, d.c[1] - d.r, d.c[0] + d.r, d.c[1] + d.r);
  return R;
}
/* ¿el punto (x, z) a la altura h cae en el asfalto de otra calzada (a menos de 1,5 m de altura: un puente que pasa por encima no
   cuenta) o en el disco de un cruce? «fuera» son el tramo mismo y los que lo continúan */
export function enOtraCalzada(R, x, z, h, fuera, tol = 1.5) {
  const l = R.get(claveCalzada(Math.floor(x / CELDA_CALZADA), Math.floor(z / CELDA_CALZADA))); if (!l) return false;
  for (const o of l) {
    /* el cruce: su polígono (12‑dic) o, si no lo trae, el disco de antes */
    if (o.n) { if (Math.abs(h - o.h) < tol && (o.pol ? dentroPoligono([x, z], o.pol) : Math.hypot(x - o.c[0], z - o.c[1]) < o.r)) return true; continue; }
    if (fuera.has(o.t)) continue;
    const s = distSeg([x, z], o.a, o.b);
    if (s.d < o.r && Math.abs(h - (o.ha + (o.hb - o.ha) * s.t)) < tol) return true;
  }
  return false;
}
/* (20‑dic) ¿el punto cae en la calzada de otra vía que va paralela a (ux, uz)? (la otra mitad de una avenida de doble calzada; los
   cruces y las calles que llegan de lado no cuentan) */
export function calzadaParalela(R, x, z, h, fuera, ux, uz) {
  const l = R.get(claveCalzada(Math.floor(x / CELDA_CALZADA), Math.floor(z / CELDA_CALZADA))); if (!l) return false;
  for (const o of l) {
    if (o.n || fuera.has(o.t)) continue;
    const dx = o.b[0] - o.a[0], dz = o.b[1] - o.a[1], L = Math.hypot(dx, dz); if (L < 0.5 || Math.abs((dx * ux + dz * uz) / L) < 0.9) continue;
    const s = distSeg([x, z], o.a, o.b);
    if (s.d < o.r && Math.abs(h - (o.ha + (o.hb - o.ha) * s.t)) < 1.5) return true;
  }
  return false;
}
/* ¿hay otra vía debajo (a cualquier altura)? para no poner una pila de puente en medio de la calle de abajo */
export function sobreOtraVia(R, x, z, fuera) {
  const l = R.get(claveCalzada(Math.floor(x / CELDA_CALZADA), Math.floor(z / CELDA_CALZADA))); if (!l) return false;
  for (const o of l) if (!o.n && !fuera.has(o.t) && distSeg([x, z], o.a, o.b).d < o.r + 1.2) return true;
  return false;
}
/* los pedazos de una polilínea 3D (el eje de una vía) cuya línea, corrida «desplaz» metros hacia la izquierda (la misma normal de la
   cinta), queda fuera de otra calzada. Cada segmento cerca de otra calzada se prueba cada 1,2 m y el corte va a mitad de camino
   entre la última muestra afuera y la primera adentro; los vértices se conservan, así la línea cortada no pesa más que la entera */
/* ¿hay otra calzada o un cruce en la caja [x0, z0]–[x1, z1]? (una pregunta barata antes de probar punto por punto) */
export function hayOtraCalzada(R, x0, z0, x1, z1, fuera) {
  for (let i = Math.floor(x0 / CELDA_CALZADA); i <= Math.floor(x1 / CELDA_CALZADA); i++) for (let j = Math.floor(z0 / CELDA_CALZADA); j <= Math.floor(z1 / CELDA_CALZADA); j++) { const l = R.get(claveCalzada(i, j)); if (l) for (const o of l) if (o.n || !fuera.has(o.t)) return true; }
  return false;
}
export function corridas(R, p3, desplaz, fuera, paso = 1.2, tol = 1.5) {
  const runs = []; let run = null, prev = null;
  const mezcla = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  const hayOtra = (x0, z0, x1, z1) => hayOtraCalzada(R, x0, z0, x1, z1, fuera);
  for (let i = 1; i < p3.length; i++) {
    const a = p3[i - 1], b = p3[i], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1e-6, nx = -dz / l, nz = dx / l;
    const m = Math.abs(desplaz) + 0.5, cerca = hayOtra(Math.min(a[0], b[0]) - m, Math.min(a[2], b[2]) - m, Math.max(a[0], b[0]) + m, Math.max(a[2], b[2]) + m);
    const k = cerca ? Math.max(1, Math.ceil(l / paso)) : 1;
    for (let j = i === 1 ? 0 : 1; j <= k; j++) {
      const P = j === k ? b : j === 0 ? a : mezcla(a, b, j / k);
      const dentro = cerca && enOtraCalzada(R, P[0] + nx * desplaz, P[2] + nz * desplaz, P[1], fuera, tol);
      if (!dentro) { if (!run) run = prev ? [mezcla(prev, P, 0.5)] : []; if (j === k || !prev) run.push(P); }
      else if (run) { run.push(mezcla(prev, P, 0.5)); if (run.length > 1) runs.push(run); run = null; }
      prev = P;
    }
  }
  if (run && run.length > 1) runs.push(run);
  return runs;
}
/* la dirección con que un tramo sale de uno de sus nodos (en planta, unitaria; el primer punto a más de 4 m) */
export function salidaDe(t, id) {
  const p = t.puntos, n = p.length, ini = t.desde === id, a = ini ? p[0] : p[n - 1];
  for (let k = 1; k < n; k++) { const q = ini ? p[k] : p[n - 1 - k], dx = q[0] - a[0], dz = q[1] - a[1], l = Math.hypot(dx, dz); if (l > 4 || k === n - 1) return l ? [dx / l, dz / l] : [1, 0]; }
  return [1, 0];
}
/* ¿el punto p cae dentro del polígono pol ([[x, z]…], en cualquier sentido)? */
export function dentroPoligono(p, pol) {
  let dentro = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const a = pol[i], b = pol[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1])) dentro = !dentro;
  }
  return dentro;
}
/* (12‑dic, el autor: «aún siguen habiendo demasiadas calles mal construidas y mal dibujadas», con dos capturas: en la Calle 77
   las cebras de un cruce en diagonal se montaban unas sobre otras, y en la Carrera 52 el cruce era una mancha redonda de asfalto
   que se comía las esquinas del andén y cortaba la cebra). El cruce como lo arma osm2streets (A/B Street): cada vía que llega es
   una franja de su ancho; entre dos vías vecinas por su rumbo, la esquina es donde se cortan sus bordillos, y cada vía se recorta
   hasta la más lejana de sus dos esquinas. Ese recorte es donde va la cebra de cada vía (de través, sin montarse en la de al lado),
   donde sube su andén y hasta donde se cortan sus líneas. El asfalto no se recorta: las franjas enteras ya llegan justo a cada
   esquina (piezasCruce pone lo que falta).
   brazos: [{ u: [ux, uz] rumbo unitario con que la vía sale del nodo, w: el medio ancho de su calzada, L: su largo, fraccion: lo que
   se puede recortar de su largo con cebra (opcional; si en la otra punta no hay cruce, casi todo, y si lo hay, la mitad) }]
   Devuelve null si no hace falta (dos vías que siguen derecho) o { orden, d, esquinas, limpio }:
   - orden: los brazos por su rumbo, contra las agujas del reloj (x al oriente, z al norte);
   - d: lo que se recorta cada brazo desde el nodo: hasta la más lejana de sus esquinas (como mucho su largo y «tope» metros);
   - esquinas: la del brazo orden[q] con el siguiente, en metros desde el nodo, o null. No hay esquina entre dos brazos abiertos a
     «abierto» grados o más (el bordillo va derecho de una punta a la otra, como el lado de enfrente de una T), ni donde caería a
     más de «tope» metros (una vía que se abre de otra en un ángulo muy cerrado: ahí las dos calzadas se juntan y no se recortan),
     ni más allá de la punta de una vía corta (esa vía queda entera dentro del cruce y la otra se recorta hasta donde la tapa);
   - limpio: si la punta del brazo quedó fuera de sus dos vecinos sin pasar de «fraccion» de su largo (sus dos esquinas cupieron, o
     ese lado va abierto). Solo ahí va cebra: en una vía que se abre de otra en ángulo muy cerrado, o tan corta que su esquina cae
     lejos, la cebra se montaría en la de al lado o en el cruce siguiente, y en la calle tampoco la hay */
export function recortesCruce(brazos, { margen = 0.3, fraccion = 0.45, tope = 30, abierto = 170 } = {}) {
  const k = brazos.length; if (k < 2) return null;
  const ang = brazos.map(b => Math.atan2(b.u[1], b.u[0])), orden = [...brazos.keys()].sort((a, b) => ang[a] - ang[b] || a - b);
  /* hasta dónde cabe una cebra (limpio) y hasta dónde se puede recortar (la vía entera, con el tope) */
  const maxD = brazos.map(b => Math.max(0, Math.min(tope, b.L * (b.fraccion ?? fraccion)))), maxG = brazos.map(b => Math.max(0, Math.min(tope, b.L)));
  const d = brazos.map(() => 0), esquinas = [], lim = abierto * Math.PI / 180, limpio = brazos.map(() => true);
  for (let q = 0; q < k; q++) {
    const i = orden[q], j = orden[(q + 1) % k], D = ang[j] - ang[i] + (q === k - 1 ? 2 * Math.PI : 0);
    if (D >= lim || D < 1e-3) { esquinas.push(null); continue; }
    /* el bordillo izquierdo de i (c + wᵢ·nᵢ + t·uᵢ) con el derecho de j (c − wⱼ·nⱼ + s·uⱼ), n = u girado 90° a la izquierda */
    const A = brazos[i], B = brazos[j], sen = Math.sin(D), ni = [-A.u[1], A.u[0]], nj = [-B.u[1], B.u[0]];
    const r = [-B.w * nj[0] - A.w * ni[0], -B.w * nj[1] - A.w * ni[1]];
    const t = (r[0] * B.u[1] - B.u[0] * r[1]) / sen, s = (r[0] * A.u[1] - A.u[0] * r[1]) / sen;
    if (!(t > -A.w && s > -B.w)) { esquinas.push(null); limpio[i] = limpio[j] = false; continue; }
    if (t + margen > maxD[i]) limpio[i] = false;
    if (s + margen > maxD[j]) limpio[j] = false;
    /* muy lejos (un ángulo muy cerrado): las dos calzadas se juntan y ninguna se recorta por este lado */
    if (t + margen > tope || s + margen > tope) { esquinas.push(null); continue; }
    /* más allá de la punta de una vía corta: esa vía queda entera dentro del cruce, y la otra se recorta hasta donde la tapa (así
       el polígono nunca se mete por su boca) */
    if (t + margen > maxG[i] || s + margen > maxG[j]) { d[i] = Math.max(d[i], Math.min(maxG[i], t)); d[j] = Math.max(d[j], Math.min(maxG[j], s)); esquinas.push(null); continue; }
    if (t > d[i]) d[i] = t; if (s > d[j]) d[j] = s;
    esquinas.push({ i, j, p: [A.w * ni[0] + t * A.u[0], A.w * ni[1] + t * A.u[1]], ti: t, tj: s });
  }
  if (esquinas.every(e => !e) && d.every(v => v <= 0)) return null;
  for (let i = 0; i < k; i++) d[i] = Math.min(maxG[i], d[i] + margen);
  return { orden, d, esquinas, limpio };
}
/* (12‑dic, segunda pasada; en las capturas de la Carrera 52 y de la Avenida San Juan el andén asomaba en cuñas en medio del cruce).
   El andén de una vía era una cinta de todo su ancho, plana de lado a lado, debajo del asfalto; en una ladera la cinta de una calle
   queda más alta que el asfalto de la que la cruza (hasta 0,4 m con un 5 % de pendiente de través) y asomaba. Ahora el andén va en
   dos franjas, una a cada lado de la calzada, que empiezan donde dejan de pisar toda calzada vecina, y las esquinas se cierran con
   su propia pieza: nada del andén queda en planta encima de una calzada. El asfalto son las franjas de las calzadas enteras, que
   juntas ya llegan justo a cada esquina (la de dos vías vecinas es donde se cortan sus bordillos), más la cuña del lado de afuera
   donde dos vías vecinas se abren a más de 180° (una curva, la boca de una Y): ahí sus puntas planas dejaban un hueco.
   bandasCruce: dónde empieza cada franja de andén, en metros desde el nodo (izq: la del lado de la vía siguiente contra las agujas
   del reloj; der: la del lado de la anterior): donde sus bordes (el del bordillo, el de la mitad y el de afuera) salen de la calzada
   de toda otra vía que pisen desde el nodo. Con una esquina en ángulo recto, en el bordillo de la vecina; en ángulo agudo, más allá
   de la esquina; donde dos calzadas se juntan, donde se separan; junto a una vía corta que queda dentro de otra, donde ésta acaba.
   Los brazos llevan W, el medio ancho con el andén. Una vía corta cuenta como si siguiera SIGUE metros (casi siempre sigue en otro
   tramo): el andén de la calle que la recibe no pasa por encima de su boca */
const SIGUE = 40;
export function bandasCruce(brazos, { tol = 0.05 } = {}) {
  const k = brazos.length, izq = brazos.map(() => 0), der = brazos.map(() => 0);
  /* el pedazo [a, b] de la recta P0 + s·v que cae en la calzada de B (de 0 a su largo, y a menos de su medio ancho de su eje) */
  const enCalzada = (P0, v, B) => {
    let a = -Infinity, b = Infinity;
    const franja = (p, dv, lo, hi) => { if (Math.abs(dv) < 1e-9) { if (p < lo || p > hi) a = Infinity; return; } let t0 = (lo - p) / dv, t1 = (hi - p) / dv; if (t0 > t1) [t0, t1] = [t1, t0]; if (t0 > a) a = t0; if (t1 < b) b = t1; };
    franja(P0[0] * B.u[0] + P0[1] * B.u[1], v[0] * B.u[0] + v[1] * B.u[1], 0, Math.max(B.L, SIGUE));
    franja(-P0[0] * B.u[1] + P0[1] * B.u[0], -v[0] * B.u[1] + v[1] * B.u[0], -B.w + tol, B.w - tol);
    return a < b ? [a, b] : null;
  };
  brazos.forEach((A, i) => {
    const n = [-A.u[1], A.u[0]], W = A.W ?? A.w;
    for (const lado of [1, -1]) {
      let s0 = 0;
      for (let vuelta = 0; vuelta < 2; vuelta++) for (let j = 0; j < k; j++) {
        if (j === i) continue;
        /* la calzada vecina que pisa desde el nodo o al rato (una calle ancha que llega en ángulo cerrado pisa el andén de la otra
           unos metros más allá): la franja empieza donde sale de ella */
        for (const dl of [A.w, (A.w + W) / 2, W]) { const I = enCalzada([n[0] * dl * lado, n[1] * dl * lado], A.u, brazos[j]); if (I && I[1] > s0 && I[0] <= Math.max(s0 + 0.5, 25)) s0 = I[1]; }
      }
      (lado > 0 ? izq : der)[i] = s0;
    }
  });
  return { izq, der };
}
/* la envolvente convexa de unos puntos ([x, z, …], el resto viaja con ellos), contra las agujas del reloj */
function envolvente(P) {
  const q = P.filter((p, i) => P.findIndex(o => Math.abs(o[0] - p[0]) < 1e-4 && Math.abs(o[1] - p[1]) < 1e-4) === i).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (q.length < 3) return q;
  const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), abajo = [], arriba = [];
  for (const p of q) { while (abajo.length >= 2 && x(abajo[abajo.length - 2], abajo[abajo.length - 1], p) <= 0) abajo.pop(); abajo.push(p); }
  for (let i = q.length - 1; i >= 0; i--) { const p = q[i]; while (arriba.length >= 2 && x(arriba[arriba.length - 2], arriba[arriba.length - 1], p) <= 0) arriba.pop(); arriba.push(p); }
  return abajo.slice(0, -1).concat(arriba.slice(0, -1));
}
/* las piezas del cruce en planta, por cada par de vías vecinas (contra las agujas del reloj):
   - cunas: el asfalto que falta donde se abren a más de 180° (el nodo y las dos puntas del bordillo de afuera);
   - esquinas: el andén entre las dos franjas, una pieza convexa: con esquina, de ella a donde empieza cada franja; abiertas a más de
     180°, entre sus puntas. Si algo de ella cae en una calzada, no se pone.
   punto(i, s, lado) da el punto [x, z, …] del brazo i a s metros del nodo y «lado» metros a su izquierda (en el juego, sobre la cinta
   de la vía, con su altura; en las pruebas, en línea recta). c: el nodo [x, z] */
export function piezasCruce(brazos, r, bandas, punto, c) {
  const k = brazos.length, cunas = [], esquinas = [];
  const dentro = p => brazos.some(b => { const dx = p[0] - c[0], dz = p[1] - c[1], s = dx * b.u[0] + dz * b.u[1], l = -dx * b.u[1] + dz * b.u[0]; return s > 0.2 && s < Math.max(b.L, SIGUE) - 0.2 && Math.abs(l) < b.w - 0.2; });
  r.orden.forEach((i, q) => {
    const j = r.orden[(q + 1) % k], A = brazos[i], B = brazos[j], e = r.esquinas[q], WA = A.W ?? A.w, WB = B.W ?? B.w;
    let D = Math.atan2(A.u[0] * B.u[1] - A.u[1] * B.u[0], A.u[0] * B.u[0] + A.u[1] * B.u[1]); if (D <= 0) D += 2 * Math.PI;
    let P = null;
    if (e) { const a = punto(i, e.ti, A.w), b = punto(j, e.tj, -B.w); P = [a.map((v, m) => (v + b[m]) / 2)]; }
    else if (D > Math.PI + 0.02) {
      const a = punto(i, 0, A.w), b = punto(j, 0, -B.w), o = punto(i, 0, 0), o2 = punto(j, 0, 0);
      cunas.push([o.map((v, m) => (v + o2[m]) / 2), a, b]); P = [];
    }
    if (!P || (WA - A.w < 0.05 && WB - B.w < 0.05)) return;
    const sa = bandas.izq[i], sb = bandas.der[j];
    P.push(punto(i, sa, A.w), punto(i, sa, WA), punto(j, sb, -WB), punto(j, sb, -B.w));
    const H = envolvente(P); if (H.length < 3) return;
    let area = 0; for (let m = 0; m < H.length; m++) { const a = H[m], b = H[(m + 1) % H.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area < 0.02) return;
    const m = H.reduce((o, p) => [o[0] + p[0] / H.length, o[1] + p[1] / H.length], [0, 0]);
    if (dentro(m) || H.some(p => dentro(p))) return;
    esquinas.push(H);
  });
  return { cunas, esquinas };
}
/* el tablero de un puente que sigue su trazado (3‑dic): una cinta con canto (arriba, abajo, los lados y las puntas) sobre la
   polilínea q ([x, y, z] del mapa), en coordenadas de la escena. Antes era una caja recta del primer al último punto del tramo
   y, en las rampas y los intercambios curvos, atravesaba lo que hubiera en la cuerda */
export function tablero(mm, q, ancho, arriba, grosor, color) {
  const n = q.length; if (n < 2) return;
  const L = [], D = [], lado = [];
  for (let i = 0; i < n; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const nx = -dz, nz = dx; let k = 1;
    if (i > 0 && i < n - 1) { const d1x = q[i][0] - q[i - 1][0], d1z = q[i][2] - q[i - 1][2], l1 = Math.hypot(d1x, d1z) || 1; k = 1 / Math.max(0.55, (-d1z / l1) * nx + (d1x / l1) * nz); }
    const w = ancho / 2 * Math.min(k, 2.2);
    L.push([q[i][0] + nx * w, q[i][1], q[i][2] + nz * w]); D.push([q[i][0] - nx * w, q[i][1], q[i][2] - nz * w]); lado.push([nx, nz]);
  }
  const S = (p, dy) => [p[0], p[1] + dy, -p[2]];
  /* cada cara con su normal hacia afuera (el material es de dos caras, pero la luz usa la normal) */
  const cara = (a, b, c, d, hacia) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * hacia[0] + ny * hacia[1] + nz * hacia[2] >= 0) mm.quad(a, b, c, d, color); else mm.quad(a, d, c, b, color);
  };
  const ab = arriba - grosor;
  for (let i = 1; i < n; i++) {
    const [nx0, nz0] = lado[i - 1], [nx1, nz1] = lado[i], ox = (nx0 + nx1) / 2, oz = -(nz0 + nz1) / 2;
    cara(S(L[i - 1], arriba), S(D[i - 1], arriba), S(D[i], arriba), S(L[i], arriba), [0, 1, 0]);
    cara(S(L[i - 1], ab), S(L[i], ab), S(D[i], ab), S(D[i - 1], ab), [0, -1, 0]);
    cara(S(L[i - 1], ab), S(L[i - 1], arriba), S(L[i], arriba), S(L[i], ab), [ox, 0, oz]);
    cara(S(D[i - 1], ab), S(D[i], ab), S(D[i], arriba), S(D[i - 1], arriba), [-ox, 0, -oz]);
  }
  for (const i of [0, n - 1]) {   /* las puntas, mirando hacia afuera del tramo */
    const j = i === 0 ? 1 : n - 2, dx = q[i][0] - q[j][0], dz = q[i][2] - q[j][2];
    cara(S(L[i], ab), S(L[i], arriba), S(D[i], arriba), S(D[i], ab), [dx, 0, -dz]);
  }
}
/* ¿es una de las dos calzadas de una doble calzada? En tres puntos del tramo se busca otra avenida o carretera paralela, a la
   distancia de un separador (de −1 a 25 m entre los bordes) y a la misma altura. Devuelve el lado de la otra calzada (+1 a la
   izquierda de la cinta, −1 a la derecha) o 0 */
export function ladoGemela(t, p3, R) {
  const L = largo(p3); if (L < 8) return 0;
  let votos = 0, lado = 0;
  for (const f of [0.25, 0.5, 0.75]) {
    const P = enS(p3, L * f), A = enS(p3, Math.max(0, L * f - 2)), B = enS(p3, Math.min(L, L * f + 2)), dl = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1, dx = (B[0] - A[0]) / dl, dz = (B[2] - A[2]) / dl;
    const rad = t.calzada_m / 2 + 40, x = P[0], z = P[2]; let mejor = Infinity, sl = 0;
    for (let i = Math.floor((x - rad) / CELDA_CALZADA); i <= Math.floor((x + rad) / CELDA_CALZADA); i++) for (let j = Math.floor((z - rad) / CELDA_CALZADA); j <= Math.floor((z + rad) / CELDA_CALZADA); j++) {
      const l = R.get(claveCalzada(i, j)); if (!l) continue;
      for (const o of l) {
        if (o.n || o.t === t || o.t.red !== 'vial' || (o.t.tipo !== 'avenida' && o.t.tipo !== 'carretera')) continue;
        const ox = o.b[0] - o.a[0], oz = o.b[1] - o.a[1], ol = Math.hypot(ox, oz) || 1; if (Math.abs((ox * dx + oz * dz) / ol) < 0.94) continue;
        const sg = distSeg([x, z], o.a, o.b), px = o.a[0] + ox * sg.t - x, pz = o.a[1] + oz * sg.t - z, borde = sg.d - t.calzada_m / 2 - (o.r - 0.1);
        if (Math.abs(px * dx + pz * dz) > 0.35 * sg.d) continue;   /* la otra va al lado, no adelante ni atrás (la misma avenida que sigue) */
        if (borde < -1 || borde > 25 || sg.d >= mejor || Math.abs(P[1] - (o.ha + (o.hb - o.ha) * sg.t)) > 3) continue;
        mejor = sg.d; sl = Math.sign(-dz * px + dx * pz) || 1;
      }
    }
    if (sl) { votos++; lado += sl; }
  }
  return votos >= 2 ? Math.sign(lado) || 1 : 0;
}
/* (9‑dic) la losa de una cancha, o cualquier capa delgada, tendida sobre el relieve. El polígono convexo [[x, zs]…] se parte por
   las líneas de la rejilla del relieve (x = ox + i·paso, zs = oz + j·paso) y por las diagonales de sus celdas (u + v entero, de
   (i+1, j) a (i, j+1), como _alturaEn y la malla del terreno). Cada pedazo cae en un solo triángulo del terreno: tendido a la
   altura del relieve en sus vértices, queda en el plano de ese triángulo y el relieve no asoma por él */
const partirPor = (pol, f, k) => { const a = [], b = []; for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length], fp = f(p) - k, fq = f(q) - k; if (fp <= 0) a.push(p); if (fp >= 0) b.push(p); if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; a.push(m); b.push(m); } } return [a, b]; };
export const tendida = (pol, ox, oz, paso) => {
  let piezas = [pol];
  for (const f of [p => (p[0] - ox) / paso, p => (p[1] - oz) / paso, p => (p[0] - ox + p[1] - oz) / paso]) {
    const sig = [];
    for (let q of piezas) {
      let lo = Infinity, hi = -Infinity; for (const p of q) { const v = f(p); if (v < lo) lo = v; if (v > hi) hi = v; }
      for (let k = Math.floor(lo + 1e-6) + 1; k < hi - 1e-6; k++) { const [a, b] = partirPor(q, f, k); if (a.length >= 3) sig.push(a); q = b; }
      if (q.length >= 3) sig.push(q);
    }
    piezas = sig;
  }
  return piezas;
};
