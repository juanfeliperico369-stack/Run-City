/* Run City · la utilería liviana en el mundo (0.28): los conos, las cajas y las materas que reparte mundo.js (_ponerUtileria)
   salen volando cuando el jugador los golpea y, al rato, vuelven a su lugar. La física y el dibujo son del motor
   (fisica/utileria.js y render/utileria.js, A‑P5 de PAKO 2, motor 5.6.0); aquí va lo del juego:
   - el marco: el motor trabaja en el de Three.js (z hacia el sur) y el juego con z hacia el norte: aquí se cambia el signo.
   - solo las piezas de los sectores cercanos: las de un sector entran cuando el jugador queda a menos de 130 m de ellas y
     salen a más de 190 m (y con el decorado del sector, que mundo.js suelta de lejos). Así se dibujan pocas.
   - quien golpea es el jugador, con la velocidad de su paso: en el suelo (no volando, nadando ni en lancha) y a la altura de
     las piezas (no desde un puente). Un salto de más de 45 m/s (un viaje, un «Ir aquí» del mapa) no cuenta como golpe.
   - el golpe no frena al jugador (R10: nada se siente lento); suena golpe_cono, golpe_caja o golpe_matera
     (contenido/run-city/sonidos-run-city.json), uno a la vez aunque caigan varias juntas.
   - en la pausa no hay pasos: lo que vuela se queda quieto en el aire hasta volver al juego.
   Si la copia del motor no trae la utilería, no hace nada. */
const ENTRA_M = 130, SALE_M = 190, SALTO_MS = 45, REVISAR_S = 0.25, ENTRE_SONIDOS_S = 0.08;

export class UtileriaMundo {
  constructor({ motor, escena, mundo, sonido = null }) {
    this.mundo = mundo; this.sonido = sonido; this.activo = !!motor;
    this.porSector = new Map(); this.cajas = new WeakMap(); this.malas = new WeakSet(); this.revision = -1; this.t = 0; this.proxima = 0; this.ultimoSonido = -9;
    this.antes = null; this.golpes = 0; this.sonidos = 0; this.porTipo = { cono: 0, caja: 0, matera: 0 }; this.fallos = 0;
    if (!this.activo) return;
    this.fisica = new motor.Utileria([], { terreno: (x, z3) => { const h = mundo.alturaCalle ? mundo.alturaCalle(x, -z3) : mundo.superficie(x, -z3, 0).h; return Number.isFinite(h) ? h : 0; } });
    this.capa = new motor.CapaUtileria(this.fisica); escena.add(this.capa.raiz);
  }
  /* la caja [x0, z0, x1, z1] de las piezas de un sector (en el marco del juego), una vez por lista */
  _caja(lista) {
    let c = this.cajas.get(lista);
    if (!c) { c = [Infinity, Infinity, -Infinity, -Infinity]; for (const q of lista) { c[0] = Math.min(c[0], q.x); c[1] = Math.min(c[1], q.z); c[2] = Math.max(c[2], q.x); c[3] = Math.max(c[3], q.z); } this.cajas.set(lista, c); }
    return c;
  }
  /* qué sectores entran y cuáles salen: por lo que mundo.js tiene (revisionUtileria) y por la distancia del jugador */
  _sincronizar(x, zs) {
    const M = this.mundo.utileria; if (!M) return;
    this.revision = this.mundo.revisionUtileria;
    for (const [id, lista] of this.porSector) if (M.get(id) !== lista) this._quitar(id);
    for (const [id, lista] of M) {
      const c = this._caja(lista), d = Math.hypot(Math.max(c[0] - x, 0, x - c[2]), Math.max(c[1] - zs, 0, zs - c[3]));
      if (this.porSector.has(id)) { if (d > SALE_M) this._quitar(id); }
      else if (d < ENTRA_M && !this.malas.has(lista)) {
        try { this.fisica.agregar(lista.map(q => ({ id: q.id, tipo: q.tipo, x: q.x, z: -q.z, rumbo: q.rumbo }))); this.porSector.set(id, lista); }
        catch (e) { if (!(e instanceof RangeError)) throw e; this.malas.add(lista); this.fallos++; }   // una pieza mal hecha: el sector se queda sin utilería (y no se reintenta)
      }
    }
  }
  _quitar(id) { const lista = this.porSector.get(id); if (!lista) return; this.fisica.quitar(lista.map(q => q.id)); this.porSector.delete(id); }

  /* un paso fijo del juego (no corre en la pausa) */
  paso(dt, jugador) {
    if (!this.activo || !(dt > 0)) return;
    const e = jugador.e; this.t += dt;
    if (this.t >= this.proxima || this.mundo.revisionUtileria !== this.revision) { this.proxima = this.t + REVISAR_S; this._sincronizar(e.x, e.z); }
    const a = this.antes, golpeadores = [];
    if (a) {
      const vx = (e.x - a.x) / dt, vz = (e.z - a.z) / dt;
      const enElSuelo = e.enSuelo !== false && !jugador.nadando && !jugador.lancha && e.y - this.mundo.superficie(e.x, e.z, 0).h < 1.5;
      if (Math.hypot(vx, vz) < SALTO_MS && enElSuelo) golpeadores.push({ x: e.x, z: -e.z, vx, vz: -vz, radio: jugador.radio });
    }
    this.antes = { x: e.x, z: e.z };
    const golpes = this.fisica.paso(dt, golpeadores);
    if (!golpes.length) return;
    this.golpes += golpes.length; for (const g of golpes) this.porTipo[g.tipo] = (this.porTipo[g.tipo] || 0) + 1;
    if (this.sonido && this.t - this.ultimoSonido >= ENTRE_SONIDOS_S) {
      /* el más pesado de los que cayeron en este paso: la matera suena por encima de la caja, y la caja por encima del cono */
      const tipo = golpes.some(g => g.tipo === 'matera') ? 'matera' : golpes.some(g => g.tipo === 'caja') ? 'caja' : 'cono';
      this.sonido.tocar('golpe_' + tipo); this.sonidos++; this.ultimoSonido = this.t;
    }
  }
  /* cada cuadro: el motor rehace solo las piezas que cambiaron */
  dibujar() { if (this.activo) this.capa.actualizar(); }
  /* las piezas en el marco del juego (para las pruebas y la depuración): [{ id, tipo, x, z, casa: [x, z], estado }] */
  piezas(filtro = () => true) {
    if (!this.activo) return [];
    return this.fisica.piezas.filter(q => q && filtro(q)).map(q => ({ id: q.id, tipo: q.tipo, x: q.x, y: q.y, z: -q.z, casa: [q.casa.x, -q.casa.z], estado: q.estado, escala: q.escala }));
  }
  estado() {
    if (!this.activo) return { activo: false };
    return { activo: true, sectores: this.porSector.size, ...this.fisica.estado(), golpes: this.golpes, sonidos: this.sonidos, porTipo: { ...this.porTipo }, fallos: this.fallos };
  }
}
