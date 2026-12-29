/* Run City · la calle viva (B4 del pedido del autor del 12‑dic): «Todo lo de Run Scooter en el valle». La lista sale de
   RunRunZero/src (models.js, models2.js, game.js y data.js), y todo se lleva a las plazas, las estaciones, los parques y las
   ciclorrutas:
   - los quioscos (kiosk): junto a las estaciones del Transporte Público, en las plazas, en los parques y en las UVA;
   - los vendedores ambulantes con sus carretas (cart) y sus ventas (stall: jugos, guarapo y arepas). Quien vende va detrás, y a
     veces hay quien compra. Algunas carretas van y vienen, empujadas por su vendedor. Cada puesto abre a su hora y pregona al
     paso del jugador;
   - la gente que trota, patina y monta en bici (npcRun, npcLeg y npc). Va por las ciclorrutas a su paso, por la derecha; se aparta
     si el jugador se le viene encima y adelanta a quien va más despacio;
   - los perros (pet, el Perro Bache de data.js). Unos acompañan a quien trota y otros duermen junto a las ventas. Al que duerme,
     si se le pasa rápido por el lado, se despierta y persigue, como el perro de Run Scooter (game.js: chase('dog', 4.5) y
     chaseStep). Se calma si uno frena, y se le escapa si uno le saca 14 m. Aquí no muerde (todo público): si alcanza, solo
     quería jugar.
   Los puestos son deterministas por sector: la misma venta en el mismo sitio cada vez. Se ponen cuando el sector y sus vecinos
   están cargados, y solo en suelo que se pisa: nunca en la calle, la ciclorruta, un edificio, una cancha o una pieza. Todo se dibuja
   con mallas instanciadas, una llamada por tipo.
   No toca mundo.js ni calzadas.js: lee del mundo lo que ya ofrece (datos, sueloEn, alturaCalle, superficie, ciclovíaCerca, enPieza).
   ?calle=0 la apaga. */
import { THREE } from './motor.js';
import { materialPlano, rgb, azar } from '../../comun/modelos/malla.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { GENTE_CALLE, geometriaConMiembros, conMiembros } from '../../comun/modelos/gente-calle.js';

const SUELO_OK = new Set(['anden', 'pasto', 'tierra']);
const PIELES = ['#a8754e', '#6b4428', '#f0c9a8', '#c98e62', '#8d5a3b', '#e0b08a'];
const CAMISETAS = ['#ff5a2a', '#2dffb3', '#a42cff', '#ffc23a', '#39a0ff', '#e8e4c4', '#c0191c', '#2f8a3f', '#f4f1e6', '#1d4e79'];
const PELAJES = ['#c9935e', '#3a3330', '#e8e0d0', '#8a5a32', '#d9b27c', '#6f6a66'];
/* lo que pregona cada puesto (español de Colombia, para todo público, sin marcas), a qué horas abre y cuánto ocupa (radio, m) */
export const PUESTO = {
  kiosco: { abre: [6, 21], radio: 1.35, icono: '📰', pregones: ['«¡Llévela: la revista, el periódico y los dulces!»', '«¡Minutos a todo operador, a la orden!»', '«¡Mecato: chicles, confites y galleticas!»'] },
  carreta: { abre: [9, 19], radio: 1.15, icono: '🍦', pregones: ['«¡Mango biche con sal y limón!»', '«¡Obleas con arequipe, bien rellenitas!»', '«¡Salpicón bien helado, a la orden!»', '«¡Helado, el de la carreta!»'] },
  venta0: { abre: [6, 15], radio: 1.0, icono: '🍊', pregones: ['«¡Jugo de naranja recién exprimido!»', '«¡Limonada de panela, bien heladita!»'] },
  venta1: { abre: [9, 18], radio: 1.0, icono: '🍹', pregones: ['«¡Guarapo con limón, de caña recién molida!»', '«¡Guarapito bien frío pa’l calor!»'] },
  venta2: { abre: [6, 22], radio: 1.0, icono: '🌽', pregones: ['«¡Arepa con quesito, calientica!»', '«¡Arepa de chócolo con mantequilla!»'] }
};
export const abierto = (tipo, h) => { const [a, b] = PUESTO[tipo].abre; return h >= a && h < b; };
/* quien se mueve por la ciclorruta: velocidad (m/s), paso de las piernas (rad/s y rad, como render.js de Run Scooter), cuánto se
   sube (los patines miden 9 cm) y qué tan seguido sale */
export const DEPORTE = {
  trotador: { v: [2.4, 3.3], frec: 10, amp: 0.75, alto: 0, peso: 0.37, icono: '🏃' },
  patinadora: { v: [3.6, 5.0], frec: 5, amp: 1, alto: 0.09, peso: 0.18, icono: '💬' },
  ciclista: { v: [4.6, 7.2], frec: 8.4, amp: 0.32, alto: 0, peso: 0.45, icono: '🚴' }
};
const RECLAMOS = ['«¡Ojo, pues!»', '«¡Por la derecha, parce!»', '«¡Uy, casi!»', '«¡Con cuidado, que esto no es pista!»'];
const TEXTO_PERRO = {
  persigue: '🐕 ¡Un perro te persigue! Acelera para dejarlo atrás o frena para que se calme.',
  escapaste: '🐕 ¡Te le volaste al perro!',
  calmo: '🐕 El perro se calmó y te movió la cola.',
  alcanzo: '🐕 ¡Te alcanzó! Solo quería jugar.',
  cansado: '🐕 El perro se cansó y volvió a su puesto.'
};
const V_PERRO = 6.2, V_VUELVE = 2.4, DESPIERTA_V = 4.2, DESPIERTA_M = 7, ESCAPA_M = 14, CALMA_V = 1.2;
/* cuánta gente sale a la ciclorruta según la hora: madrugan, se calman al mediodía, vuelven al salir del trabajo y de noche casi nadie */
export function densidadDeportistas(h) { return h < 4.5 ? 0.08 : h < 5.5 ? 0.55 : h < 9 ? 1 : h < 16 ? 0.5 : h < 19.5 ? 1 : h < 22 ? 0.45 : 0.12; }

function hashTexto(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function dentroPol(x, z, pol) {
  let d = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const a = pol[i], b = pol[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) d = !d; }
  return d;
}
/* las ciclorrutas: el largo acumulado de cada tramo (una vez), un punto a s metros de su «desde» con su dirección, y su caja */
const ACUM = new WeakMap(), CAJA = new WeakMap();
export function acumulados(t) {
  let a = ACUM.get(t);
  if (!a) { a = [0]; for (let i = 1; i < t.puntos.length; i++) a.push(a[i - 1] + Math.hypot(t.puntos[i][0] - t.puntos[i - 1][0], t.puntos[i][1] - t.puntos[i - 1][1])); ACUM.set(t, a); }
  return a;
}
export const largoDe = t => { const a = acumulados(t); return a[a.length - 1]; };
export function enTramo(t, s) {
  const a = acumulados(t), P = t.puntos, L = a[a.length - 1]; s = Math.max(0, Math.min(L, s));
  let i = 1; while (i < a.length - 1 && a[i] < s) i++;
  const l = a[i] - a[i - 1] || 1, f = (s - a[i - 1]) / l, A = P[i - 1], B = P[i];
  return { x: A[0] + (B[0] - A[0]) * f, z: A[1] + (B[1] - A[1]) * f, dx: (B[0] - A[0]) / l, dz: (B[1] - A[1]) / l };
}
function cajaDe(t) {
  let c = CAJA.get(t);
  if (!c) { c = [Infinity, Infinity, -Infinity, -Infinity]; for (const p of t.puntos) { c[0] = Math.min(c[0], p[0]); c[1] = Math.min(c[1], p[1]); c[2] = Math.max(c[2], p[0]); c[3] = Math.max(c[3], p[1]); } CAJA.set(t, c); }
  return c;
}
/* el giro de un modelo para que mire hacia (dx, dz) del juego (z hacia el norte): las ventas abren hacia +Z y la gente mira hacia −Z */
const giroPuesto = (dx, dz) => Math.atan2(dx, -dz), giroGente = (dx, dz) => Math.atan2(-dx, dz);

export class CalleViva {
  /* puestos y deportistas se apagan aparte: El Metro 3D ya pone las carretas, los toldos y los perros de su propio juego */
  constructor({ escena, mundo, calidad = 'media', semilla = 23, estaciones = [], activo = true, puestos = true, deportistas = true }) {
    this.escena = escena; this.mundo = mundo; this.calidad = calidad; this.conPuestos = puestos !== false; this.conDeportistas = deportistas !== false;
    this.activo = !!activo && !!escena && !!mundo;
    this.estaciones = (estaciones || []).filter(e => e && Array.isArray(e.posicion));
    this.colocados = new Map();   // id del sector → sus puestos (una vez por sector)
    this.puestos = []; this.deportistas = []; this.persigue = null; this.alEvento = null; this.ultimo = null;
    this.tramosCerca = []; this.cicloPorNodo = new Map(); this.largoCerca = 0;
    this.t = 0; this.uT = { value: 0 }; this.tRevisar = 0; this.tTramos = 0; this.tNacer = 0; this.tHablar = 2; this._presupuesto = undefined;
    this.cuenta = { puestos: 0, kioscos: 0, carretas: 0, ventas: 0, vendedores: 0, clientes: 0, deportistas: 0, trotadores: 0, patinadoras: 0, ciclistas: 0, perros: 0, perrosEchados: 0, ambulantes: 0, persecuciones: 0, escapaste: 0, calmo: 0, alcanzo: 0, cansado: 0, pregones: 0, reclamos: 0 };
    let s = (semilla >>> 0) || 1; this.azar = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
    this._o = new THREE.Object3D(); this._c = new THREE.Color();
    if (!this.activo) return;
    const k = calidad === 'alta' ? 1.4 : calidad === 'baja' ? 0.6 : 1;
    this.fiesta = 1;   /* B8: el calendario del valle (la ciclovía multiplica a los deportistas, hasta el tope de la calidad) */
    this.max = { puestos: Math.round(40 * k), gente: Math.round(70 * k), deportistas: Math.round(20 * k), perros: Math.round(14 * k) };
    this.matPlano = materialPlano({ emision: 0.25 }); this.matGente = conMiembros(materialPlano({ emision: 0.15, piel: 1 }), this.uT);
    const sombra = calidad !== 'baja';
    const fija = (nombre, geo) => { const m = new THREE.InstancedMesh(geo, this.matPlano, this.max.puestos); m.name = 'calle-' + nombre; m.count = 0; m.frustumCulled = false; m.castShadow = sombra; m.visible = false; escena.add(m); return m; };
    const viva = (nombre, partes, n) => {
      const geo = geometriaConMiembros(partes);
      geo.setAttribute('aPaso', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); geo.setAttribute('aPiel', new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(0.8), 3));
      const m = new THREE.InstancedMesh(geo, this.matGente, n); m.name = 'calle-' + nombre; m.count = 0; m.frustumCulled = false; m.visible = false;
      m.setColorAt(0, this._c.setRGB(1, 1, 1)); escena.add(m); return m;
    };
    this.mallas = {
      kiosco: fija('kiosco', CIUDAD.kiosco().geometria()), carreta: fija('carreta', CIUDAD.carreta().geometria()),
      venta0: fija('venta-jugos', GENTE_CALLE.venta(0).geometria()), venta1: fija('venta-guarapo', GENTE_CALLE.venta(1).geometria()), venta2: fija('venta-arepas', GENTE_CALLE.venta(2).geometria()),
      vendedor: viva('vendedor', GENTE_CALLE.vendedor(), this.max.gente),
      trotador: viva('trotador', GENTE_CALLE.trotador(), this.max.deportistas), patinadora: viva('patinadora', GENTE_CALLE.patinadora(), this.max.deportistas), ciclista: viva('ciclista', GENTE_CALLE.ciclista(), this.max.deportistas),
      perro: viva('perro', GENTE_CALLE.perro(), this.max.perros), perroEchado: viva('perro-echado', GENTE_CALLE.perroEchado(), this.max.perros)
    };
  }

  /* ---- dónde se puede poner un puesto ---- */
  /* suelo firme y libre: ni calle, ni ciclorruta, ni edificio, ni pieza, ni agua (sueloEn da «via» en toda la vía con sus andenes) */
  _pisable(x, z) {
    const m = this.mundo;
    if (this._presupuesto !== undefined && --this._presupuesto < 0) return false;   // al poner un sector: un tope de consultas (no traba el cuadro)
    if (!m.datos.has(m.idSector(x, z))) return false;
    if (m.enRecintoAeropuerto && m.enRecintoAeropuerto(x, z)) return false;
    if (!SUELO_OK.has(m.sueloEn(x, z).tipo)) return false;
    if (m.enPieza && m.enPieza(x, z)) return false;
    if (m.rejObs && m._cerca) for (const o of m._cerca(m.rejObs, x, z, 2)) { const b = o.caja; if (b && x > b[0] - 0.4 && x < b[2] + 0.4 && z > b[1] - 0.4 && z < b[3] + 0.4) return false; }
    return true;
  }
  /* un círculo de radio R libre y casi plano (menos de 0,5 m de desnivel), lejos de la ciclorruta y de las canchas, los juegos y las
     UVA. Da la altura más baja del círculo (el puesto se asienta ahí: nada queda flotando) o null */
  _libre(x, z, R, estorbos = []) {
    for (const e of estorbos) if (e(x, z, R)) return null;
    if (this.mundo.ciclovíaCerca && this.mundo.ciclovíaCerca(x, z, R + 1)) return null;
    let hMin = Infinity, hMax = -Infinity;
    for (let k = 0; k < 9; k++) {
      const px = k ? x + Math.cos(k * Math.PI / 4) * R : x, pz = k ? z + Math.sin(k * Math.PI / 4) * R : z;
      if (!this._pisable(px, pz)) return null;
      const h = this.mundo.alturaCalle(px, pz); if (!Number.isFinite(h)) return null; hMin = Math.min(hMin, h); hMax = Math.max(hMax, h);
    }
    return hMax - hMin < 0.5 ? hMin : null;
  }
  /* el sector está listo si están cargados él y sus vecinos que existen (así el sitio de cada puesto no depende de qué tan lejos
     haya llegado la carga: siempre sale el mismo) */
  _listo(s) {
    const m = this.mundo, T = s.tamano_m || m.idx?.tamano || 250, cx = s.origen[0] + T / 2, cz = s.origen[1] + T / 2;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const id = m.idSector(cx + i * T, cz + j * T); if (id && !m.datos.has(id)) return false; }
    return true;
  }

  /* ---- los puestos de un sector, una vez y siempre iguales (azar sembrado con el id del sector) ---- */
  _colocar(s) {
    this._presupuesto = 260;
    try { return this._colocarSector(s); } finally { this._presupuesto = undefined; }
  }
  _colocarSector(s) {
    const r = azar(hashTexto(String(s.id)) ^ 0x5eed4b4), lista = [], m = this.mundo, T = s.tamano_m || m.idx?.tamano || 250, ox = s.origen[0], oz = s.origen[1];
    const enSector = (x, z) => x >= ox && x < ox + T && z >= oz && z < oz + T;
    /* lo que no se pisa con un puesto: las canchas, los juegos y la plaza de cada UVA, con 2 m de holgura, y lo que tampoco pisan
       las canchas (s._estorbos, del mundo del valle): el viaducto con sus pilas, el tranvía y cada estación con sus escaleras */
    const estorbos = [];
    for (const E of s._estorbos || []) if (E && E.c && E.u) estorbos.push((x, z, R) => { const dx = x - E.c[0], dz = z - E.c[1]; return Math.abs(dx * E.u[0] + dz * E.u[1]) < E.hl + R && Math.abs(-dx * E.u[1] + dz * E.u[0]) < E.hw + R; });
    for (const h of s.hitos || []) {
      if (h.tipo === 'cancha' && h.centro && h.largo) { const u = [Math.cos(h.rumbo || 0), Math.sin(h.rumbo || 0)], c = h.centro, L = h.largo / 2 + 2, W = (h.ancho || h.largo) / 2 + 2; estorbos.push((x, z, R) => { const dx = x - c[0], dz = z - c[1]; return Math.abs(dx * u[0] + dz * u[1]) < L + R && Math.abs(-dx * u[1] + dz * u[0]) < W + R; }); }
      else if (h.tipo === 'juegos' && h.posicion) { const c = h.posicion; estorbos.push((x, z, R) => Math.hypot(x - c[0], z - c[1]) < 7 + R); }
      else if (h.tipo === 'uva' && (h.centro || h.posicion)) { const c = h.centro || h.posicion, rr = (h.radio || 12) + 2; estorbos.push((x, z, R) => Math.hypot(x - c[0], z - c[1]) < rr + R); }
    }
    const tipoAlAzar = () => { const k = r(); return k < 0.3 ? 'carreta' : k < 0.5 ? 'venta0' : k < 0.65 ? 'venta1' : k < 0.87 ? 'venta2' : 'kiosco'; };
    const poner = (tipo, cx, cz, rmin, rmax, { pol = null, mirar = null, ancla = '', intentos = 12, ambulante = false } = {}) => {
      if (lista.length >= 9) return null;
      const R = PUESTO[tipo].radio + 0.7;
      for (let k = 0; k < intentos; k++) {
        const a = r() * Math.PI * 2, d = rmin + (rmax - rmin) * Math.sqrt(r()), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
        if (!enSector(x, z) || (pol && !dentroPol(x, z, pol)) || lista.some(p => Math.hypot(p.x - x, p.z - z) < 6.5)) continue;
        const h = this._libre(x, z, R, estorbos); if (h === null) continue;
        const mx = (mirar ? mirar[0] : cx) - x, mz = (mirar ? mirar[1] : cz) - z;
        const p = { id: s.id + ':' + lista.length, tipo, ancla, x, z, ry: Math.hypot(mx, mz) > 0.5 ? giroPuesto(mx, mz) : r() * 6.28, h, pregon: PUESTO[tipo].pregones[Math.floor(r() * PUESTO[tipo].pregones.length)], dicho: false, vendedor: null, cliente: null, perro: null, ambulante: null };
        this._gente(p, r, ambulante);
        lista.push(p); return p;
      }
      return null;
    };
    /* junto a las estaciones del Transporte Público: el quiosco, la carreta (que va y viene) y a veces una venta */
    for (const e of this.estaciones) {
      const [cx, cz] = e.posicion; if (!enSector(cx, cz)) continue;
      if (r() < 0.9) poner('kiosco', cx, cz, 8, 40, { ancla: 'estacion' });
      if (r() < 0.75) poner('carreta', cx, cz, 8, 42, { ancla: 'estacion', ambulante: r() < 0.6 });
      if (r() < 0.5) poner(r() < 0.5 ? 'venta0' : 'venta2', cx, cz, 9, 42, { ancla: 'estacion' });
    }
    for (const h of s.hitos || []) {
      const c = h.centro || h.posicion; if (!c) continue;
      if (h.tipo === 'plaza') { poner('kiosco', c[0], c[1], 6, 28, { ancla: 'plaza' }); poner(tipoAlAzar(), c[0], c[1], 6, 30, { ancla: 'plaza' }); if (r() < 0.8) poner('carreta', c[0], c[1], 6, 30, { ancla: 'plaza', ambulante: true }); }
      else if (h.tipo === 'parque' && h.poligono && h.poligono.length > 2) {
        const R = Math.max(8, Math.sqrt(h.area_m2 || 400) / 2), n = 1 + (r() < 0.6 ? 1 : 0) + (R > 40 && r() < 0.5 ? 1 : 0);
        for (let i = 0; i < n; i++) { const tipo = tipoAlAzar(); poner(tipo, c[0], c[1], 0, R * 1.15, { pol: h.poligono, ancla: 'parque', ambulante: tipo === 'carreta' && r() < 0.5 }); }
      }
      else if (h.tipo === 'uva') { const rr = h.radio || 12; if (r() < 0.7) poner('kiosco', c[0], c[1], rr + 3, rr + 14, { ancla: 'uva' }); if (r() < 0.5) poner('venta2', c[0], c[1], rr + 3, rr + 16, { ancla: 'uva' }); }
      else if (h.tipo === 'juegos') { if (r() < 0.55) poner('carreta', c[0], c[1], 8, 14, { ancla: 'juegos' }); }
      else if (h.tipo === 'cancha' && h.clase === 'futbol' && h.largo) { if (r() < 0.45) poner(r() < 0.5 ? 'venta0' : 'venta1', c[0], c[1], h.largo / 2 + 4, h.largo / 2 + 16, { ancla: 'cancha' }); }
      else if (h.tipo === 'verde' && h.clase === 'parque' && (h.area_m2 || 0) > 2500 && h.poligono) { if (r() < 0.35) poner(tipoAlAzar(), c[0], c[1], 0, Math.sqrt(h.area_m2) / 2, { pol: h.poligono, ancla: 'parque' }); }
    }
    /* al lado de las ciclorrutas: cada 240 m, una venta a un lado (como las de la ciclovía del domingo), mirando a quien pasa */
    for (const t of s.tramos || []) {
      if (t.red !== 'ciclovia' || !(t.puntos?.length > 1) || t.nivel) continue;
      const L = largoDe(t);
      for (let s0 = 60 + r() * 120; s0 < L - 20; s0 += 240) {
        if (r() > 0.32) continue;
        const q = enTramo(t, s0), off = (t.ancho_m || 2.5) / 2 + 2.2, tipo = r() < 0.75 ? 'venta' + Math.floor(r() * 3) : 'carreta';
        for (const lado of r() < 0.5 ? [1, -1] : [-1, 1]) if (poner(tipo, q.x + q.dz * off * lado, q.z - q.dx * off * lado, 0, 0.8, { mirar: [q.x, q.z], ancla: 'ciclorruta', intentos: 3 })) break;
      }
    }
    return lista;
  }
  /* quien atiende, quien compra y el perro que duerme al lado; la carreta ambulante y su camino */
  _gente(p, r, ambulante) {
    const persona = () => ({ piel: rgb(PIELES[Math.floor(r() * PIELES.length)]), camiseta: rgb(CAMISETAS[Math.floor(r() * CAMISETAS.length)]), fase: r() * 6.28, ofrece: 0, proxima: 3 + r() * 9 });
    const L = (lx, lz) => { const c = Math.cos(p.ry), sn = Math.sin(p.ry); return [p.x + lx * c + lz * sn, p.z + lx * sn - lz * c]; };
    const vend = { venta0: [0, -0.4], venta1: [0, -0.4], venta2: [0, -0.4], kiosco: [1.3, 0.55], carreta: [0, -1.2] }[p.tipo];
    p.vendedor = { ...persona(), local: vend };
    if (p.tipo.startsWith('venta') && r() < 0.45) p.cliente = { ...persona(), local: [r() < 0.5 ? -0.3 : 0.35, 1.35] };
    if (p.tipo === 'carreta' && ambulante) {
      /* va y viene entre dos puntos de 8 a 16 m por suelo firme, a 0,55 m/s, y se para a vender de 8 a 22 s en cada punta */
      for (let k = 0; k < 6; k++) {
        const a = r() * Math.PI * 2, len = 8 + r() * 8, bx = p.x + Math.cos(a) * len, bz = p.z + Math.sin(a) * len;
        let ok = true; for (let d = 0.8; d <= len && ok; d += 0.8) { const x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; ok = this._pisable(x, z) && this._pisable(x - Math.sin(a) * 1.1, z + Math.cos(a) * 1.1) && this._pisable(x + Math.sin(a) * 1.1, z - Math.cos(a) * 1.1) && !this.mundo.ciclovíaCerca?.(x, z, 2); }
        if (!ok) continue;
        /* la carreta no se voltea al devolverse (es pareja por los dos lados): quien vende camina a su lado y solo da la vuelta */
        p.ambulante = { ax: p.x, az: p.z, bx, bz, len, f: 0, sentido: 1, espera: 4 + r() * 10, v: 0.55 };
        p.ry = giroPuesto(bx - p.x, bz - p.z); p.vendedor.local = [1.05, 0]; break;
      }
    }
    if (!p.ambulante && r() < 0.3) {
      const [x, z] = L(-1.35, 0.5);
      if (this._pisable(x, z)) p.perro = { casa: [x, z], x, z, h: this.mundo.alturaCalle(x, z), ry: r() * 6.28, ry0: 0, pelaje: rgb(PELAJES[Math.floor(r() * PELAJES.length)]), fase: r() * 6.28, estado: 'duerme', t: 0, cool: 0, tLadra: 0, puesto: p };
      if (p.perro) p.perro.ry0 = p.perro.ry;
    }
    p.donde = L;
  }

  /* ---- los sectores cercanos: poner lo de cada uno (el más cercano primero, uno por llamada, para no trabar un cuadro) y juntar lo
     que se dibuja ---- */
  _revisar(x, z) {
    if (!this.conPuestos) return;
    const m = this.mundo;
    for (const id of [...this.colocados.keys()]) if (!m.datos.has(id)) this.colocados.delete(id);
    let cual = null, dMin = 200;   // el sector sin poner más cercano (uno por llamada)
    for (const [id, s] of m.datos) {
      if (this.colocados.has(id) || !s || !s.origen) continue;
      const T = s.tamano_m || m.idx?.tamano || 250, d = Math.hypot(Math.max(s.origen[0] - x, 0, x - s.origen[0] - T), Math.max(s.origen[1] - z, 0, z - s.origen[1] - T));
      if (d <= dMin && this._listo(s)) { dMin = d; cual = s; }
    }
    if (cual) this.colocados.set(cual.id, this._colocar(cual));
    const antes = new Set(this.puestos); this.puestos = [];
    for (const lista of this.colocados.values()) for (const p of lista) if (Math.hypot(p.x - x, p.z - z) < 230) this.puestos.push(p);
    if (this.persigue && !this.puestos.includes(this.persigue.puesto)) this.persigue = null;
    for (const p of antes) if (p.perro && !this.puestos.includes(p) && p.perro.estado !== 'duerme') { const d = p.perro; d.estado = 'duerme'; [d.x, d.z] = d.casa; d.ry = d.ry0; }
  }
  /* las ciclorrutas cargadas: sus uniones (para seguir de un tramo al otro) y las que pasan a menos de 150 m */
  _tramos(x, z) {
    const cerca = [], porNodo = new Map(); let L = 0;
    for (const s of this.mundo.datos.values()) for (const t of s.tramos || []) {
      if (t.red !== 'ciclovia' || !(t.puntos?.length > 1)) continue;
      for (const id of t.desde === t.hasta ? [t.desde] : [t.desde, t.hasta]) { const l = porNodo.get(id); if (l) l.push(t); else porNodo.set(id, [t]); }
      const b = cajaDe(t); if (Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3])) < 150) { cerca.push(t); L += largoDe(t); }
    }
    this.tramosCerca = cerca; this.cicloPorNodo = porNodo; this.largoCerca = L;
  }
  /* sale alguien a la ciclorruta, a 36–150 m del jugador, si faltan para lo que pide la hora (uno cada 55 m de ciclorruta cercana) */
  _nacer(j, hora, lluvia) {
    const objetivo = Math.min(this.max.deportistas, Math.round(this.largoCerca / 55 * densidadDeportistas(hora) * this.fiesta * (lluvia > 0.5 ? 0.35 : 1)));
    if (this.deportistas.length >= objetivo || !this.tramosCerca.length) return;
    for (let intento = 0; intento < 6; intento++) {
      let k = this.azar() * this.largoCerca, t = this.tramosCerca[this.tramosCerca.length - 1];
      for (const q of this.tramosCerca) { k -= largoDe(q); if (k <= 0) { t = q; break; } }
      const s = this.azar() * largoDe(t), q = enTramo(t, s), d = Math.hypot(q.x - j.x, q.z - j.z);
      if (d < 36 || d > 150 || this.deportistas.some(a => Math.hypot(a.x - q.x, a.z - q.z) < 5)) continue;
      let w = this.azar(), tipo = 'ciclista'; for (const [nombre, D] of Object.entries(DEPORTE)) { w -= D.peso; if (w <= 0) { tipo = nombre; break; } }
      const D = DEPORTE[tipo], vb = D.v[0] + (D.v[1] - D.v[0]) * this.azar(), lado = Math.min(1.0, Math.max(0.45, (t.ancho_m || 2.5) / 4));
      const a = { tipo, tramo: t, s, dir: this.azar() < 0.5 ? 1 : -1, vBase: vb, v: vb, lado, off: lado, x: q.x, z: q.z, y: null, ry: 0, fase: this.azar() * 6.28, piel: rgb(PIELES[Math.floor(this.azar() * PIELES.length)]), camiseta: rgb(CAMISETAS[Math.floor(this.azar() * CAMISETAS.length)]), perro: null, reclamo: false };
      if (tipo === 'trotador' && this.azar() < 0.25 && this.deportistas.filter(b => b.perro).length < this.max.perros / 2) a.perro = { x: q.x, z: q.z, y: null, ry: 0, pelaje: rgb(PELAJES[Math.floor(this.azar() * PELAJES.length)]), fase: this.azar() * 6.28 };
      this.deportistas.push(a); return;
    }
  }
  /* al final de un tramo, sigue por otro que salga del mismo nodo; si no hay (o no ha cargado), da la vuelta */
  _siguienteTramo(a) {
    const L = largoDe(a.tramo), fin = a.s > L, nodo = fin ? a.tramo.hasta : a.tramo.desde, sobra = fin ? a.s - L : -a.s;
    const opciones = (this.cicloPorNodo.get(nodo) || []).filter(t => t !== a.tramo && t.id !== a.tramo.id);
    if (opciones.length) {
      const t = opciones[Math.floor(this.azar() * opciones.length)], Lt = largoDe(t); a.tramo = t;
      if (t.desde === nodo) { a.s = Math.min(sobra, Lt); a.dir = 1; } else { a.s = Math.max(0, Lt - sobra); a.dir = -1; }
    } else { a.dir = -a.dir; a.off = -a.off; a.s = fin ? Math.max(0, L - sobra) : Math.min(L, sobra); }
  }
  _moverDeportistas(dt, j, hablar) {
    const m = this.mundo, jv = Math.max(0, j.velocidad || 0);
    for (const a of this.deportistas) {
      if (dt > 0) {
        const q0 = enTramo(a.tramo, a.s), fdx = q0.dx * a.dir, fdz = q0.dz * a.dir;
        /* el jugador adelante en su carril: se aparta hacia el otro lado y frena; quien va más despacio adelante: lo adelanta por la izquierda */
        const rx = j.x - a.x, rz = j.z - a.z, ade = rx * fdx + rz * fdz, lat = rx * fdz - rz * fdx;
        let objetivo = a.lado, vObj = a.vBase;
        if (ade > -1 && ade < 5 && Math.abs(lat - a.off) < 1.3) { objetivo = lat >= a.off - 0.2 ? -a.lado - 0.3 : a.lado + 0.5; vObj = a.vBase * 0.6; }
        else for (const b of this.deportistas) if (b !== a && b.tramo === a.tramo && b.dir === a.dir) { const ds = (b.s - a.s) * a.dir; if (ds > 0 && ds < 3.5 && b.v < a.v - 0.3 && Math.abs(b.off - a.off) < 0.8) { objetivo = -a.lado * 0.6; break; } }
        a.v += (vObj - a.v) * Math.min(1, dt * 2); a.off += (objetivo - a.off) * Math.min(1, dt * 2.5);
        a.s += a.dir * a.v * dt; if (a.s < 0 || a.s > largoDe(a.tramo)) this._siguienteTramo(a);
        a.fase += dt * DEPORTE[a.tipo].frec * a.v / a.vBase;
        /* el reclamo cuando el jugador pasa rozando y rápido (uno por persona, y no más de uno cada 8 s entre todos) */
        if (hablar && !a.reclamo && jv > 3.5 && Math.hypot(rx, rz) < 1.4 && this.tHablar <= 0) { a.reclamo = true; this.tHablar = 8; this.cuenta.reclamos++; this._evento('reclamo', { texto: DEPORTE[a.tipo].icono + ' ' + RECLAMOS[Math.floor(this.azar() * RECLAMOS.length)] }); }
      }
      const q = enTramo(a.tramo, a.s), fdx = q.dx * a.dir, fdz = q.dz * a.dir;
      a.x = q.x + fdz * a.off; a.z = q.z - fdx * a.off; a.ry = giroGente(fdx, fdz);
      a.fx = fdx; a.fz = fdz;   /* su dirección, para el rebufo de la bici (bici-jugador.js) */
      a.y = m.superficie(a.x, a.z, (a.y ?? m.alturaCalle(a.x, a.z)) + 0.8, true, false).h;
      if (a.perro) {   /* el perro va al lado de afuera, medio paso atrás */
        const pd = a.perro, x = a.x + fdz * 0.55 - fdx * 0.7, z = a.z - fdx * 0.55 - fdz * 0.7;
        pd.x = x; pd.z = z; pd.ry = a.ry; pd.y = m.superficie(x, z, (pd.y ?? a.y) + 0.8, true, false).h; if (dt > 0) pd.fase += dt * 13 * a.v / a.vBase;
      }
    }
    this.deportistas = this.deportistas.filter(a => Math.hypot(a.x - j.x, a.z - j.z) < 200 && m.datos.has(m.idSector(a.x, a.z)));
  }
  /* por dónde corre un perro: donde haya suelo cargado que no sea un edificio ni agua */
  _corrible(x, z) { const m = this.mundo; if (!m.datos.has(m.idSector(x, z))) return false; const t = m.sueloEn(x, z).tipo; return t !== 'edificio' && t !== 'agua'; }
  /* el perro que duerme junto a la venta: se despierta si pasan rápido, persigue, y se calma, se cansa, alcanza o lo dejan atrás */
  _perros(dt, j, libre) {
    const jv = Math.max(0, j.velocidad || 0);
    for (const p of this.puestos) {
      const d = p.perro; if (!d || dt <= 0) continue;
      d.cool = Math.max(0, d.cool - dt);
      if (d.estado === 'duerme') {
        if (!this.persigue && libre && d.cool <= 0 && jv > DESPIERTA_V && Math.hypot(j.x - d.x, j.z - d.z) < DESPIERTA_M) {
          d.estado = 'persigue'; d.t = 0; d.tLadra = 0; this.persigue = d; this.cuenta.persecuciones++; this._evento('persigue', { texto: TEXTO_PERRO.persigue });
        }
        continue;
      }
      d.t += dt;
      if (d.estado === 'persigue') {
        const dx = j.x - d.x, dz = j.z - d.z, dist = Math.hypot(dx, dz);
        let fin = dist < 0.9 ? 'alcanzo' : jv < CALMA_V && dist < 8 ? 'calmo' : dist > ESCAPA_M ? 'escapaste' : d.t > 7 || !libre ? 'cansado' : null;
        if (!fin) {
          const paso = Math.min(dist - 0.6, V_PERRO * dt), nx = d.x + dx / dist * paso, nz = d.z + dz / dist * paso;
          if (this._corrible(nx, nz)) { d.x = nx; d.z = nz; d.ry = giroGente(dx, dz); d.fase += dt * 15; d.h = this.mundo.alturaCalle(d.x, d.z); } else fin = 'cansado';
          if (!fin && (d.tLadra -= dt) <= 0) { d.tLadra = 1.6; this._evento('ladra', {}); }
        }
        if (fin) { this.persigue = null; d.cool = 45; d.estado = fin === 'alcanzo' || fin === 'calmo' ? 'contento' : 'vuelve'; d.t = 0; this.cuenta[fin]++; this._evento(fin, { texto: TEXTO_PERRO[fin] }); }
      } else if (d.estado === 'contento') { if (d.t > 2.2) { d.estado = 'vuelve'; d.t = 0; } }
      else if (d.estado === 'vuelve') {
        const dx = d.casa[0] - d.x, dz = d.casa[1] - d.z, dist = Math.hypot(dx, dz);
        if (dist < 0.15 || d.t > 30) { d.x = d.casa[0]; d.z = d.casa[1]; d.estado = 'duerme'; d.ry = d.ry0; d.h = this.mundo.alturaCalle(d.x, d.z); }
        else { const paso = Math.min(dist, V_VUELVE * dt); d.x += dx / dist * paso; d.z += dz / dist * paso; d.ry = giroGente(dx, dz); d.fase += dt * 9; d.h = this.mundo.alturaCalle(d.x, d.z); }
      }
    }
  }
  /* las carretas que van y vienen, y el brazo de quien vende (ofrece cada tanto, y al pregonar) */
  _puestos(dt, j, hora, hablar) {
    for (const p of this.puestos) {
      const abre = abierto(p.tipo, hora), b = p.ambulante;
      if (b && abre && dt > 0) {
        if (b.espera > 0) b.espera -= dt;
        else {
          b.f += b.sentido * b.v * dt / b.len;
          if (b.f >= 1 || b.f <= 0) { b.f = Math.max(0, Math.min(1, b.f)); b.sentido = -b.sentido; b.espera = 8 + this.azar() * 14; }
          p.x = b.ax + (b.bx - b.ax) * b.f; p.z = b.az + (b.bz - b.az) * b.f; p.h = this.mundo.alturaCalle(p.x, p.z);
        }
      }
      for (const g of [p.vendedor, p.cliente]) if (g && dt > 0) { g.ofrece = Math.max(0, g.ofrece - dt); if ((g.proxima -= dt) <= 0) { g.proxima = 6 + this.azar() * 10; if (g === p.vendedor) g.ofrece = 1.8; } }
    }
    /* el pregón: el puesto abierto más cercano a menos de 4,5 m, una vez cada uno y no más de uno cada 8 s entre todos */
    if (!hablar || this.tHablar > 0) return;
    let mejor = null, dm = 4.5;
    for (const p of this.puestos) if (!p.dicho && p.vendedor && abierto(p.tipo, hora)) { const d = Math.hypot(p.x - j.x, p.z - j.z); if (d < dm) { dm = d; mejor = p; } }
    if (mejor) { mejor.dicho = true; mejor.vendedor.ofrece = 2.5; this.tHablar = 8; this.cuenta.pregones++; this._evento('pregon', { texto: PUESTO[mejor.tipo].icono + ' ' + mejor.pregon, tipo: mejor.tipo }); }
  }
  _evento(tipo, datos) { this.ultimo = { tipo, t: this.t, ...datos }; if (this.alEvento) try { this.alEvento(tipo, datos); } catch (e) { console.warn('calle viva:', e); } }

  /* un cuadro: dt (0 en la pausa), el jugador { x, z, velocidad, enSuelo }, el ambiente { hora, lluvia } y las opciones:
     bolsillo (la vista 2D: no se dibuja nada), menosMovimiento (sin piernas que se muevan), hablar (pregones, reclamos y el perro
     solo cuando se anda libre: no en la portada, la pausa, un paseo, la carrera ni un oficio) y sinDeportistas (la carrera) */
  paso(dt, j, amb = {}, { bolsillo = false, menosMovimiento = false, hablar = true, sinDeportistas = false } = {}) {
    if (!this.activo) return;
    if (bolsillo) { for (const M of Object.values(this.mallas)) M.visible = false; return; }
    dt = Math.min(Math.max(Number(dt) || 0, 0), 0.1);
    const hora = Number.isFinite(amb.hora) ? amb.hora : 12, lluvia = Number.isFinite(amb.lluvia) ? amb.lluvia : 0;
    this.t += dt; this.uT.value = this.t; this.tHablar = Math.max(0, this.tHablar - dt);
    const dtR = dt > 0 ? dt : 1 / 60;   // en la pausa los puestos se siguen poniendo (no cambia nada del juego)
    if ((this.tRevisar -= dtR) <= 0) { this.tRevisar = 0.25; this._revisar(j.x, j.z); }
    if ((this.tTramos -= dtR) <= 0) { this.tTramos = 2; this._tramos(j.x, j.z); }
    const libre = hablar && j.enSuelo !== false;
    if (sinDeportistas || !this.conDeportistas) this.deportistas.length = 0;
    else { if (dt > 0 && (this.tNacer -= dt) <= 0) { this.tNacer = 0.6; this._nacer(j, hora, lluvia); } this._moverDeportistas(dt, j, libre); }
    this._puestos(dt, j, hora, libre);
    this._perros(dt, j, libre);
    this._llenar(hora, menosMovimiento);
  }

  /* las instancias de este cuadro */
  _llenar(hora, menos) {
    const n = { kiosco: 0, carreta: 0, venta0: 0, venta1: 0, venta2: 0, vendedor: 0, trotador: 0, patinadora: 0, ciclista: 0, perro: 0, perroEchado: 0 };
    const c = this.cuenta; c.vendedores = c.clientes = c.ambulantes = 0;
    const poner = (nombre, x, y, z, ry, vivo) => {
      const M = this.mallas[nombre], i = n[nombre]; if (i >= M.instanceMatrix.count || !Number.isFinite(y)) return false; n[nombre]++;
      this._o.position.set(x, y, -z); this._o.rotation.set(0, ry, 0); this._o.updateMatrix(); M.setMatrixAt(i, this._o.matrix);
      if (vivo) {
        const g = M.geometry; g.attributes.aPaso.setXYZW(i, vivo.fase || 0, 0, menos ? 0 : vivo.amp || 0, menos ? 0 : vivo.brazo || 0);
        if (vivo.piel) g.attributes.aPiel.setXYZ(i, vivo.piel[0], vivo.piel[1], vivo.piel[2]);
        if (vivo.color) M.setColorAt(i, this._c.setRGB(vivo.color[0], vivo.color[1], vivo.color[2]));
      }
      return true;
    };
    const persona = (p, g, ry, anda) => {
      const [x, z] = p.donde(g.local[0], g.local[1]); if (anda || g.h === undefined || p.ambulante) g.h = this.mundo.alturaCalle(x, z);
      return poner('vendedor', x, g.h, z, ry, { fase: anda ? this.t * 5.5 + g.fase : g.fase, amp: anda ? 0.4 : 0, brazo: g.ofrece > 0 && !anda ? 1 : 0, piel: g.piel, color: g.camiseta });
    };
    for (const p of this.puestos) {
      const abre = abierto(p.tipo, hora);
      if (p.tipo !== 'kiosco' && !abre) continue;   // las ventas y las carretas se van para la casa; el quiosco queda, cerrado
      poner(p.tipo, p.x, p.h, p.z, p.ry);
      if (abre && p.vendedor) {
        const b = p.ambulante, anda = !!(b && b.espera <= 0), ry = anda && b.sentido < 0 ? p.ry : p.ry + Math.PI;   // camina hacia donde va la carreta
        if (persona(p, p.vendedor, ry, anda)) c.vendedores++; if (anda) c.ambulantes++;
      }
      if (abre && p.cliente && persona(p, p.cliente, p.ry, false)) c.clientes++;
      const d = p.perro;
      if (d) {
        if (d.estado === 'duerme') poner('perroEchado', d.x, d.h, d.z, d.ry, { fase: d.fase, amp: 0, brazo: 0, color: d.pelaje });
        else poner('perro', d.x, d.h, d.z, d.ry, { fase: d.fase, amp: d.estado === 'contento' ? 0 : 0.6, brazo: 1, color: d.pelaje });
      }
    }
    for (const a of this.deportistas) {
      const D = DEPORTE[a.tipo];
      poner(a.tipo, a.x, a.y + D.alto, a.z, a.ry, { fase: a.fase, amp: D.amp, piel: a.piel, color: a.camiseta });
      if (a.perro) poner('perro', a.perro.x, a.perro.y, a.perro.z, a.perro.ry, { fase: a.perro.fase, amp: 0.55, brazo: 1, color: a.perro.pelaje });
    }
    for (const [k, M] of Object.entries(this.mallas)) {
      M.count = n[k]; M.visible = n[k] > 0;
      if (!n[k]) continue;
      M.instanceMatrix.needsUpdate = true; if (M.instanceColor) M.instanceColor.needsUpdate = true;
      const g = M.geometry; if (g.attributes.aPaso) { g.attributes.aPaso.needsUpdate = true; g.attributes.aPiel.needsUpdate = true; }
    }
    c.kioscos = n.kiosco; c.carretas = n.carreta; c.ventas = n.venta0 + n.venta1 + n.venta2; c.puestos = c.kioscos + c.carretas + c.ventas;
    c.trotadores = n.trotador; c.patinadoras = n.patinadora; c.ciclistas = n.ciclista; c.deportistas = n.trotador + n.patinadora + n.ciclista;
    c.perros = n.perro; c.perrosEchados = n.perroEchado;
  }

  /* para las pruebas y la consola: lo que hay alrededor */
  puestosCerca(x, z, r = 60) { return this.puestos.filter(p => Math.hypot(p.x - x, p.z - z) < r).map(p => ({ id: p.id, tipo: p.tipo, ancla: p.ancla, x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, perro: p.perro ? p.perro.estado : null, ambulante: !!p.ambulante })); }
  /* los ciclistas a menos de r metros de (x, z), con su dirección y su rapidez: el rebufo de la bici del jugador */
  ciclistasCerca(x, z, r = 12) { const out = []; for (const a of this.deportistas) if (a.tipo === 'ciclista' && a.fx !== undefined && Math.abs(a.x - x) < r && Math.abs(a.z - z) < r) out.push({ x: a.x, z: a.z, fx: a.fx, fz: a.fz, v: a.v }); return out; }
  estado() { return { activo: this.activo, ...this.cuenta, sectores: this.colocados.size, colocados: [...this.colocados.values()].reduce((s, l) => s + l.length, 0), persigue: this.persigue ? this.persigue.estado : null, ultimo: this.ultimo ? this.ultimo.tipo : null }; }
  cerrar() {
    if (!this.activo) return;
    for (const M of Object.values(this.mallas)) { this.escena.remove(M); M.geometry.dispose(); M.dispose?.(); }
    this.matPlano.dispose(); this.matGente.dispose(); this.activo = false;
  }
}
