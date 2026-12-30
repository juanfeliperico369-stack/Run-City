/* Run City · la partida a salvo (29‑dic‑2026, H08 a H10 de la auditoría): una partida dañada vuelve de la última copia buena, dos ventanas no
   se pisan, y la copia que se lleva el jugador vuelve entera y revisada. node juego/pruebas/guardado-a-salvo.mjs */
import assert from 'node:assert/strict';
import * as G from '../src/guardado.js';
const almacen = (m = new Map()) => ({ m, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => m.delete(k) });
/* 1 · la copia buena se deja en cada carga, y lo dañado se recupera de ella */
{ const a = almacen(); const g = G.cargar(a); g.paginas = 77; G.guardar(g, a); assert.equal(G.cargar(a).paginas, 77); assert.equal(G.carga.danada, false);
  const roto = a.getItem('runcity.v1').slice(0, 90); a.setItem('runcity.v1', roto);
  assert.equal(G.cargar(a).paginas, 77, 'vuelve la última copia buena'); assert.deepEqual({ ...G.carga }, { danada: true, recuperada: true }); assert.equal(a.getItem('runcity.v1.danada'), roto, 'lo dañado se guarda aparte');
  const b = almacen(new Map([['runcity.v1', '{mal']])); assert.equal(G.cargar(b).paginas, 0); assert.deepEqual({ ...G.carga }, { danada: true, recuperada: false }, 'sin copia, lo dice'); }
/* 2 · dos ventanas: la otra toma la partida y esta deja de guardar (y no toca lo que la otra guardó) */
{ const a = almacen(); const g = G.cargar(a); assert.ok(G.tomar(a) && G.esMia(a)); g.paginas = 5; assert.equal(G.guardar(g, a), true);
  a.setItem('runcity.v1.duena', 'otra-ventana'); a.setItem('runcity.v1', JSON.stringify({ paginas: 9 })); g.paginas = 6;
  assert.equal(G.guardar(g, a), false, 'la ventana vieja no guarda'); assert.equal(G.cargar(a).paginas, 9); assert.ok(G.tomar(a)); assert.equal(G.guardar(g, a), true, '«Jugar aquí» la recupera'); }
/* 3 · la copia del jugador */
{ const a = almacen(); const g = G.cargar(a); g.paginas = 321; g.albumValle = ['la-gorda']; const t = G.exportar(g); assert.ok(!/@/.test(t), 'no lleva nada personal');
  const p = G.leerCopia('  ' + t + '\n'); assert.equal(p.paginas, 321); assert.deepEqual(p.albumValle, ['la-gorda']);
  for (const mal of ['', 'hola', '{}', '[]', '{"juego":"otro","partida":{}}', '{"juego":"run-city","partida":[]}']) assert.equal(G.leerCopia(mal), null, mal);
  assert.equal(G.leerCopia('{"juego":"run-city","partida":{"paginas":"mil","nuevo":1}}').paginas, 0, 'cada campo con su tipo');
  const b = almacen(); b.setItem('runcity.v1.duena', 'x'); G.tomar(b); assert.ok(G.traer(p, b)); assert.equal(G.cargar(b).paginas, 321); }
console.log('✓ La partida a salvo: recuperar lo dañado, dos ventanas y la copia del jugador');
