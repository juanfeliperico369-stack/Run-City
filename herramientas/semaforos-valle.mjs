#!/usr/bin/env node
/* Run City · los semáforos del valle (7‑dic‑2026, Claude B). El autor: «los semáforos son esenciales».
   El craqueo del Motor del Valle marca cada cruce con «cebra», «prioridad» o «ninguno», nunca con «semaforo»: el valle no
   tenía ni uno.
   Mientras no haya una fuente abierta de los cruces semaforizados, la regla provisional es la de la ciudad: donde se cruzan
   dos avenidas distintas hay semáforo. Es licencia creativa, M‑19 de docs/PREGUNTAS-PENDIENTES.md. Las fuentes posibles son
   OSM highway=traffic_signals o el inventario de la Secretaría de Movilidad.
   Un cruce cuenta si:
   - llegan tres tramos viales o más (los peatonales no cuentan);
   - dos de ellos, o más, son avenidas;
   - y esas avenidas tienen dos nombres distintos. Una avenida que se parte en dos calzadas no es un cruce, y «Carrera 48 +»
     es la misma Carrera 48.
   No toca los sectores. Escribe mundo/valle/ciudad/semaforos.json con los nodos de cada sector, y el juego los marca
   «semaforo» al cargar el sector (mundo.js). Desde ahí, el poste en cada esquina, la cebra y la línea de pare, las luces
   (semaforos.js) y los carros que frenan (trafico-principal.js) salen solos, como en Orbe.
   Así no choca con quien vuelva a craquear el valle. Después de craquear, se corre otra vez.
   Uso: node herramientas/semaforos-valle.mjs [--comprobar] */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(raiz, 'mundo/valle/ciudad'), salida = path.join(dir, 'semaforos.json');
const nombre = s => String(s || '').replace(/\s*\+\s*$/, '').trim().toLowerCase();

const sectorDe = new Map(), llegan = new Map();
for (const f of fs.readdirSync(dir).filter(f => /^V\d+_\d+\.json$/.test(f)).sort()) {
  const s = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const n of s.nodos) sectorDe.set(n.id, s.id);
  for (const t of s.tramos) {
    if (t.red !== 'vial' || t.tipo === 'peatonal') continue;
    for (const k of [t.desde, t.hasta]) { if (!llegan.has(k)) llegan.set(k, []); llegan.get(k).push(t); }
  }
}
const porSector = {}; let total = 0;
for (const [id, L] of llegan) {
  if (L.length < 3 || !sectorDe.has(id)) continue;
  const av = L.filter(t => t.tipo === 'avenida'), nombres = new Set(av.map(t => nombre(t.nombre)).filter(Boolean));
  if (av.length < 2 || nombres.size < 2) continue;
  (porSector[sectorDe.get(id)] ||= []).push(id); total++;
}
const sectores = Object.fromEntries(Object.keys(porSector).sort().map(k => [k, porSector[k].sort()]));
const datos = {
  version: 1, total,
  regla: 'Semáforo donde se cruzan dos avenidas de nombre distinto (3 tramos viales o más). Provisional: M-19 de docs/PREGUNTAS-PENDIENTES.md.',
  fuente: 'Calculado de los sectores del valle (Motor del Valle: © colaboradores de OpenStreetMap, ODbL, vía Overture Maps Foundation) con herramientas/semaforos-valle.mjs',
  sectores
};
const texto = JSON.stringify(datos) + '\n';
if (process.argv.includes('--comprobar')) {
  const ya = fs.existsSync(salida) ? fs.readFileSync(salida, 'utf8') : '';
  if (ya !== texto) { console.error('✗ mundo/valle/ciudad/semaforos.json no está al día: node herramientas/semaforos-valle.mjs'); process.exit(1); }
  console.log(`✓ semaforos.json al día: ${total} cruces con semáforo en ${Object.keys(sectores).length} sectores del valle`);
} else {
  fs.writeFileSync(salida, texto);
  console.log(`✓ ${total} cruces con semáforo en ${Object.keys(sectores).length} sectores del valle → ${path.relative(raiz, salida)} (${(texto.length / 1024).toFixed(1)} KB)`);
}
