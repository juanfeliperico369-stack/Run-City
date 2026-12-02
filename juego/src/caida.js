/* Run City · la caída con el cuerpo suelto (ruta 5 del reparto: «caer, con el cuerpo suelto en las caídas como en Grand Mountain
   Adventure»; la hizo el Claude central el 2‑dic). Es lógica pura, sin Three.js: la prueba sin navegador (juego/pruebas/caida.mjs).
   - Cuándo: un choque de frente contra una pared rodando a más de 8 m/s, o un aterrizaje duro (más de 17 m/s de caída, unos 5 m
     de alto) sobre ruedas; a pie, el aterrizaje duro es una voltereta corta. Nunca en carro ni en camión, en la lancha, nadando,
     en la carrera, en la racha ni en un paseo (lo decide jugador.js).
   - El cuerpo es un punto en la cadera que sigue su impulso con la gravedad, rebota en el suelo (pierde el 68 % de la velocidad
     vertical y algo de la horizontal), se arrastra con el roce y gira sobre sí mismo (el cabeceo), más rápido cuanto más rápido iba.
   - Las extremidades van sueltas: cada articulación (muslos, rodillas, brazos y torso) es un resorte flojo hacia una pose floja,
     que se queda atrás cuando el cuerpo gira y recibe un golpe en cada rebote. Así se ven sueltas sin un motor de física.
   - Quieto en el suelo, el cuerpo se acuesta boca abajo o boca arriba (lo más cerca de como quedó) y, al rato, se levanta:
     el cuerpo vuelve a quedar derecho y las articulaciones a la pose de pie, en 0,42 s.
   - Con «menos movimiento» (ajustes) no gira ni se sacude: solo se detiene y se levanta.
   Coordenadas del sector (x al este, z al norte); y hacia arriba. El rumbo 0 es el norte. */

export const G = 24, RADIO = 0.22, ROCE = 7.5, REPOSO = 0.3, LEVANTARSE = 0.42, MAX_S = 4;
/* las 9 articulaciones: 0‑1 muslos, 2‑3 rodillas, 4‑5 brazos (adelante), 6‑7 brazos (abrir), 8 torso */
const FLOJA = [0.55, 0.25, -0.7, -1.0, -1.3, -0.5, 0.6, -0.6, 0.3];
const DE_PIE = [0, 0, 0, 0, 0.05, 0.05, 0.08, -0.08, 0.05];
const LIM = [[-1.6, 2.2], [-1.6, 2.2], [-2.4, 0], [-2.4, 0], [-3.1, 3.1], [-3.1, 3.1], [-0.3, 1.7], [-1.7, 0.3], [-0.8, 0.9]];
const INERCIA = [0.5, 0.5, 0.3, 0.3, 0.9, 0.9, 0.4, 0.4, 0.25];
const K = 55, AMORT = 5;
const TAU = Math.PI * 2;
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/* el ángulo de la familia {a + 2πk} más cercano a b */
const cercano = (a, b) => a + Math.round((b - a) / TAU) * TAU;

export class Caida {
  constructor(semilla = 7) {
    let a = semilla >>> 0 || 1; this.azar = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    this.activa = false; this.j = new Float64Array(9); this.w = new Float64Array(9); this.fase = 'nada';
  }
  /* x, z: el suelo bajo el jugador; y: su altura (los pies); vx, vy, vz: la velocidad del cuerpo al salir; rumbo: hacia dónde
     mira; alto: la altura de la cadera de pie (o montado), en m; tipo: 'choque', 'aterrizaje' o 'voltereta' */
  iniciar({ x, y, z, vx = 0, vy = 0, vz = 0, rumbo = 0, alto = 0.8, tipo = 'choque', menosMovimiento = false }) {
    Object.assign(this, { activa: true, fase: 'vuelo', t: 0, quieto: 0, x, y: y + Math.max(RADIO, alto), z, vx, vy, vz, rumbo, alto, tipo, menos: !!menosMovimiento, rebotes: 0, tLev: 0 });
    const adelante = vx * Math.sin(rumbo) + vz * Math.cos(rumbo), vh = Math.hypot(vx, vz);
    /* el cabeceo: positivo es hacia adelante (la cabeza va hacia donde mira el cuerpo) */
    this.cab = 0; this.wc = this.menos ? 0 : (adelante >= 0 ? 1 : -1) * Math.min(13, 3 + vh * 0.9) * (tipo === 'voltereta' ? 1.4 : 1);
    this.alabeo = 0; this.wa = this.menos ? 0 : (this.azar() - 0.5) * 3;
    for (let i = 0; i < 9; i++) { this.j[i] = DE_PIE[i]; this.w[i] = this.menos ? 0 : (this.azar() - 0.5) * 8; }
    this.prev = { x: this.x, y: this.y, z: this.z, cab: this.cab, alabeo: this.alabeo };
    return this;
  }
  /* un paso fijo. suelo(x, z, y): la altura de lo que hay bajo el punto; choca(x0, z0, x1, z1): la posición libre (sin edificios
     ni agua) más cercana a [x1, z1] viniendo de [x0, z0] */
  paso(dt, suelo, choca = null) {
    if (!this.activa) return;
    this.prev = { x: this.x, y: this.y, z: this.z, cab: this.cab, alabeo: this.alabeo };
    this.t += dt;
    if (this.fase === 'levantarse') return this._levantarse(dt, suelo);
    /* el cuerpo: la gravedad, el movimiento y los choques con las paredes (rebota en ellas) */
    this.vy -= G * dt;
    let nx = this.x + this.vx * dt, nz = this.z + this.vz * dt;
    if (choca) {
      const [rx, rz] = choca(this.x, this.z, nx, nz);
      if (Math.hypot(rx - nx, rz - nz) > 1e-3) {
        const dx = rx - nx, dz = rz - nz, d = Math.hypot(dx, dz), ux = dx / d, uz = dz / d, vn = this.vx * ux + this.vz * uz;
        if (vn < 0) { this.vx -= 1.3 * vn * ux; this.vz -= 1.3 * vn * uz; this._golpe(Math.abs(vn)); }
        nx = rx; nz = rz;
      }
    }
    this.x = nx; this.z = nz; this.y += this.vy * dt;
    const h = suelo(this.x, this.z, this.y + 0.5) + RADIO;
    let enSuelo = false;
    if (this.y <= h) {
      this.y = h; enSuelo = true;
      if (this.vy < -1.5) { const imp = -this.vy; this.vy = imp * 0.32; this.vx *= 0.72; this.vz *= 0.72; this.wc *= 0.7; this.wa *= 0.6; this.rebotes++; this._golpe(imp); }
      else this.vy = 0;
      const vh = Math.hypot(this.vx, this.vz);
      if (vh > 0) { const k = Math.max(0, vh - ROCE * dt) / vh; this.vx *= k; this.vz *= k; }
      this.wc *= Math.max(0, 1 - 2.6 * dt); this.wa *= Math.max(0, 1 - 3 * dt);
    }
    /* el giro del cuerpo; las articulaciones se quedan atrás (inercia) */
    const wc0 = this.wc;
    this.cab += this.wc * dt; this.alabeo += this.wa * dt;
    /* quieto en el suelo: se acuesta del lado más cercano (boca abajo, π/2, o boca arriba, −π/2) */
    const vh = Math.hypot(this.vx, this.vz);
    if (enSuelo && vh < 0.7 && Math.abs(this.vy) < 0.5) {
      if (!this.menos) {
        const abajo = cercano(Math.PI / 2, this.cab), arriba = cercano(-Math.PI / 2, this.cab), meta = Math.abs(abajo - this.cab) < Math.abs(arriba - this.cab) ? abajo : arriba;
        this.cab += (meta - this.cab) * Math.min(1, dt * 7); this.wc = 0; this.alabeo += (cercano(0, this.alabeo) - this.alabeo) * Math.min(1, dt * 7);
      }
      this.quieto += dt;
    } else this.quieto = 0;
    this._articulaciones(dt, this.wc - wc0);
    if ((this.quieto > REPOSO && this.t > 0.6) || this.t > MAX_S) { this.fase = 'levantarse'; this.tLev = 0; this.lev0 = { cab: this.cab, alabeo: this.alabeo, y: this.y, j: Array.from(this.j) }; }
  }
  _golpe(imp) { if (this.menos) return; for (let i = 0; i < 9; i++) this.w[i] += (this.azar() - 0.5) * Math.min(14, imp) * 1.6; }
  _articulaciones(dt, dW) {
    for (let i = 0; i < 9; i++) {
      if (this.menos) { this.j[i] += (FLOJA[i] * 0.3 - this.j[i]) * Math.min(1, dt * 8); continue; }
      this.w[i] += (K * (FLOJA[i] - this.j[i]) - AMORT * this.w[i]) * dt - dW * INERCIA[i] * 2.2;
      this.j[i] += this.w[i] * dt;
      const [a, b] = LIM[i]; if (this.j[i] < a) { this.j[i] = a; this.w[i] = Math.max(0, this.w[i]) * 0.3; } else if (this.j[i] > b) { this.j[i] = b; this.w[i] = Math.min(0, this.w[i]) * 0.3; }
    }
  }
  _levantarse(dt, suelo) {
    this.tLev += dt; const k = Math.min(1, this.tLev / LEVANTARSE), s = k * k * (3 - 2 * k), L = this.lev0;
    const h = suelo(this.x, this.z, this.y + 0.5);
    this.cab = L.cab + (cercano(0, L.cab) - L.cab) * s; this.alabeo = L.alabeo + (cercano(0, L.alabeo) - L.alabeo) * s;
    this.y = (L.y + (h + this.alto - L.y) * s);
    for (let i = 0; i < 9; i++) this.j[i] = L.j[i] + (DE_PIE[i] - L.j[i]) * s;
    this.vx = this.vy = this.vz = 0;
    if (k >= 1) { this.activa = false; this.fase = 'nada'; }   /* el cabeceo queda en una vuelta entera (2πk): derecho, sin girar al revés en el último cuadro */
  }
  /* la pose para dibujar, interpolada (alfa entre el paso anterior y este) */
  pose(alfa = 1) {
    const p = this.prev || this, m = (a, b) => a + (b - a) * alfa, j = this.j;
    return { x: m(p.x, this.x), y: m(p.y, this.y), z: m(p.z, this.z), rumbo: this.rumbo, cab: m(p.cab, this.cab), alabeo: m(p.alabeo, this.alabeo),
      suelto: { muslos: [j[0], j[1]], rodillas: [j[2], j[3]], brazos: [[j[4], j[6]], [j[5], j[7]]], torso: j[8], abre: 0.14 } };
  }
  estado() { return this.activa ? { activa: true, tipo: this.tipo, fase: this.fase, t: +this.t.toFixed(2), rebotes: this.rebotes, cabeceo: +this.cab.toFixed(2), x: this.x, y: this.y, z: this.z } : { activa: false }; }
}
