export const VELOCIDADES = Object.freeze({ caminar: 3.5, correr: 7, bici: 11 });
export const MULTIPLICADORES = Object.freeze({ foot: .62, quad: .8, inline: .86, skate: .84, long: .88, scooter: .85, uni: .83, bike: .96, trike: .88, ebike: 1, escooter: .98, euc: 1, moped: 1.06, moto: 1.14, auto: 1.18, camion: 1.05, jetpack: 1.1 });
export function velocidadVehiculo(id) {
if (!Object.prototype.hasOwnProperty.call(MULTIPLICADORES, id)) throw new RangeError(`Vehículo desconocido: ${id}`);
return VELOCIDADES.bici * (MULTIPLICADORES[id] / MULTIPLICADORES.bike);
}
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
export function pasoArcade(estado, control, dt, { velocidadMax = 11, pie = false, manejo = 1 } = {}) {
if (!Number.isFinite(dt) || dt < 0 || !Number.isFinite(velocidadMax) || velocidadMax <= 0 || !Number.isFinite(manejo) || manejo <= 0) throw new RangeError('dt y velocidad máxima inválidos');
const { x = 0, z = 0, velocidad = 0, rumbo = 0 } = estado;
if (![x, z, velocidad, rumbo, control.avance ?? 0, control.giro ?? 0].every(Number.isFinite) || velocidad < 0) throw new RangeError('Estado o mando inválido');
const avance = limitar(control.avance ?? 0, 0, 1), giro = limitar(control.giro ?? 0, -1, 1);
const objetivo = velocidadMax * avance;
const tiempo = control.freno ? .7 : avance === 0 ? 1.35 : pie ? .25 : 1.8;
const meta = control.freno ? 0 : objetivo;
const cambio = velocidadMax * dt / tiempo;
const v = velocidad + limitar(meta - velocidad, -cambio, cambio);
const rumboNuevo = rumbo + giro * Math.PI * dt * manejo;
const activo = Math.min(dt, Math.abs(meta - velocidad) * tiempo / velocidadMax);
const distancia = (velocidad + v) * activo / 2 + v * (dt - activo);
const angulo = (rumbo + rumboNuevo) / 2;
return { ...estado, x: x + Math.sin(angulo) * distancia, z: z + Math.cos(angulo) * distancia, velocidad: v, rumbo: rumboNuevo };
}
export function perfilArcade(id, { correr = false } = {}) {
return id === 'foot' ? { velocidadMax: correr ? VELOCIDADES.correr : VELOCIDADES.caminar, pie: true } : { velocidadMax: velocidadVehiculo(id), pie: false };
}
export function adaptarVelocidad(estado, perfil) {
if (!Number.isFinite(estado.velocidad) || estado.velocidad < 0 || !Number.isFinite(perfil.velocidadMax) || perfil.velocidadMax <= 0) throw new RangeError('Estado o perfil inválido');
return { ...estado, velocidad: Math.min(estado.velocidad, perfil.velocidadMax) };
}
export const TIPOS_MOVIMIENTO = Object.freeze({
caminar: Object.freeze({ tAcel: .25, tFreno: .15, tRodar: .2, w0: 7.5, w1: 6, tw: .05, pie: true }),
correr: Object.freeze({ tAcel: .3, tFreno: .18, tRodar: .24, w0: 7.5, w1: 5.4, tw: .05, pie: true }),
ciclo: Object.freeze({ tAcel: 1.8, tFreno: .7, tRodar: 1.35, w0: 5, w1: 2.7, tw: .09 }),
tabla: Object.freeze({ tAcel: 1.6, tFreno: .65, tRodar: 1.45, w0: 5.6, w1: 3.1, tw: .08 }),
motor: Object.freeze({ tAcel: 1.9, tFreno: .75, tRodar: 1.4, w0: 3.6, w1: 2.1, tw: .12 }),
pesado: Object.freeze({ tAcel: 1.95, tFreno: .78, tRodar: 1.46, w0: 2.6, w1: 1.5, tw: .16 }),
vuelo: Object.freeze({ tAcel: 1.7, tFreno: .7, tRodar: 1.45, w0: 4.2, w1: 2.6, tw: .1 }),
});
export function perfilMovimiento(tipo, { velocidadMax, manejo = 1 } = {}) {
const T = TIPOS_MOVIMIENTO[tipo];
if (!T) throw new RangeError(`Tipo de movimiento desconocido: ${tipo}`);
const vmax = velocidadMax ?? (tipo === 'caminar' ? VELOCIDADES.caminar : tipo === 'correr' ? VELOCIDADES.correr : VELOCIDADES.bici);
if (!Number.isFinite(vmax) || vmax <= 0 || !Number.isFinite(manejo) || manejo <= 0) throw new RangeError('Perfil inválido');
return Object.freeze({ tipo, ...T, velocidadMax: vmax, manejo, pie: !!T.pie });
}
const angulo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function moverArcade(estado, mando, dt, perfil) {
const P = perfil;
if (!P || !Number.isFinite(dt) || dt < 0 || !Number.isFinite(P.velocidadMax)) throw new RangeError('dt o perfil inválidos');
const { x = 0, z = 0, rumbo = 0 } = estado, v0 = Math.max(0, Math.min(P.velocidadMax, estado.velocidad || 0)), w0 = estado.w || 0;
if (![x, z, rumbo, v0, w0].every(Number.isFinite)) throw new RangeError('Estado inválido');
const vmax = P.velocidadMax, wMax = (P.w1 + (P.w0 - P.w1) * limitar(1 - v0 / vmax, 0, 1)) * P.manejo;
let wObj = 0, vObj = 0, frenar = !!mando.freno, activo = false;
const m = limitar(mando.magnitud ?? 0, 0, 1);
if (Number.isFinite(mando.direccion) && m > 0) {
const da = angulo(rumbo, mando.direccion);
wObj = limitar(da * 6.5 - w0 * 0.25, -wMax, wMax);
vObj = vmax * m * (0.3 + 0.7 * Math.max(0, Math.cos(da))); activo = true;
} else if (mando.giro || mando.avance) {
wObj = -limitar(mando.giro ?? 0, -1, 1) * wMax;
vObj = vmax * limitar(mando.avance ?? 0, 0, 1); activo = vObj > 0;
}
const w = w0 + (wObj - w0) * (1 - Math.exp(-dt / P.tw));
let v;
if (frenar) v = Math.max(0, v0 - vmax / P.tFreno * dt);
else if (vObj > v0) v = Math.min(vObj, v0 + vmax / P.tAcel * dt);
else v = Math.max(vObj, v0 - vmax / (activo ? P.tFreno / 0.6 : P.tRodar) * dt);
const r = rumbo + w * dt, media = (rumbo + r) / 2, d = (v0 + v) / 2 * dt;
return { ...estado, x: x + Math.sin(media) * d, z: z + Math.cos(media) * d, rumbo: r, velocidad: v, w };
}
export const CHOQUE_PARED = Object.freeze({ refilon: Math.PI / 3, conserva: 0.7, golpe: 8.5, alinear: 5, empujeMin: 0.002 });
const finito2 = p => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]);
export function choquePared({ desde, quiso, quedo, velocidad, rumbo = 0, rozando = false, velocidadMax = Infinity, dt = 1 / 60 }, opciones = {}) {
const { refilon, conserva, golpe, alinear, empujeMin } = { ...CHOQUE_PARED, ...opciones };
if (!finito2(desde) || !finito2(quiso) || !finito2(quedo) || !Number.isFinite(velocidad) || velocidad < 0 || !Number.isFinite(rumbo)
|| !(velocidadMax > 0) || !Number.isFinite(dt) || dt < 0) throw new RangeError('choquePared: datos inválidos');
const dx = quiso[0] - desde[0], dz = quiso[1] - desde[1], paso = Math.hypot(dx, dz);
const ex = quedo[0] - quiso[0], ez = quedo[1] - quiso[1], empuje = Math.hypot(ex, ez);
if (empuje <= empujeMin || paso < 1e-9) return { tipo: 'libre', velocidad, rumbo, angulo: 0, golpe: false };
const ux = dx / paso, uz = dz / paso, nx = ex / empuje, nz = ez / empuje;
const contra = limitar(-(ux * nx + uz * nz), 0, 1);
const theta = Math.asin(contra), cos = Math.cos(theta);
if (theta < refilon) {
const tx = ux + contra * nx, tz = uz + contra * nz, borde = Math.atan2(tx, tz);
const giro = limitar(angulo(rumbo, borde), -alinear * dt, alinear * dt);
return { tipo: 'roce', velocidad: rozando ? velocidad : velocidad * Math.max(conserva, cos), rumbo: rumbo + giro, angulo: theta, golpe: false };
}
const queda = rozando ? Math.min(velocidad, velocidadMax * cos) : velocidad * cos;
return { tipo: 'frontal', velocidad: queda, rumbo, angulo: theta, golpe: !rozando && velocidad > golpe };
}
