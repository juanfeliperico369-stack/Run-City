/* ===================================================================================================================
   LA RED DE SEGURIDAD DEL SUELO (Run City, pedido del autor del 7‑dic, § 3.1): «una pendiente máxima por vehículo (más
   allá, una pared que desliza, choquePared; nunca una rampa al vacío) y una vuelta al último punto seguro de la vía».
   Tres piezas puras: el mundo no vive aquí, el juego da la altura del suelo con suelo(x, z) → { h, via }.
   - PENDIENTE_MAXIMA y pendienteMaxima(id): lo que sube y baja cada vehículo FUERA de la vía, en metros por metro. Las
     calles más empinadas del mundo rondan el 35 %, y la vía siempre se puede andar: el tope es para el monte, los taludes y
     los bordes con caída. A pie se trepa casi todo (90 %); el jetpack vuela.
   - muroDePendiente(...): si el paso entra a un suelo que sube o baja más que el tope, ese suelo es una pared: el paso se
     queda con lo que avanza a lo largo de la curva de nivel, y choquePared (arcade.js) decide la rapidez, como contra una
     fachada. Cuenta la pendiente del suelo (la más fuerte en ese punto), no la del camino: de lado, una ladera del 150 % es
     igual una rampa al vacío. Se mide a 0,8 m adelante y a la mitad, con diferencias de ±1 m: el borde de un andén (0,2 m)
     no es una pared. Quien ya está en una ladera más empinada que su tope puede bajar por ella (no queda atrapado), pero no
     subir más. Un suelo que no ha llegado (suelo() da null: el sector sin cargar) también es pared: nadie cae al vacío.
     Desde la vía (5.9.1), el tope es el del vehículo o la pendiente de la vía en ese punto más HOLGURA_VIA, lo que sea mayor: en
     la bajada del 42 % de Trece de Noviembre la ladera de al lado cae igual que la calle, y el borde era una pared de frente que
     tumbaba al que se arrimaba. La pendiente de la vía se mide solo con las muestras que caen en ella (en el borde, de un lado).
   - PuntoSeguro: cada medio segundo guarda dónde estuvo el jugador sobre una vía, en el suelo; si se atasca (empuja y no
     avanza en 3 s) o cae mucho más abajo de la vía, ultimo() da el punto para volver, a 3 m o más de donde se atascó.
   Coordenadas del paso (x, z), con el rumbo del motor: x += sen(rumbo)·d, z += cos(rumbo)·d.
   =================================================================================================================== */
export const PENDIENTE_MAXIMA = Object.freeze({
  foot: 0.9, quad: 0.3, inline: 0.3, skate: 0.3, long: 0.3, scooter: 0.3, uni: 0.3, bike: 0.4, trike: 0.35, ebike: 0.45,
  escooter: 0.35, euc: 0.35, moped: 0.45, moto: 0.5, auto: 0.45, camion: 0.35, jetpack: Infinity
});
/** El tope de pendiente fuera de la vía (m por m) de un vehículo; 0,4 si no está en la tabla. */
export function pendienteMaxima(id) { return Object.prototype.hasOwnProperty.call(PENDIENTE_MAXIMA, id) ? PENDIENTE_MAXIMA[id] : 0.4; }
/** Lo que el suelo de al lado puede pasar de la pendiente de la vía (m por m) cuando se sale de ella (5.9.1). */
export const HOLGURA_VIA = 0.15;

const finito2 = p => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);

/** El muro de pendiente. desde, quiso: [x, z]; suelo(x, z) → { h, via } o null (sin suelo todavía); limite: m por m.
 *  El suelo es pared si, a `sonda` m adelante (y a la mitad), está fuera de la vía y su pendiente (la más fuerte, no la del
 *  camino: de lado, una ladera también es una rampa al vacío) pasa del tope. Devuelve { quedo: [x, z], muro: bool, pendiente }
 *  (pendiente: la del suelo que frenó, o la del camino si pasó). */
export function muroDePendiente({ desde, quiso, suelo, limite, sonda = 0.8, e = 1 }) {
  if (!finito2(desde) || !finito2(quiso) || typeof suelo !== 'function' || !(limite >= 0) || !(sonda > 0)) throw new RangeError('muroDePendiente: datos inválidos');
  const dx = quiso[0] - desde[0], dz = quiso[1] - desde[1], paso = Math.hypot(dx, dz);
  if (paso < 1e-6 || !(limite < Infinity)) return { quedo: quiso, muro: false, pendiente: 0 };
  const ux = dx / paso, uz = dz / paso, L = Math.max(sonda, paso + 0.3), a = suelo(desde[0], desde[1]);
  if (!a || !Number.isFinite(a.h)) return { quedo: quiso, muro: false, pendiente: 0 };
  const quieto = { quedo: [desde[0], desde[1]], muro: true, pendiente: 0 };
  /* el tope: el del vehículo o, desde la vía, su pendiente en este punto más HOLGURA_VIA (se mide solo si hace falta) */
  let peor = null, tope = limite, medido = false;
  const topeDe = () => { if (!medido) { medido = true; if (a.via) { const g0 = gradienteVia(suelo, desde[0], desde[1], a.h, e); tope = Math.max(limite, Math.hypot(g0[0], g0[1]) + HOLGURA_VIA); } } return tope; };
  for (const f of [0.5, 1]) {
    const px = desde[0] + ux * L * f, pz = desde[1] + uz * L * f, b = suelo(px, pz);
    if (!b || !Number.isFinite(b.h)) return quieto;   // el sector sin cargar: pared, sin deslizar
    if (b.via) continue;
    const g = gradiente(suelo, px, pz, b.h, e), gm = Math.hypot(g[0], g[1]);
    if (gm > limite && gm > topeDe() && (!peor || gm > Math.hypot(peor[0], peor[1]))) peor = g;
  }
  const camino = (alt(suelo, desde[0] + ux * L, desde[1] + uz * L, a.h) - a.h) / L;
  if (!peor) return { quedo: quiso, muro: false, pendiente: camino };
  /* ya en una ladera más empinada que el tope (fuera de la vía): puede bajar por ella, no subir */
  if (!a.via) { const g0 = gradiente(suelo, desde[0], desde[1], a.h, e); if (Math.hypot(g0[0], g0[1]) > limite && camino < 0) return { quedo: quiso, muro: false, pendiente: camino }; }
  /* el muro: su normal es la pendiente del suelo que frenó; el paso queda a lo largo de su curva de nivel */
  const g = Math.hypot(peor[0], peor[1]), tx = -peor[1] / g, tz = peor[0] / g, lo = dx * tx + dz * tz, pend = g;
  if (Math.abs(lo) < 1e-9) return { ...quieto, pendiente: pend };
  /* el deslizamiento tampoco se mete en otro suelo prohibido (un rincón): ahí se queda */
  const s = Math.sign(lo), cx = desde[0] + tx * s * L, cz = desde[1] + tz * s * L, c = suelo(cx, cz);
  if (!c || !Number.isFinite(c.h)) return { ...quieto, pendiente: pend };
  if (!c.via) { const gc = gradiente(suelo, cx, cz, c.h, e); if (Math.hypot(gc[0], gc[1]) > topeDe()) return { ...quieto, pendiente: pend }; }
  return { quedo: [desde[0] + tx * lo, desde[1] + tz * lo], muro: true, pendiente: pend };
}
function alt(suelo, x, z, porDefecto) { const s = suelo(x, z); return s && Number.isFinite(s.h) ? s.h : porDefecto; }
function gradiente(suelo, x, z, h, e) { return [(alt(suelo, x + e, z, h) - alt(suelo, x - e, z, h)) / (2 * e), (alt(suelo, x, z + e, h) - alt(suelo, x, z - e, h)) / (2 * e)]; }
/* la pendiente de la vía en [x, z]: con las muestras que caen en la vía; en el borde, la del lado que sí (sin ninguna, plana) */
function gradienteVia(suelo, x, z, h, e) {
  const eje = (sx, sz) => {
    const p = suelo(x + sx * e, z + sz * e), m = suelo(x - sx * e, z - sz * e), pv = !!(p && p.via && Number.isFinite(p.h)), mv = !!(m && m.via && Number.isFinite(m.h));
    return pv && mv ? (p.h - m.h) / (2 * e) : pv ? (p.h - h) / e : mv ? (h - m.h) / e : 0;
  };
  return [eje(1, 0), eje(0, 1)];
}

/** El último punto seguro de la vía, y el atasco. */
export class PuntoSeguro {
  constructor({ cada = 0.5, guarda = 16, atasco = 3, avanceMin = 0.25, caida = 25 } = {}) {
    Object.assign(this, { cada, guarda, atasco, avanceMin, caida });
    this.puntos = []; this._t = cada; this._quieto = 0; this._ref = null;
  }
  /** Cada paso. estado: { x, z, y, rumbo }; seguro: en la vía, en el suelo y con suelo cargado; empuja: el jugador pide avanzar. */
  anotar({ x, z, y, rumbo = 0 }, { seguro = false, empuja = false, dt = 1 / 60 } = {}) {
    if (![x, z, y, rumbo, dt].every(Number.isFinite)) return;
    this._t += dt;
    if (seguro && this._t >= this.cada) {
      this._t = 0; const u = this.puntos[this.puntos.length - 1];
      if (!u || Math.hypot(u.x - x, u.z - z) > 0.5) { this.puntos.push({ x, z, y, rumbo }); if (this.puntos.length > this.guarda) this.puntos.shift(); }
    }
    /* el atasco: empuja y en `atasco` segundos no se aleja `avanceMin` m del punto donde empezó a empujar */
    if (!empuja) { this._quieto = 0; this._ref = null; return; }
    if (!this._ref || Math.hypot(x - this._ref.x, z - this._ref.z) > this.avanceMin) { this._ref = { x, z }; this._quieto = 0; return; }
    this._quieto += dt;
  }
  /** Si está atascado (empujando sin avanzar) o cayó más de `caida` m bajo el último punto seguro. */
  atascado(estado = null) {
    if (this._quieto >= this.atasco) return true;
    const u = this.puntos[this.puntos.length - 1];
    return !!(estado && u && Number.isFinite(estado.y) && estado.y < u.y - this.caida);
  }
  /** El punto para volver: el último a `min` m o más de [x, z] (para no volver al mismo atasco), o el último que haya. */
  ultimo(cerca = null, min = 3) {
    for (let i = this.puntos.length - 1; i >= 0; i--) { const p = this.puntos[i]; if (!cerca || Math.hypot(p.x - cerca[0], p.z - cerca[1]) >= min) return { ...p }; }
    const u = this.puntos[this.puntos.length - 1]; return u ? { ...u } : null;
  }
  /** Después de volver: el atasco vuelve a cero (y el punto usado se queda, por si hay que volver otra vez). */
  reiniciar() { this._quieto = 0; this._ref = null; this._t = 0; }
}
