import { RS } from './corredor.js';
const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));
export function faseRS(t, pos, C, eje = 0) {
const L = C.ciclo; let f = (t + (pos[0] * 7 + pos[1] * 3) % L) % L; if (f < 0) f += L;
let verde = C.verde;
if (eje === 1) { const r = C.todoRojo ?? 0.5; f = ((f - C.verde - C.ambar - r) % L + L) % L; verde = L - C.verde - 2 * C.ambar - 2 * r; }
if (f < verde) return Math.max(0, RS.TG - (verde - f));
if (f < verde + C.ambar) return RS.TG + (f - verde) / C.ambar * RS.TY;
return RS.TG + RS.TY + (f - verde - C.ambar) / (L - verde - C.ambar) * RS.TR;
}
export class FuenteValle {
constructor({ mundo, alturas, ciclo, trafico = null, semaforo = n => n.cruce === 'semaforo', eje = () => 0 }) {
if (typeof alturas !== 'function' || typeof ciclo !== 'function') throw new Error('FuenteValle necesita alturas(t, h0) y ciclo()');
Object.assign(this, { mundo, alturas, ciclo, trafico, semaforo, eje }); this.fin = null;
}
empezar(tramo, alFrente) { this.fin = { tramo, nodo: alFrente ? tramo.hasta : tramo.desde }; }
perfil(t, reves = false) {
const M = this.mundo, n0 = M.nodos.get(t.desde);
let p3 = this.alturas(t, n0 && Number.isFinite(n0.altura_m) ? n0.altura_m : 0);
if (reves) p3 = p3.slice().reverse();
if (M.superficie && M.datos && M.idSector) for (const q of p3) {
if (!M.datos.has(M.idSector(q[0], q[2]))) continue;
const s = M.superficie(q[0], q[2], q[1] + 1.5); if (s && Number.isFinite(s.h) && Math.abs(s.h - q[1]) < 4) q[1] = s.h;
}
return p3;
}
_salidas(nodo, llega) {
const todos = this.mundo._tramosDeNodo(nodo).filter(t => t !== llega && t.puntos && t.puntos.length >= 2 && (t.desde === nodo || t.hasta === nodo));
const ciclo = todos.filter(t => t.red === 'ciclovia');
return ciclo.length ? ciclo : todos.filter(t => t.red === 'vial');
}
_opcion(t, nodo, rumbo) {
const reves = t.desde !== nodo, pts = reves ? [...t.puntos].reverse() : t.puntos;
let k = 1; while (k < pts.length - 1 && Math.hypot(pts[k][0] - pts[0][0], pts[k][1] - pts[0][1]) < 6) k++;
const giro = angulo(Math.atan2(pts[k][0] - pts[0][0], pts[k][1] - pts[0][1]) - rumbo);
return { tramo: t, reves, giro, nodo, nombre: t.nombre || '' };
}
_seguir(co, op) {
co.ruta.agregar(this.perfil(op.tramo, op.reves).slice(1));
this.fin = { tramo: op.tramo, nodo: op.reves ? op.tramo.desde : op.tramo.hasta };
}
extender(co) {
const R = co.ruta, F = this.fin; if (!F || R.n < 2) return false;
const u = R.p[R.n - 1], a = R.punto(R.L - 6), rumbo = Math.atan2(u[0] - a[0], u[2] - a[2]), nodo = F.nodo, N = this.mundo.nodos.get(nodo);
let salidas = this._salidas(nodo, F.tramo).map(t => this._opcion(t, nodo, rumbo));
if (!salidas.length) salidas = [this._opcion(F.tramo, nodo, rumbo)];
const defecto = salidas.reduce((m, o) => Math.abs(o.giro) < Math.abs(m.giro) ? o : m), sNodo = R.L, iNodo = R.n - 1;
this._seguir(co, defecto);
if (salidas.length > 1) co.esquina(sNodo, iNodo, salidas, defecto);
if (N && this.semaforo(N) && Array.isArray(N.posicion)) {
const pos = N.posicion, tr = this.trafico, e = this.eje(N, Math.sin(rumbo), Math.cos(rumbo)) === 1 ? 1 : 0;
co.cruce(sNodo, { fase: t => faseRS(tr ? tr.t : t, pos, this.ciclo(), e), real: !!(tr && tr.activo), pos, nodo, eje: e });
}
return true;
}
tomar(co, c, op) { this._seguir(co, op); }
}
