#!/usr/bin/env node
/* Run City · el catálogo para las consolas de Google Play y App Store: todo lo que se vende, con su identificador, su nombre y su
   descripción en español e inglés y su precio en dólares. Sale del contenido del juego, así nunca se desfasa.
   Uso: node herramientas/productos-tienda.mjs [salida.csv]   (por defecto build/productos-run-city.csv) */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { skuDe, articulosDe } from '../juego/src/negocio/tienda.js';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), leer = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const N = leer('contenido/run-city/negocio.json'), V = leer('contenido/run-city/vestuario-temporadas.json').items, T = leer('contenido/run-city/temporadas.json'), en = leer('contenido/idiomas/en.json'), veh = leer('contenido/run-city/vehiculos.json');
const F = [], fila = (sku, tipo, es, des, usd) => F.push([sku, tipo, es, des.slice(0, 200), en[es] || es, (en[des] || des).slice(0, 200), usd.toFixed(2)]);
fila(N.todo.sku, 'unico', 'Versión desbloqueada', 'Las diez temporadas, los vehículos y el vestuario para siempre, y sin anuncios. Sigues tu historia o saltas a donde quieras.', N.todo.usd);
for (const p of N.propinas) fila(p.sku, 'consumible', p.nombre, 'Es opcional y no cambia nada en el juego: ayuda a que haya más ciudades.', p.usd);
const C = leer('contenido/run-city/cosmeticos.json'), CAT = { casco: 'Para la cabeza', ropa: 'Ropa', pintura: 'Pintura', estela: 'Estela', mascota: 'Compañero', espalda: 'Para la espalda', golpe: 'Voces del cómic', edicion: 'Estilo visual' };
for (const v of V) if (v.cat !== 'golpe') (C.categorias[v.cat] ||= []).push(v);
for (const a of articulosDe({ vehiculos: veh, cosmeticos: C, golpes: V.filter(v => v.cat === 'golpe'), prestigio: leer('contenido/run-city/prestigio-y-rival-orbe.json'), ediciones: T.ediciones, vehiculoUsd: N.vehiculo_usd }))
  fila(skuDe(a.id), 'unico', a.nombre, a.texto || CAT[a.cat] || a.nombre, a.usd);
const ids = new Set(F.map(f => f[0])); if (ids.size !== F.length) { console.error('✗ hay identificadores repetidos'); process.exit(1); }
const sal = path.resolve(process.argv[2] || path.join(R, 'build/productos-run-city.csv')); fs.mkdirSync(path.dirname(sal), { recursive: true });
fs.writeFileSync(sal, [['id', 'tipo', 'nombre_es', 'descripcion_es', 'nombre_en', 'descripcion_en', 'usd'], ...F].map(f => f.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(',')).join('\n') + '\n');
console.log(`✓ ${F.length} productos en ${path.relative(R, sal)} · todo suelto: US$ ${F.filter(f => f[1] === 'unico' && f[0] !== N.todo.sku).reduce((s, f) => s + +f[6], 0).toFixed(2)}`);
