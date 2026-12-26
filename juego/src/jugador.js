import { THREE } from './motor.js';
import { crearPersonaje } from '../../comun/modelos/personaje.js';
import { pasoArcade as pasoProvisional } from './provisional/arcade.js';
import { perfilDinamico, pasoDinamico, poseDinamica } from './dinamica.js';
import { BiciJugador, BICIS_PEDALEO } from './bici-jugador.js';
const angDif = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const RADIO = { foot: 0.35, jetpack: 0.4, quad: 0.38, inline: 0.38, skate: 0.42, long: 0.45, scooter: 0.45, uni: 0.4, euc: 0.4, bike: 0.55, ebike: 0.55, trike: 0.75, escooter: 0.45, moped: 0.6, moto: 0.65, auto: 1.05, camion: 1.25 };
export const GRAVEDAD = 9.81, SALTO = 3.9;
const G_VUELO = 30, SALTO_JETPACK = 8.5;
const IMPACTO_DURO = 9.4;
export const PENDIENTE_BARRANCO = Object.freeze({ pie: 1.0, ruedas: 0.75 });
const IMPACTO_LADERA = 4.5;
export const ACUATICOS = Object.freeze({
lancha: { vel: 16, paseo: 12, manejo: 1.3, nombre: 'Lancha ligera EMSAY' },
moto_agua: { vel: 20, paseo: 14.5, manejo: 1.85, nombre: 'Moto de agua del embalse' },
kayak: { vel: 11.5, paseo: 8.5, manejo: 1.65, nombre: 'Kayak de travesía' },
pedales: { vel: 8.5, paseo: 6.5, manejo: 1.25, nombre: 'Bote de pedales zócalo' }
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
function crearFaroLed(escena) {
const g = new THREE.Group();
const lente = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: '#fff6c2' }));
lente.position.set(0, 1.05, -0.55); g.add(lente);
const haz = new THREE.Mesh(new THREE.ConeGeometry(1.45, 6.2, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
haz.rotation.x = Math.PI / 2; haz.position.set(0, 0.68, -3.65); g.add(haz);
g.visible = false; escena.add(g); return g;
}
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
this.pasoArcade = pasoArcade || pasoProvisional;
this.choquePared = choquePared;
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
if (BICIS_PEDALEO.has(v.id)) { if (!this.biciJ) this.biciJ = new BiciJugador({ hab: this.habBici || 0, caidas: !this.menosMovimiento }); else this.biciJ.bici.reiniciar(); }
}
get biciActiva() { return !!this.biciJ && BICIS_PEDALEO.has(this.vehiculo.id) && !this.nadando && !this.lancha && !this.avioneta && !this.parapente; }
vestir(vestuario) { this.vestuario = vestuario; this.cambiarVehiculo(this.vehiculo.id); }
perfil() {
const v = this.vehiculo, pie = v.id === 'foot' || v.id === 'jetpack';
const vmax = pie ? (this.correr ? v.mundo_abierto.velocidad_m_s.correr ?? 7 : v.mundo_abierto.velocidad_m_s.caminar ?? 3.5) : v.mundo_abierto.velocidad_m_s;
if (this.avioneta) return { velocidadMax: (this.correr ? 24 : 18) * (this.extraVel || 1), pie: false, manejo: 1.05 };
if (this.nadando) return { velocidadMax: (this.correr ? 2.4 : 1.7) * (this.extraVel || 1), pie: true, manejo: 2.4 };
if (this.parapente) return { velocidadMax: 9 * (this.extraVel || 1), pie: true, manejo: 1.6 };
if (this.lancha) { const aq = ACUATICOS[this.tipoAcuatico] || ACUATICOS.lancha; return { velocidadMax: (this.correr ? aq.vel : aq.paseo) * (this.extraVel || 1), pie: false, manejo: aq.manejo }; }
const vuela = v.id === 'jetpack' && this.e && !this.e.enSuelo;
const agarreLed = this.lluvia && this.seguridad?.has('luz_led') ? 1.12 : 1;
const giroPati = this.habilidades?.has('derrape') ? 1.2 : 1;
const alientoTito = this.habilidades?.has('pulmon') && (pie || v.tipo === 'humano') ? 1.1 : 1;
const D = this.dinamica();
if (D) return { velocidadMax: D.vmax, pie: false, manejo: v.carrera.manejo * (this.extraManejo || 1) * agarreLed * giroPati, dinamica: D };
return { velocidadMax: (typeof vmax === 'number' ? vmax : (this.correr ? 7 : 3.5)) * (this.extraVel || 1) * (vuela ? 1.8 : 1) * alientoTito, pie, manejo: (pie ? 3.2 : v.carrera.manejo) * (this.extraManejo || 1) * agarreLed * giroPati };
}
dinamica() {
if (this.nadando || this.parapente || this.lancha || this.avioneta) return null;
const vel = (this.extraVel || 1) * (this.habilidades?.has('pulmon') && this.vehiculo.tipo === 'humano' ? 1.1 : 1);
const k = this.vehiculo.id + '|' + vel + '|' + (this.extraManejo || 1);
if (this._dinK !== k) { this._dinK = k; this._din = perfilDinamico(this.vehiculo.id, vel, this.extraManejo || 1); }
return this.ajusteDinamica && this._din ? this.ajusteDinamica(this._din) : this._din;
}
paso(dt, control, yaw) {
const e = this.e, M = this.mundo; this.prev = { ...e };
const vPrev = e.velocidad;
e.caida = Math.max(0, (e.caida || 0) - dt * 1.55);
const manejo = control.manejo || 'libre';
this.correr = !!control.correr || (manejo === 'libre' && Math.hypot(control.mx, control.my) > 0.96);
const P = this.perfil(), mag = Math.min(1, Math.hypot(control.mx, control.my));
let avance = 0, giro = 0, freno = !!control.freno, err = null;
if (control.pararAuto) this.frenarAuto = true;
if (this.frenarAuto && (mag > 0.12 || control.auto || e.velocidad < 0.15)) this.frenarAuto = false;
if (manejo === 'avanza') {
avance = freno ? 0 : 1; giro = limitar(control.giro || 0, -1, 1);
} else if (manejo === 'manubrio') {
giro = limitar(control.mx, -1, 1); avance = control.auto ? 1 : Math.max(0, control.my); freno = freno || control.my < -0.35;
} else if (control.auto && mag <= 0.12) {
avance = 1; err = 0;
} else if (mag > 0.12) {
const dx = -Math.sin(yaw) * control.my + Math.cos(yaw) * control.mx, dz = Math.cos(yaw) * control.my + Math.sin(yaw) * control.mx;
const deseado = Math.atan2(dx, dz); err = angDif(e.rumbo, deseado);
const tasa = (Math.PI / 2 / 0.5) * P.manejo * dt;
giro = limitar(err / Math.max(1e-6, tasa), -1, 1);
avance = control.auto ? 1 : mag;
if (!P.pie && Math.abs(err) > 1.9 && e.velocidad > 2.5) { freno = true; }
}
if (this.frenarAuto) { freno = true; avance = 0; }
if (this.parapente) { avance = Math.max(avance, 0.8); freno = false; }
if (this.avioneta && !e.enSuelo) { avance = Math.max(avance, 0.72); freno = false; }
let D = P.dinamica; const sx = Math.sin(e.rumbo), sz = Math.cos(e.rumbo);
let biciR = null;
if (D && this.biciActiva) {
biciR = this.biciJ.antes({ toques: control.pedal || 0, avance, freno, saltar: !!(this.sosteniendo || control.saltar), err: err ?? undefined, giro, arcade: !!this.biciArcade, pos: { x: e.x, z: e.z } }, D, e.velocidad, dt);
D = biciR.D; avance = biciR.avance; freno = biciR.freno; giro = biciR.giro; err = Number.isFinite(biciR.err) ? biciR.err : null;
for (const ev of biciR.eventos) this.alBici?.(ev);
}
let n, vTope = P.velocidadMax;
if (D) {
const d = Math.max(0.6, D.base / 2), hF = M.superficie(e.x + sx * d, e.z + sz * d, e.y, false).h, hR = M.superficie(e.x - sx * d, e.z - sz * d, e.y, false).h;
e.pendiente = e.enSuelo ? limitar((hF - hR) / (2 * d), -0.45, 0.45) : 0;
const r = pasoDinamico({ x: e.x, z: e.z, v: e.velocidad, rumbo: e.rumbo, w: e.giro || 0 }, { avance, freno, giro, err: err ?? undefined, pend: e.pendiente }, dt, D);
n = { x: r.x, z: r.z, velocidad: r.v, rumbo: r.rumbo }; e.giro = r.w; e.acel = r.a; e.empuja = r.u > 0.03;
} else {
const h0 = M.superficie(e.x, e.z, e.y, false).h, h1 = M.superficie(e.x + Math.sin(e.rumbo) * 2, e.z + Math.cos(e.rumbo) * 2, e.y, false).h, pend = limitar((h1 - h0) / 2, -0.4, 0.4);
e.pendiente = pend;
const tipo = this.vehiculo.tipo, k = this.avioneta ? 1 : this.vehiculo.id === 'ebike' && pend > 0 ? 1 : tipo === 'humano' || P.pie ? limitar(1 - 2 * pend, 0.72, 1.3) : limitar(1 - pend, 0.86, 1.24);
const vmax = P.velocidadMax * k; vTope = vmax;
n = this.pasoArcade({ x: e.x, z: e.z, velocidad: Math.max(0, e.velocidad), rumbo: e.rumbo }, { avance, giro, freno }, dt, { velocidadMax: vmax, pie: P.pie, manejo: P.manejo });
e.giro = (n.rumbo - e.rumbo) / dt; e.acel = (n.velocidad - e.velocidad) / dt; e.empuja = avance > 0 && !freno;
}
if (freno && this.habilidades?.has('freno') && n.velocidad > 0) n.velocidad = Math.max(0, n.velocidad - Math.max(4.5, P.velocidadMax * 0.65) * dt);
e.freno = freno ? Math.min(1, e.freno + dt * 6) : Math.max(0, e.freno - dt * 4);
const enAire = !e.enSuelo && e.y > M.superficie(n.x, n.z, e.y).h + 1.5;
if (M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente && !((this.vehiculo.id === 'jetpack' || this.avioneta) && enAire)
&& (this.vehiculo.id !== 'foot' || !(M.puedeNadar && M.puedeNadar(n.x, n.z)))) { n.x = e.x; n.z = e.z; n.velocidad *= 0.3; e.chocando = 0.3; }
if (this.lancha && !(M.agua(n.x, n.z) && !M.superficie(n.x, n.z, e.y).puente)) { n.x = e.x; n.z = e.z; n.velocidad *= 0.2; e.chocando = 0.2; }
let [rx, rz] = M.resolver(n.x, n.z, this.radio, e.y), contraCarro = false;
if (this.bloqueaMovimiento?.(e, { ...e, x: rx, z: rz }, this.radio)) {
contraCarro = true;
const paso = Math.hypot(rx - e.x, rz - e.z) || 0.2, dx = (rx - e.x) / paso, dz = (rz - e.z) / paso;
let libre = null;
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
const SS = this.seguridadSuelo;
this._sinMuro = Math.max(0, (this._sinMuro || 0) - dt);
if (SS && e.enSuelo && M.sueloSeguridad && !this.avioneta && !this.lancha && !this.parapente && !this.nadando) {
const q = M.sueloSeguridad(rx, rz, e.y), hay = !!(q && Number.isFinite(q.h));
if (!(hay && (q.h < e.y - 0.05 || this._sinMuro > 0))) {
const m = SS.muroDePendiente({ desde: [e.x, e.z], quiso: [rx, rz], suelo: (x, z) => M.sueloSeguridad(x, z, e.y), limite: SS.pendienteMaxima(this.vehiculo.id) });
if (m.muro) { rx = m.quedo[0]; rz = m.quedo[1]; e.muroSuelo = 0.2; } else e.muroSuelo = Math.max(0, (e.muroSuelo || 0) - dt);
} else e.muroSuelo = Math.max(0, (e.muroSuelo || 0) - dt);
}
if (!contraCarro && this.choquePared) {
const ch = this.choquePared({ desde: [e.x, e.z], quiso: [n.x, n.z], quedo: [rx, rz], velocidad: n.velocidad, rumbo: n.rumbo, rozando: (e.roce || 0) > 0, velocidadMax: vTope, dt }, P.pie ? { alinear: 0 } : P.dinamica ? { golpe: 4.2 } : undefined);
if (ch.tipo === 'libre') e.roce = Math.max(0, (e.roce || 0) - dt);
else if (ch.tipo === 'roce') { n.velocidad = ch.velocidad; if (!(giro * angDif(n.rumbo, ch.rumbo) < 0)) n.rumbo = ch.rumbo; e.roce = 0.15; e.chocando = Math.max(e.chocando, 0.1); }
else { n.velocidad = Math.max(ch.velocidad, n.velocidad * 0.9); e.roce = 0.15; e.chocando = ch.golpe ? 0.25 : Math.max(e.chocando, 0.1); }
if (ch.golpe) this.alGolpe?.(vPrev);
} else if (Math.hypot(rx - n.x, rz - n.z) > 0.002) { n.velocidad *= 0.9; e.chocando = 0.25; }
const fCaida = this.seguridad?.has('casco_pro') ? 0.45 : 1;
if (vPrev > (this.dinamica() ? 4.2 : 8.5) && e.chocando >= 0.24 && !this.avioneta && !this.lancha && !this.menosMovimiento) e.caida = Math.max(e.caida || 0, 0.85 * fCaida);
if (biciR) this.biciJ.despues({ vAntes: vPrev, vDespues: n.velocidad, chocando: e.chocando });
e.x = rx; e.z = rz; e.velocidad = n.velocidad; e.rumbo = n.rumbo;
e.chocando = Math.max(0, e.chocando - dt);
let suelo = M.superficie(e.x, e.z, e.y).h;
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
if (biciR && biciR.salto > 0 && (e.enSuelo || this._coyote > 0)) { e.vy = (e.enSuelo ? vyT : 0) + biciR.salto; e.enSuelo = false; this._coyote = 0; this._aire = 0; this._escY = 1.09; this.alSaltar?.(); }
const bonoSalto = this.habilidades?.has('trucos') ? 1.15 : 1;
const vSalto = (D ? D.salto : this.vehiculo.id === 'jetpack' ? SALTO_JETPACK : SALTO * (this.vehiculo.carrera.salto || 1)) * bonoSalto;
if (this._bufSalto > 0 && vSalto > 0) {
if ((e.enSuelo || this._coyote > 0) && !this.nadando && !this.avioneta) {
e.vy = (e.enSuelo ? vyT : 0) + vSalto;
e.enSuelo = false; this._coyote = 0; this._bufSalto = 0; this._aire = 0;
this._escY = 1.09; this.alSaltar?.();
} else if (control.saltar && this.vehiculo.id === 'jetpack') {
e.vy = 7.5; e.impulsos++; this._bufSalto = 0;
this._escY = 1.07; this.alSaltar?.();
} else if (control.saltar && this.habilidades?.has('parkour') && (this._saltosAire || 0) < 1 && (this.vehiculo.id === 'foot' || this.vehiculo.tipo === 'humano') && !this.nadando && !this.avioneta) {
e.vy = Math.max(e.vy, 0) + SALTO * 0.92 * bonoSalto; this._saltosAire = 1; this._bufSalto = 0;
this._escY = 1.08; this.alSaltar?.();
}
}
this._barranco = Math.max(0, (this._barranco || 0) - dt);
if (e.enSuelo && e.velocidad > 0.8 && suelo < e.y - 0.01 && !this.nadando && !this.lancha && !this.avioneta && !this.parapente) {
const L = 1.5, ax = e.x + Math.sin(e.rumbo) * L, az = e.z + Math.cos(e.rumbo) * L;
const q = M.sueloSeguridad ? M.sueloSeguridad(ax, az, e.y) : { h: M.superficie(ax, az, e.y, false).h, via: false };
if (q && Number.isFinite(q.h) && !q.via && (suelo - q.h) / L > (D ? PENDIENTE_BARRANCO.ruedas : PENDIENTE_BARRANCO.pie)) {
e.enSuelo = false; e.vy = D ? Math.min(vyT, 0) : 0; this._aire = 0; this._coyote = 0; this._barranco = 1.5; this.alBarranco?.();
}
}
if (e.enSuelo) {
if (D && e.velocidad > 4 && (vyT - e.vy) / dt < -GRAVEDAD * 1.05 && suelo < e.y - 0.03) { e.enSuelo = false; this._aire = 0; }
else if (suelo < e.y - 0.7) { e.enSuelo = false; e.vy = D ? e.vy : 0; this._aire = 0; }
else { e.y = suelo; e.vy = D ? vyT : 0; }
}
if (this.vueloFijo && this.sosteniendo && this.vehiculo.id !== 'jetpack' && !this.avioneta) this.sosteniendo = false;
if (this.vehiculo.id === 'jetpack') {
const topeComb = this.habilidades?.has('jetpack') ? 7.8 : 6;
const recComb = this.habilidades?.has('jetpack') ? 2.6 : 2;
if (this.combustible === undefined) this.combustible = topeComb;
if (!this.sosteniendo) {
if (this._agotado > 0) this._agotado = Math.max(0, this._agotado - dt);
else this.combustible = Math.min(topeComb, this.combustible + dt * recComb);
}
if (this.sosteniendo && this.combustible > 0 && !this.nadando) {
this.combustible = Math.max(0, this.combustible - dt);
if (this.combustible <= 0) this._agotado = 1.2;
if (e.enSuelo) { e.enSuelo = false; e.vy = Math.max(e.vy, 2.5); }
e.vy = Math.min(12, e.vy + 45 * dt);
}
if (this.vueloFijo && this.combustible <= 0) this.sosteniendo = false;
}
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
if (this.vehiculo.id === 'foot' && !e.enSuelo && !this.nadando && !this.parapente && !this.avioneta && e.vy < -2 && e.y - suelo > 8) { this.parapente = true; this.alAbrirAla?.(); }
if (this.parapente && (e.enSuelo || this.vehiculo.id !== 'foot' || this.nadando || this.avioneta)) this.parapente = false;
if (!e.enSuelo) {
const jet = this.vehiculo.id === 'jetpack', g = this.avioneta ? (e.vy < 0 ? G_VUELO * 0.25 : G_VUELO) : jet ? (e.vy < 0 ? G_VUELO * 0.45 : G_VUELO) : GRAVEDAD;
e.vy -= g * dt;
if (this.parapente) e.vy = Math.max(e.vy, -1.6);
if (this.avioneta) e.vy = Math.max(e.vy, -1.5);
e.y += e.vy * dt; this._aire = (this._aire || 0) + dt;
if (e.y <= suelo) {
const vyImp = e.vy - vyT;
e.y = suelo; e.vy = D ? vyT : 0; e.enSuelo = true; e.impulsos = 0; this._escY = D ? 0.93 : 0.87;
if (this._barranco > 0 && vyImp < -IMPACTO_LADERA && !jet && !this.parapente && !this.avioneta && !this.nadando && !this.lancha && !this.menosMovimiento) e.caida = Math.max(e.caida || 0, 0.6 * fCaida);
if (vyImp < -IMPACTO_DURO && !jet && !this.parapente && !this.avioneta && !this.nadando && !this.lancha && !this.menosMovimiento) e.caida = fCaida;
if (this.biciActiva && !this.menosMovimiento) this.biciJ.aterrizaje(-vyImp);
this.alCaer?.(Math.abs(vyImp));
}
}
e.fase += e.velocidad * dt; if (e.empuja) e.fasePedal = (e.fasePedal || 0) + e.velocidad * dt; e.tiempo += dt;
const PS = this.puntoSeguro;
if (PS && !this.avioneta && !this.lancha && !this.parapente) {
const s = M.sueloSeguridad ? M.sueloSeguridad(e.x, e.z, e.y) : null, enVia = !!(s && s.via);
PS.anotar(e, { seguro: e.enSuelo && enVia && !this.nadando, empuja: avance > 0.3 && !freno && !enVia, dt });
if (!this.nadando && PS.atascado(null)) { this._sinMuro = 1.5; PS.reiniciar(); }
if (s && Number.isFinite(s.h)) { if (!enVia && !e.enSuelo && e.vy < -2 && e.y < s.h - 3) { e.y = s.h; e.vy = 0; e.enSuelo = true; this.prev = { ...e }; } }
else if (!this.nadando && PS.atascado(e)) {
const p = PS.ultimo([e.x, e.z]);
if (p) { e.x = p.x; e.z = p.z; e.y = p.y; e.vy = 0; e.velocidad = 0; e.rumbo = p.rumbo; e.enSuelo = true; e.giro = 0; this._hS = null; this.prev = { ...e }; PS.reiniciar(); this.vueltasVia = (this.vueltasVia || 0) + 1; this.alVolverVia?.(); }
}
}
}
dibujar(alfa, dt) {
const a = this.prev, b = this.e, m = (u, v) => u + (v - u) * alfa;
const x = m(a.x, b.x), y = m(a.y, b.y), z = m(a.z, b.z), r = a.rumbo + angDif(a.rumbo, b.rumbo) * alfa;
const raiz = this.modelo.raiz;
raiz.position.set(x, y, -z);
const D = this.dinamica();
if (D) {
const q = this._pose || (this._pose = { alabeo: 0, cabeceo: 0 });
poseDinamica(q, D, { v: b.velocidad, w: b.enSuelo ? b.giro : 0, a: b.enSuelo ? b.acel || 0 : 0, pend: b.enSuelo ? b.pendiente : limitar(b.vy / Math.max(4, b.velocidad), -0.45, 0.45) * 0.6 }, Math.min(dt || 0.016, 0.05), this.menosMovimiento);
const pb = this.biciActiva ? this.biciJ.pose : null;
if (pb) raiz.rotation.set(q.cabeceo + (this.menosMovimiento ? pb.cabeceo * 0.5 : pb.cabeceo), -r - pb.derrape, q.alabeo + pb.ladeo);
else raiz.rotation.set(q.cabeceo, -r, q.alabeo);
} else {
const inclinado = this.vehiculo.id !== 'foot' && this.vehiculo.id !== 'jetpack';
raiz.rotation.set(inclinado ? -Math.atan(b.pendiente) : 0, -r, inclinado ? limitar(b.giro * b.velocidad * 0.035, -0.38, 0.38) : 0);
}
if (this.parapente || this.ala) { const al = this.ala || (this.ala = crearAla(this.escena)); al.visible = !!this.parapente; if (al.visible) { al.position.set(x, y, -z); al.rotation.set(0, -r, limitar(-b.giro * 0.18, -0.28, 0.28)); } }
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
const verFaro = this.seguridad?.has('luz_led') && (this.oscuro || this.lluvia) && !this.nadando && !this.parapente;
if (verFaro || this.faroLed) {
const fl = this.faroLed || (this.faroLed = crearFaroLed(this.escena));
fl.visible = !!verFaro;
if (fl.visible) { fl.position.set(x, y, -z); fl.rotation.set(0, -r, 0); }
}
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
objetivo(p) { return { pos: new THREE.Vector3(p.x, p.y, -p.z), rumbo: -p.rumbo, rapidez: this.e.velocidad }; }
}
