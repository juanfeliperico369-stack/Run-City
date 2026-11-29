/* Medidor de rendimiento por perspectiva, independiente de Three y del bucle.
   Una muestra por cuadro realmente presentado; pausa y cambios de vista cierran
   la ventana. No confundir heap JS con memoria total del proceso. */
const PERSPECTIVAS = ['maqueta', 'justa', 'rumbo-cercano'];
const valido = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
export class PresupuestoVista {
  constructor({ minMs = 10000, maxMuestras = 7200 } = {}) {
    if (!valido(minMs) || minMs === 0 || !Number.isInteger(maxMuestras) || maxMuestras < 1 || maxMuestras > 60000)
      throw new RangeError('ventana de medición inválida');
    this.minMs = minMs;
    this.muestras = new Float64Array(maxMuestras);
    this.activa = false;
  }
  iniciar(vista) {
    if (!PERSPECTIVAS.includes(vista)) throw new RangeError('perspectiva desconocida');
    this.vista = vista; this.n = 0; this.ms = 0; this.tardios = 0;
    this.maxLlamadas = 0; this.maxHeap = null; this.heapMuestras = 0;
    this.activa = true;
  }
  cuadro(ms, llamadas, heapBytes = null) {
    if (!this.activa) return false;
    if (!valido(ms) || ms === 0 || !Number.isSafeInteger(llamadas) || llamadas < 0 ||
        (heapBytes !== null && !valido(heapBytes))) throw new RangeError('muestra inválida');
    this.muestras[this.n++] = ms; this.ms += ms;
    if (ms > 1000 / 30 + 1e-9) this.tardios++;
    this.maxLlamadas = Math.max(this.maxLlamadas, llamadas);
    if (heapBytes !== null) {
      this.heapMuestras++;
      this.maxHeap = Math.max(this.maxHeap ?? 0, heapBytes);
    }
    if (this.n === this.muestras.length) this.activa = false;
    return true;
  }
  cerrar() { this.activa = false; return this.informe(); }
  informe() {
    if (!this.n) return null;
    const orden = this.muestras.slice(0, this.n).sort();
    const p95 = orden[Math.ceil(this.n * .95) - 1];
    const fps = this.n * 1000 / this.ms;
    const suficiente = this.ms >= this.minMs;
    return { vista: this.vista, cuadros: this.n, duracionMs: this.ms, fps,
      p95Ms: p95, fraccionTardios: this.tardios / this.n,
      maxLlamadas: this.maxLlamadas, maxHeapJSBytes: this.maxHeap,
      heapMuestras: this.heapMuestras, suficiente,
      cumpleDibujo: suficiente ? this.maxLlamadas <= 45 : null,
      cumpleFluidez: suficiente ? fps >= 30 - 1e-9 && p95 <= 1000 / 30 + 1e-9 : null,
      cumpleRAM: null };
  }
}
