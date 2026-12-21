/* B8 · el calendario del valle (juego/src/calendario.js): la Pascua, los festivos de Colombia con la ley Emiliani y los eventos del
   día a su hora. Sin navegador. node juego/pruebas/calendario.mjs */
import { pascua, festivos, esFestivo, hoy, horas, EVENTOS } from '../src/calendario.js';
let fallas = 0;
const ok = (c, m) => { if (!c) { fallas++; console.error('✗ ' + m); } else console.log('✓ ' + m); };
const d = (a, m, dd) => new Date(a, m - 1, dd, 10);
ok(pascua(2026).toISOString().slice(0, 10) === '2026-04-05', 'la Pascua de 2026 es el 5 de abril');
ok(pascua(2027).toISOString().slice(0, 10) === '2027-03-28', 'la Pascua de 2027 es el 28 de marzo');
const f26 = festivos(2026);
ok(Object.keys(f26).length === 18, 'Colombia tiene 18 festivos en 2026 (' + Object.keys(f26).length + ')');
ok(!!f26['2026-01-12'], 'los Reyes de 2026 se corren al lunes 12 de enero');
ok(!!f26['2026-04-02'] && !!f26['2026-04-03'], 'el jueves y el viernes santos de 2026');
ok(!!f26['2026-07-20'] && !!f26['2026-08-07'] && !!f26['2026-12-08'] && !!f26['2026-12-25'], 'los festivos fijos no se corren');
ok(!!esFestivo(d(2026, 1, 12)) && !esFestivo(d(2026, 1, 6)), 'esFestivo con la fecha del teléfono');
const dom = hoy(d(2026, 12, 20), 9);   // domingo
ok(dom.eventos.some(e => e.id === 'ciclovia' && e.activo) && dom.efectos.deportistas > 1, 'el domingo a las 9 hay ciclovía y más deportistas');
ok(dom.eventos.some(e => e.id === 'partido') && dom.eventos.some(e => e.id === 'alumbrados' && !e.activo), 'el domingo hay partido y alumbrados, que esperan la noche');
ok(hoy(d(2026, 12, 20), 14).efectos.deportistas === 1, 'a las 14 la ciclovía ya se recogió');
ok(hoy(d(2026, 1, 12), 8).eventos.some(e => e.id === 'ciclovia' && e.activo), 'el lunes festivo también hay ciclovía');
ok(!hoy(d(2026, 12, 22), 8).eventos.some(e => e.id === 'ciclovia'), 'un martes normal no hay ciclovía');
ok(hoy(d(2026, 12, 22), 23).eventos.some(e => e.id === 'alumbrados' && e.activo) && hoy(d(2027, 1, 3), 2).eventos.some(e => e.id === 'alumbrados' && e.activo), 'los alumbrados de noche, pasada la medianoche y en enero');
ok(hoy(d(2026, 8, 5), 12).eventos.some(e => e.id === 'feria' && e.activo), 'la feria de las flores en agosto');
ok(hoy(new Date(2026, 11, 21, 23, 30), 12).fecha === '2026-12-21', 'la fecha es la del teléfono, no la de Greenwich');
ok(horas(EVENTOS.find(e => e.id === 'alumbrados')) === '18:00 a 06:00', 'las horas se leen bien');
ok(EVENTOS.every(e => !/encicla|metro de medell/i.test(e.nombre + e.texto)), 'ninguna marca ajena en los textos');
if (fallas) { console.error(fallas + ' fallas'); process.exit(1); }
console.log('Todo en verde');
