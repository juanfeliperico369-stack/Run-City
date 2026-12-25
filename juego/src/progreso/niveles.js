export const NIVEL_MAX = 100, POR_TEMPORADA = 10;
export const VALOR = Object.freeze({ metros: 0.06, entregas: 12, perfectas: 8, rozadas: 3, trucos: 4, esquinas: 10, civicos: 25, duelos: 40, poderes: 4,
perdidas: 60, pistas: 80, misiones: 140, logros: 50, album: 40, encargos: 45, mentores: 110, postales: 40, rachas: 60, circuitos: 90 });
export const XP_PEDIDO = 200, XP_GUIA = 400;
export const BASE_PROGRESO = Object.freeze({ v: 0, xp: 0, nivel: 1, superados: [], pedidos: [], intentos: 0, anuncios: 0, propios: [], abierto: false,
edicion: '', golpe: '', titulo: '', visto: 1,
cuenta: { entregas: 0, perfectas: 0, rozadas: 0, trucos: 0, esquinas: 0, civicos: 0, duelos: 0, poderes: 0, impulsos: 0, baranda: 0, saltos: 0, rachas: 0, carreras: 0 },
medido: { metros: 0, perdidas: 0, pistas: 0, misiones: 0, logros: 0, album: 0, encargos: 0, mentores: 0, postales: 0, circuitos: 0, entregas: 0, perfectas: 0, rozadas: 0, trucos: 0, esquinas: 0, civicos: 0, duelos: 0, poderes: 0, rachas: 0 } });
export const xpDeNivel = (n, xp) => xp.base + xp.paso * n;
export const xpHasta = (n, xp) => { const k = Math.max(0, n - 1); return k * xp.base + xp.paso * k * (k + 1) / 2; };
export const temporadaDe = nivel => Math.min(10, Math.floor((Math.max(1, nivel) - 1) / POR_TEMPORADA) + 1);
export function tomarMedidas(g) {
const p = g.progreso, c = p.cuenta, n = a => Array.isArray(a) ? a.length : 0;
const misiones = (g.prologo?.terminado ? 5 : g.prologo?.mision || 0) + n(g.acto1?.misiones) + n(g.acto2?.misiones) + n(g.acto3?.misiones) + (g.guatape?.terminada ? 1 : 0);
const circuitos = ['calle', 'pista', 'ovalo'].reduce((s, k) => s + (g.carreras?.[k]?.corridas || 0), 0);
return { ...c, metros: Math.floor(g.distancia_m || 0), entregas: c.entregas + (g.entregas || 0), perdidas: n(g.perdidas), pistas: n(g.pistas), misiones, logros: n(g.logros),
album: n(g.albumValle), encargos: g.encargosHechos || 0, mentores: n(g.mentoresHechos), postales: (g.valleVistos || []).filter(x => String(x).startsWith('easter_egg')).length, circuitos };
}
export class Niveles {
constructor(cfg) {
this.cfg = cfg; this.xp = cfg.xp;
this.premios = new Map(cfg.premios.map(p => [p.nivel, p]));
this.temporadas = cfg.temporadas;
}
temporada(nivel) { return this.temporadas[temporadaDe(nivel) - 1]; }
tope(p) { const falta = this.temporadas.find(t => !p.superados.includes(t.id)); return falta ? falta.n * POR_TEMPORADA : NIVEL_MAX; }
preparar(g, { nueva, vehiculos }) {
const p = g.progreso; if (p.v) return [];
p.v = 1; p.golpe = 'to_base';
if (nueva) { p.medido = this._foto(g); return []; }
for (const v of vehiculos) if (!g.comprados.includes(v)) g.comprados.push(v);
const antes = this.avanzar(g); p.anuncios = 0; p.visto = p.nivel; return antes;
}
_foto(g) { const m = tomarMedidas(g), f = {}; for (const k of Object.keys(BASE_PROGRESO.medido)) f[k] = m[k] || 0; return f; }
avanzar(g) {
const p = g.progreso, m = tomarMedidas(g), sucesos = []; let gana = 0;
for (const k of Object.keys(BASE_PROGRESO.medido)) {
const d = (m[k] || 0) - (p.medido[k] || 0); if (!(d > 0)) continue;
if (k === 'metros' && d < 50) continue;
gana += d * (VALOR[k] || 0); p.medido[k] = m[k];
}
const t = this.temporada(p.nivel);
for (const [i, ped] of t.pedidos.entries()) {
const id = t.id + ':' + i;
if (!p.pedidos.includes(id) && (m[ped.medida] || 0) >= ped.meta) { p.pedidos.push(id); gana += XP_PEDIDO; sucesos.push({ tipo: 'pedido', id, texto: ped.texto, xp: XP_PEDIDO }); }
}
if (gana) p.xp += gana;
return sucesos.concat(this._subir(p));
}
_subir(p) {
const s = [], tope = this.tope(p);
while (p.nivel < tope && p.xp >= xpHasta(p.nivel + 1, this.xp)) {
p.nivel++; if (!p.abierto) p.anuncios = Math.min(100, p.anuncios + 1);
s.push({ tipo: 'nivel', nivel: p.nivel, premio: this.premios.get(p.nivel) || null, abre: p.nivel % POR_TEMPORADA === 1 ? this.temporada(p.nivel) : null });
}
return s;
}
barra(p) {
if (p.nivel >= NIVEL_MAX) return { tiene: 1, pide: 1, parte: 1, espera: !p.superados.includes(this.temporadas[9].id) };
const a = xpHasta(p.nivel, this.xp), pide = xpDeNivel(p.nivel, this.xp), tiene = Math.max(0, p.xp - a);
return { tiene: Math.floor(Math.min(tiene, pide)), pide, parte: Math.min(1, tiene / pide), espera: p.nivel >= this.tope(p) };
}
marca(p, t = this.temporada(p.nivel)) {
const baja = p.superados.includes(t.id) ? 1 : Math.max(0.4, 1 - 0.04 * Math.max(0, p.intentos - 3)), m = t.marca;
return { medida: m.medida, meta: m.meta >= 100 ? Math.round(m.meta * baja / 50) * 50 : Math.max(1, Math.round(m.meta * baja)), original: m.meta, rebajada: baja < 1 };
}
sumarCarrera(g, r) {
const p = g.progreso, c = p.cuenta, mas = (k, v) => { if (v > 0) c[k] = Math.round((c[k] || 0) + v); };
mas('entregas', r.entregas); mas('perfectas', r.perfectas); mas('rozadas', r.rozadas); mas('trucos', r.trucos); mas('esquinas', r.esquinas); mas('civicos', r.civico); mas('duelos', r.duelos);
mas('poderes', r.poderes); mas('impulsos', r.impulsos); mas('baranda', r.baranda); mas('saltos', r.saltos); c.carreras++;
const s = [], t = this.temporada(p.nivel);
if (!p.superados.includes(t.id) && r.distancia > 80) {
const m = this.marca(p, t), hizo = r[m.medida] || 0;
if (hizo >= m.meta) { p.superados.push(t.id); p.intentos = 0; p.xp += XP_GUIA; if (!p.titulo || this._esTitulo(p.titulo)) p.titulo = t.id; s.push({ tipo: 'guia', temporada: t, hizo, meta: m.meta, xp: XP_GUIA }); }
else { p.intentos++; s.push({ tipo: 'casi', temporada: t, hizo, meta: m.meta, falta: m.meta - hizo }); }
}
return s.concat(this.avanzar(g));
}
_esTitulo(id) { return this.temporadas.some(t => t.id === id); }
saltar(g, n) {
const p = g.progreso, nivel = (Math.max(1, Math.min(10, n)) - 1) * POR_TEMPORADA + 1;
for (const t of this.temporadas) if (t.n < n && !p.superados.includes(t.id)) p.superados.push(t.id);
if (nivel > p.nivel) { p.nivel = nivel; p.xp = Math.max(p.xp, xpHasta(nivel, this.xp)); }
p.intentos = 0; return p.nivel;
}
}
export function esSuyo(g, tipo, id, abierto = false) {
if (abierto || g.progreso.abierto) return true;
if (tipo === 'vehiculo') return id === 'foot' || g.comprados.includes(id);
if (tipo === 'edicion' || tipo === 'golpe') return id === 'ed_rotativa' || id === 'to_base' || g.progreso.propios.includes(id);
if (tipo === 'titulo') return g.progreso.superados.includes(id);
return g.cosComprados.includes(id);
}
export function darPremio(g, tipo, id) {
const lista = tipo === 'vehiculo' ? g.comprados : tipo === 'edicion' || tipo === 'golpe' ? g.progreso.propios : tipo === 'titulo' ? null : g.cosComprados;
if (!lista || lista.includes(id)) return false;
lista.push(id); return true;
}
