/* Run City · el repartidor en el mundo abierto de Orbe: camina, corre y rueda en los 17 vehículos de Run Scooter.
   - El movimiento es relativo a la cámara (empujar hacia arriba avanza hacia donde se mira) y usa el paso arcade del § 12
     (el pasoArcade del motor, fisica/arcade.js, que llega por parámetro; si la copia no lo trae, el provisional con la misma firma).
   - Las velocidades salen de contenido/run-city/vehiculos.json: a pie 3,5 m/s caminando y 7 corriendo; la bici a 11 m/s y
     los demás con su multiplicador de Run Scooter. Las subidas frenan a los de fuerza; la eléctrica no siente la subida.
   - Choca con los edificios (se desliza por la pared), no se mete al agua (salvo por los puentes) y salta.
   Estado en coordenadas del mapa (x al este, z al norte); en la escena el norte es −Z. */
import { THREE } from './motor.js';
import { crearPersonaje } from '../../comun/modelos/personaje.js';
import { pasoArcade as pasoProvisional } from './provisional/arcade.js';

const angDif = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const RADIO = { foot: 0.35, jetpack: 0.4, quad: 0.38, inline: 0.38, skate: 0.42, long: 0.45, scooter: 0.45, uni: 0.4, euc: 0.4, bike: 0.55, ebike: 0.55, trike: 0.75, escooter: 0.45, moped: 0.6, moto: 0.65, auto: 1.05, camion: 1.25 };
export const GRAVEDAD = 30, SALTO = 8.5;
/* la lancha (pedido del autor del 30‑nov: «barcos como vehículos que se manejan»): casco blanco con su franja, la proa en cuña y el
   asiento; el repartidor va de pie en el centro */
function crearLancha(escena) {
  const g = new THREE.Group(), blanco = new THREE.MeshLambertMaterial({ color: '#f4f1e8' }), azul = new THREE.MeshLambertMaterial({ color: '#1f6fa8' }), gris = new THREE.MeshLambertMaterial({ color: '#5b6168' });
  const casco = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 3.6), blanco); casco.position.set(0, 0.1, 0.3); g.add(casco);
  const franja = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.14, 3.64), azul); franja.position.set(0, 0.22, 0.3); g.add(franja);
  const proa = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.9, 1.4, 3, 1), blanco); proa.rotation.set(-Math.PI / 2, Math.PI / 6, 0); proa.scale.set(1, 1, 0.42); proa.position.set(0, 0.12, -2.1); g.add(proa);
  const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.5), gris); asiento.position.set(0, 0.45, 1.3); g.add(asiento);
  const motor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.4), gris); motor.position.set(0, 0.35, 2.25); g.add(motor);
  g.visible = false; escena.add(g); return g;
}
/* el ala del parapente: siete paneles en arco de 8,4 m, a franjas naranja y blanca, con sus líneas hasta la silla */
function crearAla(escena) {
  const g = new THREE.Group(), naranja = new THREE.MeshLambertMaterial({ color: '#ff7a1a', side: THREE.DoubleSide }), blanco = new THREE.MeshLambertMaterial({ color: '#f6f1e4', side: THREE.DoubleSide });
  const R = 6.2, puntas = [];
  for (let i = 0; i < 7; i++) {
    const a = -0.75 + i * 0.25, p = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 2.4), i % 2 ? blanco : naranja);
    p.position.set(Math.sin(a) * R, 1.0 + Math.cos(a) * R, 0); p.rotation.z = -a; g.add(p);
    if (i === 0 || i === 3 || i === 6) puntas.push(p.position);
  }
  const pts = []; for (const q of puntas) for (const dz of [-0.9, 0.9]) pts.push(0, 1.0, 0, q.x, q.y - 0.06, dz);
  const lineas = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.LineBasicMaterial({ color: '#2b2f33' }));
  g.add(lineas); g.visible = false; escena.add(g); return g;
}
/* la avioneta postal de EMSAY (Ruta 4, sin tocar el catálogo de 17 vehículos): fuselaje crema/petróleo, ala alta de 5,4 m,
   cola coral, tren ligero y hélice giratoria; usa jugador.sosteniendo y jugador.combustible como el jetpack */
function crearAvioneta(escena) {
  const g = new THREE.Group();
  const crema = new THREE.MeshLambertMaterial({ color: '#f4f1e8' }), petroleo = new THREE.MeshLambertMaterial({ color: '#0e6378' });
  const coral = new THREE.MeshLambertMaterial({ color: '#e76f51' }), vidrio = new THREE.MeshLambertMaterial({ color: '#72b5d8' });
  const oscuro = new THREE.MeshLambertMaterial({ color: '#2f353d' });
  const fuselaje = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 3.8), crema); fuselaje.position.set(0, 0.85, 0.25); g.add(fuselaje);
  const franja = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 3.82), petroleo); franja.position.set(0, 0.88, 0.25); g.add(franja);
  const nariz = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.9), coral); nariz.position.set(0, 0.8, -2.05); g.add(nariz);
  const cabina = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 1.35), vidrio); cabina.position.set(0, 1.48, -0.35); g.add(cabina);
  const ala = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.14, 1.15), crema); ala.position.set(0, 1.82, -0.25); g.add(ala);
  for (const sx of [-2.45, 2.45]) { const punta = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.15, 1.16), coral); punta.position.set(sx, 1.82, -0.25); g.add(punta); }
  const colaV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.8), coral); colaV.position.set(0, 1.65, 1.85); g.add(colaV);
  const colaH = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.58), petroleo); colaH.position.set(0, 1.25, 1.9); g.add(colaH);
  for (const sx of [-0.62, 0.62]) { const rueda = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.42), oscuro); rueda.position.set(sx, 0.22, -0.55); g.add(rueda); }
  const helice = new THREE.Group(); helice.position.set(0, 0.82, -2.56);
  const pala = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.06), oscuro); helice.add(pala);
  const buje = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), coral); helice.add(buje);
  g.add(helice); g.userData.helice = helice;
  g.visible = false; escena.add(g); return g;
}

export class Jugador {
  constructor({ escena, mundo, vehiculos, vestuario, x = 1350, z = 1085, rumbo = 0, pasoArcade = null }) {
    Object.assign(this, { escena, mundo, vestuario });
    this.pasoArcade = pasoArcade || pasoProvisional;   /* el del motor (fisica/arcade.js) o el provisional, con la misma firma */
    this.catalogo = new Map(vehiculos.vehiculos.map(v => [v.id, v]));
    this.e = { x, z, y: mundo.superficie(x, z).h, vy: 0, rumbo, velocidad: 0, enSuelo: true, fase: 0, tiempo: 0, impulsos: 0, freno: 0, giro: 0, chocando: 0, pendiente: 0, caida: 0 };
    this.prev = { ...this.e };
    this.correr = false;
    this.cambiarVehiculo('foot');
  }
  get id() { return this.vehiculo.id; }
  get radio() { return this.avioneta ? 1.35 : RADIO[this.id] || .45; }
  cambiarVehiculo(id) {
    const antes = this.vehiculo ? this.vehiculo.id : null; queueMicrotask(() => { if (antes && antes !== this.id) this.alCambiarVehiculo?.(antes, this.id); });
    const v = this.catalogo.get(id) || this.catalogo.get('foot');
    if (this.modelo) this.escena.remove(this.modelo.raiz);
    if (v.id !== 'foot') { this.avioneta = false; this.lancha = false; this.parapente = false; }
    this.vehiculo = v;
    this.modelo = crearPersonaje({ vestuario: this.vestuario, vehiculo: v.id });
    this.modelo.raiz.rotation.order = 'YXZ';
    this.escena.add(this.modelo.raiz);
    this.e.velocidad = Math.min(this.e.velocidad, this.perfil().velocidadMax);
    this.e.impulsos = 0;
  }
  vestir(vestuario) { this.vestuario = vestuario; this.cambiarVehiculo(this.vehiculo.id); }
  perfil() {
    const v = this.vehiculo, pie = v.id === 'foot' || v.id === 'jetpack';
    const vmax = pie ? (this.correr ? v.mundo_abierto.velocidad_m_s.correr ?? 7 : v.mundo_abierto.velocidad_m_s.caminar ?? 3.5) : v.mundo_abierto.velocidad_m_s;
    /* las mejoras de la racha: la brisa de cola (más velocidad) y la goma pegajosa (más agarre) */
    if (this.avioneta) return { velocidadMax: (this.correr ? 24 : 18) * (this.extraVel || 1), pie: false, manejo: 1.05 };   /* la avioneta postal, por el cielo */
    if (this.nadando) return { velocidadMax: (this.correr ? 2.4 : 1.7) * (this.extraVel || 1), pie: true, manejo: 2.4 };   /* nadando, más despacio */
    if (this.parapente) return { velocidadMax: 9 * (this.extraVel || 1), pie: true, manejo: 1.6 };   /* el parapente planea a 9 m/s */
    if (this.lancha) return { velocidadMax: (this.correr ? 16 : 12) * (this.extraVel || 1), pie: false, manejo: 1.3 };   /* la lancha, por el agua */
    const vuela = v.id === 'jetpack' && this.e && !this.e.enSuelo;   /* volando con el jetpack, más rápido */
    return { velocidadMax: (typeof vmax === 'number' ? vmax : (this.correr ? 7 : 3.5)) * (this.extraVel || 1) * (vuela ? 1.8 : 1), pie, manejo: (pie ? 3.2 : v.carrera.manejo) * (this.extraManejo || 1) };
  }
  /* un paso fijo de física. control: { mx, my (palanca −1..1), correr, saltar (pulso), freno }; yaw: el giro de la cámara */
  paso(dt, control, yaw) {
    const e = this.e, M = this.mundo; this.prev = { ...e };
    const vPrev = e.velocidad;
    e.caida = Math.max(0, (e.caida || 0) - dt * 1.55);
    const manejo = control.manejo || 'libre';
    this.correr = !!control.correr || (manejo === 'libre' && Math.hypot(control.mx, control.my) > 0.96);
    const P = this.perfil(), mag = Math.min(1, Math.hypot(control.mx, control.my));
    let avance = 0, giro = 0, freno = !!control.freno;
    /* al apagar el avance automático se frena solo hasta parar (si el jugador empuja la palanca, manda él) */
    if (control.pararAuto) this.frenarAuto = true;
    if (this.frenarAuto && (mag > 0.12 || control.auto || e.velocidad < 0.15)) this.frenarAuto = false;
    if (manejo === 'avanza') {
      /* el arcade de persecución: siempre adelante; un lado gira, los dos frenan (el giro es del vehículo, no de la cámara) */
      avance = freno ? 0 : 1; giro = limitar(control.giro || 0, -1, 1);
    } else if (manejo === 'manubrio') {
      /* el manubrio del motor: de lado gira y hacia arriba acelera; hacia abajo frena. Con el automático, siempre adelante */
      giro = limitar(control.mx, -1, 1); avance = control.auto ? 1 : Math.max(0, control.my); freno = freno || control.my < -0.35;
    } else if (control.auto && mag <= 0.12) {
      /* el avance automático sin tocar la palanca: derecho por donde va */
      avance = 1;
    } else if (mag > 0.12) {
      const dx = -Math.sin(yaw) * control.my + Math.cos(yaw) * control.mx, dz = Math.cos(yaw) * control.my + Math.sin(yaw) * control.mx;
      const deseado = Math.atan2(dx, dz), err = angDif(e.rumbo, deseado);
      const tasa = (Math.PI / 2 / 0.5) * P.manejo * dt;
      giro = limitar(err / Math.max(1e-6, tasa), -1, 1);
      avance = control.auto ? 1 : mag;
      /* para dar la vuelta en ruedas se frena mientras gira (como en EnCicla); a pie se voltea de una */
      if (!P.pie && Math.abs(err) > 1.9 && e.velocidad > 2.5) { freno = true; }
    }
    if (this.frenarAuto) { freno = true; avance = 0; }
    if (this.parapente) { avance = Math.max(avance, 0.8); freno = false; }   /* el ala siempre va hacia adelante; la palanca gira */
    if (this.avioneta && !e.enSuelo) { avance = Math.max(avance, 0.72); freno = false; }   /* en vuelo, la avioneta sostiene el avance */
    /* la pendiente del terreno en la dirección de avance: las subidas cuestan, las bajadas empujan */
    /* la pendiente, del relieve y los puentes: el escalón del borde de una vía no es una subida (la altura sí pisa la vía) */
    const h0 = M.superficie(e.x, e.z, e.y, false).h, h1 = M.superficie(e.x + Math.sin(e.rumbo) * 2, e.z + Math.cos(e.rumbo) * 2, e.y, false).h, pend = limitar((h1 - h0) / 2, -0.4, 0.4);
    e.pendiente = pend;
    const tipo = this.vehiculo.tipo, k = this.avioneta ? 1 : this.vehiculo.id === 'ebike' && pend > 0 ? 1 : tipo === 'humano' || P.pie ? limitar(1 - 2 * pend, 0.72, 1.3) : limitar(1 - pend, 0.86, 1.24);
    /* por encima del máximo (al soltar «correr» o al pasar de una bajada al plano) el paso del motor baja suave hacia la meta
       con la misma rampa (A‑P9, motorcity #53, unido con el #56): ya no hace falta el rodeo vTope que tenía el juego */
    const vmax = P.velocidadMax * k;
    const n = this.pasoArcade({ x: e.x, z: e.z, velocidad: Math.max(0, e.velocidad), rumbo: e.rumbo }, { avance, giro, freno }, dt, { velocidadMax: vmax, pie: P.pie, manejo: P.manejo });
    e.giro = (n.rumbo - e.rumbo) / dt; e.freno = freno ? Math.min(1, e.freno + dt * 6) : Math.max(0, e.freno - dt * 4);
    /* el agua no se pisa (salvo por un puente, o volando en el jetpack o la avioneta) */
    const enAire = !e.enSuelo && e.y > M.superficie(n.x, n.z, e.y).h + 1.5;
    /* el agua: a pie se nada (pedido del autor del 30‑nov: «físicas del agua»); los vehículos no entran (salvo por un puente o volando en
       el jetpack o la avioneta), y nadie nada mar adentro ni fuera del valle */
    if (M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente && !((this.vehiculo.id === 'jetpack' || this.avioneta) && enAire)
      && (this.vehiculo.id !== 'foot' || !(M.puedeNadar && M.puedeNadar(n.x, n.z)))) { n.x = e.x; n.z = e.z; n.velocidad *= 0.3; e.chocando = 0.3; }
    /* la lancha no sale del agua: en la orilla se detiene (para bajarse, 🚶) */
    if (this.lancha && !(M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente)) { n.x = e.x; n.z = e.z; n.velocidad *= 0.2; e.chocando = 0.2; }
    /* los edificios empujan (se desliza contra la pared) */
    let [rx, rz] = M.resolver(n.x, n.z, this.radio, e.y);
    if (this.bloqueaMovimiento?.(e, { ...e, x: rx, z: rz }, this.radio)) {
      const paso = Math.hypot(rx - e.x, rz - e.z) || 0.2, dx = (rx - e.x) / paso, dz = (rz - e.z) / paso;
      /* desliza por el borde libre del carril sin atravesar jamás el volumen del vehículo */
      let libre = null;
      for (const [f, l] of [[0.45, -0.9], [0.45, 0.9], [0, -1], [0, 1]]) {
        const cx = e.x + (dx * f - dz * l) * paso, cz = e.z + (dz * f + dx * l) * paso;
        const [tx, tz] = M.resolver(cx, cz, this.radio, e.y);
        if ((!M.agua(tx, tz) || M.superficie(tx, tz, e.y).puente) && !this.bloqueaMovimiento(e, { ...e, x: tx, z: tz }, this.radio)) { libre = [tx, tz]; break; }
      }
      if (libre) { [rx, rz] = libre; n.velocidad *= 0.85; e.chocando = 0.15; }
      else { rx = e.x; rz = e.z; n.velocidad = 0; e.chocando = 0.25; }
    }
    if (Math.hypot(rx - n.x, rz - n.z) > 0.002) { n.velocidad *= 0.9; e.chocando = 0.25; }
    if (vPrev > 8.5 && e.chocando >= 0.24 && !this.avioneta && !this.lancha && !this.menosMovimiento) e.caida = Math.max(e.caida || 0, 0.85);
    e.x = rx; e.z = rz; e.velocidad = n.velocidad; e.rumbo = n.rumbo;
    e.chocando = Math.max(0, e.chocando - dt);
    /* lo vertical: suelo, salto con tiempo de coyote (0,12 s) y búfer (0,14 s), caída, jetpack y avioneta */
    let suelo = M.superficie(e.x, e.z, e.y).h;
    const enAgua = !!M.nivelAgua && M.agua(e.x, e.z) && !M.superficie(e.x, e.z, e.y).puente;
    if (this.lancha && (!enAgua || this.vehiculo.id !== 'foot')) this.lancha = false;
    if (this.avioneta && this.vehiculo.id !== 'foot') this.avioneta = false;
    if (this.avioneta && enAgua && e.y <= (M.nivelAgua(e.x, e.z) + 0.4)) this.avioneta = false;
    this.nadando = this.vehiculo.id === 'foot' && enAgua && !this.lancha && !this.avioneta;
    if (this.nadando) { const nivel = M.nivelAgua(e.x, e.z) - 0.35; if (suelo < nivel) suelo = nivel; e.y = Math.max(e.y, suelo - 0.05); }
    if (this.lancha) { const nivel = M.nivelAgua(e.x, e.z) + 0.12; if (suelo < nivel) suelo = nivel; e.y = Math.max(e.y, suelo - 0.05); }
    this._coyote = e.enSuelo ? 0.12 : Math.max(0, (this._coyote || 0) - dt);
    this._bufSalto = control.saltar ? 0.14 : Math.max(0, (this._bufSalto || 0) - dt);
    if (this._bufSalto > 0) {
      if ((e.enSuelo || this._coyote > 0) && !this.nadando && !this.avioneta) {
        e.vy = SALTO * (this.vehiculo.carrera.salto || 1);
        e.enSuelo = false; this._coyote = 0; this._bufSalto = 0;
        this._escY = 1.09; this.alSaltar?.();
      } else if (control.saltar && this.vehiculo.id === 'jetpack' && e.impulsos < 4) {
        e.vy = 7.5; e.impulsos++; this._bufSalto = 0;
        this._escY = 1.07; this.alSaltar?.();
      }
    }
    if (e.enSuelo) {
      if (suelo < e.y - 0.7) { e.enSuelo = false; e.vy = 0; }
      else e.y = suelo;
    }
    /* el jetpack vuela (pedido del autor del 30‑nov: «físicas del cielo»): sostener «saltar» empuja hacia arriba mientras haya
       combustible (6 s, que se recarga en el suelo), hasta 120 m sobre el suelo; al soltar, baja planeando */
    if (this.vehiculo.id === 'jetpack') {
      if (this.combustible === undefined) this.combustible = 6;
      if (e.enSuelo) this.combustible = Math.min(6, this.combustible + dt * 2);
      if (this.sosteniendo && this.combustible > 0 && !this.nadando && e.y < suelo + 120) {
        this.combustible = Math.max(0, this.combustible - dt);
        if (e.enSuelo) { e.enSuelo = false; e.vy = Math.max(e.vy, 2.5); }
        e.vy = Math.min(6, e.vy + 45 * dt);
      }
    }
    /* la avioneta (Ruta 4): mismo contrato de empuje (jugador.sosteniendo y jugador.combustible, hasta 12 s) y planeo suave */
    if (this.avioneta) {
      if (this.combustible === undefined) this.combustible = 12;
      if (e.enSuelo) this.combustible = Math.min(12, this.combustible + dt * 3);
      if (this.sosteniendo && this.combustible > 0 && e.y < suelo + 160) {
        this.combustible = Math.max(0, this.combustible - dt);
        if (e.enSuelo) { e.enSuelo = false; e.vy = Math.max(e.vy, 3.2); e.velocidad = Math.max(e.velocidad, 9); }
        e.vy = Math.min(7.5, e.vy + 34 * dt);
      }
    }
    /* el parapente (pedido del autor del 30‑nov: «volar por el cielo»), como en San Félix: a pie, al caer más de 8 m (saltar desde un
       mirador, un puente o el borde de la bajada) se abre el ala y se planea hacia adelante, bajando despacio, hasta el suelo o el agua */
    if (this.vehiculo.id === 'foot' && !e.enSuelo && !this.nadando && !this.parapente && !this.avioneta && e.vy < -2 && e.y - suelo > 8) { this.parapente = true; this.alAbrirAla?.(); }
    if (this.parapente && (e.enSuelo || this.vehiculo.id !== 'foot' || this.nadando || this.avioneta)) this.parapente = false;
    if (!e.enSuelo) {
      const g = this.avioneta && e.vy < 0 ? GRAVEDAD * 0.25 : this.vehiculo.id === 'jetpack' && e.vy < 0 ? GRAVEDAD * 0.45 : GRAVEDAD;
      e.vy -= g * dt;
      if (this.parapente) e.vy = Math.max(e.vy, -1.6);
      if (this.avioneta) e.vy = Math.max(e.vy, -1.5);
      e.y += e.vy * dt;
      if (e.y <= suelo) {
        const vyImp = e.vy;
        e.y = suelo; e.vy = 0; e.enSuelo = true; e.impulsos = 0; this._escY = 0.87;
        if (vyImp < -14 && !this.parapente && !this.avioneta && !this.nadando && !this.lancha && !this.menosMovimiento) e.caida = 1;
        this.alCaer?.(Math.abs(vyImp));
      }
    }
    e.fase += e.velocidad * dt; e.tiempo += dt;
  }
  /* la posición dibujada (interpolada entre los dos últimos pasos fijos) */
  dibujar(alfa, dt) {
    const a = this.prev, b = this.e, m = (u, v) => u + (v - u) * alfa;
    const x = m(a.x, b.x), y = m(a.y, b.y), z = m(a.z, b.z), r = a.rumbo + angDif(a.rumbo, b.rumbo) * alfa;
    const raiz = this.modelo.raiz;
    raiz.position.set(x, y, -z);
    const inclinado = this.vehiculo.id !== 'foot' && this.vehiculo.id !== 'jetpack';
    raiz.rotation.set(inclinado ? -Math.atan(b.pendiente) : 0, -r, inclinado ? limitar(b.giro * b.velocidad * 0.035, -0.38, 0.38) : 0);
    /* el ala del parapente: arriba del repartidor, mirando a donde va */
    if (this.parapente || this.ala) { const al = this.ala || (this.ala = crearAla(this.escena)); al.visible = !!this.parapente; if (al.visible) { al.position.set(x, y, -z); al.rotation.set(0, -r, limitar(-b.giro * 0.18, -0.28, 0.28)); } }
    /* la avioneta: fuselaje, alas y hélice que gira, alabea al girar y cabecea al subir o planear */
    if (this.avioneta || this.nave) {
      const nv = this.nave || (this.nave = crearAvioneta(this.escena));
      nv.visible = !!this.avioneta;
      if (nv.visible) {
        const pitch = this.menosMovimiento ? 0 : limitar(b.vy * 0.045, -0.25, 0.32);
        const bank = this.menosMovimiento ? 0 : limitar(-b.giro * 0.32, -0.45, 0.45);
        nv.position.set(x, y, -z);
        nv.rotation.set(pitch, -r, bank);
        if (nv.userData.helice) nv.userData.helice.rotation.z += (this.sosteniendo ? 34 : 16 + b.velocidad * 0.9) * (dt || 0.016);
        raiz.position.y = y + 0.42;
      }
    }
    /* la lancha: el casco bajo el repartidor, mecido por las olas */
    if (this.lancha || this.casco) { const c = this.casco || (this.casco = crearLancha(this.escena)); c.visible = !!this.lancha; if (c.visible) { const ola = Math.sin(b.tiempo * 2.1) * 0.06; c.position.set(x, y - 0.1 + ola, -z); c.rotation.set(Math.sin(b.tiempo * 1.7) * 0.03, -r, Math.sin(b.tiempo * 1.3) * 0.04); raiz.position.y = y + 0.25 + ola; } }
    /* nadando: acostado boca abajo sobre el agua, la cabeza adelante */
    if (this.nadando) { raiz.rotation.x = -1.35; raiz.position.y = y + 0.2; }
    if (this.menosMovimiento) { this._escY = 1; raiz.scale.set(1, 1, 1); }
    else {
      this._escY = 1 + ((this._escY ?? 1) - 1) * Math.exp(-Math.min(dt || 0.016, 0.05) * 14);
      const sy = this._escY, sxz = 1 / Math.sqrt(Math.max(0.7, sy));
      raiz.scale.set(sxz, sy, sxz);
    }
    this.modelo.posar({ rapidez: b.velocidad, fase: b.fase, tiempo: b.tiempo, enSuelo: b.enSuelo, frenando: b.freno > 0.3, freno: b.freno, giro: b.giro, caida: this.menosMovimiento ? 0 : (b.caida || 0), nadando: this.nadando, parapente: this.parapente, lancha: this.lancha, avioneta: this.avioneta, dt });
    return { x, y, z, rumbo: r };
  }
  /* para la cámara del motor: posición en la escena, rumbo (0 = −Z) y rapidez */
  objetivo(p) { return { pos: new THREE.Vector3(p.x, p.y, -p.z), rumbo: -p.rumbo, rapidez: this.e.velocidad }; }
}
