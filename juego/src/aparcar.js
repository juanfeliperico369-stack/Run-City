import { pintar } from './iconos.js';
import { crearPersonaje } from '../../comun/modelos/personaje.js';
export const CERCA_M = 6;
const VACIO = () => ({ id: '', mundo: '', x: 0, z: 0, rumbo: 0 });
const r1 = v => Math.round(v * 10) / 10;
export class Aparcar {
constructor({ escena, mundo, jugador, guardado, mundoId, boton, puedeVolar = null }) {
Object.assign(this, { escena, mundo, jugador, guardado, mundoId, boton, puedeVolar });
this.modelo = null;
const a = guardado.aparcado;
if (!a || !a.id || a.id === 'foot' || !jugador.catalogo.has(a.id)) guardado.aparcado = VACIO();
else if (a.mundo === mundoId) this.modelo = this._modelo(a.id, a.x, a.z, a.rumbo);
}
_modelo(id, x, z, rumbo) {
const m = crearPersonaje({ vestuario: this.jugador.vestuario, vehiculo: id });
if (!m.vehiculo) return null;
for (const h of m.vehiculo.parent.children) if (h !== m.vehiculo) h.visible = false;
m.raiz.name = 'aparcado:' + id; m.raiz.position.set(x, this.mundo.superficie(x, z).h, -z); m.raiz.rotation.set(0, -rumbo, 0);
this.escena.add(m.raiz);
return m;
}
_quitar() { if (this.modelo) { this.escena.remove(this.modelo.raiz); this.modelo = null; } }
_enAeropuerto() {
const e = this.jugador.e;
if (this.mundo.enRecintoAeropuerto && this.mundo.enRecintoAeropuerto(e.x, e.z)) return true;
return !!(this.puedeVolar && this.puedeVolar(e.x, e.z));
}
oferta(bloqueado = false) {
const j = this.jugador, a = this.guardado.aparcado;
if (bloqueado) return null;
if (j.lancha || j.avioneta) return 'bajarse';
if (j.nadando) return 'lancha';
if (j.id !== 'foot') return 'bajarse';
if (a.id && (a.mundo === '' || (a.mundo === this.mundoId && Math.hypot(j.e.x - a.x, j.e.z - a.z) <= CERCA_M))) return 'subirse';
if (j.e.enSuelo && this._enAeropuerto()) return 'avioneta';
return null;
}
bajarse() {
const j = this.jugador, e = j.e, id = j.id; if (id === 'foot') return false;
this._quitar();
this.modelo = this._modelo(id, e.x, e.z, e.rumbo);
this.guardado.aparcado = this.modelo ? { id, mundo: this.mundoId, x: r1(e.x), z: r1(e.z), rumbo: Math.round(e.rumbo * 1000) / 1000 } : { ...VACIO(), id };
j.cambiarVehiculo('foot'); e.velocidad = 0;
if (this.modelo) {
const lado = e.rumbo + Math.PI / 2, nx = e.x + Math.sin(lado) * 1.1, nz = e.z + Math.cos(lado) * 1.1;
if (!this.mundo.agua(nx, nz)) { const [rx, rz] = this.mundo.resolver(nx, nz, j.radio, e.y); e.x = rx; e.z = rz; e.y = this.mundo.superficie(rx, rz, e.y).h; j.prev = { ...e }; }
}
return true;
}
subirse() {
const j = this.jugador, e = j.e, a = this.guardado.aparcado;
if (this.oferta() !== 'subirse') return false;
if (a.mundo !== '') { Object.assign(e, { x: a.x, z: a.z, rumbo: a.rumbo, y: this.mundo.superficie(a.x, a.z, e.y).h }); j.prev = { ...e }; }
this._quitar(); const id = a.id; this.guardado.aparcado = VACIO();
j.cambiarVehiculo(id); e.velocidad = 0;
return true;
}
alternar() {
const j = this.jugador, q = this.oferta();
if (q === 'lancha') { j.lancha = true; j.e.velocidad = 0; return true; }
if (j.lancha) { j.lancha = false; j.e.velocidad = 0; return true; }
if (q === 'avioneta') { j.avioneta = true; j.combustible = 12; j.e.velocidad = 0; return true; }
if (j.avioneta) {
j.avioneta = false;
const suelo = this.mundo.superficie(j.e.x, j.e.z, j.e.y).h;
if (!j.e.enSuelo && j.e.y - suelo > 8) { j.parapente = true; j.e.vy = Math.min(j.e.vy, -1); }
else j.e.velocidad = 0;
return true;
}
return j.id === 'foot' ? this.subirse() : this.bajarse();
}
actualizar(bloqueado) {
const q = this.oferta(bloqueado), b = this.boton;
if (b) {
b.hidden = !q;
if (q && b.dataset.oferta !== q) {
b.dataset.oferta = q;
pintar(b, q === 'bajarse' ? 'bajarse' : q === 'lancha' ? 'lancha' : q === 'avioneta' ? 'despegar' : 'subirse',
q === 'bajarse' ? 'Bajarse' : q === 'lancha' ? 'Subirse a una lancha' : q === 'avioneta' ? 'Subirse a la avioneta' : 'Subirse al vehículo');
}
}
const m = this.modelo, a = this.guardado.aparcado;
if (m && this.mundo.datos.has(this.mundo.idSector(a.x, a.z))) m.raiz.position.y = this.mundo.superficie(a.x, a.z).h;
}
estado() { const a = this.guardado.aparcado; return { oferta: this.oferta(), id: a.id || null, mundo: a.mundo || null, x: a.x, z: a.z, enMundo: !!this.modelo }; }
}
