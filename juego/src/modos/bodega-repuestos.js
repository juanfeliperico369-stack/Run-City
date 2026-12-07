/* Run City · EnCicla 3D · Simulador puro del modo «Bodega» (Relevo 8-dic)
   Lógica 100 % pura y determinista (sin DOM ni Three.js) lista para enchufar directo en PanelOficio
   (juego/src/modos/oficios.js) junto con comun/ui/bodega-encicla.js:
   - Turno arcade de clasificación de repuestos (90 s, o el doble con «Sin prisa» mediante factorPlazo).
   - Banda continua con piezas aptas de 4 categorías (rodaje, transmision, frenos, electrico) y piezas
     dañadas que deben enviarse a `descartar_pieza`.
   - Racha y multiplicador de combo (`×1` a `×4`), precisión (%) y meta de aciertos y precisión. */
import { CAJAS_BODEGA } from '../../../comun/ui/bodega-encicla.js';

export const BODEGA = Object.freeze({
  real_s: 90,
  metaAciertos: 12,
  metaPrecision: 80,
  hojasBase: 6
});

const CATALOGO_REPUESTOS = Object.freeze([
  { nombre: 'Neumático reforzado 26"', categoria: 'rodaje', icono: 'llanta', notaApto: 'Lote nuevo · listo para estación', notaDanado: 'Flanco rasgado · enviar a reciclaje' },
  { nombre: 'Rin aluminio doble pared', categoria: 'rodaje', icono: 'llanta', notaApto: 'Alineado y revisado', notaDanado: 'Aro doblado · no apto para rodar' },
  { nombre: 'Cadena antioxidante', categoria: 'transmision', icono: 'cadena', notaApto: 'Lubricada de fábrica', notaDanado: 'Eslabón fisurado · apartar del lote' },
  { nombre: 'Pedal antideslizante', categoria: 'transmision', icono: 'pedal', notaApto: 'Rosca intacta', notaDanado: 'Eje torcido · enviar a reciclaje' },
  { nombre: 'Guaya de freno trasera', categoria: 'frenos', icono: 'freno', notaApto: 'Acero trenzado intacto', notaDanado: 'Hilos deshilachados · peligro de corte' },
  { nombre: 'Juego de zapatas V-Brake', categoria: 'frenos', icono: 'freno', notaApto: 'Compuesto para lluvia', notaDanado: 'Caucho cristalizado · descartar' },
  { nombre: 'Farola LED frontal', categoria: 'electrico', icono: 'farola', notaApto: 'Prueba de brillo en verde', notaDanado: 'Carcasa partida · requiere reciclaje' },
  { nombre: 'Sillín ergonómico impermeable', categoria: 'electrico', icono: 'sillin', notaApto: 'Espuma firme y sellada', notaDanado: 'Riel vencido · apartar del inventario' }
]);

function crearAzar(semilla = 314159) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class BodegaRepuestos {
  constructor({ real_s = BODEGA.real_s, factorPlazo = 1, semilla = 20261209 } = {}) {
    this.azar = crearAzar(semilla);
    this.factorPlazo = Math.max(1, Number(factorPlazo) || 1);
    this.duracion_s = Math.max(20, Number(real_s) || BODEGA.real_s) * this.factorPlazo;
    this.restante_s = this.duracion_s;
    this.hojas = 0;
    this.racha = 0;
    this.mejorRacha = 0;
    this.aciertos = 0;
    this.total = 0;
    this.descartesAcertados = 0;
    this.conteoCajas = { rodaje: 0, transmision: 0, frenos: 0, electrico: 0 };
    this.pausado = false;
    this.terminado = false;
    this.motivo = '';
    this._seq = 0;
    this.cola = [];
    this.mensajeGomez = '¡A organizar la bodega! Envía cada repuesto apto a su estante y manda a reciclaje las piezas dañadas.';

    for (let i = 0; i < 6; i++) this._encolarPieza();
  }

  _encolarPieza() {
    const base = CATALOGO_REPUESTOS[Math.floor(this.azar() * CATALOGO_REPUESTOS.length)];
    const danado = this.azar() < 0.25;
    this._seq += 1;
    this.cola.push({
      id: `rep-${this._seq}`,
      nombre: base.nombre,
      nota: danado ? base.notaDanado : base.notaApto,
      categoria: base.categoria,
      icono: base.icono,
      danado
    });
  }

  comboActual() {
    return Math.min(4, 1 + Math.floor(this.racha / 3));
  }

  precisionPct() {
    if (this.total === 0) return 100;
    return Math.round((this.aciertos / this.total) * 100);
  }

  paso(dtReal = 0) {
    if (this.terminado || this.pausado) return false;
    const dt = Math.max(0, Math.min(0.5, Number(dtReal) || 0));
    if (dt === 0) return false;
    this.restante_s = Math.max(0, this.restante_s - dt);
    if (this.restante_s <= 0) {
      this.terminado = true;
      this.motivo = 'tiempo';
    }
    return true;
  }

  accion(ev) {
    if (!ev || this.terminado) return false;
    if (ev.tipo === 'pausar') {
      this.pausado = !this.pausado;
      this.mensajeGomez = this.pausado ? 'Banda de bodega en pausa.' : '¡Volvemos a clasificar los repuestos!';
      return true;
    }
    if (ev.tipo === 'cerrar') {
      this.terminado = true;
      this.motivo = 'salir';
      return true;
    }
    if (this.pausado || !this.cola.length) return false;

    const actual = this.cola[0];
    if (ev.piezaId && ev.piezaId !== actual.id) return false;

    if (ev.tipo === 'descartar_pieza') {
      this.cola.shift();
      this.total += 1;
      if (actual.danado) {
        this.aciertos += 1;
        this.descartesAcertados += 1;
        this.racha += 1;
        if (this.racha > this.mejorRacha) this.mejorRacha = this.racha;
        const ganancia = BODEGA.hojasBase * this.comboActual();
        this.hojas += ganancia;
        this.mensajeGomez = `¡Buen ojo! Apartaste ${actual.nombre} para reciclaje (+${ganancia} Hojas, ×${this.comboActual()}).`;
      } else {
        this.racha = 0;
        const caja = CAJAS_BODEGA.find(c => c.id === actual.categoria);
        this.mensajeGomez = `¡Ojo! ${actual.nombre} estaba apto y correspondía a ${caja ? caja.nombre : actual.categoria}.`;
      }
      this._encolarPieza();
      return true;
    }

    if (ev.tipo === 'clasificar_en_caja') {
      const cajaExiste = CAJAS_BODEGA.some(c => c.id === ev.cajaId);
      if (!cajaExiste) return false;
      this.cola.shift();
      this.total += 1;
      if (!actual.danado && ev.cajaId === actual.categoria) {
        this.aciertos += 1;
        this.conteoCajas[ev.cajaId] = (this.conteoCajas[ev.cajaId] || 0) + 1;
        this.racha += 1;
        if (this.racha > this.mejorRacha) this.mejorRacha = this.racha;
        const ganancia = BODEGA.hojasBase * this.comboActual();
        this.hojas += ganancia;
        this.mensajeGomez = `¡Clasificación limpia! +${ganancia} Hojas (combo ×${this.comboActual()}).`;
      } else {
        this.racha = 0;
        if (actual.danado) {
          this.mensajeGomez = `¡Cuidado! ${actual.nombre} venía dañado y tocaba enviarlo a reciclaje (✕).`;
        } else {
          const caja = CAJAS_BODEGA.find(c => c.id === actual.categoria);
          this.mensajeGomez = `Estante equivocado: ${actual.nombre} va en ${caja ? caja.nombre : actual.categoria}.`;
        }
      }
      this._encolarPieza();
      return true;
    }

    return false;
  }

  vista() {
    const [actual, ...resto] = this.cola;
    return {
      relojSeg: Math.ceil(this.restante_s),
      hojas: this.hojas,
      racha: this.racha,
      combo: this.comboActual(),
      aciertos: this.aciertos,
      total: this.total,
      pausado: this.pausado,
      mensajeGomez: this.mensajeGomez,
      conteoCajas: { ...this.conteoCajas },
      piezaActual: actual ? { ...actual } : null,
      proximas: resto.slice(0, 3).map(p => ({ ...p }))
    };
  }

  resumen() {
    const precision = this.precisionPct();
    const cumplio = this.motivo !== 'salir' && this.aciertos >= BODEGA.metaAciertos && precision >= BODEGA.metaPrecision;
    return {
      motivo: this.motivo || (this.terminado ? 'tiempo' : 'activo'),
      cumplio,
      aciertos: this.aciertos,
      total: this.total,
      precision,
      descartesAcertados: this.descartesAcertados,
      mejorRacha: this.mejorRacha,
      hojas: this.hojas + (cumplio ? 25 : 0)
    };
  }
}
