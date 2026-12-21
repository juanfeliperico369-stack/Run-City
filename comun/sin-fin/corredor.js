/* Run City · el corredor sin fin sobre una ruta de verdad (B2 del pedido del autor del 12‑dic). Es común a la carrera de Run City y
   a la Carrera 3D de EnCicla 3D. Este archivo no dibuja nada (eso lo hace escena.js) y no sabe de qué juego es: eso lo pone la
   «fuente» de la ruta de cada juego.
   - La lógica es la de Run Scooter entera (run-scooter.js, generado, que no se edita):
     · los 4 carriles de 1,6 m: el 0 y el 1 vienen de frente, el 2 y el 3 van contigo;
     · los obstáculos con lo que piden: saltar, agacharse, la rampa o esquivar;
     · el salto a pie que trepa solo (parkour) y la velocidad que sube con la distancia;
     · el impulso y el freno, las entregas, los trucos, las barandas y el combo;
     · los poderes, los rivales, la policía y los perros.
   - RutaReal: la pista es una polilínea del valle ([x este, h altura, z norte]) con su distancia acumulada.
     · La s de Run Scooter es la distancia por la ruta, la x es el lado (positiva a la derecha) y la y la altura sobre la ruta.
     · La pendiente de verdad entra por g.pend(s): las subidas cuestan y las bajadas desbocan, como en el original.
   - La fuente de cada juego alarga la ruta por delante y anuncia:
     · las esquinas de verdad, donde la ruta llega a un cruce con otras salidas. Como en Run Scooter: en el carril 1 se dobla a la
       izquierda, en el 4 a la derecha y en el medio se sigue derecho;
     · los cruces con semáforo de verdad, con su fase (X.fase) y, si los carros son los del tráfico del valle, X.real.
   - Corredor: el bucle de Run Scooter.
     · Avanza a paso fijo de 1/120 s, con la cola de hasta 4 órdenes (L, R, U, D, B, K/k, Q, E).
     · El bot del original (aiThink) sirve para la demostración y las pruebas.
     · El JUGO: lo que cada evento suena, vibra, dice, sacude y suelta en chispas, sacado de main.js y render.js de Run Scooter. */
import * as RS from './run-scooter.js';
export { RS };
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

export class RutaReal {
  constructor(puntos = []) { this.p = []; this.s = []; this.i = 1; this.agregar(puntos); }
  get L() { return this.s.length ? this.s[this.s.length - 1] : 0; }
  get n() { return this.p.length; }
  /* suma puntos al final (los repetidos, a menos de 5 cm, se saltan); una altura que falte toma la del punto anterior */
  agregar(puntos) {
    for (const q of puntos) {
      if (!q || !Number.isFinite(q[0]) || !Number.isFinite(q[2])) continue;
      const u = this.p[this.p.length - 1], h = Number.isFinite(q[1]) ? q[1] : (u ? u[1] : 0);
      if (u) { const d = Math.hypot(q[0] - u[0], q[2] - u[2]); if (d < 0.05) continue; this.s.push(this.s[this.s.length - 1] + d); } else this.s.push(0);
      this.p.push([q[0], h, q[2]]);
    }
    return this;
  }
  /* deja los n primeros puntos (al doblar en una esquina, la ruta se corta allí y sigue por la salida elegida) */
  recortar(n) { n = Math.max(1, Math.min(this.p.length, n)); this.p.length = n; this.s.length = n; this.i = Math.min(this.i, Math.max(1, n - 1)); }
  /* el índice del punto más cercano a s, por arriba */
  indice(s) { return this._tramo(limitar(s, 0, this.L)); }
  /* el tramo i (de p[i‑1] a p[i]) que contiene s; el cursor recuerda el último, porque la carrera casi siempre avanza */
  _tramo(s) {
    const S = this.s, n = S.length; if (n < 2) return 1;
    const i = Math.min(Math.max(1, this.i), n - 1);
    if (S[i - 1] <= s && s <= S[i]) return i;
    if (s > S[i] && i + 1 < n && s <= S[i + 1]) return (this.i = i + 1);
    let lo = 1, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (S[m] < s) lo = m + 1; else hi = m; }
    return (this.i = lo);
  }
  punto(s) {
    const P = this.p; if (P.length < 2) { const q = P[0] || [0, 0, 0]; return [q[0], q[1], q[2]]; }
    s = limitar(s, 0, this.L); const i = this._tramo(s), a = P[i - 1], b = P[i], l = this.s[i] - this.s[i - 1] || 1, f = (s - this.s[i - 1]) / l;
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  /* en s: la posición, el rumbo suavizado de s − 3 a s + 3 m (las esquinas de la polilínea no dan latigazos), el rumbo en ángulo
     (desde el norte, en el sentido del reloj, como el del jugador de Run City) y la pendiente (sube +) */
  en(s, out = {}) {
    const q = this.punto(s), a = this.punto(s - 3), b = this.punto(s + 3);
    let hx = b[0] - a[0], hz = b[2] - a[2]; const l = Math.hypot(hx, hz);
    if (l > 1e-6) { hx /= l; hz /= l; } else { hx = out.hx ?? 0; hz = out.hz ?? 1; }
    const ds = Math.min(this.L, s + 3) - Math.max(0, s - 3);
    out.x = q[0]; out.h = q[1]; out.z = q[2]; out.hx = hx; out.hz = hz; out.rumbo = Math.atan2(hx, hz);
    out.pend = ds > 0.5 ? limitar((b[1] - a[1]) / ds, -0.35, 0.35) : 0;
    return out;
  }
  /* un punto de la lógica (s, el lado x, la altura y) en el valle: la derecha de la ruta es (hz, −hx) */
  aMundo(s, x = 0, y = 0, out = {}) { this.en(s, out); out.x += out.hz * x; out.z -= out.hx * x; out.h += y; return out; }
}

/* lo que no puede quedar encima de un cruce ni en la entrada de una esquina (los muros de un tramo angosto y el separador sí) */
const QUITABLE = o => !o.T.moving && o.t !== 'wall' && o.t !== 'median';
/* lo mínimo entre dos cruces con semáforo, para que el ritmo sea el de Run Scooter y no un pare y siga cada cuadra */
export const SEPARACION_CRUCES = 300;

export class Corredor {
  /* fuente (de cada juego): extender(corredor) → true si alargó la ruta (y anunció sus esquinas y cruces con corredor.esquina y
     corredor.cruce); tomar(corredor, esquina, opción): sigue la ruta por la salida elegida (ya cortada en la esquina).
     opciones: lo de newGame de Run Scooter (up, perks, fit, inj, vup, pet, mult, evt, letters, cluesLeft…). */
  constructor({ ruta, fuente = null, veh = 'bike', semilla = (Math.random() * 2 ** 31) >>> 0, entregas = true, separacionCruces = SEPARACION_CRUCES, opciones = {} }) {
    this.ruta = ruta; this.fuente = fuente; this.cola = []; this.acc = 0; this.eventos = []; this.bot = false; this.habilidad = 1;
    this.separacionCruces = separacionCruces; this.sUltCruce = -1e9; this.sCruces = []; this.nCruces = 0; this.sinSalida = false; this._q = {};
    this._xs = []; this._esq = []; this.g = null;
    this.alargar(0);
    /* los cruces y las esquinas que ya se conocen entran con los ganchos, antes de que Run Scooter genere lo primero */
    this.g = RS.newGame({ seed: semilla >>> 0, veh: RS.VEHI[veh] ? veh : 'bike', mult: 1, hb: true, ...opciones, ganchos: {
      pend: s => this.ruta.en(s, this._q).pend,
      sinEsquinas: !!fuente, sinCruces: !!fuente,
      alDoblar: (g, c, dir) => this._doblar(c, dir),
      xs: this._xs, corners: this._esq
    } });
    if (!entregas) { this.g.nextDel = Infinity; this.g.dels.length = 0; }
    this._despejar();
  }
  get vivo() { return !!this.g && this.g.p.alive; }
  /* una orden del jugador, como key() de Run Scooter: hasta 4 en cola (soltar el freno siempre entra) */
  pedir(k) { const g = this.g; if (g && g.p.alive && (this.cola.length < 4 || k === 'k')) this.cola.push(k); }
  /* que la ruta llegue hasta donde Run Scooter genera (VIEW = 190 m) y un poco más */
  alargar(desde = this.g ? this.g.p.s : 0) {
    const meta = desde + RS.VIEW + 90; let n = 0;
    while (!this.sinSalida && this.ruta.L < meta && n++ < 60) if (!this.fuente || !this.fuente.extender(this)) this.sinSalida = true;
  }
  /* un cruce con semáforo de verdad en s (datos: fase(t) → la fase en la escala de Run Scooter, real si los carros son del valle) */
  cruce(s, datos = {}) {
    if (s - this.sUltCruce < this.separacionCruces || (this.g && s < this.g.p.s + 40)) return false;
    this.sUltCruce = s; this.sCruces.push(s); if (this.sCruces.length > 12) this.sCruces.shift();
    const X = { s, off: (s * 0.37) % RS.CYC, id: ++this.nCruces, pass: 0, wait: 0, ...datos };
    (this.g ? this.g.xs : this._xs).push(X); return true;
  }
  /* una esquina de verdad en s, en el punto iRuta de la ruta: opciones = [{ giro (rad, izquierda −), … }], defecto = la que la ruta ya sigue */
  esquina(s, iRuta, opciones, defecto) {
    const izq = opciones.filter(o => o.giro < -0.35).sort((a, b) => a.giro - b.giro)[0] || null, der = opciones.filter(o => o.giro > 0.35).sort((a, b) => b.giro - a.giro)[0] || null;
    if (!izq && !der) return null;
    if (this.g && s < this.g.p.s + 30) return null;
    const c = { s, z: 0, L: { z: 0, n: 2 }, R: { z: 0, n: 2 }, done: 0, ai: null, real: true, iRuta, opciones, izq, der, defecto, prep: 0 };
    (this.g ? this.g.corners : this._esq).push(c); return c;
  }
  /* doblar en una esquina de verdad: Run Scooter lo pide (turnAt) con el carril; si hay salida por ese lado, la ruta se corta en la
     esquina y sigue por ella, y lo que se había generado más allá se quita, como en turnAt (sin la calle angosta inventada) */
  _doblar(c, dir) {
    const g = this.g, P = g.p, op = dir < 0 ? c.izq : c.der;
    if (!op || op === c.defecto || !this.fuente) { RS.ev(g, 'straight', c); return; }
    /* primero se quita lo que había más allá de la esquina, y después la fuente anuncia lo de la calle nueva */
    const cut = c.s + 1, keep = o => o.s < cut;
    g.obs = g.obs.filter(o => o.T.moving ? o.s < c.s - 12 : o.s - o.hd < cut);
    g.coins = g.coins.filter(keep); g.items = g.items.filter(keep); g.dels = g.dels.filter(keep); g.crs = g.crs.filter(keep); g.shops = g.shops.filter(keep); g.xs = g.xs.filter(keep);
    g.scen = g.scen.filter(sc => sc.s < cut - 2); g.corners = g.corners.filter(x => x.s <= c.s);
    g.nars = g.nars.filter(n => n.a < cut); g.parks = g.parks.filter(p => p[0] < cut); g.forks = g.forks.filter(f => f.a < cut); g.tuns = g.tuns.filter(t => t[0] < cut);
    g.nar = g.park = g.fork = null; g.lf = g.lf.map(x => Math.min(x, cut)); g.resv = g.resv.map(x => Math.min(x, cut));
    /* doblar abre otra edición, como en el original */
    const Z = RS.zinfo(g, c.s), sq = g.zseq || RS.ZSEQ, kz = Math.max(0, sq.indexOf(Z.z)), zn = sq[(kz + 1 + Math.floor(g.rng() * (sq.length - 1))) % sq.length];
    g.zt = g.zt.filter(e => e.s < c.s); g.zt.push({ s: c.s, z: zn, ed: Z.ed + 1 }); g.nextGate = c.s + 1000;
    g.genS = c.s + 14; g.scenS = c.s + 0.5; g.nextSeg = Math.max(g.nextSeg, c.s + 160 + g.rng() * 200); g.sideBusy = [c.s + 22, c.s + 22]; g.nextDel = Math.max(g.nextDel, c.s + 30);
    /* la separación se sigue contando desde el último cruce antes de la esquina (aunque la lógica ya lo haya olvidado) */
    this.sCruces = this.sCruces.filter(x => x < cut); this.sUltCruce = this.sCruces.length ? this.sCruces[this.sCruces.length - 1] : -1e9;
    this.ruta.recortar(c.iRuta + 1); this.sinSalida = false;
    this.fuente.tomar(this, c, op);
    if (g.pol) { if (g.pol.k === 'pol') { g.escapes++; g.score += 300 * g.mult; RS.ev(g, 'polEsc'); } g.pol = null; }
    if (g.riv) { if (g.riv.ah) { g.duels++; g.score += 150 * g.mult; RS.ev(g, 'rivShake', g.riv); } g.riv = null; g.nextRiv = P.s + 600; }
    g.turns++; g.score += 50 * g.mult; RS.style(g, 0.25); RS.ev(g, 'turn', { dir, z: zn, n: 2, real: 1, nombre: op.nombre || '' });
    this.alargar();
  }
  /* lo que Run Scooter acaba de generar encima de un cruce de verdad o en la entrada de una esquina se quita (el original deja esos
     tramos libres), y en la esquina se ponen las páginas guía en los carriles por donde se dobla, como en genSeg */
  _despejar() {
    const g = this.g;
    for (const X of g.xs) if (!X.prep && g.genS > X.s + 8) { X.prep = 1; g.obs = g.obs.filter(o => !QUITABLE(o) || Math.abs(o.s - X.s) > o.hd + 6); g.dels = g.dels.filter(d => Math.abs(d.s - X.s) > 10); }
    for (const c of g.corners) if (c.real && !c.prep && g.genS > c.s + 14) {
      c.prep = 1; g.obs = g.obs.filter(o => o.T.moving ? Math.abs(o.R - c.s) > 30 : (!QUITABLE(o) || o.s + o.hd < c.s - 42 || o.s - o.hd > c.s + 12));
      g.dels = g.dels.filter(d => d.s < c.s - 42 || d.s > c.s + 12); g.items = g.items.filter(i => i.s < c.s - 42 || i.s > c.s + 12);
      if (c.izq) RS.coinLine(g, 0, c.s - 40, 6, 0.8, 3); if (c.der) RS.coinLine(g, 3, c.s - 40, 6, 0.8, 3);
    }
  }
  /* avanzar dt segundos de juego: el paso fijo de Run Scooter (1/120 s, hasta 14 por cuadro) con la cola de órdenes */
  paso(dt) {
    const g = this.g; if (!g) return;
    this.alargar();
    this.acc += limitar(dt, 0, 0.1); let n = 0;
    while (this.acc >= RS.DT && n < 14) {
      let inp = this.cola.shift() || null;
      if (this.bot && n % 3 === 0) inp = RS.aiThink(g, this.habilidad) || inp;
      if (this.bot && !inp && (g._bt = (g._bt || 0) + 1) % 40 === 0 && g.p.en > g.enMax * 0.5 && !g.p.brake) inp = 'B';
      RS.step(g, RS.DT, inp); this.acc -= RS.DT; n++;
    }
    if (n >= 14) this.acc = 0;
    this._despejar();
    for (const e of g.ev) this.eventos.push(e);
    g.ev.length = 0;
  }
  tomarEventos() { const e = this.eventos; this.eventos = []; return e; }
  /* la esquina de verdad que viene (para el letrero y el aviso), a menos de 90 m */
  esquinaQueViene() { const g = this.g; return g.corners.find(c => c.real && !c.done && c.s - g.p.s < 90 && c.s - g.p.s > -1) || null; }
  estado() {
    const g = this.g, P = g.p;
    return { s: P.s, v: P.v, carril: P.lane, x: P.x, y: P.y, aire: P.air, agachado: P.crouch > 0, vivo: P.alive, puntos: Math.round(g.score), monedas: g.coinsRun, combo: g.combo,
      energia: g.enMax ? P.en / g.enMax : 0, impulso: P.boost, tambaleo: P.stumble, saltos: g.jumps, parkour: g.vaults, trucos: g.tricks, entregas: g.deliv, cruces: g.crossN, civico: g.civic,
      rojos: g.redRuns, esquinas: g.turns, edicion: g.edition, causa: g.cause, ruta: Math.round(this.ruta.L) };
  }
}

/* ---------- el jugo de Run Scooter: lo que cada evento suena, vibra, dice, sacude y suelta (de su main.js y su render.js) ---------- */
const PODERES = { magnet: '∩ IMÁN', turbo: '⚡ TURBO', x2: '×2 PUNTOS', shield: '⛑ CASCO PROTECTOR', glide: '☂ PARAGUAS PLANEADOR: ¡a volar!' };
const ICONO_ENTREGA = { per: '📰', rev: '📖', cor: '✉', pos: '🖼', kio: '📦' };
const ALIENTO = { h: 'aliento', e: 'batería', m: 'gasolina', f: 'combustible' };
/* chispas: { n, color, rapidez, tamaño, vida, sube, gravedad } en el punto del evento (de RN.emit de Run Scooter) */
const CH = (n, color, rapidez, tam, vida, sube = 3, grav = 1) => ({ n, color, rapidez, tam, vida, sube, grav });
/* devuelve { sonido, vibra, texto (el globo corto), mal (el globo en rojo), aviso (el letrero), temblor, aterriza, chispas, en } o null */
export function jugo(e, g) {
  const m = g.mult || 1, fmt = RS.fmtN, P = g.p, aqui = { s: P.s, x: P.x, y: P.y };
  switch (e.k) {
    case 'coin': return { sonido: 'coin', chispas: CH(3, '#ffc23a', 3, 0.09, 0.35), en: { s: e.a.s, x: e.a.x, y: e.a.y } };
    case 'jump': case 'jump2': case 'duck': case 'lane': case 'pEnd': return { sonido: e.k };
    case 'land': return { sonido: 'land', aterriza: Math.min(1, 0.35 + e.a), chispas: e.a > 0.35 ? CH(6, '#cfc4a8', 3, 0.1, 0.4, 1.5) : null, en: { ...aqui, y: 0.1 } };
    case 'smash': return { sonido: 'smash', chispas: CH(10, e.a.t === 'cone' ? '#ff5a2a' : '#e8e4c4', 7, 0.16, 0.8, 5), en: { s: e.a.s, x: e.a.x, y: 0.8 } };
    case 'shield': return { sonido: 'shield', temblor: 0.5, chispas: CH(14, '#39c8ff', 6, 0.12, 0.8, 4), en: { ...aqui, y: 1 } };
    case 'trick': return { sonido: 'trick', texto: '🛹 ' + e.a.name + ' +' + fmt(e.a.pts) };
    case 'trickGo': return { sonido: 'trick' };
    case 'trickMiss': return { sonido: 'dmiss', mal: 'Truco a medias · sin puntos' };   /* (Run Scooter 2.6) frena un poco, ya no tumba */
    case 'pad': return { sonido: 'power', texto: '⚡ ¡IMPULSOR! +energía' };
    case 'rest': return { sonido: 'power', aviso: '🌳 Descansaste: energía al máximo' };
    case 'stumble': return { sonido: 'stumble', vibra: 40, temblor: 0.35, chispas: CH(8, '#b9a88a', 4, 0.12, 0.5, 2), en: { ...aqui, y: 0.2 } };
    case 'crash': return { sonido: 'crash', vibra: [60, 40, 90], temblor: 0.9, chispas: CH(16, '#e8e4c4', 8, 0.15, 1, 5), en: { ...aqui, y: 0.8 } };
    case 'fall': return { sonido: 'stumble', vibra: 40, texto: '¡Al piso! El estilo vuelve a ×1' };
    case 'power': return { sonido: 'power', aviso: PODERES[e.a] || 'PODER', chispas: CH(10, '#39c8ff', 3, 0.06, 0.45, 3.5, 0.4), en: { ...aqui, s: P.s + 0.5, y: 1.4 } };
    case 'gift': {
      const a = e.a, t = a.k === 'coins' || a.k === 'big' ? '🎁 REGALO: ◉ ' + a.a + ' monedas' : a.k === 'star' ? '🎁 REGALO: ✦ 1 estrella' : a.k === 'power' ? '🎁 REGALO: poder ' + String(a.a).toUpperCase() : '🎁 REGALO: algo para tu vestuario';
      return { sonido: 'gift', aviso: t, chispas: CH(10, '#ff2fb3', 3, 0.06, 0.45, 3.5, 0.4), en: { ...aqui, s: P.s + 0.5, y: 1.4 } };
    }
    case 'clue': return { sonido: 'clue', aviso: '📰 ¡Una página perdida!', chispas: CH(14, '#2dffb3', 5, 0.1, 0.9, 4, 0.2), en: { ...aqui, s: P.s + 1, y: 1.2 } };
    case 'letter': return { sonido: 'clue', texto: '🔤 LETRA ' + e.a };
    case 'zone': return { sonido: 'zone', edicion: e.a };
    case 'turn': return { sonido: 'near', vibra: 25, temblor: 0.15, aviso: (e.a.dir < 0 ? '↰ ' : '↱ ') + (e.a.nombre ? 'Doblaste a ' + e.a.nombre : e.a.dir < 0 ? 'Doblaste a la izquierda' : 'Doblaste a la derecha') };
    case 'straight': return null;
    case 'revive': return { sonido: 'revive' };
    case 'boost': return { sonido: 'pump', bombeo: e.a };
    case 'deliver': return { sonido: 'deliver', vibra: 15, texto: (ICONO_ENTREGA[e.a.k] || '✉') + (e.a.q === 2 ? ' ¡PERFECTA! +' : ' ' + RS.DEL[e.a.k][2] + ' +') + fmt(e.a.pts) + (g.dStreak > 1 ? ' · racha ×' + g.dStreak : '') };
    case 'dnone': return { mal: 'Nada que entregar de ese lado', espera: 1.5 };
    case 'dstolen': return { sonido: 'dmiss', mal: '🏁 ' + e.a.name + ' te quitó una entrega' };
    case 'dmiss': return { sonido: 'dmiss', mal: '✉ Entrega perdida' };
    case 'vault': return { sonido: 'jump', chispas: CH(5, '#cfc4a8', 3, 0.09, 0.4, 2), en: { ...aqui, y: 0.4 } };
    case 'near': return { sonido: 'near', texto: '¡ROZADA! +' + Math.round(15 * m), chispas: CH(4, '#ffffff', 2, 0.05, 0.3, 1, 0), en: { s: P.s, x: (P.x + e.a.x) / 2, y: 1 } };
    case 'grindOn': return { sonido: 'grind', texto: '¡BARANDA! desliza y suma', chispas: CH(6, '#ffc23a', 4, 0.06, 0.35, 2.5), en: { ...aqui, y: P.y + 0.05 } };
    case 'grind': return { sonido: 'grind', chispas: CH(6, '#ffc23a', 4, 0.06, 0.35, 2.5), en: { ...aqui, y: P.y + 0.05 } };
    case 'brake': return { sonido: 'brake' };
    case 'noen': return { sonido: 'dmiss', mal: 'Sin ' + (ALIENTO[g.veh.kind] || 'energía') + ' · espera a recuperar', espera: 1.2 };
    case 'combo': return { sonido: 'combo' };
    case 'rival': return { sonido: 'zone', aviso: '🏁 ' + e.a.name + ' viene a pasarte: usa ⚡ y no lo dejes' };
    case 'rivPass': return { sonido: 'dmiss', mal: '🏁 ' + e.a.name + ' te pasó · −' + Math.round(40 * m) };
    case 'rivWin': return { sonido: 'rank', texto: '🏁 ¡Pasaste a ' + e.a.name + '! +' + Math.round(250 * m) };
    case 'rivLost': return { aviso: '🏁 ' + e.a.name + ' se escapó' + (e.a.st ? ' con ' + e.a.st + ' entrega(s) tuya(s)' : '') };
    case 'rivShake': return { sonido: 'rank', aviso: '🏁 Despistaste a ' + e.a.name + ' en la esquina' };
    case 'chase': return e.a === 'pol' ? { sonido: 'siren', aviso: '🚓 ¡Exceso de velocidad! Acelera a fondo o frena y cambia de carril' } : { sonido: 'bark', aviso: '🐕 ¡Te persigue un perro! Acelera o frena para calmarlo' };
    case 'polEsc': return { sonido: 'rank', texto: '🚓 ¡Lo perdiste! +' + Math.round(300 * m) };
    case 'polDodge': return { sonido: 'rank', texto: '🚓 ¡Maniobra evasiva! +' + Math.round(400 * m) };
    case 'polFine': return { sonido: 'crash', vibra: 60, mal: '🚓 Multa por exceso: −◉ ' + e.a };
    case 'dogCalm': return { texto: '🐕 El perro se calmó' };
    case 'dogEsc': return { texto: '🐕 ¡Lo dejaste atrás! +' + Math.round(80 * m) };
    case 'dogBite': return { sonido: 'bark', mal: '🐕 ¡Te alcanzó el perro!' };
    case 'redrun': return { sonido: 'siren', mal: '🚦 ¡Te pasaste el rojo!' };
    case 'civic': return { sonido: 'buy', texto: '🚦 Buen ciudadano +' + Math.round(60 * m) };
    case 'crit': return { sonido: 'warn' };
    case 'critHit': return { chispas: CH(10, '#f4f1e6', 5, 0.08, 0.7, 4), en: { s: e.a.s, x: e.a.x, y: 0.4 } };
    case 'splash': return { sonido: 'duck' };
    case 'sand': return Math.random() < 0.5 ? { chispas: CH(3, '#e8cf8f', 2.5, 0.08, 0.4, 1.5), en: { ...aqui, y: 0.1 } } : null;
    case 'bump': return { aterriza: 0.5 };
    case 'drill': return { sonido: 'rank', vibra: 30, aviso: '🎯 Reto ' + e.a.i + ' cumplido: ' + e.a.t };
    default: return null;
  }
}
