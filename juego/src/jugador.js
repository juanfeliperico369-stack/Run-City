/* Run City · el repartidor en el mundo abierto de Orbe: camina, corre y rueda en los 17 vehículos de Run Scooter.
   - El movimiento es relativo a la cámara (empujar hacia arriba avanza hacia donde se mira) y usa el paso arcade del § 12
     (el pasoArcade del motor, fisica/arcade.js, que llega por parámetro; si la copia no lo trae, el provisional con la misma firma).
   - Las velocidades salen de contenido/run-city/vehiculos.json: a pie 3,5 m/s caminando y 7 corriendo; la bici a 11 m/s y
     los demás con su multiplicador de Run Scooter. Las subidas frenan a los de fuerza; la eléctrica no siente la subida.
   - Choca con los edificios (se desliza por la pared), no se mete al agua (salvo por los puentes) y salta.
   - Los vehículos con ruedas (3‑dic, el pedido del autor: «sin bandazos, con la física del mundo y los km/h reales») ruedan con
     dinamica.js: la velocidad máxima real, la potencia, el roce, el aire y la gravedad en las pendientes; el giro con el radio, el
     agarre y la inercia de cada uno; los de dos ruedas se inclinan hacia adentro de la curva y los carros apenas se balancean.
     La gravedad es la real (9,81 m/s²): en una cresta a buena velocidad se despega, los carros y las motos no saltan y la nariz
     sube en las subidas. A pie, el jetpack, la lancha y el parapente siguen con el paso arcade.
   Estado en coordenadas del mapa (x al este, z al norte); en la escena el norte es −Z. */
import { THREE } from './motor.js';
import { crearPersonaje } from '../../comun/modelos/personaje.js';
import { pasoArcade as pasoProvisional } from './provisional/arcade.js';
import { perfilDinamico, pasoDinamico, poseDinamica } from './dinamica.js';
import { BiciJugador, BICIS_PEDALEO } from './bici-jugador.js';

const angDif = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const RADIO = { foot: 0.35, jetpack: 0.4, quad: 0.38, inline: 0.38, skate: 0.42, long: 0.45, scooter: 0.45, uni: 0.4, euc: 0.4, bike: 0.55, ebike: 0.55, trike: 0.75, escooter: 0.45, moped: 0.6, moto: 0.65, auto: 1.05, camion: 1.25 };
/* la gravedad real (3‑dic; antes 30, tres veces la de la Tierra) y el salto a pie (unos 0,8 m de alto). El jetpack, la avioneta
   y el parapente conservan su modelo de vuelo (empuje y planeo, con la gravedad de 30 y el salto de 8,5 m/s del jetpack) */
export const GRAVEDAD = 9.81, SALTO = 3.9;
const G_VUELO = 30, SALTO_JETPACK = 8.5;
/* el aterrizaje que tumba: 9,4 m/s contra el suelo (unos 4,5 m de caída libre) */
const IMPACTO_DURO = 9.4;
/* el barranco: la pendiente (tan θ) desde la que se pierde el pie, y el golpe (m/s) que tumba al rodar por la ladera */
export const PENDIENTE_BARRANCO = Object.freeze({ pie: 1.0, ruedas: 0.75 });
const IMPACTO_LADERA = 4.5;
/* los 4 vehículos acuáticos (F4 / R13: agua y Guatapé, sin tocar el catálogo de 17 vehículos terrestres):
   lancha ligera EMSAY, moto de agua, kayak de travesía y bote de pedales zócalo */
export const ACUATICOS = Object.freeze({
  lancha:    { vel: 16,   paseo: 12,   manejo: 1.3,  nombre: 'Lancha ligera EMSAY' },
  moto_agua: { vel: 20,   paseo: 14.5, manejo: 1.85, nombre: 'Moto de agua del embalse' },
  kayak:     { vel: 11.5, paseo: 8.5,  manejo: 1.65, nombre: 'Kayak de travesía' },
  pedales:   { vel: 8.5,  paseo: 6.5,  manejo: 1.25, nombre: 'Bote de pedales zócalo' }
});
function crearAcuatico(escena, tipo = 'lancha') {
  const g = new THREE.Group();
  const blanco = new THREE.MeshLambertMaterial({ color: '#f4f1e8' }), azul = new THREE.MeshLambertMaterial({ color: '#1f6fa8' });
  const coral = new THREE.MeshLambertMaterial({ color: '#e76f51' }), teal = new THREE.MeshLambertMaterial({ color: '#0e6378' });
  const mostaza = new THREE.MeshLambertMaterial({ color: '#e9b949' }), gris = new THREE.MeshLambertMaterial({ color: '#5b6168' });
  const verde = new THREE.MeshLambertMaterial({ color: '#2a9d8f' });
  if (tipo === 'moto_agua') {
    const casco = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 2.7), coral); casco.position.set(0, 0.14, 0.15); g.add(casco);
    const quilla = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 2.8), blanco); quilla.position.set(0, -0.05, 0.1); g.add(quilla);
    const proa = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.56, 1.0, 3, 1), teal); proa.rotation.set(-Math.PI / 2, Math.PI / 6, 0); proa.scale.set(1, 1, 0.46); proa.position.set(0, 0.15, -1.65); g.add(proa);
    const sillin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 1.3), gris); sillin.position.set(0, 0.48, 0.35); g.add(sillin);
    const manubrio = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.1, 0.14), gris); manubrio.position.set(0, 0.88, -0.58); g.add(manubrio);
    const columna = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.28), teal); columna.position.set(0, 0.62, -0.62); g.add(columna);
  } else if (tipo === 'kayak') {
    const casco = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.34, 3.2), mostaza); casco.position.set(0, 0.08, 0.0); g.add(casco);
    const franja = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 3.1), teal); franja.position.set(0, 0.16, 0.0); g.add(franja);
    const proa = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.42, 1.15, 3, 1), mostaza); proa.rotation.set(-Math.PI / 2, Math.PI / 6, 0); proa.scale.set(1, 1, 0.45); proa.position.set(0, 0.09, -2.12); g.add(proa);
    const popa = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.42, 1.0, 3, 1), mostaza); popa.rotation.set(Math.PI / 2, Math.PI / 6, 0); popa.scale.set(1, 1, 0.45); popa.position.set(0, 0.09, 2.05); g.add(popa);
    const pala = new THREE.Group(); pala.position.set(0, 0.94, -0.28);
    pala.add(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 0.06), gris));
    for (const sx of [-1.18, 1.18]) { const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.05), coral); hoja.position.set(sx, 0, 0); pala.add(hoja); }
    g.add(pala); g.userData.pala = pala;
  } else if (tipo === 'pedales') {
    for (const sx of [-0.72, 0.72]) { const flo = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 3.3), verde); flo.position.set(sx, 0.08, 0.15); g.add(flo); }
    const cubierta = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.18, 2.6), blanco); cubierta.position.set(0, 0.34, 0.15); g.add(cubierta);
    const zocalo = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.12, 2.62), coral); zocalo.position.set(0, 0.25, 0.15); g.add(zocalo);
    const banco = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 0.55), mostaza); banco.position.set(0, 0.55, 0.82); g.add(banco);
    for (const sx of [-0.9, 0.9]) for (const sz of [-0.85, 1.15]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.02, 0.08), gris); p.position.set(sx, 1.4, sz); g.add(p); }
    const toldo = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 2.3), blanco); toldo.position.set(0, 2.44, 0.15); g.add(toldo);
    const cenefa = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.14, 2.34), teal); cenefa.position.set(0, 2.38, 0.15); g.add(cenefa);
    const rueda = new THREE.Group(); rueda.position.set(0, 0.15, 1.85);
    for (let k = 0; k < 4; k++) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 0.08), coral); a.rotation.x = k * Math.PI / 4; rueda.add(a); }
    g.add(rueda); g.userData.rueda = rueda;
  } else {
    const casco = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 3.6), blanco); casco.position.set(0, 0.1, 0.3); g.add(casco);
    const franja = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.14, 3.64), azul); franja.position.set(0, 0.22, 0.3); g.add(franja);
    const proa = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.9, 1.4, 3, 1), blanco); proa.rotation.set(-Math.PI / 2, Math.PI / 6, 0); proa.scale.set(1, 1, 0.42); proa.position.set(0, 0.12, -2.1); g.add(proa);
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.5), gris); asiento.position.set(0, 0.45, 1.3); g.add(asiento);
    const motor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.4), gris); motor.position.set(0, 0.35, 2.25); g.add(motor);
  }
  g.visible = false; escena.add(g); return g;
}
/* luz delantera LED (implemento de seguridad F4): cono cálido translúcido que ilumina al frente de noche o con llovizna */
function crearFaroLed(escena) {
  const g = new THREE.Group();
  const lente = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: '#fff6c2' }));
  lente.position.set(0, 1.05, -0.55); g.add(lente);
  const haz = new THREE.Mesh(new THREE.ConeGeometry(1.45, 6.2, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
  haz.rotation.x = Math.PI / 2; haz.position.set(0, 0.68, -3.65); g.add(haz);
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
  constructor({ escena, mundo, vehiculos, vestuario, x = 1350, z = 1085, rumbo = 0, pasoArcade = null, choquePared = null, seguridadSuelo = null }) {
    Object.assign(this, { escena, mundo, vestuario });
    this.pasoArcade = pasoArcade || pasoProvisional;   /* el del motor (fisica/arcade.js) o el provisional, con la misma firma */
    /* el choque que desliza del motor 5.8.0 (A‑P3, fisica/arcade.js). Si la copia del motor no lo trae, el choque de antes */
    this.choquePared = choquePared;
    /* la red de seguridad del suelo (motor 5.9.0): el muro de pendiente y el último punto seguro de la vía */
    this.seguridadSuelo = seguridadSuelo; this.puntoSeguro = seguridadSuelo ? new seguridadSuelo.PuntoSeguro() : null;
    this.catalogo = new Map(vehiculos.vehiculos.map(v => [v.id, v]));
    this.e = { x, z, y: mundo.superficie(x, z).h, vy: 0, rumbo, velocidad: 0, enSuelo: true, fase: 0, tiempo: 0, impulsos: 0, freno: 0, giro: 0, chocando: 0, roce: 0, pendiente: 0, caida: 0 };
    this.prev = { ...this.e };
    this.correr = false;
    this.tipoAcuatico = 'lancha';
    this.seguridad = new Set();
    this.habilidades = new Set();
    this.cambiarVehiculo('foot');
  }
  get id() { return this.vehiculo.id; }
  get radio() { return this.avioneta ? 1.35 : RADIO[this.id] || .45; }
  elegirAcuatico(tipo) { if (ACUATICOS[tipo]) this.tipoAcuatico = tipo; }
  vestuarioEfectivo() {
    return {
      ...(this.vestuario || {}),
      cascoCertificado: !!this.seguridad?.has('casco_pro'),
      chalecoReflectivo: !!this.seguridad?.has('chaleco_reflectivo'),
      luzLed: !!this.seguridad?.has('luz_led')
    };
  }
  aplicarSeguridad(lista = []) {
    const antes = [...(this.seguridad || [])].sort().join(',');
    this.seguridad = new Set(Array.isArray(lista) ? lista : []);
    const ahora = [...this.seguridad].sort().join(',');
    if (this.modelo && antes !== ahora) this.cambiarVehiculo(this.id);
  }
  aplicarHabilidades(lista = []) { this.habilidades = new Set(Array.isArray(lista) ? lista : []); }
  cambiarVehiculo(id) {
    const antes = this.vehiculo ? this.vehiculo.id : null; queueMicrotask(() => { if (antes && antes !== this.id) this.alCambiarVehiculo?.(antes, this.id); });
    const v = this.catalogo.get(id) || this.catalogo.get('foot');
    if (this.modelo) this.escena.remove(this.modelo.raiz);
    if (v.id !== 'foot') { this.avioneta = false; this.lancha = false; this.parapente = false; }
    this.vehiculo = v;
    this.modelo = crearPersonaje({ vestuario: this.vestuarioEfectivo(), vehiculo: v.id });
    this.modelo.raiz.rotation.order = 'YXZ';
    this.escena.add(this.modelo.raiz);
    this.e.velocidad = Math.min(this.e.velocidad, this.perfil().velocidadMax);
    this.e.impulsos = 0; this.e.giro = 0; this._pose = null; this._hS = null;
    /* N2: la bici de pedal lleva el pedaleo de comun/bici/pedaleo.js (bici-jugador.js); la habilidad se queda al cambiar */
    if (BICIS_PEDALEO.has(v.id)) { if (!this.biciJ) this.biciJ = new BiciJugador({ hab: this.habBici || 0, caidas: !this.menosMovimiento }); else this.biciJ.bici.reiniciar(); }
  }
  /* la bici de pedal está activa (rodando por el mundo, no en el agua ni volando) */
  get biciActiva() { return !!this.biciJ && BICIS_PEDALEO.has(this.vehiculo.id) && !this.nadando && !this.lancha && !this.avioneta && !this.parapente; }
  vestir(vestuario) { this.vestuario = vestuario; this.cambiarVehiculo(this.vehiculo.id); }
  perfil() {
    const v = this.vehiculo, pie = v.id === 'foot' || v.id === 'jetpack';
    const vmax = pie ? (this.correr ? v.mundo_abierto.velocidad_m_s.correr ?? 7 : v.mundo_abierto.velocidad_m_s.caminar ?? 3.5) : v.mundo_abierto.velocidad_m_s;
    /* las mejoras de la racha: la brisa de cola (más velocidad) y la goma pegajosa (más agarre) */
    if (this.avioneta) return { velocidadMax: (this.correr ? 24 : 18) * (this.extraVel || 1), pie: false, manejo: 1.05 };   /* la avioneta postal, por el cielo */
    if (this.nadando) return { velocidadMax: (this.correr ? 2.4 : 1.7) * (this.extraVel || 1), pie: true, manejo: 2.4 };   /* nadando, más despacio */
    if (this.parapente) return { velocidadMax: 9 * (this.extraVel || 1), pie: true, manejo: 1.6 };   /* el parapente planea a 9 m/s */
    if (this.lancha) { const aq = ACUATICOS[this.tipoAcuatico] || ACUATICOS.lancha; return { velocidadMax: (this.correr ? aq.vel : aq.paseo) * (this.extraVel || 1), pie: false, manejo: aq.manejo }; }   /* flota acuática (F4) */
    const vuela = v.id === 'jetpack' && this.e && !this.e.enSuelo;   /* volando con el jetpack, más rápido */
    const agarreLed = this.lluvia && this.seguridad?.has('luz_led') ? 1.12 : 1;
    const giroPati = this.habilidades?.has('derrape') ? 1.2 : 1;
    const alientoTito = this.habilidades?.has('pulmon') && (pie || v.tipo === 'humano') ? 1.1 : 1;
    const D = this.dinamica();
    if (D) return { velocidadMax: D.vmax, pie: false, manejo: v.carrera.manejo * (this.extraManejo || 1) * agarreLed * giroPati, dinamica: D };
    return { velocidadMax: (typeof vmax === 'number' ? vmax : (this.correr ? 7 : 3.5)) * (this.extraVel || 1) * (vuela ? 1.8 : 1) * alientoTito, pie, manejo: (pie ? 3.2 : v.carrera.manejo) * (this.extraManejo || 1) * agarreLed * giroPati };
  }
  /* los parámetros de dinamica.js del vehículo (con las mejoras de la racha), o null si no rueda con ella (a pie, el jetpack,
     nadando, en la lancha o en el parapente) */
  dinamica() {
    if (this.nadando || this.parapente || this.lancha || this.avioneta) return null;
    /* el pulmón de la racha (+10 %) también vale para los de fuerza humana con la física real */
    const vel = (this.extraVel || 1) * (this.habilidades?.has('pulmon') && this.vehiculo.tipo === 'humano' ? 1.1 : 1);
    const k = this.vehiculo.id + '|' + vel + '|' + (this.extraManejo || 1);
    if (this._dinK !== k) { this._dinK = k; this._din = perfilDinamico(this.vehiculo.id, vel, this.extraManejo || 1); }
    /* las carreras (modos/carreras.js) ponen aquí el carro de carreras con su manejo de cada paso */
    return this.ajusteDinamica && this._din ? this.ajusteDinamica(this._din) : this._din;
  }
  /* un paso fijo de física. control: { mx, my (palanca −1..1), correr, saltar (pulso), freno }; yaw: el giro de la cámara */
  paso(dt, control, yaw) {
    const e = this.e, M = this.mundo; this.prev = { ...e };
    const vPrev = e.velocidad;
    e.caida = Math.max(0, (e.caida || 0) - dt * 1.55);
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
    if (this.avioneta && !e.enSuelo) { avance = Math.max(avance, 0.72); freno = false; }   /* en vuelo, la avioneta sostiene el avance */
    /* la pendiente del terreno en la dirección de avance: las subidas cuestan, las bajadas empujan */
    /* la pendiente, del relieve y los puentes: el escalón del borde de una vía no es una subida (la altura sí pisa la vía) */
    let D = P.dinamica; const sx = Math.sin(e.rumbo), sz = Math.cos(e.rumbo);
    /* N2: la bici de pedal: los toques, el pedaleo sostenido, el salto de conejo, el caballito, el derrape y la caída suave */
    let biciR = null;
    if (D && this.biciActiva) {
      biciR = this.biciJ.antes({ toques: control.pedal || 0, avance, freno, saltar: !!(this.sosteniendo || control.saltar), err: err ?? undefined, giro, arcade: !!this.biciArcade, pos: { x: e.x, z: e.z } }, D, e.velocidad, dt);
      D = biciR.D; avance = biciR.avance; freno = biciR.freno; giro = biciR.giro; err = Number.isFinite(biciR.err) ? biciR.err : null;
      for (const ev of biciR.eventos) this.alBici?.(ev);
    }
    let n, vTope = P.velocidadMax;   /* la máxima de este paso, con la pendiente en el arcade (la usa el choque que desliza) */
    if (D) {
      /* con ruedas: la pendiente entre los ejes (sin las vías, para que el borde de un andén no cuente como subida) y la
         dinámica de dinamica.js, con la gravedad en la pendiente, el radio, el agarre y la inercia del giro */
      const d = Math.max(0.6, D.base / 2), hF = M.superficie(e.x + sx * d, e.z + sz * d, e.y, false).h, hR = M.superficie(e.x - sx * d, e.z - sz * d, e.y, false).h;
      e.pendiente = e.enSuelo ? limitar((hF - hR) / (2 * d), -0.45, 0.45) : 0;
      const r = pasoDinamico({ x: e.x, z: e.z, v: e.velocidad, rumbo: e.rumbo, w: e.giro || 0 }, { avance, freno, giro, err: err ?? undefined, pend: e.pendiente }, dt, D);
      n = { x: r.x, z: r.z, velocidad: r.v, rumbo: r.rumbo }; e.giro = r.w; e.acel = r.a; e.empuja = r.u > 0.03;
    } else {
      const h0 = M.superficie(e.x, e.z, e.y, false).h, h1 = M.superficie(e.x + Math.sin(e.rumbo) * 2, e.z + Math.cos(e.rumbo) * 2, e.y, false).h, pend = limitar((h1 - h0) / 2, -0.4, 0.4);
      e.pendiente = pend;
      const tipo = this.vehiculo.tipo, k = this.avioneta ? 1 : this.vehiculo.id === 'ebike' && pend > 0 ? 1 : tipo === 'humano' || P.pie ? limitar(1 - 2 * pend, 0.72, 1.3) : limitar(1 - pend, 0.86, 1.24);
      /* por encima del máximo (al soltar «correr» o al pasar de una bajada al plano) el paso del motor baja suave hacia la meta
         con la misma rampa (A‑P9, motorcity #53, unido con el #56): ya no hace falta el rodeo vTope que tenía el juego */
      const vmax = P.velocidadMax * k; vTope = vmax;
      n = this.pasoArcade({ x: e.x, z: e.z, velocidad: Math.max(0, e.velocidad), rumbo: e.rumbo }, { avance, giro, freno }, dt, { velocidadMax: vmax, pie: P.pie, manejo: P.manejo });
      e.giro = (n.rumbo - e.rumbo) / dt; e.acel = (n.velocidad - e.velocidad) / dt; e.empuja = avance > 0 && !freno;
    }
    if (freno && this.habilidades?.has('freno') && n.velocidad > 0) n.velocidad = Math.max(0, n.velocidad - Math.max(4.5, P.velocidadMax * 0.65) * dt);
    e.freno = freno ? Math.min(1, e.freno + dt * 6) : Math.max(0, e.freno - dt * 4);
    /* el agua no se pisa (salvo por un puente, o volando en el jetpack o la avioneta) */
    const enAire = !e.enSuelo && e.y > M.superficie(n.x, n.z, e.y).h + 1.5;
    /* el agua: a pie se nada (pedido del autor del 30‑nov: «físicas del agua»); los vehículos no entran (salvo por un puente o volando en
       el jetpack o la avioneta), y nadie nada mar adentro ni fuera del valle */
    if (M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente && !((this.vehiculo.id === 'jetpack' || this.avioneta) && enAire)
      && (this.vehiculo.id !== 'foot' || !(M.puedeNadar && M.puedeNadar(n.x, n.z)))) { n.x = e.x; n.z = e.z; n.velocidad *= 0.3; e.chocando = 0.3; }
    /* la lancha no sale del agua: en la orilla se detiene (para bajarse, 🚶) */
    if (this.lancha && !(M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente)) { n.x = e.x; n.z = e.z; n.velocidad *= 0.2; e.chocando = 0.2; }
    /* los edificios empujan (se desliza contra la pared) */
    let [rx, rz] = M.resolver(n.x, n.z, this.radio, e.y), contraCarro = false;
    if (this.bloqueaMovimiento?.(e, { ...e, x: rx, z: rz }, this.radio)) {
      contraCarro = true;
      const paso = Math.hypot(rx - e.x, rz - e.z) || 0.2, dx = (rx - e.x) / paso, dz = (rz - e.z) / paso;
      /* desliza por el borde libre del carril sin atravesar jamás el volumen del vehículo */
      let libre = null;
      /* (25‑dic) el carro atravesado: apuntando a algo que está detrás, el deslizamiento volvía siempre al centro del costado y ahí se
         quedaba, con el carro cediéndole el paso. Tras 1,5 s pegado se escoge un lado, se rodea por ahí aunque toque echar un poco para
         atrás, y se cambia de lado si por ese no se avanza (juego/pruebas/carro-atravesado.mjs) */
      const R = this._rodeo ||= { t: 0, lado: 0, x: e.x, z: e.z, sin: 0 }; R.t += dt; R.libre = 0;
      const rodea = R.t > 1.5, largo = rodea ? Math.max(paso, 1.6 * dt) : paso;
      if (rodea) {
        if (!R.lado) { R.lado = -1; R.x = e.x; R.z = e.z; }
        if ((R.sin += dt) > 0.8) { if (Math.hypot(e.x - R.x, e.z - R.z) < 0.4) R.lado = -R.lado; R.sin = 0; R.x = e.x; R.z = e.z; }
      }
      const q = R.lado;
      for (const [f, l] of rodea ? [[0.45, 0.9 * q], [0, q], [-0.45, 0.9 * q], [-0.9, 0.45 * q], [-1, 0]] : [[0.45, -0.9], [0.45, 0.9], [0, -1], [0, 1]]) {
        const cx = e.x + (dx * f - dz * l) * largo, cz = e.z + (dz * f + dx * l) * largo;
        const [tx, tz] = M.resolver(cx, cz, this.radio, e.y);
        if ((!M.agua(tx, tz) || M.superficie(tx, tz, e.y).puente) && !this.bloqueaMovimiento(e, { ...e, x: tx, z: tz }, this.radio)) { libre = [tx, tz]; break; }
      }
      if (libre) { [rx, rz] = libre; n.velocidad *= 0.85; e.chocando = 0.15; }
      else { rx = e.x; rz = e.z; n.velocidad = 0; e.giro *= 0.5; e.chocando = 0.25; }
    } else if (this._rodeo && (this._rodeo.libre = (this._rodeo.libre || 0) + dt) > 0.6) this._rodeo = null;
    /* la red de seguridad del suelo (motor 5.9.0, § 3.1 del pedido del autor del 7‑dic): fuera de la vía, el suelo más empinado
       que el tope del vehículo (a pie 90 %, en bici 40 %, en carro 45 %) es una pared que desliza con el choque de abajo, y un
       sector que no ha llegado también: nunca una rampa al vacío. En el aire, nadando, en la lancha o volando no cuenta */
    const SS = this.seguridadSuelo;
    /* (14‑dic, el autor: «debería poder tirarme por un barranco») cuesta abajo no hay pared: se baja, o se salta y se cae con la
       gravedad. Y si se atascó, la pared se suelta un momento (_sinMuro) en vez de devolverlo a la vía */
    this._sinMuro = Math.max(0, (this._sinMuro || 0) - dt);
    if (SS && e.enSuelo && M.sueloSeguridad && !this.avioneta && !this.lancha && !this.parapente && !this.nadando) {
      const q = M.sueloSeguridad(rx, rz, e.y), hay = !!(q && Number.isFinite(q.h));
      if (!(hay && (q.h < e.y - 0.05 || this._sinMuro > 0))) {
        const m = SS.muroDePendiente({ desde: [e.x, e.z], quiso: [rx, rz], suelo: (x, z) => M.sueloSeguridad(x, z, e.y), limite: SS.pendienteMaxima(this.vehiculo.id) });
        if (m.muro) { rx = m.quedo[0]; rz = m.quedo[1]; e.muroSuelo = 0.2; } else e.muroSuelo = Math.max(0, (e.muroSuelo || 0) - dt);
      } else e.muroSuelo = Math.max(0, (e.muroSuelo || 0) - dt);
    }
    if (!contraCarro && this.choquePared) {
      /* el choque que desliza (A‑P3 del motor 5.8.0): de refilón (menos de 60°) se conserva el 70 % o más y se sigue de largo, sin
         caerse. Antes, cada cuadro contra la pared quitaba el 10 % y cualquier roce a más de 8,5 m/s tumbaba al jugador. En ruedas el
         rumbo sigue el borde, como un carro que raspa la baranda; a pie no (alinear: 0): la persona se desliza mirando adonde va, y la
         cámara, que sigue el rumbo, no gira sola contra una pared.
         De frente (60° o más) queda lo que deje seguir más rápido: el arrastre del motor (v·cos θ) o el freno de la 0.30 (el 10 % por
         cuadro). Con el del motor solo, quien empuja la pared casi de frente se arrastraba por el borde más despacio que antes (a 87°,
         0,037 m/s y no 0,058: el piloto de las pruebas del valle se quedó una vez sin tiempo contra una fachada); con el de antes solo,
         a 70° se arrastraba a 0,38 m/s y no a 1,48. A más de 8,5 m/s es un golpe: se oye una vez y tumba al jugador. Los carros del
         tráfico siguen con su propio choque */
      const ch = this.choquePared({ desde: [e.x, e.z], quiso: [n.x, n.z], quedo: [rx, rz], velocidad: n.velocidad, rumbo: n.rumbo, rozando: (e.roce || 0) > 0, velocidadMax: vTope, dt }, P.pie ? { alinear: 0 } : P.dinamica ? { golpe: 4.2 } : undefined);   /* con la física real, golpe desde 15 km/h */
      if (ch.tipo === 'libre') e.roce = Math.max(0, (e.roce || 0) - dt);
      /* la palanca siempre manda: el borde no tuerce el rumbo contra el giro que pide el jugador (8‑dic: en un rincón, con la física
         real, el borde le ganaba al giro y la bici se quedaba contra la esquina) */
      else if (ch.tipo === 'roce') { n.velocidad = ch.velocidad; if (!(giro * angDif(n.rumbo, ch.rumbo) < 0)) n.rumbo = ch.rumbo; e.roce = 0.15; e.chocando = Math.max(e.chocando, 0.1); }
      else { n.velocidad = Math.max(ch.velocidad, n.velocidad * 0.9); e.roce = 0.15; e.chocando = ch.golpe ? 0.25 : Math.max(e.chocando, 0.1); }
      if (ch.golpe) this.alGolpe?.(vPrev);   /* el golpe se oye (principal.js); el roce no, para no repetirse mientras desliza */
    } else if (Math.hypot(rx - n.x, rz - n.z) > 0.002) { n.velocidad *= 0.9; e.chocando = 0.25; }
    const fCaida = this.seguridad?.has('casco_pro') ? 0.45 : 1;
    if (vPrev > (this.dinamica() ? 4.2 : 8.5) && e.chocando >= 0.24 && !this.avioneta && !this.lancha && !this.menosMovimiento) e.caida = Math.max(e.caida || 0, 0.85 * fCaida);
    if (biciR) this.biciJ.despues({ vAntes: vPrev, vDespues: n.velocidad, chocando: e.chocando });
    e.x = rx; e.z = rz; e.velocidad = n.velocidad; e.rumbo = n.rumbo;
    e.chocando = Math.max(0, e.chocando - dt);
    /* lo vertical: suelo, salto con tiempo de coyote (0,12 s) y búfer (0,14 s), caída, jetpack y avioneta */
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
    if (this.avioneta && this.vehiculo.id !== 'foot') this.avioneta = false;
    if (this.avioneta && enAgua && e.y <= (M.nivelAgua(e.x, e.z) + 0.4)) this.avioneta = false;
    this.nadando = this.vehiculo.id === 'foot' && enAgua && !this.lancha && !this.avioneta;
    if (this.nadando) { const nivel = M.nivelAgua(e.x, e.z) - 0.35; if (suelo < nivel) suelo = nivel; e.y = Math.max(e.y, suelo - 0.05); }
    if (this.lancha) { const nivel = M.nivelAgua(e.x, e.z) + 0.12; if (suelo < nivel) suelo = nivel; e.y = Math.max(e.y, suelo - 0.05); }
    if (e.enSuelo) this._saltosAire = 0;
    this._coyote = e.enSuelo ? 0.12 : Math.max(0, (this._coyote || 0) - dt);
    this._bufSalto = control.saltar && !biciR ? 0.14 : Math.max(0, (this._bufSalto || 0) - dt);
    /* N2: en la bici, el salto de conejo sale del pedaleo (su alto depende de cuánto se sostuvo y de la habilidad) */
    if (biciR && biciR.salto > 0 && (e.enSuelo || this._coyote > 0)) { e.vy = (e.enSuelo ? vyT : 0) + biciR.salto; e.enSuelo = false; this._coyote = 0; this._aire = 0; this._escY = 1.09; this.alSaltar?.(); }
    const bonoSalto = this.habilidades?.has('trucos') ? 1.15 : 1;
    const vSalto = (D ? D.salto : this.vehiculo.id === 'jetpack' ? SALTO_JETPACK : SALTO * (this.vehiculo.carrera.salto || 1)) * bonoSalto;
    if (this._bufSalto > 0 && vSalto > 0) {
      if ((e.enSuelo || this._coyote > 0) && !this.nadando && !this.avioneta) {
        e.vy = (e.enSuelo ? vyT : 0) + vSalto;
        e.enSuelo = false; this._coyote = 0; this._bufSalto = 0; this._aire = 0;
        this._escY = 1.09; this.alSaltar?.();
      } else if (control.saltar && this.vehiculo.id === 'jetpack') {   // (14‑dic, el autor) sin tope de impulsos
        e.vy = 7.5; e.impulsos++; this._bufSalto = 0;
        this._escY = 1.07; this.alSaltar?.();
      } else if (control.saltar && this.habilidades?.has('parkour') && (this._saltosAire || 0) < 1 && (this.vehiculo.id === 'foot' || this.vehiculo.tipo === 'humano') && !this.nadando && !this.avioneta) {
        /* el segundo impulso del parkour se suma a lo que ya sube (con la gravedad real, fijarlo apenas se notaba) */
        e.vy = Math.max(e.vy, 0) + SALTO * 0.92 * bonoSalto; this._saltosAire = 1; this._bufSalto = 0;
        this._escY = 1.08; this.alSaltar?.();
      }
    }
    /* el barranco (Fase 2; el autor, 14‑dic: «debería poder tirarme por un barranco»): hasta la 0.51 una ladera lisa se bajaba
       caminando, pegado al suelo, por empinada que fuera. Ahora, si 1,5 m adelante el suelo cae más de lo que se camina (45° a pie)
       o se rueda (37° en ruedas, más que la calle más empinada del valle, de 30 %), se pierde el pie: se va al aire y la gravedad
       hace el resto, a saltos por la ladera o en caída libre por el borde. Solo cuando ya se va bajando (en el plano, antes del borde, no). Un escalón o un andén no cuentan (se mide a 1,5 m, no
       en el paso) y una vía tampoco. Abajo, el golpe tumba como cualquier caída dura, y a pie se abre el parapente pasados los 8 m */
    this._barranco = Math.max(0, (this._barranco || 0) - dt);
    if (e.enSuelo && e.velocidad > 0.8 && suelo < e.y - 0.01 && !this.nadando && !this.lancha && !this.avioneta && !this.parapente) {
      const L = 1.5, ax = e.x + Math.sin(e.rumbo) * L, az = e.z + Math.cos(e.rumbo) * L;
      const q = M.sueloSeguridad ? M.sueloSeguridad(ax, az, e.y) : { h: M.superficie(ax, az, e.y, false).h, via: false };
      if (q && Number.isFinite(q.h) && !q.via && (suelo - q.h) / L > (D ? PENDIENTE_BARRANCO.ruedas : PENDIENTE_BARRANCO.pie)) {
        e.enSuelo = false; e.vy = D ? Math.min(vyT, 0) : 0; this._aire = 0; this._coyote = 0; this._barranco = 1.5; this.alBarranco?.();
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
       combustible (6 s, o 7,8 s con Capitana Cometa), hasta 120 m sobre el suelo; al soltar, baja planeando */
    /* A‑5 (F7): el vuelo encendido sin sostener se apaga al dejar el jetpack o la avioneta */
    if (this.vueloFijo && this.sosteniendo && this.vehiculo.id !== 'jetpack' && !this.avioneta) this.sosteniendo = false;
    if (this.vehiculo.id === 'jetpack') {
      const topeComb = this.habilidades?.has('jetpack') ? 7.8 : 6;
      const recComb = this.habilidades?.has('jetpack') ? 2.6 : 2;
      if (this.combustible === undefined) this.combustible = topeComb;
      /* (14‑dic, el autor: «quita el límite de altura y de impulso») sin techo de 120 m, y el combustible se recarga también
         planeando: se sube por tramos hasta donde se quiera. (15‑dic) Se recarga solo cuando no se empuja (planeando o quieto en
         el suelo): antes también «en el suelo» aunque se siguiera empujando, y al rozar un techo o una cornisa subiendo, el tanque
         ganaba más de lo que gastaba y el vuelo encendido no se apagaba nunca (la prueba A‑5 de accesibilidad.mjs) */
      /* (15‑dic) el tanque que se vacía descansa 1,2 s antes de recargarse: se ve vacío en el HUD (y la prueba A‑5 alcanza a ver el
         0). Desde la 0.46 se recargaba en el mismo paso en que se vaciaba, y el «sin combustible» duraba un solo paso */
      if (!this.sosteniendo) {
        if (this._agotado > 0) this._agotado = Math.max(0, this._agotado - dt);
        else this.combustible = Math.min(topeComb, this.combustible + dt * recComb);
      }
      if (this.sosteniendo && this.combustible > 0 && !this.nadando) {
        this.combustible = Math.max(0, this.combustible - dt);
        if (this.combustible <= 0) this._agotado = 1.2;
        if (e.enSuelo) { e.enSuelo = false; e.vy = Math.max(e.vy, 2.5); }
        e.vy = Math.min(12, e.vy + 45 * dt);   // (14‑dic) más empuje: antes subía a 6 m/s como mucho
      }
      /* sin sostener (A‑5), se apaga al acabarse el combustible, para no despegar otra vez al aterrizar */
      if (this.vueloFijo && this.combustible <= 0) this.sosteniendo = false;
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
      if (this.vueloFijo && this.combustible <= 0) this.sosteniendo = false;
    }
    /* el parapente (pedido del autor del 30‑nov: «volar por el cielo»), como en San Félix: a pie, al caer más de 8 m (saltar desde un
       mirador, un puente o el borde de la bajada) se abre el ala y se planea hacia adelante, bajando despacio, hasta el suelo o el agua */
    if (this.vehiculo.id === 'foot' && !e.enSuelo && !this.nadando && !this.parapente && !this.avioneta && e.vy < -2 && e.y - suelo > 8) { this.parapente = true; this.alAbrirAla?.(); }
    if (this.parapente && (e.enSuelo || this.vehiculo.id !== 'foot' || this.nadando || this.avioneta)) this.parapente = false;
    if (!e.enSuelo) {
      const jet = this.vehiculo.id === 'jetpack', g = this.avioneta ? (e.vy < 0 ? G_VUELO * 0.25 : G_VUELO) : jet ? (e.vy < 0 ? G_VUELO * 0.45 : G_VUELO) : GRAVEDAD;
      e.vy -= g * dt;
      if (this.parapente) e.vy = Math.max(e.vy, -1.6);
      if (this.avioneta) e.vy = Math.max(e.vy, -1.5);
      e.y += e.vy * dt; this._aire = (this._aire || 0) + dt;
      if (e.y <= suelo) {
        /* contra el suelo cuenta la velocidad relativa al terreno: caer sobre una bajada que va con uno es suave */
        const vyImp = e.vy - vyT;
        e.y = suelo; e.vy = D ? vyT : 0; e.enSuelo = true; e.impulsos = 0; this._escY = D ? 0.93 : 0.87;
        /* el aterrizaje duro (más de 9,4 m/s, unos 4,5 m de caída libre con la gravedad real) tumba con el cuerpo suelto */
        /* rodando ladera abajo: caer en lo empinado después de perder el pie tumba con menos golpe */
        if (this._barranco > 0 && vyImp < -IMPACTO_LADERA && !jet && !this.parapente && !this.avioneta && !this.nadando && !this.lancha && !this.menosMovimiento) e.caida = Math.max(e.caida || 0, 0.6 * fCaida);
        if (vyImp < -IMPACTO_DURO && !jet && !this.parapente && !this.avioneta && !this.nadando && !this.lancha && !this.menosMovimiento) e.caida = fCaida;
        if (this.biciActiva && !this.menosMovimiento) this.biciJ.aterrizaje(-vyImp);
        this.alCaer?.(Math.abs(vyImp));
      }
    }
    /* la fase de las ruedas (y de los pedales del monociclo, que van fijos a la rueda) es la distancia; la de los pedales de la
       bici, solo mientras pedalea: en bajada, frenando o dejándose ir, los pies quietos */
    e.fase += e.velocidad * dt; if (e.empuja) e.fasePedal = (e.fasePedal || 0) + e.velocidad * dt; e.tiempo += dt;
    /* el último punto seguro de la vía (motor 5.9.0): se guarda en la vía y en el suelo; si fuera de la vía empuja 3 s sin avanzar (un
       hoyo entre taludes) o cae 25 m bajo la vía, vuelve a ella, a 3 m o más de donde se atascó, quieto y mirando como iba */
    const PS = this.puntoSeguro;
    if (PS && !this.avioneta && !this.lancha && !this.parapente) {
      const s = M.sueloSeguridad ? M.sueloSeguridad(e.x, e.z, e.y) : null, enVia = !!(s && s.via);
      PS.anotar(e, { seguro: e.enSuelo && enVia && !this.nadando, empuja: avance > 0.3 && !freno && !enVia, dt });
      /* (14‑dic, el autor: «que no sea requisito volver a la vía») atascado, la pared se suelta un momento; por debajo del suelo,
         se sube a él donde está. Solo sin ningún suelo debajo (el vacío) vuelve al último punto seguro */
      if (!this.nadando && PS.atascado(null)) { this._sinMuro = 1.5; PS.reiniciar(); }
      if (s && Number.isFinite(s.h)) { if (!enVia && !e.enSuelo && e.vy < -2 && e.y < s.h - 3) { e.y = s.h; e.vy = 0; e.enSuelo = true; this.prev = { ...e }; } }
      else if (!this.nadando && PS.atascado(e)) {
        const p = PS.ultimo([e.x, e.z]);
        if (p) { e.x = p.x; e.z = p.z; e.y = p.y; e.vy = 0; e.velocidad = 0; e.rumbo = p.rumbo; e.enSuelo = true; e.giro = 0; this._hS = null; this.prev = { ...e }; PS.reiniciar(); this.vueltasVia = (this.vueltasVia || 0) + 1; this.alVolverVia?.(); }
      }
    }
  }
  /* la posición dibujada (interpolada entre los dos últimos pasos fijos) */
  dibujar(alfa, dt) {
    const a = this.prev, b = this.e, m = (u, v) => u + (v - u) * alfa;
    const x = m(a.x, b.x), y = m(a.y, b.y), z = m(a.z, b.z), r = a.rumbo + angDif(a.rumbo, b.rumbo) * alfa;
    const raiz = this.modelo.raiz;
    raiz.position.set(x, y, -z);
    /* con ruedas: la nariz sigue la pendiente (arriba al subir), los de dos ruedas se inclinan hacia adentro de la curva y los
       carros se balancean apenas hacia afuera y cabecean al frenar (dinamica.js). En el aire, la nariz sigue el arco */
    const D = this.dinamica();
    if (D) {
      const q = this._pose || (this._pose = { alabeo: 0, cabeceo: 0 });
      poseDinamica(q, D, { v: b.velocidad, w: b.enSuelo ? b.giro : 0, a: b.enSuelo ? b.acel || 0 : 0, pend: b.enSuelo ? b.pendiente : limitar(b.vy / Math.max(4, b.velocidad), -0.45, 0.45) * 0.6 }, Math.min(dt || 0.016, 0.05), this.menosMovimiento);
      /* N2: la pose de la bici (el caballito, el derrape y la caída de lado) sobre la de la dinámica */
      const pb = this.biciActiva ? this.biciJ.pose : null;
      if (pb) raiz.rotation.set(q.cabeceo + (this.menosMovimiento ? pb.cabeceo * 0.5 : pb.cabeceo), -r - pb.derrape, q.alabeo + pb.ladeo);
      else raiz.rotation.set(q.cabeceo, -r, q.alabeo);
    } else {
      const inclinado = this.vehiculo.id !== 'foot' && this.vehiculo.id !== 'jetpack';
      raiz.rotation.set(inclinado ? -Math.atan(b.pendiente) : 0, -r, inclinado ? limitar(b.giro * b.velocidad * 0.035, -0.38, 0.38) : 0);
    }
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
    /* la flota acuática (F4): lancha, moto de agua, kayak (pala) o bote de pedales (rueda), mecidos por las olas */
    if (this.lancha || this.embarcaciones) {
      const mapa = this.embarcaciones || (this.embarcaciones = {});
      const tipo = ACUATICOS[this.tipoAcuatico] ? this.tipoAcuatico : 'lancha';
      if (this.lancha && !mapa[tipo]) mapa[tipo] = crearAcuatico(this.escena, tipo);
      for (const [k, mesh] of Object.entries(mapa)) mesh.visible = !!this.lancha && k === tipo;
      const c = mapa[tipo];
      this.casco = c || null;
      if (this.lancha && c) {
        const ola = this.menosMovimiento ? 0 : Math.sin(b.tiempo * 2.1) * 0.06;
        const bank = tipo === 'moto_agua' && !this.menosMovimiento ? limitar(-b.giro * 0.28, -0.35, 0.35) : (this.menosMovimiento ? 0 : Math.sin(b.tiempo * 1.3) * 0.04);
        c.position.set(x, y - 0.1 + ola, -z);
        c.rotation.set(this.menosMovimiento ? 0 : Math.sin(b.tiempo * 1.7) * 0.03, -r, bank);
        if (c.userData.pala) c.userData.pala.rotation.set(Math.sin(b.fase * 0.9) * 0.35, Math.cos(b.fase * 0.9) * 0.45, Math.sin(b.fase * 0.9) * 0.3);
        if (c.userData.rueda) c.userData.rueda.rotation.x -= (b.velocidad * 1.4) * (dt || 0.016);
        raiz.position.y = y + (tipo === 'kayak' ? 0.05 : tipo === 'pedales' ? 0.48 : 0.25) + ola;
      }
    }
    /* luz delantera LED (implemento de seguridad): se enciende de noche o bajo lluvia */
    const verFaro = this.seguridad?.has('luz_led') && (this.oscuro || this.lluvia) && !this.nadando && !this.parapente;
    if (verFaro || this.faroLed) {
      const fl = this.faroLed || (this.faroLed = crearFaroLed(this.escena));
      fl.visible = !!verFaro;
      if (fl.visible) { fl.position.set(x, y, -z); fl.rotation.set(0, -r, 0); }
    }
    /* nadando: acostado boca abajo sobre el agua, la cabeza adelante */
    if (this.nadando) { raiz.rotation.x = -1.35; raiz.position.y = y + 0.2; }
    if (this.menosMovimiento) { this._escY = 1; raiz.scale.set(1, 1, 1); }
    else {
      this._escY = 1 + ((this._escY ?? 1) - 1) * Math.exp(-Math.min(dt || 0.016, 0.05) * 14);
      const sy = this._escY, sxz = 1 / Math.sqrt(Math.max(0.7, sy));
      raiz.scale.set(sxz, sy, sxz);
    }
    const libreRueda = this.id === 'bike' || this.id === 'trike' || this.id === 'ebike';
    this.modelo.posar({ rapidez: b.velocidad, fase: libreRueda ? b.fasePedal || 0 : b.fase, tiempo: b.tiempo, enSuelo: b.enSuelo, frenando: b.freno > 0.3, freno: b.freno, empujando: b.empuja !== false, giro: b.giro, caida: this.menosMovimiento ? 0 : (b.caida || 0), nadando: this.nadando, parapente: this.parapente, lancha: this.lancha, avioneta: this.avioneta, dt });
    return { x, y, z, rumbo: r };
  }
  /* para la cámara del motor: posición en la escena, rumbo (0 = −Z) y rapidez */
  objetivo(p) { return { pos: new THREE.Vector3(p.x, p.y, -p.z), rumbo: -p.rumbo, rapidez: this.e.velocidad }; }
}
