/* Run City · el calendario de Medellín en el valle (B8, § 3.7.2 de docs/RELEVO-SABADO-12DIC.md). Lógica pura, sin la página.
   Mira la fecha del teléfono (solo el día, nada personal) y la hora del juego, y dice qué pasa hoy en el valle:
   - la ciclovía de los domingos y festivos, de 7 a 13 h: las vías se llenan de ciclistas y trotadores;
   - los mercados campesinos de los sábados, de 6 a 13 h;
   - los conciertos de los viernes en la noche, de 19 a 23 h;
   - el partido en el estadio, miércoles y domingos, de 18 a 21 h;
   - la Feria de las Flores, los diez primeros días de agosto (licencia creativa: cada año cambian sus fechas);
   - los Alumbrados, del 1 de diciembre al 10 de enero, de noche (18 a 6 h).
   Los festivos son los de Colombia, con la ley que corre los de santos al lunes y los que cuelgan de la Pascua.
   La prueba sin navegador: juego/pruebas/calendario.mjs. */

const dia = (a, m, d) => new Date(Date.UTC(a, m - 1, d));
const sumar = (f, n) => new Date(f.getTime() + n * 86400000);
const clave = f => f.toISOString().slice(0, 10);
/* el domingo de Pascua (el cálculo anónimo gregoriano) */
export function pascua(a) {
  const A = a % 19, B = Math.floor(a / 100), C = a % 100, D = Math.floor(B / 4), E = B % 4, F = Math.floor((B + 8) / 25), G = Math.floor((B - F + 1) / 3);
  const H = (19 * A + B - D - G + 15) % 30, I = Math.floor(C / 4), K = C % 4, L = (32 + 2 * E + 2 * I - H - K) % 7, M = Math.floor((A + 11 * H + 22 * L) / 451);
  const mes = Math.floor((H + L - 7 * M + 114) / 31), d = ((H + L - 7 * M + 114) % 31) + 1;
  return dia(a, mes, d);
}
/* al lunes siguiente si no cae en lunes (la ley que corre los festivos) */
const alLunes = f => sumar(f, (8 - f.getUTCDay()) % 7);
const cache = new Map();
/* los festivos de un año: { 'AAAA-MM-DD': nombre } */
export function festivos(a) {
  if (cache.has(a)) return cache.get(a);
  const P = pascua(a), F = {};
  const pon = (f, n) => { F[clave(f)] = n; };
  pon(dia(a, 1, 1), 'Año Nuevo'); pon(dia(a, 5, 1), 'Día del Trabajo'); pon(dia(a, 7, 20), 'Día de la Independencia');
  pon(dia(a, 8, 7), 'Batalla de Boyacá'); pon(dia(a, 12, 8), 'Inmaculada Concepción'); pon(dia(a, 12, 25), 'Navidad');
  pon(alLunes(dia(a, 1, 6)), 'Reyes Magos'); pon(alLunes(dia(a, 3, 19)), 'San José'); pon(alLunes(dia(a, 6, 29)), 'San Pedro y San Pablo');
  pon(alLunes(dia(a, 8, 15)), 'Asunción de la Virgen'); pon(alLunes(dia(a, 10, 12)), 'Día de la Raza'); pon(alLunes(dia(a, 11, 1)), 'Todos los Santos');
  pon(alLunes(dia(a, 11, 11)), 'Independencia de Cartagena');
  pon(sumar(P, -3), 'Jueves Santo'); pon(sumar(P, -2), 'Viernes Santo');
  pon(sumar(P, 43), 'Ascensión del Señor'); pon(sumar(P, 64), 'Corpus Christi'); pon(sumar(P, 71), 'Sagrado Corazón');
  cache.set(a, F); return F;
}
export function esFestivo(fecha) { const f = dia(fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()); return festivos(f.getUTCFullYear())[clave(f)] || null; }

/* los eventos: cuándo (el día) y a qué horas del juego; lo que cambia en el valle (efectos) */
export const EVENTOS = Object.freeze([
  { id: 'ciclovia', nombre: 'Ciclovía', icono: '🚲', desde: 7, hasta: 13, cuando: (f, fest) => f.getDay() === 0 || !!fest,
    texto: 'Las vías principales se cierran a los carros y se llenan de ciclistas, trotadores y patinadores.', efectos: { deportistas: 2.5 } },
  { id: 'mercado', nombre: 'Mercado campesino', icono: '🧺', desde: 6, hasta: 13, cuando: f => f.getDay() === 6,
    texto: 'Los campesinos de los corregimientos bajan a los parques a vender lo que cosechan.', efectos: {} },
  { id: 'concierto', nombre: 'Concierto', icono: '🎶', desde: 19, hasta: 23, cuando: f => f.getDay() === 5,
    texto: 'Hay música en vivo: la gente sale a la calle y los buses van llenos.', efectos: {} },
  { id: 'partido', nombre: 'Partido en el estadio', icono: '⚽', desde: 18, hasta: 21, cuando: f => f.getDay() === 3 || f.getDay() === 0,
    texto: 'Hay partido en el estadio: las camisetas de los dos equipos de la ciudad llenan el Metro hacia el occidente.', efectos: {} },
  { id: 'feria', nombre: 'Feria de las Flores', icono: '🌸', desde: 0, hasta: 24, cuando: f => f.getMonth() === 7 && f.getDate() <= 10,
    texto: 'Los silleteros de Santa Elena bajan con sus silletas de flores a la espalda; el valle entero está de fiesta.', efectos: {} },
  { id: 'alumbrados', nombre: 'Alumbrados', icono: '✨', desde: 18, hasta: 6, cuando: f => f.getMonth() === 11 || (f.getMonth() === 0 && f.getDate() <= 10),
    texto: 'Millones de luces de colores adornan el río y los parques: de noche, la ciudad sale a caminar.', efectos: {} }
]);
const enHora = (E, h) => (E.desde <= E.hasta ? h >= E.desde && h < E.hasta : h >= E.desde || h < E.hasta);
/* lo de hoy: { fecha, festivo, eventos: [{ id, nombre, icono, desde, hasta, texto, activo, efectos }], efectos } con los efectos
   de los activos multiplicados (deportistas: la ciclovía llena la ciclorruta). fecha: un Date (el del teléfono); hora: la del juego (0..24) */
export function hoy(fecha = new Date(), hora = 12) {
  const fest = esFestivo(fecha), eventos = [], efectos = { deportistas: 1 };
  for (const E of EVENTOS) if (E.cuando(fecha, fest)) {
    const activo = enHora(E, hora);
    eventos.push({ id: E.id, nombre: E.nombre, icono: E.icono, desde: E.desde, hasta: E.hasta, texto: E.texto, activo });
    if (activo) for (const [k, v] of Object.entries(E.efectos)) efectos[k] = (efectos[k] || 1) * v;
  }
  const p2 = n => String(n).padStart(2, '0');   /* la fecha del teléfono, no la de Greenwich: de noche en Colombia ya sería mañana */
  return { fecha: `${fecha.getFullYear()}-${p2(fecha.getMonth() + 1)}-${p2(fecha.getDate())}`, festivo: fest, eventos, efectos };
}
export const horas = E => `${String(E.desde).padStart(2, '0')}:00 a ${String(E.hasta % 24).padStart(2, '0')}:00`;
