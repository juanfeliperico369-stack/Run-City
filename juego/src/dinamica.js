export const G = 9.81;
const kmh = v => v / 3.6, limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
export const VEHICULOS = Object.freeze({
quad: { vmax: 26, acel: 3.0, kv: 0.4, fis: 1.15, freno: 3.4, roce: 0.22, agarre: 6.8, radio: 1.5, man: 1.6, alfa: 10, salto: 3.0, inclina: 'tabla', base: 0.25 },
inline: { vmax: 32, acel: 3.2, kv: 0.4, fis: 1.15, freno: 3.6, roce: 0.18, agarre: 7.0, radio: 1.5, man: 1.6, alfa: 10, salto: 3.0, inclina: 'tabla', base: 0.3 },
skate: { vmax: 26, acel: 3.0, kv: 0.4, fis: 1.15, freno: 3.0, roce: 0.2, agarre: 6.6, radio: 1.8, man: 1.6, alfa: 9, salto: 3.2, inclina: 'tabla', base: 0.45 },
long: { vmax: 30, acel: 2.9, kv: 0.4, fis: 1.15, freno: 3.0, roce: 0.16, agarre: 6.6, radio: 2.3, man: 1.6, alfa: 8, salto: 2.8, inclina: 'tabla', base: 0.75 },
scooter: { vmax: 24, acel: 3.0, kv: 0.4, fis: 1.15, freno: 3.8, roce: 0.22, agarre: 6.8, radio: 1.5, man: 1.6, alfa: 10, salto: 2.9, inclina: 'dos', base: 0.7 },
uni: { vmax: 20, acel: 2.6, kv: 0.4, fis: 1.15, freno: 3.2, roce: 0.25, agarre: 6.2, radio: 1.0, man: 1.4, alfa: 11, salto: 2.6, inclina: 'dos', base: 0.3 },
bike: { vmax: 35, acel: 3.2, kv: 0.32, fis: 1.15, freno: 5.5, roce: 0.14, agarre: 7.2, radio: 2.4, man: 1.7, alfa: 9, salto: 3.0, inclina: 'dos', base: 1.05 },
trike: { vmax: 26, acel: 2.8, kv: 0.32, fis: 1.15, freno: 5.0, roce: 0.2, agarre: 5.2, radio: 2.4, man: 1.7, alfa: 7.5, salto: 0, inclina: 'carro', base: 1.1 },
ebike: { vmax: 38, acel: 3.4, kv: 0.55, fis: 1.15, freno: 5.5, roce: 0.14, agarre: 7.2, radio: 2.4, man: 1.7, alfa: 9, salto: 2.4, inclina: 'dos', base: 1.1 },
escooter: { vmax: 30, acel: 3.2, kv: 0.55, fis: 1.15, freno: 4.4, roce: 0.18, agarre: 6.8, radio: 1.7, man: 1.6, alfa: 10, salto: 2.2, inclina: 'dos', base: 0.9 },
euc: { vmax: 38, acel: 3.2, kv: 0.55, fis: 1.15, freno: 4.2, roce: 0.18, agarre: 6.8, radio: 1.1, man: 1.6, alfa: 10, salto: 2.2, inclina: 'dos', base: 0.4 },
moped: { vmax: 60, acel: 4.0, kv: 0.42, fis: 1.25, freno: 7.0, roce: 0.25, agarre: 7.2, radio: 2.6, man: 1.8, alfa: 7.5, salto: 0, inclina: 'dos', base: 1.25, motor: true },
moto: { vmax: 110, acel: 7.0, kv: 0.38, fis: 1.6, freno: 8.5, roce: 0.3, agarre: 8.2, radio: 2.8, man: 1.8, alfa: 7, salto: 0, inclina: 'dos', base: 1.4, motor: true },
auto: { vmax: 110, acel: 5.8, kv: 0.42, fis: 1.6, freno: 8.0, roce: 0.3, agarre: 7.8, radio: 5.0, man: 2.3, alfa: 5, salto: 0, inclina: 'carro', base: 2.6, motor: true, rolido: 0.0065 },
camion: { vmax: 80, acel: 2.8, kv: 0.45, fis: 1.3, freno: 6.2, roce: 0.35, agarre: 4.6, radio: 8.5, man: 2.2, alfa: 3, salto: 0, inclina: 'carro', base: 3.8, motor: true },
deportivo: { vmax: 200, acel: 6.5, kv: 0.3, fis: 1, freno: 9, roce: 0.25, agarre: 9, radio: 5.5, man: 2.0, alfa: 4.5, salto: 0, inclina: 'carro', base: 2.6, motor: true, rolido: 0.005 },
formula: { vmax: 280, acel: 10, kv: 0.3, fis: 1, freno: 14, roce: 0.2, agarre: 16, radio: 4.5, man: 2.0, alfa: 6, salto: 0, inclina: 'carro', base: 3.6, motor: true, rolido: 0.0015 },
stock: { vmax: 250, acel: 8, kv: 0.3, fis: 1, freno: 10, roce: 0.3, agarre: 11, radio: 6, man: 2.0, alfa: 4, salto: 0, inclina: 'carro', base: 2.8, motor: true, rolido: 0.004 }
});
export function perfilDinamico(id, extraVel = 1, extraManejo = 1) {
const V = VEHICULOS[id]; if (!V) return null;
const vmax = kmh(V.vmax) * extraVel, acel = V.acel * extraVel;
const vk = vmax * V.kv, vfis = vmax * (V.fis || 1.15);
return { ...V, id, vmax, acel, vk, aire: Math.max(0, (acel * vk / vfis - V.roce) / (vfis * vfis)), agarre: V.agarre * extraManejo };
}
export const omegaMax = (P, v) => Math.min(Math.max(v, P.man) / P.radio, P.agarre / Math.max(v, 0.5));
export function velocidadCurva(P, err) {
const a = Math.abs(err); if (a <= 0.35) return Infinity;
if (a > 1.9) return 2.5;
const R = Math.max(P.radio, 7 + 45 * Math.pow(limitar((1.6 - a) / 1.25, 0, 1), 2));
return Math.sqrt(P.agarre * R);
}
const SUBE = 4.2;
const empuje = (P, v, u, pend = 0) => {
const cuesta = pend > 0 ? P.roce + G * pend / Math.sqrt(1 + pend * pend) + 0.3 : 0;
return u * Math.min(Math.max(P.acel, Math.min(SUBE, cuesta)), P.acel * P.vk / Math.max(v, 0.1));
};
const resistencia = (P, v, pend) => (v > 0.02 ? P.roce + P.aire * v * v : 0) + G * pend / Math.sqrt(1 + pend * pend);
export function pasoDinamico(s, c, dt, P) {
let v = Math.max(0, s.v), w = s.w || 0;
const pend = limitar(c.pend || 0, -0.45, 0.45), libre = Number.isFinite(c.err);
let vObj = limitar(c.avance || 0, 0, 1) * P.vmax;
if (libre) vObj = Math.min(vObj, velocidadCurva(P, c.err));
const tope = vObj < 0.05 ? 0 : P.motor ? vObj + 0.6 : vObj >= P.vmax * 0.99 ? P.vmax * 1.45 : vObj + 0.6;
const fuerte = libre && Math.abs(c.err) > 0.9 ? 0.8 : P.motor ? 0.55 : 0.5;
const res = resistencia(P, v, pend), aMax = empuje(P, v, 1, pend);
let a, u = 0;
if (c.freno) a = -P.freno - res;
else if (v < vObj) {
u = limitar((res + 2.2 * (vObj - v)) / Math.max(aMax, 1e-6), 0, 1);
a = empuje(P, v, u, pend) - res;
} else if (v > tope) a = -Math.min(P.freno * fuerte, 0.6 + 2 * (v - tope)) - res;
else a = -res;
let v2 = v + a * dt;
if (v2 < 0) v2 = 0;
const vm = (v + v2) / 2, wMax = omegaMax(P, vm);
let wObj;
if (libre) { const e = c.err, ae = Math.abs(e); wObj = Math.sign(e) * Math.min(wMax, 4.5 * ae, Math.sqrt(2 * P.alfa * 0.8 * ae)); }
else wObj = limitar(c.giro || 0, -1, 1) * wMax;
const dw = P.alfa * dt; w = w + limitar(wObj - w, -dw, dw);
w = limitar(w, -wMax, wMax);
const rumbo = s.rumbo + w * dt, rm = s.rumbo + w * dt / 2, d = vm * dt;
return { x: s.x + Math.sin(rm) * d, z: s.z + Math.cos(rm) * d, v: v2, rumbo, w, a: (v2 - v) / dt, lat: vm * w, u };
}
export function poseDinamica(q, P, { v, w, a, pend }, dt, menosMovimiento = false) {
const lat = v * w;
let alabeo = 0, cab = Math.atan(limitar(pend || 0, -0.45, 0.45)), tau = 0.16;
if (P.inclina === 'dos') { alabeo = -Math.atan(lat / G); cab += limitar(a, -8, 4) * 0.004; tau = 0.18; }
else if (P.inclina === 'tabla') { alabeo = -0.6 * Math.atan(lat / G); tau = 0.14; }
else { alabeo = limitar(lat, -9, 9) * (P.rolido ?? (P.id === 'camion' ? 0.011 : 0.008)); cab += limitar(a, -8, 4) * 0.006; tau = 0.22; }
if (menosMovimiento) alabeo *= 0.5;
alabeo = limitar(alabeo, -0.55, 0.55);
const k = 1 - Math.exp(-dt / tau);
q.alabeo += (alabeo - q.alabeo) * k; q.cabeceo += (cab - q.cabeceo) * Math.min(1, k * 1.4);
return q;
}
