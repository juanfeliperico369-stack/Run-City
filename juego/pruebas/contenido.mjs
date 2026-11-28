/* Run City · prueba del contenido exportado de Run Scooter (contenido/run-city):
   - coincide con lo que saldría hoy de RunRunZero (si está al lado; si no, se salta esa parte y lo dice);
   - los conteos del plano: 17 vehículos, 15 zonas con 5 + 5 colores, 112 páginas, 30 obstáculos, 32 sonidos;
   - ninguna marca ni nombre de IA en lo que ve el jugador de Run City (regla § 11.5). */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), C = path.join(RAIZ, 'contenido', 'run-city');
const leer = f => JSON.parse(fs.readFileSync(path.join(C, f), 'utf8'));
const RS = path.resolve(RAIZ, process.env.RUNRUNZERO || path.join('..', 'RunRunZero')), hayRS = fs.existsSync(path.join(RS, 'src', 'data.js'));
if (hayRS) {
  const r = spawnSync(process.execPath, [path.join(RAIZ, 'juego', 'herramientas', 'exportar-run-scooter.mjs'), '--comprobar', '--desde', RS], { encoding: 'utf8' });
  assert.equal(r.status, 0, 'el contenido no coincide con Run Scooter:\n' + r.stdout + r.stderr);
} else console.log('· RunRunZero no está al lado: no se compara con la fuente (solo los conteos)');

const V = leer('vehiculos.json'), Z = leer('zonas.json'), P = leer('paginas.json'), O = leer('obstaculos.json'), S = leer('sonidos.json'), M = leer('mentores.json');
assert.equal(V.vehiculos.length, 17, '17 vehículos');
assert.deepEqual(V.vehiculos.map(v => v.id), ['foot', 'quad', 'inline', 'skate', 'long', 'scooter', 'uni', 'bike', 'trike', 'ebike', 'escooter', 'euc', 'moped', 'moto', 'auto', 'camion', 'jetpack']);
assert.equal(V.vehiculos.find(v => v.id === 'bike').mundo_abierto.velocidad_m_s, 11, 'la bici rueda a 11 m/s (§ 12)');
for (const v of V.vehiculos) assert.ok(v.carrera.velocidad >= 0.62 && v.carrera.velocidad <= 1.18, v.id + ': multiplicador de Run Scooter');
assert.equal(Z.zonas.length, 15, '15 zonas');
for (const z of Z.zonas) { assert.equal(z.via.length, 5); assert.equal(z.escenario.length, 5); for (const c of [...z.via, ...z.escenario, z.acento_ui]) assert.match(c, /^#[0-9a-f]{6}$/, z.id + ': color'); }
assert.equal(Z.zonas.filter(z => z.barrio_orbe).length, 11, 'las 11 zonas de ciudad son barrios de Orbe');
assert.equal(P.paginas.length, 112, '112 páginas perdidas');
assert.ok(P.paginas.every(p => p.titulo && p.texto.length > 80 && p.seccion), 'cada página con título, texto y sección');
assert.equal(O.obstaculos.length, 30, '30 obstáculos');
assert.equal(Object.keys(S.efectos).length, 32, '32 efectos de sonido');
assert.equal(M.mentores.length, 8, '8 mentores');
/* nada de marcas ajenas ni nombres de IA en lo que ve el jugador de Run City */
const PROHIBIDO = /\b(EnCicla|Metro de Medell[ií]n|Metropl[uú]s|Claude|Gemini|ChatGPT|Codex|OpenAI|Antigravity|Anthropic|Google|Coca|Nike|Adidas|McDonald)\b/i;
for (const f of ['vehiculos.json', 'zonas.json', 'paginas.json', 'mentores.json', 'misiones.json', 'logros.json', 'ciudad.json', 'entregas.json', 'poderes.json', 'cosmeticos.json', 'prologo.json']) {
  const txt = JSON.stringify(leer(f).vehiculos || leer(f).zonas || leer(f).paginas || leer(f).mentores || leer(f).misiones || leer(f).logros || leer(f).escalafon && leer(f) || leer(f));
  const m = txt.match(PROHIBIDO); assert.equal(m, null, f + ' nombra «' + (m && m[0]) + '»');
}
console.log('✓ contenido de Run City: 17 vehículos, 15 zonas, 112 páginas, 30 obstáculos, 32 sonidos, 8 mentores; sin marcas ni nombres de IA');
