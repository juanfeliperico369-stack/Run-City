/* El Metro · Arma la línea: reto didáctico basado en el panel de Metrocable.
 * Las magnitudes del panel son reglas de juego, no un diseño de ingeniería. */
import { CORREDORES_METROCABLE, ESTRUCTURAS_CABLE, estadoDemoMetrocable, evaluarLineaMetrocable } from '../../../comun/ui/metrocable-linea-metro.js';

export class LineaMetrocable {
  constructor({ completados = [] } = {}) {
    this.completados = new Set(Array.isArray(completados) ? completados.filter(id => CORREDORES_METROCABLE.some(c => c.id === id)) : []);
    this.ganados = 0; this.inauguradas = 0; this.terminado = false; this._cargar(0);
  }
  _cargar(i) {
    this.indice = i; this.id = CORREDORES_METROCABLE[i].id;
    this.datos = { ...estadoDemoMetrocable(i), tramos: [null, null, null, null], tramoSeleccionado: 1,
      cabinas: 8, creditos: this.ganados, lineasAprobadas: this.inauguradas, pruebaEstado: 'diseno', pausado: false,
      mensajeRosalba: 'Elige los apoyos y las cabinas. Los valores son una simulación para jugar.' };
  }
  vista() { return { ...this.datos, tramos: [...this.datos.tramos], premioDisponible: !this.completados.has(this.id) }; }
  accion(e) {
    if (!e || this.terminado) return false;
    if (e.tipo === 'pausar') { this.datos.pausado = !this.datos.pausado; return true; }
    if (this.datos.pausado) return false;
    if (e.tipo === 'siguiente_corredor' && this.datos.pruebaEstado === 'aprobada') {
      if (this.indice + 1 >= CORREDORES_METROCABLE.length) { this.terminado = true; return true; }
      this._cargar(this.indice + 1); return true;
    }
    if (this.datos.pruebaEstado === 'aprobada') return false;
    if (e.tipo === 'seleccionar_tramo' && Number.isInteger(e.tramoIndex) && e.tramoIndex >= 1 && e.tramoIndex <= 4) {
      this.datos.tramoSeleccionado = e.tramoIndex; return true;
    }
    if (e.tipo === 'colocar_estructura' && Number.isInteger(e.tramoIndex) && e.tramoIndex === this.datos.tramoSeleccionado && Object.prototype.hasOwnProperty.call(ESTRUCTURAS_CABLE, e.estructura)) {
      this.datos.tramos[e.tramoIndex - 1] = e.estructura === 'quitar' ? null : e.estructura; return true;
    }
    if (e.tipo === 'ajustar_cabinas' && (e.delta === 2 || e.delta === -2)) {
      this.datos.cabinas = Math.max(4, Math.min(16, this.datos.cabinas + e.delta)); return true;
    }
    if (e.tipo === 'probar_linea') {
      const v = evaluarLineaMetrocable(this.datos);
      if (!v.listaParaPrueba) { this.datos.mensajeRosalba = v.textoDiag; return false; }
      const nueva = !this.completados.has(this.id); if (nueva) { this.completados.add(this.id); this.ganados += 40; }
      this.inauguradas++; this.datos.creditos = this.ganados; this.datos.lineasAprobadas = this.inauguradas;
      this.datos.pruebaEstado = 'aprobada'; this.datos.mensajeRosalba = nueva ? '¡Bien! Ganaste 40 créditos por esta ladera.' : '¡Bien! Esta ladera ya había dado su premio.'; return true;
    }
    return false;
  }
}
