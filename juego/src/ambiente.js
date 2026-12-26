/* Run City · el ambiente de Orbe: el ciclo del día y la noche y el tiempo (despejado, nublado, llovizna y neblina), puestos
   sobre la paleta de cada barrio (zonas.json de Run Scooter). Pedidos del autor del 28‑nov: «en cuestión de tiempo, mejor el
   ciclo de día y noche y los temas ambientales» y «partículas, sombras, luces, rebotes, animales: lo que hace la realidad».
   - La hora corre con el juego: un día de Orbe dura 24 min (1 h = 1 min). En los ajustes se fija (mañana, tarde o noche).
   - Orbe queda cerca del ecuador, como Medellín (6° N): el sol sale hacia las 6 y se pone hacia las 18 todo el año, el
     crepúsculo es corto (unos 20 min) y al mediodía el sol pasa alto; aquí va un poco al sur, como a finales de noviembre.
   - De noche: el cielo y la niebla oscurecen, la luna da una luz fría (y sus sombras), salen las estrellas, se encienden
     las ventanas, las vitrinas, los apliques y los faroles, y unas pocas luces de verdad: los 3 faroles más cercanos y la
     farola del vehículo (no en calidad baja). Nunca se pone tan oscuro que no se vea por dónde ir.
   - El tiempo cambia cada 1 a 3 horas de juego. La llovizna es más probable en la tarde (en Medellín la lluvia suele caer
     después del mediodía) y la neblina en la madrugada. La lluvia son gotas que caen alrededor de la cámara: nada se pinta
     en el suelo.
   paso(dt, zona, p) mueve todo; estado() lo dice para las pruebas. */
import { THREE } from './motor.js';

export const HORAS = Object.freeze({ manana: 8, tarde: 16.5, noche: 21 });
const NOCHE_ARRIBA = new THREE.Color('#0b1a33'), NOCHE_HOR = new THREE.Color('#1d3150'), CREP_ARRIBA = new THREE.Color('#7d6fb0'), CREP_HOR = new THREE.Color('#ff9d5c');
const GRIS = new THREE.Color('#9aa3ab'), LUNA = new THREE.Color('#9fb6ff'), SOL_BAJO = new THREE.Color('#ffb070'), BLANCO = new THREE.Color('#ffffff');
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* sin destellos (A‑6 de la F7): una luz va hacia su meta con un paso k de 0 a 1 (k = 1 − e^(−dt/τ)). Con τ de 0,3 s, cada
   cambio de luz tarda cerca de un segundo (el 95 % en 0,9 s), y como las metas cambian a lo sumo cada 0,4 s, ninguna luz se
   prende y se apaga más de 1,25 veces por segundo (WCAG 2.3.1 pone el límite en 3). Lo mide juego/pruebas/contraste-y-formas.mjs */
export const acercar = (actual, meta, k) => actual + (meta - actual) * k;
export const TAU_LUCES = 0.3;

export class Ambiente {
  constructor({ escena, sol, hemi, mundo, calidad = 'media', hora = 7.5, semilla = 1 }) {
    Object.assign(this, { escena, sol, hemi, mundo, calidad });
    this.hora = hora; this.modo = 'ciclo'; this.climaFijo = false; this.minPorHora = 1;
    this.alcance = 1;   /* 6‑dic: cuánto más lejos llega la vista (las perspectivas del valle la abren a 40: la niebla lejana ×40 y la cercana ×√40) */
    this.clima = 'despejado'; this.proxCambio = hora + 2; this.nubes = 0; this.lluvia = 0; this.neblina = 0;
    this.climaLocal = null;   // el tiempo que impone un lugar (la neblina del Alto de Las Palmas, F3); manda sobre el del día
    let a = semilla >>> 0 || 1; this.azar = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    this.cielo = new THREE.Color(); this.hor = new THREE.Color(); this.colSol = new THREE.Color(); this._c = new THREE.Color(); this._primero = true;
    this.dir = new THREE.Vector3(0.3, 0.8, 0.2);
    /* las luces de verdad de la noche (siempre en la escena, apagadas de día: así los sombreadores no se recompilan) */
    this.faroles = []; this.farola = null;
    if (calidad !== 'baja') {
      for (let i = 0; i < 3; i++) { const l = new THREE.PointLight('#ffcf80', 0, 26, 1.4); l.name = 'farol-' + i; escena.add(l); this.faroles.push(l); }
      this.farola = new THREE.SpotLight('#ffe9b8', 0, 42, 0.55, 0.45, 1.1); this.farola.name = 'farola'; escena.add(this.farola, this.farola.target);
    }
    /* las estrellas y la luna, lejos y sin niebla */
    const n = 260, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = this.azar() * Math.PI * 2, v = 0.12 + this.azar() * 0.88, r = 900; pos[i * 3] = Math.cos(u) * Math.sqrt(1 - v * v) * r; pos[i * 3 + 1] = v * r; pos[i * 3 + 2] = Math.sin(u) * Math.sqrt(1 - v * v) * r; }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.estrellas = new THREE.Points(ge, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    this.estrellas.name = 'estrellas'; this.estrellas.frustumCulled = false; this.estrellas.renderOrder = -2; escena.add(this.estrellas);
    this.luna = new THREE.Mesh(new THREE.CircleGeometry(16, 20), new THREE.MeshBasicMaterial({ color: '#f4f1e0', transparent: true, opacity: 0, fog: false, depthWrite: false }));
    this.luna.name = 'luna'; this.luna.renderOrder = -1; escena.add(this.luna);
    /* la lluvia: segmentos que caen en una caja alrededor de la cámara */
    const nl = calidad === 'alta' ? 900 : calidad === 'media' ? 520 : 0;
    this.gotas = null;
    if (nl) {
      const pg = new Float32Array(nl * 6); this.vel = new Float32Array(nl);
      for (let i = 0; i < nl; i++) { this._gota(pg, i, 0, 0, 0, true); this.vel[i] = 18 + this.azar() * 8; }
      const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.BufferAttribute(pg, 3));
      this.gotas = new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: '#d8e8f2', transparent: true, opacity: 0, depthWrite: false }));
      this.gotas.name = 'lluvia'; this.gotas.frustumCulled = false; escena.add(this.gotas);
    }
  }
  _gota(p, i, cx, cy, cz, alAzar) {
    const x = cx + (this.azar() - 0.5) * 70, z = cz + (this.azar() - 0.5) * 70, y = cy + (alAzar ? this.azar() * 40 : 40) - 10;
    p[i * 6] = x; p[i * 6 + 1] = y; p[i * 6 + 2] = z; p[i * 6 + 3] = x + 0.08; p[i * 6 + 4] = y + 0.75; p[i * 6 + 5] = z + 0.05;
  }
  /* el ajuste: 'ciclo' (la hora corre), 'manana', 'tarde' o 'noche' (la hora queda fija); clima: 'cambia' o uno fijo
     ('despejado', 'nublado', 'llovizna' o 'neblina') */
  ajustar({ hora = 'ciclo', clima = 'cambia' } = {}) {
    this.modo = hora in HORAS ? hora : 'ciclo';
    if (this.modo !== 'ciclo') this.hora = HORAS[this.modo];
    this.climaFijo = ['despejado', 'nublado', 'llovizna', 'neblina'].includes(clima); if (this.climaFijo) this.clima = clima;
  }
  /* 0 de día, 1 de noche (con un crepúsculo corto, el del ecuador) */
  get altura() { return Math.sin((this.hora - 6) / 12 * Math.PI); }
  get dia() { return suave(-0.12, 0.2, this.altura); }
  get noche() { return 1 - this.dia; }
  _cambiarClima() {
    const h = this.hora, r = this.azar();
    const opciones = h >= 12.5 && h < 18.5 ? [['llovizna', 0.35], ['nublado', 0.3], ['despejado', 0.35]]
      : h >= 4.5 && h < 9 ? [['neblina', 0.3], ['nublado', 0.15], ['despejado', 0.55]]
      : [['despejado', 0.6], ['nublado', 0.3], ['llovizna', 0.1]];
    let acc = 0; for (const [c, w] of opciones) { acc += w; if (r <= acc) { this.clima = c; break; } }
    this.proxCambio = this.hora + 1 + this.azar() * 2;
  }
  /* reparte las luces de verdad entre los faroles cercanos (cada 0,4 s). cerca trae un farol más que las luces: la luz cuyo farol
     sigue entre ellos se queda con él (así, andar en el borde no la hace saltar de un farol a otro); la que lo perdió se apaga
     donde está y luego pasa al más cercano que quede libre; la que estaba apagada va de una al suyo */
  _repartirFaroles(cerca, n = this.faroles.length) {
    const E = this._farEstado || (this._farEstado = this.faroles.map(() => ({ f: null, sale: false, siguiente: null, colocar: false })));
    const tomados = new Set(), seQueda = new Set();
    E.forEach((e, i) => { if (e.f && cerca.includes(e.f) && !tomados.has(e.f)) { tomados.add(e.f); seQueda.add(i); e.sale = false; e.siguiente = null; } });
    const libres = cerca.slice(0, n).filter(f => !tomados.has(f));
    E.forEach((e, i) => {
      if (seQueda.has(i)) return;
      const nuevo = libres.shift() || null;
      if (!e.f) { e.f = nuevo; e.colocar = !!nuevo; }
      else { e.sale = true; e.siguiente = nuevo; }
    });
  }
  /* dt: segundos de juego; zona: la del barrio (cielo, luz); p: el jugador en el sector (x, y, z, rumbo, vehículo) */
  /* dtVista: el tiempo real del cuadro (para suavizar la luz y la lluvia aunque el juego esté en pausa) */
  paso(dt, zona, p, dtVista = dt) {
    if (this.modo === 'ciclo') { this.hora = (this.hora + dt / (60 * this.minPorHora)) % 24; if (this.proxCambio >= 24 && this.hora < 1) this.proxCambio -= 24; }
    if (!this.climaFijo && this.hora >= this.proxCambio && this.proxCambio < 24) this._cambiarClima();
    const clima = this.climaLocal || this.clima;
    const meta = { nubes: clima === 'nublado' ? 0.7 : clima === 'llovizna' ? 1 : clima === 'neblina' ? 0.35 : 0, lluvia: clima === 'llovizna' ? 1 : 0, neblina: clima === 'neblina' ? 1 : 0 };
    const kc = 1 - Math.exp(-dtVista * 0.35);
    for (const k of ['nubes', 'lluvia', 'neblina']) this[k] += (meta[k] - this[k]) * (this._primero ? 1 : kc);
    /* el sol (o la luna, de noche): sale por el oriente (+x), pasa alto un poco al sur y se pone por el occidente */
    const th = (this.hora - 6) / 12 * Math.PI, arriba = Math.sin(th) >= 0;
    const t2 = arriba ? th : th + Math.PI;
    this.dir.set(Math.cos(t2), Math.max(0.18, Math.sin(t2)), -0.38 * Math.max(0.2, Math.sin(t2))).normalize();   // x al oriente, y arriba, z al norte (un poco al sur)
    const dia = this.dia, noche = 1 - dia, crep = Math.exp(-Math.pow(this.altura / 0.16, 2));
    /* los barrios que ya son de noche (las estrellas de su paleta) casi no cambian con la hora */
    const pesoHora = 1 - (zona.cielo.estrellas || 0) * 0.85;
    const n = noche * pesoHora, cr = crep * pesoHora;
    this.cielo.set(zona.cielo.arriba).lerp(NOCHE_ARRIBA, n).lerp(CREP_ARRIBA, cr * 0.45).lerp(GRIS, this.nubes * 0.45 * (1 - n * 0.7));
    this.hor.set(zona.cielo.horizonte).lerp(NOCHE_HOR, n).lerp(CREP_HOR, cr * 0.6).lerp(GRIS, this.nubes * 0.4 * (1 - n * 0.7));
    this.colSol.set(zona.cielo.sol).lerp(SOL_BAJO, cr * 0.7).lerp(LUNA, n);
    const k = this._primero ? 1 : 1 - Math.exp(-dtVista * 1.2); this._primero = false;
    const E = this.escena;
    E.background.lerp(this.cielo, k); E.fog.color.lerp(this.hor, k);
    const al = this.alcance > 0 ? this.alcance : 1, lejos = (980 - 420 * Math.max(this.neblina, this.lluvia * 0.55)) * al, cerca = (320 - 250 * this.neblina) * Math.sqrt(al);
    E.fog.far += (lejos - E.fog.far) * k; E.fog.near += (cerca - E.fog.near) * k;
    this.hemi.color.lerp(this._c.copy(this.cielo).lerp(BLANCO, 0.6 - 0.3 * n), k);
    const hemiMeta = (0.9 + zona.luz.ambiente) * (0.38 + 0.62 * (1 - n)) * (1 - 0.12 * this.nubes);
    this.hemi.intensity += (hemiMeta - this.hemi.intensity) * k;
    this.sol.color.lerp(this.colSol, k);
    const solMeta = (zona.luz.sol * 5.2) * (1 - n) * (1 - 0.55 * this.nubes) + 0.55 * n;
    this.sol.intensity += (solMeta - this.sol.intensity) * k;
    if (p) { this.sol.position.set(p.x + this.dir.x * 150, p.y + this.dir.y * 150, -p.z - this.dir.z * 150); this.sol.target.position.set(p.x, p.y, -p.z); }
    this.mundo.cieloVidrios?.(E.background, E.fog.color);
    this.mundo.luzBarrio(zona, n, k);   // las ventanas cambian de barrio con el paso del cielo (A‑6)
    /* las estrellas y la luna siguen a la cámara (están "en el infinito") */
    const cam = this.camara;
    if (cam) { this.estrellas.position.copy(cam.position); this.luna.position.set(cam.position.x + this.dir.x * 820, cam.position.y + this.dir.y * 820, cam.position.z - this.dir.z * 820); this.luna.lookAt(cam.position); }
    this.estrellas.material.opacity = Math.max(0, noche - this.nubes * 0.8) * 0.9;
    this.estrellas.visible = this.estrellas.material.opacity > 0.01;   // de día no se dibujan (una llamada de dibujo menos)
    this.luna.material.opacity = arriba ? 0 : Math.max(0, noche - this.nubes * 0.6);
    /* las luces de verdad: los faroles cercanos y la farola del vehículo. Sin destellos (A‑6 de la F7): cada luz se queda en su
       farol mientras siga entre los más cercanos, y la que cambia de farol se apaga despacio donde estaba y se enciende despacio en el nuevo.
       Antes las tres se repartían de nuevo cada 0,4 s y podían saltar de un farol a otro de golpe */
    if (this.faroles.length && p) {
      if (!this._tFar || (this._tFar -= dtVista) <= 0) { this._tFar = 0.4; this._repartirFaroles(this.mundo.farolesCerca(p.x, p.z, this.faroles.length + 1)); }
      const kl = 1 - Math.exp(-dtVista / TAU_LUCES), E = this._farEstado;
      this.faroles.forEach((l, i) => {
        const e = E && E[i]; if (!e) { l.intensity = 0; return; }
        if (e.sale && l.intensity < 0.5) { e.f = e.siguiente; e.siguiente = null; e.sale = false; e.colocar = !!e.f; }
        if (e.colocar) { const f = e.f, c = Math.cos(f[3]), s = Math.sin(f[3]); l.position.set(f[0] - 1.35 * c, f[1] + 3.85, -f[2] + 1.35 * s); e.colocar = false; }
        l.intensity = acercar(l.intensity, e.f && !e.sale ? 34 * n : 0, kl);
      });
      const r = p.rumbo || 0, fx = Math.sin(r), fz = Math.cos(r), sobre = p.vehiculo && p.vehiculo !== 'foot';
      this.farola.position.set(p.x + fx * 0.8, p.y + 1.3, -(p.z + fz * 0.8));
      this.farola.target.position.set(p.x + fx * 14, p.y, -(p.z + fz * 14));
      this.farola.intensity = acercar(this.farola.intensity, sobre ? 60 * n : 0, kl);
    }
    /* la lluvia: cae alrededor de la cámara (la que se sale por abajo vuelve a empezar arriba) */
    if (this.gotas) {
      this.gotas.material.opacity = 0.45 * this.lluvia; this.gotas.visible = this.lluvia > 0.02;
      if (this.gotas.visible && cam) {
        const pa = this.gotas.geometry.attributes.position, a = pa.array, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
        for (let i = 0; i < this.vel.length; i++) {
          const dy = this.vel[i] * dtVista; a[i * 6 + 1] -= dy; a[i * 6 + 4] -= dy; a[i * 6] += dy * 0.08; a[i * 6 + 3] += dy * 0.08;
          if (a[i * 6 + 1] < cy - 45 || Math.abs(a[i * 6] - cx) > 40 || Math.abs(a[i * 6 + 2] - cz) > 40) this._gota(a, i, cx, cy, cz, false);
        }
        pa.needsUpdate = true;
      }
    }
  }
  /* «7:30 a. m.» */
  get reloj() { const h = Math.floor(this.hora), m = Math.floor((this.hora - h) * 60), h12 = ((h + 11) % 12) + 1; return h12 + ':' + String(m).padStart(2, '0') + (h < 12 ? ' a. m.' : ' p. m.'); }
  estado() {
    return { hora: Math.round(this.hora * 100) / 100, reloj: this.reloj, modo: this.modo, noche: Math.round(this.noche * 100) / 100, clima: this.clima, nubes: Math.round(this.nubes * 100) / 100, lluvia: Math.round(this.lluvia * 100) / 100, neblina: Math.round(this.neblina * 100) / 100,
      luces: this.faroles.filter(l => l.intensity > 0.5).length + (this.farola && this.farola.intensity > 0.5 ? 1 : 0), estrellas: Math.round(this.estrellas.material.opacity * 100) / 100, sol: [this.dir.x, this.dir.y, this.dir.z].map(v => Math.round(v * 100) / 100) };
  }
}
