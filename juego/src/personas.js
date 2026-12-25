/* Run City · la gente con sentido (B5 del pedido del autor del 12‑dic; § 3.4 y § 3.5 del relevo del sábado).
   Antes, la gente del valle (cine.js) deambulaba al azar. Ahora cada persona tiene su día:
   - una rutina por hora con destinos reales (su personalidad, de contenido/run-city/personalidades-valle.json, y queHace). A las 8
     la ejecutiva va a la oficina y entra por una puerta. A las 12 el estudiante busca una venta abierta de la calle viva y compra. A
     las 10 el abuelo lee la prensa en una banca del parque. A las 18 el vendedor espera el bus en el paradero. A las 21 el hincha
     comenta el partido en la esquina;
   - camina por los andenes de la red vial, por la derecha. Dobla en las esquinas y cruza por la cebra. Donde hay semáforo espera el
     rojo de los carros de la vía que cruza (las dos fases: faseEje y ejeCruce, de trafico-principal.js);
   - los objetos ofrecen acciones: la banca, sentarse (y leer); el paradero, esperar (sentado, o de pie con el celular); la venta,
     comprar; la esquina, conversar; la cancha, ver el partido; la plaza, el espectáculo de quien toca en la calle; el parque,
     estirar o tomar fotos; la puerta y la estación, entrar. Al salir, la gente también sale por las puertas;
   - los grupos conversan mirándose y con gestos: uno habla y los demás asienten, y el turno rota;
   - se esquivan: se corren a la derecha con quien viene de frente, frenan detrás de quien va despacio, rodean a quien está quieto
     y se apartan del jugador;
   - la inteligencia completa (esquivar y mirar las luces) va solo a menos de 60 m del jugador; más lejos, cada uno sigue su camino;
   - el cuerpo es el de comun/modelos/cuerpo.js: once huesos, y toda la multitud en una malla instanciada, en una llamada de dibujo,
     con los clips en el sombreador (§ 3.4: multitudes instanciadas; § 3.5: el esqueleto, opción A, armado en código).
   Las bancas propias van en los parques, las plazas, junto a las canchas, los juegos y las UVA; los paraderos (el de Run City, de
   paradero-bus.js), en las avenidas, uno cada 300 m más o menos, donde cabe. No toca mundo.js ni calzadas.js: lee lo que el mundo ya ofrece (datos, nodos,
   _tramosDeNodo, sueloEn, alturaCalle, rejObs, enPieza). Para no poner una banca sobre un árbol, anota dónde quedó el decorado de
   cada sector, solo leyendo (envuelve _ponerUtileria en este mundo, sin cambiarla).
   ?personas=0 la apaga, y vuelve la gente de antes.
   En EnCicla 3D y El Metro 3D va quieta (andan: false): solo la gente que está haciendo algo (sentada en las bancas, esperando en
   los paraderos, comprando, conversando, viendo el partido o el espectáculo), porque la que camina y cruza es la de cada juego, con
   sus semáforos. En El Metro 3D, sin paraderos (paraderos: false): ya tiene los suyos. */
import { THREE } from './motor.js';
import { materialPlano, rgb, azar } from '../../comun/modelos/malla.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { cuerpoConHuesos, atributosDeInstancia, conHuesos, CLIP } from '../../comun/modelos/cuerpo.js';
import { paraderoAlimentador } from '../../comun/modelos/paradero-bus.js';
import { persona as crearPersona, queHace } from './procedural.js';
import { faseEje, ejeCruce } from './trafico-principal.js';
import { abierto, enTramo, largoDe, acumulados, dentroPol } from './calle-viva.js';

const PIELES = ['#a8754e', '#6b4428', '#f0c9a8', '#c98e62', '#8d5a3b', '#e0b08a', '#7a4e33'];
const CAMISAS = ['#ff5a2a', '#2dffb3', '#a42cff', '#ffc23a', '#39a0ff', '#e8e4c4', '#c0191c', '#2f8a3f', '#f4f1e6', '#1d4e79', '#ff8fb1', '#7fd1c7', '#f2e86d', '#9b6b4a'];
const ROPAS = ['#2f4a6e', '#22252b', '#b59a6a', '#6f747b', '#5a4030', '#1d2a44', '#3b5f8a', '#7a2f3a', '#e8e4dc'];
const PELOS = ['#1b1714', '#2a1d16', '#3a2618', '#5a3a22', '#1b1714', '#7a2a1c'];
const CANAS = ['#9a9a9a', '#cfccc6', '#e3e0da'];
const AEROPUERTO = new Set(['pista', 'plataforma', 'rodaje']);
const CAMINABLE = new Set(['local', 'avenida', 'peatonal']);
const SUELO_BANCA = new Set(['pasto', 'tierra', 'anden', 'arena']);
const DOS_PI = Math.PI * 2;
/* el paradero de Run City (paraderoAlimentador de paradero-bus.js): 7,2 m de largo y 2,8 de fondo, mira hacia +X (la calzada), la
   banca de madera en x = −0,42 y el tótem en z = +3,12. Donde se sienta y donde se espera de pie, en ese marco (x hacia la calzada,
   z a lo largo); y lo que no se atraviesa: el vidrio de atrás con sus columnas, la banca y el tótem */
const SILLAS_PARADERO = [[-0.4, -1.1], [-0.4, 0], [-0.4, 1.1]];
const PIE_PARADERO = [[0.4, -2.75], [0.5, -0.55], [0.35, 2.05]];
const CAJAS_PARADERO = [[-0.98, -0.77, -2.6, 2.6], [-0.7, -0.17, -1.66, 1.66], [0.06, 0.64, 3.03, 3.21]];
const CAJAS_BANCA = [[-0.28, 0.25, -0.82, 0.82]];
const PLATAFORMA = 0.18;

/* qué busca cada actividad de la rutina */
const CATEGORIAS = [
  [/paradero|vuelve en bus/, 'paradero'],
  [/almuerza|desayuna|sale a comer/, 'comer'],
  [/prensa|ajedrez|vende en el parque/, 'banca'],
  [/estira/, 'estira'],
  [/fotos|recorrido/, 'foto'],
  [/comenta el partido|sale a bailar/, 'tertulia'],
  [/ve el partido|entrena a los niños|juega con los amigos/, 'cancha'],
  [/misa|rosario|comedor/, 'plaza'],
  [/vuelve a la casa|baja a vender|sube a la vereda/, 'estacion'],
  [/toca en la calle|ensaya|pinta|vende en el centro|surte en la plaza/, 'show'],
  [/pedido|entrena en la ruta|corta las flores|hora pico/, 'pasea']
];
export const categoria = que => { if (!que) return 'pasea'; for (const [re, c] of CATEGORIAS) if (re.test(que)) return c; return 'edificio'; };
/* cuánta gente sale a la calle a cada hora (de 0 a 1) */
export const densidadGente = h => h < 5 ? 0.15 : h < 6 ? 0.35 : h < 9 ? 1 : h < 11 ? 0.75 : h < 14 ? 1 : h < 16 ? 0.8 : h < 19.5 ? 1 : h < 22 ? 0.6 : 0.25;

/* el giro de la persona (mira hacia −Z) para que mire hacia (dx, dz) del juego, con z hacia el norte */
const giro = (dx, dz) => Math.atan2(-dx, dz);
function hashTexto(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const esVial = t => !!t && t.red === 'vial' && t.puntos?.length > 1 && t.desde !== t.hasta && !AEROPUERTO.has(t.tipo);
export const caminable = t => esVial(t) && CAMINABLE.has(t.tipo) && !t.nivel;
const semiCalzada = t => (Number.isFinite(t.calzada_m) ? t.calzada_m : (t.ancho_m || 7)) / 2;
/* a qué distancia del eje de la vía va el andén por donde se camina: la mitad de la calzada y la mitad del andén (en el Centro el
   andén mide 1,3 m: se camina a 0,65 m del borde). En una peatonal, a un cuarto de su ancho, a cada lado */
const ACERA = new WeakMap();
export function acera(t) {
  let o = ACERA.get(t); if (o !== undefined) return o;
  const w = t.ancho_m || 7;
  if (t.tipo === 'peatonal') o = Math.max(0.6, (Number.isFinite(t.calzada_m) ? t.calzada_m : w) / 4);
  else { const c = Number.isFinite(t.calzada_m) ? t.calzada_m : w, a = Number.isFinite(t.anden_m) ? t.anden_m : Math.max(1, (w - c) / 2); o = c / 2 + Math.min(1.6, Math.max(0.55, a / 2)); }
  ACERA.set(t, o); return o;
}
const CAJA = new WeakMap();
function caja(t) {
  let c = CAJA.get(t);
  if (!c) { c = [Infinity, Infinity, -Infinity, -Infinity]; for (const p of t.puntos) { c[0] = Math.min(c[0], p[0]); c[1] = Math.min(c[1], p[1]); c[2] = Math.max(c[2], p[0]); c[3] = Math.max(c[3], p[1]); } CAJA.set(t, c); }
  return c;
}
/* el punto de un tramo más cercano a (x, z): su s, la distancia con signo (+ a la derecha de desde → hasta) y el punto */
export function proyectar(t, x, z) {
  const P = t.puntos, A = acumulados(t); let mejor = null;
  for (let i = 1; i < P.length; i++) {
    const ax = P[i - 1][0], az = P[i - 1][1], dx = P[i][0] - ax, dz = P[i][1] - az, l2 = dx * dx + dz * dz || 1e-9;
    let f = ((x - ax) * dx + (z - az) * dz) / l2; f = f < 0 ? 0 : f > 1 ? 1 : f;
    const px = ax + dx * f, pz = az + dz * f, e2 = (x - px) * (x - px) + (z - pz) * (z - pz);
    if (!mejor || e2 < mejor.e2) { const l = Math.sqrt(l2); mejor = { e2, s: A[i - 1] + f * l, d: ((x - px) * dz - (z - pz) * dx) / l, x: px, z: pz }; }
  }
  return mejor;
}
const punto = (t, s, off) => { const q = enTramo(t, s); return { x: q.x + q.dz * off, z: q.z - q.dx * off }; };
const angulo = a => { a %= DOS_PI; return a > Math.PI ? a - DOS_PI : a < -Math.PI ? a + DOS_PI : a; };

export class Personas {
  constructor({ escena, mundo, calidad = 'media', semilla = 31, personalidades = null, calleViva = null, estaciones = [], reloj = null, activo = true, andan = true, paraderos = true }) {
    this.escena = escena; this.mundo = mundo; this.calidad = calidad; this.P = personalidades; this.calleViva = calleViva; this.andan = andan !== false; this.conParaderos = paraderos !== false;
    this.activo = !!activo && !!escena && !!mundo;
    this.estaciones = (estaciones || []).filter(e => e && Array.isArray(e.posicion));
    this.reloj = typeof reloj === 'function' ? reloj : () => this.t;   // el reloj de los semáforos: el de los carros (trafico.t)
    this.gente = []; this.grupos = []; this.colocados = new Map(); this.listoDesde = new Map(); this.objetos = []; this.viales = []; this.nodosCerca = [];
    this.reservas = new Map(); this._nodos = new Map(); this.largoCerca = 0;
    this.t = 0; this.hora = 12; this.uT = { value: 0 }; this.tTramos = 0; this.tRevisar = 0; this.tNacer = 0; this.tObjetos = 0; this.lleno = false; this.cambioObjetos = true;
    this.cuenta = { salieron: 0, entraron: 0, cruces: 0, rojos: 0, esquivan: 0, apartan: 0, compras: 0, sentadas: 0, esperas: 0, charlas: 0, partidos: 0, shows: 0, saludos: 0 };
    let sa = (semilla >>> 0) || 1; this.azar = () => { sa ^= sa << 13; sa ^= sa >>> 17; sa ^= sa << 5; return (sa >>> 0) / 4294967296; };
    this._o = new THREE.Object3D(); this._c = new THREE.Color(); this._id = 0;
    if (!this.activo) return;
    this.max = calidad === 'alta' ? 90 : calidad === 'baja' ? 36 : 64;
    this.maxObj = { banca: calidad === 'baja' ? 60 : 120, paradero: 24 };
    /* dónde quedó el decorado de cada sector (árboles, postes, bancas y flores): solo se lee, para no poner nada encima */
    const m = mundo;
    if (typeof m._ponerUtileria === 'function' && !m._mueblesB5) {
      const original = m._ponerUtileria; m._mueblesB5 = new Map(); this._gancho = original; this._ganchoPropio = Object.prototype.hasOwnProperty.call(m, '_ponerUtileria');
      m._ponerUtileria = function (s, puestos, ...resto) { try { if (s && Array.isArray(puestos)) this._mueblesB5.set(s.id, puestos.slice()); } catch { } return original.call(this, s, puestos, ...resto); };
    }
    this.matPlano = materialPlano({ emision: 0.25 });
    const geo = atributosDeInstancia(cuerpoConHuesos(), this.max);
    this.malla = new THREE.InstancedMesh(geo, conHuesos(materialPlano({ emision: 0.15 }), this.uT), this.max);
    this.malla.name = 'personas'; this.malla.count = 0; this.malla.frustumCulled = false; this.malla.setColorAt(0, this._c.setRGB(1, 1, 1)); escena.add(this.malla);
    const fija = (nombre, g, n) => { const M = new THREE.InstancedMesh(g, this.matPlano, n); M.name = nombre; M.count = 0; M.frustumCulled = false; M.castShadow = calidad !== 'baja'; escena.add(M); return M; };
    this.mallaBanca = fija('personas-bancas', CIUDAD.banca().geometria(), this.maxObj.banca);
    this.mallaParadero = fija('personas-paraderos', paraderoAlimentador().geometria(), this.maxObj.paradero);
  }

  /* ---- quién sale a la calle ---- */
  _quien() {
    let q = null; const h = this.hora, noche = h >= 21 || h < 5;
    for (let k = 0; k < 6; k++) { q = crearPersona(Math.floor(this.azar() * 4294967296), this.P); if (!q || !noche || q.rutina[q.rutina.length - 1].hora >= 19) break; }
    return q;
  }
  _nueva(q, nino = false) {
    const r = this.azar, P = this.P, pick = l => rgb(l[Math.floor(r() * l.length)]);
    const mujer = !!(q && P?.nombres?.mujer?.includes(q.nombre.split(' ')[0])), viejo = !!(q && q.edad >= 62);
    const vBase = nino ? 1.1 + r() * 0.3 : viejo ? 0.85 + r() * 0.2 : q?.arquetipo === 'domiciliario' ? 1.6 + r() * 0.2 : 1.22 + r() * 0.3;
    return {
      id: ++this._id, persona: q, nino, x: 0, z: 0, y: null, tY: 0, ry: 0, ryObj: 0, hx: 0, hz: 1, v: 0, vBase, fase: r() * 6.28, clip: 'caminar', k: 0, semilla: r() * 6.28,
      plan: [], tramo: null, s: 0, off: 0, meta: null, decisiones: 0, vueltas: 0, desvio: 0, desvioObj: 0, vMax: Infinity, reserva: null, grupo: null, que: null, cat: null, despues: null,
      enAccion: false, esperaLuz: false, fuera: false, saludo: 0, celular: r() < 0.35,
      escala: nino ? 0.62 + r() * 0.12 : viejo ? 0.92 + r() * 0.06 : 0.93 + r() * 0.13,
      camisa: pick(CAMISAS), piel: pick(PIELES), ropa: pick(ROPAS), pelo: viejo ? pick(CANAS) : pick(PELOS),
      falda: !nino && mujer && r() < 0.4 ? 1 : 0, peloLargo: (mujer ? r() < 0.68 : r() < 0.07) ? 1 : 0, bolso: q?.arquetipo === 'estudiante' ? (r() < 0.85 ? 1 : 0) : (r() < 0.22 ? 1 : 0)
    };
  }

  /* ---- la red de andenes cercana ---- */
  _tramos(x, z) {
    const viales = [], vistos = new Set(), nodos = []; let L = 0;
    for (const s of this.mundo.datos.values()) {
      const T = s.tamano_m || this.mundo.idx?.tamano || 250, o = s.origen;
      if (o && (x < o[0] - 200 || x > o[0] + T + 200 || z < o[1] - 200 || z > o[1] + T + 200)) continue;
      for (const t of s.tramos || []) {
        if (vistos.has(t) || !caminable(t)) continue; vistos.add(t);
        const b = caja(t), d = Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3]));
        if (d < 170) { viales.push(t); if (d < 100) L += largoDe(t); }
      }
      for (const n of s.nodos || []) { const p = n.posicion; if (p && Math.abs(p[0] - x) < 120 && Math.abs(p[1] - z) < 120) nodos.push(n.id); }
    }
    this.viales = viales; this.largoCerca = L; this.nodosCerca = nodos;
  }
  /* el andén más cercano a un punto: el tramo, su s y el lado (off con signo), y el punto del andén */
  _acceso(x, z, rmax = 45) {
    let mejor = null;
    for (const t of this.viales) {
      const b = caja(t); if (x < b[0] - rmax || x > b[2] + rmax || z < b[1] - rmax || z > b[3] + rmax) continue;
      const p = proyectar(t, x, z), d = Math.abs(p.d); if (d > rmax) continue;
      if (!mejor || d < mejor.d) mejor = { t, s: p.s, d, lado: p.d >= 0 ? 1 : -1 };
    }
    if (!mejor) return null;
    const t = mejor.t, L = largoDe(t), s = Math.min(L - 0.3, Math.max(0.3, mejor.s)), off = mejor.lado * acera(t), q = punto(t, s, off);
    return { t, s, off, x: q.x, z: q.z };
  }
  /* las vías de un cruce, ordenadas por su rumbo (en el sentido del reloj desde el norte), y a qué distancia del centro se cruza: en
     la cebra, con tres vías o más; en una curva o una unión de dos tramos, casi en el nodo */
  _brazos(id) {
    const m = this.mundo, rev = m._revNodos ?? 0, c = this._nodos.get(id);
    if (c && c.rev === rev && this.t - c.t0 < 3) return c;
    const n = m.nodos?.get(id); if (!n || !n.posicion) return null;
    const P = n.posicion, brazos = [];
    for (const t of m._tramosDeNodo ? m._tramosDeNodo(id) : []) {
      if (!esVial(t) || (t.desde !== id && t.hasta !== id)) continue;
      const L = largoDe(t), d = Math.min(8, L / 2), q = enTramo(t, t.desde === id ? d : L - d);
      let ux = q.x - P[0], uz = q.z - P[1]; const l = Math.hypot(ux, uz); if (l < 1e-6) continue; ux /= l; uz /= l;
      let ang = Math.atan2(ux, uz); if (ang < 0) ang += DOS_PI;
      brazos.push({ t, ux, uz, ang, camina: caminable(t), o: acera(t), sale: t.desde === id });
    }
    brazos.sort((a, b) => a.ang - b.ang);
    const dc = brazos.length >= 3 ? Math.max(...brazos.map(b => semiCalzada(b.t))) + 2.6 : 0.6;
    const r = { rev, t0: this.t, n, P, brazos, dc }; this._nodos.set(id, r);
    if (this._nodos.size > 4000) this._nodos.clear();
    return r;
  }

  /* ---- la ruta: por los andenes, de esquina en esquina ---- */
  /* en la esquina: por dónde sigue (la vía que lleva a su destino, o más o menos derecho si pasea), por qué andén, y qué calles cruza
     para llegar ahí, por la cebra. Con semáforo, en el rojo de los carros de esa vía */
  _enNodo(a, id, tLlega, lado) {
    const C = this._brazos(id), B = C ? C.brazos : [], N = B.length, k = B.findIndex(b => b.t === tLlega);
    if (k < 0) { this._volver(a); return; }
    if (++a.decisiones > 14 && a.meta) this._olvidar(a);
    const meta = a.meta, acc = meta && meta.acc;
    let m = -1, ladoMeta = 0;
    if (acc) { const i = B.findIndex(b => b.t === acc.t); if (i >= 0) { m = i; ladoMeta = (B[i].sale ? 1 : -1) * (acc.off >= 0 ? 1 : -1); } }
    if (m < 0) {
      let mejor = Infinity;
      for (let i = 0; i < N; i++) {
        if (!B[i].camina || (i === k && N > 1)) continue;
        let costo;
        if (meta) { const vx = meta.x - C.P[0], vz = meta.z - C.P[1], l = Math.hypot(vx, vz) || 1; costo = 1 - (B[i].ux * vx + B[i].uz * vz) / l; }
        else costo = 1 + (B[i].ux * B[k].ux + B[i].uz * B[k].uz);
        costo += this.azar() * (meta ? 0.5 : 1.2);
        if (costo < mejor) { mejor = costo; m = i; }
      }
    }
    if (m < 0) { this._volver(a); return; }
    /* el andén de salida: el de su destino, o el que pide cruzar menos calles. Las esquinas se cuentan en el sentido del reloj: la
       esquina i queda entre la vía i y la i + 1, al lado derecho de la vía i (mirando hacia afuera del cruce) */
    const sec0 = lado > 0 ? k : (k - 1 + N) % N;
    let plan = null;
    for (const ld of ladoMeta ? [ladoMeta] : N === 1 ? [lado] : [1, -1]) {
      const sec = ld > 0 ? m : (m - 1 + N) % N, cw = (sec - sec0 + N) % N, ccw = (sec0 - sec + N) % N;
      for (const [pasos, sentido] of [[cw, 1], [ccw, -1]]) { const c = pasos + this.azar() * 0.4; if (!plan || c < plan.c) plan = { c, ld, pasos, sentido }; }
    }
    const P = C.P, dc = C.dc, luz = C.n.cruce === 'semaforo';
    const borde = (i, s) => { const b = B[i]; return [P[0] + b.ux * dc + s * b.uz * b.o, P[1] + b.uz * dc - s * b.ux * b.o]; };
    let desde = borde(k, lado);
    const ir = (p, cruza = null) => a.plan.push({ tipo: 'ir', x: p[0], z: p[1], cruza });
    /* dentro de una esquina: derecho, o rodeándola por afuera si es más ancha que un ángulo llano (la curva de una sola calle) */
    const rodear = (s, hacia) => {
      if (Math.hypot(hacia[0] - desde[0], hacia[1] - desde[1]) < 0.4) { desde = hacia; return; }
      if (N >= 2) {
        const i0 = s, i1 = (s + 1) % N; let w = B[i1].ang - B[i0].ang; if (w <= 0) w += DOS_PI;
        if (w > 2.8) { const mid = B[i0].ang + w / 2, r = Math.max(B[i0].o, B[i1].o) / Math.max(0.3, Math.sin(w / 2)); ir([P[0] + Math.sin(mid) * r, P[1] + Math.cos(mid) * r]); }
      }
      ir(hacia); desde = hacia;
    };
    const cruce = b => ({ P, e: luz ? ejeCruce(this.mundo, C.n, B[b].ux, B[b].uz) : -1 });
    let sec = sec0;
    for (let j = 0; j < plan.pasos; j++) {
      if (plan.sentido > 0) { const b = (sec + 1) % N; rodear(sec, borde(b, -1)); ir(borde(b, 1), cruce(b)); desde = borde(b, 1); sec = b; }
      else { const b = sec; rodear(sec, borde(b, 1)); ir(borde(b, -1), cruce(b)); desde = borde(b, -1); sec = (sec - 1 + N) % N; }
    }
    rodear(sec, borde(m, plan.ld));
    this._seguir(a, C, B[m], plan.ld);
  }
  /* sigue por el tramo de la vía b, por su andén ld (+ a la derecha mirando hacia afuera del cruce), hasta la otra esquina o hasta
     donde está su destino */
  _seguir(a, C, b, ld) {
    const t = b.t, L = largoDe(t), off = (b.sale ? ld : -ld) * b.o, lejos = b.sale ? t.hasta : t.desde, Cf = this._brazos(lejos), dcF = Cf ? Cf.dc : 0.6;
    const s0 = b.sale ? Math.min(C.dc, L / 2) : Math.max(L - C.dc, L / 2), s1 = b.sale ? Math.max(s0, L - dcF) : Math.min(s0, dcF);
    const acc = a.meta && a.meta.acc;
    if (acc && acc.t === t) {
      const mismo = (acc.off >= 0) === (off >= 0);
      if (mismo || t.tipo !== 'avenida') {
        a.plan.push({ tipo: 'tramo', t, s0, s1: acc.s, off });
        if (!mismo) { const q = punto(t, acc.s, acc.off); a.plan.push({ tipo: 'ir', x: q.x, z: q.z, cruza: { P: null, e: -1 } }); }   // en una calle de barrio se cruza por la mitad
        this._llegar(a); return;
      }
    }
    a.plan.push({ tipo: 'tramo', t, s0, s1, off });
    a.plan.push({ tipo: 'nodo', id: lejos, t, lado: (b.sale ? -1 : 1) * (off >= 0 ? 1 : -1) });
  }
  /* desde donde está en un tramo: hacia la esquina que lo acerca a su destino (o la de su rumbo, si pasea) */
  _rutaDesdeTramo(a) {
    const t = a.tramo, L = largoDe(t), acc = a.meta && a.meta.acc;
    if (acc && acc.t === t && ((acc.off >= 0) === (a.off >= 0) || t.tipo !== 'avenida')) {
      a.plan.push({ tipo: 'tramo', t, s1: acc.s, off: a.off });
      if ((acc.off >= 0) !== (a.off >= 0)) { const q = punto(t, acc.s, acc.off); a.plan.push({ tipo: 'ir', x: q.x, z: q.z, cruza: { P: null, e: -1 } }); }
      this._llegar(a); return;
    }
    const nD = this.mundo.nodos?.get(t.desde), nH = this.mundo.nodos?.get(t.hasta);
    let haciaHasta;
    if (a.meta && nD && nH) haciaHasta = Math.hypot(nH.posicion[0] - a.meta.x, nH.posicion[1] - a.meta.z) < Math.hypot(nD.posicion[0] - a.meta.x, nD.posicion[1] - a.meta.z);
    else haciaHasta = a.rumbo ? a.rumbo > 0 : this.azar() < 0.5;
    const lejos = haciaHasta ? t.hasta : t.desde, Cf = this._brazos(lejos), dcF = Cf ? Cf.dc : 0.6;
    a.plan.push({ tipo: 'tramo', t, s1: haciaHasta ? Math.max(a.s, L - dcF) : Math.min(a.s, dcF), off: a.off });
    a.plan.push({ tipo: 'nodo', id: lejos, t, lado: (haciaHasta ? -1 : 1) * (a.off >= 0 ? 1 : -1) });
  }
  /* la esquina no ha llegado (su sector no está cargado) o es un fondo ciego: se devuelve por el mismo andén */
  _volver(a) {
    const t = a.tramo;
    if (!t || ++a.vueltas > 5) { if (!t || !a.cerca) { this._olvidar(a); a.plan.length = 0; a.plan.push({ tipo: 'entra' }); return; } a.vueltas = 3; }
    const L = largoDe(t), haciaDesde = a.s > L / 2, lejos = haciaDesde ? t.desde : t.hasta, Cf = this._brazos(lejos), dcF = Cf ? Cf.dc : 0.6;
    a.plan.push({ tipo: 'tramo', t, s1: haciaDesde ? Math.min(a.s, dcF) : Math.max(a.s, L - dcF), off: a.off });
    a.plan.push({ tipo: 'nodo', id: lejos, t, lado: (haciaDesde ? 1 : -1) * (a.off >= 0 ? 1 : -1) });
  }
  /* del andén a su sitio: a la banca, al puesto, al grupo o a la puerta */
  _llegar(a) {
    const M = a.meta, S = M.sitio;
    for (const p of M.via || []) a.plan.push({ tipo: 'ir', x: p[0], z: p[1], suelto: true });
    if (S.antes) a.plan.push({ tipo: 'ir', x: S.antes[0], z: S.antes[1], suelto: true });
    else a.plan.push({ tipo: 'ir', x: S.x, z: S.z, suelto: true });
    a.plan.push(M.entra ? { tipo: 'entra', x: S.xi, z: S.zi } : { tipo: 'accion', sitio: S, dur: S.dur, grupo: M.grupo || null });
  }
  _soltar(a) {
    if (a.reserva) { if (this.reservas.get(a.reserva) === a) this.reservas.delete(a.reserva); a.reserva = null; }
    if (a.grupo) { const g = a.grupo, i = g.miembros.indexOf(a); if (i >= 0) g.miembros.splice(i, 1); if (g.habla >= g.miembros.length) g.habla = 0; if (g.centro === a) g.fin = true; a.grupo = null; }
  }
  _olvidar(a) { this._soltar(a); a.meta = null; }

  /* ---- qué hace ahora y adónde va ---- */
  _planear(a) {
    if (a.fuera) return;
    if (!this.andan) { a.fuera = true; return; }   // quieta: al terminar lo suyo se va (lejos del jugador)
    let cat = a.despues; a.despues = null;
    a.que = a.persona ? queHace(a.persona, this.hora) : null;
    if (!cat) cat = a.nino ? 'edificio' : categoria(a.que);
    a.cat = cat; a.decisiones = 0; a.vueltas = 0;
    this._olvidar(a); a.meta = this._destino(a, cat);
    if (!a.tramo) {
      const acc = this._acceso(a.x, a.z, 45);
      if (!acc) { a.plan.push({ tipo: 'entra' }); return; }
      a.plan.push({ tipo: 'ir', x: acc.x, z: acc.z, suelto: true }, { tipo: 'anden', t: acc.t, s: acc.s, off: acc.off }, { tipo: 'ruta' });
      return;
    }
    this._rutaDesdeTramo(a);
  }
  _destino(a, cat) {
    let d = null;
    switch (cat) {
      case 'banca': case 'plaza': d = this._aBanca(a, 130, cat === 'banca' && /prensa|ajedrez/.test(a.que || '') ? 1 : 0); break;
      case 'paradero': d = this._aParadero(a, 170) || this._aBanca(a, 80, 0); break;
      case 'comer': d = this._aVenta(a, 130); if (d) a.despues = 'comerSentado'; else d = this._aBanca(a, 90, 0); break;
      case 'comerSentado': d = this._aBanca(a, 60, 0, 'come en la banca'); break;
      case 'tertulia': d = this._aGrupo(a, 'charla'); break;
      case 'cancha': d = this._aGrupo(a, 'partido') || this._aBanca(a, 100, 0); break;
      case 'show': d = this._aGrupo(a, 'show', { unirse: false }); break;   // quien toca o pinta arma su propio espectáculo
      case 'pasea': if (this.azar() < 0.3) d = this._aGrupo(a, 'show', { crear: false }); break;   // y quien pasa a veces se detiene a mirar
      case 'estira': case 'foto': d = this._aParque(a, cat); break;
      case 'estacion': d = this._aEstacion(a); break;
    }
    if (!d && cat !== 'pasea' && cat !== 'foto' && cat !== 'estira' && cat !== 'show' && this.azar() < (cat === 'edificio' || cat === 'estacion' || cat === 'plaza' ? 0.9 : 0.4)) d = this._aPuerta(a);
    return d;
  }
  _reservar(a, clave) { if (this.reservas.has(clave)) return false; this.reservas.set(clave, a); a.reserva = clave; return true; }
  /* una silla libre en una banca o un paradero cercano (lee: 1 si lee la prensa o juega ajedrez) */
  _aBanca(a, rmax, lee = 0, que = null) {
    let mejor = null;
    for (const o of this.objetos) {
      if (o.tipo !== 'banca' || o === a.ultimo || !o.acc) continue;
      const d = Math.hypot(o.x - a.x, o.z - a.z); if (d > rmax || (mejor && d >= mejor.d)) continue;
      const i = o.sillas.findIndex((_, k) => !this.reservas.has(o.id + ':' + k)); if (i >= 0) mejor = { d, o, i };
    }
    if (!mejor) return null;
    const { o, i } = mejor, S = o.sillas[i]; if (!this._reservar(a, o.id + ':' + i)) return null;
    a.ultimo = o;
    return { tipo: 'banca', x: o.x, z: o.z, acc: o.acc, sitio: { x: S[0], z: S[1], ry: o.ry, h: o.h, antes: [S[0] + o.fx * 0.55, S[1] + o.fz * 0.55], clip: 'sentado', k: lee, dur: 35 + this.azar() * 75, que: que || (lee ? 'lee en la banca' : 'descansa en la banca') } };
  }
  _aParadero(a, rmax) {
    let mejor = null;
    for (const o of this.objetos) { if (o.tipo !== 'paradero') continue; const d = Math.hypot(o.x - a.x, o.z - a.z); if (d <= rmax && (!mejor || d < mejor.d)) mejor = { d, o }; }
    if (!mejor) return null;
    const o = mejor.o, libres = [...o.sillas.map((S, k) => ['s' + k, S, true]), ...o.pie.map((S, k) => ['p' + k, S, false])].filter(([k]) => !this.reservas.has(o.id + ':' + k));
    if (!libres.length) return null;
    const [k, S, sentado] = libres[this.azar() < 0.6 ? 0 : Math.floor(this.azar() * libres.length)]; if (!this._reservar(a, o.id + ':' + k)) return null;
    return { tipo: 'paradero', x: o.x, z: o.z, acc: o.acc, sitio: { x: S[0], z: S[1], ry: o.ry, h: o.h + (sentado ? 0.13 : PLATAFORMA), antes: sentado ? [S[0] + o.fx * 0.55, S[1] + o.fz * 0.55] : null, clip: sentado ? 'sentado' : (a.celular ? 'espera' : 'quieto'), k: 0, dur: 30 + this.azar() * 80, que: 'espera el bus' } };
  }
  /* una venta abierta de la calle viva (no la carreta que camina): se compra a un lado de quien ya está comprando */
  _aVenta(a, rmax) {
    const cv = this.calleViva; if (!cv || !cv.puestos) return null;
    let mejor = null;
    for (const p of cv.puestos) {
      if (p.ambulante || typeof p.donde !== 'function' || !abierto(p.tipo, this.hora)) continue;
      const d = Math.hypot(p.x - a.x, p.z - a.z); if (d > rmax || (mejor && d >= mejor.d)) continue;
      const i = [0, 1].find(k => !this.reservas.has('venta:' + p.id + ':' + k)); if (i !== undefined) mejor = { d, p, i };
    }
    if (!mejor) return null;
    const { p, i } = mejor, [x, z] = p.donde(i ? -0.95 : 0.95, 1.6), acc = this._acceso(x, z, 35); if (!acc || !this._reservar(a, 'venta:' + p.id + ':' + i)) return null;
    return { tipo: 'venta', x, z, acc, sitio: { x, z, ry: giro(p.x - x, p.z - z), clip: 'compra', k: 0, dur: 6 + this.azar() * 7, que: 'compra en la venta' } };
  }
  _aParque(a, cat) {
    for (let k = 0; k < 6; k++) {
      const h = this._hito(a.x, a.z, 130, ['parque', 'plaza']); if (!h) return null;
      const c = h.centro || h.posicion, R = Math.max(6, Math.sqrt(h.area_m2 || 900) / 2), an = this.azar() * DOS_PI, r = R * Math.sqrt(this.azar()) * 0.8;
      const x = c[0] + Math.cos(an) * r, z = c[1] + Math.sin(an) * r;
      if ((h.poligono && !dentroPol(x, z, h.poligono)) || !this._suelo(x, z)) continue;
      const acc = this._acceso(x, z, 60); if (!acc) continue;
      const foto = cat === 'foto', dx = foto ? -1 : Math.cos(an + 1), dz = foto ? 0.1 : Math.sin(an + 1);   // las fotos, hacia el occidente: el atardecer
      return { tipo: 'parque', x, z, acc, sitio: { x, z, ry: giro(dx, dz), clip: foto ? 'foto' : 'estira', k: 0, dur: foto ? 6 + this.azar() * 8 : 15 + this.azar() * 20, que: foto ? 'toma fotos' : 'estira en el parque' } };
    }
    return null;
  }
  _aEstacion(a) {
    let mejor = null;
    for (const e of this.estaciones) { const d = Math.hypot(e.posicion[0] - a.x, e.posicion[1] - a.z); if (d < 230 && (!mejor || d < mejor.d)) mejor = { d, e }; }
    if (!mejor) return null;
    const [ex, ez] = mejor.e.posicion, acc = this._acceso(ex, ez, 60); if (!acc) return null;
    const l = Math.hypot(ex - acc.x, ez - acc.z) || 1, x = acc.x + (ex - acc.x) / l * 1.2, z = acc.z + (ez - acc.z) / l * 1.2;
    return { tipo: 'estacion', x, z, acc, entra: true, sitio: { x, z, xi: x, zi: z } };
  }
  /* la puerta de un edificio junto al andén, más adelante en su camino: entra */
  _aPuerta(a) {
    for (let k = 0; k < 6 && this.viales.length; k++) {
      const t = this.viales[Math.floor(this.azar() * this.viales.length)], L = largoDe(t), s = this.azar() * L, off = (this.azar() < 0.5 ? 1 : -1) * acera(t), q = punto(t, s, off);
      const d = Math.hypot(q.x - a.x, q.z - a.z); if (d < 15 || d > 110) continue;
      const p = this._puerta(q.x, q.z, 6); if (!p) continue;
      return { tipo: 'puerta', x: p.x, z: p.z, acc: { t, s, off, x: q.x, z: q.z }, entra: true, sitio: { x: p.x, z: p.z, xi: p.xi, zi: p.zi } };
    }
    return null;
  }
  /* la pared de edificio más cercana a (x, z), a menos de r: la puerta en ella, mirando hacia afuera */
  _puerta(x, z, r = 8) {
    const m = this.mundo; if (!m.rejObs || !m._cerca) return null;
    let mejor = null;
    for (const o of m._cerca(m.rejObs, x, z, r)) {
      const H = o.huella; if (!H || H.length < 3) continue;
      for (let i = 0, j = H.length - 1; i < H.length; j = i++) {
        const ax = H[j][0], az = H[j][1], dx = H[i][0] - ax, dz = H[i][1] - az, l2 = dx * dx + dz * dz; if (l2 < 4) continue;   // paredes de 2 m o más
        let f = ((x - ax) * dx + (z - az) * dz) / l2; f = Math.min(0.85, Math.max(0.15, f));
        const px = ax + dx * f, pz = az + dz * f, d = Math.hypot(x - px, z - pz);
        if (d > 0.2 && d < r && (!mejor || d < mejor.d)) mejor = { d, px, pz, ux: (x - px) / d, uz: (z - pz) / d };
      }
    }
    if (!mejor) return null;
    return { x: mejor.px + mejor.ux * 0.35, z: mejor.pz + mejor.uz * 0.35, xi: mejor.px - mejor.ux * 0.9, zi: mejor.pz - mejor.uz * 0.9 };
  }
  /* un hito cercano de esos tipos (de los sectores cargados) */
  _hito(x, z, rmax, tipos, filtro = null) {
    const lista = [];
    for (const s of this.mundo.datos.values()) {
      const T = s.tamano_m || 250, o = s.origen; if (o && (x < o[0] - rmax || x > o[0] + T + rmax || z < o[1] - rmax || z > o[1] + T + rmax)) continue;
      for (const h of s.hitos || []) { const c = h.centro || h.posicion; if (c && tipos.includes(h.tipo) && Math.hypot(c[0] - x, c[1] - z) < rmax && (!filtro || filtro(h))) lista.push(h); }
    }
    return lista.length ? lista[Math.floor(this.azar() * lista.length)] : null;
  }
  /* suelo donde se puede estar de pie fuera del andén: firme, sin edificio, sin agua y sin pieza */
  _suelo(x, z) {
    const m = this.mundo;
    if (!m.datos.has(m.idSector(x, z))) return false;
    const tipo = m.sueloEn(x, z)?.tipo; if (tipo === 'agua' || tipo === 'edificio') return false;
    if (m.enPieza && m.enPieza(x, z)) return false;
    if (m.rejObs && m._cerca) for (const o of m._cerca(m.rejObs, x, z, 2)) { const b = o.caja; if (b && x > b[0] - 0.3 && x < b[2] + 0.3 && z > b[1] - 0.3 && z < b[3] + 0.3 && (!o.huella || dentroPol(x, z, o.huella))) return false; }
    return true;
  }

  /* ---- los grupos: conversar, ver el partido y el espectáculo de la calle ---- */
  _aGrupo(a, tipo, { unirse = true, crear = true } = {}) {
    let g = null;
    if (unirse) for (const q of this.grupos) if (q.tipo === tipo && !q.fin && q.miembros.length < q.max && Math.hypot(q.x - a.x, q.z - a.z) < (tipo === 'show' ? 60 : 90) && (tipo !== 'show' || q.centro)) { g = q; break; }
    if (!g && crear) g = this._nuevoGrupo(tipo, a.x, a.z, 20, 90, tipo === 'show' ? a : null);
    if (!g) return null;
    g.miembros.push(a); a.grupo = g;
    const S = this._sitioGrupo(g, a);
    return { tipo: 'grupo', x: g.x, z: g.z, acc: g.acc, grupo: g, sitio: { x: S.x, z: S.z, ry: S.ry, clip: S.clip, k: S.k, dur: 25 + this.azar() * 90, que: S.que } };
  }
  /* un grupo nuevo: la charla y el espectáculo, en una esquina o una plaza; el partido, a la orilla de una cancha */
  _nuevoGrupo(tipo, x, z, dMin, dMax, centro = null) {
    const r = this.azar;
    for (let k = 0; k < 6; k++) {
      let gx, gz, fx = 0, fz = 1;
      if (tipo === 'partido') {
        const h = this._hito(x, z, dMax + 40, ['cancha'], q => q.centro && q.largo); if (!h) return null;
        const u = [Math.cos(h.rumbo || 0), Math.sin(h.rumbo || 0)], lado = r() < 0.5 ? 1 : -1, W = (h.ancho || h.largo * 0.6) / 2 + 1.6, a0 = (r() - 0.5) * h.largo * 0.6;
        gx = h.centro[0] + u[0] * a0 - u[1] * W * lado; gz = h.centro[1] + u[1] * a0 + u[0] * W * lado; fx = u[1] * lado; fz = -u[0] * lado;
      } else if (r() < 0.35) {
        const h = this._hito(x, z, dMax + 30, ['plaza', 'parque']); if (!h) continue;
        const c = h.centro || h.posicion, an = r() * DOS_PI, rr = Math.min(14, Math.sqrt(h.area_m2 || 400) / 3) * r();
        gx = c[0] + Math.cos(an) * rr; gz = c[1] + Math.sin(an) * rr; fx = Math.cos(an); fz = Math.sin(an);
      } else {
        if (!this.nodosCerca.length) return null;
        const C = this._brazos(this.nodosCerca[Math.floor(r() * this.nodosCerca.length)]); if (!C || C.brazos.length < 3) continue;
        const b = C.brazos[Math.floor(r() * C.brazos.length)], d = C.dc + 1.6 + r() * 3;
        gx = C.P[0] + b.ux * d + b.uz * b.o; gz = C.P[1] + b.uz * d - b.ux * b.o; fx = b.ux; fz = b.uz;
      }
      const d = Math.hypot(gx - x, gz - z); if (d < dMin || d > dMax || !this._suelo(gx, gz) || this.grupos.some(q => Math.hypot(q.x - gx, q.z - gz) < 6)) continue;
      const acc = this._acceso(gx, gz, 60); if (!acc) continue;
      const g = { id: ++this._id, tipo, x: gx, z: gz, fx, fz, acc, miembros: [], max: tipo === 'charla' ? 2 + Math.floor(r() * 3) : tipo === 'partido' ? 4 + Math.floor(r() * 4) : 5, centro, fin: false, t: 0, dur: !this.andan ? Infinity : tipo === 'charla' ? 40 + r() * 80 : 70 + r() * 130, habla: 0, tHabla: 2 + r() * 3, ang0: r() * DOS_PI };
      this.grupos.push(g); this.cuenta[tipo === 'charla' ? 'charlas' : tipo === 'partido' ? 'partidos' : 'shows']++;
      return g;
    }
    return null;
  }
  /* dónde va cada uno en su grupo, hacia dónde mira y qué hace */
  _sitioGrupo(g, a) {
    const n = Math.max(1, g.miembros.length), i = Math.max(0, g.miembros.indexOf(a));
    if (g.tipo === 'partido') {
      const lx = -g.fz, lz = g.fx, d = (i - (n - 1) / 2) * 0.8;
      return { x: g.x + lx * d, z: g.z + lz * d, ry: giro(g.fx, g.fz), clip: 'mira', k: 0, que: 've el partido' };
    }
    if (g.tipo === 'show') {
      if (a === g.centro) return { x: g.x, z: g.z, ry: giro(g.fx, g.fz), clip: /pinta/.test(a.que || '') ? 'foto' : 'conversa', k: 1, que: a.que || 'toca en la calle' };
      const j = g.centro ? i - 1 : i, m = Math.max(1, n - 1), an = Math.atan2(g.fx, g.fz) + (m > 1 ? (j / (m - 1) - 0.5) * 2.2 : 0), x = g.x + Math.sin(an) * 2.4, z = g.z + Math.cos(an) * 2.4;
      return { x, z, ry: giro(g.x - x, g.z - z), clip: 'mira', k: 0, que: 'mira el espectáculo' };
    }
    const an = g.ang0 + i * DOS_PI / n, r = 0.35 + 0.12 * n, x = g.x + Math.sin(an) * r, z = g.z + Math.cos(an) * r;
    return { x, z, ry: giro(g.x - x, g.z - z), clip: 'conversa', k: g.miembros[g.habla] === a ? 1 : 0, que: 'conversa' };
  }
  _grupos(dt) {
    for (const g of this.grupos) {
      g.t += dt; if (g.t > g.dur) g.fin = true;
      if ((g.tHabla -= dt) <= 0) { g.tHabla = 2.5 + this.azar() * 3.5; if (g.miembros.length) g.habla = Math.floor(this.azar() * g.miembros.length); }
      if (g.tipo === 'charla' && g.t > 8 && g.miembros.length < 2) g.fin = true;
    }
    this.grupos = this.grupos.filter(g => g.miembros.length || (!g.fin && g.t < 20));
  }

  /* ---- las bancas y los paraderos de cada sector: una vez, siempre en el mismo sitio ---- */
  _listo(s) {
    const m = this.mundo, T = s.tamano_m || m.idx?.tamano || 250, cx = s.origen[0] + T / 2, cz = s.origen[1] + T / 2;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const id = m.idSector(cx + i * T, cz + j * T); if (id && !m.datos.has(id)) return false; }
    if (m._mueblesB5 && !m._mueblesB5.has(s.id)) { const t0 = this.listoDesde.get(s.id); if (t0 === undefined) { this.listoDesde.set(s.id, this.t); return false; } if (this.t - t0 < 8) return false; }   // espera su decorado (8 s, si no llega)
    return true;
  }
  _revisarSectores(j) {
    for (const id of this.colocados.keys()) if (!this.mundo.datos.has(id)) { this.colocados.delete(id); this.listoDesde.delete(id); this.mundo._mueblesB5?.delete(id); this.cambioObjetos = true; }
    let cual = null, dMin = 230;
    for (const s of this.mundo.datos.values()) {
      if (this.colocados.has(s.id) || !s.origen) continue;
      const T = s.tamano_m || 250, d = Math.hypot(Math.max(s.origen[0] - j.x, 0, j.x - s.origen[0] - T), Math.max(s.origen[1] - j.z, 0, j.z - s.origen[1] - T));
      if (d <= dMin && this._listo(s)) { dMin = d; cual = s; }
    }
    if (cual) { this._presupuesto = 400; try { this.colocados.set(cual.id, this._colocar(cual)); } catch (e) { this.colocados.set(cual.id, []); } finally { this._presupuesto = undefined; } this.cambioObjetos = true; }
    if (this.cambioObjetos) {
      this.cambioObjetos = false; this.objetos = [];
      for (const l of this.colocados.values()) for (const o of l) { o.acc = o.acc && this.viales.includes(o.acc.t) ? o.acc : this._accesoObjeto(o); this.objetos.push(o); }
    }
  }
  _accesoObjeto(o) { return o.tipo === 'paradero' ? o.acc : this._acceso(o.x + o.fx * 1.5, o.z + o.fz * 1.5, 60); }
  _colocar(s) {
    const m = this.mundo, r = azar(hashTexto(String(s.id)) ^ 0xb5b5b5), lista = [], T = s.tamano_m || m.idx?.tamano || 250, ox = s.origen[0], oz = s.origen[1];
    const enSector = (x, z) => x >= ox && x < ox + T && z >= oz && z < oz + T, muebles = m._mueblesB5?.get(s.id) || [];
    const estorbos = [];
    for (const E of s._estorbos || []) if (E && E.c && E.u) estorbos.push((x, z, R) => { const dx = x - E.c[0], dz = z - E.c[1]; return Math.abs(dx * E.u[0] + dz * E.u[1]) < E.hl + R && Math.abs(-dx * E.u[1] + dz * E.u[0]) < E.hw + R; });
    for (const h of s.hitos || []) {
      if (h.tipo === 'cancha' && h.centro && h.largo) { const u = [Math.cos(h.rumbo || 0), Math.sin(h.rumbo || 0)], c = h.centro, L = h.largo / 2 + 1.5, W = (h.ancho || h.largo) / 2 + 1.5; estorbos.push((x, z, R) => { const dx = x - c[0], dz = z - c[1]; return Math.abs(dx * u[0] + dz * u[1]) < L + R && Math.abs(-dx * u[1] + dz * u[0]) < W + R; }); }
      else if (h.tipo === 'juegos' && h.posicion) { const c = h.posicion; estorbos.push((x, z, R) => Math.hypot(x - c[0], z - c[1]) < 6.5 + R); }
      else if (h.tipo === 'uva' && (h.centro || h.posicion)) { const c = h.centro || h.posicion, rr = (h.radio || 12) + 1.5; estorbos.push((x, z, R) => Math.hypot(x - c[0], z - c[1]) < rr + R); }
    }
    const lejosDe = (x, z, R) => !muebles.some(p => Math.abs(p[0] - x) < R && Math.abs(p[1] - z) < R) && !lista.some(o => Math.hypot(o.x - x, o.z - z) < 3) && !(this.calleViva?.puestos || []).some(p => Math.hypot(p.x - x, p.z - z) < 3.5);
    const firme = (x, z, via = false) => {
      if (this._presupuesto !== undefined && --this._presupuesto < 0) return false;
      if (!enSector(x, z) || !m.datos.has(m.idSector(x, z))) return false;
      const tipo = m.sueloEn(x, z)?.tipo; if (via ? tipo === 'agua' || tipo === 'edificio' || tipo === 'via' : !SUELO_BANCA.has(tipo)) return false;
      if (via && m.ciclovíaCerca && m.ciclovíaCerca(x, z, 0.9)) return false;
      if (m.enRecintoAeropuerto && m.enRecintoAeropuerto(x, z)) return false;
      if (m.enPieza && m.enPieza(x, z)) return false;
      if (m.rejObs && m._cerca) for (const o of m._cerca(m.rejObs, x, z, 2)) { const b = o.caja; if (b && x > b[0] - 0.4 && x < b[2] + 0.4 && z > b[1] - 0.4 && z < b[3] + 0.4) return false; }
      return true;
    };
    /* la banca (CIUDAD.banca): 1,6 m de largo, mira hacia (fx, fz); sus dos puestos, a 0,42 m del centro */
    const banca = (x, z, fx, fz) => {
      const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; const ax = -fz, az = fx;
      if (estorbos.some(e => e(x, z, 1)) || !lejosDe(x, z, 1.6)) return false;
      const pts = [[x, z], [x + ax * 0.85, z + az * 0.85], [x - ax * 0.85, z - az * 0.85], [x + fx * 0.8, z + fz * 0.8]];
      if (!pts.every(([px, pz]) => firme(px, pz))) return false;
      const h = Math.min(...pts.slice(0, 3).map(([px, pz]) => m.alturaCalle(px, pz))); if (!Number.isFinite(h)) return false;
      lista.push({ id: s.id + ':b' + lista.length, tipo: 'banca', x, z, fx, fz, h, ry: giro(fx, fz), sillas: [-0.42, 0.42].map(d => [x - fx * 0.08 + ax * d, z - fz * 0.08 + az * d]), acc: null });
      return true;
    };
    for (const h of s.hitos || []) {
      const c = h.centro || h.posicion; if (!c || !enSector(c[0], c[1])) continue;
      const alrededor = (n, r0, r1, haciaAfuera = false) => { for (let i = 0, ok = 0; i < n * 4 && ok < n; i++) { const an = r() * DOS_PI, d = r0 + (r1 - r0) * r(), x = c[0] + Math.cos(an) * d, z = c[1] + Math.sin(an) * d; if ((!h.poligono || h.tipo !== 'parque' || dentroPol(x, z, h.poligono)) && banca(x, z, (haciaAfuera ? 1 : -1) * Math.cos(an), (haciaAfuera ? 1 : -1) * Math.sin(an))) ok++; } };
      if (h.tipo === 'plaza') alrededor(4 + Math.floor(r() * 4), 5, 22);
      else if (h.tipo === 'parque' && h.poligono) { const R = Math.sqrt(h.area_m2 || 600); alrededor(Math.max(2, Math.min(8, Math.round(R / 12))), 2, R * 0.6); }
      else if (h.tipo === 'verde' && h.clase === 'parque' && (h.area_m2 || 0) > 1500 && h.poligono) alrededor(1 + Math.floor(r() * 2), 2, Math.sqrt(h.area_m2) / 3);
      else if (h.tipo === 'juegos') alrededor(2, 8, 10.5);
      else if (h.tipo === 'uva') alrededor(2, (h.radio || 12) + 3, (h.radio || 12) + 7);
      else if (h.tipo === 'cancha' && h.largo) {
        const u = [Math.cos(h.rumbo || 0), Math.sin(h.rumbo || 0)], W = (h.ancho || h.largo * 0.6) / 2 + 2.9;
        for (const lado of [1, -1]) for (let i = 0; i < 3; i++) { const a0 = (r() - 0.5) * h.largo * 0.5, x = c[0] + u[0] * a0 - u[1] * W * lado, z = c[1] + u[1] * a0 + u[0] * W * lado; if (banca(x, z, u[1] * lado, -u[0] * lado)) break; }
      }
    }
    /* un paradero en el andén del tramo t, a s0 m de su principio y del lado `lado`: el borde de la plataforma junto al sardinel, el
       tótem fuera del paso de quien camina por el andén, y nada encima (ni árbol, ni poste, ni venta, ni ciclorruta, ni edificio), y a
       más de `cerca` m de otro paradero. true si quedó */
    const ponerParadero = (t, s0, lado, cerca, extra = null) => {
      const c = semiCalzada(t), D = Math.max(c + 1.5, acera(t) + 1.1);
      const q = enTramo(t, s0), rx = q.dz * lado, rz = -q.dx * lado, x = q.x + rx * D, z = q.z + rz * D, fx = -rx, fz = -rz;
      const dentro = (px, pz, mx) => { const ux = px - x, uz = pz - z; return Math.abs(ux * fx + uz * fz) < 1.4 + mx && Math.abs(ux * fz - uz * fx) < 3.6 + mx; };
      if (estorbos.some(e => e(x, z, 3.7)) || muebles.some(p => dentro(p[0], p[1], 0.3)) || (this.calleViva?.puestos || []).some(p => dentro(p.x, p.z, 1.2))
        || lista.some(o => (o.tipo === 'paradero' && Math.hypot(o.x - x, o.z - z) < cerca) || (o.tipo === 'banca' && dentro(o.x, o.z, 1)))
        || this.objetos.some(o => o.tipo === 'paradero' && Math.hypot(o.x - x, o.z - z) < cerca)) return false;
      const loc = (lx, lz) => [x + fx * lx + fz * lz, z + fz * lx - fx * lz];   // del paradero (mira hacia +X) al juego
      const pts = [[0, 0]]; for (const lz of [-3.6, 0, 3.6]) for (const lx of [-1.4, 1.1]) pts.push([lx, lz]);
      const P = pts.map(([lx, lz]) => loc(lx, lz));
      if (!P.every(([px, pz]) => firme(px, pz, true))) return false;
      if (!pts.every(([lx, lz]) => lx < 1 || Math.abs(proyectar(t, ...loc(lx, lz)).d) >= c - 0.05)) return false;   // en una curva, el borde no se mete a la calzada
      const h = Math.min(...P.map(([px, pz]) => m.alturaCalle(px, pz))); if (!Number.isFinite(h)) return false;
      const off = lado * acera(t);
      lista.push({ id: s.id + ':p' + lista.length, tipo: 'paradero', x, z, fx, fz, h, ry: giro(fx, fz), sillas: SILLAS_PARADERO.map(([lx, lz]) => loc(lx, lz)), pie: PIE_PARADERO.map(([lx, lz]) => loc(lx, lz)), acc: { t, s: s0, off, x: q.x + q.dz * off, z: q.z - q.dx * off }, ...extra });
      return true;
    };
    /* (16‑dic) primero, las paradas de verdad de los buses (buses.json, principal.js las pone en paradasReales): cada una en el andén
       de la calle más cercana (a 30 m como mucho), de su lado primero, junto a su punto o corrida hasta 30 m por la cuadra */
    for (const R of this.conParaderos ? this.paradasReales || [] : []) {
      if (!enSector(R.x, R.z)) continue;
      let mejor = null;
      for (const t of s.tramos || []) { if (!caminable(t) || t.tipo === 'peatonal') continue; const q = proyectar(t, R.x, R.z); if (q && Math.abs(q.d) < 30 && (!mejor || Math.abs(q.d) < Math.abs(mejor.q.d))) mejor = { t, q }; }
      if (!mejor) continue;
      const L = largoDe(mejor.t), lado = mejor.q.d >= 0 ? 1 : -1;
      fuera: for (const k of [0, 6, -6, 12, -12, 20, -20, 30, -30]) { const s0 = mejor.q.s + k; if (s0 < 8 || s0 > L - 8) continue; for (const ld of [lado, -lado]) if (ponerParadero(mejor.t, s0, ld, 30, { real: R.nombre })) break fuera; }
    }
    /* los paraderos de las avenidas, cada 260–340 m, donde cabe, y a más de 150 m de otro (también de los de verdad) */
    for (const t of this.conParaderos ? s.tramos || [] : []) {
      if (!caminable(t) || t.tipo !== 'avenida') continue;
      const L = largoDe(t); if (L < 60) continue;
      /* uno cada 300 m de avenida, en promedio (los tramos son de una cuadra) */
      for (let n = Math.floor(L / 300 + r()); n > 0; n--) {
        const s0 = 25 + r() * (L - 50);
        for (const lado of r() < 0.5 ? [1, -1] : [-1, 1]) if (ponerParadero(t, s0, lado, 150)) break;
      }
    }
    return lista;
  }

  /* ---- quién entra a la escena ---- */
  _poblar(j, lluvia) {
    for (const a of this.gente) if (!a.fuera && (a.x - j.x) ** 2 + (a.z - j.z) ** 2 > 118 * 118) a.fuera = true;
    this._limpiar();
    if (!this.viales.length || !this.P) return;
    const objetivo = Math.min(this.max, Math.round(this.largoCerca / 15 * densidadGente(this.hora) * (lluvia > 0.5 ? 0.5 : 1) * (this.andan ? 1 : 0.4)));
    if (this.lleno && this.gente.length < objetivo * 0.35) this.lleno = false;   // un salto lejos (el metro): se llena rápido otra vez
    let intentos = this.lleno ? 2 : 16;
    while (this.gente.length < objetivo && intentos-- > 0) this._nacer(j, !this.lleno);
    if (this.gente.length >= objetivo || this.t > 5) this.lleno = true;
  }
  _limpiar() {
    if (!this.gente.some(a => a.fuera)) return;
    for (const a of this.gente) if (a.fuera) this._soltar(a);
    this.gente = this.gente.filter(a => !a.fuera);
  }
  _nacer(j, inicial) {
    const q = this._quien(); if (!q) return false;
    const cat = categoria(queHace(q, this.hora)), dMin = inicial ? 6 : 58, dMax = 96, k = this.azar();
    if (!this.andan) { const L = ['banca', 'banca', 'paradero', 'comer', 'tertulia', 'cancha', 'show'], c = L.includes(cat) ? cat : cat === 'plaza' ? 'banca' : L[Math.floor(this.azar() * L.length)]; return this._nacerHaciendo(q, c, j, dMin, dMax); }
    if (k < 0.45 && ['banca', 'plaza', 'paradero', 'comer', 'tertulia', 'cancha', 'show'].includes(cat) && this._nacerHaciendo(q, cat, j, dMin, dMax)) return true;
    if (k < 0.68 && cat !== 'edificio' && this._nacerDePuerta(q, j, dMin, dMax)) return true;
    return this._nacerAndando(q, j, dMin, dMax);
  }
  _entra(a, x, z) { a.x = x; a.z = z; a.y = null; this.gente.push(a); return a; }
  _nacerAndando(q, j, dMin, dMax) {
    for (let i = 0; i < 6; i++) {
      const t = this.viales[Math.floor(this.azar() * this.viales.length)], L = largoDe(t), s = this.azar() * L, off = (this.azar() < 0.5 ? 1 : -1) * acera(t), p = punto(t, s, off), d = Math.hypot(p.x - j.x, p.z - j.z);
      if (d < dMin || d > dMax || this.gente.some(b => Math.abs(b.x - p.x) < 1.2 && Math.abs(b.z - p.z) < 1.2)) continue;
      const a = this._entra(this._nueva(q), p.x, p.z); a.tramo = t; a.s = s; a.off = off; a.rumbo = this.azar() < 0.5 ? 1 : -1;
      this._planear(a); return true;
    }
    return false;
  }
  _nacerDePuerta(q, j, dMin, dMax) {
    for (let i = 0; i < 4; i++) {
      const t = this.viales[Math.floor(this.azar() * this.viales.length)], L = largoDe(t), s = this.azar() * L, off = (this.azar() < 0.5 ? 1 : -1) * acera(t), p = punto(t, s, off);
      const d = Math.hypot(p.x - j.x, p.z - j.z); if (d < Math.max(dMin, 25) || d > dMax) continue;
      const pu = this._puerta(p.x, p.z, 6); if (!pu) continue;
      const a = this._entra(this._nueva(q), pu.xi, pu.zi); a.plan.push({ tipo: 'ir', x: pu.x, z: pu.z, suelto: true }, { tipo: 'ir', x: p.x, z: p.z, suelto: true }, { tipo: 'anden', t, s, off }, { tipo: 'ruta' });
      a.que = queHace(q, this.hora); a.cat = categoria(a.que); a.meta = this._destino(a, a.cat);
      this.cuenta.salieron++; return true;
    }
    return false;
  }
  /* aparece ya haciendo lo suyo: sentado en la banca, esperando el bus, en su grupo o comprando */
  _nacerHaciendo(q, cat, j, dMin, dMax) {
    const lejos = o => { const d = Math.hypot(o.x - j.x, o.z - j.z); return d >= dMin && d <= dMax; };
    const ahi = (a, D) => { const S = D.sitio; this._entra(a, S.x, S.z); a.meta = D; a.ry = a.ryObj = S.ry ?? 0; a.plan.push({ tipo: 'accion', sitio: S, dur: this.andan ? S.dur * (0.3 + this.azar() * 0.7) : Infinity, grupo: D.grupo || null }); return true; };
    if (cat === 'tertulia' || cat === 'cancha' || cat === 'show') {
      const tipo = cat === 'tertulia' ? 'charla' : cat === 'cancha' ? 'partido' : 'show';
      const a = this._nueva(q), g = this._nuevoGrupo(tipo, j.x, j.z, dMin, dMax, tipo === 'show' ? a : null); if (!g) return false;
      a.que = queHace(q, this.hora);
      const n = Math.min(g.max, tipo === 'charla' ? 2 + Math.floor(this.azar() * 3) : tipo === 'partido' ? 3 + Math.floor(this.azar() * 4) : 3 + Math.floor(this.azar() * 3));
      const ninos = /juega con los amigos/.test(a.que || '');
      for (let i = 0; i < n && this.gente.length < this.max; i++) {
        const b = i === 0 ? a : this._nueva(ninos ? null : this._quien(), ninos); ahi(b, this._aGrupoDe(b, g));
      }
      return g.miembros.length > 0;
    }
    const a = this._nueva(q); a.x = j.x; a.z = j.z; a.que = queHace(q, this.hora);
    let D = null;
    if (cat === 'paradero') { const o = this.objetos.find(o => o.tipo === 'paradero' && lejos(o)); if (o) { a.x = o.x; a.z = o.z; D = this._aParadero(a, 1); } }
    else if (cat === 'comer') { const p = (this.calleViva?.puestos || []).find(p => !p.ambulante && lejos(p) && abierto(p.tipo, this.hora)); if (p) { a.x = p.x; a.z = p.z; D = this._aVenta(a, 2); } }
    else { const o = this.objetos.find(o => o.tipo === 'banca' && lejos(o) && this.azar() < 0.5); if (o) { a.x = o.x; a.z = o.z; D = this._aBanca(a, 1, /prensa|ajedrez/.test(a.que || '') ? 1 : 0); } }
    if (!D) { this._soltar(a); return false; }
    return ahi(a, D);
  }
  _aGrupoDe(a, g) { g.miembros.push(a); a.grupo = g; const S = this._sitioGrupo(g, a); return { tipo: 'grupo', x: g.x, z: g.z, acc: g.acc, grupo: g, sitio: { x: S.x, z: S.z, ry: S.ry, clip: S.clip, k: S.k, dur: 30 + this.azar() * 90, que: S.que } }; }

  /* ---- cada cuadro ---- */
  paso(dt, j, amb = {}, { bolsillo = false, menosMovimiento = false } = {}) {
    if (!this.activo || !j) return;
    const dtR = Math.min(Math.max(dt, 0), 0.1);
    this.t += dtR; this.uT.value = this.t; this.hora = Number.isFinite(amb.hora) ? amb.hora : 12;
    const lluvia = amb.lluvia || 0;
    if ((this.tTramos -= dtR) <= 0 || !this.viales.length) { this.tTramos = 2; this._tramos(j.x, j.z); }
    if ((this.tRevisar -= dtR) <= 0) { this.tRevisar = 0.5; this._revisarSectores(j); }
    if ((this.tNacer -= dtR) <= 0) { this.tNacer = this.lleno ? 0.35 : 0; this._poblar(j, lluvia); }
    if (dtR > 0) { if (this.andan) this._esquivar(j); else for (const a of this.gente) a.cerca = (a.x - j.x) ** 2 + (a.z - j.z) ** 2 < 3600; for (const a of this.gente) this._actuar(a, dtR, j, lluvia); this._grupos(dtR); }
    this._dibujar(j, bolsillo, menosMovimiento, dtR);
  }
  /* se esquivan (a menos de 60 m del jugador): por la derecha con quien viene de frente, detrás de quien va despacio, alrededor de
     quien está quieto, y lejos del jugador */
  _esquivar(j) {
    const celdas = new Map(), clave = (x, z) => Math.floor(x / 3) * 100003 + Math.floor(z / 3);
    for (const a of this.gente) { a.vMax = Infinity; a.desvioObj = 0; a.cerca = (a.x - j.x) ** 2 + (a.z - j.z) ** 2 < 3600; if (!a.cerca) continue; const k = clave(a.x, a.z), l = celdas.get(k); if (l) l.push(a); else celdas.set(k, [a]); }
    for (const a of this.gente) {
      if (!a.cerca || a.enAccion || a.v < 0.05 && !a.plan.length) continue;
      const cx = Math.floor(a.x / 3), cz = Math.floor(a.z / 3);
      for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const b of celdas.get((cx + i) * 100003 + cz + k) || []) {
        if (b === a) continue;
        const rx = b.x - a.x, rz = b.z - a.z, ade = rx * a.hx + rz * a.hz, lat = rx * a.hz - rz * a.hx;
        if (ade <= 0 || ade > 1.8 || Math.abs(lat) > 0.75) continue;
        const mismo = b.hx * a.hx + b.hz * a.hz;
        if (b.enAccion || b.v < 0.1) a.desvioObj = lat > 0 ? -0.6 : 0.6;
        else if (mismo > 0.5) { a.vMax = Math.min(a.vMax, b.v + (ade > 1.1 ? 0.25 : 0)); if (b.v < a.vBase * 0.8) a.desvioObj = -0.55; }
        else a.desvioObj = 0.45;
        this.cuenta.esquivan++;
      }
      const rx = j.x - a.x, rz = j.z - a.z, ade = rx * a.hx + rz * a.hz, lat = rx * a.hz - rz * a.hx;
      if (ade > -0.3 && ade < 2.4 && Math.abs(lat) < 1) { a.desvioObj = lat > 0 ? -0.8 : 0.8; a.vMax = Math.min(a.vMax, (j.velocidad || 0) > 3 ? 0.2 : 0.6); this.cuenta.apartan++; }
    }
  }
  _actuar(a, dt, j, lluvia) {
    if (a.fuera) return;
    if (a.saludo > 0) a.saludo -= dt;
    let p = a.plan[0];
    if (!p) { this._planear(a); p = a.plan[0]; if (!p) return; }
    const vObj = Math.min(a.vMax, a.vBase * (lluvia > 0.5 ? 1.2 : 1)), lejos = !a.cerca;
    a.desvio += Math.max(-1.5 * dt, Math.min(1.5 * dt, (a.enAccion ? 0 : a.desvioObj) - a.desvio));
    switch (p.tipo) {
      case 'tramo': {
        if (!p.ini) { p.ini = true; a.tramo = p.t; a.off = p.off; if (p.s0 !== undefined) a.s = p.s0; }
        a.v += Math.max(-3 * dt, Math.min(2.5 * dt, vObj - a.v));
        const dir = p.s1 >= a.s ? 1 : -1; a.s += dir * a.v * dt;
        const fin = dir > 0 ? a.s >= p.s1 : a.s <= p.s1; if (fin) a.s = p.s1;
        const q = enTramo(p.t, a.s); a.x = q.x + q.dz * p.off; a.z = q.z - q.dx * p.off; a.hx = q.dx * dir; a.hz = q.dz * dir;
        if (fin) a.plan.shift();
        break;
      }
      case 'ir': {
        if (!p.ini) { p.ini = true; if (p.suelto) a.tramo = null; }
        if (p.cruza && !p.vamos) {
          const dx = p.x - a.x, dz = p.z - a.z, l = Math.hypot(dx, dz) || 1; a.hx = dx / l; a.hz = dz / l;
          if (p.cruza.e >= 0 && !lejos) { if (faseEje(this.reloj(), p.cruza.P, p.cruza.e) !== 'rojo') { a.esperaLuz = true; a.v = 0; break; } this.cuenta.rojos++; }
          else if ((p.mira = (p.mira ?? this.azar() * 0.8) - dt) > 0) { a.v = 0; break; }   // mira a lado y lado
          p.vamos = true; a.esperaLuz = false;
        }
        a.v += Math.max(-3 * dt, Math.min(2.5 * dt, vObj * (p.cruza ? 1.15 : 1) - a.v));
        const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz), paso = a.v * dt;
        if (d <= Math.max(paso, 0.04)) { a.x = p.x; a.z = p.z; a.plan.shift(); if (p.cruza) this.cuenta.cruces++; }
        else { a.hx = dx / d; a.hz = dz / d; a.x += a.hx * paso; a.z += a.hz * paso; }
        break;
      }
      case 'anden': a.plan.shift(); a.tramo = p.t; a.s = p.s; a.off = p.off; break;
      case 'ruta': a.plan.shift(); if (a.tramo) this._rutaDesdeTramo(a); break;
      case 'nodo': a.plan.shift(); this._enNodo(a, p.id, p.t, p.lado); break;
      case 'accion': {
        const S = p.sitio, g = p.grupo;
        if (!p.ini) { p.ini = true; p.t = 0; a.tramo = null; a.enAccion = true; a.que = S.que || a.que; if (S.clip === 'sentado') this.cuenta.sentadas++; else if (S.que === 'espera el bus') this.cuenta.esperas++; else if (S.clip === 'compra') this.cuenta.compras++; }
        p.t += dt; a.v = 0;
        let tx = S.x, tz = S.z, ry = S.ry, clip = S.clip, k = S.k ?? 0;
        if (g) { const q = this._sitioGrupo(g, a); tx = q.x; tz = q.z; ry = q.ry; clip = q.clip; k = q.k; }
        const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz);
        if (d > 0.01) { const st = Math.min(d, dt * 1.3); a.x += dx / d * st; a.z += dz / d * st; }
        if (Number.isFinite(S.h)) a.y = S.h; else if (a.y === null || (a.tY -= dt) <= 0) { a.tY = 1; const h = this._altura(a.x, a.z); if (Number.isFinite(h)) a.y = h; }
        a.ryObj = ry; a.clip = clip; a.k = k;
        if (a.saludo > 0 && clip !== 'sentado' && !g) { a.clip = 'conversa'; a.k = 1; a.ryObj = giro(j.x - a.x, j.z - a.z); }
        if (p.t >= p.dur || (g && g.fin)) { a.plan.shift(); this._soltar(a); a.enAccion = false; a.meta = null; a.clip = 'caminar'; a.k = 0; }
        return;
      }
      case 'entra': {
        if (Number.isFinite(p.x)) { const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz); if (d > 0.1) { a.v = Math.min(vObj, 1); a.hx = dx / d; a.hz = dz / d; const st = Math.min(d, a.v * dt); a.x += a.hx * st; a.z += a.hz * st; break; } }
        a.fuera = true; this.cuenta.entraron++; return;
      }
      default: a.plan.shift();
    }
    /* andando o quieto: el paso sigue a la rapidez (una zancada de 1,4 m) y el cuerpo gira con suavidad hacia donde va */
    a.enAccion = false;
    if (a.v > 0.06) { a.clip = 'caminar'; a.k = Math.min(1.15, Math.max(0.3, a.v / 1.35)); a.fase += dt * a.v * 4.4; a.ryObj = giro(a.hx, a.hz); }
    else if (a.saludo > 0) { a.clip = 'conversa'; a.k = 1; a.ryObj = giro(j.x - a.x, j.z - a.z); }
    else { a.clip = a.esperaLuz && a.celular ? 'espera' : 'quieto'; a.k = 0; a.ryObj = giro(a.hx, a.hz); }
    if ((a.tY -= dt) <= 0 || a.y === null) { a.tY = lejos ? 1 : 0.25; const h = this._altura(a.x, a.z); if (Number.isFinite(h)) a.y = h; }
  }
  /* la altura del suelo para los pies: la de la calle, o la de la plataforma de un paradero */
  _altura(x, z) {
    const h = this.mundo.alturaCalle(x, z); if (!Number.isFinite(h)) return h;
    for (const o of this.objetos) {
      if (o.tipo !== 'paradero') continue;
      const ux = x - o.x, uz = z - o.z; if (Math.abs(ux * o.fx + uz * o.fz) < 1.4 && Math.abs(ux * o.fz - uz * o.fx) < 3.6) return Math.max(h, o.h + PLATAFORMA);
    }
    return h;
  }
  _dibujar(j, bolsillo, menosMovimiento, dt = 1 / 60) {
    const M = this.malla, g = M.geometry, A = g.attributes, O = this._o;
    let n = 0;
    for (const a of this.gente) {
      if (n >= this.max || a.y === null || a.fuera || this.despejar?.(a.x, a.z)) continue;   /* despejar: en la bajada (bajada.js) nadie va por la vía */
      if ((a.x - j.x) ** 2 + (a.z - j.z) ** 2 > 140 * 140) continue;
      let d = angulo(a.ryObj - a.ry); a.ry += Math.sign(d) * Math.min(Math.abs(d), 0.12 + Math.abs(d) * 0.18);
      const dv = a.enAccion ? 0 : a.desvio, x = a.x + a.hz * dv, z = a.z - a.hx * dv;
      O.position.set(x, a.y, -z); O.rotation.set(0, a.ry, 0); O.scale.setScalar(a.escala); O.updateMatrix(); M.setMatrixAt(n, O.matrix);
      M.setColorAt(n, this._c.setRGB(a.camisa[0], a.camisa[1], a.camisa[2]));
      A.aPose.setXYZW(n, CLIP[a.clip] ?? 1, a.fase, menosMovimiento && a.clip !== 'caminar' ? a.k * 0.5 : a.k, a.semilla);
      A.aPiel.setXYZ(n, a.piel[0], a.piel[1], a.piel[2]); A.aRopa.setXYZ(n, a.ropa[0], a.ropa[1], a.ropa[2]); A.aPelo.setXYZ(n, a.pelo[0], a.pelo[1], a.pelo[2]);
      A.aVar.setXYZW(n, a.falda, a.peloLargo, a.bolso, 0);
      n++;
    }
    M.count = n; M.visible = !bolsillo && n > 0;
    M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true;
    for (const k of ['aPose', 'aPiel', 'aRopa', 'aPelo', 'aVar']) A[k].needsUpdate = true;
    if ((this.tObjetos -= dt) <= 0 || this.cambioObjetos) {
      this.tObjetos = 0.5; let nb = 0, np = 0;
      for (const o of this.objetos) {
        if ((o.x - j.x) ** 2 + (o.z - j.z) ** 2 > 190 * 190) continue;
        const banca = o.tipo === 'banca', Mo = banca ? this.mallaBanca : this.mallaParadero, i = banca ? nb : np; if (i >= (banca ? this.maxObj.banca : this.maxObj.paradero)) continue;
        O.position.set(o.x, o.h, -o.z); O.rotation.set(0, banca ? o.ry - Math.PI / 2 : o.ry + Math.PI / 2, 0); O.scale.setScalar(1); O.updateMatrix(); Mo.setMatrixAt(i, O.matrix);
        if (banca) nb++; else np++;
      }
      this.mallaBanca.count = nb; this.mallaParadero.count = np; this.mallaBanca.instanceMatrix.needsUpdate = this.mallaParadero.instanceMatrix.needsUpdate = true;
      this.mallaBanca.visible = nb > 0; this.mallaParadero.visible = np > 0;
    }
  }

  /* ---- para el resto del juego ---- */
  /* la persona más cercana al jugador (para el saludo): la que tiene personalidad, a menos de r */
  cercana(p, r) {
    let m = null, d = r;
    for (const a of this.gente) if (a.persona && !a.fuera) { const k = Math.hypot(a.x - p.x, a.z - p.z); if (k < d) { d = k; m = a; } }
    return m;
  }
  /* el jugador la saludó: se voltea y responde con la mano un momento (si está de pie) */
  saludar(a) { if (a && !a.fuera) { a.saludo = 1.8; this.cuenta.saludos++; } }
  /* qué está haciendo (una persona de cercana) o qué le toca a esta hora (una personalidad) */
  haciendo(q) { if (!q) return null; if (q.persona && q.plan) return q.que || queHace(q.persona, this.hora); return queHace(q, this.hora); }
  /* el jugador no atraviesa el vidrio, la banca ni el tótem del paradero, ni las bancas; si ya estaba encima, puede salir */
  bloquea(a, b, r = 0.45) {
    if (!this.activo || !this.objetos.length) return false;
    const choca = p => {
      for (const o of this.objetos) {
        const ux = p.x - o.x, uz = p.z - o.z; if (ux * ux + uz * uz > 30) continue;
        const lf = ux * o.fx + uz * o.fz, la = ux * o.fz - uz * o.fx;   // hacia su frente y a lo largo
        for (const k of o.tipo === 'paradero' ? CAJAS_PARADERO : CAJAS_BANCA) if (lf > k[0] - r && lf < k[1] + r && la > k[2] - r && la < k[3] + r) return true;
      }
      return false;
    };
    return choca(b) && !choca(a);
  }
  /* ¿hay alguien cruzando la calle cerca de (x, z)? (para que los carros den paso, B6) */
  cruzando(x, z, r = 4) { return this.gente.some(a => !a.fuera && a.plan[0]?.cruza && a.plan[0].vamos && Math.abs(a.x - x) < r && Math.abs(a.z - z) < r); }
  estado() {
    const c = { ...this.cuenta, personas: this.gente.length, dibujadas: this.malla?.count || 0, caminan: 0, quietas: 0, enAccion: 0, cruzandoAhora: 0, esperanLuzAhora: 0, enGrupo: 0, ninos: 0, grupos: this.grupos.length, bancas: 0, paraderos: 0, conDestino: 0 };
    for (const a of this.gente) { if (a.enAccion) c.enAccion++; else if (a.v > 0.06) c.caminan++; else c.quietas++; if (a.plan[0]?.cruza?.e >= 0 && a.plan[0].vamos) c.cruzandoAhora++; if (a.esperaLuz && !a.enAccion && a.v < 0.06) c.esperanLuzAhora++; if (a.grupo) c.enGrupo++; if (a.nino) c.ninos++; if (a.meta) c.conDestino++; }
    for (const o of this.objetos) if (o.tipo === 'banca') c.bancas++; else c.paraderos++;
    return c;
  }
  cerrar() {
    for (const M of [this.malla, this.mallaBanca, this.mallaParadero]) if (M) { this.escena.remove(M); M.geometry.dispose(); }
    if (this._gancho && this.mundo) { if (this._ganchoPropio) this.mundo._ponerUtileria = this._gancho; else delete this.mundo._ponerUtileria; delete this.mundo._mueblesB5; }
    this.gente = []; this.grupos = []; this.activo = false;
  }
}
