/* B8 · el álbum del valle: los 24 lugares (contenido/run-city/album-valle.json) bien formados y dentro del valle cargado, y la
   lógica de recoger (al alcance, una sola vez, el progreso, la pista y el guardado). Sin navegador. node juego/pruebas/album-valle.mjs */
import { readFileSync, existsSync } from 'node:fs';
import { Album, RADIO } from '../src/album-valle.js';
let fallas = 0;
const ok = (c, m) => { if (!c) { fallas++; console.error('✗ ' + m); } else console.log('✓ ' + m); };
const raiz = new URL('../../', import.meta.url);
const datos = JSON.parse(readFileSync(new URL('contenido/run-city/album-valle.json', raiz)));
const ids = new Set(datos.items.map(i => i.id));
ok(datos.items.length === 24 && ids.size === 24, '24 lugares con id único');
ok(datos.items.every(i => i.nombre && i.dato && i.dato.length <= 200 && datos.tipos[i.tipo]), 'cada uno con nombre, tipo conocido y un dato corto');
ok(datos.items.every(i => existsSync(new URL(`mundo/valle/ciudad/V${Math.floor(i.posicion[0] / 250)}_${Math.floor(i.posicion[1] / 250)}.json`, raiz))), 'cada uno cae en un sector del valle');
ok(datos.items.every(i => !/encicla|metro de medell/i.test(i.nombre + i.dato)), 'ninguna marca ajena en los textos');
const g = { albumValle: [] }, al = new Album(datos, g), [p0] = datos.items;
ok(al.alAlcance(p0.posicion[0] + RADIO + 1, p0.posicion[1]) === null || al.alAlcance(p0.posicion[0] + RADIO + 1, p0.posicion[1]).id !== p0.id, 'lejos no se alcanza');
const it = al.alAlcance(p0.posicion[0] + RADIO - 1, p0.posicion[1]);
ok(it && it.id === p0.id && al.recoger(it.id), 'a menos de 9 m se recoge');
ok(!al.recoger(p0.id) && !al.recoger('no-existe'), 'nunca dos veces, y nada que no esté en el álbum');
ok(al.progreso.tiene === 1 && g.albumValle[0] === p0.id, 'el progreso y el guardado');
const mc = al.masCercano(p0.posicion[0], p0.posicion[1]);
ok(mc && mc.item.id !== p0.id && mc.d > 0, 'la pista apunta a la que falta');
ok(new Album(datos, g).tiene(p0.id), 'al volver a cargar, sigue recogida');
const pt = al.porTipo();
ok(Object.values(pt).reduce((s, t) => s + t.total, 0) === 24 && Object.values(pt).reduce((s, t) => s + t.tiene, 0) === 1, 'el conteo por tipo');
if (fallas) { console.error(fallas + ' fallas'); process.exit(1); }
console.log('Todo en verde');
