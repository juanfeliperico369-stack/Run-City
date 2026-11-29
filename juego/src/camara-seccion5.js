/* Run City · la cámara única del § 5 del motor (motor/src/camara/camara.js, del Claude A) con la interfaz que ya usa el juego.
   El motor trabaja en coordenadas de escena (x, y, z) con el rumbo 0 hacia +z; el juego, en las del sector (x, z al norte)
   con el rumbo 0 al norte, y dibuja el norte en −z para que el mapa no quede al revés (como en un espejo). Aquí se traduce:
   z de escena = −z del sector y rumbo del motor = π − rumbo del sector.
   - paso(dt, e): un paso fijo de la cámara siguiendo al jugador (e: x, z, y, rumbo y velocidad en el sector);
   - dibujar(alfa): pone la pose interpolada en la cámara de Three.js (aplicarPose) y devuelve la pose;
   - yaw: hacia dónde mira la cámara, con la convención del juego (adelante en el sector = (−sen yaw, cos yaw));
   - orbitarManual, ajustarZoom y centrar: los gestos y el botón ◎; entrarCarrera y salirCarrera: la persecución del § 6;
   - los edificios armados son sus obstáculos (el brazo nunca entra a un edificio). */
/* las perspectivas que se cambian mientras se juega (el pedido del autor del 28‑nov, con PAKO 2 como norte): son puntos del
   mismo acercamiento de la cámara única (el pellizco y la rueda siguen libres entre ellas). Con el perfil del § 5 del motor:
   Maqueta ≈ 66 m a 56° (la vista de pájaro, por defecto), Justa = 36 m a 50° y Rumbo cercano ≈ 15 m a 35°. */
export const PERSPECTIVAS = Object.freeze([
  Object.freeze({ id: 'maqueta', nombre: 'Maqueta (vista de pájaro)', zoom: 0.18 }),
  Object.freeze({ id: 'justa', nombre: 'Justa', zoom: 0.36 }),
  Object.freeze({ id: 'cercano', nombre: 'Rumbo cercano', zoom: 0.69 })
]);

export class CamaraSeccion5 {
  constructor({ Camara, aplicarPose, Obstaculos, MarcoTerritorial, camara3, terreno, aspecto }) {
    // Copias anteriores del motor aún no incluyen A-P8; conservan la conversión histórica.
    this.marco = MarcoTerritorial ? new MarcoTerritorial({ norteCorrecto: true }) : {
      punto: p => ({ ...p, z: -p.z }), rumbo: r => Math.PI - r
    };
    this.obst = new Obstaculos();
    this.motor = new Camara({ colisiones: this.obst, terreno: (x, zEscena) => terreno(x, this.marco.punto({ x, z: zEscena }).z), aspecto });
    Object.assign(this, { cam: camara3, aplicarPose, yaw: 0, pausaManualSeg: 0, _rev: -1, _colocada: false, enCarrera: false });
  }
  objetivo(e) {
    const o = { ...this.marco.punto({ x: e.x, y: e.y, z: e.z }), rumbo: this.marco.rumbo(e.rumbo), rapidez: Math.max(0, e.velocidad || 0) };
    if (this.enCarrera) o.rumboVia = o.rumbo;
    return o;
  }
  /* los obstáculos: los edificios ya armados del mundo, en coordenadas de escena; se rehacen solo cuando cambian */
  obstaculosDe(mundo) {
    if (mundo.nObs === this._rev) return; this._rev = mundo.nObs; this.obst.limpiar();
    for (const o of mundo.edificios()) this.obst.agregar({ id: o.id, huella: o.huella.map(([x, z]) => { const p = this.marco.punto({ x, z }); return [p.x, p.z]; }), base_m: o.base, altura_m: o.alto });
  }
  set aspecto(a) { this.motor.aspecto = a; }
  paso(dt, e) {
    if (!this._colocada) { this.motor.colocar(this.objetivo(e)); this._colocada = true; }
    this.motor.paso(dt, this.objetivo(e));
  }
  colocar(e) { this.motor.colocar(this.objetivo(e)); this._colocada = true; }
  dibujar(alfa) {
    const pose = this.motor.pose(alfa); this.aplicarPose(this.cam, pose);
    const delta = this.marco.punto({ x: pose.blanco.x - pose.ojo.x, z: pose.blanco.z - pose.ojo.z });
    const dx = delta.x, dzSector = delta.z;
    if (Math.hypot(dx, dzSector) > 1e-3) this.yaw = Math.atan2(-dx, dzSector);
    return pose;
  }
  get zoom() { return this.motor.zoom; }
  get zoomObj() { return this.motor.zoomObj; }
  get blanco() { return this.motor.blanco; }
  orbitarManual(giro = 0, inclinar = 0) { if (giro) this.motor.girar(giro); if (inclinar) this.motor.inclinar(inclinar); }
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
  estado() { return this.motor.estado(); }
}
