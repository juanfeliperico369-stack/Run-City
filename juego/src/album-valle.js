import { THREE } from './motor.js';
export const RADIO = 9;
export const PREMIO = 10;
const VISTA = 320;
const COLOR = { escultura: 0xc98a3d, mural: 0xd2526e, mirador: 0x3f8a5c, historico: 0x2e5eaa };
export class Album {
constructor(datos, guardado) {
this.items = (datos && datos.items) || []; this.tipos = (datos && datos.tipos) || {};
if (!Array.isArray(guardado.albumValle)) guardado.albumValle = [];
this.g = guardado; this.vistos = new Set(guardado.albumValle);
}
tiene(id) { return this.vistos.has(id); }
alAlcance(x, z) { for (const it of this.items) if (!this.vistos.has(it.id) && Math.hypot(it.posicion[0] - x, it.posicion[1] - z) <= RADIO) return it; return null; }
recoger(id) { if (this.vistos.has(id) || !this.items.some(i => i.id === id)) return false; this.vistos.add(id); this.g.albumValle.push(id); return true; }
masCercano(x, z) { let m = null, d = Infinity; for (const it of this.items) if (!this.vistos.has(it.id)) { const k = Math.hypot(it.posicion[0] - x, it.posicion[1] - z); if (k < d) { d = k; m = it; } } return m ? { item: m, d } : null; }
get progreso() { return { tiene: this.vistos.size, total: this.items.length }; }
porTipo() { const r = {}; for (const it of this.items) { const t = (r[it.tipo] ||= { nombre: this.tipos[it.tipo] || it.tipo, tiene: 0, total: 0 }); t.total++; if (this.vistos.has(it.id)) t.tiene++; } return r; }
}
export class AlbumValle {
constructor({ escena, mundo, datos, guardado }) {
this.escena = escena; this.mundo = mundo; this.album = new Album(datos, guardado);
this.estampas = new Map(); this.t = 0; this.alRecoger = null; this.activo = true;
const geo = new THREE.BoxGeometry(0.9, 1.2, 0.08), borde = new THREE.BoxGeometry(1.06, 1.36, 0.05);
this._geo = geo; this._borde = borde; this._mat = {};
for (const [t, c] of Object.entries(COLOR)) this._mat[t] = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 });
this._crema = new THREE.MeshLambertMaterial({ color: 0xe8e4c4, emissive: 0xe8e4c4, emissiveIntensity: 0.25 });
}
_poner(it) {
const q = this.mundo.resolver?.(it.posicion[0], it.posicion[1], 1.5);
if (q && Number.isFinite(q[0]) && Number.isFinite(q[1])) it.posicion = [q[0], q[1]];
const [x, z] = it.posicion, s = this.mundo.superficie(x, z);
if (!s || !Number.isFinite(s.h)) return null;
const g = new THREE.Group(), cara = new THREE.Mesh(this._geo, this._mat[it.tipo] || this._crema), marco = new THREE.Mesh(this._borde, this._crema);
marco.position.z = -0.03; g.add(marco, cara);
g.position.set(x, s.h + 1.6, -z); g.userData.y0 = s.h + 1.6; g.name = 'album-' + it.id;
this.escena.add(g); return g;
}
_quitar(id) { const g = this.estampas.get(id); if (g) { this.escena.remove(g); this.estampas.delete(id); } }
paso(dt, j, { menosMovimiento = false } = {}) {
if (!this.activo) return null;
this.t += dt; const m = this.mundo;
for (const it of this.album.items) {
const d = Math.hypot(it.posicion[0] - j.x, it.posicion[1] - j.z), puesta = this.estampas.has(it.id);
if (this.album.tiene(it.id) || d > VISTA) { if (puesta) this._quitar(it.id); continue; }
if (!puesta && m.datos.has(m.idSector(it.posicion[0], it.posicion[1]))) { const g = this._poner(it); if (g) this.estampas.set(it.id, g); }
}
for (const g of this.estampas.values()) { g.rotation.y = menosMovimiento ? 0.6 : this.t * 1.4; g.position.y = g.userData.y0 + (menosMovimiento ? 0 : Math.sin(this.t * 2) * 0.12); }
const it = this.album.alAlcance(j.x, j.z);
if (it && this.album.recoger(it.id)) { this._quitar(it.id); this.alRecoger?.(it, this.album.progreso); return it; }
return null;
}
estado() { return { ...this.album.progreso, puestas: this.estampas.size }; }
}
