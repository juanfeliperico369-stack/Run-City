/* Run City · EnCicla 3D · Simulador puro del modo «Anfitrión» (Relevo 8-dic)
   Lógica 100 % pura y determinista (sin DOM ni Three.js) lista para enchufar directo en PanelOficio
   (juego/src/modos/oficios.js) junto con comun/ui/anfitrion-encicla.js:
   - Turno arcade de 120 s (o el doble con «Sin prisa» mediante factorPlazo).
   - Llegan ciclistas reales del valle con 4 tipos de solicitud (préstamo, devolución, orientación, revisión).
   - La paciencia baja con el tiempo real; si un usuario se cansa, cae la satisfacción y se rompe la racha.
   - Si la estación queda vacía (0 bicis) o llena (0 anclajes), el botón `pedir_balance` despacha un camión
     que llega en 5 s y deja la estación al 50 %. */
import { TIPOS_SOLICITUD } from '../../../comun/ui/anfitrion-encicla.js';

export const ANFITRION = Object.freeze({
  real_s: 120,
  capacidad: 12,
  bicisIniciales: 6,
  maxFila: 4,
  cadenciaLlegada_s: 7.5,
  drenajePaciencia_s: 4.8,
  tiempoBalance_s: 5,
  metaAtendidos: 8,
  metaSatisfaccion: 75
});

const ESTACIONES_DEMO = Object.freeze([
  'Estación Estadio',
  'Estación Parque Berrío',
  'Estación Ciudad Universitaria',
  'Estación Parques del Río',
  'Estación Envigado Parque'
]);

const PERFILES = Object.freeze([
  { nombre: 'Camila R.', tipo: 'prestamo', frase: 'Voy para la universidad por la ciclorruta de la 70.' },
  { nombre: 'Don Hernán', tipo: 'devolucion', frase: 'Ya terminé mi diligencia, ¿me recibes la bici?' },
  { nombre: 'Mateo P.', tipo: 'orientacion', frase: '¿Cómo empalmo hacia Parques del Río desde acá?' },
  { nombre: 'Valeria M.', tipo: 'revision', frase: 'Esta bici tiene el freno trasero suelto, mejor apartarla.' },
  { nombre: 'Andrés G.', tipo: 'prestamo', frase: '¿Me prestas una bici para bajar al Centro?' },
  { nombre: 'Doña Marta', tipo: 'devolucion', frase: 'Vengo de la ciclovía, aquí te entrego la bicicleta.' },
  { nombre: 'Sofía L.', tipo: 'orientacion', frase: '¿Cuál estación queda más cerca de la biblioteca?' },
  { nombre: 'Sebastián T.', tipo: 'revision', frase: 'La cadena se saltó en la esquina, toca revisarla.' }
]);

function crearAzar(semilla = 104729) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class AnfitrionEstacion {
  constructor({ estacion = null, real_s = ANFITRION.real_s, factorPlazo = 1, semilla = 20261207 } = {}) {
    this.azar = crearAzar(semilla);
    const estIdx = Math.floor(this.azar() * ESTACIONES_DEMO.length);
    this.estacion = estacion || ESTACIONES_DEMO[estIdx];
    this.factorPlazo = Math.max(1, Number(factorPlazo) || 1);
    this.duracion_s = Math.max(20, Number(real_s) || ANFITRION.real_s) * this.factorPlazo;
    this.restante_s = this.duracion_s;
    this.capacidad = ANFITRION.capacidad;
    this.bicis = ANFITRION.bicisIniciales;
    this.hojas = 0;
    this.atendidos = 0;
    this.perdidos = 0;
    this.racha = 0;
    this.mejorRacha = 0;
    this.balancesPedidos = 0;
    this.balanceRestante_s = 0;
    this.pausado = false;
    this.terminado = false;
    this.motivo = '';
    this._seq = 0;
    this._proxLlegada_s = ANFITRION.cadenciaLlegada_s;
    this.fila = [];
    this.mensajeGomez = '¡Buena energía en el punto! Atiende primero a quien tenga menos paciencia y mantén anclajes disponibles.';

    // Arrancar con 3 personas en fila para que el primer segundo ya sea jugable
    this._agregarUsuario('prestamo');
    this._agregarUsuario('devolucion');
    this._agregarUsuario('orientacion');
  }

  _agregarUsuario(tipoForzado = null) {
    if (this.fila.length >= ANFITRION.maxFila) return false;
    const candidatos = tipoForzado ? PERFILES.filter(p => p.tipo === tipoForzado) : PERFILES;
    const base = candidatos[Math.floor(this.azar() * candidatos.length)] || PERFILES[0];
    this._seq += 1;
    this.fila.push({
      id: `u-${this._seq}`,
      nombre: base.nombre,
      tipo: base.tipo,
      frase: base.frase,
      paciencia: 84 + Math.round(this.azar() * 14)
    });
    return true;
  }

  satisfaccionPct() {
    const tot = this.atendidos + this.perdidos;
    if (tot === 0) return 100;
    return Math.round((this.atendidos / tot) * 100);
  }

  paso(dtReal = 0) {
    if (this.terminado || this.pausado) return false;
    const dt = Math.max(0, Math.min(0.5, Number(dtReal) || 0));
    if (dt === 0) return false;

    this.restante_s = Math.max(0, this.restante_s - dt);

    // Llegada del camión de balance en curso
    if (this.balanceRestante_s > 0) {
      this.balanceRestante_s = Math.max(0, this.balanceRestante_s - dt);
      if (this.balanceRestante_s === 0) {
        this.bicis = Math.round(this.capacidad / 2);
        this.mensajeGomez = '¡Llegó el camión de balance! Dejó la estación al 50 % con bicis y anclajes libres.';
      }
    }

    // Drenaje real de paciencia (más suave con «Sin prisa»)
    const tasaDrenaje = ANFITRION.drenajePaciencia_s / this.factorPlazo;
    for (let i = this.fila.length - 1; i >= 0; i--) {
      this.fila[i].paciencia -= tasaDrenaje * dt;
      if (this.fila[i].paciencia <= 0) {
        const salio = this.fila.splice(i, 1)[0];
        this.perdidos += 1;
        this.racha = 0;
        this.mensajeGomez = `¡Uy! ${salio.nombre} se cansó de esperar. Atiende primero a quien tenga la barra más baja.`;
      }
    }

    // Nuevas llegadas
    this._proxLlegada_s -= dt;
    if (this._proxLlegada_s <= 0) {
      this._proxLlegada_s = ANFITRION.cadenciaLlegada_s * (0.8 + this.azar() * 0.4);
      this._agregarUsuario();
    }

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
      this.mensajeGomez = this.pausado ? 'Turno de Anfitrión en pausa.' : '¡Volvemos a atender la estación!';
      return true;
    }
    if (ev.tipo === 'cerrar') {
      this.terminado = true;
      this.motivo = 'salir';
      return true;
    }
    if (this.pausado) return false;

    if (ev.tipo === 'pedir_balance') {
      if (this.balanceRestante_s > 0) return false;
      this.balancesPedidos += 1;
      this.balanceRestante_s = ANFITRION.tiempoBalance_s;
      this.mensajeGomez = '¡Camión de balance en camino! En unos segundos equilibra los anclajes.';
      return true;
    }

    const pos = this.fila.findIndex(u => u.id === ev.usuarioId);
    if (pos < 0) return false;
    const u = this.fila[pos];
    const meta = TIPOS_SOLICITUD[u.tipo] || TIPOS_SOLICITUD.orientacion;
    if (ev.tipo !== meta.accion) return false;

    const libres = this.capacidad - this.bicis;
    if (ev.tipo === 'entregar_bici' && this.bicis <= 0) return false;
    if (ev.tipo === 'recibir_bici' && libres <= 0) return false;

    this.fila.splice(pos, 1);
    if (ev.tipo === 'entregar_bici') this.bicis -= 1;
    if (ev.tipo === 'recibir_bici') this.bicis += 1;

    this.atendidos += 1;
    this.racha += 1;
    if (this.racha > this.mejorRacha) this.mejorRacha = this.racha;
    const bono = this.racha >= 4 ? 15 : 10;
    this.hojas += bono;
    this.mensajeGomez = `¡Excelente trato! Atendiste a ${u.nombre} y sumaste +${bono} Hojas.`;

    // Si la fila quedó vacía, el siguiente ciclista llega pronto (1,8 s) sin permitir clics infinitos por segundo
    if (this.fila.length === 0) this._proxLlegada_s = Math.min(this._proxLlegada_s, 1.8);
    return true;
  }

  vista() {
    return {
      estacion: this.estacion,
      relojSeg: Math.ceil(this.restante_s),
      bicis: this.bicis,
      capacidad: this.capacidad,
      hojas: this.hojas,
      atendidos: this.atendidos,
      satisfaccionPct: this.satisfaccionPct(),
      pausado: this.pausado,
      mensajeGomez: this.mensajeGomez,
      fila: this.fila.map(u => ({
        id: u.id,
        nombre: u.nombre,
        tipo: u.tipo,
        frase: u.frase,
        pacienciaPct: Math.max(0, Math.min(100, Math.round(u.paciencia)))
      }))
    };
  }

  resumen() {
    const satisfaccion = this.satisfaccionPct();
    const cumplio = this.motivo !== 'salir' && this.atendidos >= ANFITRION.metaAtendidos && satisfaccion >= ANFITRION.metaSatisfaccion;
    return {
      motivo: this.motivo || (this.terminado ? 'tiempo' : 'activo'),
      cumplio,
      atendidos: this.atendidos,
      perdidos: this.perdidos,
      satisfaccion,
      mejorRacha: this.mejorRacha,
      balancesPedidos: this.balancesPedidos,
      hojas: this.hojas + (cumplio ? 25 : 0)
    };
  }
}
