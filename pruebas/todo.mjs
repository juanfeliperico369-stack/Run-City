#!/usr/bin/env node
// Ejecuta las verificaciones disponibles y conserva el fallo del proceso hijo.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const pasos = [
  [process.execPath, ['herramientas/traer-motor.mjs', '--comprobar']],
  /* el sin fin común (B2): la lógica de Run Scooter, copia exacta, y su prueba contra el original */
  [process.execPath, ['herramientas/traer-run-scooter.mjs', '--comprobar']],
  [process.execPath, ['pruebas/sin-fin.mjs']],
  [process.execPath, ['pruebas/comentarios-tragados.mjs']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_sectores.py', '-v']],
  [process.env.PYTHON || 'python3', ['-B', 'mundo/tuberia/orbe.py', 'pruebas/fixtures/sectores/ejemplo.json']],
  [process.execPath, ['pruebas/editor-sectores.mjs']],
  [process.execPath, ['pruebas/editor-cli.mjs']],
  [process.execPath, ['pruebas/editor-sectores-cli.mjs']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_empaquetar.py', '-v']],
  [process.execPath, ['pruebas/orbe-g0.mjs']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_tejido_orbe.py', '-v']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_g3_orbe.py', '-v']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_mobiliario_orbe.py', '-v']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_auditar_red_ciclo.py', '-v']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_cotejar_osm.py', '-v']],
  [process.env.PYTHON || 'python3', ['-B', '-m', 'unittest', 'discover', '-s', 'pruebas', '-p', 'test_entrada_android.py', '-v']],
  [process.execPath, ['pruebas/compatibilidad.mjs']],
  [process.execPath, ['pruebas/sintaxis-juego.mjs']],
  [process.execPath, ['juego/pruebas/fondo-quieto.mjs']],
  [process.execPath, ['pruebas/vehiculos-partida.mjs']],
  [process.execPath, ['pruebas/racha-catalogo.mjs']],
  /* los 100 niveles, las temporadas y los idiomas (25‑dic) */
  [process.execPath, ['pruebas/progreso.mjs']],
  [process.execPath, ['pruebas/idiomas.mjs']],
  /* el anexo de la historia sale del contenido: no se desfasa */
  [process.execPath, ['herramientas/historia.mjs', '--comprobar']],
  /* 25‑dic: la banda sonora y la misión de Guatapé */
  [process.execPath, ['pruebas/musica.mjs']],
  [process.execPath, ['pruebas/mision-guatape.mjs']],
  [process.execPath, ['pruebas/atajos-orbe.mjs']],
  [process.execPath, ['pruebas/inventario-ciudad.mjs']],
  [process.execPath, ['pruebas/techos.mjs']],
  [process.env.PYTHON || 'python3', ['-B', 'mundo/tuberia/valle/validar.py']],
  /* el valle (F3): el arte del #49 (los modelos, los mentores y el guion), dónde va cada modelo en el mundo de 250 m y el
     acto 1 único, jugado entero por su lógica */
  [process.execPath, ['pruebas/valle-arte-f3.mjs']],
  [process.execPath, ['herramientas/hitos-valle.mjs', '--comprobar']],
  ['python3', ['herramientas/ruta-bajada.py', '--comprobar']],
  [process.execPath, ['herramientas/historia.mjs', '--comprobar']],
  [process.execPath, ['juego/pruebas/bajada.mjs', '--sin-navegador']],
  /* los cables del valle (2‑dic): las líneas, sus vanos sobre el relieve y el lazo de las cabinas */
  [process.execPath, ['pruebas/cables-valle.mjs']],
  [process.execPath, ['juego/pruebas/acto1.mjs']],
  [process.execPath, ['pruebas/arte-tienda.mjs']],
  [process.execPath, ['herramientas/diagnosticar-rasante-berrio.mjs', '--pruebas']],
  [process.execPath, ['herramientas/auditar-empalmes-valle.mjs', '--pruebas']],
  /* lo de las otras IA unido el 8‑dic (§ 3.0 del pedido del 7‑dic): el panel del Metrocable, los paraderos de bus, las rutas de
     buses del valle y el Supervisor de EnCicla */
  [process.execPath, ['pruebas/metrocable-linea-metro-ui.mjs']],
  [process.execPath, ['pruebas/paradero-bus-3d.mjs']],
  [process.execPath, ['pruebas/rutas-buses.mjs']],
  [process.execPath, ['pruebas/buses-valle.mjs']],
];
for (const [comando, args] of pasos) {
  const resultado = spawnSync(comando, args, { cwd, stdio: 'inherit' });
  if (resultado.error || resultado.signal || resultado.status !== 0) {
    console.error(resultado.error?.message || `Falló ${args.join(' ')} (${resultado.signal || resultado.status})`);
    process.exit(resultado.status || 1);
  }
}
console.log('✓ Verificaciones de datos, copia del motor y módulos del juego completas. La escena jugable se prueba aparte en Chromium: node herramientas/construir-orbe.mjs && node pruebas/orbe-jugable.mjs');
