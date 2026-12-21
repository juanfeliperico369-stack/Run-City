/* B4 (0.57) · los 8 mentores en el valle (contenido/run-city/agenda-mentores-valle.json): las mismas actividades que en Orbe, con el
   mismo id (lo cumplido en un mundo cuenta en el otro), puntos en sectores del valle que existen, textos sin marcas ajenas y el
   resumen que dice «el valle». Sin navegador. node juego/pruebas/agenda-valle.mjs */
import { readFileSync, existsSync } from 'node:fs';
import { resumenAgenda } from '../src/agenda-mentores.js';
const raiz = new URL('../../', import.meta.url);
const leer = r => JSON.parse(readFileSync(new URL(r, raiz), 'utf8'));
const orbe = leer('contenido/run-city/agenda-mentores-orbe.json');
const valle = leer('contenido/run-city/agenda-mentores-valle.json');
const mentores = leer('contenido/run-city/mentores.json');
let fallas = 0;
const ok = (c, m) => { if (!c) { fallas++; console.error('✗ ' + m); } else console.log('✓ ' + m); };
const ids = a => a.actividades_mentores.map(x => x.actividad_id).sort().join();
ok(valle.actividades_mentores.length === 8, 'el valle tiene los 8 mentores');
ok(ids(valle) === ids(orbe), 'las actividades tienen los mismos id que en Orbe (el progreso se comparte)');
for (const a of valle.actividades_mentores) {
  const o = orbe.actividades_mentores.find(x => x.actividad_id === a.actividad_id);
  const [x, z] = a.punto_encuentro_ref;
  const sector = `mundo/valle/ciudad/V${Math.floor(x / 250)}_${Math.floor(z / 250)}.json`;
  ok(existsSync(new URL(sector, raiz)), `${a.mentor_id}: su punto (${x}, ${z}) cae en un sector del valle`);
  ok(a.tipo === o.tipo && JSON.stringify(a.horario) === JSON.stringify(o.horario) && JSON.stringify(a.recompensa) === JSON.stringify(o.recompensa), `${a.mentor_id}: el mismo tipo, horario y premio que en Orbe`);
  const texto = JSON.stringify([a.titulo, a.objetivo, a.barrio, a.dialogos]);
  ok(!/Orbe|EnCicla|Metro de Medell|Metrocable|Explora/i.test(texto), `${a.mentor_id}: sin Orbe ni marcas ajenas en sus textos`);
}
ok(valle.eventos_horarios_orbe.every(e => e.barrios.every(b => valle.actividades_mentores.some(a => a.barrio === b))), 'cada evento nombra barrios que tienen mentor');
const r = resumenAgenda(valle, mentores, { agendaMentores: {} }, 12);
ok(r.lugar === 'el valle' && r.items.length === 8, 'el resumen de la agenda habla del valle');
const ro = resumenAgenda(orbe, mentores, { agendaMentores: {} }, 12);
ok(ro.lugar === 'Orbe', 'en Orbe sigue diciendo Orbe');
if (fallas) { console.error(fallas + ' fallas'); process.exit(1); }
console.log('agenda del valle: todo en orden');
