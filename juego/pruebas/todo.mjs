#!/usr/bin/env node
/* Run City · todas las pruebas del juego (Claude B): contenido, modelos, sensación arcade, Orbe, el prototipo de Orbe II y,
   si hay Playwright, las pruebas honestas en el navegador (Orbe y Orbe II). Corta en el primer fallo y conserva su código de salida.
   Uso: node juego/pruebas/todo.mjs [--sin-navegador] */
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../..', import.meta.url));
<<<<<<< HEAD
<<<<<<< HEAD
const pasos = ['contenido', 'procedural', 'modelos', 'arquitectura', 'indice', 'registro-sectorial', 'camara-territorial', 'trafico-principal', 'trafico-valle', 'trafico-descarga', 'radar-carrera', 'diagnostico', 'inicio-carrera', 'guardado-orbe-ii', 'arcade', 'orbe', 'acto1', 'vuelo-persistente', 'paseo-riel', 'sensacion-y-vuelo', 'encargos-vivos', 'fase4-valle', 'f5-ediciones', 'companeros-y-skatepark', 'vitrina-logros', 'lanzamiento-y-estelas', 'rival-y-prestigio', 'agenda-mentores', 'postal'].map(n => ['juego/pruebas/' + n + '.mjs']);
=======
const pasos = ['contenido', 'procedural', 'modelos', 'arquitectura', 'indice', 'registro-sectorial', 'camara-territorial', 'trafico-principal', 'trafico-valle', 'trafico-descarga', 'radar-carrera', 'palomas-espacio-libre', 'diagnostico', 'inicio-carrera', 'guardado-orbe-ii', 'arcade', 'orbe', 'acto1', 'vuelo-persistente', 'paseo-riel', 'sensacion-y-vuelo', 'encargos-vivos', 'fase4-valle', 'f5-ediciones', 'companeros-y-skatepark', 'vitrina-logros', 'lanzamiento-y-estelas', 'rival-y-prestigio', 'agenda-mentores'].map(n => ['juego/pruebas/' + n + '.mjs']);
>>>>>>> pr-111
=======
const pasos = ['contenido', 'procedural', 'modelos', 'arquitectura', 'indice', 'registro-sectorial', 'camara-territorial', 'trafico-principal', 'trafico-valle', 'diagnostico-curvas', 'trafico-descarga', 'radar-carrera', 'diagnostico', 'inicio-carrera', 'guardado-orbe-ii', 'arcade', 'orbe', 'acto1', 'vuelo-persistente', 'paseo-riel', 'sensacion-y-vuelo', 'encargos-vivos', 'fase4-valle', 'f5-ediciones', 'companeros-y-skatepark', 'vitrina-logros', 'lanzamiento-y-estelas', 'rival-y-prestigio', 'agenda-mentores'].map(n => ['juego/pruebas/' + n + '.mjs']);
>>>>>>> pr-117
let hayNavegador = false;
try { createRequire(import.meta.url).resolve('playwright'); hayNavegador = true; } catch (e) { /* sin Playwright: se salta la prueba del navegador y se dice */ }
/* Orbe II (la expansión de Eón, prototipo de Claude B): el mundo armado es reproducible y cumple el plano */
pasos.push(['mundo/orbe/expansion-v2/validar-mundo.mjs']);
/* el valle (F3): la llegada de 250 m (mundo/valle/ciudad) la valida mundo/tuberia/valle/validar.py (pruebas/todo.mjs y valle.yml);
   aquí se juega en el navegador: los viajes y la partida del valle */
if (hayNavegador && !process.argv.includes('--sin-navegador')) pasos.push(['juego/pruebas/navegador.mjs'], ['juego/pruebas/techos.mjs'], ['juego/pruebas/orbe-ii.mjs'], ['juego/pruebas/viajes.mjs'], ['juego/pruebas/vuelo-fallo.mjs'], ['juego/pruebas/valle.mjs'], ['juego/pruebas/ruta1.mjs'], ['juego/pruebas/cielo-agua.mjs'], ['juego/pruebas/cable.mjs'], ['juego/pruebas/metro.mjs']);
else console.log('· la prueba del navegador se salta (' + (hayNavegador ? '--sin-navegador' : 'no está Playwright') + ')');
pasos.unshift(['mundo/orbe/diseno/validar.mjs']);
for (const args of pasos) {
  const r = spawnSync(process.execPath, args, { cwd: raiz, stdio: 'inherit' });
  if (r.status !== 0) { console.error('✗ falló ' + args.join(' ')); process.exit(r.status || 1); }
}
console.log('✓ pruebas del juego en verde');
