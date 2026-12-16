const valido = m => typeof m === 'string' && /^[a-z][a-z0-9-]{0,30}$/.test(m), vacio = () => ({ id: 0, origen: '', destino: '' });
export function pendiente(g) {
const v = g?.vuelo;
return v && Number.isSafeInteger(v.id) && v.id > 0 && valido(v.origen) && valido(v.destino) && v.origen !== v.destino ? v : null;
}
export function prepararVuelo(g, origen, destino, guardar) {
const sec = g.vueloSecuencia ?? 0;
if (!valido(origen) || !valido(destino) || origen === destino || pendiente(g) || !Number.isSafeInteger(sec) || sec < 0 || sec >= Number.MAX_SAFE_INTEGER) return false;
const n = { ...g, mundo: origen, vueloSecuencia: sec + 1, vuelo: { id: sec + 1, origen, destino } };
if (!guardar(n)) return false;
Object.assign(g, n); return true;
}
export function resolverVuelo(g, mundo, guardar) {
const v = pendiente(g); if (!v) return 'ninguno';
const ajeno = mundo !== v.destino && mundo !== v.origen, n = { ...g, vuelo: vacio(), ...(ajeno ? {} : { mundo }) };
if (!guardar(n)) return 'error';
Object.assign(g, n); return ajeno ? 'ajeno' : mundo === v.destino ? 'confirmado' : 'cancelado';
}
export function distanciaRodada(a, b, dt) {
if (!a || !b || !Number.isFinite(dt) || dt <= 0 || dt > 0.25 || !['bike', 'ebike'].includes(a.vehiculo) || a.vehiculo !== b.vehiculo || !a.enSuelo || !b.enSuelo) return 0;
const d = Math.hypot(b.x - a.x, b.z - a.z);
return Number.isFinite(d) && d <= Math.max(1, Math.max(a.velocidad || 0, b.velocidad || 0) * dt + 0.15) ? d : 0;
}
