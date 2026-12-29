/* Run City · B6, el tráfico vivo (13‑dic‑2026). El pedido del autor (12‑dic): «lejos, en dos niveles; cerca, con física; los buses
   en sus rutas, con motos y taxis, que respetan los semáforos de dos fases; las horas pico; la meta: 40 carros y 60 personas a la
   vista en el Centro al mediodía» (el § 3.4 del relevo del sábado: el tráfico en dos niveles).
   - El tráfico del motor sigue igual (trafico-principal.js: RedTrafico con sus reservas de cruce y el choque con el jugador), en
     las calles rectas de dos carriles. Este módulo pone el resto de la ciudad, en todas las vías de carros cargadas: las avenidas,
     las calles curvas, las carreteras y también las rectas (allá se respetan los dos: ninguno atraviesa al otro).
   - LEJOS, sin física y barato: cada vehículo es una posición 1D sobre su carril. Los carriles son los que dibuja el mundo: a la
     derecha de la marcha y a los lados del separador en las avenidas; en las calzadas gemelas (las avenidas de dos calzadas, que el
     mundo pinta en un solo sentido, con la línea amarilla del lado de la otra), todos en el sentido en que la otra queda a la
     izquierda. Cada carril empieza y acaba donde el mundo recorta el cruce: antes de la cebra, o en la línea de pare si hay semáforo.
     Cruza cada nodo por un conector (una curva de Bézier entre el carril que llega y el que sale). Sigue al de adelante con el
     modelo del conductor inteligente (IDM) y nunca se le monta encima.
   - CERCA (a menos de R_CERCA): frena por ti y por la gente que cruza (personas.cruzando), no se deja atravesar (bloquea, con el
     choque del motor, bloqueaJugador), y los carros del motor no lo atraviesan (obstaculo, para su autorizarPaso) ni nacen encima
     (ocupado).
   - Los semáforos de dos fases (faseEje y ejeCruce, con el reloj de los carros del motor, el mismo de las luces y de la gente), y
     ceder el paso como el motor: en un cruce sin semáforo de tres vías o más, la calle (el eje 1) espera a quien viene por la
     avenida (el eje 0) a menos de CEDE_M. Nadie entra a un cruce si va a quedar atravesado en él («no bloquee el cruce»), ni si
     otro lo cruza por un camino que se le atraviesa, y el que gira a la izquierda espera a los que vienen de frente.
   - Aparece y se va en un anillo alrededor tuyo y fuera del cuadro de la cámara: nada sale ni se borra de golpe a la vista. El
     anillo crece con lo que ve la cámara (radiosVista: con la cenital de siempre nace entre 35 y unos 140 m y se va a unos 165 m).
     Cada sector tiene su semilla: la misma cuadra pone los mismos carros, taxis y motos cuando vuelves.
   - Las calzadas gemelas de un solo sentido siguen el flujo donde se empalman; la calle ciega tiene su vuelta en U; y donde el mapa
     monta dos vías una sobre otra en sentidos contrarios, el carril de la de menos rango se cierra (_cerrarEncontrados).
   - Los buses (el #157): los de las cinco rutas de contenido/metro/rutas-buses.json (ponerRutas), con el modelo de Run City, van
     por su ruta en el sentido de los datos, paran de 12 a 20 s en cada paradero y esperan el rojo de los semáforos que hay junto a
     su ruta. Donde la ruta pasa por encima de un carril en contra (el corredor va por su carril propio, que el mapa no tiene), el
     bus manda y ese carril se cierra.
   - Las horas pico: de 6 a 9 y de 17 a 19:30 la calle se llena, al mediodía va casi llena y de noche queda poca (densidadHora).
     En las horas pico salen más motos, y de noche, más taxis.
   - Los carros y los taxis van con el mismo carro del motor (CapaTrafico: una sola llamada de dibujo, con sombra y luces de noche);
     los taxis son amarillos, como en Medellín. Las motos llevan su motociclista (motoTrafico, de Run Scooter).
   Coordenadas del mapa: x al este y z al norte; el rumbo 0 es el norte (el de muestraVial del motor). En la escena el norte es −Z. */
import { THREE } from './motor.js';
import { materialPlano } from '../../comun/modelos/malla.js';
import { motoTrafico, ESCALA_REAL } from '../../comun/modelos/vehiculos.js';
import { busAlimentador, VARIANTES_BUS } from '../../comun/modelos/bus-alimentador.js';
import { alturasTramo, rejillaCalzadas, ladoGemela } from './calzadas.js';
import { faseEje, ejeCruce, CEDE_M } from './trafico-principal.js';

export const R_NACE = [110, 240], R_FUERA = 290, R_LIMITE = 420, R_CERCA = 70;
/* los radios de verdad siguen a la cámara: nacen fuera del cuadro entre 35 m y lo que se ve más 50 m, y se van apenas salen de él y pasan de lo que se
   ve más 75 m. Así el cupo se gasta donde se mira (la cenital cerca concentra; la de los cerros reparte). R_* quedan de referencia */
export function radiosVista(vista = 120) { const v = clamp(vista, 40, 420); return { n0: 35, n1: v + 50, fuera: v + 75, limite: Math.max(260, v + 200) }; }
const NO_CARROS = new Set(['peatonal', 'pista', 'rodaje', 'plataforma']);
/* los límites de Medellín: 30 km/h en las calles de barrio, 50 en las avenidas y 60 en las vías rápidas del valle (m/s) */
const LIMITE = { local: 8.6, avenida: 13.6, carretera: 16.6 };
/* cada tipo: su tamaño (m), su arranque y su frenada cómoda (m/s²) y cuánto se pasa o se queda del límite */
const TIPO = {
  carro: { largo: 4.3, ancho: 1.8, acel: 1.9, fren: 3.2, k: 1 },
  taxi: { largo: 4.1, ancho: 1.72, acel: 2.2, fren: 3.4, k: 1.06 },
  moto: { largo: 2.0, ancho: 0.8, acel: 2.9, fren: 4.2, k: 1.1 }
};
/* los colores del carro del motor (render/trafico.js, COLORES): el 11 es el amarillo de los taxis */
const N_COLORES = 12, AMARILLO = 11;
const hashCapa = id => { let n = 0; for (let i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) >>> 0; return n; };
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function azar(semilla) { let a = semilla >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const giro = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/* B6.2 · los buses de las rutas reales (contenido/metro/rutas-buses.json, el #157): por el carril de la derecha de su ruta, en los dos
   sentidos; paran en cada parada de 12 a 20 s y respetan los semáforos de dos fases. El modelo es el de El Metro 3D, × 1,2 */
const BUS = { escala: 1.2, acel: 1.0, fren: 2.6, carril: 1.9, cupo: { corredor: 3, alimentador: 2 }, espera: [12, 20] };
/* la rejilla de los vehículos, para ver qué hay delante por cualquier camino */
const CEL = 12, celda = (ix, iz) => (ix + 32768) * 65536 + (iz + 32768);
/* el seno y el coseno del rumbo de cada uno se guardan (25‑dic): se comparan de a pares, muchas veces por cuadro */
const orientar = v => { v.sn = Math.sin(v.rumbo); v.cs = Math.cos(v.rumbo); };
/* el hueco de v hasta w si w está en su camino (de v), o null */
function enCamino(v, w, alcance = 16) {
  const sx = v.sn, sz = v.cs, dx = w.x - v.x, dz = w.z - v.z, ad = dx * sx + dz * sz;
  if (ad <= 0 || ad > alcance || Math.abs(w.y - v.y) > 2.5) return null;
  const c = sx * w.sn + sz * w.cs; if (c < -0.8) return null;   // de frente, cada uno por su lado: se cruzan
  const s = Math.sqrt(Math.max(0, 1 - c * c)), ac = Math.abs(c);
  if (Math.abs(dx * sz - dz * sx) > s * w.largo / 2 + ac * w.ancho / 2 + v.ancho / 2 + 0.3) return null;
  return ad - (ac * w.largo / 2 + s * w.ancho / 2) - v.largo / 2 - (c > 0.8 ? 1 : 0.6);
}
const esAvenida = t => t.tipo === 'avenida' || t.tipo === 'carretera';
const AEROPUERTO = new Set(['pista', 'rodaje', 'plataforma']);
/* las vías con carros: las de doble sentido de menos de 4,2 m (el 1,2 % del valle) se dejan sin tráfico, porque dos carros no se cruzan */
const apto = t => t.red === 'vial' && !NO_CARROS.has(t.tipo) && t.desde !== t.hasta && t.puntos && t.puntos.length >= 2 && (t.calzada_m ?? t.ancho_m ?? 6) >= 4.2;
/* las vías que forman el cruce que dibuja el mundo (_cruce): todas las de carros, también las peatonales */
const delCruce = t => t.red === 'vial' && !AEROPUERTO.has(t.tipo) && t.desde !== t.hasta && t.puntos && t.puntos.length > 1;

/** Qué tan llena va la calle a la hora h (0 a 1): las horas pico de la mañana y de la tarde, el mediodía y la noche. */
export function densidadHora(h) {
  h = ((h % 24) + 24) % 24;
  const P = [[0, 0.16], [4.5, 0.16], [6, 0.75], [7, 1], [8.75, 1], [9.75, 0.72], [12, 0.85], [13.5, 0.85], [14.5, 0.72], [16.75, 0.8], [17.5, 1], [19.5, 1], [20.5, 0.6], [22, 0.32], [24, 0.16]];
  for (let i = 1; i < P.length; i++) if (h <= P[i][0]) { const [a, va] = P[i - 1], [b, vb] = P[i]; return va + (vb - va) * (h - a) / (b - a); }
  return 0.16;
}
/* la mezcla de la calle: en las horas pico salen más motos; de noche, más taxis */
export function tipoDe(r, h) {
  const pico = (h >= 6 && h < 9.5) || (h >= 17 && h < 19.5), noche = h >= 21 || h < 5;
  const moto = pico ? 0.36 : noche ? 0.22 : 0.3, taxi = noche ? 0.3 : 0.16;
  return r < moto ? 'moto' : r < moto + taxi ? 'taxi' : 'carro';
}

/* la polilínea 3D [x, y, z] corrida «off» metros a la derecha de la marcha (x este, z norte: la derecha de (dx, dz) es (dz, −dx)) */
function desplazar(q, off) {
  const n = q.length, P = new Float64Array(n * 2), Y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], tz = b[2] - a[2]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    P[2 * i] = q[i][0] + tz * off; P[2 * i + 1] = q[i][2] - tx * off; Y[i] = q[i][1];
  }
  return { P, Y };
}
function acumular(P) {
  const n = P.length / 2, A = new Float64Array(n);
  for (let i = 1; i < n; i++) A[i] = A[i - 1] + Math.hypot(P[2 * i] - P[2 * i - 2], P[2 * i + 1] - P[2 * i - 1]);
  return A;
}
/* el punto, la altura y el rumbo a la distancia s de un carril (o.i guarda el segmento donde iba, para no buscar desde el principio) */
function muestra(L, s, o) {
  const A = L.acum, P = L.pts, Y = L.ys, n = A.length;
  if (n < 2) { o.x = P[0]; o.z = P[1]; o.y = Y[0]; return; }
  let i = o.i | 0; if (i > n - 2 || A[i] > s) i = 0;
  while (i < n - 2 && A[i + 1] < s) i++;
  o.i = i;
  const d = A[i + 1] - A[i], t = d > 0 ? clamp((s - A[i]) / d, 0, 1) : 0, dx = P[2 * i + 2] - P[2 * i], dz = P[2 * i + 3] - P[2 * i + 1];
  o.x = P[2 * i] + dx * t; o.z = P[2 * i + 1] + dz * t; o.y = Y[i] + (Y[i + 1] - Y[i]) * t;
  if (dx || dz) o.rumbo = Math.atan2(dx, dz);
}
const rumboFinal = L => { const P = L.pts, k = P.length - 4; return Math.atan2(P[k + 2] - P[k], P[k + 3] - P[k + 1]); };
const rumboInicio = L => Math.atan2(L.pts[2] - L.pts[0], L.pts[3] - L.pts[1]);

export class TraficoVivo {
  constructor({ motor, escena, mundo, calidad = 'media', principal = null, personas = null, activo = true, semilla = 41 } = {}) {
    this.api = motor; this.mundo = mundo; this.principal = principal; this.personas = personas; this.semilla = semilla >>> 0;
    this.activo = !!(activo && motor?.CapaTrafico && motor?.bloqueaJugador && mundo?.datos && mundo?.nodos);
    this.tope = calidad === 'baja' ? 32 : calidad === 'alta' ? 110 : 72;
    this.vista = 120; this.rad = radiosVista(this.vista); this._rayo = new THREE.Vector3(); this._ojo = new THREE.Vector3(); this.tVista = 0;
    this.vehiculos = []; this.carriles = new Map(); this.deTramo = new Map(); this.gemelas = new Map(); this.sectoresRed = new Set();
    this.porNodo = new Map(); this.conectores = new Map(); this.cortes = new Map(); this.radios = new Map(); this.cuentaSector = new Map();
    this.cargados = -1; this.tRed = 0; this.t = 0; this.tAnillo = 0; this.anillo = []; this.n = 0; this.hora = 12; this.R = null;
    this.cuenta = { altas: 0, bajas: 0, rojos: 0, cedidos: 0, porTi: 0, porGente: 0, paradas: 0 };
    this.sentidoForzado = new Map(); this.rutasBus = []; this.nBuses = 0; this.tBus = 0; this.revSem = -1; this.tSem = 0;
    this._cerca = []; this._rejilla = new Map(); this._grupos = new Map(); this._ocupa = new Map(); this._salen = new Map(); this._gcN = 0; this._entran = new Map(); this._visibles = 0; this.visual = { visibles: 0, lotes: 0 };
    if (!this.activo) return;
    this.capa = new motor.CapaTrafico({ tope: this.tope, marco: new motor.MarcoTerritorial({ norteCorrecto: true }) });
    this.capa.raiz.name = 'trafico-vivo'; escena.add(this.capa.raiz);
    const nMotos = Math.ceil(this.tope * 0.45), mat = materialPlano({ emision: 0.2, pulido: 0.8, piel: 1 });
    this.motos = [0, 1].map(v => {
      const M = new THREE.InstancedMesh(motoTrafico(v).geometria(), mat, nMotos);
      M.name = 'trafico-vivo-motos-' + v; M.count = 0; M.frustumCulled = false; M.castShadow = calidad !== 'baja';
      M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); escena.add(M); return M;
    });
    this.mallasBus = ['alimentador', 'corredor'].map(variante => {
      const M = new THREE.InstancedMesh(busAlimentador({ variante, separarRuedas: false }).geometria(), mat, 8);
      M.name = 'trafico-vivo-buses-' + variante; M.count = 0; M.frustumCulled = false; M.castShadow = calidad !== 'baja';
      M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); escena.add(M); return M;
    });
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
    this._fr = new THREE.Frustum(); this._mp = new THREE.Matrix4(); this._esfera = new THREE.Sphere(new THREE.Vector3(), 7); this._conCuadro = false;
  }

  /* ---------- la red: los carriles de todas las vías de carros cargadas ---------- */
  /* ¿la calzada gemela de t queda a su izquierda (+1), a su derecha (−1) o no tiene (0)? (ladoGemela del mundo, el mismo con que pinta) */
  _gemela(t, p3) { return this.R && esAvenida(t) ? ladoGemela(t, p3, this.R) : 0; }
  _perfil(t) {
    const a = this.mundo.nodos.get(t.desde), b = this.mundo.nodos.get(t.hasta); if (!a || !b) return null;
    const p3 = alturasTramo(t, a.altura_m ?? 0);
    if (!p3.every(p => Number.isFinite(p[1]))) { const n = p3.length, h0 = a.altura_m ?? 0, h1 = b.altura_m ?? h0; p3.forEach((p, i) => { p[1] = h0 + (h1 - h0) * i / Math.max(1, n - 1); }); }
    return p3;
  }
  _sumarTramo(t, sector, p3 = this._perfil(t)) {
    if (!p3) return;
    const c = t.calzada_m || t.ancho_m || 6, gem = this.sentidoForzado.get(t.id) || this._gemela(t, p3), vmax = LIMITE[t.tipo] || LIMITE.local, lista = [];
    this.gemelas.set(t.id, gem);
    for (const sentido of gem ? [gem > 0 ? 1 : -1] : [1, -1]) {
      const q = sentido === 1 ? p3 : p3.slice().reverse();
      let offs;
      if (gem) { const n = clamp(Math.round(c / 3.4), 1, 5), w = c / n; offs = Array.from({ length: n }, (_, k) => -c / 2 + (k + 0.5) * w); }
      else { const sep = t.tipo === 'avenida' ? 0.7 : 0, h = c / 2 - sep, n = t.tipo === 'avenida' ? (h >= 5 ? 2 : 1) : (c / 2 >= 6.4 ? 2 : 1), w = h / n; offs = Array.from({ length: n }, (_, k) => sep + (k + 0.5) * w); }
      const desde = sentido === 1 ? t.desde : t.hasta, hasta = sentido === 1 ? t.hasta : t.desde;
      offs.forEach((off, k) => {
        const { P, Y } = desplazar(q, off), A = acumular(P), largo = A[A.length - 1]; if (!(largo > 0.5)) return;
        const L = { id: t.id + ':' + sentido + ':' + k, t, sentido, k, nc: offs.length, pts: P, ys: Y, acum: A, largo, desde, hasta, sector, vmax, s0: 0, s1: largo, rf: 0, ri: 0 };
        L.rf = rumboFinal(L); L.ri = rumboInicio(L);
        lista.push(L); this.carriles.set(L.id, L);
      });
    }
    this.deTramo.set(t.id, lista);
  }
  _quitarTramo(tid) { for (const L of this.deTramo.get(tid) || []) this.carriles.delete(L.id); this.deTramo.delete(tid); this.gemelas.delete(tid); }
  /* dónde empieza y acaba el carril junto al nodo: donde el mundo recorta el cruce (_cruce), y después de la cebra o en la línea de pare */
  _corte(nid, t) {
    let m = this.cortes.get(nid); if (!m) this.cortes.set(nid, m = new Map()); let d = m.get(t.id); if (d !== undefined) return d;
    const n = this.mundo.nodos.get(nid), vs = (this.mundo._tramosDeNodo?.(nid) || []).filter(delCruce);
    const extra = n?.cruce === 'semaforo' ? 3.4 : n?.cruce === 'cebra' ? 2.9 : 0.3;
    const cr = vs.length >= 2 ? this.mundo._cruce?.(nid) : null, dc = cr?.de?.get(t);
    if (dc !== undefined && dc !== null) d = dc + (cr.limpioDe?.get(t) ? extra : 0.3);
    else if (vs.length >= 3) d = Math.max(...vs.map(u => u.calzada_m || u.ancho_m || 6)) / 2 + 1.2 + extra;
    else d = 0;
    d = clamp(d, 0, 32); m.set(t.id, d); return d;
  }
  /* el radio del cruce: hasta donde cualquiera que esté ahí lo está cruzando */
  _radio(nid) {
    let r = this.radios.get(nid); if (r !== undefined) return r;
    r = 0; for (const t of (this.mundo._tramosDeNodo?.(nid) || [])) if (apto(t)) r = Math.max(r, this._corte(nid, t));
    this.radios.set(nid, r); return r;
  }
  _red() {
    const rev = this.mundo.revisionDatos ?? this.mundo.datos.size; if (rev === this.cargados || this.t < this.tRed) return;
    this.cargados = rev; this.tRed = this.t + 0.8;
    const D = this.mundo.datos;
    /* 1. se quitan los tramos de los sectores que se soltaron (salvo donde todavía va alguien) */
    const usados = new Set(); for (const v of this.vehiculos) { if (v.L.bus) continue; usados.add(v.L.conector ? v.L.de.t.id : v.L.t.id); if (v.L.conector) usados.add(v.L.a.t.id); if (v.sig) usados.add(v.sig.t.id); }
    for (const [tid, lista] of this.deTramo) if (!D.has(lista[0]?.sector) && !usados.has(tid)) this._quitarTramo(tid);
    /* los nodos de los sectores que llegaron o se fueron: solo sus recortes cambian (el mundo rehace el cruce con los tramos que tiene) */
    const nodosSec = this._nodosSec || (this._nodosSec = new Map()), cambian = new Set(), marcar = id => { for (const n of nodosSec.get(id) || []) cambian.add(n); };
    for (const id of this.sectoresRed) if (!D.has(id)) { this.sectoresRed.delete(id); marcar(id); nodosSec.delete(id); }
    /* 2. los sectores nuevos, y en sus vecinos las avenidas que acaban de encontrar su calzada gemela */
    const nuevos = [...D.values()].filter(s => !this.sectoresRed.has(s.id));
    if (nuevos.length) {
      const av = []; for (const s of D.values()) for (const t of s.tramos) if (t.red === 'vial' && esAvenida(t)) av.push(t);
      this.R = rejillaCalzadas(av, id => this.mundo.nodos.get(id)?.altura_m);
      const vecino = (a, b) => { const T = (a.tamano_m || 250) + 1; return a.origen && b.origen && Math.abs(a.origen[0] - b.origen[0]) <= T && Math.abs(a.origen[1] - b.origen[1]) <= T; };
      for (const s of D.values()) {
        const nuevo = !this.sectoresRed.has(s.id); if (!nuevo && !nuevos.some(n => vecino(n, s))) continue;
        for (const t of s.tramos) {
          if (!apto(t)) continue;
          if (this.deTramo.has(t.id)) {
            if (!esAvenida(t) || this.sentidoForzado.has(t.id)) continue;
            const p3 = this._perfil(t); if (!p3 || this._gemela(t, p3) === this.gemelas.get(t.id)) continue;
            this._quitarTramo(t.id); this._sumarTramo(t, s.id, p3);
          } else this._sumarTramo(t, s.id);
        }
        if (nuevo) { const ns = new Set(); for (const t of s.tramos) { ns.add(t.desde); ns.add(t.hasta); } nodosSec.set(s.id, ns); marcar(s.id); }
        this.sectoresRed.add(s.id);
      }
      /* 2b. el sentido único de una calzada gemela sigue de un tramo al siguiente (en un nodo de solo dos vías). El mundo a veces ve la
         gemela de un lado en un tramo y del otro en el que sigue, o no la ve en el que sigue: los carros de los dos tramos se
         encontraban de frente en ese nodo, o volvían en U por encima de los que seguían derecho. Así que:
         - si las dos son de un sentido y las dos llegan (o las dos salen), se voltea la más corta;
         - si la que sigue es de doble sentido y es avenida de ancho parecido, es la misma calzada: queda de un sentido, el que sigue.
         Se repite hasta que no cambia nada (una avenida larga se arregla tramo a tramo) */
      const entra = (L, X) => L.sentido === 1 ? L.t.hasta === X : L.t.desde === X, rehacer = (L, sentido) => { this.sentidoForzado.set(L.t.id, sentido); const t = L.t, sec = L.sector; this._quitarTramo(t.id); this._sumarTramo(t, sec); };
      for (let vuelta = 0, cambio = true; cambio && vuelta < 6; vuelta++) {
        cambio = false;
        for (const [tid, lista] of [...this.deTramo]) {
          const A = lista[0]; if (!A || !this.gemelas.get(tid) || this.deTramo.get(tid) !== lista) continue;
          for (const X of [A.t.desde, A.t.hasta]) {
            const brazos = (this.mundo._tramosDeNodo?.(X) || []).filter(delCruce); if (brazos.length !== 2) continue;
            const tB = brazos[0].id === tid ? brazos[1] : brazos[0], B = this.deTramo.get(tB.id)?.[0]; if (!B || this.sentidoForzado.has(tB.id)) continue;
            if (this.gemelas.get(tB.id)) {
              if (entra(A, X) !== entra(B, X)) continue;
              const [V] = [A, B].filter(L => !this.sentidoForzado.has(L.t.id)).sort((a, b) => a.largo - b.largo); if (!V) continue;
              rehacer(V, -V.sentido); cambio = true; if (V === A) break;
            } else if (esAvenida(tB) && (tB.calzada_m || 6) >= 0.6 * (A.t.calzada_m || 6)) {
              /* B sigue el flujo de A: si A llega a X, B sale de X; si A sale de X, B llega a X */
              const sale = entra(A, X); rehacer(B, sale ? (tB.desde === X ? 1 : -1) : (tB.hasta === X ? 1 : -1)); cambio = true;
            }
          }
        }
      }
    }
    /* 3. los recortes de los cruces (el mundo los rehace cuando llegan o se sueltan tramos) y quién sale de cada nodo */
    for (const n of cambian) { this.cortes.delete(n); this.radios.delete(n); }
    this.conectores.clear(); this.porNodo.clear();
    const llegan = new Map();
    for (const L of this.carriles.values()) {
      L.cd = this._corte(L.desde, L.t); L.ch = this._corte(L.hasta, L.t); L.cdNodo = L.desde; L.chNodo = L.hasta;
      let l = this.porNodo.get(L.desde); if (!l) this.porNodo.set(L.desde, l = []); l.push(L);
      let m = llegan.get(L.hasta); if (!m) llegan.set(L.hasta, m = []); m.push(L);
    }
    /* un cruce junto al borde de un sector (o junto a cualquier nodo de dos vías) se pasa del pedacito de tramo que queda entre los
       dos: lo que sobra de su recorte va al tramo vecino, para parar antes del cruce y no adentro, y para que quien sale lo siga
       ocupando hasta que su cola deje el cruce (cdNodo y chNodo: el nodo de ese cruce) */
    const dos = id => (this.mundo._tramosDeNodo?.(id) || []).filter(delCruce).length === 2;
    for (const L of this.carriles.values()) {
      if (L.ch < 0.5 && dos(L.hasta)) for (const M of this.porNodo.get(L.hasta) || []) if (M.t !== L.t && M.ch - M.largo > 0 && M.ch - M.largo + 0.3 > L.ch) { L.ch = M.ch - M.largo + 0.3; L.chNodo = M.hasta; }
      if (L.cd < 0.5 && dos(L.desde)) for (const P of llegan.get(L.desde) || []) if (P.t !== L.t && P.cd - P.largo > 0 && P.cd - P.largo + 0.3 > L.cd) { L.cd = P.cd - P.largo + 0.3; L.cdNodo = P.desde; }
    }
    for (const L of this.carriles.values()) {
      /* un tramo que los cruces se tragan casi entero (el separador de una avenida, la esquina de un cruce doble): quien va por él
         ya está en el cruce, así que no para en su línea; el permiso se pide antes de entrar, en la línea del carril anterior. Y
         quien sale de un cruce con la cola todavía adentro (s − largo/2 < cd) lo sigue cruzando */
      const cd = L.cd, ch = L.ch, Lg = L.largo;
      if (cd + ch + 3 <= Lg) { L.s0 = cd; L.s1 = Lg - ch; L.interior = false; }
      else { const m = cd + ch > 0 ? Lg * cd / (cd + ch) : Lg / 2; L.s0 = clamp(m - 0.5, 0, Lg); L.s1 = clamp(m + 0.5, L.s0, Lg); L.interior = ch > 0.5; }
    }
    this._cerrarEncontrados();
  }
  /* 4. donde el mapa monta dos vías una sobre otra en sentidos contrarios (la rampa de un deprimido junto a la avenida, un ramal que
     sale en ángulo muy cerrado), los carros de las dos se encontraban de frente. El carril de la vía de menos rango (más angosta,
     o bajo tierra) se cierra en ese sentido: nadie nace en él ni lo escoge, salvo que no haya otro camino. Se mira cada 6 m */
  _cerrarEncontrados() {
    const CS = 16, rango = L => (esAvenida(L.t) ? 2000 : 1000) + (L.t.nivel ? 0 : 500) + (L.t.calzada_m || 6);
    /* la rejilla de los segmentos (celdas de 16 m) se guarda de una vez a la siguiente: solo se quitan los carriles que se fueron y se
       ponen los que llegaron (antes se rehacía entera, y con las muestras de todos los carriles costaba de 80 a 140 ms) */
    const G = this._gc || (this._gc = new Map()), en = this._gcEn || (this._gcEn = new Set()), Nv = new Map(), sale = new Set(), tocadas = new Set();
    const vivo = M => this.carriles.get(M.id) === M;
    const celdas = (L, f) => { const P = L.pts, n = P.length / 2; for (let i = 0; i + 1 < n; i++) f(celda(Math.floor((P[2 * i] + P[2 * i + 2]) / (2 * CS)), Math.floor((P[2 * i + 1] + P[2 * i + 3]) / (2 * CS))), i); };
    for (const L of en) if (!vivo(L)) { sale.add(L); en.delete(L); celdas(L, k => tocadas.add(k)); }
    for (const k of tocadas) { const l = G.get(k); if (!l) continue; const q = []; for (let j = 0; j < l.length; j += 2) if (!sale.has(l[j])) q.push(l[j], l[j + 1]); if (q.length) G.set(k, q); else G.delete(k); }
    const gn0 = this._gcN; let nx0 = Infinity, nz0 = Infinity, nx1 = -Infinity, nz1 = -Infinity;
    for (const L of this.carriles.values()) {
      L.cerrado = false; if (en.has(L)) continue;
      en.add(L); L._n = ++this._gcN;
      celdas(L, (k, i) => {
        let l = G.get(k); if (!l) G.set(k, l = []); l.push(L, i); let m = Nv.get(k); if (!m) Nv.set(k, m = []); m.push(L, i);
        const ix = Math.floor(k / 65536) - 32768, iz = k % 65536 - 32768; nx0 = Math.min(nx0, ix); nx1 = Math.max(nx1, ix); nz0 = Math.min(nz0, iz); nz1 = Math.max(nz1, iz);
      });
    }
    const cache = this._gcMu || (this._gcMu = new WeakMap());
    /* las muestras de L cada 6 m entre s0 + 3 y s1 − 2, y en cada una los segmentos de otro carril que van en contra a menos de tol m
       y a la misma altura (lo que no cambia mientras L y M existan; si M está cerrado o la muestra cae en un cruce de M se mira al decidir) */
    const hits = (X, Gr, tol, h, k) => {
      const x = X.m[5 * k], z = X.m[5 * k + 1], y = X.m[5 * k + 2], sx = X.m[5 * k + 3], sz = X.m[5 * k + 4], ix = Math.floor(x / CS), iz = Math.floor(z / CS);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const l = Gr.get(celda(ix + a, iz + b)); if (!l) continue;
        for (let j = 0; j < l.length; j += 2) {
          const M = l[j], i = l[j + 1]; if (M === X.L || (X.L.t && M.t === X.L.t)) continue;
          const Q = M.pts, ax = Q[2 * i], az = Q[2 * i + 1], dx = Q[2 * i + 2] - ax, dz = Q[2 * i + 3] - az, l2 = dx * dx + dz * dz; if (!(l2 > 0)) continue;
          const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), d = Math.hypot(ax + dx * t - x, az + dz * t - z); if (d > tol) continue;
          if ((dx * sx + dz * sz) / Math.sqrt(l2) > -0.8 || Math.abs(M.ys[i] + (M.ys[i + 1] - M.ys[i]) * t - y) > 2.5) continue;
          h.push((a + 1) * 3 + (b + 1), M, i, M.acum[i] + t * Math.sqrt(l2));
        }
      }
    };
    /* el orden de los encuentros en una muestra: el de la celda, el del carril y el del segmento (el mismo que daba la rejilla entera) */
    const ordenar = h => { const q = []; for (let j = 0; j < h.length; j += 4) q.push(j); q.sort((u, v) => h[u] - h[v] || h[u + 1]._n - h[v + 1]._n || h[u + 2] - h[v + 2]); const r = []; for (const j of q) r.push(h[j], h[j + 1], h[j + 2], h[j + 3]); return r; };
    const muestras = (L, s0, s1, tol) => {
      let X = cache.get(L);
      if (!X || X.s0 !== s0 || X.s1 !== s1 || X.tol !== tol || (X.gn !== gn0 && X.gn !== this._gcN)) {
        const m = [], o = { i: 0 }; let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        for (let s = s0; s < s1; s += 6) { muestra(L, s, o); m.push(o.x, o.z, o.y, Math.sin(o.rumbo), Math.cos(o.rumbo)); x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); }
        X = { L, s0, s1, tol, m, n: m.length / 5, h: [], caja: [Math.floor(x0 / CS) - 1, Math.floor(z0 / CS) - 1, Math.floor(x1 / CS) + 1, Math.floor(z1 / CS) + 1], gn: this._gcN };
        for (let k = 0; k < X.n; k++) { const h = []; hits(X, G, tol, h, k); X.h.push(h.length ? h : null); }
        cache.set(L, X);
      } else if (X.gn !== this._gcN) {
        /* solo lo que llegó desde la última vez, y solo si cae cerca */
        X.gn = this._gcN;
        if (Nv.size && !(X.caja[2] < nx0 || X.caja[0] > nx1 || X.caja[3] < nz0 || X.caja[1] > nz1))
          for (let k = 0; k < X.n; k++) { const h = []; hits(X, Nv, tol, h, k); if (h.length) X.h[k] = X.h[k] ? ordenar(X.h[k].concat(h)) : h; }
      }
      return X;
    };
    const contar = (X, choques) => {
      for (let k = 0; k < X.n; k++) {
        const h = X.h[k]; if (!h) continue; const vistos = new Set();
        for (let j = 0; j < h.length; j += 4) {
          const M = h[j + 1], mm = h[j + 3]; if (!vivo(M)) { X.sucio = true; continue; } if (M.cerrado || vistos.has(M)) continue;
          if (mm < M.s0 || mm > M.s1) continue;   // dentro del área de un cruce no cuenta
          vistos.add(M); choques.set(M, (choques.get(M) || 0) + 1);
        }
      }
      /* los encuentros con carriles que ya se fueron se botan (si no, una cuadra que va y vuelve los iría acumulando) */
      if (X.sucio) { X.sucio = false; X.h = X.h.map(h => { if (!h) return h; const q = []; for (let j = 0; j < h.length; j += 4) if (vivo(h[j + 1])) q.push(h[j], h[j + 1], h[j + 2], h[j + 3]); return q.length ? q : null; }); }
    };
    for (const L of this.carriles.values()) {
      if (L.cerrado || L.s1 - L.s0 < 6) continue;
      const choques = new Map(); contar(muestras(L, L.s0 + 3, L.s1 - 2, 2.4), choques);
      for (const [M, c] of choques) { if (c < 2 || M.cerrado) continue; const r = rango(L) - rango(M); if (r < 0 || (r === 0 && L.id < M.id)) { L.cerrado = true; break; } M.cerrado = true; }
    }
    /* la ruta de un bus que va por encima de un carril en contra (el corredor va por su carril propio, que el mapa no tiene): el bus
       manda y ese carril se cierra en ese sentido */
    this.cerradosBus = 0;
    for (const R of this.rutasBus) {
      const choques = new Map(); contar(muestras(R, 3, R.largo - 2, 2.6), choques);
      for (const [M, c] of choques) if (c >= 2 && !M.cerrado) { M.cerrado = true; this.cerradosBus++; }
    }
    this.cerrados = 0; for (const L of this.carriles.values()) if (L.cerrado) this.cerrados++;
  }
  /* el conector de un cruce: la curva que va del final del carril que llega (en s1) al principio del que sale (en s0) */
  _conector(A, B) {
    const key = A.id + '>' + B.id; let C = this.conectores.get(key); if (C) return C;
    const o = { i: 0 }; muestra(A, A.s1, o); const x0 = o.x, z0 = o.z, y0 = o.y; o.i = 0; muestra(B, B.s0, o); const x2 = o.x, z2 = o.z, y2 = o.y;
    const ax = Math.sin(A.rf), az = Math.cos(A.rf), bx = Math.sin(B.ri), bz = Math.cos(B.ri), den = ax * bz - az * bx;
    let cx = (x0 + x2) / 2, cz = (z0 + z2) / 2;
    if (Math.abs(den) > 0.12) { const u = ((x2 - x0) * bz - (z2 - z0) * bx) / den, w = ((x2 - x0) * az - (z2 - z0) * ax) / den; if (u > 0 && w > 0 && u < 40) { cx = x0 + ax * u; cz = z0 + az * u; } }
    const enU = ax * bx + az * bz < -0.85;   // la vuelta en U de una calle ciega: la curva sale hacia adelante y vuelve
    if (enU) { const d = Math.hypot(x2 - x0, z2 - z0) * 1.3 + 1; cx += ax * d; cz += az * d; }
    const N = 8, P = new Float64Array((N + 1) * 2), Y = new Float32Array(N + 1);
    for (let i = 0; i <= N; i++) { const t = i / N, m = 1 - t; P[2 * i] = m * m * x0 + 2 * m * t * cx + t * t * x2; P[2 * i + 1] = m * m * z0 + 2 * m * t * cz + t * t * z2; Y[i] = y0 + (y2 - y0) * t; }
    const acum = acumular(P), g = giro(A.rf, B.ri);
    C = { id: key, conector: true, nodo: A.hasta, de: A, a: B, pts: P, ys: Y, acum, largo: acum[N], s0: 0, s1: acum[N], giro: g, recto: Math.abs(g) < 0.45, izquierda: g < -0.45, enU };
    this.conectores.set(key, C); return C;
  }
  /* el carril siguiente al final de L: se prefiere seguir derecho y por la vía ancha; casi nunca se devuelve */
  _siguiente(L, r) {
    const salen = this.porNodo.get(L.hasta) || [];
    let ops = salen.filter(M => M.t !== L.t && this.mundo.datos.has(M.sector) && M.k === Math.min(L.k, M.nc - 1));
    { const abiertas = ops.filter(M => !M.cerrado); if (abiertas.length) ops = abiertas; }
    /* calle ciega: da la vuelta en U por el otro sentido del mismo tramo, desde el carril de adentro */
    if (!ops.length) { let u = null; for (const M of salen) if (M.t === L.t && M.sentido !== L.sentido && (!u || M.k < u.k)) u = M; return u; }
    /* la disciplina de carril: a la derecha se dobla desde el carril de la derecha y a la izquierda desde el de la izquierda (así no
       se cruzan los que salen del mismo semáforo) */
    if (L.nc > 1) { const bien = ops.filter(M => { const g = giro(L.rf, M.ri); return !(g > 0.45 && L.k < L.nc - 1) && !(g < -0.45 && L.k > 0); }); if (bien.length) ops = bien; }
    let total = 0; const pesos = ops.map(M => { const c = Math.cos(giro(L.rf, M.ri)), p = c < -0.3 ? 0.04 : (1 + 2.2 * Math.max(0, c)) * (esAvenida(M.t) ? 1.4 : 1); total += p; return p; });
    let x = r() * total; for (let i = 0; i < ops.length; i++) { x -= pesos[i]; if (x <= 0) return ops[i]; }
    return ops[ops.length - 1];
  }

  /* ---------- nacer y morir fuera del cuadro ---------- */
  _fuera(x, y, z) { if (!this._conCuadro) return true; this._esfera.center.set(x, y + 1, -z); return !this._fr.intersectsSphere(this._esfera); }
  _anillo(p) {
    this.anillo.length = 0;
    for (const L of this.carriles.values()) {
      if (L.s1 - L.s0 < 12 || L.cerrado || !this.mundo.datos.has(L.sector)) continue;
      const k = (L.acum.length >> 1) * 2, d = Math.hypot(L.pts[k] - p.x, L.pts[k + 1] - p.z);
      if (d < this.rad.n1 + 60) this.anillo.push(L);
    }
  }
  _nacer(p, rnd) {
    if (!this.anillo.length) return false;
    const motor = this.principal?.actual?.actores || [];
    for (let intento = 0; intento < 10; intento++) {
      const L = this.anillo[(rnd() * this.anillo.length) | 0], s = L.s0 + 6 + rnd() * Math.max(0, L.s1 - L.s0 - 12), o = { i: 0 };
      muestra(L, s, o); const d = Math.hypot(o.x - p.x, o.z - p.z);
      if (d < this.rad.n0 || d > this.rad.n1 || !this._fuera(o.x, o.y, o.z)) continue;
      if (this.ocupado(o.x, o.z, 14) || motor.some(a => Math.abs(a.x - o.x) < 14 && Math.abs(a.z - o.z) < 14)) continue;
      /* la semilla del sector: el k‑ésimo vehículo que nace en una cuadra es siempre el mismo (16 por cuadra, y se repiten) */
      const n = this.cuentaSector.get(L.sector) || 0; this.cuentaSector.set(L.sector, n + 1);
      const r = azar(fnv(L.sector) ^ Math.imul((n % 16) + 1, 2654435761) ^ this.semilla), tipo = tipoDe(r(), this.hora), T = TIPO[tipo];
      const id = this._id(tipo === 'taxi' ? AMARILLO : (r() * (N_COLORES - 1)) | 0);
      const v = { id, tipo, largo: T.largo, ancho: T.ancho, acel: T.acel, fren: T.fren, k: T.k * (0.92 + r() * 0.16), variante: (r() * 2) | 0,
        L, s, v: L.vmax * 0.7, sig: null, i: o.i, x: o.x, y: o.y, z: o.z, rumbo: o.rumbo, rumboVis: o.rumbo, quieto: 0, motivo: '', antes: '', alto: false, sig2: null, cruzando: null, r,
        vis: { id, x: o.x, y: o.y, z: o.z, rumbo: o.rumbo, ancho_m: T.ancho, largo_m: T.largo } };
      v.sig = this._siguiente(L, r);
      this.vehiculos.push(v); this.cuenta.altas++; return true;
    }
    return false;
  }
  /* un id con el color que se quiere en la capa del motor (que lo escoge por el hash del id) */
  _id(color) {
    const base = 'vivo-' + (++this.n) + '-';
    for (let a = 97; a < 123; a++) for (let b = 96; b < 123; b++) { const id = base + String.fromCharCode(a) + (b > 96 ? String.fromCharCode(b) : ''); if (hashCapa(id) % N_COLORES === color) return id; }
    return base + 'z';
  }

  /* ---------- el paso ---------- */
  /** dt del juego; p: el jugador (x, y, z); radio: el suyo; hora: la del día (0 a 24). */
  paso(dt, p, radio = 0.45, hora = 12) {
    if (!this.activo || !(dt > 0)) return;
    dt = Math.min(dt, 0.1); this.t += dt; this.hora = Number.isFinite(hora) ? hora : 12;
    this._red();
    if ((this.tAnillo -= dt) <= 0) { this.tAnillo = 1.2; this._anillo(p); }
    const reloj = this.principal ? this.principal.t : this.t, motor = this.principal?.actual?.actores || [];
    /* se van los que quedaron lejos y no se ven, los de tramos soltados, los atascados y los que llegaron a una calle ciega */
    let j = 0;
    for (const v of this.vehiculos) {
      const d = Math.hypot(v.x - p.x, v.z - p.z), fuera = this._fuera(v.x, v.y, v.z), va = v.L.conector || v.L.bus || this.carriles.has(v.L.id);
      if (d > this.rad.limite || (fuera && (d > this.rad.fuera || !va || (v.quieto > 25 && d > 40) || (!v.sig && !v.L.conector && v.s >= v.L.s1 - v.largo / 2 - 1.5)))) { this.cuenta.bajas++; continue; }
      this.vehiculos[j++] = v;
    }
    this.vehiculos.length = j; this.nBuses = 0; for (const v of this.vehiculos) if (v.tipo === 'bus') this.nBuses++;
    const meta = Math.round(this.tope * densidadHora(this.hora)), rnd = azar(fnv('nace') ^ Math.floor(this.t * 10) ^ this.semilla);
    for (let k = 0; k < 2 && this.vehiculos.length - this.nBuses < meta; k++) if (!this._nacer(p, rnd)) break;
    if (this.rutasBus.length && (this.tBus -= dt) <= 0) { this.tBus = 2.5; this._semaforosBus(); this._nacerBus(p, rnd); }
    /* los grupos por carril, del de adelante al de atrás, y quién está dentro de cada cruce */
    const G = this._grupos; for (const g of G.values()) g.length = 0;
    for (const M of [this._ocupa, this._salen, this._entran]) for (const g of M.values()) g.length = 0;
    for (const v of this.vehiculos) {
      let g = G.get(v.L.id); if (!g) G.set(v.L.id, g = []); g.push(v);
      if (v.L.conector) this._adentro(v, v.L);
      else {
        if (v.L.interior || (v.cruzando && v.cruzando.de === v.L)) this._enCruce(v, v.L.chNodo);
        if (v.L.cd > 0.5 && v.s - v.largo / 2 < v.L.cd) this._enCruce(v, v.L.cdNodo);   // su cola todavía está en el cruce de atrás
      }
    }
    for (const g of G.values()) if (g.length > 1) g.sort((a, b) => b.s - a.s);
    const RJ = this._rejilla; for (const g of this._usadas ||= []) g.length = 0; this._usadas.length = 0; if (RJ.size > 4000) RJ.clear();   /* solo se vacían las celdas del cuadro anterior */
    for (const v of this.vehiculos) { orientar(v); const k = celda(Math.floor(v.x / CEL), Math.floor(v.z / CEL)); let g = RJ.get(k); if (!g) RJ.set(k, g = []); if (!g.length) this._usadas.push(g); g.push(v); }
    for (const g of G.values()) for (let i = 0; i < g.length; i++) this._mover(g[i], i ? g[i - 1] : null, dt, p, radio, reloj, motor);
    /* lo cercano, ya sobre el piso que dibuja el mundo: las huellas para el choque con el jugador */
    this._cerca.length = 0;
    for (const v of this.vehiculos) if (Math.abs(v.x - p.x) < 30 && Math.abs(v.z - p.z) < 30) { v.y = this._suelo(v.x, v.z, v.y); const o = v.vis; o.x = v.x; o.y = v.y; o.z = v.z; o.rumbo = v.rumbo; this._cerca.push(o); }
  }
  _enCruce(v, nid) { let o = this._ocupa.get(nid); if (!o) this._ocupa.set(nid, o = []); o.push(v); }
  /* v va por el conector C: está en el cruce, salió de su carril y va a entrar al otro */
  _adentro(v, C) {
    for (const [M, k] of [[this._ocupa, C.nodo], [this._salen, C.de.id], [this._entran, C.a.id]]) { let l = M.get(k); if (!l) M.set(k, l = []); l.push(v); }
    if (C.de.chNodo !== C.nodo) this._enCruce(v, C.de.chNodo);   // el conector de un nodo de dos vías que cae en el área de un cruce vecino
    if (C.a.cdNodo !== C.nodo && C.a.cdNodo !== C.de.chNodo) this._enCruce(v, C.a.cdNodo);
  }
  /* el estorbo delante de v: cuánto hay libre (de su defensa al estorbo) y a qué velocidad va */
  _mover(v, delante, dt, p, radio, reloj, motor) {
    const L = v.L; let hueco = 1e9, vDel = 0; v.motivo = ''; v.alto = false;
    if (delante) { hueco = delante.s - v.s - (delante.largo + v.largo) / 2; vDel = delante.v; }
    else if (L.conector) {
      const B = L.a, g = this._grupos.get(B.id), u = g && g.length ? g[g.length - 1] : null;
      if (u) { hueco = L.largo - v.s + (u.s - B.s0) - (u.largo + v.largo) / 2; vDel = u.v; }
      /* nadie en el carril de salida: el que ya salió de él a otro cruce (en un tramo cortico está ahí no más) */
      else for (const w of this._salen.get(B.id) || []) { if (!w.L.conector || w.L.de !== B) continue; const h = L.largo - v.s + (B.s1 - B.s0) + w.s - (w.largo + v.largo) / 2; if (h < hueco) { hueco = h; vDel = w.v; } }
    }
    else if (v.sig) {
      /* el primero del carril sigue al que acaba de salir de él al cruce, vaya para donde vaya (salen del mismo punto) */
      const C = this._conector(L, v.sig);
      for (const u of this._salen.get(L.id) || []) { if (!u.L.conector || u.L.de.id !== L.id) continue; const h = L.s1 - v.s + u.s - (u.largo + v.largo) / 2; if (h < hueco) { hueco = h; vDel = u.v; } }
      /* ¿puede entrar al cruce? (se pregunta ya cerca de la línea, cada cuadro) */
      const aLinea = L.s1 - v.s - v.largo / 2;
      if (aLinea < 8 + v.v * v.v / (2 * v.fren)) {
        /* en un tramo interior ya está en el cruce: no mira la luz ni a quién cede, solo que quepa del otro lado */
        let espera = L.interior ? this._cabe(v, L, C) : this._espera(v, L, C, reloj, motor, aLinea);
        if (!espera && v.sig.interior) { if (!v.sig2) v.sig2 = this._siguiente(v.sig, v.r); if (v.sig2) espera = this._espera(v, v.sig, this._conector(v.sig, v.sig2), reloj, motor, aLinea); }
        if (espera) { v.alto = true; v.motivo = espera; if (aLinea - 0.4 < hueco) { hueco = Math.max(0, aLinea - 0.4); vDel = 0; } }
      }
      /* el que ya tiene permiso y no alcanzaría a frenar antes de la línea ya cuenta como si estuviera en el cruce */
      const antes = v.cruzando; v.cruzando = !v.alto && aLinea < Math.max(1.5, v.v * v.v / (2 * v.fren)) ? C : null;
      if (v.cruzando && !antes) this._enCruce(v, L.chNodo);
    } else if (!L.bus) { const aFin = L.s1 - v.s - v.largo / 2; v.alto = true; v.motivo = 'fin'; if (aFin < hueco) { hueco = aFin; vDel = 0; } }
    if (L.bus) {
      /* la parada: frena con el centro en la bahía, abre de 12 a 20 s y sigue a la próxima */
      if (v.espera > 0) { v.espera -= dt; hueco = 0; vDel = 0; v.motivo = 'parada'; v.alto = true; }
      else {
        const q = L.paradas.find(o => o.m > v.hecha + 1 && o.m > v.s - 0.6);
        if (q) { const a = q.m - v.s; if (a < 0.8 && v.v < 0.5) { v.espera = BUS.espera[0] + v.r() * (BUS.espera[1] - BUS.espera[0]); v.hecha = q.m; this.cuenta.paradas++; hueco = 0; vDel = 0; v.motivo = 'parada'; } else if (a < 70 && a + 1.8 < hueco) { hueco = Math.max(0, a + 1.8); vDel = 0; } }   // + los 2 m que deja el conductor: queda en la bahía
        /* el final de la ruta (la terminal): llega despacio y espera ahí hasta que salga del cuadro */
        const aFin = L.s1 - v.s - v.largo / 2; if (aFin < hueco) { hueco = Math.max(0, aFin); vDel = 0; }
        /* el semáforo: la luz del eje por donde va, con la línea antes del área del cruce */
        for (const o of L.semaforos) {
          const aL = o.m - this._radioBus(o.id) - v.largo / 2 - v.s; if (aL < -0.5) continue; if (aL > 8 + v.v * v.v / (2 * v.fren)) break;
          const n = this.mundo.nodos.get(o.id); if (!n) break;
          const f = faseEje(reloj, n.posicion, ejeCruce(this.mundo, n, o.dx, o.dz));
          if (f === 'rojo' || (f === 'ambar' && aL > v.v * v.v / (2 * v.fren) + 1)) { if (aL - 0.3 < hueco) { hueco = Math.max(0, aL - 0.3); vDel = 0; } v.motivo = 'rojo'; v.alto = true; }
          break;
        }
      }
    }
    const sx = v.sn, sz = v.cs;
    /* lo que tenga delante por cualquier otro camino: tramos que el mapa trae montados uno sobre otro, enlaces y cruces raros.
       Si los dos se ven de frente al mismo tiempo, pasa el que está más cerca (y, si empatan, el de id menor) */
    const ix = Math.floor(v.x / CEL), iz = Math.floor(v.z / CEL);
    for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const vecinos = this._rejilla.get(celda(ix + i, iz + k)); if (vecinos) for (const w of vecinos) {
      if (w === v || w === delante) continue;
      const h = enCamino(v, w); if (h === null || h >= hueco) continue;
      const alineados = sx * w.sn + sz * w.cs; if (alineados <= 0.8) { const hw = enCamino(w, v); if (hw !== null && (h < hw - 0.3 || (Math.abs(h - hw) <= 0.3 && v.id < w.id))) continue; }
      hueco = Math.max(0, h); vDel = alineados > 0.8 ? w.v : 0; if (!v.motivo) v.motivo = 'carro';
    } }
    /* los carros del motor que van adelante por el mismo camino (son pocos y andan cerca: se miran siempre) */
    for (const a of motor) {
      if (Math.abs(a.x - v.x) > 40 || Math.abs(a.z - v.z) > 40) continue;
      const ad = (a.x - v.x) * sx + (a.z - v.z) * sz, la = Math.abs((a.x - v.x) * sz - (a.z - v.z) * sx);
      if (ad > 0 && la < ((a.ancho_m || 1.8) + v.ancho) / 2 + 0.3 && Math.cos(giro(v.rumbo, a.rumbo)) > 0.4) { const h = ad - ((a.largo_m || 4) + v.largo) / 2 - 1; if (h < hueco) { hueco = Math.max(0, h); vDel = a.velocidad || 0; v.motivo = 'carro'; } }
    }
    /* cerca: por ti y por la gente que cruza */
    if (Math.abs(v.x - p.x) < R_CERCA && Math.abs(v.z - p.z) < R_CERCA) {
      const ade = (p.x - v.x) * sx + (p.z - v.z) * sz, lat = Math.abs((p.x - v.x) * sz - (p.z - v.z) * sx);
      if (ade > 0 && ade < 30 && lat < v.ancho / 2 + radio + 0.5 && Math.abs((p.y ?? v.y) - v.y) < 3) { const h = ade - v.largo / 2 - radio - 1; if (h < hueco) { hueco = Math.max(0, h); vDel = 0; v.motivo = 'tú'; } }
      if (this.personas?.cruzando && v.v > 0.2) for (const d of [v.largo / 2 + 4, v.largo / 2 + 9]) {
        if (this.personas.cruzando(v.x + sx * d, v.z + sz * d, 3.2)) { const h = d - v.largo / 2 - 3.2; if (h < hueco) { hueco = Math.max(0, h); vDel = 0; v.motivo = 'gente'; } break; }
      }
    }
    if (v.motivo !== v.antes) { const k = { rojo: 'rojos', cede: 'cedidos', 'tú': 'porTi', gente: 'porGente' }[v.motivo]; if (k) this.cuenta[k]++; v.antes = v.motivo; }
    /* el conductor inteligente (IDM), con el límite de la vía y el genio de cada uno */
    const v0 = (L.conector ? Math.min(L.de.vmax, L.a.vmax) * (L.recto ? 1 : L.enU ? 0.3 : 0.55) : L.vmax) * v.k;
    const sEst = 2 + v.v * 1.25 + v.v * (v.v - vDel) / (2 * Math.sqrt(v.acel * v.fren));
    const a = clamp(v.acel * (1 - Math.pow(v.v / Math.max(0.5, v0), 4) - Math.pow(Math.max(0, sEst) / Math.max(0.15, hueco), 2)), -9, v.acel);
    v.v = Math.max(0, v.v + a * dt);
    const ds = Math.min(v.v * dt, Math.max(0, hueco - 0.15));   // nunca se le monta al de adelante
    if (ds <= 1e-4) { if (hueco < 0.3) v.v = 0; v.quieto += dt; } else v.quieto = 0;
    this._avanzar(v, ds); orientar(v);
    if (L.bus) v.y = this._suelo(v.x, v.z, v.y + 1);   // va por el piso que dibuja el mundo (la ruta trae el relieve sin aplanar)
    /* el rumbo que se ve se suaviza en los vértices del carril y en las curvas de los cruces */
    v.rumboVis += giro(v.rumboVis, v.rumbo) * Math.min(1, dt * 10);
  }
  /* ¿por qué tiene que esperar en la línea antes de entrar al cruce C? ('' si puede pasar) */
  _espera(v, L, C, reloj, motor, aLinea) {
    const n = this.mundo.nodos.get(L.hasta); if (!n) return '';
    const dx = Math.sin(L.rf), dz = Math.cos(L.rf), vias = (this.mundo._tramosDeNodo?.(n.id) || []).filter(t => t.red === 'vial').length;
    if (n.cruce === 'semaforo') {
      const f = faseEje(reloj, n.posicion, ejeCruce(this.mundo, n, dx, dz));
      if (f === 'rojo') return 'rojo';
      if (f === 'ambar' && aLinea > v.v * v.v / (2 * v.fren) + 1) return 'rojo';
    } else if (vias >= 3 && ejeCruce(this.mundo, n, dx, dz) === 1) {
      /* ceder el paso: quien viene por la avenida (el eje 0) a menos de CEDE_M, de aquí o del motor */
      for (const u of this.vehiculos) { const M = u.L; if (u !== v && !M.conector && M.hasta === n.id && M.s1 - u.s < CEDE_M && u.v > 0.3 && ejeCruce(this.mundo, n, Math.sin(M.rf), Math.cos(M.rf)) === 0) return 'cede'; }
      for (const a of motor) { const c = this.principal?.red?.carriles?.get(a.carril); if (c && c.hasta === n.id && c.largo - a.s < CEDE_M && (a.velocidad || 0) > 0.3 && ejeCruce(this.mundo, n, c.dx, c.dz) === 0) return 'cede'; }
    }
    if (vias >= 3) {
      /* adentro del cruce, nadie que se le atraviese (los que van derecho, de frente o detrás, no se estorban) */
      for (const u of this._ocupa.get(n.id) || []) {
        if (u === v) continue;
        /* cómo está u en el cruce: por un conector, a punto de entrar con permiso, en un tramo interior, o saliendo con la cola adentro */
        const U = u.L, K = U.conector ? (U.nodo === n.id || U.de.chNodo === n.id || U.a.cdNodo === n.id ? U : null) : (u.cruzando && u.cruzando.de === U && U.chNodo === n.id ? u.cruzando : null);
        let de, rumboU, recto;
        if (K) { de = K.de; rumboU = de.rf; recto = K.recto && K.nodo === n.id; }   // en el conector de un nodo vecino no se sabe si va a doblar
        else if (!U.conector && U.interior && U.chNodo === n.id) { de = U; rumboU = U.rf; recto = false; }
        else if (!U.conector && U.cdNodo === n.id && U.cd > 0.5 && u.s - u.largo / 2 < U.cd) { if (U === C.a) continue; de = U; rumboU = U.ri; recto = true; }
        else continue;
        if (de === L) continue;   // salió del mismo carril: lo sigue
        /* los que van derecho por el mismo eje (de frente o detrás) no se estorban */
        if (recto && C.recto && Math.abs(Math.cos(giro(rumboU, L.rf))) > 0.9) continue;
        return 'cruce';
      }
      /* el que gira a la izquierda espera a los que vienen de frente */
      if (C.izquierda) for (const u of this.vehiculos) { const M = u.L; if (u !== v && !M.conector && M.hasta === n.id && M.t !== L.t && Math.cos(giro(M.rf, L.rf)) < -0.8 && M.s1 - u.s < 25 && u.v > 1) return 'cruce'; }
      /* los carros del motor: el que tiene la reserva del cruce, o el que va andando por él */
      if (this.principal?.actual?.reservas?.some(r => r.n === n.id)) return 'cruce';
      const rn = this._radio(n.id) + 2;
      for (const a of motor) if ((a.velocidad || 0) > 0.3 && Math.abs(a.x - n.posicion[0]) < rn && Math.abs(a.z - n.posicion[1]) < rn && Math.abs(Math.cos(giro(a.rumbo, L.rf))) < 0.9) return 'cruce';
    }
    return this._cabe(v, L, C);
  }
  /* ¿cabe del otro lado del cruce C? ('lleno' si no) */
  _cabe(v, L, C) {
    /* dos que van al mismo carril desde carriles distintos: espera el que no ha entrado */
    for (const u of this._entran.get(C.a.id) || []) if (u !== v && u.L.conector && u.L.a.id === C.a.id && u.L.de.id !== L.id) return 'lleno';
    /* no bloquee el cruce: del otro lado tiene que caber */
    const g = this._grupos.get(C.a.id), u = g && g.length ? g[g.length - 1] : null;
    if (u && u.s - u.largo / 2 < C.a.s0 + v.largo + 1.5) return 'lleno';
    if (!u) for (const w of this._salen.get(C.a.id) || []) if (w.L.conector && w.L.de === C.a && (C.a.s1 - C.a.s0) + w.s - w.largo / 2 < v.largo + 1.5) return 'lleno';
    return '';
  }
  _avanzar(v, ds) {
    v.s += ds;
    for (let k = 0; k < 4; k++) {
      const L = v.L;
      if (L.conector) {
        if (v.s <= L.largo) break;
        const B = L.a; v.s = B.s0 + (v.s - L.largo); v.L = B; v.i = 0; v.sig = v.sig2 || this._siguiente(B, v.r); v.sig2 = null;
      } else {
        if (v.s <= L.s1) break;
        if (!v.sig || v.alto) { v.s = L.s1; break; }
        const C = this._conector(L, v.sig); v.s -= L.s1; v.L = C; v.i = 0;
        this._adentro(v, C);   // ya está adentro: el que llegue en este mismo cuadro lo ve
      }
    }
    muestra(v.L, v.s, v);
  }

  /* ---------- lo que ven los demás ---------- */
  /** ¿El jugador, al ir de a a b con su radio, se mete en un vehículo de aquí? (el choque del motor: bloqueaJugador) */
  bloquea(a, b, radio = 0.45) {
    if (!this.activo || !this._cerca.length) return false;
    const c = q => ({ x: q.x, y: q.y ?? 0, z: q.z, radio, alto: radio > 1 ? 2.3 : 1.72 });
    return !!this.api.bloqueaJugador(this._cerca, c(a), c(b));
  }
  /** Para el autorizarPaso del motor: ¿el carro del motor a, al ir a b sobre su carril c, se mete en uno de aquí? (su cápsula, como en el motor) */
  obstaculo(a, b, c) {
    if (!this.activo || !this.vehiculos.length || !this.api.muestraVial || !c) return false;
    const p = this.api.muestraVial(c, a.s), q = this.api.muestraVial(c, b.s);
    const largo = a.largo_m || 4, ancho = a.ancho_m || 1.8, ya = Number.isFinite(a.y) ? a.y : null;
    /* el carril del motor es plano (sin altura): el carro del motor se mide a la altura de cada uno de los de aquí, salvo si van
       por otro nivel (un puente encima o debajo) */
    const capsula = (s, y) => ({ x: s.x, y, z: s.z, radio: ancho / 2, medio: Math.max(0, (largo - ancho) / 2), rumbo: s.rumbo, alto: clamp(largo * 0.34, 1.35, 2.1) });
    for (const v of this.vehiculos) {
      if (Math.abs(v.x - p.x) > 25 || Math.abs(v.z - p.z) > 25 || (ya !== null && Math.abs(v.y - ya) > 3)) continue;
      const o = v.vis; o.x = v.x; o.y = v.y; o.z = v.z; o.rumbo = v.rumbo;
      if (this.api.bloqueaJugador([o], capsula(p, v.y), capsula(q, v.y))) return true;
    }
    return false;
  }
  /** ¿Va alguien de aquí por el cruce nid, o está a punto de entrar con permiso? (para que el motor no lo reserve) */
  ocupaCruce(nid) { return this.activo && !!this._ocupa.get(nid)?.length; }
  /** ¿Hay un vehículo de aquí a menos de r de (x, z)? (para que el motor no haga nacer un carro encima) */
  ocupado(x, z, r = 12) { if (!this.activo) return false; for (const v of this.vehiculos) if (Math.abs(v.x - x) < r && Math.abs(v.z - z) < r && Math.hypot(v.x - x, v.z - z) < r) return true; return false; }
  /** ¿Viene alguien de aquí por la avenida (el eje 0) hacia el cruce nid, a menos de CEDE_M, o ya lo está cruzando? (para que el motor también ceda) */
  vieneEje0(nid) {
    if (!this.activo) return false; const n = this.mundo.nodos.get(nid); if (!n) return false;
    for (const u of this.vehiculos) { const M = u.L; if (M.conector ? M.nodo === nid : (M.hasta === nid && M.s1 - u.s < CEDE_M && u.v > 0.3 && ejeCruce(this.mundo, n, Math.sin(M.rf), Math.cos(M.rf)) === 0)) return true; }
    return false;
  }

  /* ---------- el dibujo ---------- */
  /* ---------- B6.2 · los buses en sus rutas ---------- */
  /** Las rutas de contenido/metro/rutas-buses.json ({ id, tipo, modeloBus, vmax_kmh, metros, paradas[{ id, metros }], puntos[[x, z, y, m]] }).
      Cada ruta da dos caminos, uno por sentido, corridos al carril de la derecha. Solo en el valle (son sus coordenadas). */
  ponerRutas(rutas) {
    this.rutasBus = [];
    if (!this.activo || !Array.isArray(rutas)) return 0;
    for (const R of rutas) {
      if (!Array.isArray(R?.puntos) || R.puntos.length < 2) continue;
      const q = R.puntos.map(o => [o[0], Number.isFinite(o[2]) ? o[2] : 0, o[1]]), tipo = R.modeloBus === 'corredor' || R.tipo === 'corredor' ? 'corredor' : 'alimentador';
      /* solo en el sentido en que viene la ruta: el regreso real va por otras calles (o por la otra calzada) y no está en los datos */
      for (const sentido of [1]) {
        const { P, Y } = desplazar(sentido === 1 ? q : q.slice().reverse(), BUS.carril), acum = acumular(P), largo = acum[acum.length - 1];
        if (!(largo > 50)) continue;
        const k = largo / (R.metros || largo);
        const paradas = (R.paradas || []).filter(o => Number.isFinite(o.metros)).map(o => ({ id: o.id, m: clamp(sentido === 1 ? o.metros * k : largo - o.metros * k, 6, largo - 6) })).sort((a, b) => a.m - b.m);
        this.rutasBus.push({ id: 'bus:' + R.id + ':' + sentido, bus: true, ruta: R.id, sentido, tipo, variante: tipo === 'corredor' ? 1 : 0, pts: P, ys: Y, acum, largo, s0: 0, s1: largo,
          vmax: (R.vmax_kmh || (tipo === 'corredor' ? 50 : 40)) / 3.6 * 0.82, paradas, semaforos: [] });
      }
    }
    this.revSem = -1; if (this.carriles.size) this._cerrarEncontrados();
    return this.rutasBus.length;
  }
  _radioBus(nid) { const r = this._radio(nid); return r > 0 ? r : 7; }
  /* los semáforos de cada ruta: los nodos con semáforo a menos de 8,5 m de su camino (se rehace cuando cambian los sectores cargados) */
  _semaforosBus() {
    const rev = this.mundo.revisionDatos ?? this.mundo.datos.size; if (rev === this.revSem || this.t < this.tSem) return;
    this.revSem = rev; this.tSem = this.t + 2;
    const G = new Map();
    for (const n of this.mundo.nodos.values()) {
      if (n?.cruce !== 'semaforo' || !n.posicion) continue;
      const k = celda(Math.floor(n.posicion[0] / 24), Math.floor(n.posicion[1] / 24)); let l = G.get(k); if (!l) G.set(k, l = []); l.push(n);
    }
    for (const B of this.rutasBus) {
      const visto = new Map(), P = B.pts, A = B.acum;
      if (G.size) for (let i = 0; i + 1 < A.length; i++) {
        const ax = P[2 * i], az = P[2 * i + 1], bx = P[2 * i + 2], bz = P[2 * i + 3], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if (!(l2 > 0)) continue;
        const ix = Math.floor((ax + bx) / 48), iz = Math.floor((az + bz) / 48);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const n of G.get(celda(ix + a, iz + b)) || []) {
          const t = clamp(((n.posicion[0] - ax) * dx + (n.posicion[1] - az) * dz) / l2, 0, 1), d = Math.hypot(ax + dx * t - n.posicion[0], az + dz * t - n.posicion[1]);
          if (d > 8.5) continue;   // el camino va 1,9 m a la derecha del eje de la vía
          const o = visto.get(n.id), l = Math.sqrt(l2);
          if (!o || d < o.d) visto.set(n.id, { id: n.id, m: A[i] + t * l, dx: dx / l, dz: dz / l, d });
        }
      }
      B.semaforos = [...visto.values()].sort((a, b) => a.m - b.m);
    }
  }
  /* nacen fuera del cuadro, como los carros, en el tramo de la ruta que pasa cerca (hasta su cupo por sentido) */
  _nacerBus(p, rnd) {
    const motor = this.principal?.actual?.actores || [], cuenta = new Map();
    for (const v of this.vehiculos) if (v.L.bus) cuenta.set(v.L.id, (cuenta.get(v.L.id) || 0) + 1);
    for (const B of this.rutasBus) {
      if ((cuenta.get(B.id) || 0) >= BUS.cupo[B.tipo]) continue;
      const P = B.pts, A = B.acum, ops = [];
      for (let i = 0; i < A.length; i += 3) {
        const x = P[2 * i], z = P[2 * i + 1], d = Math.hypot(x - p.x, z - p.z);
        if (d < this.rad.n0 + 10 || d > this.rad.n1 || A[i] < 15 || A[i] > B.largo - 40 || !this.mundo.datos.has(this.mundo.idSector(x, z))) continue;
        ops.push(i);
      }
      if (!ops.length) continue;
      for (let intento = 0; intento < 4; intento++) {
        const i = ops[(rnd() * ops.length) | 0], o = { i: 0 }; muestra(B, A[i], o);
        if (!this._fuera(o.x, o.y, o.z) || this.ocupado(o.x, o.z, 18) || motor.some(a => Math.abs(a.x - o.x) < 18 && Math.abs(a.z - o.z) < 18)) continue;
        const cfg = VARIANTES_BUS[B.tipo], id = 'bus-' + B.ruta + '-' + (++this.n), r = azar(fnv(id) ^ this.semilla), y = this._suelo(o.x, o.z, o.y + 3);
        const largo = cfg.largo * BUS.escala, ancho = cfg.ancho * BUS.escala;
        /* las paradas que ya quedaron atrás no se esperan */
        let hecha = -1; for (const q of B.paradas) if (q.m < A[i]) hecha = q.m;
        this.vehiculos.push({ id, tipo: 'bus', largo, ancho, acel: BUS.acel, fren: BUS.fren, k: 0.95 + r() * 0.1, variante: B.variante,
          L: B, s: A[i], v: B.vmax * 0.6, sig: null, i: o.i, x: o.x, y, z: o.z, rumbo: o.rumbo, rumboVis: o.rumbo, quieto: 0, motivo: '', antes: '', alto: false, sig2: null, cruzando: null, r,
          espera: 0, hecha, vis: { id, x: o.x, y, z: o.z, rumbo: o.rumbo, ancho_m: ancho, largo_m: largo } });
        this.cuenta.altas++; break;
      }
    }
  }
  dibujar(p, noche = 0, camara = null) {
    if (!this.activo) return;
    if (camara) {
      camara.updateMatrixWorld(); this._mp.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); this._fr.setFromProjectionMatrix(this._mp); this._conCuadro = true;
      /* cuánto se ve: las cuatro esquinas del cuadro contra el piso del jugador (lo que mira al cielo cuenta 420 m), cada medio segundo */
      const ahora = performance.now();
      if (ahora - this.tVista > 500) {
        this.tVista = ahora; let m = 0; const o = this._ojo.setFromMatrixPosition(camara.matrixWorld);
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const r = this._rayo.set(a, b, 0.5).unproject(camara).sub(o).normalize(), k = r.y < -1e-3 ? (p.y - o.y) / r.y : -1;
          m = Math.max(m, k > 0 ? Math.hypot(o.x + r.x * k - p.x, -(o.z + r.z * k) - p.z) : 420);
        }
        this.vista = clamp(m, 40, 420); this.rad = radiosVista(this.vista);
      }
    }
    this.capa.luces(clamp(+noche || 0, 0, 1));
    const carros = [], cm = [0, 0], cb = [0, 0], ex = ESCALA_REAL.moto || 1.1;
    let vis = 0;
    for (const v of this.vehiculos) {
      if (!this._fuera(v.x, v.y, v.z)) vis++;
      if (v.tipo === 'moto') {
        const M = this.motos[v.variante], i = cm[v.variante]; if (i >= M.instanceMatrix.count) continue;
        this._m.compose(this._v.set(v.x, this._suelo(v.x, v.z, v.y), -v.z), this._q.setFromEuler(this._e.set(0, -v.rumboVis, 0)), this._s.set(ex, ex, ex));
        M.setMatrixAt(i, this._m); cm[v.variante] = i + 1;
      } else if (v.tipo === 'bus') {
        const M = this.mallasBus[v.variante], i = cb[v.variante]; if (i >= M.instanceMatrix.count) continue;
        this._m.compose(this._v.set(v.x, v.y, -v.z), this._q.setFromEuler(this._e.set(0, -v.rumboVis, 0)), this._s.set(BUS.escala, BUS.escala, BUS.escala));
        M.setMatrixAt(i, this._m); cb[v.variante] = i + 1;
      } else { const o = v.vis; o.x = v.x; o.y = v.y; o.z = v.z; o.rumbo = v.rumboVis; carros.push(o); }
    }
    for (let k = 0; k < 2; k++) { const M = this.mallasBus[k]; M.count = cb[k]; M.instanceMatrix.needsUpdate = true; }
    for (let k = 0; k < 2; k++) { const M = this.motos[k]; M.count = cm[k]; M.instanceMatrix.needsUpdate = true; }
    this.visual = this.capa.actualizar(carros, { x: p.x, z: p.z, radio: this.rad.limite, suelo: (x, z, y) => this._suelo(x, z, y) });
    this._visibles = vis;
  }
  _suelo(x, z, y) { return this.mundo.datos.has(this.mundo.idSector(x, z)) ? this.mundo.superficie(x, z, y + 1.5).h : y; }
  estado() {
    const d = densidadHora(this.hora);
    const c = { activo: this.activo, vehiculos: this.vehiculos.length, aLaVista: this._visibles, vista: Math.round(this.vista), carriles: this.carriles.size, cerrados: this.cerrados || 0, cerradosBus: this.cerradosBus || 0, gemelas: [...this.gemelas.values()].filter(Boolean).length, meta: Math.round(this.tope * d), densidad: +d.toFixed(2), carros: 0, taxis: 0, motos: 0, buses: 0, rutasBus: this.rutasBus.length, esperanRojo: 0, ceden: 0, quietos: 0, ...this.cuenta };
    for (const v of this.vehiculos) { c[v.tipo === 'moto' ? 'motos' : v.tipo === 'taxi' ? 'taxis' : v.tipo === 'bus' ? 'buses' : 'carros']++; if (v.motivo === 'rojo') c.esperanRojo++; if (v.motivo === 'cede') c.ceden++; if (v.v < 0.1) c.quietos++; }
    return c;
  }
  cerrar() {
    if (!this.capa) return;
    this.capa.cerrar(); for (const M of [...this.motos, ...this.mallasBus]) { M.removeFromParent(); M.geometry.dispose(); M.dispose?.(); }
    this.vehiculos = []; this.activo = false;
  }
}
