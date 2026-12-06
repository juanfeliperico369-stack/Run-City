/* Motor City 6 · fisica/utileria.js — la utilería liviana de PAKO 2 (A‑P5, con la piscina de A‑P15): conos, cajas y
   materas que salen volando con un impulso barato cuando el jugador o un carro las golpea, y vuelven a su lugar.
   - Quieta no cuesta nada: cada pieza está en una rejilla de 8 m y solo se revisan las que están cerca de quien se mueve.
     Solo las que vuelan se integran, en una lista corta con tope (la piscina, 24): si se llena, la que lleva más tiempo
     volando desaparece en el acto y espera su vuelta.
   - El golpe: quien pasa a menos de su radio más el de la pieza, a 2,5 m/s o más, la lanza con su velocidad por un factor
     de cada tipo (más liviana, más lejos), un poco hacia arriba y girando sobre el eje de lado. Cae con la gravedad, rebota
     contra el suelo con poca energía y se arrastra hasta quedarse quieta, acostada.
   - Quieta en el suelo 1,2 s, se encoge en 0,25 s y desaparece. Vuelve a su lugar al cabo de 6 s, creciendo en 0,3 s,
     cuando no hay nadie a menos de 4 m de su casa.
   - Determinista: sin Math.random; el giro y el lado salen de un hash del id.
   - Las piezas entran y salen con los sectores: agregar() y quitar() (el juego suma las de un sector al armarlo y las quita al
     soltarlo). El lugar de una pieza quitada queda en this.piezas como null hasta que otra lo ocupa.
   Sin Three.js ni DOM: lo dibuja render/utileria.js. Convención de rumbo de la física: 0 avanza hacia +z, π/2 hacia +x. */

export const TIPOS_UTILERIA = Object.freeze({
  cono: Object.freeze({ radio: 0.24, alto: 0.72, factor: 0.95, arriba: 2.4, giro: 9, rebote: 0.3 }),
  caja: Object.freeze({ radio: 0.34, alto: 0.5, factor: 0.7, arriba: 1.7, giro: 6, rebote: 0.2 }),
  matera: Object.freeze({ radio: 0.4, alto: 0.85, factor: 0.5, arriba: 1.2, giro: 4, rebote: 0.15 }),
});

export const PERFIL_UTILERIA = Object.freeze({
  celda: 8, rapidezMinima: 2.5, gravedad: 9.81, arrastre: 6, quietud: 0.35, quietaSeg: 1.2, encogerSeg: 0.25,
  vueltaSeg: 6, crecerSeg: 0.3, casaLibre: 4, tope: 24, vueloMax: 4,
});

const ESTADOS = Object.freeze({ QUIETA: 0, VUELA: 1, ENCOGE: 2, AUSENTE: 3, CRECE: 4 });
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

export class Utileria {
  /** piezas: [{ id, tipo: 'cono' | 'caja' | 'matera', x, z, rumbo? }]; terreno: (x, z) => altura del suelo (o 0) */
  constructor(piezas, { terreno = null, perfil = PERFIL_UTILERIA } = {}) {
    if (!Array.isArray(piezas)) throw new TypeError('La utilería necesita una lista de piezas');
    this.p = perfil; this.terreno = terreno;
    this.piezas = []; this.porId = new Map(); this.libres = []; this.rejilla = new Map();
    this.vuelan = []; this.fuera = []; this.cambiadas = new Set(); this.quitadas = new Set(); this.golpes = []; this.revisadas = 0; this.lanzadas = 0;
    this.agregar(piezas); this.cambiadas.clear();
  }
  /** Suma piezas (las de un sector que se acaba de armar, por ejemplo). Un id que ya está, o una pieza mal hecha, lanza un
      error y no se suma nada. Devuelve las piezas nuevas. Su lugar en this.piezas puede ser el de una que se quitó. */
  agregar(piezas) {
    if (!Array.isArray(piezas)) throw new TypeError('La utilería necesita una lista de piezas');
    const ids = new Set();
    piezas.forEach((q, n) => {
      if (!TIPOS_UTILERIA[q?.tipo] || typeof q.id !== 'string' || !q.id || ids.has(q.id) || this.porId.has(q.id) || !Number.isFinite(q.x) || !Number.isFinite(q.z)) throw new RangeError(`Pieza de utilería inválida (${n})`);
      ids.add(q.id);
    });
    return piezas.map(q => {
      const t = TIPOS_UTILERIA[q.tipo], i = this.libres.length ? this.libres.pop() : this.piezas.length;
      const y = this._suelo(q.x, q.z), rumbo = Number.isFinite(q.rumbo) ? q.rumbo : hash(q.id) * Math.PI * 2;
      const pieza = { i, id: q.id, tipo: q.tipo, t, casa: { x: q.x, y, z: q.z, rumbo }, x: q.x, y, z: q.z, rumbo, vx: 0, vy: 0, vz: 0,
        eje: 0, giro: 0, inclinacion: 0, escala: 1, estado: ESTADOS.QUIETA, reloj: 0, quieta: 0, lado: hash(q.id + '·') < 0.5 ? -1 : 1 };
      this.piezas[i] = pieza; this.porId.set(q.id, pieza); this.cambiadas.add(i);
      const k = this._llave(q.x, q.z); let c = this.rejilla.get(k); if (!c) this.rejilla.set(k, (c = [])); c.push(pieza);
      return pieza;
    });
  }
  /** Quita piezas por su id (las de un sector que se suelta), también si van volando o esperan su vuelta. Su lugar queda libre
      para la próxima que se sume, y el dibujo se entera por tomarQuitadas(). Devuelve cuántas quitó. */
  quitar(ids) {
    let n = 0;
    for (const id of ids) {
      const q = this.porId.get(id); if (!q) continue;
      const k = this._llave(q.casa.x, q.casa.z), c = this.rejilla.get(k);
      if (c) { c.splice(c.indexOf(q), 1); if (!c.length) this.rejilla.delete(k); }
      for (const lista of [this.vuelan, this.fuera]) { const j = lista.indexOf(q); if (j >= 0) lista.splice(j, 1); }
      this.porId.delete(id); this.piezas[q.i] = null; this.libres.push(q.i); this.cambiadas.delete(q.i); this.quitadas.add(q.i); n++;
    }
    return n;
  }
  _suelo(x, z) { const h = this.terreno ? this.terreno(x, z) : 0; return Number.isFinite(h) ? h : 0; }
  _llave(x, z) { const c = this.p.celda; return Math.floor(x / c) + ',' + Math.floor(z / c); }

  /** Un paso fijo. golpeadores: [{ x, z, vx, vz, radio? }] (el jugador, los carros). Devuelve los golpes de este paso:
      [{ id, tipo, x, z, rapidez }] (para el sonido y para frenar un poco a quien golpeó, si el juego quiere). */
  paso(dt, golpeadores = []) {
    const P = this.p; this.golpes.length = 0; this.revisadas = 0;
    for (const g of golpeadores) {
      const rap = Math.hypot(g.vx || 0, g.vz || 0); if (!(rap >= P.rapidezMinima)) continue;
      const r = g.radio ?? 0.5, cx = Math.floor(g.x / P.celda), cz = Math.floor(g.z / P.celda);
      for (let a = cx - 1; a <= cx + 1; a++) for (let b = cz - 1; b <= cz + 1; b++) {
        const c = this.rejilla.get(a + ',' + b); if (!c) continue;
        for (const q of c) {
          if (q.estado !== ESTADOS.QUIETA && q.estado !== ESTADOS.CRECE) continue;
          this.revisadas++;
          const dx = q.x - g.x, dz = q.z - g.z, lim = r + q.t.radio;
          if (dx * dx + dz * dz <= lim * lim) this._lanzar(q, g.vx || 0, g.vz || 0, rap);
        }
      }
    }
    for (let n = this.vuelan.length - 1; n >= 0; n--) if (this._mover(this.vuelan[n], dt)) this.vuelan.splice(n, 1);
    for (let n = this.fuera.length - 1; n >= 0; n--) if (this._volver(this.fuera[n], dt, golpeadores)) this.fuera.splice(n, 1);
    return this.golpes;
  }

  _lanzar(q, vx, vz, rap) {
    const P = this.p, t = q.t;
    if (!this.vuelan.includes(q) && this.vuelan.length >= P.tope) {
      /* la piscina está llena: la que lleva más tiempo volando desaparece ya y espera su vuelta */
      let n = 0; for (let k = 1; k < this.vuelan.length; k++) if (this.vuelan[k].reloj > this.vuelan[n].reloj) n = k;
      const viejo = this.vuelan[n]; this.vuelan.splice(n, 1);
      Object.assign(viejo, { estado: ESTADOS.AUSENTE, escala: 0, reloj: 0, quieta: 0 }); this.fuera.push(viejo); this.cambiadas.add(viejo.i);
    }
    const u = Math.min(rap, 22) / rap;               // el impulso no crece sin fin con carros muy rápidos
    q.vx = vx * u * t.factor + q.lado * vz * u * 0.12; q.vz = vz * u * t.factor - q.lado * vx * u * 0.12;
    q.vy = t.arriba + Math.min(rap, 22) * 0.12;
    q.eje = Math.atan2(q.vx, q.vz); q.giro = t.giro * q.lado * Math.min(1.5, rap / 8); q.inclinacion = 0;
    if (q.estado === ESTADOS.CRECE) q.escala = 1;
    q.estado = ESTADOS.VUELA; q.reloj = 0; q.quieta = 0; q.y += 0.02;
    if (!this.vuelan.includes(q)) this.vuelan.push(q);
    const f = this.fuera.indexOf(q); if (f >= 0) this.fuera.splice(f, 1);
    this.cambiadas.add(q.i); this.lanzadas++;
    this.golpes.push({ id: q.id, tipo: q.tipo, x: q.x, z: q.z, rapidez: rap });
  }

  /** Integra una pieza que vuela o se encoge. Devuelve true cuando deja la lista (ya desapareció). */
  _mover(q, dt) {
    const P = this.p, t = q.t; q.reloj += dt; this.cambiadas.add(q.i);
    if (q.estado === ESTADOS.ENCOGE) {
      q.escala = Math.max(0, q.escala - dt / P.encogerSeg);
      if (q.escala > 0) return false;
      q.estado = ESTADOS.AUSENTE; q.reloj = 0; this.fuera.push(q); return true;
    }
    q.vy -= P.gravedad * dt;
    q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
    q.inclinacion += q.giro * dt;
    const suelo = this._suelo(q.x, q.z);
    if (q.y <= suelo) {
      q.y = suelo;
      if (q.vy < -1.2) { q.vy = -q.vy * t.rebote; q.giro *= 0.5; }
      else { q.vy = 0; const k = Math.exp(-P.arrastre * dt); q.vx *= k; q.vz *= k; q.giro *= k; }
    }
    const enSuelo = q.y <= suelo + 1e-6 && Math.abs(q.vy) < 1e-6;
    if (enSuelo && Math.hypot(q.vx, q.vz) < P.quietud) {
      /* se acuesta: el cono y la matera de lado; la caja sobre la cara más cercana */
      const recto = Math.PI / 2, a = q.inclinacion;
      q.inclinacion = q.tipo === 'caja' ? Math.round(a / recto) * recto : (Math.sign(a) || 1) * recto;
      q.vx = q.vz = q.giro = 0; q.quieta += dt;
    } else q.quieta = 0;
    if (q.quieta >= P.quietaSeg || q.reloj >= P.vueloMax) { q.estado = ESTADOS.ENCOGE; }
    return false;
  }

  /** Una pieza ausente vuelve a su casa al cabo de vueltaSeg, si no hay nadie encima, y crece. Devuelve true al terminar. */
  _volver(q, dt, golpeadores) {
    const P = this.p; q.reloj += dt;
    if (q.estado === ESTADOS.AUSENTE) {
      if (q.reloj < P.vueltaSeg) return false;
      for (const g of golpeadores) if (Math.hypot(g.x - q.casa.x, g.z - q.casa.z) < P.casaLibre) return false;
      Object.assign(q, { x: q.casa.x, y: q.casa.y, z: q.casa.z, rumbo: q.casa.rumbo, vx: 0, vy: 0, vz: 0, giro: 0, inclinacion: 0, escala: 0, estado: ESTADOS.CRECE, reloj: 0 });
    }
    q.escala = Math.min(1, q.escala + dt / P.crecerSeg); this.cambiadas.add(q.i);
    if (q.escala < 1) return false;
    q.estado = ESTADOS.QUIETA; return true;
  }

  /** Las piezas que cambiaron desde la última vez (para el dibujo). Vacía la lista. */
  tomarCambios() { const c = [...this.cambiadas].map(i => this.piezas[i]).filter(Boolean); this.cambiadas.clear(); return c; }

  /** Los lugares de las piezas que se quitaron desde la última vez (para que el dibujo los suelte). Vacía la lista. */
  tomarQuitadas() { const q = [...this.quitadas]; this.quitadas.clear(); return q; }

  estado() {
    const cuenta = { quietas: 0, vuelan: 0, ausentes: 0 };
    for (const q of this.piezas) { if (!q) continue; if (q.estado === ESTADOS.QUIETA) cuenta.quietas++; else if (q.estado === ESTADOS.AUSENTE) cuenta.ausentes++; else cuenta.vuelan++; }
    return { piezas: this.porId.size, ...cuenta, lanzadas: this.lanzadas, revisadas: this.revisadas };
  }
}

export { ESTADOS as ESTADOS_UTILERIA };
