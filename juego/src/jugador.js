/* Run City · el repartidor en el mundo abierto de Orbe: camina, corre y rueda en los 17 vehículos de Run Scooter.
   - El movimiento es relativo a la cámara (empujar hacia arriba avanza hacia donde se mira) y usa el paso arcade del § 12
     (el pasoArcade del motor, fisica/arcade.js, que llega por parámetro; si la copia no lo trae, el provisional con la misma firma).
   - Las velocidades salen de contenido/run-city/vehiculos.json: a pie 3,5 m/s caminando y 7 corriendo; la bici a 11 m/s y
     los demás con su multiplicador de Run Scooter. Las subidas frenan a los de fuerza; la eléctrica no siente la subida.
   - Choca con los edificios (se desliza por la pared), no se mete al agua (salvo por los puentes) y salta.
   - Se cae (2‑dic, ruta 5): rodando, un choque de frente a más de 8 m/s o un aterrizaje duro lo tiran con el cuerpo suelto
     (caida.js) y el vehículo se desliza aparte; a pie, el aterrizaje duro es una voltereta. Se levanta solo en un par de segundos.
   - La avioneta (2‑dic, ruta 4): se toma en la pista de un aeropuerto (subirAvioneta) y vuela con el empuje y el planeo del
     jetpack (avioneta.js); 🚶 la deja en tierra o salta en parapente desde el aire.
   - Los vehículos con ruedas (3‑dic, el pedido del autor: «sin bandazos, con la física del mundo y los km/h reales») ruedan con
     dinamica.js: la velocidad máxima real, la potencia, el roce, el aire y la gravedad en las pendientes; el giro con el radio, el
     agarre y la inercia de cada uno; los de dos ruedas se inclinan hacia adentro de la curva y los carros apenas se balancean.
     La gravedad es la real (9,81 m/s²): en una cresta a buena velocidad se despega, los carros y las motos no saltan y la nariz
     sube en las subidas. A pie, el jetpack, la lancha y el parapente siguen con el paso arcade.
   Estado en coordenadas del mapa (x al este, z al norte); en la escena el norte es −Z. */
import { THREE } from './motor.js';
import { crearPersonaje } from '../../comun/modelos/personaje.js';
import { GRANDES } from '../../comun/modelos/vehiculos.js';
import { pasoArcade as pasoProvisional } from './provisional/arcade.js';
import { Caida } from './caida.js';
import { nuevaAvioneta, pasoAvioneta, crearAvioneta } from './avioneta.js';
import { perfilDinamico, pasoDinamico, poseDinamica } from './dinamica.js';

const angDif = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const RADIO = { foot: 0.35, jetpack: 0.4, quad: 0.38, inline: 0.38, skate: 0.42, long: 0.45, scooter: 0.45, uni: 0.4, euc: 0.4, bike: 0.55, ebike: 0.55, trike: 0.75, escooter: 0.45, moped: 0.6, moto: 0.65, auto: 1.05, camion: 1.25 };
/* la gravedad real (3‑dic; antes 30, tres veces la de la Tierra) y el salto a pie (unos 0,8 m de alto). El jetpack conserva su
   modelo de vuelo (empuje y planeo, con su gravedad de 30 y su salto de 8,5 m/s) */
export const GRAVEDAD = 9.81, SALTO = 3.9;
const G_JETPACK = 30, SALTO_JETPACK = 8.5;
/* el aterrizaje que tumba: 9,4 m/s contra el suelo (unos 4,5 m de caída libre) */
const IMPACTO_DURO = 9.4;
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

export class Jugador {
  constructor({ escena, mundo, vehiculos, vestuario, x = 1350, z = 1085, rumbo = 0, pasoArcade = null }) {
    Object.assign(this, { escena, mundo, vestuario });
    this.pasoArcade = pasoArcade || pasoProvisional;   /* el del motor (fisica/arcade.js) o el provisional, con la misma firma */
    this.catalogo = new Map(vehiculos.vehiculos.map(v => [v.id, v]));
    this.e = { x, z, y: mundo.superficie(x, z).h, vy: 0, rumbo, velocidad: 0, enSuelo: true, fase: 0, tiempo: 0, impulsos: 0, freno: 0, giro: 0, chocando: 0, pendiente: 0 };
    this.prev = { ...this.e };
    this.correr = false;
    this.cambiarVehiculo('foot');
  }
  get id() { return this.vehiculo.id; }
  get radio() { return RADIO[this.id]||.45; }
  cambiarVehiculo(id) {
    const antes = this.vehiculo ? this.vehiculo.id : null; queueMicrotask(() => { if (antes && antes !== this.id) this.alCambiarVehiculo?.(antes, this.id); });
    const v = this.catalogo.get(id) || this.catalogo.get('foot');
    if (this.modelo) this.escena.remove(this.modelo.raiz);
    this.vehiculo = v;
    this.modelo = crearPersonaje({ vestuario: this.vestuario, vehiculo: v.id });
    this.modelo.raiz.rotation.order = 'YXZ';
    this.escena.add(this.modelo.raiz);
    this.e.velocidad = Math.min(this.e.velocidad, this.perfil().velocidadMax);
    this.e.impulsos = 0; this.e.giro = 0; this._pose = null; this._hS = null;
  }
  vestir(vestuario) { this.vestuario = vestuario; this.cambiarVehiculo(this.vehiculo.id); }
  perfil() {
    const v = this.vehiculo, pie = v.id === 'foot' || v.id === 'jetpack';
    const vmax = pie ? (this.correr ? v.mundo_abierto.velocidad_m_s.correr ?? 7 : v.mundo_abierto.velocidad_m_s.caminar ?? 3.5) : v.mundo_abierto.velocidad_m_s;
    /* las mejoras de la racha: la brisa de cola (más velocidad) y la goma pegajosa (más agarre) */
    if (this.nadando) return { velocidadMax: (this.correr ? 2.4 : 1.7) * (this.extraVel || 1), pie: true, manejo: 2.4 };   /* nadando, más despacio */
    if (this.parapente) return { velocidadMax: 9 * (this.extraVel || 1), pie: true, manejo: 1.6 };   /* el parapente planea a 9 m/s */
    if (this.lancha) return { velocidadMax: (this.correr ? 16 : 12) * (this.extraVel || 1), pie: false, manejo: 1.3 };   /* la lancha, por el agua */
    const vuela = v.id === 'jetpack' && this.e && !this.e.enSuelo;   /* volando con el jetpack, más rápido */
    const D = this.dinamica();
    if (D) return { velocidadMax: D.vmax, pie: false, manejo: v.carrera.manejo * (this.extraManejo || 1), dinamica: D };
    return { velocidadMax: (typeof vmax === 'number' ? vmax : (this.correr ? 7 : 3.5)) * (this.extraVel || 1) * (vuela ? 1.8 : 1), pie, manejo: (pie ? 3.2 : v.carrera.manejo) * (this.extraManejo || 1) };
  }
  /* los parámetros de dinamica.js del vehículo (con las mejoras de la racha), o null si no rueda con ella (a pie, el jetpack,
     nadando, en la lancha o en el parapente) */
  dinamica() {
    if (this.nadando || this.parapente || this.lancha) return null;
    const k = this.vehiculo.id + '|' + (this.extraVel || 1) + '|' + (this.extraManejo || 1);
    if (this._dinK !== k) { this._dinK = k; this._din = perfilDinamico(this.vehiculo.id, this.extraVel || 1, this.extraManejo || 1); }
    return this._din;
  }
  /* rodando (y no en carro, camión, lancha ni avioneta): lo que se puede caer con el vehículo */
  _ruedas() { return this.id !== 'foot' && this.id !== 'jetpack' && !GRANDES.has(this.id); }
  _puedeCaer() { return !this.lancha && !this.nadando && !this.avioneta && !this.parapente && !GRANDES.has(this.id) && (this.puedeCaer ? this.puedeCaer() : true); }
  /* la caída (caida.js): el cuerpo sale con su impulso y el vehículo queda aparte, deslizándose y volteado */
  _caer(tipo) {
    const e = this.e, v = e.velocidad, fx = Math.sin(e.rumbo), fz = Math.cos(e.rumbo);
    const k = tipo === 'choque' ? -0.3 : tipo === 'aterrizaje' ? 0.75 : 0, adelante = tipo === 'voltereta' ? Math.max(2.5, v * 0.6) : v * k;
    this.caida = this.caida || new Caida(((e.x * 7 + e.z * 13) | 0) >>> 0 || 1);
    this.caida.iniciar({ x: e.x, y: e.y, z: e.z, vx: fx * adelante, vz: fz * adelante, vy: tipo === 'choque' ? 4.5 : tipo === 'aterrizaje' ? 2.5 : 1.5, rumbo: e.rumbo, alto: this.modelo.alturaCadera, tipo, menosMovimiento: this.menosMovimiento });
    const mv = this.modelo.vehiculo;
    if (mv) {
      mv.visible = false;
      const m = crearPersonaje({ vestuario: this.vestuario, vehiculo: this.id }); for (const h of m.vehiculo.parent.children) if (h !== m.vehiculo) h.visible = false;
      m.raiz.rotation.order = 'YXZ'; this.escena.add(m.raiz);
      this._suelto = { m, x: e.x, z: e.z, v: tipo === 'aterrizaje' ? v * 0.6 : 0, rumbo: e.rumbo, giro: 0, vuelco: 0, lado: (e.x * 3 + e.z) % 2 < 1 ? 1 : -1 };
    }
    e.velocidad = 0; e.vy = 0; this.caidas = (this.caidas || 0) + 1;
    this.alCaerse?.(tipo);
  }
  _pasoCaida(dt) {
    const C = this.caida, M = this.mundo, e = this.e, pie = this.id === 'foot';
    if (Math.hypot(e.x - C.x, e.z - C.z) > 3) { C.activa = false; this._finCaida(); return; }   /* lo movieron (el GPS, un viaje): la caída se acaba */
    const suelo = (x, z, y) => M.superficie(x, z, y).h;
    const choca = (x0, z0, x1, z1) => (!pie && M.agua(x1, z1) && !M.superficie(x1, z1, C.y).puente) ? [x0, z0] : M.resolver(x1, z1, 0.3, C.y - 0.2);
    C.paso(dt, suelo, choca);
    if (pie && C.fase === 'vuelo' && M.agua(C.x, C.z) && !M.superficie(C.x, C.z, C.y).puente) C.activa = false;   /* al agua: a nadar */
    const S = this._suelto;
    if (S) {
      S.v = Math.max(0, S.v - 9 * dt);
      const nx = S.x + Math.sin(S.rumbo) * S.v * dt, nz = S.z + Math.cos(S.rumbo) * S.v * dt, [rx, rz] = M.resolver(nx, nz, 0.4, M.superficie(S.x, S.z).h);
      if (!M.agua(rx, rz)) { S.x = rx; S.z = rz; } else S.v = 0;
      S.vuelco = Math.min(1, S.vuelco + dt * 3); S.giro += S.v * dt * 0.15 * S.lado;
    }
    e.x = C.x; e.z = C.z; e.y = suelo(C.x, C.z, C.y); e.velocidad = Math.hypot(C.vx, C.vz); e.vy = 0; e.enSuelo = true; e.tiempo += dt;
    if (!C.activa) this._finCaida();
  }
  _finCaida() {
    const S = this._suelto; this.e.velocidad = 0;
    if (S) { this.escena.remove(S.m.raiz); this._suelto = null; }
    if (this.modelo.vehiculo) this.modelo.vehiculo.visible = true;
    this.alLevantarse?.();
  }
  /* la avioneta: subir en la pista (rumbo: el de la pista), bajarse en tierra o saltar en parapente desde el aire */
  subirAvioneta(rumbo = null) {
    if (this.avioneta || this.lancha || this.nadando || this.parapente || !this.e.enSuelo || this.caida?.activa) return false;
    this._vehAntes = this.id; if (this.id !== 'foot') this.cambiarVehiculo('foot');
    this.avioneta = nuevaAvioneta(); this.parapente = false;
    Object.assign(this.e, { rumbo: rumbo ?? this.e.rumbo, velocidad: 0, vy: 0, enSuelo: true }); this.prev = { ...this.e };
    this.alAvioneta?.('subir'); return true;
  }
  bajarAvioneta() {
    const A = this.avioneta, e = this.e; if (!A) return null;
    if (!e.enSuelo) { this._dejarAvioneta(); e.vy = 3; e.velocidad = Math.min(e.velocidad, 9); this.alAvioneta?.('saltar'); return 'saltar'; }
    if (e.velocidad > 4) return null;
    this._dejarAvioneta();
    const lx = e.x + Math.cos(e.rumbo) * 3.2, lz = e.z - Math.sin(e.rumbo) * 3.2, [x, z] = this.mundo.resolver(lx, lz, this.radio, e.y);
    if (!this.mundo.agua(x, z)) { e.x = x; e.z = z; e.y = this.mundo.superficie(x, z, e.y + 1).h; }
    e.velocidad = 0; this.prev = { ...e };
    if (this._vehAntes && this._vehAntes !== 'foot' && this.catalogo.has(this._vehAntes)) this.cambiarVehiculo(this._vehAntes);
    this.alAvioneta?.('bajar'); return 'bajar';
  }
  _dejarAvioneta() { this.avioneta = null; if (this.avion) this.avion.visible = false; this.modelo.raiz.visible = true; }
  _pasoAvioneta(dt, control, yaw) {
    const M = this.mundo, e = this.e;
    const r = pasoAvioneta(this.avioneta, e, control, yaw, dt, M, !!this.sosteniendo);
    if (r === 'choco' || r === 'agua') {
      const x = e.x, y = e.y, z = e.z, bajo = this.avioneta.alto < 8; this._dejarAvioneta(); e.vy = r === 'choco' ? 4 : 0; e.enSuelo = false; e.velocidad = r === 'choco' ? 4 : 0;
      this.alAvioneta?.(r, { x, y, z });
      if (r === 'choco' && bajo && this._puedeCaer()) this._caer('voltereta');   /* cerca del suelo no alcanza a abrir el ala: rueda por el suelo */
    } else if (r) this.alAvioneta?.(r);
    e.tiempo += dt;
  }
  /* un paso fijo de física. control: { mx, my (palanca −1..1), correr, saltar (pulso), freno }; yaw: el giro de la cámara */
  paso(dt, control, yaw) {
    const e = this.e, M = this.mundo; this.prev = { ...e };
    if (this.caida?.activa) { this._pasoCaida(dt); return; }
    if (this.avioneta) { this._pasoAvioneta(dt, control, yaw); return; }
    const manejo = control.manejo || 'libre';
    this.correr = !!control.correr || (manejo === 'libre' && Math.hypot(control.mx, control.my) > 0.96);
    const P = this.perfil(), mag = Math.min(1, Math.hypot(control.mx, control.my));
    let avance = 0, giro = 0, freno = !!control.freno, err = null;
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
      avance = 1; err = 0;
    } else if (mag > 0.12) {
      const dx = -Math.sin(yaw) * control.my + Math.cos(yaw) * control.mx, dz = Math.cos(yaw) * control.my + Math.sin(yaw) * control.mx;
      const deseado = Math.atan2(dx, dz); err = angDif(e.rumbo, deseado);
      const tasa = (Math.PI / 2 / 0.5) * P.manejo * dt;
      giro = limitar(err / Math.max(1e-6, tasa), -1, 1);
      avance = control.auto ? 1 : mag;
      /* para dar la vuelta en ruedas se frena mientras gira (como en EnCicla); a pie se voltea de una */
      if (!P.pie && Math.abs(err) > 1.9 && e.velocidad > 2.5) { freno = true; }
    }
    if (this.frenarAuto) { freno = true; avance = 0; }
    if (this.parapente) { avance = Math.max(avance, 0.8); freno = false; }   /* el ala siempre va hacia adelante; la palanca gira */
    /* la pendiente del terreno en la dirección de avance: las subidas cuestan, las bajadas empujan */
    /* la pendiente, del relieve y los puentes: el escalón del borde de una vía no es una subida (la altura sí pisa la vía) */
    const D = P.dinamica, sx = Math.sin(e.rumbo), sz = Math.cos(e.rumbo);
    let n;
    if (D) {
      /* con ruedas: la pendiente entre los ejes (sin las vías, para que el borde de un andén no cuente como subida) y la
         dinámica de dinamica.js, con la gravedad en la pendiente, el radio, el agarre y la inercia del giro */
      const d = Math.max(0.6, D.base / 2), hF = M.superficie(e.x + sx * d, e.z + sz * d, e.y, false).h, hR = M.superficie(e.x - sx * d, e.z - sz * d, e.y, false).h;
      e.pendiente = e.enSuelo ? limitar((hF - hR) / (2 * d), -0.45, 0.45) : 0;
      const r = pasoDinamico({ x: e.x, z: e.z, v: e.velocidad, rumbo: e.rumbo, w: e.giro || 0 }, { avance, freno, giro, err: err ?? undefined, pend: e.pendiente }, dt, D);
      n = { x: r.x, z: r.z, velocidad: r.v, rumbo: r.rumbo }; e.giro = r.w; e.acel = r.a; e.empuja = r.u > 0.03;
    } else {
      const h0 = M.superficie(e.x, e.z, e.y, false).h, h1 = M.superficie(e.x + sx * 2, e.z + sz * 2, e.y, false).h, pend = limitar((h1 - h0) / 2, -0.4, 0.4);
      e.pendiente = pend;
      const k = P.pie ? limitar(1 - 2 * pend, 0.72, 1.3) : limitar(1 - pend, 0.86, 1.24);
      /* por encima del máximo (al soltar «correr» o al pasar de una bajada al plano) el paso del motor baja suave hacia la meta
         con la misma rampa (A‑P9, motorcity #53, unido con el #56): ya no hace falta el rodeo vTope que tenía el juego */
      n = this.pasoArcade({ x: e.x, z: e.z, velocidad: Math.max(0, e.velocidad), rumbo: e.rumbo }, { avance, giro, freno }, dt, { velocidadMax: P.velocidadMax * k, pie: P.pie, manejo: P.manejo });
      e.giro = (n.rumbo - e.rumbo) / dt; e.acel = (n.velocidad - e.velocidad) / dt; e.empuja = avance > 0 && !freno;
    }
    e.freno = freno ? Math.min(1, e.freno + dt * 6) : Math.max(0, e.freno - dt * 4);
    /* el agua no se pisa (salvo por un puente, o volando en el jetpack) */
    const enAire = !e.enSuelo && e.y > M.superficie(n.x, n.z, e.y).h + 1.5;
    /* el agua: a pie se nada (pedido del autor del 30‑nov: «físicas del agua»); los vehículos no entran (salvo por un puente o volando en
       el jetpack), y nadie nada mar adentro ni fuera del valle */
    if (M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente && !(this.vehiculo.id === 'jetpack' && enAire)
      && (this.vehiculo.id !== 'foot' || !(M.puedeNadar && M.puedeNadar(n.x, n.z)))) { n.x = e.x; n.z = e.z; n.velocidad *= 0.3; e.chocando = 0.3; }
    /* la lancha no sale del agua: en la orilla se detiene (para bajarse, 🚶) */
    if (this.lancha && !(M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente)) { n.x = e.x; n.z = e.z; n.velocidad *= 0.2; e.chocando = 0.2; }
    /* los edificios empujan (se desliza contra la pared) */
    let [rx, rz] = M.resolver(n.x, n.z, this.radio, e.y);
    /* de frente contra la pared a más de 15 km/h: se cae, como el ciclista o el patinador de verdad (la pared le quita más de 4 m/s
       de frente; rozarla de lado no lo tumba). Con las velocidades arcade de antes el umbral era de 25 km/h, pero con las reales
       (3‑dic) la bici va a 30 como mucho y el scooter a 20: con aquel umbral casi nadie se caía */
    if (this._ruedas() && e.velocidad > 4.2 && Math.hypot(rx - n.x, rz - n.z) / dt > 4 && this._puedeCaer()) { this._caer('choque'); return; }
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
      else { rx = e.x; rz = e.z; n.velocidad = 0; e.giro *= 0.5; e.chocando = 0.25; }
    }
    if (Math.hypot(rx - n.x, rz - n.z) > 0.002) { n.velocidad *= 0.9; e.chocando = 0.25; }
    e.x = rx; e.z = rz; e.velocidad = n.velocidad; e.rumbo = n.rumbo;
    e.chocando = Math.max(0, e.chocando - dt);
    /* lo vertical: suelo, salto con tiempo de coyote (0,12 s) y búfer (0,14 s), caída y jetpack (4 impulsos) */
    let suelo = M.superficie(e.x, e.z, e.y).h;
    /* con ruedas, la velocidad vertical del terreno bajo las llantas (sin las vías ni los andenes: un escalón no lanza a nadie) */
    let vyT = 0;
    if (D) {
      const hS = M.superficie(e.x, e.z, e.y, false).h, salto = this._hS && Math.hypot(e.x - this._hS.x, e.z - this._hS.z) < 3;
      vyT = salto ? limitar((hS - this._hS.h) / dt, -(e.velocidad * 0.5 + 0.5), e.velocidad * 0.5 + 0.5) : 0;
      this._hS = { x: e.x, z: e.z, h: hS };
    }
    const enAgua = !!M.nivelAgua && M.agua(e.x, e.z) && !M.superficie(e.x, e.z, e.y).puente;
    if (this.lancha && (!enAgua || this.vehiculo.id !== 'foot')) this.lancha = false;
    this.nadando = this.vehiculo.id === 'foot' && enAgua && !this.lancha;
    if (this.nadando) { const nivel = M.nivelAgua(e.x, e.z) - 0.35; if (suelo < nivel) suelo = nivel; e.y = Math.max(e.y, suelo - 0.05); }
    if (this.lancha) { const nivel = M.nivelAgua(e.x, e.z) + 0.12; if (suelo < nivel) suelo = nivel; e.y = Math.max(e.y, suelo - 0.05); }
    this._coyote = e.enSuelo ? 0.12 : Math.max(0, (this._coyote || 0) - dt);
    this._bufSalto = control.saltar ? 0.14 : Math.max(0, (this._bufSalto || 0) - dt);
    const vSalto = D ? D.salto : this.vehiculo.id === 'jetpack' ? SALTO_JETPACK : SALTO * (this.vehiculo.carrera.salto || 1);
    if (this._bufSalto > 0 && vSalto > 0) {
      if ((e.enSuelo || this._coyote > 0) && !this.nadando) {
        e.vy = (e.enSuelo ? vyT : 0) + vSalto;
        e.enSuelo = false; this._coyote = 0; this._bufSalto = 0; this._aire = 0;
        this._escY = 1.09; this.alSaltar?.();
      } else if (control.saltar && this.vehiculo.id === 'jetpack' && e.impulsos < 4) {
        e.vy = 7.5; e.impulsos++; this._bufSalto = 0;
        this._escY = 1.07; this.alSaltar?.();
      }
    }
    if (e.enSuelo) {
      /* con ruedas, en una cresta: si para seguir el terreno haría falta bajar más rápido que la gravedad, se despega con la
         velocidad vertical que traía (en la loma a buena velocidad se vuela un poco, como en la calle) */
      if (D && e.velocidad > 4 && (vyT - e.vy) / dt < -GRAVEDAD * 1.05 && suelo < e.y - 0.03) { e.enSuelo = false; this._aire = 0; }
      else if (suelo < e.y - 0.7) { e.enSuelo = false; e.vy = D ? e.vy : 0; this._aire = 0; }
      else { e.y = suelo; e.vy = D ? vyT : 0; }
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
    /* el parapente (pedido del autor del 30‑nov: «volar por el cielo»), como en San Félix: a pie, al caer más de 8 m (saltar desde un
       mirador, un puente o el borde de la bajada) se abre el ala y se planea hacia adelante, bajando despacio, hasta el suelo o el agua */
    if (this.vehiculo.id === 'foot' && !e.enSuelo && !this.nadando && !this.parapente && e.vy < -2 && e.y - suelo > 8) { this.parapente = true; this.alAbrirAla?.(); }
    if (this.parapente && (e.enSuelo || this.vehiculo.id !== 'foot' || this.nadando)) this.parapente = false;
    if (!e.enSuelo) {
      const jet = this.vehiculo.id === 'jetpack', g = jet ? (e.vy < 0 ? G_JETPACK * 0.45 : G_JETPACK) : GRAVEDAD;
      e.vy -= g * dt; if (this.parapente) e.vy = Math.max(e.vy, -1.6); e.y += e.vy * dt; this._aire = (this._aire || 0) + dt;
      if (e.y <= suelo) {
        /* contra el suelo: lo que cuenta es la velocidad relativa al terreno (caer sobre una bajada que va con uno es suave) */
        const vImpacto = e.vy - vyT, sentido = this._aire > 0.25 || vImpacto < -3;
        e.y = suelo; e.vy = D ? vyT : 0; e.enSuelo = true; e.impulsos = 0;
        if (sentido) { this._escY = D ? 0.93 : 0.87; this.alCaer?.(); }
        /* el aterrizaje duro (más de 9,4 m/s, unos 4,5 m de caída libre): rodando se cae; a pie, una voltereta (el jetpack frena solo) */
        if (vImpacto < -IMPACTO_DURO && !jet && this._puedeCaer()) { this._caer(this._ruedas() ? 'aterrizaje' : 'voltereta'); return; }
      }
    }
    /* la fase de las ruedas (y de los pedales del monociclo, que van fijos a la rueda) es la distancia; la de los pedales de la
       bici, solo mientras pedalea: en bajada, frenando o dejándose ir, los pies quietos */
    e.fase += e.velocidad * dt; if (e.empuja) e.fasePedal = (e.fasePedal || 0) + e.velocidad * dt; e.tiempo += dt;
  }
  /* la posición dibujada (interpolada entre los dos últimos pasos fijos) */
  dibujar(alfa, dt) {
    const a = this.prev, b = this.e, m = (u, v) => u + (v - u) * alfa;
    /* en la caída: el cuerpo suelto (la cadera en el origen del modelo) y el vehículo aparte, deslizándose y volteado */
    if (this.caida?.activa) {
      const P = this.caida.pose(alfa), raiz = this.modelo.raiz;
      raiz.visible = true; raiz.position.set(P.x, P.y, -P.z); raiz.rotation.set(-P.cab, -P.rumbo, P.alabeo); raiz.scale.set(1, 1, 1);
      this.modelo.posar({ suelto: P.suelto, dt });
      const S = this._suelto;
      if (S) { const v = S.vuelco * S.vuelco * (3 - 2 * S.vuelco); S.m.raiz.position.set(S.x, this.mundo.superficie(S.x, S.z).h + 0.18 * v, -S.z); S.m.raiz.rotation.set(0, -S.rumbo + S.giro, S.lado * 1.3 * v); }
      if (this.ala) this.ala.visible = false;
      return { x: P.x, y: b.y, z: P.z, rumbo: P.rumbo };
    }
    const x = m(a.x, b.x), y = m(a.y, b.y), z = m(a.z, b.z), r = a.rumbo + angDif(a.rumbo, b.rumbo) * alfa;
    const raiz = this.modelo.raiz;
    raiz.position.set(x, y, -z);
    /* la avioneta: el modelo con su cabeceo, su alabeo y la hélice; el repartidor va adentro */
    raiz.visible = !this.avioneta;
    if (this.avioneta || this.avion) {
      const av = this.avion || (this.avion = crearAvioneta(this.escena)), A = this.avioneta; av.visible = !!A;
      if (A) { av.rotation.order = 'YXZ'; av.position.set(x, y, -z); av.rotation.set(A.cabeceo, -r, A.alabeo); av.userData.helice.rotation.z = A.helice; }
    }
    /* con ruedas: la nariz sigue la pendiente (arriba al subir), los de dos ruedas se inclinan hacia adentro de la curva y los
       carros se balancean apenas hacia afuera y cabecean al frenar (dinamica.js). En el aire, la nariz sigue el arco */
    const D = this.dinamica();
    if (D) {
      const q = this._pose || (this._pose = { alabeo: 0, cabeceo: 0 });
      poseDinamica(q, D, { v: b.velocidad, w: b.enSuelo ? b.giro : 0, a: b.enSuelo ? b.acel || 0 : 0, pend: b.enSuelo ? b.pendiente : limitar(b.vy / Math.max(4, b.velocidad), -0.45, 0.45) * 0.6 }, Math.min(dt || 0.016, 0.05), this.menosMovimiento);
      raiz.rotation.set(q.cabeceo, -r, q.alabeo);
    } else raiz.rotation.set(0, -r, 0);
    /* el ala del parapente: arriba del repartidor, mirando a donde va */
    if (this.parapente || this.ala) { const a = this.ala || (this.ala = crearAla(this.escena)); a.visible = !!this.parapente; if (a.visible) { a.position.set(x, y, -z); a.rotation.set(0, -r, 0); } }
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
    const libreRueda = this.id === 'bike' || this.id === 'trike' || this.id === 'ebike';
    this.modelo.posar({ rapidez: b.velocidad, fase: libreRueda ? b.fasePedal || 0 : b.fase, tiempo: b.tiempo, enSuelo: b.enSuelo, frenando: b.freno > 0.3, freno: b.freno, empujando: b.empuja !== false, dt });
    return { x, y, z, rumbo: r };
  }
  /* para la cámara del motor: posición en la escena, rumbo (0 = −Z) y rapidez */
  objetivo(p) { return { pos: new THREE.Vector3(p.x, p.y, -p.z), rumbo: -p.rumbo, rapidez: this.e.velocidad }; }
}
