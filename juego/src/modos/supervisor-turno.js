/* Run City · EnCicla 3D · Simulador puro del modo «Supervisor» (Relevo 8-dic)
   Lógica 100 % pura y determinista (sin DOM ni Three.js) lista para enchufar directo en PanelOficio
   (juego/src/modos/oficios.js) junto con comun/ui/supervisor-encicla.js:
   - Encadena los 5 frentes de EnCicla (anfitrion, mecanico, bodega, monitoreo, balance) en un turno de 180 s.
   - Modula el desgaste por frente según la Novedad del día (`contenido/encicla/novedades.json`).
   - Expone `registrarResultadoOficio(oficioId, saludFinal)` para que el anfitrión encadene los sub-paneles
     reales (Anfitrión, Mecánico, Bodega, Sala de Control, Balance) o resuelva despachos directos. */
import { OFICIOS_SUPERVISOR, evaluarTurnoSupervisor } from '../../../comun/ui/supervisor-encicla.js';

export const SUPERVISOR = Object.freeze({
  real_s: 180,
  bonoOficio: 15,
  bonoCierreTurno: 50,
  metaServicio: 82
});

const DETALLES_DESGASTE = Object.freeze({
  anfitrion: {
    urgente: 'Fila larga en estaciones de alta demanda',
    atencion: 'Estación Estadio con usuarios esperando préstamo',
    al_dia: 'Atención fluida y anclajes equilibrados'
  },
  mecanico: {
    urgente: 'Bicicletas acumuladas en banco por freno y cadena',
    atencion: '2 bicicletas pendientes de ajuste en taller',
    al_dia: 'Flota revisada y lista para salir a calle'
  },
  bodega: {
    urgente: 'Estantes bajos de guayas y neumáticos',
    atencion: 'Lote recién llegado por clasificar en bodega',
    al_dia: 'Cajas de repuestos surtidas y al día'
  },
  monitoreo: {
    urgente: 'Varias alertas simultáneas en la Sala de Control',
    atencion: '14 de 16 estaciones operando estables',
    al_dia: 'Red del valle estable y supervisada'
  },
  balance: {
    urgente: 'Estación Universidad casi vacía en hora pico',
    atencion: 'Camión de balance con ruta de redistribución pendiente',
    al_dia: 'Distribución de bicis nivelada en las 4 zonas'
  }
});

const JORNADAS = Object.freeze([
  'Turno de la mañana · 06:30',
  'Turno de mediodía · 12:00',
  'Turno de la tarde · 17:00'
]);

function crearAzar(semilla = 424242) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class SupervisorTurno {
  constructor({ novedad = null, real_s = SUPERVISOR.real_s, factorPlazo = 1, semilla = 20261210 } = {}) {
    this.azar = crearAzar(semilla);
    this.factorPlazo = Math.max(1, Number(factorPlazo) || 1);
    this.duracion_s = Math.max(30, Number(real_s) || SUPERVISOR.real_s) * this.factorPlazo;
    this.restante_s = this.duracion_s;
    this.novedad = novedad || null;
    this.novedadTexto = novedad
      ? `${novedad.nombre}: ${novedad.aviso || novedad.que_cambia?.resumen || 'Atención especial en el valle.'}`
      : 'Operación regular en el Valle de Aburrá: mantén los 5 frentes por encima del 82 %.';
    this.hojas = 0;
    this.turnosCompletados = 0;
    this.oficiosAtendidos = 0;
    this.oficioActivo = null;
    this.turnoCerrado = false;
    this.pausado = false;
    this.terminado = false;
    this.motivo = '';
    this._jornadaIdx = 0;
    this.jornada = JORNADAS[0];
    this.mensajeGomez = 'Como supervisor tienes la foto completa del sistema. Atiende primero los frentes urgentes para cerrar el turno en verde.';
    this._iniciarFrentes();
  }

  _iniciarFrentes() {
    this.frentes = {
      anfitrion: { salud: 52, cumplido: false },
      mecanico: { salud: 64, cumplido: false },
      bodega: { salud: 86, cumplido: true },
      monitoreo: { salud: 72, cumplido: false },
      balance: { salud: 42, cumplido: false }
    };
  }

  _detalleDe(id, salud, cumplido) {
    const mapa = DETALLES_DESGASTE[id];
    if (!mapa) return '';
    if (cumplido || salud >= 85) return mapa.al_dia;
    if (salud < 55) return mapa.urgente;
    return mapa.atencion;
  }

  _multiplicadorNovedad(id) {
    const nid = this.novedad?.id || '';
    if (nid === 'lluvia' && (id === 'mecanico' || id === 'bodega')) return 1.35;
    if ((nid === 'dia_sin_carro' || nid === 'ciclovia') && (id === 'anfitrion' || id === 'balance')) return 1.35;
    if ((nid === 'partido_atanasio' || nid === 'feria_flores') && (id === 'monitoreo' || id === 'balance')) return 1.3;
    return 1;
  }

  paso(dtReal = 0) {
    if (this.terminado || this.pausado || this.turnoCerrado) return false;
    const dt = Math.max(0, Math.min(0.5, Number(dtReal) || 0));
    if (dt === 0) return false;

    this.restante_s = Math.max(0, this.restante_s - dt);

    // Desgaste suave y realista de los frentes no estabilizados
    const tasaBase = 0.65 / this.factorPlazo;
    for (const meta of OFICIOS_SUPERVISOR) {
      const f = this.frentes[meta.id];
      const mult = this._multiplicadorNovedad(meta.id) * (f.cumplido ? 0.25 : 1);
      f.salud = Math.max(10, f.salud - tasaBase * mult * dt);
      if (f.salud < 72) f.cumplido = false;
    }

    if (this.restante_s <= 0) {
      this.terminado = true;
      this.motivo = 'tiempo';
    }
    return true;
  }

  /**
   * Registra el regreso desde un sub-oficio (Anfitrión, Mecánico, Bodega, Sala de Control o Balance).
   */
  registrarResultadoOficio(oficioId, saludFinal = 92) {
    const f = this.frentes[oficioId];
    if (!f) return false;
    const nueva = Math.max(f.salud, Math.min(100, Math.round(Number(saludFinal) || 92)));
    f.salud = nueva;
    f.cumplido = nueva >= 85;
    this.oficioActivo = null;
    this.oficiosAtendidos += 1;
    this.hojas += SUPERVISOR.bonoOficio;
    const rev = evaluarTurnoSupervisor(this.vista());
    this.mensajeGomez = rev.turnoListoParaCierre
      ? '¡Todos los frentes están en orden! Ya puedes cerrar el turno y cobrar el bono de Supervisor.'
      : `¡Frente ${oficioId} estabilizado al ${nueva}%! Sumaste +${SUPERVISOR.bonoOficio} Hojas.`;
    return true;
  }

  accion(ev, { resolverDirecto = true } = {}) {
    if (!ev || this.terminado) return false;
    if (ev.tipo === 'pausar') {
      this.pausado = !this.pausado;
      this.mensajeGomez = this.pausado ? 'Turno de Supervisor en pausa.' : 'Seguimos coordinando los 5 frentes de EnCicla.';
      return true;
    }
    if (ev.tipo === 'cerrar') {
      this.terminado = true;
      this.motivo = 'salir';
      return true;
    }
    if (this.pausado) return false;

    if (ev.tipo === 'abrir_oficio' || ev.tipo === 'abrir_siguiente_urgente') {
      const rev = evaluarTurnoSupervisor(this.vista());
      const id = ev.oficioId || rev.oficioPrioritario?.id;
      if (!id || !this.frentes[id]) return false;
      this.oficioActivo = id;
      if (resolverDirecto) {
        return this.registrarResultadoOficio(id, 92);
      }
      this.mensajeGomez = `Abriendo frente ${id} para atención directa.`;
      return true;
    }

    if (ev.tipo === 'cerrar_turno') {
      const rev = evaluarTurnoSupervisor(this.vista());
      if (!rev.turnoListoParaCierre || this.turnoCerrado) return false;
      this.turnoCerrado = true;
      this.turnosCompletados += 1;
      this.hojas += SUPERVISOR.bonoCierreTurno;
      this.mensajeGomez = `¡Turno de Supervisor cerrado con honores! Sumaste +${SUPERVISOR.bonoCierreTurno} Hojas.`;
      return true;
    }

    if (ev.tipo === 'nuevo_turno' && this.turnoCerrado) {
      this._jornadaIdx = (this._jornadaIdx + 1) % JORNADAS.length;
      this.jornada = JORNADAS[this._jornadaIdx];
      this.restante_s = this.duracion_s;
      this.turnoCerrado = false;
      this._iniciarFrentes();
      this.mensajeGomez = 'Nuevo turno en marcha. Revisa la novedad del día y ataca primero lo urgente.';
      return true;
    }

    return false;
  }

  vista() {
    const frentesVista = {};
    for (const meta of OFICIOS_SUPERVISOR) {
      const f = this.frentes[meta.id];
      const saludPct = Math.round(f.salud);
      frentesVista[meta.id] = {
        saludPct,
        detalle: this._detalleDe(meta.id, saludPct, f.cumplido),
        cumplido: f.cumplido
      };
    }
    return {
      jornada: this.jornada,
      novedadDia: this.novedadTexto,
      relojSeg: Math.ceil(this.restante_s),
      hojas: this.hojas,
      turnosCompletados: this.turnosCompletados,
      turnoCerrado: this.turnoCerrado,
      pausado: this.pausado,
      mensajeGomez: this.mensajeGomez,
      frentes: frentesVista
    };
  }

  resumen() {
    const rev = evaluarTurnoSupervisor(this.vista());
    const cumplio = this.motivo !== 'salir' && (this.turnosCompletados > 0 || (rev.indiceGlobalPct >= SUPERVISOR.metaServicio && rev.urgentes === 0));
    return {
      motivo: this.motivo || (this.terminado ? 'tiempo' : 'activo'),
      cumplio,
      indiceServicio: rev.indiceGlobalPct,
      turnosCompletados: this.turnosCompletados,
      oficiosAtendidos: this.oficiosAtendidos,
      hojas: this.hojas
    };
  }
}
