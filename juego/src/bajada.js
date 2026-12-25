/* Run City · la bajada en moto por Las Palmas (25‑dic‑2026). El autor: «que arranque con la bajada por Las Palmas».
   Es la apertura de una partida nueva y se puede repetir desde el valle. Se juega al mejor repartidor de EMSAY cuando ya llegó a
   Medellín: tres kilómetros de la avenida de verdad, al atardecer, con el valle prendiéndose al fondo. La moto es prestada: al
   terminar, la historia vuelve al principio, a una isla, a pie y sin nada (principal.js).
   - La vía es la real: contenido/run-city/bajada-palmas.json, que saca herramientas/ruta-bajada.py de los datos del mundo.
   - La moto va por la vía con dos medidas, lo recorrido (s) y lo corrida a la derecha (d). El jugador escoge por dónde pasa; la
     curva la toma la moto sola, y si se entra pasado de velocidad, se abre y derrapa. Nunca se cae ni se queda atascada: contra
     la baranda raspa y contra un carro rebota y pierde velocidad.
   - Suma: las páginas que vuelan, pasar raspando un carro (en cadena vale más), el caballito y el derrape.
   - Nada se pinta en el suelo y la cámara es la única del juego, en su encuadre de carrera.
   Cumple el mismo trato que modos/carreras.js (activo, vehAntes, estado, terminar), con su propio paso().
   Coordenadas de datos: [x, z], con z al norte; en la escena, z = −z. Rumbo 0 = +z; d positivo, a la derecha. */
import { THREE } from './motor.js';
import { carroTrafico, motoTrafico, ESCALA_REAL } from '../../comun/modelos/vehiculos.js';
import { material as materialModelos } from '../../comun/modelos/personaje.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const angDif = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const suma = v => { let a = 0; return v.map(q => (a += q) / 100); };
export const reloj = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ---------- lo puro (para las pruebas) ---------- */
export const AFINE = Object.freeze({ crucero: 23, fondo: 31, lento: 9, acelera: 4.8, frena: 9, agarre: 8.4, confianza: 8, atrevido: 12.6, lado: 8.5, borde: 0.7 });
export const PUNTOS = Object.freeze({ metro: 0.1, pagina: 10, raspar: 50, caballito: 40, derrape: 30 });
export const MEDALLAS = Object.freeze([{ id: 'oro', desde: 4200, texto: 'Oro' }, { id: 'plata', desde: 2600, texto: 'Plata' }, { id: 'bronce', desde: 1200, texto: 'Bronce' }]);
export const medalla = p => MEDALLAS.find(m => p >= m.desde) || null;

/** La ruta del archivo: los puntos cada paso_m con su rumbo, su curva (rad/m, positiva a la derecha) y el ancho de la calzada. */
export function abrirRuta(d) {
  let x = suma(d.x_cm), z = suma(d.z_cm); const y = suma(d.h_cm), h = d.paso_m, N = x.length;
  /* el eje pasa a la mitad del asfalto de este lado del separador (lados_dm, lo que mide herramientas/medir-bajada.mjs) */
  if (d.lados_dm) {
    const c = d.lados_dm.map(([a, b]) => (a + b) / 20), r = x.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); return Math.atan2(x[b] - x[a], z[b] - z[a]); });
    [x, z] = [x.map((q, i) => q + Math.cos(r[i]) * c[i]), z.map((q, i) => q - Math.sin(r[i]) * c[i])];
  }
  const rumbo = x.map((_, i) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1); return Math.atan2(x[b] - x[a], z[b] - z[a]); });
  const curva = rumbo.map((_, i) => { const a = Math.max(0, i - 3), b = Math.min(N - 1, i + 3); return angDif(rumbo[a], rumbo[b]) / ((b - a) * h); });
  const ancho = x.map((_, i) => { if (d.lados_dm) return (d.lados_dm[i][1] - d.lados_dm[i][0]) / 10; let w = d.anchos[0][1]; for (const [s, q] of d.anchos) if (s <= i * h) w = q; return w; });
  return { x, z, y, rumbo, curva, ancho, h, N, L: (N - 1) * h };
}
/** El punto a s metros del inicio y d metros a la derecha del eje. */
export function enRuta(R, s, d = 0) {
  const f = limitar(s / R.h, 0, R.N - 1.0001), i = Math.floor(f), t = f - i, m = v => v[i] + (v[i + 1] - v[i]) * t;
  const r = R.rumbo[i] + angDif(R.rumbo[i], R.rumbo[i + 1]) * t;
  return { x: m(R.x) + Math.cos(r) * d, z: m(R.z) - Math.sin(r) * d, y: m(R.y), rumbo: r, curva: m(R.curva), ancho: m(R.ancho) };
}
/** Las páginas: hileras que cambian de carril y marcan por dónde se goza la bajada. */
export function paginasDe(R) {
  const P = [];
  for (let s = 90, g = 0; s < R.L - 170; s += 118, g++) {
    const de = [0, -0.6, 0.6, -0.25, 0.7, -0.7, 0.3][g % 7], a = [0.6, 0.2, -0.5, 0.7, -0.1, 0.4, -0.6][g % 7];
    for (let k = 0; k < 7; k++) { const q = s + k * 7, u = k / 6, lim = enRuta(R, q).ancho / 2 - 1.1; P.push({ s: q, d: (de + (a - de) * u * u * (3 - 2 * u)) * lim }); }
  }
  return P;
}
/** Si dos vehículos se tocan: ds y dd entre sus centros, con lo largo y lo ancho del otro. */
export const toca = (ds, dd, largo, ancho) => Math.abs(ds) < largo / 2 + 0.8 && Math.abs(dd) < ancho / 2 + 0.32;

const CARRILES = [-1, 0, 1];   /* tres carriles en los 8 m de este lado del separador */
const TIPOS = [
  ...[0, 1, 2, 3].map(v => ({ malla: () => carroTrafico(v), escala: ESCALA_REAL.auto, largo: 4.3, ancho: 1.8, peso: 2 })),
  ...[0, 2].map(v => ({ malla: () => motoTrafico(v), escala: 1, largo: 2.1, ancho: 0.8, peso: 1.6 }))
];
/* los letreros de la apertura, como los recuadros de una historieta: desde qué segundo y cuánto duran */
export const VINETAS = [
  { t: 0.6, dura: 3.2, texto: 'Medellín. Seis de la tarde.' },
  { t: 4.2, dura: 3.4, texto: 'La última entrega del día va para abajo.' },
  { t: 8.2, dura: 3.8, texto: 'Mueve la palanca de lado y pasa entre los carros.' },
  { t: 13, dura: 3.8, texto: 'Sostén el botón grande: caballito.' },
  { t: 18, dura: 3.6, texto: 'Pasa raspando y encadena. ¡Eso vale!' }
];

export class Bajada {
  constructor({ escena, mundo, jugador, hud, sonido, gps, vida, ambiente, camara, traficos = [], gente = [], guardado, datos, alGuardar = () => {}, alTerminar = () => {}, azar = Math.random }) {
    Object.assign(this, { escena, mundo, jugador, hud, sonido, gps, vida, ambiente, camara, traficos, gente, guardado, alGuardar, alTerminar, azar });
    this.R = abrirRuta(datos); this.fase = null; this.resultado = null; this.vehAntes = null; this.horaAntes = null; this.primera = false;
    this._hudDom();
  }
  /** El punto de la vía a tantos metros por delante: el mundo se arma mirando hacia allá. */
  adelante(m) { return enRuta(this.R, Math.min(this.R.L, this.s + m), 0); }
  /* en la portada ('espera') la moto ya está en su sitio, pero todavía no se está corriendo */
  get activo() { return !!this.fase && this.fase !== 'espera'; }
  get puesta() { return !!this.fase; }
  get inicio() { const p = enRuta(this.R, 6, 1); return [p.x, p.z]; }

  /** Deja la moto en la salida, con el atardecer puesto. El mundo de alrededor ya debe estar cargado. */
  preparar({ primera = false } = {}) {
    if (this.fase) return false;
    const j = this.jugador, A = this.ambiente;
    this.primera = primera; this.vehAntes = j.id; this.horaAntes = A.hora; this._modo = A.modo;
    A.modo = 'bajada'; A.climaLocal = 'despejado'; A.hora = 17.75; A._primero = true;
    j.cambiarVehiculo('moto');
    Object.assign(this, { fase: 'espera', s: 6, d: 1, v: 13, vd: 0, t: 0, puntos: 0, paginas: 0, raspones: 0, cadena: 0, tCadena: 0, golpes: 0, sinGolpe: 0, cab: 0, cabT: 0, cabMejor: 0,
      derrape: 0, derrapeT: 0, empuje: 0, sesgo: 0, y: null, resultado: null, _vin: 0, _tFin: 0, _record: false });
    this._apartar(true); this._armar(); this._colocar(0); j.prev = { ...j.e };
    return true;
  }
  /** Arranca: desde la portada o desde donde esté el jugador en el valle. */
  empezar(op) {
    if (this.activo) return false;
    if (!this.fase) this.preparar(op);
    this.fase = 'baja'; this._mostrar(true);
    this.camara?.alEntrarCarrera?.(); this.camara?.colocar?.(this.jugador.e);
    if (this.gps) this.gps.circuito = { pts: this.R.x.map((x, i) => [x, this.R.z[i]]).filter((_, i) => i % 3 === 0), puntos: () => [] };
    return true;
  }

  /* ---------- lo que se ve ---------- */
  _armar() {
    this.grupo = new THREE.Group(); this.grupo.name = 'bajada'; this.escena.add(this.grupo);
    this.mallas = TIPOS.map(T => {
      const M = new THREE.InstancedMesh(T.malla().geometria(), materialModelos(), 6);
      M.count = 0; M.frustumCulled = false; M.castShadow = true; M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.grupo.add(M); return M;
    });
    this.carros = []; this._siguiente = 70;
    this.hojas = paginasDe(this.R).map(p => ({ ...p, y: null, ya: false }));
    const g = new THREE.BoxGeometry(0.56, 0.74, 0.04);
    this.papeles = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), 40); this.papeles.frustumCulled = false; this.papeles.count = 0; this.grupo.add(this.papeles);
    this._o = this._o || new THREE.Object3D(); this._o.rotation.order = 'YXZ';
    this._trafico(0);
  }
  _apartar(si) {
    for (const g of this.gente) g.despejar = si ? (x, z) => this._enVia(x, z) : null;
    if (si) { this._antes = this.traficos.map(t => ({ t, activo: t.activo, vistas: this._capas(t).map(o => [o, o.visible]) })); for (const q of this._antes) { q.t.activo = false; for (const [o] of q.vistas) o.visible = false; } }
    else for (const q of this._antes || []) { q.t.activo = q.activo; for (const [o, v] of q.vistas) o.visible = v; }
  }
  /* si alguien de la calle quedaría en medio de la vía (desde 20 m atrás hasta 170 m adelante) */
  _enVia(x, z) {
    const R = this.R, a = Math.max(0, Math.floor((this.s - 20) / R.h)), b = Math.min(R.N - 1, a + 48);
    for (let i = a; i <= b; i += 2) { const dx = x - R.x[i], dz = z - R.z[i], r = R.rumbo[i]; if (Math.abs(dx * Math.sin(r) + dz * Math.cos(r)) <= R.h && Math.abs(dx * Math.cos(r) - dz * Math.sin(r)) < R.ancho[i] / 2 + 0.6) return true; }
    return false;
  }
  _capas(t) { return [t.capa?.raiz, ...(t.motos || []), ...(t.mallasBus || [])].filter(o => o && o.isObject3D); }

  /* ---------- el paso fijo ---------- */
  paso(dt, c) {
    const j = this.jugador, R = this.R, A = AFINE;
    j.prev = { ...j.e }; this.t += dt;
    const q = enRuta(R, this.s), k = q.curva, kd = enRuta(R, this.s + 10 + this.v * 0.9).curva;
    const meta = this.fase !== 'baja', mx = meta ? 0 : limitar(c.manejo === 'avanza' ? c.giro || 0 : c.mx || 0, -1, 1);
    const freno = meta || !!c.freno || (c.manejo !== 'avanza' && c.my < -0.45), fondo = !freno && (!!c.correr || c.my > 0.35);
    /* la rapidez: la del crucero, la de fondo o la del freno, y la que deja la curva que viene */
    const cur = Math.max(Math.abs(k), Math.abs(kd), 1e-5);
    let quiere = meta ? 0 : freno ? A.lento : fondo ? A.fondo : A.crucero;
    if (!meta) quiere = Math.min(quiere + (this.empuje > 0 ? 4 : 0), Math.sqrt((fondo ? A.atrevido : A.confianza) / cur));
    this.empuje = Math.max(0, this.empuje - dt);
    const v0 = this.v; this.v = Math.max(0, this.v + limitar(quiere - this.v, -(meta ? 7 : A.frena) * dt, A.acelera * (this.empuje > 0 ? 1.8 : 1) * dt));
    /* el caballito: sostener el botón grande; con la rueda arriba se maneja menos y suma mientras dure */
    const alza = !meta && !!j.sosteniendo && this.v > 9 && this.sinGolpe <= 0 && this.cabT < 4;
    if (!j.sosteniendo) this.cabT = this.cab > 0.05 ? this.cabT : 0;
    this.cab += ((alza ? 0.62 : 0) - this.cab) * Math.min(1, dt * (alza ? 5 : 8));
    if (alza) { this.cabT += dt; if (this.cab > 0.35) this.puntos += PUNTOS.caballito * dt; }
    else if (this.cabT > 1.2 && this.cabT < 90) { this._golpe('¡Caballito! {0} s', this.cabT.toFixed(1).replace('.', ',')); this.cabMejor = Math.max(this.cabMejor, this.cabT); this.sonido?.tocar('trick'); this.cabT = j.sosteniendo ? 99 : 0; }
    /* de lado: lo que pide el jugador y lo que empuja la curva cuando el agarre no alcanza */
    const pasada = Math.max(0, this.v * this.v * Math.abs(k) - A.agarre), derrapa = !meta && (pasada > 0.8 || (!!c.freno && Math.abs(mx) > 0.5 && this.v > 13));
    this.vd += (mx * A.lado * limitar(this.v / 14, 0, 1.15) * (alza ? 0.5 : 1) - this.vd) * Math.min(1, dt * 7);
    this.vd -= Math.sign(k) * pasada * dt * 2.2;
    this.derrape += ((derrapa ? 1 : 0) - this.derrape) * Math.min(1, dt * 6);
    if (derrapa) { this.derrapeT += dt; this.puntos += PUNTOS.derrape * dt; }
    else { if (this.derrapeT > 0.7) { this.empuje = 1.1; this._golpe('¡Derrape!'); this.sonido?.tocar('pump'); } this.derrapeT = 0; }
    this.sesgo += ((derrapa ? (Math.sign(k) || Math.sign(mx)) * 0.38 : 0) - this.sesgo) * Math.min(1, dt * 6);
    const tope = q.ancho / 2 - A.borde; this.d += this.vd * dt;
    if (Math.abs(this.d) > tope) {   /* la baranda: raspa, frena un poco y devuelve */
      this.d = Math.sign(this.d) * tope;
      if (this.vd * this.d > 0) { if (Math.abs(this.vd) > 2.5 && this.sinGolpe <= 0) { this.sonido?.tocar('grind'); this.v *= 0.93; this.sinGolpe = 0.35; } this.vd = -Math.sign(this.d) * 1.2; }
    }
    this.s = Math.min(R.L, this.s + this.v * dt); this.sinGolpe = Math.max(0, this.sinGolpe - dt); if ((this.tCadena -= dt) <= 0) this.cadena = 0;
    if (!meta) { this.puntos += this.v * dt * PUNTOS.metro; this._trafico(dt); this._choques(); this._recoger(); }
    else this._trafico(dt);
    /* el sol se va escondiendo mientras se baja: al llegar, el valle ya está prendido */
    this.ambiente.hora = 17.75 + 0.85 * limitar(this.s / R.L, 0, 1);
    this._colocar(dt, (this.v - v0) / dt, quiere > v0);
    this._letreros();
    if (this.fase === 'baja' && this.s > R.L - 75) { this.fase = 'meta'; this.sonido?.tocar('gift'); this.vida?.estallido('papel', j.e.x, j.e.y + 1.5, j.e.z, 24); this._cerrar(); }
    else if (this.fase === 'meta' && (this._tFin += dt) > 3.4) { this.fase = 'fin'; this._panel(); }
  }
  /* la moto en el mundo: el suelo es el que se ve (la calzada armada) y, si su sector no ha llegado, la cota de la ruta */
  _colocar(dt, acel = 0, empuja = false) {
    const e = this.jugador.e, q = enRuta(this.R, this.s, this.d), h = this._suelo(q), r = q.rumbo + Math.atan2(this.vd, Math.max(6, this.v)) * 0.8;
    const yAntes = this.y ?? h; this.y = dt ? yAntes + (h - yAntes) * Math.min(1, dt * 16) : h;
    const giro = dt ? angDif(e.rumbo, r) / dt : 0, pend = dt && this.v > 1 ? limitar((this.y - yAntes) / (this.v * dt), -0.3, 0.3) : 0;
    Object.assign(e, { x: q.x, z: q.z, y: this.y, vy: 0, enSuelo: true, velocidad: this.v, rumbo: r, acel, empuja, chocando: 0, caida: 0, impulsos: 0 });
    e.giro = (e.giro || 0) + (giro - (e.giro || 0)) * 0.25; e.pendiente = (e.pendiente || 0) + (pend - (e.pendiente || 0)) * 0.15; e.freno = acel < -3 ? 1 : 0;
    e.fase += this.v * dt; e.tiempo += dt;
  }
  _suelo(q) { const M = this.mundo, id = M.idSector(q.x, q.z), h = id && M.sectores.has(id) ? M.superficie(q.x, q.z, q.y + 1.2).h : NaN; return Number.isFinite(h) && Math.abs(h - q.y) < 2.5 ? h : q.y; }

  /* el tráfico que baja: más despacio que la moto, cada uno en su carril; siempre queda por dónde pasar */
  _trafico(dt) {
    const R = this.R, C = this.carros;
    for (const c of C) {
      const w = enRuta(R, c.s).ancho; c.d = c.carril * (w / 2 - 1.3);
      let v = w < 6.5 ? 21 : c.crucero;   /* en lo angosto nadie se demora: no habría por dónde pasarlo */
      for (const o of C) if (o !== c && o.s > c.s && o.s - c.s < 16 && Math.abs(o.d - c.d) < 2.1) v = Math.min(v, o.v - 0.5);
      c.v += limitar(v - c.v, -6 * dt, 2 * dt); c.s += Math.max(0, c.v) * dt;
    }
    this.carros = C.filter(c => c.s > this.s - 45 && c.s < R.L - 2);
    while (this._siguiente < Math.min(this.s + 260, R.L - 190)) {
      const s = this._siguiente, n = this.azar() < 0.35 + 0.3 * (s / R.L) ? 2 : 1, libres = [...CARRILES];
      for (let i = 0; i < n; i++) {
        const carril = libres.splice(Math.floor(this.azar() * libres.length), 1)[0], T = this._tipo();
        if (this.carros.filter(c => c.tipo === T).length < 6) this.carros.push({ s: s + i * 7, carril, d: carril * (enRuta(R, s).ancho / 2 - 1.3), v: 13, crucero: 11 + 3.5 * this.azar(), tipo: T, pasado: false });
      }
      this._siguiente += 26 + 20 * this.azar();
    }
    this._siguiente += 11 * dt;   /* los de adelante también andan: la separación se conserva */
  }
  _tipo() { let r = this.azar() * TIPOS.reduce((a, t) => a + t.peso, 0); for (let i = 0; i < TIPOS.length; i++) if ((r -= TIPOS[i].peso) <= 0) return i; return 0; }
  _choques() {
    for (const c of this.carros) {
      const T = TIPOS[c.tipo], ds = c.s - this.s, dd = c.d - this.d;
      if (this.sinGolpe <= 0 && toca(ds, dd, T.largo, T.ancho)) {
        this.golpes++; this.sinGolpe = 1.3; this.cadena = 0; c.pasado = true; this.cab = this.cabT = 0;
        this.v = ds > 0 ? Math.min(this.v, Math.max(5, c.v * 0.75)) : this.v; this.vd = -(Math.sign(dd) || 1) * 6; c.v += 2.5;
        this.sonido?.tocar('stumble'); this.vida?.estallido('papel', this.jugador.e.x, this.jugador.e.y + 1.1, this.jugador.e.z, 10); this._golpe('¡Uy!'); navigator.vibrate?.(40);
      } else if (!c.pasado && ds < -T.largo / 2) {
        c.pasado = true;
        if (Math.abs(dd) < T.ancho / 2 + 1.25 && this.v > c.v + 3) {
          this.raspones++; this.cadena = Math.min(9, this.cadena + 1); this.tCadena = 5; this.puntos += PUNTOS.raspar * this.cadena;
          this.sonido?.tocar('near'); this._golpe(this.cadena > 1 ? '¡Raspando! ×{0}' : '¡Raspando!', this.cadena);
        }
      }
    }
  }
  _recoger() {
    for (const p of this.hojas) if (!p.ya && Math.abs(p.s - this.s) < 1.6 && Math.abs(p.d - this.d) < 1.5) { p.ya = true; this.paginas++; this.puntos += PUNTOS.pagina; this.sonido?.tocar('coin'); this.vida?.estallido('papel', this.jugador.e.x, this.jugador.e.y + 1, this.jugador.e.z, 2); }
  }

  /* ---------- el dibujo de cada cuadro (después de jugador.dibujar) ---------- */
  dibujar(alfa, dt, quieto = false) {
    if (!this.fase) return;
    const raiz = this.jugador.modelo.raiz, o = this._o, calmado = this.jugador.menosMovimiento;
    raiz.rotation.x += this.cab * (calmado ? 0.5 : 1); raiz.position.y += Math.sin(this.cab) * 0.62; raiz.rotation.y -= calmado ? 0 : this.sesgo;
    const n = TIPOS.map(() => 0);
    for (const c of this.carros) {
      const q = enRuta(this.R, c.s, c.d), T = TIPOS[c.tipo], y = c.y = c.y == null ? this._suelo(q) : c.y + (this._suelo(q) - c.y) * 0.4;
      o.position.set(q.x, y, -q.z); o.rotation.set(0, -q.rumbo, 0); o.scale.setScalar(T.escala); o.updateMatrix(); this.mallas[c.tipo].setMatrixAt(n[c.tipo]++, o.matrix);
    }
    this.mallas.forEach((M, i) => { M.count = n[i]; M.instanceMatrix.needsUpdate = true; });
    let k = 0; o.scale.setScalar(1);
    for (const p of this.hojas) {
      if (p.ya || p.s < this.s - 8 || p.s > this.s + 190 || k >= 40) continue;
      const q = enRuta(this.R, p.s, p.d); p.y = p.y == null || p.s - this.s > 120 ? this._suelo(q) : p.y;
      o.position.set(q.x, p.y + 1.15 + (calmado ? 0 : Math.sin(this.t * 3 + p.s) * 0.12), -q.z); o.rotation.set(-0.15, -q.rumbo + (calmado ? 0 : Math.sin(this.t * 2.4 + p.s * 0.2) * 0.9), 0.12); o.updateMatrix(); this.papeles.setMatrixAt(k++, o.matrix);
    }
    this.papeles.count = k; this.papeles.instanceMatrix.needsUpdate = true;
    this._motor(!quieto && this.activo ? 1 : 0);
    this._pintarHud();
  }
  /** La foto de la portada: la moto en el borde de la bajada, vista desde atrás y de cerca, con la vía y el atardecer al frente. */
  posar(cam, dt, alto = true) {
    this._pose = (this._pose || 0) + (this.jugador.menosMovimiento ? 0 : dt);
    const e = this.jugador.e, r = e.rumbo, g = 0.1 + Math.sin(this._pose * 0.16) * 0.22, L = alto ? 6.8 : 6, x = e.x - Math.sin(r - g) * L, z = e.z - Math.cos(r - g) * L, lado = alto ? 0.2 : 0;
    cam.position.set(x, e.y + 2, -z); cam.fov = alto ? 58 : 46; cam.updateProjectionMatrix();
    cam.lookAt(e.x + Math.sin(r) * 2 + Math.cos(r) * lado, e.y + (alto ? 1.15 : 1.35), -(e.z + Math.cos(r) * 2 - Math.sin(r) * lado));
  }
  /* el motor de la moto: dos ondas que suben con la rapidez y caen en cada cambio */
  _motor(si) {
    const S = this.sonido, c = S?.ctx; if (!c || !S.salida) return;
    if (!this._mot) {
      if (!si) return;
      const a = c.createOscillator(), b = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
      a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g); g.connect(S.salida); a.start(); b.start(); this._mot = { a, b, f, g };
    }
    const m = this._mot, t = c.currentTime, v = this.v, cambios = [0, 7, 13, 19, 26, 40], i = Math.max(0, cambios.findIndex((x, n) => v < cambios[n + 1])), u = (v - cambios[i]) / (cambios[i + 1] - cambios[i]);
    const hz = 46 + 44 * u + i * 5 + (this.cab > 0.2 ? 14 : 0);
    m.a.frequency.setTargetAtTime(hz, t, 0.05); m.b.frequency.setTargetAtTime(hz / 2, t, 0.05); m.f.frequency.setTargetAtTime(320 + 620 * u, t, 0.08); m.g.gain.setTargetAtTime(si ? 0.055 : 0, t, 0.08);
  }

  /* ---------- el HUD ---------- */
  _hudDom() {
    if (typeof document === 'undefined') return;
    const hud = document.getElementById('hud'); if (!hud) return;
    const caja = document.createElement('div'); caja.id = 'bj-hud'; caja.hidden = true;
    caja.innerHTML = '<div class="bj-fila"><b id="bj-puntos">0</b><span>puntos</span><em id="bj-paginas">▤ 0</em></div><div class="bj-fila"><span id="bj-vel">0 km/h</span></div><i class="bj-via"><b></b></i>';
    const saltar = document.createElement('button'); saltar.id = 'bj-saltar'; saltar.className = 'b48'; saltar.hidden = true; saltar.textContent = '⏭ Saltar la bajada'; saltar.onclick = () => this.saltar();
    const golpe = document.createElement('div'); golpe.id = 'bj-golpe'; golpe.hidden = true; golpe.setAttribute('aria-hidden', 'true');
    const vineta = document.createElement('p'); vineta.id = 'bj-vineta'; vineta.hidden = true; vineta.setAttribute('role', 'status');
    hud.append(caja, saltar, golpe, vineta);
    this.el = { caja, saltar, golpe, vineta, puntos: caja.querySelector('#bj-puntos'), paginas: caja.querySelector('#bj-paginas'), vel: caja.querySelector('#bj-vel'), via: caja.querySelector('.bj-via b') };
  }
  _mostrar(si) { if (typeof document === 'undefined') return; document.body.classList.toggle('en-bajada', si); if (!this.el) return; this.el.caja.hidden = this.el.saltar.hidden = !si; this.el.golpe.hidden = this.el.vineta.hidden = true; }
  _pintarHud() {
    const E = this.el; if (!E || !this.activo) return;
    const p = String(Math.round(this.puntos)), h = '▤ ' + this.paginas, v = Math.round(this.v * 3.6) + ' km/h', w = Math.round(this.s / this.R.L * 100) + '%';
    if (E._p !== p) E.puntos.textContent = E._p = p; if (E._h !== h) E.paginas.textContent = E._h = h; if (E._v !== v) E.vel.textContent = E._v = v; if (E._w !== w) E.via.style.width = E._w = w;
    if (!E.golpe.hidden && performance.now() > this._finGolpe) E.golpe.hidden = true;
  }
  _golpe(texto, n) { const E = this.el; if (!E) return; E.golpe.hidden = true; void E.golpe.offsetWidth; E.golpe.textContent = texto.replace('{0}', n); E.golpe.hidden = false; this._finGolpe = performance.now() + 1000; }
  _letreros() {
    const E = this.el; if (!E) return;
    const L = this.primera ? VINETAS : VINETAS.slice(2), corre = this.primera ? 0 : VINETAS[2].t - 1, v = L.find(q => this.t + corre >= q.t && this.t + corre < q.t + q.dura) || null;
    if (v !== this._vinAhora) { this._vinAhora = v; E.vineta.hidden = !v || this.fase !== 'baja'; if (v) E.vineta.textContent = v.texto; }
  }

  /* ---------- el final ---------- */
  _cerrar() {
    const g = this.guardado.bajada, p = Math.round(this.puntos), m = medalla(p);
    this._record = g.veces > 0 && p > g.mejor; g.veces++; g.mejor = Math.max(g.mejor, p);
    this.resultado = { puntos: p, paginas: this.paginas, de: this.hojas.length, raspones: this.raspones, golpes: this.golpes, caballito: Math.round(this.cabMejor * 10) / 10, tiempo: Math.round(this.t), medalla: m?.id || null };
    this.el && (this.el.vineta.hidden = this.el.saltar.hidden = true);
    this.alGuardar();
  }
  _panel() {
    const r = this.resultado, m = MEDALLAS.find(q => q.id === r.medalla), primera = this.primera, dato = (a, b) => `<li><span>${a}</span> <b>${b}</b></li>`;
    const html = `<p class="bj-total"><b>${r.puntos}</b> <span>puntos</span>${m ? ` <em class="bj-${m.id}">${m.texto}</em>` : ''}${this._record ? ' <em>¡récord!</em>' : ''}</p>`
      + `<ul class="bj-datos">${dato('Tiempo', reloj(r.tiempo))}${dato('Páginas', r.paginas + '/' + r.de)}${dato('Raspando', r.raspones)}${dato('Caballito más largo', r.caballito.toFixed(1).replace('.', ',') + ' s')}</ul>`
      + (primera ? '<p class="bj-relato">Así rueda hoy el mejor repartidor de EMSAY. Pero todo empezó meses antes, en una isla, a pie y sin nada.</p>' : '')
      + `<div class="ar-botones">${primera ? '<button class="b48 primario" data-historia>▶ Empezar la historia</button>' : ''}<button class="b48${primera ? '' : ' primario'}" data-otra>↻ Otra bajada</button><button class="b48" data-valle>Seguir en el valle</button></div>`;
    const cuerpo = this.hud.abrirPanel('🏍 ¡Bajaste Las Palmas!', html, () => this.terminar(primera ? 'historia' : 'valle'));
    const pon = (sel, motivo) => { const b = cuerpo?.querySelector?.(sel); if (b) b.onclick = () => { this.hud.alCerrarPanel = null; this.hud.cerrarPanel(); this.terminar(motivo); }; };
    pon('[data-historia]', 'historia'); pon('[data-otra]', 'otra'); pon('[data-valle]', 'valle');
  }
  /** «Saltar»: en la apertura lleva al comienzo de la historia; en las demás, deja al jugador en el valle. */
  saltar() { if (this.fase === 'baja') this.terminar(this.primera ? 'historia' : 'valle'); }
  /** Devuelve todo como estaba y avisa por qué se terminó: 'historia', 'otra', 'valle' o 'salir'. */
  terminar(motivo = 'salir') {
    if (!this.fase) return null;
    const j = this.jugador, primera = this.primera; this.fase = null; this._motor(0);
    j.cambiarVehiculo(this.vehAntes || 'foot'); j.e.velocidad = 0; j.e.giro = 0; j.prev = { ...j.e };
    Object.assign(this.ambiente, { modo: this._modo, hora: this.horaAntes, climaLocal: null }); this.vehAntes = null; this.horaAntes = null;
    this._apartar(false); this.camara?.alSalirCarrera?.();
    this.escena.remove(this.grupo); for (const M of this.mallas) { M.geometry.dispose(); M.dispose(); } this.papeles.geometry.dispose(); this.papeles.material.dispose(); this.papeles.dispose(); this.grupo = null; this.carros = []; this.hojas = [];
    if (this.gps) this.gps.circuito = null;
    this._mostrar(false); this.alTerminar(motivo, { primera, resultado: this.resultado });
    return this.resultado;
  }
  /** Para las pruebas y el diagnóstico. «libre» es hacia qué lado (d) hay paso en los próximos metros. */
  estado() {
    if (!this.fase) return { activo: false, ultimo: this.resultado };
    const tope = enRuta(this.R, this.s).ancho / 2 - 0.9, cerca = this.carros.filter(c => c.s > this.s - 3 && c.s < this.s + 45); let libre = 0, mejor = -1;
    for (let d = -tope; d <= tope; d += 0.5) { const q = Math.min(6, ...cerca.map(c => Math.abs(c.d - d) - TIPOS[c.tipo].ancho / 2)) - Math.abs(d - this.d) * 0.12; if (q > mejor) { mejor = q; libre = d; } }
    return { activo: this.activo, tipo: 'bajada', fase: this.fase, primera: this.primera, t: Math.round(this.t * 10) / 10, s: Math.round(this.s), L: Math.round(this.R.L), d: Math.round(this.d * 100) / 100, v: Math.round(this.v * 10) / 10, libre: Math.round(libre * 10) / 10,
      puntos: Math.round(this.puntos), paginas: this.paginas, raspones: this.raspones, golpes: this.golpes, caballito: Math.round(this.cab * 100) / 100, derrape: Math.round(this.derrape * 100) / 100, carros: this.carros.length, trafico: this.traficos.map(t => t.activo) };
  }
}
