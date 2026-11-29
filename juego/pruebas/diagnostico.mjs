import assert from 'node:assert/strict';import fs from 'node:fs';
import {informePrueba,posicionEnIndice} from '../src/diagnostico.js';
const i=JSON.parse(fs.readFileSync(new URL('../../mundo/orbe/expansion-v2/ciudad/indice.json',import.meta.url),'utf8'));
assert.ok(posicionEnIndice([1350,1099],i));assert.ok(posicionEnIndice([4610,3620],i));assert.equal(posicionEnIndice([-100,0],i),false);assert.equal(posicionEnIndice([5500,4500],i),false);assert.equal(posicionEnIndice([NaN,3],i),false);
const x=informePrueba({estado:{x:1.4,z:2.6,fps:29.5,sectores:['A','B'],mundo:'orbe-ii',guardado:{secreto:'NO'}},build:'abc',motor:'def',pantalla:{ancho:412,alto:860,dpr:2},calidad:{activa:'baja',configurada:'media'},fallos:Array(12).fill('e')});
assert.equal(x.build,'abc');assert.equal(x.estado.fps,30);assert.deepEqual(x.estado.posicion,[1,3]);assert.equal(x.estado.sectores,2);assert.equal(x.errores.length,8);assert.ok(!JSON.stringify(x).includes('secreto'));console.log('✓ Diagnóstico local, calidad y recuperación de posición.');
