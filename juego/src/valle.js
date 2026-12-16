import { distanciaRodada } from './vuelo-persistente.js';
import { plazo, alCambiarPlazo } from './tiempo.js';
const BICIS = new Set(['bike', 'ebike']);
const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
const HECHOS_CABLE = {
K: 'la línea K fue pionera en el mundo: abrió en 2004 como el primer cable aéreo integrado a un metro, y sube del valle a Santo Domingo Savio.',
J: 'la línea J sube de San Javier a La Aurora por la ladera occidental desde 2008.',
L: 'la línea L sale de Santo Domingo Savio hacia el Parque Arví, sobre el bosque, desde 2010.',
H: 'la línea H sube de Oriente a Villa Sierra desde 2016 y empalma con el tranvía.',
M: 'la línea M va de Miraflores a Trece de Noviembre desde 2019 y empalma con el tranvía.',
P: 'la línea P, de 2021, va de Acevedo a El Progreso por el noroccidente.'
};
const flecha = (dx, dz, rumbo) => { const r = Math.atan2(dx, dz) - rumbo; return FLECHAS[Math.round((((r % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8]; };
export class Valle {
constructor({ indice, guardado, hud, guion = [], lineas = [], acto = null, actos = [], ambiente = null, cicloviaCerca = null, alGuardar = () => {} }) {
Object.assign(this, { indice, guardado, hud, acto, ambiente, cicloviaCerca, alGuardar });
alCambiarPlazo(k => { if (this._reloj != null) this._reloj *= k; });
this.actos = [];
if (acto) this.actos.push(acto);
for (const a of (actos || [])) if (a && a.id && !this.actos.some(x => x.id === a.id)) this.actos.push(a);
this.lineasId = new Map([...guion, ...lineas].filter(l => l && l.id).map(l => [l.id, l]));
const M = indice.marco;
this._xz = new Map();
if (M) for (const A of this.actos) for (const s of A.pasos || []) if (s.donde) {
const xy = [(s.donde.lon - M.origen[0]) * M.escala_m_por_grado[0], (s.donde.lat - M.origen[1]) * M.escala_m_por_grado[1]];
this._xz.set(A.id + ':' + s.id, xy);
if (!this._xz.has(s.id)) this._xz.set(s.id, xy);
}
this._reloj = null; this._activo = null;
this._carreraPrev = 0; this._destCiclo = null; this._tCiclo = 0;
this.estaciones = indice.estaciones || [];
this.lineas = indice.lineas || {};
this.escenas = indice.escenas || [];
this.lineasGuion = new Map(guion.map(l => [l.escena, l]));
this.metros = 0; this.ultima = null;
if (!Array.isArray(guardado.valleVistos)) guardado.valleVistos = [];
if (!Array.isArray(guardado.seguridad)) guardado.seguridad = [];
for (const A of (this.actos.length ? this.actos : [{ id: 'acto1', version: 0 }])) this._asegurarActo(A);
}
_asegurarActo(A) {
const k = A.id || 'acto1';
if (!this.guardado[k] || !Array.isArray(this.guardado[k].estaciones)) this.guardado[k] = { v: 0, paso: 0, estaciones: [], terminado: false, carrera: 0, empezadas: [], misiones: [], ultima: '' };
const p = this.guardado[k];
if (!Number.isFinite(p.carrera)) p.carrera = 0;
const v = A.pasos ? (A.version || 1) : null;
if (v != null && p.v !== v) Object.assign(p, { v, paso: 0, terminado: false, empezadas: [], misiones: [], ultima: '' });
if (!Array.isArray(p.empezadas)) p.empezadas = [];
if (!Array.isArray(p.misiones)) p.misiones = [];
return p;
}
_actoActual() {
if (!this.actos.length) return { A: null, p: this.guardado.acto1 };
for (const A of this.actos) { const p = this._asegurarActo(A); if (!p.terminado) return { A, p }; }
const ult = this.actos[this.actos.length - 1];
return { A: ult, p: this._asegurarActo(ult) };
}
_visto(id) { return this.guardado.valleVistos.includes(id); }
_marcar(id) { if (!this._visto(id)) { this.guardado.valleVistos.push(id); this.alGuardar(); } }
_decir(escena, extra = null) {
const l = this.lineasGuion.get(escena); if (!l || this._visto(escena)) return false;
this.hud.hablar([{ personaje: l.personaje, texto: l.texto }, ...(extra ? [extra] : [])]); this._marcar(escena); return true;
}
llegada() { this._decir('llegada_rionegro_eleccion'); }
reiniciarMedicion() { this.ultima = null; }
cuadro(e, vehiculo, dt, carrera = null) {
let rodado = 0;
if (carrera) {
rodado = Math.max(0, carrera.distancia - this._carreraPrev); this._carreraPrev = carrera.distancia;
const dist = Math.round(carrera.distancia);
this.guardado.acto1.carrera = Math.max(this.guardado.acto1.carrera || 0, dist);
const { p } = this._actoActual();
if (p) p.carrera = Math.max(p.carrera || 0, dist);
}
else { this._carreraPrev = 0; rodado = distanciaRodada(this.ultima, { x: e.x, z: e.z, velocidad: e.velocidad, enSuelo: e.enSuelo, vehiculo }, dt); }
this.ultima = carrera ? null : { x: e.x, z: e.z, velocidad: e.velocidad, enSuelo: e.enSuelo, vehiculo };
if (BICIS.has(vehiculo) && rodado > 0) {
this.metros += rodado;
while (this.metros >= 100) {
this.metros -= 100; this.guardado.hojas = (this.guardado.hojas || 0) + 1;
if (!this._decir('bienvenida_gomez_hojas') && this.guardado.hojas % 10 === 0) this.hud.avisar('❦ ' + this.guardado.hojas + ' Hojas de Las Bicis');
this.alGuardar();
}
}
for (const s of this.escenas) if (!this._visto(s.id) && Math.hypot(e.x - s.posicion[0], e.z - s.posicion[1]) < s.radio) this._decir(s.id);
const mirador = this.escenas.find(s => s.id === 'mirador_valle_despeje'), alto = (this.indice.puertas || []).find(p => p.id === 'alto_palmas');
if (this.ambiente && mirador) this.ambiente.climaLocal = !this.ambiente.climaFijo && e.z < mirador.posicion[1] - mirador.radio && (!alto || e.x < alto.posicion[0] + 1200) ? 'neblina' : null;
this._tCiclo -= dt; this._acto(e, dt);
}
_guion(ids) { const ls = (ids || []).map(id => this.lineasId.get(id)).filter(Boolean).map(l => ({ personaje: l.personaje, texto: l.texto })); if (ls.length) this.hud.hablar(ls); }
_mision(A, id) { return ((A && A.misiones) || []).find(m => m.id === id) || null; }
_activar(A, p, s) {
this._activo = s ? (A.id + ':' + s.id) : null; this._reloj = s && s.limite_s ? plazo(s.limite_s) : null;
if (s && s.tipo === 'estacion_destino' && p) p.ultima = '';
}
_premiar(p, m) {
if (!m || p.misiones.includes(m.id)) return;
p.misiones.push(m.id);
const q = m.premio || {}, partes = [];
for (const [k, signo] of [['paginas', '▤'], ['hojas', '❦'], ['creditos', '◈']]) if (q[k] > 0) { this.guardado[k] = (this.guardado[k] || 0) + q[k]; partes.push('+' + q[k] + ' ' + signo); }
this.hud.avisar('★ ' + m.nombre + ' · cumplida' + (partes.length ? ' · ' + partes.join(' ') : ''));
this._guion(m.al_terminar);
}
_acto(e, dt = 0) {
let { A, p } = this._actoActual();
if (!A || p.terminado) { this.hud.mision(null); return; }
let s = A.pasos[p.paso];
if (s && this._activo !== A.id + ':' + s.id) this._activar(A, p, s);
if (s && s.mision && !p.empezadas.includes(s.mision)) { p.empezadas.push(s.mision); this._guion(this._mision(A, s.mision)?.al_empezar); this.alGuardar(); }
if (s && this._reloj != null) {
this._reloj -= dt;
if (this._reloj <= 0 && !this._cumplido(A, p, s, e)) {
const i = A.pasos.findIndex(x => x.id === s.volver_a), atras = i >= 0 && i < p.paso ? i : Math.max(0, p.paso - 1);
this.hud.avisar('⌛ Se acabó el tiempo: vuelve a ' + (A.pasos[atras].lugar || 'empezar la entrega'));
p.paso = atras; this.alGuardar(); s = A.pasos[p.paso]; this._activar(A, p, s);
}
}
while (s && this._cumplido(A, p, s, e)) {
this._guion(s.al_cumplir);
const sig = A.pasos[p.paso + 1];
p.paso++;
if (s.mision && (!sig || sig.mision !== s.mision)) this._premiar(p, this._mision(A, s.mision));
else if (sig) this.hud.avisar('✓ ' + (s.lugar ? 'Llegaste a ' + s.lugar : 'Paso cumplido'));
this.alGuardar(); s = sig;
if (s) { this._activar(A, p, s); if (s.mision && !p.empezadas.includes(s.mision)) { p.empezadas.push(s.mision); this._guion(this._mision(A, s.mision)?.al_empezar); } }
}
if (!s) {
p.terminado = true; this.hud.avisar('★ ' + A.nombre + ' · cumplido');
if (A.cierre) this.hud.hablar([A.cierre]);
this.alGuardar();
const prox = this._actoActual();
if (!prox.A || prox.p.terminado || prox.A.id === A.id) { this.hud.mision(null); return; }
A = prox.A; p = prox.p; s = A.pasos[p.paso];
if (!s) { this.hud.mision(null); return; }
this._activar(A, p, s);
if (s.mision && !p.empezadas.includes(s.mision)) { p.empezadas.push(s.mision); this._guion(this._mision(A, s.mision)?.al_empezar); this.alGuardar(); }
}
const d = this._destino(A, p, s, e), m = s.mision ? this._mision(A, s.mision) : null;
const pref = A.id === 'acto2' ? 'Acto 2 · ' : A.id === 'acto3' ? 'Acto 3 · ' : 'Acto 1 · ';
this.hud.mision({ nombre: m ? pref + m.nombre : A.nombre, paso: s.cantidad && s.tipo === 'estaciones' ? s.texto + ' (' + Math.min(p.estaciones.length, s.cantidad) + '/' + s.cantidad + ')' : s.metros ? s.texto + ' (' + Math.min(p.carrera || 0, s.metros) + '/' + s.metros + ' m)' : s.texto,
dist: d ? Math.hypot(d[0] - e.x, d[1] - e.z) : null, flecha: d ? flecha(d[0] - e.x, d[1] - e.z, e.rumbo) : '', reloj: this._reloj != null ? Math.max(0, this._reloj) : null });
}
_cumplido(A, p, s, e) {
if (s.tipo === 'bajar') { const m = this.escenas.find(x => x.id === s.escena); return this._visto(s.escena) || (!!m && e.z >= m.posicion[1]); }
if (s.tipo === 'hojas') return this._visto('bienvenida_gomez_hojas');
if (s.tipo === 'estacion') return this._visto('bienvenida_rosalba_creditos');
if (s.tipo === 'estaciones') return p.estaciones.length >= s.cantidad;
if (s.tipo === 'carrera') return (p.carrera || 0) >= s.metros;
if (s.tipo === 'llegar' || s.tipo === 'entregar') { const d = this._xz.get(A.id + ':' + s.id) || this._xz.get(s.id); return !!d && Math.hypot(e.x - d[0], e.z - d[1]) < (s.radio_m || A.radio_m || 30); }
if (s.tipo === 'estacion_destino') return p.ultima === s.estacion;
if (s.tipo === 'implemento') return (this.guardado.seguridad || []).length >= (s.cantidad || 1);
if (s.tipo === 'cable') return (this.guardado.cablesUsados || 0) >= (s.cantidad || 1);
if (s.tipo === 'encargo_vivo') return (this.guardado.encargosHechos || 0) >= (s.cantidad || 1);
return false;
}
_destino(A, p, s, e) {
if (s.tipo === 'llegar' || s.tipo === 'entregar') return this._xz.get(A.id + ':' + s.id) || this._xz.get(s.id) || null;
if (s.tipo === 'estacion_destino') { let m = null, d = Infinity; for (const t of this.estaciones) if (t.nombre === s.estacion) { const k = Math.hypot(e.x - t.posicion[0], e.z - t.posicion[1]); if (k < d) { d = k; m = t; } } return m ? m.posicion : null; }
if (s.tipo === 'cable') { let m = null, d = Infinity; for (const t of this.estaciones) if (t.cable) { const k = Math.hypot(e.x - t.posicion[0], e.z - t.posicion[1]); if (k < d) { d = k; m = t; } } return m ? m.posicion : null; }
if (s.tipo === 'bajar') return this.escenas.find(x => x.id === s.escena)?.posicion || null;
if (s.tipo === 'carrera') {
if (this._tCiclo <= 0 && this.cicloviaCerca) { this._tCiclo = 0.5; const c = this.cicloviaCerca(e.x, e.z, 400); this._destCiclo = c ? c.tramo.puntos[Math.min(c.i, c.tramo.puntos.length - 1)] : null; }
return this._destCiclo;
}
if (s.tipo === 'estacion' || s.tipo === 'estaciones') {
const ya = new Set(p.estaciones); let m = null, d = Infinity;
for (const t of this.estaciones) { const k = Math.hypot(e.x - t.posicion[0], e.z - t.posicion[1]); if (k < d && (s.tipo === 'estacion' || !ya.has(t.nombre))) { d = k; m = t; } }
return m ? m.posicion : null;
}
return null;
}
sumarCables(cables) {
if (!Array.isArray(cables) || !cables.length) return;
const nuevas = [], orden = {};
for (const L of cables) {
if (!this.lineas[L.id]) this.lineas = { ...this.lineas, [L.id]: { nombre: 'Línea ' + L.id + ' (cable)', hechos: HECHOS_CABLE[L.id] ? [HECHOS_CABLE[L.id]] : [] } };
for (const a of L.apoyos || []) if (a.estacion) {
const k = orden[L.id] = (orden[L.id] ?? -1) + 1;
nuevas.push({ id: 'cable_' + L.id.toLowerCase() + '_' + k, nombre: a.estacion, linea: L.id, orden: k, posicion: [a.x, a.z], altura_m: a.suelo, cable: true });
}
}
this.estaciones = [...this.estaciones, ...nuevas];
}
estacionCerca(x, z) { let m = null, d = 40; for (const s of this.estaciones) { const k = Math.hypot(x - s.posicion[0], z - s.posicion[1]); if (k < d) { d = k; m = s; } } return m; }
opciones(est) {
const lejos = s => Math.hypot(s.posicion[0] - est.posicion[0], s.posicion[1] - est.posicion[1]), porLinea = new Map();
for (const s of this.estaciones) {
const d = lejos(s), vale = s === est || (s.nombre === est.nombre && d < (s.bus || est.bus ? 250 : 120)) || (s.linea !== est.linea && (s.cable || est.cable) && d < 300);
if (!vale) continue; const o = porLinea.get(s.linea); if (!o || s === est || (o !== est && d < lejos(o))) porLinea.set(s.linea, s);
}
const aqui = [...porLinea.values()], out = [];
for (const s of aqui) {
const misma = this.estaciones.filter(t => t.linea === s.linea).sort((a, b) => a.orden - b.orden), i = misma.indexOf(s);
for (const paso of [1, -1]) { const d = misma[i + paso]; if (d) out.push({ desde: s, hasta: d, linea: s.linea, paso, texto: (s.linea === 'T' ? 'Tranvía' : s.bus ? '🚌 ' + (this.lineas[s.linea]?.corto || 'Bus') : (s.cable ? '🚡 ' : '') + 'Línea ' + s.linea) + ' → ' + d.nombre + (s.nombre !== est.nombre ? ' (caminando a ' + s.nombre + ')' : '') }); }
}
return out;
}
esTransbordo(est) { return new Set(this.opciones(est).filter(o => est.bus || !o.desde.bus).map(o => o.linea)).size > 1; }
elegir(op) { if (!this._sentido) this._sentido = {}; this._sentido[op.linea] = op.paso; }
sentidoDe(linea) { return (this._sentido && this._sentido[linea]) || 1; }
siguiente(est, mover = false) {
const misma = this.estaciones.filter(s => s.linea === est.linea).sort((a, b) => a.orden - b.orden), i = misma.indexOf(est);
if (misma.length < 2) return null;
if (!this._sentido) this._sentido = {};
let paso = this._sentido[est.linea] || 1;
if (!misma[i + paso]) paso = -paso;
if (mover) this._sentido[est.linea] = paso;
return misma[i + paso];
}
sumarBuses(lineas) {
if (!Array.isArray(lineas) || !lineas.length) return;
const nuevas = [];
for (const L of lineas) {
if (!this.lineas[L.id]) this.lineas = { ...this.lineas, [L.id]: { nombre: L.nombre, corto: L.corto, hechos: L.hechos || [] } };
(L.paradas || []).forEach((p, k) => nuevas.push({ id: 'bus_' + L.id.toLowerCase() + '_' + k, nombre: p.nombre, linea: L.id, orden: k, posicion: p.p, altura_m: p.y, bus: true, corredor: L.tipo === 'corredor' }));
}
this.estaciones = [...this.estaciones, ...nuevas];
}
textoAccion(est) { if (this.esTransbordo(est)) return '🚇 Elegir línea'; const s = this.siguiente(est); return s ? (est.cable ? '🚡 Cable' : est.bus ? '🚌 Bus' : '🚇 ' + (est.linea === 'T' ? 'Tranvía' : 'Metro')) + ' a ' + s.nombre : null; }
llegarA(est) {
this.guardado.creditos = (this.guardado.creditos || 0) + 1;
if (est.cable) this.guardado.cablesUsados = (this.guardado.cablesUsados || 0) + 1;
if (!this.guardado.acto1.estaciones.includes(est.nombre)) this.guardado.acto1.estaciones.push(est.nombre);
this.guardado.acto1.ultima = est.nombre;
const { p } = this._actoActual();
if (p) { if (!p.estaciones.includes(est.nombre)) p.estaciones.push(est.nombre); p.ultima = est.nombre; }
const linea = this.lineas[est.linea], dato = est.dato || (linea && linea.hechos.length ? linea.hechos[(est.orden || 0) % linea.hechos.length] : null);
const delSeñor = dato ? { personaje: 'Señor Lugares', texto: est.nombre + ': ' + dato } : null;
if (!this._decir('bienvenida_rosalba_creditos', delSeñor) && delSeñor) this.hud.hablar([delSeñor]);
this.hud.avisar('◈ +1 Crédito · ' + (linea ? linea.nombre : 'El Transporte Público'));
this.alGuardar();
}
estado() {
const { A, p } = this._actoActual(), s = A && A.pasos[p.paso];
const dest = s ? (this._xz.get(A.id + ':' + s.id) || this._xz.get(s.id) || null) : null;
return { estaciones: this.estaciones.length, hojas: this.guardado.hojas || 0, creditos: this.guardado.creditos || 0, metros: Math.round(this.metros), vistos: [...this.guardado.valleVistos],
actosTerminados: this.actos.filter(x => this.guardado[x.id]?.terminado).map(x => x.id),
acto: { actoId: A ? A.id : 'acto1', paso: p.paso, id: s ? s.id : null, mision: s ? s.mision || null : null, misiones: [...(p.misiones || [])], reloj: this._reloj != null ? Math.round(this._reloj) : null, destino: dest, terminado: p.terminado, estaciones: [...p.estaciones], carrera: p.carrera || 0 }, neblina: this.ambiente ? this.ambiente.climaLocal === 'neblina' : null };
}
}
