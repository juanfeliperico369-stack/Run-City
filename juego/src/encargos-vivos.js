/* Run City · Ruta 3 · vida en la ciudad: encargos al paso, comercio de barrio y retos amistosos con compañeros de EMSAY.
   Todo el contenido sale de contenido/run-city/vida-ciudad.json (cero marcas ajenas, cero nombres de IA).
   - Solo se ofrece cuando el jugador está libre (sin carrera, racha ni paseo en curso) y nunca bloquea el prólogo ni el acto 1.
   - El destino siempre es un nodo real cargado de la red vial (mundo.nodos), a la distancia indicada en el JSON.
   - Usa una sola malla liviana (un faro vertical translúcido) que permanece oculta cuando no hay encargo activo: 0 llamadas de
     dibujo en reposo. Coordenadas del sector [x, z] (norte = +z; en escena = −z). */
import { THREE } from './motor.js';
import { plazo, alCambiarPlazo } from './tiempo.js';

const FLECHAS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
const flecha = (dx, dz, rumbo) => { const r = Math.atan2(dx, dz) - rumbo; return FLECHAS[Math.round((((r % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8]; };

export class EncargosVivos {
  constructor({ datos = null, escena = null, mundo, hud = null, guardado = null, enValle = false, alGuardar = () => {}, semilla = 11 } = {}) {
    Object.assign(this, { datos, escena, mundo, hud, guardado, enValle, alGuardar });
    alCambiarPlazo(k => { if (this.activo) this.activo.reloj *= k; });   // A‑8, «Sin prisa»: el reloj en curso se estira
    this.catalogo = Array.isArray(datos?.encargos_al_paso) ? datos.encargos_al_paso : [];
    this.comercios = new Map((datos?.comercios_barrio || []).map(c => [c.id, c]));
    this.colegas = new Map((datos?.trabajadores_emsay || []).map(c => [c.id, c]));
    let s = semilla >>> 0 || 1;
    this._azar = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    this.activo = null;
    this.indice = 0;
    this.completados = 0;
    this.fallidos = 0;
    this._espera = 0;
    this._t = 0;
    this.marca = null;
    if (escena) {
      const geo = new THREE.CylinderGeometry(1.15, 1.45, 7.5, 10, 1, true);
      const mat = new THREE.MeshBasicMaterial({ color: '#2ec4b6', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
      this.marca = new THREE.Mesh(geo, mat);
      this.marca.name = 'encargo-vivo-meta';
      this.marca.visible = false;
      escena.add(this.marca);
    }
  }
  _buscarNodo(p, rango = [160, 420]) {
    const [dMin, dMax] = rango, nodos = this.mundo?.nodos;
    if (!nodos || !nodos.size) return null;
    const cand = [];
    for (const n of nodos.values()) {
      const q = n.posicion; if (!q) continue;
      if (this.mundo.agua && this.mundo.agua(q[0], q[1])) continue;
      const d = Math.hypot(q[0] - p.x, q[1] - p.z);
      if (d >= dMin && d <= dMax) cand.push([d, q]);
    }
    if (!cand.length) return null;
    const idx = Math.floor(this._azar() * cand.length);
    return cand[idx][1];
  }
  /* inicia un encargo o reto amistoso hacia un nodo real cercano; devuelve la ficha activa o null si no hay destino cargado */
  iniciar(p, idOpcional = null) {
    if (this.activo || !this.catalogo.length) return null;
    const ficha = idOpcional ? this.catalogo.find(e => e.id === idOpcional) : this.catalogo[this.indice % this.catalogo.length];
    if (!ficha) return null;
    const dest = this._buscarNodo(p, ficha.distancia_m || [160, 420]);
    if (!dest) return null;
    this.indice++;
    const colega = this.colegas.get(ficha.colega) || null;
    const comercio = this.comercios.get(ficha.comercio) || null;
    this.activo = {
      ficha, colega, comercio,
      destino: [dest[0], dest[1]],
      reloj: plazo(ficha.tiempo_s || 55),
      distanciaInicial: Math.round(Math.hypot(dest[0] - p.x, dest[1] - p.z))
    };
    if (this.marca) {
      const h = this.mundo.superficie ? this.mundo.superficie(dest[0], dest[1]).h : 0;
      this.marca.position.set(dest[0], h + 3.8, -dest[1]);
      this.marca.material.color.set(ficha.tipo === 'competencia' ? '#f4a261' : '#2ec4b6');
      this.marca.visible = true;
    }
    this.hud?.avisar('📦 ' + ficha.titulo + ' · ' + this.activo.distanciaInicial + ' m');
    if (ficha.mensaje_inicio) this.hud?.hablar([{ personaje: colega ? colega.nombre : 'EMSAY', texto: ficha.mensaje_inicio }]);
    return this.activo;
  }
  cancelar(motivo = null) {
    if (!this.activo) return false;
    this.activo = null;
    if (this.marca) this.marca.visible = false;
    if (motivo) this.hud?.avisar(motivo);
    return true;
  }
  /* avanza el reloj y comprueba la llegada (< 18 m). Si no hay otra misión principal en pantalla, muestra el encargo en el HUD */
  paso(dt, p, ocupado = false) {
    this._t += dt;
    if (this._espera > 0) this._espera = Math.max(0, this._espera - dt);
    if (!this.activo) return null;
    const a = this.activo;
    a.reloj -= dt;
    const dist = Math.hypot(a.destino[0] - p.x, a.destino[1] - p.z);
    if (this.marca && this.marca.visible) {
      const h = this.mundo.superficie ? this.mundo.superficie(a.destino[0], a.destino[1]).h : 0;
      this.marca.position.set(a.destino[0], h + 3.8 + Math.sin(this._t * 3.5) * 0.35, -a.destino[1]);
      this.marca.rotation.y += dt * 1.4;
    }
    if (dist <= 18) {
      const pr = a.ficha.premio || {}, partes = [];
      const bono = this.guardado?.seguridad?.includes('chaleco_reflectivo') ? 1.2 : 1;
      if (this.guardado) {
        const pags = pr.paginas > 0 ? Math.round(pr.paginas * bono) : 0;
        const hojs = this.enValle && pr.hojas > 0 ? Math.round(pr.hojas * bono) : 0;
        if (pags > 0) { this.guardado.paginas = (this.guardado.paginas || 0) + pags; partes.push('+' + pags + ' ▤'); }
        if (hojs > 0) { this.guardado.hojas = (this.guardado.hojas || 0) + hojs; partes.push('+' + hojs + ' ❦'); }
        this.guardado.encargosHechos = (this.guardado.encargosHechos || 0) + 1;
        this.alGuardar();
      }
      this.completados++; this._espera = 15;
      const titulo = a.ficha.titulo, msg = a.ficha.mensaje_fin;
      this.activo = null;
      if (this.marca) this.marca.visible = false;
      this.hud?.avisar('★ ' + titulo + ' · ' + (partes.join(' ') || 'cumplido'));
      if (msg) this.hud?.hablar([{ personaje: a.colega ? a.colega.nombre : 'EMSAY', texto: msg }]);
      return { resultado: 'completado', premio: pr };
    }
    if (a.reloj <= 0) {
      this.fallidos++; this._espera = 10;
      this.activo = null;
      if (this.marca) this.marca.visible = false;
      this.hud?.avisar('⌛ Encargo cerrado · otro compañero de EMSAY cubrió el turno');
      return { resultado: 'expirado' };
    }
    if (!ocupado && this.hud?.mision) {
      this.hud.mision({
        nombre: (a.ficha.tipo === 'competencia' ? 'Reto EMSAY · ' : 'Encargo · ') + a.ficha.titulo,
        paso: a.comercio ? 'Lleva el paquete a ' + a.comercio.nombre : a.ficha.titulo,
        dist, flecha: flecha(a.destino[0] - p.x, a.destino[1] - p.z, p.rumbo || 0),
        reloj: Math.max(0, a.reloj)
      });
    }
    return { resultado: 'activo', dist, reloj: a.reloj };
  }
  puedeOfrecer() { return !this.activo && this._espera <= 0 && this.catalogo.length > 0; }
  estado() {
    const a = this.activo;
    return {
      catalogo: this.catalogo.length,
      comercios: this.comercios.size,
      colegas: this.colegas.size,
      activo: !!a,
      id: a ? a.ficha.id : null,
      titulo: a ? a.ficha.titulo : null,
      tipo: a ? a.ficha.tipo : null,
      reloj: a ? Math.round(a.reloj) : null,
      destino: a ? a.destino.map(v => Math.round(v)) : null,
      completados: this.completados,
      fallidos: this.fallidos
    };
  }
}
