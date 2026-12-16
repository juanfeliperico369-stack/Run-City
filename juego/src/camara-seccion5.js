export const PERSPECTIVAS = Object.freeze([
Object.freeze({ id: 'maqueta', nombre: 'Maqueta (vista de pájaro)', zoom: 0.18 }),
Object.freeze({ id: 'justa', nombre: 'Justa', zoom: 0.36 }),
Object.freeze({ id: 'cercano', nombre: 'Rumbo cercano', zoom: 0.69 })
]);
export class CamaraSeccion5 {
constructor({ Camara, aplicarPose, Obstaculos, MarcoTerritorial = null, camara3, terreno, aspecto }) {
this.obst = new Obstaculos();
this.marco=MarcoTerritorial?new MarcoTerritorial({norteCorrecto:true}):null;
this.motor = new Camara({ colisiones: this.obst, terreno: this.marco?terreno:(x,zEscena)=>terreno(x,-zEscena), aspecto, norteCorrecto:!!this.marco });
Object.assign(this, { cam: camara3, aplicarPose, yaw: 0, pausaManualSeg: 0, _rev: -1, _colocada: false, enCarrera: false });
}
objetivo(e) {
const o = { x: e.x, y: e.y, z: this.marco?e.z:-e.z, rumbo: this.marco?e.rumbo:Math.PI-e.rumbo, rapidez: Math.max(0, e.velocidad || 0) };
if (this.enCarrera) o.rumboVia = o.rumbo;
return o;
}
obstaculosDe(mundo, e = null) {
const rev=mundo.revisionObs??mundo.nObs, cerca=!!(e&&mundo.edificiosCerca);
if (rev === this._rev && (!cerca || (this._oc && Math.hypot(e.x - this._oc.x, e.z - this._oc.z) < 40))) return;
this._rev=rev; this.obst.limpiar(); if (cerca) this._oc = { x: e.x, z: e.z };
for (const o of cerca ? mundo.edificiosCerca(e.x, e.z, 160) : mundo.edificios()) this.obst.agregar({ id: o.id, huella: this.marco?o.huella:o.huella.map(([x,z])=>[x,-z]), base_m: o.base, altura_m: o.alto });
}
set aspecto(a) { this.motor.aspecto = a; }
sensacion(s) {
const base = this._velBase || (this._velBase = this.motor.p.velocidad);
this.motor.p = { ...this.motor.p, velocidad: s ? Object.freeze({ desde: s.desde, hasta: s.hasta, distancia: s.distancia, fov: s.fov * Math.PI / 180 }) : base };
}
paso(dt, e) {
if (!this._colocada) { this.motor.colocar(this.objetivo(e)); this._colocada = true; }
this.motor.paso(dt, this.objetivo(e));
}
colocar(e) { this.motor.colocar(this.objetivo(e)); this._colocada = true; }
dibujar(alfa) {
const pose = this.motor.pose(alfa); this.aplicarPose(this.cam, pose, this.marco?{marco:this.marco}:undefined);
const dx=pose.blanco.x-pose.ojo.x,dzSector=(this.marco?1:-1)*(pose.blanco.z-pose.ojo.z);
if(Math.hypot(dx,dzSector)>1e-3)this.yaw=Math.atan2(-dx,dzSector);
return this.marco?{...this.marco.pose(pose),oclusion:this.marco.oclusion(pose.oclusion)}:pose;
}
get zoom() { return this.motor.zoom; }
get zoomObj() { return this.motor.zoomObj; }
get blanco() { return this.marco&&this.motor.blanco?this.marco.punto(this.motor.blanco):this.motor.blanco; }
orbitarManual(giro = 0, inclinar = 0) { if (giro) this.motor.girar(this.marco?-giro:giro); if (inclinar) this.motor.inclinar(inclinar); }
ajustarZoom(d) { this.motor.acercar(d); }
centrar() { this.motor.centrar(); if (this.iPersp != null) this.motor.fijarZoom(PERSPECTIVAS[this.iPersp].zoom); }
perspectiva(id = 'siguiente') {
const i = id === 'siguiente' ? ((this.iPersp ?? 0) + 1) % PERSPECTIVAS.length : Math.max(0, PERSPECTIVAS.findIndex(p => p.id === id));
this.iPersp = i; this.motor.fijarZoom(PERSPECTIVAS[i].zoom); return PERSPECTIVAS[i];
}
get perspectivaActual() { return this.iPersp == null ? null : PERSPECTIVAS[this.iPersp].id; }
alEntrarCarrera() { this.enCarrera = true; this.motor.entrarCarrera(); }
alSalirCarrera() { this.enCarrera = false; this.motor.salirCarrera(); }
estado() { const e=this.motor.estado(); return this.marco?{...e,guinada:this.marco.rumbo(e.guinada),marcoTerritorial:true}:{...e,marcoTerritorial:false}; }
}
