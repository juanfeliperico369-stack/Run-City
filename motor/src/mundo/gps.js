/* Motor City 6 · mundo/gps.js — el GPS común: la red de calles, la ruta más corta y la guía mientras se avanza.
   Sube de Run City (juego/src/gps-red.js) al motor para que lo usen todos los juegos, Run City y Turno Cero (F6.0, «lo común
   sube al motor»). De Turno Cero (juegos/turno-cero/juego/src/gps.js) viene lo que sirve a los dos: el montículo, las
   cuadras y el punto de adelante.
   - new RedGPS(sectores): la red con las vías (`red: 'vial'`) y los hitos de los sectores, sin repetir lo que comparten dos
     sectores. RedGPS.desdeArchivo(datos) la arma desde el archivo liviano red-gps.json (mundo/tuberia/valle/red_gps.py de
     Run City), en su versión 1 o 2.
   - red.cerca(p): el punto de la red más cercano a p. Busca en una rejilla de 64 m y no en todas las vías.
   - red.ruta(a, b): la ruta más corta de a a b por las vías, con sus accesos. Es Dijkstra con un montículo, y desempata
     como el de antes (por el orden en que se descubrió cada nodo), así que da las mismas rutas que el GPS de Run City, punto
     por punto. Se detiene cuando ya nada puede mejorar la mejor llegada.
     Opciones:
     - aPie: ignora el sentido único;
     - sinTipos: las clases de vía que no se usan (un carro no va por las peatonales);
     - accesoMax: cuánto puede haber de cada punta a la red (80 m).
   - progreso, instruccion y rutaRestante: dónde va el jugador en la ruta y qué le dice el GPS (los de Run City, iguales).
   - puntoAdelante(r, g, metros): el punto de la ruta unos metros más adelante, para una flecha.
   - enCuadras(m, cuadra): la distancia dicha como en la calle; en Manhattan una cuadra de norte a sur mide unos 80 m.
   Los puntos van como [x, z] del juego, en metros. El GPS no pinta nada: cómo se muestra la ruta lo decide cada juego (y en
   el suelo no se pinta, pedido del autor). */

const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/* el largo de una polilínea, sumado en el mismo orden que antes: así los números salen idénticos, hasta el último bit */
const largo = p => { let n = 0; for (let i = 1; i < p.length; i++) n += d(p[i], p[i - 1]); return n; };
const unico = t => t.sentido === 'unico' || t.oneway === true;
const CELDA = 64;                                    // el lado de la rejilla de cerca(), en metros
const clave = (i, j) => (i + 32768) * 65536 + (j + 32768);

/** La proyección de p sobre el segmento a‑b: { q (el punto), t (0 a 1), m (la distancia) }. */
export function proyectar(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  const q = [a[0] + t * dx, a[1] + t * dy];
  return { q, t, m: d(p, q) };
}

/** Los puntos de una vía del archivo compacto ([x0, z0, dx1, dz1, …] desde la posición `i`) como [[x, z], …]. */
export function puntosCompactos(v, i = 0) {
  const o = [[v[i], v[i + 1]]];
  for (let k = i + 2; k + 1 < v.length; k += 2) { const u = o[o.length - 1]; o.push([u[0] + v[k], u[1] + v[k + 1]]); }
  return o;
}

/* un montículo binario de nodos, ordenado por (costo, orden de descubrimiento). Es el mismo desempate del Dijkstra de
   antes, que entre los empatados tomaba el primero de su conjunto, es decir, el primero que se descubrió */
class Monticulo {
  constructor(capacidad = 64) {
    this.n = 0;
    this.costo = new Float64Array(capacidad); this.orden = new Float64Array(capacidad); this.nodo = new Int32Array(capacidad);
  }
  get tamano() { return this.n; }
  _crecer() {
    const c = new Float64Array(this.costo.length * 2), o = new Float64Array(c.length), n = new Int32Array(c.length);
    c.set(this.costo); o.set(this.orden); n.set(this.nodo);
    this.costo = c; this.orden = o; this.nodo = n;
  }
  /* se mueve un hueco en vez de intercambiar: cada paso copia una entrada, no tres */
  poner(costo, orden, nodo) {
    if (this.n === this.nodo.length) this._crecer();
    const C = this.costo, O = this.orden, N = this.nodo;
    let i = this.n++;
    while (i > 0) {
      const j = (i - 1) >> 1;
      if (!(costo < C[j] || (costo === C[j] && orden < O[j]))) break;
      C[i] = C[j]; O[i] = O[j]; N[i] = N[j]; i = j;
    }
    C[i] = costo; O[i] = orden; N[i] = nodo;
  }
  /** Saca el primero: su nodo queda en `this.nodoSacado` y su costo en `this.costoSacado`. */
  sacar() {
    const C = this.costo, O = this.orden, N = this.nodo;
    this.costoSacado = C[0]; this.nodoSacado = N[0];
    const n = --this.n;
    if (!n) return;
    const costo = C[n], orden = O[n], nodo = N[n];
    let i = 0;
    for (;;) {
      let h = 2 * i + 1;
      if (h >= n) break;
      if (h + 1 < n && (C[h + 1] < C[h] || (C[h + 1] === C[h] && O[h + 1] < O[h]))) h++;
      if (!(C[h] < costo || (C[h] === costo && O[h] < orden))) break;
      C[i] = C[h]; O[i] = O[h]; N[i] = N[h]; i = h;
    }
    C[i] = costo; O[i] = orden; N[i] = nodo;
  }
}

/** La red del GPS. */
export class RedGPS {
  /** @param sectores los sectores (o pedazos de ellos) con `tramos` y `hitos`, como los deja sector-formato.js. */
  constructor(sectores) {
    this.tramos = []; this.hitos = [];
    const ids = new Set(), hitos = new Set(), nodos = new Map();
    this._nodos = nodos; this._aristas = []; this._ady = [];
    const nodo = id => { let n = nodos.get(id); if (n === undefined) { n = nodos.size; nodos.set(id, n); this._ady.push([]); } return n; };
    const unir = (a, b, p, tramo, contra) => {
      const k = this._aristas.length;
      this._aristas.push({ b: nodo(b), p, L: largo(p), tramo, contra });
      this._ady[nodo(a)].push(k);
    };
    for (const s of sectores || []) {
      for (const h of s.hitos || []) if (h.posicion && h.nombre && !hitos.has(h.id)) { hitos.add(h.id); this.hitos.push({ id: h.id, nombre: h.nombre, p: h.posicion }); }
      for (const t of s.tramos || []) {
        if (t.red !== 'vial' || ids.has(t.id) || !t.desde || !t.hasta || !Array.isArray(t.puntos) || t.puntos.length < 2) continue;
        ids.add(t.id); this.tramos.push(t);
        unir(t.desde, t.hasta, t.puntos, t, false);
        /* de vuelta: en una de sentido único queda marcada «contra», y solo la usa quien va a pie */
        unir(t.hasta, t.desde, [...t.puntos].reverse(), t, unico(t));
      }
    }
    /* la red en arreglos planos, lo que recorre cada ruta: las aristas de cada nodo, en el orden en que se unieron */
    const N = this._ady.length, E = this._aristas.length, tipos = new Map();
    const inicio = new Int32Array(N + 1), lista = new Int32Array(E);
    for (let n = 0; n < N; n++) inicio[n + 1] = inicio[n] + this._ady[n].length;
    for (let n = 0; n < N; n++) lista.set(this._ady[n], inicio[n]);
    const B = new Int32Array(E), L = new Float64Array(E), contra = new Uint8Array(E), tipo = new Int32Array(E);
    this._aristas.forEach((e, k) => {
      B[k] = e.b; L[k] = e.L; contra[k] = e.contra ? 1 : 0;
      if (!tipos.has(e.tramo.tipo)) tipos.set(e.tramo.tipo, tipos.size);
      tipo[k] = tipos.get(e.tramo.tipo);
    });
    this._red = { N, inicio, lista, B, L, contra, tipo, tipos };
    this._ady = null; this._rejilla = null; this._buf = null;
  }

  /* lo que usa cada ruta, guardado entre una y otra: al terminar se limpia solo lo que se tocó */
  _buferes() {
    const N = this._red.N;
    if (!this._buf) this._buf = { g: new Float64Array(N).fill(Infinity), orden: new Float64Array(N), antes: new Int32Array(N), camino: new Int32Array(N), asentado: new Uint8Array(N), tocados: new Int32Array(N), q: new Monticulo(1024) };
    return this._buf;
  }

  /** La red desde el archivo compacto red-gps.json ({ tipos, vias: [desde, hasta, nivel, ancho_m, tipo, x0, z0, …], hitos }). */
  static desdeArchivo(datos) {
    const tipos = datos?.tipos || [];
    return new RedGPS([{
      hitos: (datos?.hitos || []).map(([id, nombre, x, z]) => ({ id, nombre, posicion: [x, z] })),
      tramos: (datos?.vias || []).map((v, i) => ({ id: 'g' + i, desde: 'n' + v[0], hasta: 'n' + v[1], nivel: v[2], ancho_m: v[3], tipo: tipos[v[4]], red: 'vial', puntos: puntosCompactos(v, 5) }))
    }]);
  }

  /* la rejilla de cerca(): cada segmento queda en las celdas que toca su caja */
  _armarRejilla() {
    const celdas = new Map(), tramo = [], indice = [];
    let i0 = Infinity, i1 = -Infinity, j0 = Infinity, j1 = -Infinity;
    this.tramos.forEach((t, ti) => {
      for (let si = 0; si < t.puntos.length - 1; si++) {
        const a = t.puntos[si], b = t.puntos[si + 1], s = tramo.length;
        tramo.push(ti); indice.push(si);
        const ia = Math.floor(Math.min(a[0], b[0]) / CELDA), ib = Math.floor(Math.max(a[0], b[0]) / CELDA);
        const ja = Math.floor(Math.min(a[1], b[1]) / CELDA), jb = Math.floor(Math.max(a[1], b[1]) / CELDA);
        if (![ia, ib, ja, jb].every(Number.isFinite)) continue;
        i0 = Math.min(i0, ia); i1 = Math.max(i1, ib); j0 = Math.min(j0, ja); j1 = Math.max(j1, jb);
        for (let i = ia; i <= ib; i++) for (let j = ja; j <= jb; j++) {
          const k = clave(i, j), lista = celdas.get(k);
          if (lista) lista.push(s); else celdas.set(k, [s]);
        }
      }
    });
    this._rejilla = { celdas, tramo, indice, i0, i1, j0, j1 };
  }

  /** El punto de la red más cercano a p: { q, t, m, i (el segmento), tramo } o null. `sirve(tramo)` filtra las vías.
      Da lo mismo que recorrer todas las vías: si dos quedan a la misma distancia, gana la primera. */
  cerca(p, sirve = null) {
    if (!this._rejilla) this._armarRejilla();
    const R = this._rejilla;
    if (!Number.isFinite(R.i0) || !Number.isFinite(p?.[0]) || !Number.isFinite(p?.[1])) return null;
    const ci = Math.floor(p[0] / CELDA), cj = Math.floor(p[1] / CELDA);
    const ultimo = Math.max(Math.abs(ci - R.i0), Math.abs(ci - R.i1), Math.abs(cj - R.j0), Math.abs(cj - R.j1));
    let m = null, mt = -1, mi = -1;
    const mirar = (i, j) => {
      const lista = R.celdas.get(clave(i, j));
      if (!lista) return;
      for (const s of lista) {
        const ti = R.tramo[s], si = R.indice[s], t = this.tramos[ti];
        if (sirve && !sirve(t)) continue;
        const r = proyectar(p, t.puntos[si], t.puntos[si + 1]);
        if (!m || r.m < m.m || (r.m === m.m && (ti < mt || (ti === mt && si < mi)))) { m = r; mt = ti; mi = si; }
      }
    };
    for (let k = 0; k <= ultimo; k++) {
      /* el anillo k, sin salirse de la caja de la red: las filas de arriba y de abajo enteras, y de las de en medio, solo
         sus dos puntas */
      for (let i = Math.max(ci - k, R.i0), ib = Math.min(ci + k, R.i1); i <= ib; i++) {
        if (i === ci - k || i === ci + k) {
          for (let j = Math.max(cj - k, R.j0), jb = Math.min(cj + k, R.j1); j <= jb; j++) mirar(i, j);
        } else {
          if (cj - k >= R.j0 && cj - k <= R.j1) mirar(i, cj - k);
          if (cj + k >= R.j0 && cj + k <= R.j1) mirar(i, cj + k);
        }
      }
      /* lo que falta queda en el anillo k + 1 o más allá, a k celdas o más: si ya hay algo más cerca, no hay que seguir */
      if (m && m.m < k * CELDA) break;
    }
    return m ? { ...m, i: mi, tramo: this.tramos[mt] } : null;
  }

  /** La ruta más corta de a a b: { puntos, metros, acceso_inicio, acceso_destino, destino } o null si no hay camino. */
  ruta(a, b, { aPie = false, sinTipos = null, accesoMax = 80 } = {}) {
    let fuera = sinTipos ? new Set(sinTipos) : null;
    if (fuera && !fuera.size) fuera = null;
    const sirve = fuera ? t => !fuera.has(t.tipo) : null;
    const A = this.cerca(a, sirve), B = this.cerca(b, sirve);
    this.ultima = { asentados: 0 };
    if (!A || !B || A.m > accesoMax || B.m > accesoMax) return null;
    const uno = t => !aPie && unico(t);
    const ta = A.tramo, tb = B.tramo;
    const salida = [{ b: ta.hasta, p: [A.q, ...ta.puntos.slice(A.i + 1)] }];
    if (!uno(ta)) salida.push({ b: ta.desde, p: [A.q, ...ta.puntos.slice(0, A.i + 1).reverse()] });
    const llegada = [{ b: tb.desde, p: [...tb.puntos.slice(0, B.i + 1), B.q] }];
    if (!uno(tb)) llegada.push({ b: tb.hasta, p: [...tb.puntos.slice(B.i + 1).reverse(), B.q] });
    let mejor = null;
    if (ta.id === tb.id) {
      const x = A.i + A.t, y = B.i + B.t;
      if (x <= y) mejor = [A.q, ...ta.puntos.slice(A.i + 1, B.i + 1), B.q];
      else if (!uno(ta)) mejor = [B.q, ...ta.puntos.slice(B.i + 1, A.i + 1), A.q].reverse();
    }
    /* Dijkstra desde las dos salidas. `cota` es el largo de la mejor llegada que ya se conoce: lo que se saque del montículo
       con un costo mayor ya no puede mejorarla, y ahí se para. Todo nodo que se alcanza con un costo menor o igual sí se
       asienta, con el mismo costo y el mismo nodo anterior que en el Dijkstra completo: la ruta sale idéntica */
    const { inicio, lista, B: hacia, L: largos, contra, tipo, tipos } = this._red;
    const { g, orden, antes, camino, asentado, tocados, q } = this._buferes();
    let fueraTipo = null;
    if (fuera) { fueraTipo = new Uint8Array(tipos.size); for (const [t, i] of tipos) if (fuera.has(t)) fueraTipo[i] = 1; }
    const meta = new Map();                                    // nodo de llegada → largo de su último pedazo
    for (const e of llegada) { const n = this._nodos.get(e.b); if (n !== undefined) meta.set(n, Math.min(meta.get(n) ?? Infinity, largo(e.p))); }
    let descubiertos = 0, cota = mejor ? largo(mejor) : Infinity;
    try {
      salida.forEach((e, s) => {
        const n = this._nodos.get(e.b), L = largo(e.p);
        if (n === undefined || !(L < g[n])) return;
        if (g[n] === Infinity) { orden[n] = descubiertos; tocados[descubiertos++] = n; }
        g[n] = L; antes[n] = -1; camino[n] = -1 - s; q.poner(L, orden[n], n);
      });
      while (q.tamano) {
        q.sacar();
        const costo = q.costoSacado, u = q.nodoSacado;
        if (asentado[u] || costo !== g[u]) continue;         // una entrada vieja: ese nodo ya bajó de costo
        if (costo > cota) break;
        asentado[u] = 1; this.ultima.asentados++;
        if (meta.has(u)) cota = Math.min(cota, costo + meta.get(u));
        for (let x = inicio[u], fin = inicio[u + 1]; x < fin; x++) {
          const k = lista[x];
          if ((contra[k] && !aPie) || (fueraTipo && fueraTipo[tipo[k]])) continue;
          const v = hacia[k], L = costo + largos[k];
          if (L < g[v]) {
            if (g[v] === Infinity) { orden[v] = descubiertos; tocados[descubiertos++] = v; }
            g[v] = L; antes[v] = u; camino[v] = k; q.poner(L, orden[v], v);
          }
        }
      }
      for (const e of llegada) {
        const n = this._nodos.get(e.b);
        if (n === undefined || g[n] === Infinity || g[n] + largo(e.p) >= (mejor ? largo(mejor) : Infinity)) continue;
        const partes = [e.p];
        for (let u = n; u !== -1; u = antes[u]) partes.unshift(camino[u] >= 0 ? this._aristas[camino[u]].p : salida[-1 - camino[u]].p);
        mejor = partes.flat();
      }
    } finally {
      for (let i = 0; i < descubiertos; i++) { const n = tocados[i]; g[n] = Infinity; asentado[n] = 0; }
      q.n = 0;
    }
    if (!mejor) return null;
    const puntos = mejor.filter((p, i) => !i || d(p, mejor[i - 1]) > 0.001);
    return { puntos, metros: largo(puntos), acceso_inicio: A.m, acceso_destino: B.m, destino: B.q };
  }
}

/** Dónde va p en la ruta r: { desvio, restante, avance, proximo, indice (el segmento), q (el punto en la ruta) }.
    `anterior` es el avance de la vez pasada: entre dos pasos casi iguales gana el que sigue de él. */
export function progreso(r, p, anterior = null) {
  if (!r || r.puntos.length < 2) return { restante: 0, avance: 0, desvio: r ? d(p, r.destino) : Infinity, proximo: r?.destino, indice: 0, q: r?.destino };
  let m = null, ac = 0;
  for (let i = 0; i < r.puntos.length - 1; i++) {
    const a = r.puntos[i], b = r.puntos[i + 1], v = proyectar(p, a, b), L = d(a, b), avance = ac + v.t * L;
    /* solo se desempatan los pasos prácticamente iguales, por continuidad; una desviación real no se esconde */
    if (!m || v.m < m.desvio - 0.25 || (Math.abs(v.m - m.desvio) <= 0.25 && Number.isFinite(anterior) && Math.abs(avance - anterior) < Math.abs(m.avance - anterior)))
      m = { desvio: v.m, restante: Math.max(0, r.metros - avance), avance, proximo: b, indice: i, q: v.q };
    ac += L;
  }
  return m;
}

const angulo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
const diferencia = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** Lo que dice el GPS: { tipo ('recto', 'derecha', 'izquierda', 'retorno', 'acceso', 'llegada' o 'sin-ruta'), texto, metros }. */
export function instruccion(r, p, rumbo, g = progreso(r, p)) {
  if (!r || !g.q) return { tipo: 'sin-ruta', texto: 'Sin ruta', metros: 0 };
  if (g.restante <= 8 && d(p, r.destino) <= 8) return { tipo: 'llegada', texto: 'Llegaste al acceso', metros: 0 };
  const dif = diferencia(angulo(p, g.q), rumbo);
  if (g.desvio > 12) return { tipo: 'acceso', texto: Math.abs(dif) > 2.3 ? 'Da la vuelta hacia la ruta' : dif > 0.55 ? 'Acércate por la derecha' : dif < -0.55 ? 'Acércate por la izquierda' : 'Acércate a la ruta', metros: Math.round(g.desvio) };
  const pts = r.puntos; let acum = 0, desde = g.q;
  /* se busca adelante un cambio de rumbo de verdad, no cada vértice de una curva suave */
  for (let i = g.indice; i < pts.length - 1; i++) {
    const b = pts[i + 1]; acum += d(desde, b); desde = b;
    if (i + 2 >= pts.length) break;
    const antes = pts[Math.max(g.indice, i - 1)], despues = pts[Math.min(pts.length - 1, i + 3)];
    if (d(antes, b) < 0.01 || d(b, despues) < 0.01) continue;
    const delta = diferencia(angulo(b, despues), angulo(antes, b));
    if (Math.abs(delta) > 0.65) {
      const tipo = Math.abs(delta) > 2.5 ? 'retorno' : delta > 0 ? 'derecha' : 'izquierda';
      const giro = tipo === 'retorno' ? 'Da la vuelta' : tipo === 'derecha' ? 'Gira a la derecha' : 'Gira a la izquierda';
      return { tipo, metros: Math.round(acum), texto: acum < 15 ? giro : 'En ' + Math.round(acum) + ' m, ' + giro.toLowerCase() };
    }
    if (acum > 160) break;
  }
  return { tipo: 'recto', texto: g.restante < 30 ? 'Acceso al destino cerca' : 'Sigue por la ruta', metros: Math.round(g.restante) };
}

/** Lo que falta de la ruta, desde donde va el jugador. */
export function rutaRestante(r, g) { return r && g?.q ? [g.q, ...r.puntos.slice(g.indice + 1)] : r?.puntos || []; }

/** El punto de la ruta `metros` más adelante de donde va el jugador (g = progreso(r, p)), para una flecha que apunte por
    la ruta y no al destino en línea recta. */
export function puntoAdelante(r, g, metros = 35) {
  if (!r || r.puntos.length < 2 || !g?.q) return r?.destino || null;
  let resto = Math.max(0, metros), a = g.q;
  for (let i = g.indice + 1; i < r.puntos.length; i++) {
    const b = r.puntos[i], l = d(a, b);
    if (l >= resto) { const u = l > 0 ? resto / l : 0; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    resto -= l; a = b;
  }
  return r.puntos[r.puntos.length - 1];
}

/** En Manhattan una cuadra de norte a sur mide unos 80 m: veinte calles son una milla. */
export const CUADRA_M = 80;

/** La distancia dicha como en la calle: «a 12 cuadras», «a 1 cuadra» o «a 60 m». */
export function enCuadras(m, cuadra = CUADRA_M) {
  if (!Number.isFinite(m)) return '';
  if (m < cuadra * 0.75) return `a ${Math.max(5, Math.round(m / 5) * 5)} m`;
  const c = Math.max(1, Math.round(m / cuadra));
  return c === 1 ? 'a 1 cuadra' : `a ${c} cuadras`;
}
