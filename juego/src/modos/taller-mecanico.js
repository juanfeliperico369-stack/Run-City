/* Run City · EnCicla 3D · Simulador puro del modo «Mecánico» (Relevo 8-dic)
   Lógica 100 % pura y determinista (sin DOM ni Three.js) lista para enchufar directo en PanelOficio
   (juego/src/modos/oficios.js) junto con comun/ui/mecanico-encicla.js:
   - Turno arcade de taller (120 s, o el doble con «Sin prisa» mediante factorPlazo).
   - Cada bicicleta llega con 2 a 4 fallas/desgastes reales en sus 5 piezas (rueda_del, cadena, frenos, sillin, luces).
   - Solo la herramienta correcta repara la pieza; equivocarse descuenta racha y da aviso de Gómez.
   - Al dejar las 5 piezas en `ok`, `siguiente_bici` entrega la bicicleta, suma bono de Hojas y sube la siguiente al banco. */
import { HERRAMIENTAS_TALLER } from '../../../comun/ui/mecanico-encicla.js';

export const MECANICO = Object.freeze({
  real_s: 120,
  metaBicis: 3,
  hojasPieza: 8,
  bonoBiciLista: 20
});

const ESTACIONES_ORIGEN = Object.freeze([
  'Parque Berrío',
  'Estadio',
  'Ciudad Universitaria',
  'El Poblado',
  'Envigado',
  'Bello'
]);

const PLANTILLA_PIEZAS = Object.freeze([
  { id: 'rueda_del', nombre: 'Rueda delantera', ok: 'Presión y labrado firmes', fallo: 'Llanta pinchada sin presión', estadoFallo: 'averia', herramientaIdeal: 'parche' },
  { id: 'cadena', nombre: 'Cadena y tensor', ok: 'Transmisión suave y tensa', fallo: 'Cadena floja y reseca', estadoFallo: 'desgaste', herramientaIdeal: 'aceite' },
  { id: 'frenos', nombre: 'Frenos y guayas', ok: 'Frenado parejo y seguro', fallo: 'Pastilla desajustada', estadoFallo: 'desgaste', herramientaIdeal: 'llave' },
  { id: 'sillin', nombre: 'Sillín y abrazadera', ok: 'Altura firme y segura', fallo: 'Abrazadera del sillín floja', estadoFallo: 'desgaste', herramientaIdeal: 'llave' },
  { id: 'luces', nombre: 'Canasta y farola LED', ok: 'Luz frontal en orden', fallo: 'Farola LED sin contacto', estadoFallo: 'averia', herramientaIdeal: 'probador' }
]);

function crearAzar(semilla = 209713) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class TallerMecanico {
  constructor({ real_s = MECANICO.real_s, factorPlazo = 1, semilla = 20261208 } = {}) {
    this.azar = crearAzar(semilla);
    this.factorPlazo = Math.max(1, Number(factorPlazo) || 1);
    this.duracion_s = Math.max(20, Number(real_s) || MECANICO.real_s) * this.factorPlazo;
    this.restante_s = this.duracion_s;
    this.hojas = 0;
    this.racha = 0;
    this.mejorRacha = 0;
    this.bicisEntregadas = 0;
    this.reparaciones = 0;
    this.errores = 0;
    this.herramientaActiva = HERRAMIENTAS_TALLER[0].id;
    this.pausado = false;
    this.terminado = false;
    this.motivo = '';
    this._numBici = 100;
    this.mensajeGomez = '¡Al taller! Elige la herramienta correcta y repara las piezas marcadas antes de entregar la bici.';
    this._cargarSiguienteBici();
  }

  _cargarSiguienteBici() {
    this._numBici += 1 + Math.floor(this.azar() * 7);
    this.biciCodigo = `Bici #${this._numBici}`;
    this.estacionOrigen = ESTACIONES_ORIGEN[Math.floor(this.azar() * ESTACIONES_ORIGEN.length)];
    const cantidadFallas = 2 + Math.floor(this.azar() * 3); // 2, 3 o 4 fallas por bicicleta
    const indices = [0, 1, 2, 3, 4];
    // Barajado Fisher-Yates determinista
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(this.azar() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const danadas = new Set(indices.slice(0, cantidadFallas));
    this.piezas = PLANTILLA_PIEZAS.map((p, idx) => {
      const falla = danadas.has(idx);
      return {
        id: p.id,
        nombre: p.nombre,
        detalle: falla ? p.fallo : p.ok,
        estado: falla ? p.estadoFallo : 'ok',
        herramientaIdeal: p.herramientaIdeal
      };
    });
  }

  biciLista() {
    return this.piezas.every(p => p.estado === 'ok');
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
      this.mensajeGomez = this.pausado ? 'Taller en pausa.' : '¡Volvemos al banco de reparación!';
      return true;
    }
    if (ev.tipo === 'cerrar') {
      this.terminado = true;
      this.motivo = 'salir';
      return true;
    }
    if (this.pausado) return false;

    if (ev.tipo === 'seleccionar_herramienta') {
      const existe = HERRAMIENTAS_TALLER.some(h => h.id === ev.herramientaId);
      if (!existe) return false;
      this.herramientaActiva = ev.herramientaId;
      return true;
    }

    if (ev.tipo === 'aplicar_en_pieza') {
      const p = this.piezas.find(x => x.id === ev.piezaId);
      if (!p || p.estado === 'ok') return false;
      const herr = ev.herramientaId || this.herramientaActiva;
      if (herr !== p.herramientaIdeal) {
        this.errores += 1;
        this.racha = 0;
        const ideal = HERRAMIENTAS_TALLER.find(h => h.id === p.herramientaIdeal);
        this.mensajeGomez = `Esa herramienta no le sirve a ${p.nombre.toLowerCase()}. Prueba con ${ideal ? ideal.nombre : 'otra herramienta'}.`;
        return true;
      }
      const ref = PLANTILLA_PIEZAS.find(x => x.id === p.id);
      p.estado = 'ok';
      p.detalle = ref ? ref.ok : 'Lista para rodar';
      this.reparaciones += 1;
      this.racha += 1;
      if (this.racha > this.mejorRacha) this.mejorRacha = this.racha;
      this.hojas += MECANICO.hojasPieza;
      this.mensajeGomez = this.biciLista()
        ? `¡${this.biciCodigo} quedó sonando finita! Entrégala para sumar +${MECANICO.bonoBiciLista} Hojas.`
        : `¡Bien! Reparaste ${p.nombre.toLowerCase()} (+${MECANICO.hojasPieza} Hojas).`;
      return true;
    }

    if (ev.tipo === 'siguiente_bici') {
      if (!this.biciLista()) return false;
      this.bicisEntregadas += 1;
      this.hojas += MECANICO.bonoBiciLista;
      this._cargarSiguienteBici();
      this.mensajeGomez = `¡Bici entregada a la flota! Sube ${this.biciCodigo} desde ${this.estacionOrigen}.`;
      return true;
    }

    return false;
  }

  vista() {
    return {
      biciCodigo: this.biciCodigo,
      estacionOrigen: this.estacionOrigen,
      relojSeg: Math.ceil(this.restante_s),
      hojas: this.hojas,
      racha: this.racha,
      pausado: this.pausado,
      herramientaActiva: this.herramientaActiva,
      mensajeGomez: this.mensajeGomez,
      piezas: this.piezas.map(p => ({ ...p }))
    };
  }

  resumen() {
    const cumplio = this.motivo !== 'salir' && this.bicisEntregadas >= MECANICO.metaBicis;
    return {
      motivo: this.motivo || (this.terminado ? 'tiempo' : 'activo'),
      cumplio,
      bicisEntregadas: this.bicisEntregadas,
      reparaciones: this.reparaciones,
      errores: this.errores,
      mejorRacha: this.mejorRacha,
      hojas: this.hojas + (cumplio ? 25 : 0)
    };
  }
}
