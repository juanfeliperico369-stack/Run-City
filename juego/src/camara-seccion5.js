/* Run City · la cámara única del § 5 del motor (motor/src/camara/camara.js) con la interfaz que ya usa el juego.
   El motor trabaja en coordenadas de escena (x, y, z) con el rumbo 0 hacia +z; el juego, en las del sector (x, z al norte)
   con el rumbo 0 al norte, y dibuja el norte en −z para que el mapa no quede al revés (como en un espejo). Aquí se traduce:
   z de escena = −z del sector. Con MarcoTerritorial el motor conserva datos y convierte al render; la ruta antigua se conserva sólo para versiones sin el módulo.
   - paso(dt, e): un paso fijo de la cámara siguiendo al jugador (e: x, z, y, rumbo y velocidad en el sector);
   - dibujar(alfa): pone la pose interpolada en la cámara de Three.js (aplicarPose) y devuelve la pose;
   - yaw: hacia dónde mira la cámara, con la convención del juego (adelante en el sector = (−sen yaw, cos yaw));
   - orbitarManual, ajustarZoom y centrar: los gestos y el botón ◎; entrarCarrera y salirCarrera: la persecución del § 6;
   - los edificios armados son sus obstáculos (el brazo nunca entra a un edificio). */
/* las perspectivas que se cambian mientras se juega (el pedido del autor del 28‑nov, con PAKO 2 como norte): son puntos del
   mismo acercamiento de la cámara única (el pellizco y la rueda siguen libres entre ellas). Con el perfil del § 5 del motor:
   Maqueta ≈ 66 m a 56° (la vista de pájaro), Justa ≈ 27 m a 45° (por defecto desde el 29‑dic, H04 de la auditoría: con la maqueta el
   repartidor medía unos 15 px) y Rumbo cercano ≈ 15 m a 35°. */
export const PERSPECTIVAS = Object.freeze([
  Object.freeze({ id: 'maqueta', nombre: 'Maqueta (vista de pájaro)', zoom: 0.18 }),
  Object.freeze({ id: 'justa', nombre: 'Justa', zoom: 0.48 }),
  Object.freeze({ id: 'cercano', nombre: 'Rumbo cercano', zoom: 0.69 })
]);

export class CamaraSeccion5 {
  constructor({ Camara, aplicarPose, Obstaculos, MarcoTerritorial = null, camara3, terreno, aspecto }) {
    this.obst = new Obstaculos();
    // El motor nuevo recibe el territorio sin reflejar; sólo su adaptador convierte la pose a Three.
    this.marco=MarcoTerritorial?new MarcoTerritorial({norteCorrecto:true}):null;
    this.motor = new Camara({ colisiones: this.obst, terreno: this.marco?terreno:(x,zEscena)=>terreno(x,-zEscena), aspecto, norteCorrecto:!!this.marco });
    Object.assign(this, { cam: camara3, aplicarPose, yaw: 0, pausaManualSeg: 0, _rev: -1, _colocada: false, enCarrera: false });
  }
  objetivo(e) {
    const o = { x: e.x, y: e.y, z: this.marco?e.z:-e.z, rumbo: this.marco?e.rumbo:Math.PI-e.rumbo, rapidez: Math.max(0, e.velocidad || 0) };
    if (this.enCarrera) o.rumboVia = o.rumbo;
    return o;
  }
  /* los obstáculos: los edificios ya armados a menos de 160 m del jugador (la cámara nunca se aleja más de unos 85 m), en
     coordenadas de escena; se rehacen cuando el mundo cambia o el jugador se mueve 40 m. Antes entraban todos los edificios
     armados (unos 12 000 en el valle denso) cada vez que se armaba o se soltaba un sector (2‑dic) */
  obstaculosDe(mundo, e = null) {
    const rev=mundo.revisionObs??mundo.nObs, cerca=!!(e&&mundo.edificiosCerca);
    if (rev === this._rev && (!cerca || (this._oc && Math.hypot(e.x - this._oc.x, e.z - this._oc.z) < 40))) return;
    this._rev=rev; this.obst.limpiar(); if (cerca) this._oc = { x: e.x, z: e.z };
    for (const o of cerca ? mundo.edificiosCerca(e.x, e.z, 160) : mundo.edificios()) this.obst.agregar({ id: o.id, huella: this.marco?o.huella:o.huella.map(([x,z])=>[x,-z]), base_m: o.base, altura_m: o.alto });
  }
  set aspecto(a) { this.motor.aspecto = a; }
  /* la sensación de velocidad de cada vehículo (3‑dic: los km/h son los reales, la sensación es la rápida): la cámara se aleja
     (distancia, fracción) y abre el lente (fov, grados) entre «desde» y «hasta» (m/s). null vuelve a la del motor */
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
  /* una perspectiva por su id, o la siguiente ('siguiente'); devuelve la elegida */
  perspectiva(id = 'siguiente') {
    const i = id === 'siguiente' ? ((this.iPersp ?? 0) + 1) % PERSPECTIVAS.length : Math.max(0, PERSPECTIVAS.findIndex(p => p.id === id));
    this.iPersp = i; this.motor.fijarZoom(PERSPECTIVAS[i].zoom); return PERSPECTIVAS[i];
  }
  get perspectivaActual() { return this.iPersp == null ? null : PERSPECTIVAS[this.iPersp].id; }
  alEntrarCarrera() { this.enCarrera = true; this.motor.entrarCarrera(); }
  alSalirCarrera() { this.enCarrera = false; this.motor.salirCarrera(); }
  estado() { const e=this.motor.estado(); return this.marco?{...e,guinada:this.marco.rumbo(e.guinada),marcoTerritorial:true}:{...e,marcoTerritorial:false}; }
}
