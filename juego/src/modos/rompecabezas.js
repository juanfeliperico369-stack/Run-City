/* Run City · los rompecabezas de los juegos originales (7‑dic, Claude B). El autor: «necesito que los modos de juego del primer
   videojuego de EnCicla y El Metro sean los mismos en las versiones 3D».
   Las reglas son las del original, traídas a un módulo puro (sin DOM ni Three.js: se prueba en Node). Se juegan en un panel
   encima del valle (modos/panel-rompecabezas.js), con el anfitrión de los oficios (modos/oficios.js).
   - Conexiones: el Circuito LED de EnCicla (MGLoop, BicicletasUno/src/js/45-mg2.js: gira las piezas hasta que no quede ninguna
     punta suelta) y «Arma el cable» de El Metro (MetroZero/src/js/50-cable.js: lo mismo en la ladera, con casas en las casillas
     vacías, torres donde se cruzan dos cables y las cabinas que ruedan al cerrar la línea).
   - Espejos: el Tótem Óptico de EnCicla (MGLaser): gira los espejos para llevar el rayo de la antena al receptor.
   - Semaforero: el de EnCicla (MGTraffix): el semáforo está dañado y se dirige el cruce a mano.
   - Desvíos: el Despacho de EnCicla (MGRutas, cada pieza a la bahía de su color), su Maquinista Línea A (cada tren al andén de
     su color) y el Reparto de los alimentadores de El Metro (MetroZero/src/js/40-rieles.js: cada estación pide un color; con 3
     buses de ese color sale el tren y pide otro).
   - Laberinto de Moravia (MGLaberinto): la bola rueda hasta chocar; se llega a la flor.
   - Metroplús de El Metro (MetroZero/src/js/45-metroplus.js): los cruces con semáforo de la avenida, el carril exclusivo con sus
     estaciones, las motos que se cuelan en amarillo, los choques y los trancones.
   - El Turno Roguelite de EnCicla (MGRoguelite, 99n-controles-liberado.js): rondas encadenadas con una sola vida y una de tres
     mejoras entre ronda y ronda.
   Cada juego es una «etapa». TurnoRompecabezas las encadena en un turno (los niveles del original, uno tras otro) con el
   contrato de los oficios en panel: accion(ev) y paso(dt) devuelven lo que pasó ({ tipo }), vista() es lo que pinta el panel,
   metas(), escalar(k) para «Sin prisa» y terminar(motivo) con las hojas, las metas y cumplio. */
import { azarCon } from './sala-control.js';

const rng = azar => ({ f: azar, i: (a, b) => a + Math.floor(azar() * (b - a + 1)), pick: L => L[Math.floor(azar() * L.length)], rango: (a, b) => a + azar() * (b - a) });
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* las piezas: una máscara de 4 bits con los lados que tienen cable (N = 1, E = 2, S = 4, O = 8); girar es correr los bits */
export const rotM = m => ((m << 1) | (m >> 3)) & 15;
export const DIRS4 = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];   // dx, dy, el bit propio y el del vecino
/* cuántos giros le faltan a una pieza para quedar como en la solución */
const giros = (m, s) => { let q = m, c = 0; while (q !== s && c < 4) { q = rotM(q); c++; } return c % 4; };
/* el cursor del teclado: a la casilla vecina, sin salirse */
const vecina = (i, d, W, H) => { const x = i % W + DIRS4[d][0], y = ((i / W) | 0) + DIRS4[d][1]; return x >= 0 && y >= 0 && x < W && y < H ? y * W + x : i; };

/* ---------- CONEXIONES: el Circuito LED (toda la cuadrícula) y Arma el cable (una parte de la ladera, con torres) ---------- */
export class Conexiones {
  constructor({ azar, W = 4, H = W, densidad = 1, lazos = 0, limite_s = 0, tema = 'circuito' } = {}) {
    const R = rng(azar), n = W * H, sol = new Array(n).fill(0), en = new Array(n).fill(false);
    this.tipo = 'conexiones'; this.tema = tema; this.W = W; this.H = H; this.tam = { w: W, h: H };
    const vecinos = i => { const x = i % W, y = (i / W) | 0, out = []; for (const [dx, dy, b, nb] of DIRS4) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) out.push([ny * W + nx, b, nb]); } return out; };
    const ini = R.i(0, n - 1); en[ini] = true;
    if (densidad >= 1) {   // el Circuito: un árbol que cubre toda la cuadrícula, a pasillos largos (en profundidad): siempre tiene solución
      const pila = [ini];
      while (pila.length) { const c = pila[pila.length - 1], op = vecinos(c).filter(([j]) => !en[j]); if (!op.length) { pila.pop(); continue; } const [j, b, nb] = R.pick(op); sol[c] |= b; sol[j] |= nb; en[j] = true; pila.push(j); }
    } else {   // el cable: un árbol que crece a ramas hasta cubrir una parte de la ladera; en el resto quedan las casas
      const frente = vecinos(ini).map(v => [ini, ...v]); let cuenta = 1;
      while (frente.length && cuenta < n * densidad) { const [a, j, b, nb] = frente.splice(R.i(0, frente.length - 1), 1)[0]; if (en[j]) continue; en[j] = true; cuenta++; sol[a] |= b; sol[j] |= nb; for (const v of vecinos(j)) if (!en[v[0]]) frente.push([j, ...v]); }
    }
    /* algunos lazos: dos cables que se juntan en una torre (en el cable, más entre más largo el tramo) */
    if (lazos > 0) for (let i = 0; i < n; i++) { if (!en[i]) continue; for (const [j, b, nb] of vecinos(i)) if ((b === 2 || b === 4) && en[j] && !(sol[i] & b) && R.f() < lazos) { sol[i] |= b; sol[j] |= nb; } }
    this.sol = sol;
    this.m = sol.map(v => { if (!v || v === 15) return v; let r = v; for (let k = R.i(densidad >= 1 ? 1 : 0, 3); k > 0; k--) r = rotM(r); return r; });
    if (this.resuelto()) { const i = sol.findIndex(v => v && v !== 15); if (i >= 0) this.m[i] = rotM(this.m[i]); }
    this.ideal = this.m.reduce((s, v, i) => s + giros(v, sol[i]), 0);
    /* de dónde sale la corriente (o la línea): una punta */
    this.fuente = sol.findIndex(v => v === 1 || v === 2 || v === 4 || v === 8); if (this.fuente < 0) this.fuente = ini;
    this.giros = 0; this.t = 0; this.limite = limite_s; this.ganado = false; this.done = false; this.fin = 0;
    this.gira = new Array(n).fill(0); this.cursor = Math.max(0, this.m.findIndex(v => v && v !== 15));
  }
  resuelto() {
    const { W, H, m } = this;
    for (let i = 0; i < m.length; i++) { const v = m[i]; if (!v) continue; const x = i % W, y = (i / W) | 0; for (const [dx, dy, b, nb] of DIRS4) if (v & b) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || !(m[ny * W + nx] & nb)) return false; } }
    return true;
  }
  /* las casillas a las que ya llega la corriente desde la fuente (el panel las pinta encendidas) */
  conectadas() {
    const { W, H, m } = this, on = new Array(m.length).fill(false), q = [this.fuente]; on[this.fuente] = true;
    while (q.length) { const i = q.pop(), x = i % W, y = (i / W) | 0; for (const [dx, dy, b, nb] of DIRS4) { const nx = x + dx, ny = y + dy; if (!(m[i] & b) || nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (!on[j] && (m[j] & nb)) { on[j] = true; q.push(j); } } }
    return on;
  }
  girar(i) {
    if (this.ganado || this.done || !(i >= 0 && i < this.m.length)) return null;
    const v = this.m[i]; this.cursor = i; if (!v || v === 15) return null;   // la casa y la torre de cuatro cables no giran
    this.m[i] = rotM(v); this.gira[i] = 1; this.giros++;
    if (this.resuelto()) { this.ganado = true; this.fin = this.tema === 'cable' ? 1.6 : 0.9; return { tipo: 'resuelto' }; }
    return { tipo: 'giro' };
  }
  tocar(x, y) { const gx = Math.floor(x), gy = Math.floor(y); return gx < 0 || gy < 0 || gx >= this.W || gy >= this.H ? null : this.girar(gy * this.W + gx); }
  mover(d) { this.cursor = vecina(this.cursor, d, this.W, this.H); return null; }
  activar() { return this.girar(this.cursor); }
  escalar(k) { if (this.limite) this.limite = this.t + (this.limite - this.t) * k; }
  paso(dt) {
    this.t += dt; for (let i = 0; i < this.gira.length; i++) if (this.gira[i] > 0) this.gira[i] = Math.max(0, this.gira[i] - dt * 6);
    if (this.ganado) { if ((this.fin -= dt) <= 0) this.done = true; return null; }
    if (this.limite && this.t >= this.limite) { this.done = true; return { tipo: 'tiempo' }; }
    return null;
  }
  get restante() { return this.limite ? Math.max(0, this.limite - this.t) : null; }
  fallo() { return this.done && !this.ganado; }
  puntos() { return this.ganado ? Math.max(6, 30 - Math.max(0, this.giros - this.ideal)) : 0; }
  /* el electricista de prueba: gira hacia la solución */
  bot() { if (this.ganado) return null; for (let i = 0; i < this.m.length; i++) if (this.m[i] && this.m[i] !== 15 && this.m[i] !== this.sol[i]) return this.girar(i); return null; }
}

/* ---------- ESPEJOS: el Tótem Óptico. El rayo sale de la antena (a la izquierda) y debe llegar al receptor ---------- */
export class Espejos {
  constructor({ azar, n = 5, vueltas = 3, limite_s = 0 } = {}) {
    const R = rng(azar); this.tipo = 'espejos'; this.n = n; this.tam = { w: n + 1, h: n };   // la primera columna es la de la antena
    let ok = false;
    for (let v = vueltas; v >= 1 && !ok; v--) for (let k = 0; k < 400 && !ok; k++) ok = this._gen(R, v);
    this.giros = 0; this.t = 0; this.limite = limite_s; this.ganado = false; this.done = !ok; this.fin = 0;
    this.ideal = ok ? this.camino.filter(i => this.celda[i] !== this.sol[i]).length : 0;
    this.cursor = ok ? Math.max(0, this.celda.findIndex(c => c === 1 || c === 2)) : 0;
  }
  /* 0 vacío, 1 «/», 2 «\», 3 bloque. Se traza un camino con `vueltas` espejos; luego se ponen señuelos y se desordena */
  _gen(R, vueltas) {
    const n = this.n, cell = new Array(n * n).fill(0); let x = 0, y = R.i(0, n - 1), d = 1; const sy = y, usadas = new Set([y * n]), camino = [];
    const avanzar = pasos => { for (let s = 0; s < pasos; s++) { x += DIRS4[d][0]; y += DIRS4[d][1]; if (x < 0 || y < 0 || x >= n || y >= n || usadas.has(y * n + x)) return false; usadas.add(y * n + x); } return true; };
    for (let t = 0; t < vueltas; t++) {
      if (!avanzar(R.i(1, 2))) return false;
      const nd = R.f() < 0.5 ? (d + 1) % 4 : (d + 3) % 4;
      const barra = (d === 1 && nd === 0) || (d === 0 && nd === 1) || (d === 3 && nd === 2) || (d === 2 && nd === 3);   // «/»: E↔N y O↔S
      cell[y * n + x] = barra ? 1 : 2; camino.push(y * n + x); d = nd;
    }
    if (!avanzar(2)) return false;
    this.sy = sy; this.tx = x; this.ty = y; this.sol = cell.slice(); this.camino = camino;
    for (let k = 0; k < 3; k++) { const c = R.i(0, n * n - 1); if (!usadas.has(c)) cell[c] = R.f() < 0.7 ? R.i(1, 2) : 3; }
    for (const c of camino) if (R.f() < 0.8) cell[c] = cell[c] === 1 ? 2 : 1;
    this.celda = cell;
    if (this.traza().llega) { const c = camino[0]; cell[c] = cell[c] === 1 ? 2 : 1; }
    return true;
  }
  /* el recorrido del rayo, casilla por casilla (para pintarlo) y si llega al receptor */
  traza() {
    const n = this.n, pts = [[-1, this.sy]]; let x = 0, y = this.sy, d = 1, llega = false;
    for (let k = 0; k < 60; k++) {
      if (x < 0 || y < 0 || x >= n || y >= n) break; pts.push([x, y]);
      if (x === this.tx && y === this.ty) { llega = true; break; }
      const c = this.celda[y * n + x]; if (c === 3) break;
      if (c === 1) d = [1, 0, 3, 2][d]; else if (c === 2) d = [3, 2, 1, 0][d];
      x += DIRS4[d][0]; y += DIRS4[d][1];
    }
    if (!llega) pts.push([x, y]);
    return { pts, llega };
  }
  voltear(i) {
    if (this.ganado || this.done || !(i >= 0 && i < this.celda.length)) return null;
    this.cursor = i; const c = this.celda[i]; if (c !== 1 && c !== 2) return null;
    this.celda[i] = c === 1 ? 2 : 1; this.giros++;
    if (this.traza().llega) { this.ganado = true; this.fin = 0.9; return { tipo: 'resuelto' }; }
    return { tipo: 'giro' };
  }
  tocar(x, y) { const gx = Math.floor(x) - 1, gy = Math.floor(y); return gx < 0 || gy < 0 || gx >= this.n || gy >= this.n ? null : this.voltear(gy * this.n + gx); }
  mover(d) { this.cursor = vecina(this.cursor, d, this.n, this.n); return null; }
  activar() { return this.voltear(this.cursor); }
  escalar(k) { if (this.limite) this.limite = this.t + (this.limite - this.t) * k; }
  paso(dt) {
    this.t += dt;
    if (this.ganado) { if ((this.fin -= dt) <= 0) this.done = true; return null; }
    if (this.limite && this.t >= this.limite) { this.done = true; return { tipo: 'tiempo' }; }
    return null;
  }
  get restante() { return this.limite ? Math.max(0, this.limite - this.t) : null; }
  fallo() { return this.done && !this.ganado; }
  puntos() { return this.ganado ? 20 : 0; }
  bot() { if (this.ganado || this.done) return null; for (const i of this.camino) if (this.celda[i] !== this.sol[i]) return this.voltear(i); return null; }
}

/* ---------- SEMAFORERO: el semáforo del cruce está dañado; cada calle se dirige a mano (PARE o SIGA) ----------
   El cruce está en el centro de un campo de 200 × 200. Llegan desde el norte (0), el sur (1), el oriente (2) y el occidente (3),
   y se maneja por la derecha. Dos que se encuentran en el cruce desde ejes distintos chocan */
export class Semaforero {
  constructor({ azar, dur_s = 30, meta = 12 } = {}) {
    this.tipo = 'semaforero'; this.R = rng(azar); this.dur = dur_s; this.meta = meta; this.tam = { w: 200, h: 200 }; this.cx = 100; this.cy = 100;
    this.go = [true, true, false, false]; this.autos = []; this.sale = 0.6; this.pasaron = 0; this.choques = 0; this.t = 0; this.done = false; this.serie = 0; this.golpes = [];
  }
  pos(a, p) { const { cx, cy } = this; return a === 0 ? [cx - 4, -10 + p] : a === 1 ? [cx + 4, 210 - p] : a === 2 ? [210 - p, cy - 4] : [-10 + p, cy + 4]; }
  /* hasta dónde llega cada uno con el PARE (la línea antes del cruce) */
  pare(a) { return [this.cy - 11, 200 - this.cy - 11, 200 - this.cx - 11, this.cx - 11][a]; }
  enCaja(c) { const [x, y] = this.pos(c.a, c.p); return Math.abs(x - this.cx) < 13 && Math.abs(y - this.cy) < 13; }
  /* ya pasó la línea del PARE y todavía no sale del cruce (la caja empieza 8 unidades después de la línea y mide 26) */
  cruzando(c) { const s = this.pare(c.a); return c.p >= s - 0.5 && c.p < s + 36; }
  paso(dt) {
    if (this.done) return null; this.t += dt; let ev = null;
    if ((this.sale -= dt * (1 + this.t / this.dur)) <= 0) {
      this.sale = this.R.rango(0.7, 1.3); const a = this.R.i(0, 3);
      if (!this.autos.some(c => c.a === a && c.p < 18)) this.autos.push({ id: ++this.serie, a, p: 0, v: 0, color: this.R.i(0, 4), moto: this.R.f() < 0.25 });
    }
    for (const c of this.autos) {
      let v = 34; const s = this.pare(c.a);
      if (!this.go[c.a] && c.p < s && c.p > s - 6) v = 0;
      for (const o of this.autos) if (o !== c && o.a === c.a && o.p > c.p && o.p - c.p < 15) v = Math.min(v, o.v);
      c.v = v; c.p += v * dt;
    }
    const caja = this.autos.filter(c => this.enCaja(c));
    for (const c of caja) for (const o of caja) if (c !== o && (c.a < 2) !== (o.a < 2) && !c.muerto && !o.muerto) {
      const [ax, ay] = this.pos(c.a, c.p), [bx, by] = this.pos(o.a, o.p);
      if (Math.abs(ax - bx) < 7 && Math.abs(ay - by) < 7) { c.muerto = o.muerto = true; this.choques++; this.golpes.push({ x: (ax + bx) / 2, y: (ay + by) / 2, t: 1.2, texto: '¡Choque!' }); ev = { tipo: 'choque' }; }
    }
    this.autos = this.autos.filter(c => { if (c.muerto) return false; if (c.p > 220) { this.pasaron++; ev = ev || { tipo: 'paso' }; return false; } return true; });
    for (const g of this.golpes) g.t -= dt; this.golpes = this.golpes.filter(g => g.t > 0);
    if (this.t >= this.dur || this.pasaron >= this.meta) this.done = true;
    return ev;
  }
  /* eje 0: la calle (norte–sur); eje 1: la avenida (oriente–occidente) */
  alternar(eje) { const a = eje ? 2 : 0, v = !this.go[a]; this.go[a] = this.go[a + 1] = v; return { tipo: 'semaforo' }; }
  boton(k) { return k === 0 || k === 1 ? this.alternar(k) : null; }
  tocar(x, y) { const dx = Math.abs(x - this.cx), dy = Math.abs(y - this.cy); return this.alternar(dx < 14 ? 0 : dy < 14 ? 1 : dx < dy ? 0 : 1); }
  escalar(k) { this.dur = this.t + (this.dur - this.t) * k; }
  get restante() { return Math.max(0, this.dur - this.t); }
  fallo() { return this.choques >= 2; }
  puntos() { return this.pasaron * 3; }
  /* el agente de tránsito de prueba: un solo eje en SIGA; para cambiar, primero todo en PARE y espera a que el cruce quede libre.
     En el original solo miraba la caja del cruce, y el carro que ya había pasado la línea sin entrar todavía chocaba a veces:
     aquí espera también a ese */
  bot() {
    if (this._bs === 'libre') { if (!this.autos.some(c => this.cruzando(c))) { this.alternar(this._bsA); this._bs = null; } return null; }
    const ns = this.go[0]; if (!ns && !this.go[2]) { this.alternar(0); return null; }
    const espera = this.autos.filter(c => (c.a < 2) !== ns && c.v === 0).length, mios = this.autos.filter(c => (c.a < 2) === ns && !this.enCaja(c) && c.p < this.pare(c.a) + 2).length;
    if (espera >= 2 || (espera >= 1 && mios === 0)) { this.alternar(ns ? 0 : 1); this._bs = 'libre'; this._bsA = ns ? 1 : 0; }
    return null;
  }
}

/* ---------- DESVÍOS: la banda o la vía con dos cambios y tres salidas (campo de 200 × 150) ----------
   Recorrido: la entrada → el cambio 1 (arriba: la salida A; abajo: el cambio 2) → el cambio 2 (arriba: B; abajo: C). Cada cosa
   toma el cambio como esté cuando llega a él */
export const TEMAS_DESVIOS = Object.freeze({
  despacho: { cosas: ['Llantas', 'Cadenas', 'Sillines'], colores: ['#56c7ff', '#f08a4b', '#9bd341'], v: 20, cada: [2.2, 1.2], error: 'Bahía equivocada' },
  metro: { cosas: ['Azul', 'Amarilla', 'Roja'], colores: ['#56c7ff', '#ffc93c', '#ff6b5a'], v: 26, cada: [3, 1.2], error: 'Andén equivocado' },
  /* los buses de los barrios, con los colores de las rutas alimentadoras */
  reparto: { cosas: ['Verde', 'Naranja', 'Azul', 'Morada'], colores: ['#2f9b57', '#f08a1c', '#1f63ad', '#8e5bd0'], v: 22, cada: [2.6, 1.3], error: 'Estación equivocada' }
});
export const FORMAS = ['●', '▲', '■', '◆'];   // la forma va con el color: se distingue sin ver los colores (F7, A‑4)
export class Desvios {
  constructor({ azar, tema = 'despacho', dur_s = 40, meta = 0, vidas = 0, cupo = 3, colores = 3 } = {}) {
    this.tipo = 'desvios'; this.meta = meta; this.tema = tema; this.T = TEMAS_DESVIOS[tema] || TEMAS_DESVIOS.despacho; this.R = rng(azar); this.dur = dur_s; this.tam = { w: 200, h: 150 };
    this.g = { x0: 8, xj1: 76, xj2: 124, xe: 178, ym: 78, dy: 34, yA: 44, yB: 78, yC: 112 };
    this.sw = [0, 0]; this.cosas = []; this.sale = 0.5; this.ok = 0; this.errores = 0; this.combo = 0; this.mejor = 0; this.t = 0; this.done = false; this.serie = 0; this.golpes = []; this.puntaje = 0; this.sinDestino = 0;
    this.reparto = tema === 'reparto'; this.vidas = vidas; this.cupo = cupo; this.ncol = clamp(colores, 2, this.T.colores.length);
    if (this.reparto) { this.pide = [0, 1, 2].map(k => k % this.ncol); this.llenas = [0, 0, 0]; this.trenes = 0; }
  }
  /* el recorrido hecho de tramos rectos, y dónde va cada cosa (fin: llegó a su salida) */
  _tramos(it) {
    const g = this.g, T = [[g.x0, g.ym, g.xj1, g.ym]];
    if (it.r1 === 0) T.push([g.xj1, g.ym, g.xj1 + 10, g.yA], [g.xj1 + 10, g.yA, g.xe, g.yA]);
    else if (it.r1 === 1) { T.push([g.xj1, g.ym, g.xj2, g.ym]); if (it.r2 === 0) T.push([g.xj2, g.ym, g.xj2 + 10, g.yB], [g.xj2 + 10, g.yB, g.xe, g.yB]); else if (it.r2 === 1) T.push([g.xj2, g.ym, g.xj2 + 10, g.yC], [g.xj2 + 10, g.yC, g.xe, g.yC]); }
    return T;
  }
  pos(it, s = it.s) {
    let d = s; const T = this._tramos(it);
    for (const [ax, ay, bx, by] of T) { const l = Math.hypot(bx - ax, by - ay); if (d <= l) return { x: ax + (bx - ax) * d / l, y: ay + (by - ay) * d / l, fin: false }; d -= l; }
    const u = T[T.length - 1]; return { x: u[2], y: u[3], fin: it.r1 !== undefined && (it.r1 === 0 || it.r2 !== undefined) };
  }
  paso(dt) {
    if (this.done) return null; this.t += dt; let ev = null;
    const g = this.g, prog = clamp(this.t / this.dur, 0, 1), v = this.T.v + 16 * prog;
    if ((this.sale -= dt) <= 0) { this.sale = lerp(this.T.cada[0], this.T.cada[1], prog); this.cosas.push({ id: ++this.serie, k: this.reparto ? this.R.pick(this.pide) : this.R.i(0, 2), s: 0 }); }
    for (const it of this.cosas) {
      it.s += v * dt;
      if (it.r1 === undefined && it.s >= g.xj1 - g.x0) { it.r1 = this.sw[0]; if (it.r1 === 0) this._decidir(it, 0); }
      if (it.r1 === 1 && it.r2 === undefined && it.s >= g.xj2 - g.x0) { it.r2 = this.sw[1]; this._decidir(it, 1 + it.r2); }
      const p = this.pos(it);
      if (p.fin) { it.fuera = true; ev = this._llegar(it, it.r1 === 0 ? 0 : it.r2 === 0 ? 1 : 2, p) || ev; }
    }
    this.cosas = this.cosas.filter(i => !i.fuera);
    for (const q of this.golpes) q.t -= dt; this.golpes = this.golpes.filter(q => q.t > 0);
    if (this.t >= this.dur || (this.reparto && this.vidas <= 0)) this.done = true;
    return ev;
  }
  /* el reparto se juzga cuando el bus pasa su último cambio: lo que pedía su estación en ese momento y si alguna lo pedía.
     En el original se juzgaba al llegar, y si la estación cambiaba de color mientras el bus iba en camino se perdía una vida
     sin culpa (licencia del 7‑dic, en PREGUNTAS‑PENDIENTES) */
  _decidir(it, salida) { if (this.reparto) { it.pedia = this.pide[salida]; it.justo = this.pide.includes(it.k); } }
  _llegar(it, salida, p) {
    const pedido = this.reparto ? (it.pedia ?? this.pide[salida]) : salida, bien = it.k === pedido;
    if (bien) {
      this.ok++; this.combo++; this.mejor = Math.max(this.mejor, this.combo); this.puntaje += 6 + Math.min(10, this.combo);
      /* el que llega para un tren que ya salió cuenta bien hecho, pero no llena el de otro color */
      if (this.reparto && pedido === this.pide[salida] && ++this.llenas[salida] >= this.cupo) {
        /* el tren sale lleno y la estación pide otro color */
        this.llenas[salida] = 0; this.trenes++; let c = this.pide[salida]; while (c === this.pide[salida]) c = this.R.i(0, this.ncol - 1); this.pide[salida] = c;
        this.golpes.push({ x: p.x - 14, y: p.y - 9, t: 1.2, texto: '🚆 ¡Sale el tren!', bien: true }); return { tipo: 'tren', salida };
      }
      this.golpes.push({ x: p.x - 6, y: p.y - 9, t: 1, texto: '+' + (this.combo > 1 ? ' ×' + this.combo : ''), bien: true });
      return { tipo: 'entrega', combo: this.combo };
    }
    this.combo = 0;
    /* como en el original: si ninguna estación pedía ese color, el bus no tenía destino y no cuesta vida (pero corta el combo) */
    if (this.reparto && !(it.justo ?? this.pide.includes(it.k))) { this.sinDestino++; this.golpes.push({ x: p.x - 22, y: p.y - 9, t: 1.2, texto: 'Sin destino', bien: false }); return { tipo: 'sinDestino' }; }
    this.errores++; if (this.reparto) this.vidas--;
    this.golpes.push({ x: p.x - 30, y: p.y - 9, t: 1.2, texto: this.T.error, bien: false });
    return { tipo: 'error' };
  }
  cambiar(k) { this.sw[k] ^= 1; return { tipo: 'aguja' }; }
  boton(k) { return k === 0 || k === 1 ? this.cambiar(k) : null; }
  tocar(x, y) { const g = this.g; if (Math.abs(y - g.ym) > 40) return null; const d1 = Math.abs(x - g.xj1), d2 = Math.abs(x - g.xj2); return Math.min(d1, d2) > 24 ? null : this.cambiar(d1 <= d2 ? 0 : 1); }
  escalar(k) { this.dur = this.t + (this.dur - this.t) * k; }
  get restante() { return Math.max(0, this.dur - this.t); }
  fallo() { return this.errores >= 3; }
  puntos() { return this.puntaje; }
  /* cómo debe estar cada cambio para que una cosa llegue a su salida */
  _salida(it) { return this.reparto ? Math.max(0, this.pide.indexOf(it.k)) : it.k; }
  necesita(it) { const s = this._salida(it); return s === 0 ? [0, null] : s === 1 ? [1, 0] : [1, 1]; }
  /* el despachador de prueba: pone cada cambio para la que viene más cerca (con err, a veces se equivoca) */
  bot(err = 0) {
    const sig1 = this.cosas.filter(i => i.r1 === undefined).sort((a, b) => b.s - a.s)[0], sig2 = this.cosas.filter(i => i.r1 === 1 && i.r2 === undefined).sort((a, b) => b.s - a.s)[0];
    let r = null;
    if (sig1) { const w = this.necesita(sig1)[0], quiere = this.R.f() < err ? 1 - w : w; if (this.sw[0] !== quiere) r = this.cambiar(0); }
    if (sig2) { const w = this.necesita(sig2)[1]; if (w !== null && this.sw[1] !== w) r = this.cambiar(1); }
    return r;
  }
}

/* ---------- LABERINTO DE MORAVIA: la bola rueda hasta chocar con un muro; se llega a la flor (abajo a la derecha) ---------- */
export class Laberinto {
  constructor({ azar, n = 9, limite_s = 60 } = {}) {
    const R = rng(azar); this.tipo = 'laberinto'; this.n = n; this.tam = { w: n, h: n };
    this.bx = 0; this.by = 0; this.gx = n - 1; this.gy = n - 1; this.movidas = 0; this.t = 0; this.limite = limite_s;
    this.ganado = false; this.done = false; this.fin = 0; this.rueda = null;
    /* en el original, a veces no se podía llegar rodando a la flor (la bola solo para contra un muro), y otras el camino más
       corto pedía más rodadas que la meta de «pocas movidas» (3 por lado). Aquí se genera otro jardín hasta que haya camino de
       2 rodadas por lado o menos; si en 80 intentos no sale, se queda el más corto, y si ninguno tuvo camino, se abre el borde
       de arriba y el de la derecha (rodar a la derecha y luego abajo llega) */
    let mejor = null;
    for (let k = 0; k < 80; k++) {
      this.muro = this._gen(R); const c = this._bfs(); if (!c) continue;
      if (!mejor || c.dist < mejor.dist) mejor = { muro: this.muro, dist: c.dist };
      if (c.dist <= 2 * n) break;
    }
    if (mejor) this.muro = mejor.muro;
    else { const m = this.muro; for (let i = 0; i < n - 1; i++) { m[i] &= ~2; m[i + 1] &= ~8; m[i * n + n - 1] &= ~4; m[(i + 1) * n + n - 1] &= ~1; } }
    this.ideal = this._bfs()?.dist ?? 0;
  }
  _gen(R) {
    const n = this.n, muro = new Array(n * n).fill(15), visto = new Array(n * n).fill(false), pila = [0]; visto[0] = true;
    while (pila.length) {
      const c = pila[pila.length - 1], x = c % n, y = (c / n) | 0, op = DIRS4.filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < n && ny < n && !visto[ny * n + nx]; });
      if (!op.length) { pila.pop(); continue; }
      const [dx, dy, b, nb] = R.pick(op), j = (y + dy) * n + x + dx; muro[c] &= ~b; muro[j] &= ~nb; visto[j] = true; pila.push(j);
    }
    /* unas aberturas de más: varios caminos, y la bola puede rodar lejos */
    for (let k = 0; k < n; k++) { const c = R.i(0, n * n - 1), d = R.pick(DIRS4), x = c % n + d[0], y = ((c / n) | 0) + d[1]; if (x >= 0 && y >= 0 && x < n && y < n) { muro[c] &= ~d[2]; muro[y * n + x] &= ~d[3]; } }
    return muro;
  }
  /* el camino más corto a la flor, en rodadas: {primera, dist}, o null si no se puede llegar */
  _bfs() {
    const n = this.n, ini = this.by * n + this.bx, meta = this.gy * n + this.gx, prev = new Map([[ini, null]]), q = [ini];
    const rueda = (c, d) => { let x = c % n, y = (c / n) | 0; const [dx, dy, b] = DIRS4[d]; while (!(this.muro[y * n + x] & b)) { x += dx; y += dy; if (x === this.gx && y === this.gy) break; } return y * n + x; };
    while (q.length) { const c = q.shift(); if (c === meta) break; for (let d = 0; d < 4; d++) { const nc = rueda(c, d); if (!prev.has(nc)) { prev.set(nc, [c, d]); q.push(nc); } } }
    if (!prev.has(meta)) return null;
    let c = meta, primera = null, dist = 0; while (prev.get(c)) { const [p, d] = prev.get(c); primera = d; c = p; dist++; }
    return { primera, dist };
  }
  rodar(d) {
    if (this.ganado || this.done) return null;
    const n = this.n, [dx, dy, b] = DIRS4[d], x0 = this.bx, y0 = this.by; let movio = false;
    while (!(this.muro[this.by * n + this.bx] & b)) { this.bx += dx; this.by += dy; movio = true; if (this.bx === this.gx && this.by === this.gy) break; }
    if (!movio) return null;
    this.movidas++; this.rueda = { x: x0, y: y0, t: 0.16 };
    if (this.bx === this.gx && this.by === this.gy) { this.ganado = true; this.fin = 0.9; return { tipo: 'resuelto' }; }
    return { tipo: 'rueda' };
  }
  /* un toque: hacia donde quedó el dedo respecto a la bola */
  tocar(x, y) { const ex = x - (this.bx + 0.5), ey = y - (this.by + 0.5); return Math.abs(ex) < 0.3 && Math.abs(ey) < 0.3 ? null : this.rodar(Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? 1 : 3) : (ey > 0 ? 2 : 0)); }
  mover(d) { return this.rodar(d); }
  escalar(k) { this.limite = this.t + (this.limite - this.t) * k; }
  paso(dt) {
    this.t += dt; if (this.rueda && (this.rueda.t -= dt) <= 0) this.rueda = null;
    if (this.ganado) { if ((this.fin -= dt) <= 0) this.done = true; return null; }
    if (this.limite && this.t >= this.limite) { this.done = true; return { tipo: 'tiempo' }; }
    return null;
  }
  get restante() { return this.limite ? Math.max(0, this.limite - this.t) : null; }
  fallo() { return this.done && !this.ganado; }
  puntos() { return this.ganado ? Math.max(10, 50 - this.movidas * 2) : 0; }
  /* el paseante de prueba: busca el camino más corto en rodadas y da la primera */
  bot() { if (this.ganado || this.done) return null; const c = this._bfs(); return c && c.primera !== null ? this.rodar(c.primera) : null; }
}

/* ---------- METROPLÚS: los cruces de la avenida con semáforo, el carril exclusivo y sus estaciones ----------
   Unidad: el ancho de un carril. Se maneja por la derecha. Avenidas en las filas, calles en las columnas; una de ellas es la del
   Metroplús (dos carriles exclusivos en el centro). Tocar un cruce pasa el verde de un eje al otro, con 0,7 s de amarillo */
export const NIVELES_METROPLUS = Object.freeze([
  { n: 'Calle 30 · Belén', mp: 'h', hv: 1, vv: 1, goal: 6, rate: 2.6, mpr: 7, dato: 'La Línea 1 del Metroplús va de la Universidad de Medellín, en Belén, al Parque Aranjuez.' },
  { n: 'Parque Belén', mp: 'h', hv: 1, vv: 2, goal: 8, rate: 2.4, mpr: 6.5 },
  { n: 'Avenida Oriental', mp: 'v', hv: 2, vv: 1, goal: 8, rate: 2.3, mpr: 6, dato: 'La Línea 2 del Metroplús recorre la Avenida Oriental por el centro de Medellín.' },
  { n: 'Carrera 45 · Manrique', mp: 'v', hv: 3, vv: 1, goal: 10, rate: 2.3, mpr: 6, dato: 'En Manrique hay una estación del Metroplús que se llama Gardel: Carlos Gardel murió en Medellín en 1935.' },
  { n: 'Avenida San Juan', mp: 'h', hv: 2, vv: 2, goal: 10, rate: 2.2, mpr: 6 },
  { n: 'La 80 · Línea O', mp: 'v', hv: 3, vv: 2, goal: 12, rate: 2.1, mpr: 5.5, dato: 'La Línea O, de buses eléctricos, recorre la Avenida 80 entre Caribe y La Palma.' },
  { n: 'Industriales', mp: 'h', hv: 2, vv: 3, goal: 14, rate: 2, mpr: 5.5 }
]);
export const VEHICULOS_METROPLUS = Object.freeze({
  carro: { len: 1.5, wid: 0.78, v: 4.2, a: 3.2 }, taxi: { len: 1.4, wid: 0.76, v: 4.4, a: 3.4 }, moto: { len: 0.8, wid: 0.4, v: 5.2, a: 5, colar: 0.45 },
  alimentador: { len: 2.3, wid: 0.9, v: 3.4, a: 2.2 }, mp: { len: 3.6, wid: 0.92, v: 3.9, a: 2 }
});
const COLORES_CARRO = ['#c8201f', '#12446c', '#f4f1ea', '#5a6470', '#2f9b57', '#c3952f', '#1b8088', '#7a5cc4', '#141414', '#9aa0a6'];
export class Metroplus {
  constructor({ azar, nivel = 0, meta = null, lento = 1 } = {}) {
    const P = NIVELES_METROPLUS[clamp(nivel | 0, 0, NIVELES_METROPLUS.length - 1)], R = rng(azar);
    this.tipo = 'metroplus'; this.P = P; this.R = R; this.lento = lento;
    const W = 6 + P.vv * 5, H = 9 + P.hv * 5, vias = [], carriles = [], hy = [], vx = [];
    this.W = W; this.H = H; this.tam = { w: W, h: H };
    for (let k = 0; k < P.hv; k++) hy.push(Math.round((k + 1) * H / (P.hv + 1)));
    for (let k = 0; k < P.vv; k++) vx.push(Math.round((k + 1) * W / (P.vv + 1)));
    /* los carriles: { ax: h|v, d: ±1, c: la coordenada de través, bus: exclusivo } */
    hy.forEach((y, k) => { const mp = P.mp === 'h' && k === 0; if (mp) carriles.push({ ax: 'h', d: 1, c: y + 0.5, bus: true }, { ax: 'h', d: -1, c: y - 0.5, bus: true }, { ax: 'h', d: 1, c: y + 1.5 }, { ax: 'h', d: -1, c: y - 1.5 }); else carriles.push({ ax: 'h', d: 1, c: y + 0.5 }, { ax: 'h', d: -1, c: y - 0.5 }); vias.push({ ax: 'h', c: y, hw: mp ? 2 : 1, mp }); });
    vx.forEach((x, k) => { const mp = P.mp === 'v' && k === 0; if (mp) carriles.push({ ax: 'v', d: 1, c: x - 0.5, bus: true }, { ax: 'v', d: -1, c: x + 0.5, bus: true }, { ax: 'v', d: 1, c: x - 1.5 }, { ax: 'v', d: -1, c: x + 1.5 }); else carriles.push({ ax: 'v', d: 1, c: x - 0.5 }, { ax: 'v', d: -1, c: x + 0.5 }); vias.push({ ax: 'v', c: x, hw: mp ? 2 : 1, mp }); });
    carriles.forEach((L, i) => { L.i = i; L.len = L.ax === 'h' ? W : H; L.sale = R.f() * 3; L.bloqueo = 0; L.bus = !!L.bus; });
    this.carriles = carriles; this.vias = vias;
    /* los cruces: arranca en verde el eje del Metroplús */
    this.X = []; for (const r1 of vias.filter(r => r.ax === 'h')) for (const r2 of vias.filter(r => r.ax === 'v')) this.X.push({ x: r2.c, y: r1.c, hw: r2.hw, hh: r1.hw, verde: r1.mp ? 'h' : 'v', amarillo: 0, pendiente: null, desde: 0 });
    /* las estaciones del Metroplús, en el separador, entre los cruces (hasta dos). En el original iban en la mitad del tramo y el
       bus parado (mide 3,6) dejaba la cola dentro del cruce: aquí va donde cabe entero, con 0,2 de aire a cada lado */
    this.paradas = []; const vmp = vias.find(r => r.mp);
    if (vmp) {
      const cs = vmp.ax === 'h' ? vx : hy, L = vmp.ax === 'h' ? W : H, ancho = vias.find(r => r.ax !== vmp.ax)?.hw ?? 1, med = VEHICULOS_METROPLUS.mp.len / 2 + 0.2;
      const pts = [[0, 0], ...cs.map(c => [c, vias.find(r => r.ax !== vmp.ax && r.c === c)?.hw ?? ancho]), [L, 0]];
      for (let k = 0; k < pts.length - 1 && this.paradas.length < 2; k++) { const a = pts[k][0] + pts[k][1] + med, b = pts[k + 1][0] - pts[k + 1][1] - med; if (b >= a) this.paradas.push((a + b) / 2); }
    }
    this.ejeMP = P.mp; this.veh = []; this.nid = 1; this.t = 0; this.buses = 0; this.meta = meta ?? P.goal; this.vidas = 3; this.choques = 0; this.trancones = 0; this.servidas = 0;
    this.done = false; this.ganado = false; this.fx = []; this.combo = 0;
  }
  pos(v) { const L = this.carriles[v.l], s = L.d > 0 ? v.s : L.len - v.s; return L.ax === 'h' ? { x: s, y: L.c, a: L.d > 0 ? 0 : Math.PI } : { x: L.c, y: s, a: L.d > 0 ? Math.PI / 2 : -Math.PI / 2 }; }
  borde(L) { return L.ax === 'h' ? { x: L.d > 0 ? 1 : this.W - 1, y: L.c } : { x: L.c, y: L.d > 0 ? 1 : this.H - 1 }; }
  /* los cruces que atraviesa un carril: [a, b] en la coordenada del carril */
  cruces(L) {
    if (L._x) return L._x; const out = [];
    for (const X of this.X) { const c = L.ax === 'h' ? X.x : X.y, hw = L.ax === 'h' ? X.hw : X.hh, en = L.ax === 'h' ? Math.abs(L.c - X.y) < X.hh + 0.01 : Math.abs(L.c - X.x) < X.hw + 0.01; if (!en) continue; const a = c - hw, b = c + hw; out.push(L.d > 0 ? { X, a, b } : { X, a: L.len - b, b: L.len - a }); }
    out.sort((p, q) => p.a - q.a); return (L._x = out);
  }
  verde(X, ax) { return X.verde === ax && X.amarillo <= 0; }
  paso(dt) {
    if (this.done) return null; dt /= this.lento; this.t += dt; let ev = null; const VT = VEHICULOS_METROPLUS, R = this.R;
    /* el amarillo (0,7 s) y después el todo rojo: el verde nuevo espera a que salga quien ya iba cruzando (como los semáforos de
       verdad; en el original pasaba al verde de una vez y el bus largo que iba cruzando chocaba sin culpa de nadie). El que entró
       en amarillo porque ya no alcanzaba a frenar puede quedar atrapado detrás del rojo siguiente: el todo rojo lo espera hasta 8 s */
    for (const X of this.X) {
      X.desde += dt;
      if (X.amarillo > 0 && (X.amarillo -= dt) <= 0) { X.verde = 'r'; X.despeje = 8; }
      if (X.verde === 'r' && ((X.despeje -= dt) <= 0 || !this.cruzan(X, X.pendiente === 'h' ? 'v' : 'h'))) X.verde = X.pendiente;
    }
    /* llega gente por cada carril; si la entrada está tapada 20 s, es un trancón. En el original el contador sumaba un cuadro cada
       0,25 s, y sus «7 s» eran de 52 a 105 s según el celular: sin tocar nada se ganaba con el Metroplús siempre en verde.
       Contados de verdad, 7 s ahogaban hasta la segunda avenida; 20 s dejan la presión sin volverlo imposible (7‑dic) */
    for (const L of this.carriles) {
      if ((L.sale -= dt) > 0) continue;
      const primero = this.veh.filter(v => v.l === L.i).reduce((m, v) => Math.min(m, v.s - VT[v.ti].len / 2), 99);
      if (primero < 2.2) {
        L.bloqueo += dt; L.sale = 0;
        if (L.bloqueo > 20) { L.bloqueo = 0; this.trancones++; this.vidas--; this.combo = 0; this.fx.push({ k: 'mal', t: 1.6, texto: '¡Trancón!', ...this.borde(L) }); this.veh = this.veh.filter(v => !(v.l === L.i && v.s < 6)); ev = { tipo: 'trancon' }; }
        continue;
      }
      L.bloqueo = 0;
      const ti = L.bus ? 'mp' : (r => r < 0.5 ? 'carro' : r < 0.66 ? 'taxi' : r < 0.88 ? 'moto' : 'alimentador')(R.f());
      this.veh.push({ id: this.nid++, l: L.i, s: -VT[ti].len / 2, v: VT[ti].v * 0.8, ti, color: ti === 'taxi' ? '#f2c400' : R.pick(COLORES_CARRO), espera: 0, parada: 0, cuela: R.f() < (VT[ti].colar || 0), hechas: [] });
      const nCalle = this.carriles.filter(q => !q.bus).length;
      L.sale = (L.bus ? this.P.mpr : this.P.rate) * (1 - 0.3 * Math.min(1, this.t / 90)) * (0.7 + R.f() * 0.6) * (L.bus ? 1 : 1 + 0.25 * (nCalle / 4 - 1));
    }
    /* el movimiento: seguir al de adelante, frenar en el rojo (la moto que se cuela pasa en amarillo) y la parada del Metroplús */
    const porCarril = new Map();
    for (const v of this.veh) { if (!porCarril.has(v.l)) porCarril.set(v.l, []); porCarril.get(v.l).push(v); }
    for (const [li, arr] of porCarril) {
      arr.sort((a, b) => b.s - a.s); const L = this.carriles[li], xs = this.cruces(L);
      for (let i = 0; i < arr.length; i++) {
        const v = arr[i], T = VT[v.ti], frente = v.s + T.len / 2; let vmax = T.v;
        if (i > 0) { const d0 = arr[i - 1], hueco = (d0.s - VT[d0.ti].len / 2) - frente - 0.35; vmax = Math.min(vmax, Math.max(0, hueco * 2.2)); }
        for (let k = 0; k < xs.length; k++) {
          const x = xs[k]; if (frente > x.a - 0.05) continue; const d = x.a - 0.25 - frente;
          let rojo = !this.verde(x.X, L.ax);
          /* «No bloquee el cruce»: si al otro lado no cabe, espera antes de la línea aunque tenga verde. Si el cruce siguiente está
             en rojo o alguien del tramo de en medio va despacio, en ese tramo tienen que caber todos los que están en él y él. En el
             original entraba igual, se quedaba trabado adentro y el verde de la calle lo chocaba */
          if (!rojo) {
            const sig = xs[k + 1], tope = sig ? sig.a - 0.25 : L.len + 5; let ocupa = T.len + 0.35, lento = !!sig && !this.verde(sig.X, L.ax);
            for (let j = i - 1; j >= 0; j--) { const o = arr[j], ol = VT[o.ti].len; if (o.s - ol / 2 >= tope) break; ocupa += ol + 0.35; if (o.v < 1.2) lento = true; }
            if (lento && x.b + ocupa > tope) rojo = true;
          }
          if (rojo) { const freno = v.v * v.v / (2 * T.a * 1.6); if ((d > freno - 0.15 || v.v < 0.3) && !(v.cuela && x.X.amarillo > 0)) vmax = Math.min(vmax, Math.sqrt(Math.max(0, 2 * T.a * 1.4 * d))); }
          break;
        }
        if (v.ti === 'mp') for (const sp of this.paradas) {
          if (v.hechas.includes(sp)) continue; const d = (L.d > 0 ? sp : L.len - sp) - v.s;
          if (d > 0 && d < 3) vmax = Math.min(vmax, Math.sqrt(2 * T.a * d));
          if (Math.abs(d) < 0.15) { v.parada += dt; vmax = 0; if (v.parada > 1.4) { v.hechas.push(sp); v.parada = 0; this.servidas++; ev = ev || { tipo: 'parada' }; } }
        }
        const imp = v.impulso > 0; if (imp) v.impulso -= dt; const tope = vmax * (imp ? 1.55 : 1);
        v.v = v.v < tope ? Math.min(tope, v.v + T.a * (imp ? 2.2 : 1) * dt) : Math.max(tope, v.v - T.a * 2.4 * dt);
        v.s += v.v * dt; v.espera = v.v < 0.1 ? v.espera + dt : Math.max(0, v.espera - dt * 2);
        if (v.espera > 12 && !v.pito) { v.pito = true; this.fx.push({ k: 'pito', t: 1.2, texto: '¡Piii!', ...this.pos(v) }); }
        if (v.s - T.len / 2 > L.len) {
          v.fuera = true;
          if (v.ti === 'mp') { this.buses++; this.combo++; ev = { tipo: 'bus', combo: this.combo }; this.fx.push({ k: 'bien', t: 1.2, texto: '🚌' + (this.combo > 1 ? ' ×' + this.combo : ''), ...this.borde({ ...L, d: -L.d }) }); }
        }
      }
    }
    /* los choques: dos de ejes distintos que se tocan dentro de un cruce */
    for (const X of this.X) {
      const dentro = this.veh.filter(v => {
        if (v.fuera || v.muerto) return false; const p = this.pos(v), T = VT[v.ti], h = this.carriles[v.l].ax === 'h', hx = (h ? T.len : T.wid) / 2, hy = (h ? T.wid : T.len) / 2;
        v._b = [p.x - hx, p.y - hy, p.x + hx, p.y + hy]; return v._b[2] > X.x - X.hw && v._b[0] < X.x + X.hw && v._b[3] > X.y - X.hh && v._b[1] < X.y + X.hh;
      });
      for (let a = 0; a < dentro.length; a++) for (let b = a + 1; b < dentro.length; b++) {
        const A = dentro[a], B = dentro[b]; if (A.muerto || B.muerto || this.carriles[A.l].ax === this.carriles[B.l].ax) continue;
        if (A._b[0] < B._b[2] && A._b[2] > B._b[0] && A._b[1] < B._b[3] && A._b[3] > B._b[1]) { A.muerto = B.muerto = true; this.choques++; this.vidas--; this.combo = 0; const p = this.pos(A); this.fx.push({ k: 'choque', t: 1.2, texto: '¡Choque!', x: p.x, y: p.y }); ev = { tipo: 'choque' }; }
      }
    }
    this.veh = this.veh.filter(v => !v.fuera && !v.muerto);
    for (const f of this.fx) f.t -= dt; this.fx = this.fx.filter(f => f.t > 0);
    if (this.buses >= this.meta) { this.done = true; this.ganado = true; }
    if (this.vidas <= 0) this.done = true;
    return ev;
  }
  alternar(i) { const X = this.X[i]; if (!X || X.amarillo > 0 || X.verde === 'r' || this.done) return null; X.pendiente = X.verde === 'h' ? 'v' : 'h'; X.verde = 'y'; X.amarillo = 0.7; X.desde = 0; return { tipo: 'semaforo' }; }
  boton(k) { return this.alternar(k); }
  /* tocar cerca de un cruce lo cambia; tocar un carro lo apura un momento (como en el original) */
  tocar(x, y) {
    let best = -1, bd = 2.6; this.X.forEach((X, i) => { const d = Math.hypot(X.x - x, X.y - y); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) return this.alternar(best);
    let bv = null, vd = 1.6; for (const v of this.veh) { const p = this.pos(v), d = Math.hypot(p.x - x, p.y - y); if (d < vd) { vd = d; bv = v; } }
    if (bv && !(bv.impulso > 0.5)) { bv.impulso = 1.8; return { tipo: 'impulso' }; }
    return null;
  }
  escalar(k) { this.lento *= k; }
  get restante() { return null; }
  fallo() { return this.done && !this.ganado; }
  puntos() { return this.buses * 10 + this.servidas * 2; }
  /* ¿hay alguien del eje `ax` dentro del cruce, o que ya no alcanza a frenar antes de él (la misma cuenta con la que cada uno
     decide si para en el rojo)? */
  cruzan(X, ax) {
    for (const v of this.veh) {
      const L = this.carriles[v.l]; if (L.ax !== ax || v.fuera || v.muerto) continue;
      const x = this.cruces(L).find(c => c.X === X); if (!x) continue;
      const T = VEHICULOS_METROPLUS[v.ti], frente = v.s + T.len / 2, cola = v.s - T.len / 2;
      if (cola > x.b + 0.05) continue;
      if (frente > x.a - 0.05) return true;
      if (v.v >= 0.3 && x.a - 0.25 - frente <= v.v * v.v / (2 * T.a * 1.6) - 0.15) return true;
    }
    return false;
  }
  /* el peligro que queda al cambiar: una moto del eje en rojo que se cuela en el amarillo mientras alguien del otro todavía cruza */
  riesgo(X) {
    if (X.verde !== 'h' && X.verde !== 'v') return true;
    const rojo = X.verde === 'h' ? 'v' : 'h';
    const moto = this.veh.some(v => { const L = this.carriles[v.l]; if (L.ax !== rojo || !v.cuela) return false; const x = this.cruces(L).find(c => c.X === X); if (!x) return false; const f = v.s + VEHICULOS_METROPLUS[v.ti].len / 2; return f < x.a && x.a - f < 3; });
    return moto && this.cruzan(X, X.verde);
  }
  /* el agente de prueba, el del original: verde para el eje con más espera (el Metroplús pesa por tres), con un margen de 1,4
     para no cambiar a cada rato; no cambia si una moto está lista para colarse mientras alguien cruza */
  bot() {
    /* y como una persona que ve la fila hasta el borde: la calle con la entrada tapada pesa más en todos sus cruces */
    const urge = new Map();
    for (const L of this.carriles) if (L.bloqueo > 0.5) for (const x of this.cruces(L)) { const u = urge.get(x.X) || { h: 0, v: 0 }; u[L.ax] += 4 * L.bloqueo; urge.set(x.X, u); }
    for (const [i, X] of this.X.entries()) {
      if (X.amarillo > 0 || X.verde === 'r') continue; let wH = urge.get(X)?.h || 0, wV = urge.get(X)?.v || 0;
      for (const v of this.veh) {
        const p = this.pos(v), d = Math.hypot(p.x - X.x, p.y - X.y);
        if (d < 6) { const w = (v.espera + 0.5) * (v.ti === 'mp' ? 3 : 1); if (this.carriles[v.l].ax === 'h') wH += w; else wV += w; }
      }
      const quiere = wH > wV * 1.4 ? 'h' : wV > wH * 1.4 ? 'v' : X.verde;
      if (quiere !== X.verde && !this.riesgo(X)) return this.alternar(i);
    }
    return null;
  }
}

/* ---------- los modos: los niveles de cada uno (las etapas del turno), lo que paga y las metas ----------
   Las hojas: cada acierto paga en el acto (×2 con una racha de 10, como en la Bodega) y cada etapa ganada paga su bono; con las
   tres metas, +15 ❦. Así un turno muy bueno da de 120 a 180 ❦, como los demás oficios */
/* las líneas de cable con cuatro estaciones (tres tramos): la K (2004), la J (2008) y la P (2021). La H y la M tienen tres, y la
   L (Arví) dos: no alcanzan para un turno de tres tramos */
const LINEAS_CABLE = [
  ['Línea K', ['Acevedo', 'Andalucía', 'Popular', 'Santo Domingo Savio']],
  ['Línea J', ['San Javier', 'Juan XXIII', 'Vallejuelos', 'La Aurora']],
  ['Línea P', ['Acevedo', 'SENA', 'Doce de Octubre', 'El Progreso']]
];
const n2 = (a, uno, varios) => a + ' ' + (a === 1 ? uno : varios);
const sumaEt = (T, f) => T.hechas.reduce((s, e) => s + f(e), 0);
/* lo hecho más la etapa que va a medias (los datos y las metas se ven mientras se juega) */
const todasEt = T => T.hechas.concat(T.et && !T.et.contado ? [resumenEtapa(T.et)] : []);
const sumaTodas = (T, f) => todasEt(T).reduce((s, e) => s + f(e), 0);
const ganadas = T => T.hechas.filter(e => e.ganado).length;

/* los cuatro modos de tablero se juegan igual: tres tableros seguidos, cada uno con su tiempo */
const tablero = o => ({
  ...o, tablero: true,
  datos: T => ({ resueltos: ganadas(T), total: T.etapas.length, giros: sumaEt(T, e => e.giros), ideal: sumaEt(T, e => e.ideal) }),
  registro0: { resueltos: 0 }, sumar: (R, r) => { R.resueltos += r.resueltos; },
  resumen: r => `${r.resueltos} de ${r.total} ${o.cosa} · ${n2(r.giros, o.giro, o.giros)}${r.ideal ? ` (lo ideal: ${r.ideal})` : ''}`
});

export const MODOS_ROMPECABEZAS = Object.freeze({
  circuito: tablero({
    edicion: 'encicla', icono: '🔌', nombre: 'Circuito LED', lugar: 'el circuito', cosa: 'circuitos', giro: 'giro', giros: 'giros',
    menu: 'Gira las piezas hasta cerrar el circuito del tótem (sin puntas sueltas)',
    intro: 'Tres tótems para encender: gira cada pieza (tócala) hasta unir todos los cables sin dejar ninguna punta suelta. Lo que ya recibe corriente se ilumina. Sin afán: cada tablero tiene 2 minutos. <b>Metas: los 3 circuitos cerrados, giros limpios y uno perfecto (a 2 giros o menos de lo ideal).</b>',
    ayuda: 'Toca una pieza para girarla. Une todos los cables sin dejar puntas sueltas.',
    etapas: [{ nombre: 'Estación 4×4', n: 4 }, { nombre: 'Tótem 5×5', n: 5 }, { nombre: 'Subestación 6×6', n: 6 }], dur_s: 360,
    crear: (c, azar) => new Conexiones({ azar, W: c.n, H: c.n, limite_s: 120 }),
    bono: e => e.ganado ? 25 + Math.max(0, 25 - 2 * Math.max(0, e.giros - e.ideal)) : 0,
    metas: T => { const lim = T.etapas.reduce((s, c) => s + c.n * c.n * 2, 0), g = sumaEt(T, e => e.giros), r = ganadas(T); return [
      { texto: 'Cierra los ' + T.etapas.length + ' circuitos', ok: r >= T.etapas.length, valor: r + '/' + T.etapas.length },
      { texto: 'Giros limpios (' + lim + ' o menos)', ok: r >= T.etapas.length && g <= lim, valor: n2(g, 'giro', 'giros') },
      { texto: 'Un circuito perfecto', ok: T.hechas.some(e => e.ganado && e.giros <= e.ideal + 2), valor: T.hechas.some(e => e.ganado && e.giros <= e.ideal + 2) ? 'sí' : 'todavía no' }]; },
    consejo: r => r.resueltos < r.total ? 'Empieza por las esquinas y los bordes: allá cada pieza tiene pocas posiciones posibles.' : ''
  }),
  laser: tablero({
    edicion: 'encicla', icono: '🔦', nombre: 'Tótem Óptico', lugar: 'el tótem', cosa: 'tótems', giro: 'giro', giros: 'giros',
    menu: 'Gira los espejos y lleva la señal de la antena al lector',
    intro: 'La señal sale de la antena, a la izquierda, y tiene que llegar al lector del tótem (el cuadro verde). Toca un espejo para girarlo; los bloques grises no dejan pasar. Tres tótems, de 90 s cada uno. <b>Metas: los 3 tótems energizados, a 4 giros o menos de lo ideal, y cada uno en menos de 30 s.</b>',
    ayuda: 'Toca un espejo para girarlo. Lleva el rayo de la antena al lector verde.',
    etapas: [{ nombre: 'Tótem de la estación', n: 5, v: 2 }, { nombre: 'Tótem del parque', n: 5, v: 3 }, { nombre: 'Tótem de la universidad', n: 6, v: 4 }], dur_s: 270,
    crear: (c, azar) => new Espejos({ azar, n: c.n, vueltas: c.v, limite_s: 90 }),
    bono: e => e.ganado ? 30 + Math.max(0, 20 - 4 * Math.max(0, e.giros - e.ideal)) : 0,
    metas: T => { const r = ganadas(T), sobra = sumaEt(T, e => Math.max(0, e.giros - e.ideal)); return [
      { texto: 'Energiza los ' + T.etapas.length + ' tótems', ok: r >= T.etapas.length, valor: r + '/' + T.etapas.length },
      { texto: 'Cuatro giros de más, o menos', ok: r >= T.etapas.length && sobra <= 4, valor: n2(sobra, 'de más', 'de más') },
      { texto: 'Cada tótem en menos de 30 s', ok: r >= T.etapas.length && T.hechas.every(e => e.t < 30), valor: Math.round(Math.max(0, ...T.hechas.map(e => e.t))) + ' s el más lento' }]; },
    consejo: r => r.resueltos < r.total ? 'Sigue el rayo desde la antena: el primer espejo donde se desvía mal es el que hay que girar.' : ''
  }),
  moravia: tablero({
    edicion: 'encicla', icono: '🌼', nombre: 'Laberinto de Moravia', lugar: 'el jardín', cosa: 'jardines', giro: 'movida', giros: 'movidas',
    menu: 'Rueda la bola por los jardines de Moravia hasta la flor',
    intro: 'Un paseo por los jardines de Moravia: la bola rueda hasta chocar con un muro. Desliza el dedo (o toca hacia un lado de la bola, o usa las flechas) y llega a la flor. Tres jardines, de 60 s cada uno. <b>Metas: sal de los 3 jardines, con pocas movidas, y uno en 10 movidas o menos.</b>',
    ayuda: 'Desliza o toca hacia un lado: la bola rueda hasta chocar. Llega a la flor.',
    etapas: [{ nombre: 'Jardín Sur', n: 7 }, { nombre: 'Mirador Moravia', n: 9 }, { nombre: 'Sendero Completo', n: 11 }], dur_s: 180,
    crear: (c, azar) => new Laberinto({ azar, n: c.n, limite_s: 60 }),
    bono: e => e.ganado ? Math.max(10, 50 - 2 * e.giros) : 0,
    metas: T => { const lim = T.etapas.reduce((s, c) => s + c.n * 3, 0), g = sumaEt(T, e => e.giros), r = ganadas(T); return [
      { texto: 'Sal de los ' + T.etapas.length + ' jardines', ok: r >= T.etapas.length, valor: r + '/' + T.etapas.length },
      { texto: 'Pocas movidas (' + lim + ' o menos)', ok: r >= T.etapas.length && g <= lim, valor: n2(g, 'movida', 'movidas') },
      { texto: 'Un jardín en 10 movidas o menos', ok: T.hechas.some(e => e.ganado && e.giros <= 10), valor: T.hechas.some(e => e.ganado && e.giros <= 10) ? 'sí' : 'todavía no' }]; },
    botones: () => [{ k: 'arriba', texto: '▲', aria: 'Rodar arriba' }, { k: 'izquierda', texto: '◀', aria: 'Rodar a la izquierda' }, { k: 'abajo', texto: '▼', aria: 'Rodar abajo' }, { k: 'derecha', texto: '▶', aria: 'Rodar a la derecha' }],
    consejo: r => r.resueltos < r.total ? 'Piensa al revés: desde la flor, ¿desde dónde se llega rodando derecho?' : ''
  }),
  semaforero: {
    edicion: 'encicla', icono: '🚦', nombre: 'Semaforero', lugar: 'el cruce',
    menu: 'Dirige a mano el cruce del semáforo dañado, sin choques',
    intro: 'El semáforo del cruce se dañó: dale PARE o SIGA a la calle y a la avenida. Los que se encuentran en el cruce chocan. Tres cruces cada vez más llenos: el Centro, la avenida El Poblado y la hora pico. <b>Metas: deja pasar 42 vehículos, cero choques y supera la hora pico.</b>',
    ayuda: 'Toca la calle o la avenida (o sus botones) para darle PARE o SIGA. ¡Que no choquen!',
    etapas: [{ nombre: 'Cruce Centro', dur: 32, meta: 8 }, { nombre: 'Av. El Poblado', dur: 40, meta: 14 }, { nombre: 'Hora pico', dur: 48, meta: 20 }], dur_s: 120,
    crear: (c, azar) => new Semaforero({ azar, dur_s: c.dur, meta: c.meta }),
    pago: { paso: 1 }, malos: ['choque'],
    bono: e => e.ganado ? 10 : 0,
    ganado: e => e.pasaron >= e.meta,
    datos: T => ({ vehiculos: sumaTodas(T, e => e.pasaron), choques: sumaTodas(T, e => e.choques) }),
    metas: T => { const D = MODOS_ROMPECABEZAS.semaforero.datos(T), meta = T.etapas.reduce((s, c) => s + c.meta, 0), ult = T.hechas[T.etapas.length - 1]; return [
      { texto: 'Deja pasar ' + meta + ' vehículos', ok: D.vehiculos >= meta, valor: D.vehiculos + '/' + meta },
      { texto: 'Cero choques', ok: T.hechas.length > 0 && D.choques === 0, valor: n2(D.choques, 'choque', 'choques') },
      { texto: 'Supera la hora pico', ok: !!ult?.ganado, valor: ult ? (ult.ganado ? 'sí' : ult.pasaron + '/' + T.etapas[T.etapas.length - 1].meta) : 'todavía no' }]; },
    botones: T => [{ k: 'calle', texto: (T.et?.go?.[0] ? '🟢 SIGA' : '🔴 PARE') + ' · calle ↕', aria: 'Calle norte–sur: ' + (T.et?.go?.[0] ? 'siga' : 'pare'), on: !!T.et?.go?.[0] }, { k: 'avenida', texto: (T.et?.go?.[2] ? '🟢 SIGA' : '🔴 PARE') + ' · avenida ↔', aria: 'Avenida oriente–occidente: ' + (T.et?.go?.[2] ? 'siga' : 'pare'), on: !!T.et?.go?.[2] }],
    registro0: { vehiculos: 0, choques: 0 }, sumar: (R, r) => { R.vehiculos += r.vehiculos; R.choques += r.choques; },
    resumen: r => `${n2(r.vehiculos, 'vehículo pasó', 'vehículos pasaron')} · ${n2(r.choques, 'choque', 'choques')}`,
    consejo: r => r.choques ? 'Antes de dar SIGA a un lado, pon PARE al otro y espera a que el cruce quede libre.' : ''
  },
  despacho: {
    edicion: 'encicla', icono: '🚚', nombre: 'Despacho', lugar: 'el despacho',
    menu: 'Cambia los desvíos: cada pieza a la bahía de su color',
    intro: 'Los repuestos salen por la banda y cada uno debe llegar a la bahía de su color y su forma. Toca los dos desvíos (o sus botones) para cambiar hacia dónde va la banda. Tres turnos: la red del Centro, el corredor Sur y el valle completo. <b>Metas: 54 entregas, 6 fallos o menos y un combo de 12.</b>',
    ayuda: 'Toca los desvíos ① y ②: cada pieza a la bahía de su color.',
    etapas: [{ nombre: 'Red Centro', dur: 38, meta: 12 }, { nombre: 'Corredor Sur', dur: 44, meta: 18 }, { nombre: 'Valle completo', dur: 50, meta: 24 }], dur_s: 132,
    crear: (c, azar) => new Desvios({ azar, tema: 'despacho', dur_s: c.dur, meta: c.meta }),
    pago: { entrega: 1 }, malos: ['error'], extra: e => Math.min(2, Math.floor((e.combo || 0) / 8)),   // la banda trae más piezas que la vía trenes: el combo paga más tarde
    bono: e => e.ok >= e.meta ? 10 : 0, ganado: e => e.ok >= e.meta,
    datos: T => desviosDatos(T),
    metas: T => desviosMetas(T, 'entregas', 2, 12),
    botones: T => desviosBotones(T),
    registro0: { entregas: 0 }, sumar: (R, r) => { R.entregas += r.ok; },
    resumen: r => `${n2(r.ok, 'entrega', 'entregas')} · ${n2(r.errores, 'fallo', 'fallos')} · mejor combo ×${r.combo}`,
    consejo: r => r.errores > 6 ? 'Mira la pieza que va a llegar al desvío, no la que acaba de pasar: el desvío se decide cuando ella llega.' : ''
  },
  lineaA: {
    edicion: 'encicla', icono: '🛤️', nombre: 'Maquinista Línea A', lugar: 'el puesto de agujas',
    menu: 'Cambia las agujas: cada tren al andén de su color',
    intro: 'Los trenes de la Línea A llegan por la vía y cada uno va al andén de su color. Toca las dos agujas (o sus botones) para abrir la ruta. Tres tramos: Niquía–Caribe, San Antonio–Poblado y la hora pico. <b>Metas: 54 trenes despachados, 3 fallos o menos y un combo de 12.</b>',
    ayuda: 'Toca las agujas ① y ②: cada tren al andén de su color.',
    etapas: [{ nombre: 'Niquía – Caribe', dur: 38, meta: 12 }, { nombre: 'San Antonio – Poblado', dur: 44, meta: 18 }, { nombre: 'Hora pico integrada', dur: 50, meta: 24 }], dur_s: 132,
    crear: (c, azar) => new Desvios({ azar, tema: 'metro', dur_s: c.dur, meta: c.meta }),
    pago: { entrega: 1 }, malos: ['error'], extra: e => Math.min(2, Math.floor((e.combo || 0) / 5)),
    bono: e => e.ok >= e.meta ? 10 : 0, ganado: e => e.ok >= e.meta,
    datos: T => desviosDatos(T),
    metas: T => desviosMetas(T, 'trenes', 1, 12),
    botones: T => desviosBotones(T),
    registro0: { trenes: 0 }, sumar: (R, r) => { R.trenes += r.ok; },
    resumen: r => `${n2(r.ok, 'tren despachado', 'trenes despachados')} · ${n2(r.errores, 'fallo', 'fallos')} · mejor combo ×${r.combo}`,
    consejo: r => r.errores > 3 ? 'La aguja se decide cuando el tren llega a ella: alístala para el que viene, no para el que pasó.' : ''
  },
  roguelite: {
    edicion: 'encicla', icono: '🎲', nombre: 'Turno Roguelite', lugar: 'el turno',
    menu: 'Cinco retos seguidos con una sola vida y una mejora entre cada uno',
    intro: 'Cinco rondas seguidas de los retos de EnCicla (el tótem, el circuito, Moravia, el semáforo y el despacho) con <b>una sola vida</b>: una ronda se pierde si se acaba el tiempo, con dos choques o con tres fallos. Entre ronda y ronda escoges una de tres mejoras. <b>Metas: las 5 rondas, 120 puntos y ninguna ronda fallida.</b>',
    ayuda: 'Supera cada reto con tu única vida. Entre rondas, escoge una mejora.',
    rondas: 5, dur_s: 225, etapas: [],
    datos: T => ({ rondas: T.hechas.filter(e => !e.fallida).length, fallidas: T.hechas.filter(e => e.fallida).length, puntos: T.puntos, vivo: T.vidas > 0 }),
    metas: T => [
      { texto: 'Supera las ' + T.etapas.length + ' rondas con una vida', ok: T.vidas > 0 && T.hechas.length >= T.etapas.length, valor: 'ronda ' + Math.min(T.etapas.length, T.hechas.length) + '/' + T.etapas.length },
      { texto: 'Acumula 120 puntos', ok: T.puntos >= 120, valor: T.puntos + ' puntos' },
      { texto: 'Ninguna ronda fallida', ok: T.hechas.length >= T.etapas.length && !T.hechas.some(e => e.fallida), valor: n2(T.hechas.filter(e => e.fallida).length, 'fallida', 'fallidas') }],
    registro0: { rondas: 0 }, sumar: (R, r) => { R.rondas += r.rondas; },
    resumen: r => `${n2(r.rondas, 'ronda superada', 'rondas superadas')} · ${r.puntos} puntos${r.vivo ? '' : ' · sin vida'}`,
    consejo: r => r.vivo ? '' : 'El Escudo Cívico aguanta un tropiezo: escógelo antes de las rondas del semáforo y el despacho.'
  },
  metroplus: {
    edicion: 'metro', icono: '🚌', nombre: 'Semáforos del Metroplús', lugar: 'los cruces',
    menu: 'Da el verde en los cruces y lleva el Metroplús por su carril',
    intro: 'Toca un cruce para pasar el verde de la avenida a la calle (con su amarillo). El Metroplús va por su carril exclusivo y para en sus estaciones; las motos se cuelan en amarillo. Un choque o un trancón te quita una vida (hay 3 por avenida). Tres avenidas: la Calle 30 en Belén, la Oriental y la Carrera 45 en Manrique. Después del amarillo, el cruce queda en rojo hasta que sale el que iba cruzando. <b>Metas: 24 buses del Metroplús, cero choques y cero trancones.</b>',
    ayuda: 'Toca un cruce para cambiar el verde. Lleva los buses del Metroplús sin choques ni trancones.',
    etapas: [{ nivel: 0 }, { nivel: 2 }, { nivel: 3 }].map(c => ({ ...c, nombre: NIVELES_METROPLUS[c.nivel].n, meta: NIVELES_METROPLUS[c.nivel].goal })), dur_s: 240,
    crear: (c, azar, T) => new Metroplus({ azar, nivel: c.nivel, meta: c.meta, lento: T.lento }),
    pago: { bus: 3 }, malos: ['choque', 'trancon'], extra: e => Math.min(2, Math.floor(Math.max(0, (e.combo || 1) - 1) / 2)),
    bono: e => e.ganado ? 5 + 3 * e.vidas : 0,
    datos: T => ({ buses: sumaTodas(T, e => e.buses), choques: sumaTodas(T, e => e.choques), trancones: sumaTodas(T, e => e.trancones), paradas: sumaTodas(T, e => e.servidas) }),
    metas: T => { const D = MODOS_ROMPECABEZAS.metroplus.datos(T), meta = T.etapas.reduce((s, c) => s + c.meta, 0); return [
      { texto: 'Lleva ' + meta + ' buses del Metroplús', ok: D.buses >= meta, valor: D.buses + '/' + meta },
      { texto: 'Cero choques', ok: T.hechas.length > 0 && D.choques === 0, valor: n2(D.choques, 'choque', 'choques') },
      { texto: 'Cero trancones', ok: T.hechas.length > 0 && D.trancones === 0, valor: n2(D.trancones, 'trancón', 'trancones') }]; },
    registro0: { buses: 0, choques: 0 }, sumar: (R, r) => { R.buses += r.buses; R.choques += r.choques; },
    resumen: r => `${n2(r.buses, 'bus del Metroplús', 'buses del Metroplús')} · ${n2(r.paradas, 'parada atendida', 'paradas atendidas')} · ${n2(r.choques, 'choque', 'choques')} · ${n2(r.trancones, 'trancón', 'trancones')}`,
    consejo: r => r.trancones ? 'Un trancón sale cuando una entrada queda tapada 20 s: no dejes una calle en rojo mucho rato.' : r.choques ? 'Después de tocar un cruce hay 0,7 s de amarillo: espera a que se despeje antes de cambiar otro.' : ''
  },
  reparto: {
    edicion: 'metro', icono: '🚐', nombre: 'Reparto de alimentadores', lugar: 'el reparto',
    menu: 'Desvía los buses de los barrios: cada estación pide un color',
    intro: 'Los buses alimentadores bajan de los barrios hacia el Metro. Cada estación pide un color: con 3 buses de ese color sale el tren y pide otro. Toca los dos desvíos (o sus botones). Un bus en la estación equivocada te quita una vida (hay 4 por barrio). Tres barrios: Santo Domingo, Manrique y Robledo. <b>Metas: 12 trenes llenos, 2 vidas perdidas o menos y un combo de 9.</b>',
    ayuda: 'Toca los desvíos ① y ②: cada bus a la estación que pide su color.',
    etapas: [{ nombre: 'Santo Domingo', dur: 40, col: 2 }, { nombre: 'Manrique', dur: 45, col: 3 }, { nombre: 'Robledo', dur: 50, col: 4 }], dur_s: 135,
    crear: (c, azar) => new Desvios({ azar, tema: 'reparto', dur_s: c.dur, vidas: 4, colores: c.col }),
    pago: { entrega: 1, tren: 3 }, malos: ['error'], extra: e => e.tipo === 'entrega' ? Math.min(1, Math.floor((e.combo || 0) / 5)) : 0,
    bono: e => e.vidas > 0 ? 5 + e.vidas * 2 : 0, ganado: e => e.vidas > 0,
    datos: T => ({ ...desviosDatos(T), trenes: sumaTodas(T, e => e.trenes) }),
    metas: T => { const D = MODOS_ROMPECABEZAS.reparto.datos(T); return [
      { texto: 'Despacha ' + T.metaTrenes + ' trenes llenos', ok: D.trenes >= T.metaTrenes, valor: D.trenes + '/' + T.metaTrenes },
      { texto: 'Pierde 2 vidas o menos', ok: T.hechas.length >= T.etapas.length && D.errores <= 2, valor: n2(D.errores, 'vida perdida', 'vidas perdidas') },
      { texto: 'Un combo de 9', ok: D.combo >= 9, valor: '×' + D.combo }]; },
    botones: T => desviosBotones(T),
    registro0: { trenes: 0 }, sumar: (R, r) => { R.trenes += r.trenes; },
    resumen: r => `${n2(r.trenes, 'tren lleno', 'trenes llenos')} · ${n2(r.ok, 'bus bien llevado', 'buses bien llevados')} · ${n2(r.errores, 'vida perdida', 'vidas perdidas')}`,
    consejo: r => r.errores > 2 ? 'Cuando una estación se llena, cambia de color: revisa lo que pide antes de mandar el siguiente bus.' : ''
  },
  cable: tablero({
    edicion: 'metro', icono: '🚡', nombre: 'Arma el cable', lugar: 'la obra del cable', cosa: 'tramos en servicio', giro: 'giro', giros: 'giros',
    menu: 'Gira las piezas y arma la línea de cable en la ladera',
    intro: 'Arma la línea en la loma: gira las estaciones, los cables, las poleas y las torres (tócalas) hasta que todo quede conectado, sin puntas sueltas. Al cerrar la línea, las cabinas empiezan a rodar. Tres tramos de una línea de verdad, de 2 minutos y medio cada uno. <b>Metas: los 3 tramos en servicio, ★★ o más en todos y uno de ★★★.</b>',
    ayuda: 'Toca una pieza para girarla. Conecta estaciones, cables y torres sin puntas sueltas.',
    etapas: [{ W: 4, H: 5, dens: 0.8, lazos: 0.08 }, { W: 5, H: 6, dens: 0.78, lazos: 0.1 }, { W: 5, H: 7, dens: 0.8, lazos: 0.12 }], dur_s: 450,
    /* el nombre de cada tramo: los de una línea de cable de verdad (la escoge la semilla del turno) */
    nombrar: (T, i) => { const [linea, est] = LINEAS_CABLE[T.semilla % LINEAS_CABLE.length]; return linea + ' · ' + est[i] + ' → ' + est[i + 1]; },
    crear: (c, azar) => new Conexiones({ azar, W: c.W, H: c.H, densidad: c.dens, lazos: c.lazos, limite_s: 150, tema: 'cable' }),
    bono: e => e.ganado ? 20 + Math.max(0, 30 - 2 * Math.max(0, e.giros - e.ideal)) : 0,
    estrellas: e => e.ganado ? (e.giros <= e.ideal * 1.25 + 1 ? 3 : e.giros <= e.ideal * 2 + 2 ? 2 : 1) : 0,
    metas: T => { const r = ganadas(T), est = T.hechas.map(e => MODOS_ROMPECABEZAS.cable.estrellas(e)); return [
      { texto: 'Pon en servicio los ' + T.etapas.length + ' tramos', ok: r >= T.etapas.length, valor: r + '/' + T.etapas.length },
      { texto: '★★ o más en todos', ok: r >= T.etapas.length && est.every(s => s >= 2), valor: est.map(s => '★'.repeat(s) || '—').join(' · ') || '—' },
      { texto: 'Un tramo de ★★★', ok: est.some(s => s >= 3), valor: est.some(s => s >= 3) ? 'sí' : 'todavía no' }]; },
    consejo: r => r.resueltos < r.total ? 'Las estaciones (un solo cable) van en las puntas: empieza por ellas y sigue el cable.' : r.giros > r.ideal * 2 ? 'Antes de tocar, mira hacia dónde debe salir cada cable: cada giro de más baja las estrellas.' : ''
  })
});
function desviosDatos(T) { const E = todasEt(T); return { ok: E.reduce((s, e) => s + e.ok, 0), errores: E.reduce((s, e) => s + e.errores, 0), combo: Math.max(0, ...E.map(e => e.mejor)) }; }
function desviosMetas(T, cosa, porEtapa, combo) {
  const D = desviosDatos(T), meta = T.etapas.reduce((s, c) => s + c.meta, 0), lim = porEtapa * T.etapas.length;
  return [
    { texto: 'Guía ' + meta + ' ' + cosa + ' a su lugar', ok: D.ok >= meta, valor: D.ok + '/' + meta },
    { texto: 'Buena precisión: ' + lim + ' fallos o menos', ok: T.hechas.length >= T.etapas.length && D.errores <= lim, valor: n2(D.errores, 'fallo', 'fallos') },
    { texto: 'Un combo de ' + combo, ok: D.combo >= combo, valor: '×' + D.combo }];
}
/* los botones del panel según la etapa que se juega (en el Roguelite cambian de ronda a ronda). Todo se puede jugar sin tocar el
   tablero: en los de girar, un cursor (◀ ▲ ▼ ▶) y «Girar»; en el Metroplús, un botón por cruce. `ev` es lo que manda el botón
   (sin él, { tipo: 'boton', k }) */
const CURSOR = Object.freeze([{ k: 'izquierda', texto: '◀', aria: 'Cursor a la izquierda' }, { k: 'arriba', texto: '▲', aria: 'Cursor arriba' },
  { k: 'abajo', texto: '▼', aria: 'Cursor abajo' }, { k: 'derecha', texto: '▶', aria: 'Cursor a la derecha' }, { k: 'girar', ev: { tipo: 'activar' }, texto: '⟳ Girar', aria: 'Girar la pieza del cursor' }]);
const LUZ = { h: '↔ verde', v: '↕ verde', y: 'amarillo', r: 'todo rojo' };
function botonesDe(T) {
  const e = T.et; if (!e) return [];
  if (e.tipo === 'semaforero') return MODOS_ROMPECABEZAS.semaforero.botones(T);
  if (e.tipo === 'desvios') return desviosBotones(T);
  if (e.tipo === 'laberinto') return MODOS_ROMPECABEZAS.moravia.botones(T);
  if (e.tipo === 'conexiones' || e.tipo === 'espejos') return CURSOR.map(b => ({ ...b }));
  if (e.tipo === 'metroplus') return e.X.map((X, i) => ({ k: 'cruce' + (i + 1), ev: { tipo: 'numero', n: i }, texto: (i + 1) + ' · ' + LUZ[X.verde], on: X.verde === 'h',
    aria: 'Cruce ' + (i + 1) + ': ' + (X.verde === 'h' ? 'verde de oriente a occidente' : X.verde === 'v' ? 'verde de norte a sur' : X.verde === 'y' ? 'en amarillo' : 'todo en rojo, esperando a que salga el que cruzaba') }));
  return [];
}
function desviosBotones(T) { const s = T.et?.sw || [0, 0]; return [{ k: 'desvio1', texto: '① ' + (s[0] ? '↘ abajo' : '↗ arriba'), aria: 'Desvío 1: ' + (s[0] ? 'abajo' : 'arriba') }, { k: 'desvio2', texto: '② ' + (s[1] ? '↘ abajo' : '↗ arriba'), aria: 'Desvío 2: ' + (s[1] ? 'abajo' : 'arriba') }]; }
/* lo que se guarda de cada etapa al cerrarla */
function resumenEtapa(e) {
  return { tipo: e.tipo, ganado: !!e.ganado, t: e.t, giros: e.giros ?? e.movidas ?? 0, ideal: e.ideal ?? 0, ok: e.ok ?? 0, errores: e.errores ?? 0, mejor: e.mejor ?? 0,
    trenes: e.trenes ?? 0, vidas: e.vidas ?? 0, pasaron: e.pasaron ?? 0, meta: e.meta ?? 0, choques: e.choques ?? 0, buses: e.buses ?? 0, trancones: e.trancones ?? 0, servidas: e.servidas ?? 0 };
}

/* ---------- las mejoras del Turno Roguelite (las del original) ---------- */
export const MEJORAS_ROGUELITE = Object.freeze([
  { id: 'tiempo', icono: '⏱️', nombre: 'Reloj sereno', texto: '+10 s en cada ronda que sigue' },
  { id: 'escudo', icono: '🛡️', nombre: 'Escudo cívico', texto: 'Aguanta un tropiezo sin perder la vida' },
  { id: 'bono', icono: '⭐', nombre: 'Cadena dorada', texto: '+35 % de puntos en las rondas que siguen' },
  { id: 'calma', icono: '🌿', nombre: 'Respiro del valle', texto: '+40 puntos ya y +5 s en la que sigue' }
]);
/* la ronda n del Roguelite: los cinco retos, en orden, cada vez un poco más exigentes */
const RONDAS_ROGUELITE = [
  ['🔦 Tótem óptico', (azar, T) => new Espejos({ azar, n: 5, vueltas: 3, limite_s: 40 + T.extraT })],
  ['🔌 Circuito LED', (azar, T) => new Conexiones({ azar, W: 4, H: 4, limite_s: 45 + T.extraT })],
  ['🌼 Jardín de Moravia', (azar, T) => new Laberinto({ azar, n: 7, limite_s: 40 + T.extraT })],
  ['🚦 Semaforero', (azar, T) => new Semaforero({ azar, dur_s: 18 + T.extraT, meta: 4 + T.hechas.length + 1 })],
  ['🚚 Despacho exprés', (azar, T) => new Desvios({ azar, tema: 'despacho', dur_s: 20 + T.extraT })]
];

/* ---------- el turno: las etapas una tras otra, con el contrato de los oficios en panel ---------- */
export class TurnoRompecabezas {
  /* modo: uno de MODOS_ROMPECABEZAS; dur_s: un turno más corto (la prueba en el navegador: los tiempos y las metas se encogen);
     lento: «Sin prisa»; novedad: la del día de EnCicla, que al final puede sumar un porcentaje de hojas */
  constructor({ modo, semilla = 1, dur_s = null, lento = 1, novedad = null } = {}) {
    const M = MODOS_ROMPECABEZAS[modo]; if (!M) throw new Error('Rompecabezas desconocido: ' + modo);
    /* lo que se gana va en la moneda de cada juego: hojas (❦) en EnCicla y créditos (◈) en El Metro */
    this.M = M; this.modo = modo; this.sim = M.edicion === 'metro' ? '◈' : '❦'; this.semilla = semilla >>> 0; this.azar = azarCon(this.semilla || 1); this.novedad = novedad; this.lento = lento;
    this.k = dur_s > 0 && M.dur_s ? Math.min(1, dur_s / M.dur_s) : 1;
    const k = this.k;
    /* el turno corto (la prueba en el navegador) juega menos rondas del Roguelite, al menos dos */
    this.etapas = M.rondas ? Array.from({ length: Math.max(2, Math.round(M.rondas * k)) }, (_, i) => ({ nombre: 'Ronda ' + (i + 1) }))
      : M.etapas.map((c, i) => ({ ...c, nombre: M.nombrar ? M.nombrar(this, i) : c.nombre, ...(c.dur ? { dur: c.dur * k } : {}), ...(c.meta ? { meta: Math.max(c.nivel != null ? 2 : 3, Math.round(c.meta * k)) } : {}) }));
    this.metaTrenes = Math.max(2, Math.round(12 * k));
    this.hechas = []; this.et = null; this.i = -1; this.hojas = 0; this.racha = 0; this.mejorRacha = 0; this.puntos = 0;
    this.pausado = false; this.terminado = false; this.resultado = null; this.mensaje = M.ayuda; this.elegir = null;
    this.vidas = 1; this.escudos = 0; this.mul = 1; this.extraT = 0; this.mejoras = [];
    this._siguiente();
  }
  get nombreEtapa() { return this.M.rondas ? (this.etapas[this.i]?.nombre || '') + (this._tit ? ' · ' + this._tit : '') : this.etapas[this.i]?.nombre || ''; }
  /* el reloj del panel: lo que le queda a la etapa (o lo que lleva, si la etapa no tiene tiempo) */
  get reloj() { const e = this.et; if (!e) return 0; const r = e.restante; return r == null ? e.t : r; }
  get cuentaAtras() { return this.et?.restante != null; }
  get multiplicador() { return this.racha >= 10 ? 2 : 1; }
  _siguiente() {
    this.i++; const sub = azarCon((this.semilla ^ Math.imul(this.i + 1, 0x9E3779B1)) >>> 0 || 7);
    if (this.M.rondas) { const [tit, crear] = RONDAS_ROGUELITE[this.i % RONDAS_ROGUELITE.length]; this._tit = tit; this.et = crear(sub, this); this.mensaje = tit + ': ' + this._ayudaDe(this.et); }
    else { this.et = this.M.crear(this.etapas[this.i], sub, this); if (this.i > 0) this.mensaje = '▶ ' + this.etapas[this.i].nombre + ' · ' + this.M.ayuda; }
    if (this.lento !== 1 && this.et.escalar && this.et.tipo !== 'metroplus') this.et.escalar(this.lento);
  }
  _ayudaDe(e) { return { espejos: 'gira los espejos hasta el lector.', conexiones: 'cierra el circuito.', laberinto: 'llega a la flor.', semaforero: 'que pasen sin chocar.', desvios: 'cada pieza a su color.' }[e.tipo] || ''; }
  /* «Sin prisa» (A‑8): estira o encoge lo que le falta a la etapa (en el Metroplús, todo va más despacio) */
  escalar(k) { if (!(k > 0) || this.terminado) return; this.lento *= k; this.et?.escalar?.(k); }
  _pagar(n) { const h = Math.max(0, Math.round(n)); this.hojas += h; return h; }
  /* lo que pasó en la etapa: paga, sube o rompe la racha y cuenta lo que dice el panel */
  _evento(e) {
    if (!e) return null; const M = this.M;
    if (this.M.rondas) {   // en el Roguelite los aciertos no pagan uno por uno: la ronda paga al final
      if (e.tipo === 'choque' || e.tipo === 'error') this.racha = 0; else if (e.tipo === 'paso' || e.tipo === 'entrega') { this.racha++; this.mejorRacha = Math.max(this.mejorRacha, this.racha); }
      return e;
    }
    if (M.malos?.includes(e.tipo)) { this.racha = 0; this.mensaje = { choque: '¡Choque! La racha vuelve a cero.', error: '✗ ' + (this.et.T?.error || 'Equivocado') + '. La racha vuelve a cero.', trancon: '¡Trancón! Una entrada quedó tapada mucho rato.' }[e.tipo] || this.mensaje; return e; }
    const base = M.pago?.[e.tipo];
    if (base) {
      this.racha++; this.mejorRacha = Math.max(this.mejorRacha, this.racha);
      const h = this._pagar(M.extra ? base + M.extra(e) : base * this.multiplicador);
      if (e.tipo === 'tren') this.mensaje = '🚆 ¡Sale el tren lleno! +' + h + ' ' + this.sim; else if (e.tipo === 'bus') this.mensaje = '🚌 Metroplús a tiempo · +' + h + ' ' + this.sim + (e.combo > 1 ? ' (×' + e.combo + ')' : '');
      else if (e.tipo === 'parada') this.mensaje = '🚏 Parada atendida · +' + h + ' ' + this.sim;
      e.hojas = h;
    }
    return e;
  }
  /* cerrar la etapa: paga su bono y pasa a la siguiente (en el Roguelite, primero se escoge la mejora) */
  _cerrarEtapa() {
    const e = this.et; if (!e || e.contado) return null; e.contado = true;
    const r = resumenEtapa(e);
    if (this.M.rondas) {
      const fallida = e.fallo(); r.fallida = fallida;
      if (fallida) { if (this.escudos > 0) { this.escudos--; this.mensaje = '🛡️ El escudo aguantó el tropiezo.'; } else { this.vidas = 0; this.hechas.push(r); this.terminar('fin'); return { tipo: 'error' }; } }
      const pts = Math.max(15, Math.round((e.puntos() || 25) * this.mul)); this.puntos += pts; r.puntos = pts;
      this.hechas.push(r);
      if (this.hechas.length >= this.etapas.length) { this.puntos += 80; this.terminar('fin'); return { tipo: 'resuelto' }; }
      /* una de tres mejoras al azar */
      const pool = MEJORAS_ROGUELITE.slice(); this.elegir = [];
      while (this.elegir.length < 3 && pool.length) this.elegir.push(pool.splice(Math.floor(this.azar() * pool.length), 1)[0]);
      this.mensaje = (fallida ? '' : '✓ ') + 'Ronda ' + this.hechas.length + ' superada · +' + pts + ' puntos. Escoge una mejora.';
      return { tipo: 'resuelto' };
    }
    r.ganado = this.M.ganado ? this.M.ganado(e) : r.ganado;
    const b = this.M.bono ? this.M.bono(r) : 0; this._pagar(b); r.bono = b; this.hechas.push(r);
    if (r.ganado) this.mensaje = '✓ ' + this.etapas[this.i].nombre + (b ? ' · +' + b + ' ' + this.sim : '') + (this.M.estrellas ? ' · ' + '★'.repeat(this.M.estrellas(r)) : '');
    else this.mensaje = '⏱ ' + this.etapas[this.i].nombre + ': ' + (e.tipo === 'metroplus' ? 'sin vidas.' : e.tipo === 'desvios' && e.reparto ? 'sin vidas.' : 'se acabó el tiempo.');
    if (this.hechas.length >= this.etapas.length) { this.terminar('fin'); return { tipo: r.ganado ? 'resuelto' : 'tiempo' }; }
    const msj = this.mensaje; this._siguiente(); this.mensaje = msj + ' Sigue: ' + this.etapas[this.i].nombre + '.';
    return { tipo: r.ganado ? 'etapa' : 'tiempo' };
  }
  /* ev: { tipo: tocar (x, y en las unidades de la etapa) | boton (k) | mover (d: 0 N, 1 E, 2 S, 3 O) | activar | numero (n) |
     mejora (k) | pausar } */
  accion(ev) {
    if (this.terminado || !ev) return null;
    if (ev.tipo === 'pausar') { this.pausado = !this.pausado; this.mensaje = this.pausado ? 'En pausa. Toca ▶ para seguir.' : this.M.ayuda; return { tipo: 'pausa' }; }
    if (this.pausado) return null;
    if (this.elegir) {
      const k = ev.tipo === 'mejora' ? ev.k : ev.tipo === 'numero' ? ev.n : -1, pk = this.elegir[k]; if (!pk) return null;
      this._mejora(pk); return { tipo: 'mejora' };
    }
    const E = this.et; if (!E) return null; let r = null;
    if (ev.tipo === 'tocar' && Number.isFinite(ev.x) && Number.isFinite(ev.y)) r = E.tocar(ev.x, ev.y);
    else if (ev.tipo === 'boton') { const B = { calle: 0, avenida: 1, desvio1: 0, desvio2: 1 }, D = { arriba: 0, derecha: 1, abajo: 2, izquierda: 3 }; if (ev.k in D) r = E.mover?.(D[ev.k]) ?? null; else if (ev.k in B) r = E.boton?.(B[ev.k]) ?? null; }
    else if (ev.tipo === 'mover' && ev.d >= 0 && ev.d <= 3) r = E.mover?.(ev.d) ?? null;
    else if (ev.tipo === 'activar') r = E.activar?.() ?? null;
    else if (ev.tipo === 'numero' && ev.n >= 0) r = E.boton?.(ev.n) ?? null;
    r = this._evento(r);
    if (E.done) return this._cerrarEtapa() || r;
    return r;
  }
  _mejora(pk) {
    this.mejoras.push(pk.id); this.elegir = null;
    if (pk.id === 'tiempo') this.extraT += 10; else if (pk.id === 'escudo') this.escudos++; else if (pk.id === 'bono') this.mul = +(this.mul * 1.35).toFixed(2); else if (pk.id === 'calma') { this.puntos += 40; this.extraT += 5; }
    this._siguiente(); this.mensaje = pk.icono + ' ' + pk.nombre + '. ' + this.mensaje;
  }
  /* dt en segundos del juego; la etapa avanza a pasitos (para que nadie se pase un PARE en un cuadro lento) */
  paso(dt) {
    if (this.terminado || this.pausado || this.elegir || !(dt > 0)) return null;
    let ev = null;
    for (let r = dt; r > 1e-6 && !this.et.done;) { const h = Math.min(r, 1 / 30); r -= h; const e = this._evento(this.et.paso(h)); if (e) ev = e; }
    if (this.et.done) ev = this._cerrarEtapa() || ev;
    return ev;
  }
  metas() { return this.M.metas(this); }
  terminar(motivo = 'fin') {
    if (this.terminado) return this.resultado;
    this.terminado = true; this.elegir = null;
    if (this.M.rondas) this.hojas = Math.round(this.puntos / 3);   // cinco rondas perfectas dan unos 150 puntos de hojas, como un turno excelente de los demás
    const metas = this.metas(), todas = metas.every(m => m.ok), bono = motivo === 'fin' && todas ? 15 : 0;
    const pct = motivo === 'fin' ? (this.novedad?.que_cambia?.bono_hojas_pct || 0) : 0;
    this.hojas = Math.round((this.hojas + bono) * (1 + pct / 100));
    this.resultado = { motivo, modo: this.modo, hojas: this.hojas, bono, pct, novedad: pct ? this.novedad.nombre : null, metas, cumplio: metas[0].ok, mejorRacha: this.mejorRacha,
      etapas: this.hechas.length, ...this.M.datos(this) };
    return this.resultado;
  }
  /* lo que pinta el panel; `ver` le da el turno vivo para dibujar cada cuadro (es una función: JSON no la copia) */
  vista() {
    const M = this.M;
    return { modo: this.modo, titulo: M.icono + ' ' + M.nombre, etapa: { i: Math.min(this.i, this.etapas.length - 1), n: this.etapas.length, nombre: this.nombreEtapa },
      relojSeg: Math.ceil(Math.max(0, this.reloj)), cuentaAtras: this.cuentaAtras, hojas: this.hojas, racha: this.racha, combo: this.multiplicador, pausado: this.pausado,
      mensajeGomez: this.mensaje, botones: this.elegir ? [] : botonesDe(this), elegir: this.elegir ? this.elegir.map(p => ({ ...p })) : null, edicion: M.edicion, moneda: this.sim,
      vidas: M.rondas ? this.vidas + (this.escudos ? ' + 🛡️' + this.escudos : '') : (this.et?.tipo === 'metroplus' || this.et?.reparto ? this.et.vidas : null),
      puntos: M.rondas ? this.puntos : null, terminado: this.terminado, ver: () => this };
  }
  /* lo que se ve en el tablero, en datos: la prueba en el navegador juega mirándolo, como una persona (sin la solución) */
  tablero() {
    const E = this.et; if (!E) return null; const base = { tipo: E.tipo, tam: { ...E.tam } };
    switch (E.tipo) {
      case 'conexiones': return { ...base, W: E.W, H: E.H, m: E.m.slice(), cursor: E.cursor, giros: E.giros, ganado: E.ganado };
      case 'espejos': return { ...base, n: E.n, celda: E.celda.slice(), cursor: E.cursor, giros: E.giros, antena: E.sy, lector: [E.tx, E.ty], llega: E.traza().llega, ganado: E.ganado };
      case 'laberinto': return { ...base, n: E.n, muro: E.muro.slice(), bola: [E.bx, E.by], flor: [E.gx, E.gy], movidas: E.movidas, ganado: E.ganado };
      case 'semaforero': return { ...base, go: E.go.slice(), pasaron: E.pasaron, meta: E.meta, choques: E.choques };
      case 'desvios': return { ...base, g: { ...E.g }, sw: E.sw.slice(), ok: E.ok, errores: E.errores, pide: E.reparto ? E.pide.slice() : null, trenes: E.trenes ?? 0, vidas: E.vidas,
        cosas: E.cosas.map(it => ({ k: it.k, s: it.s, r1: it.r1 ?? null, r2: it.r2 ?? null })) };
      case 'metroplus': return { ...base, luces: E.X.map(X => X.verde), cruces: E.X.map(X => [X.x, X.y]), buses: E.buses, meta: E.meta, vidas: E.vidas };
      default: return base;
    }
  }
  /* la persona de prueba (Node): juega la etapa como el bot del original */
  bot(err = 0) {
    if (this.terminado || this.pausado) return null;
    if (this.elegir) return this.accion({ tipo: 'mejora', k: 0 });
    const r = this._evento(this.et.bot ? this.et.bot(err) : null);
    if (this.et.done) return this._cerrarEtapa() || r;
    return r;
  }
}
