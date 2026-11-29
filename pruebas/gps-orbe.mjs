import assert from 'node:assert/strict';import {RedGPS,progreso,instruccion,rutaRestante} from '../juego/src/gps-red.js';
const t=(id,a,b,pts)=>({id,desde:a,hasta:b,puntos:pts,red:'vial'});
const g=new RedGPS([{tramos:[t('ab','a','b',[[0,0],[100,0]]),t('bc','b','c',[[100,0],[100,100]]),t('cd','c','d',[[100,100],[0,100]]),t('xy','x','y',[[500,0],[600,0]])]}]);
let r=g.ruta([20,3],[80,2]);assert.equal(r.metros,60);assert.deepEqual(r.puntos,[[20,0],[80,0]]);
r=g.ruta([20,0],[20,100]);assert.equal(r.metros,260);assert.deepEqual(r.destino,[20,100]);assert.equal(progreso(r,[100,50]).restante,130);assert.equal(g.ruta([20,0],[550,0]),null);
assert.equal(g.ruta([1000,1000],[20,0]),null);
assert.equal(g.ruta([80,0],[20,0]).metros,60);
console.log('GPS: rutas parciales, curva, desvío y red desconectada aprobados');

import fs from 'node:fs';
const root=new URL('../mundo/orbe/ciudad/',import.meta.url);
const idx=JSON.parse(fs.readFileSync(new URL('indice.json',root),'utf8'));
const mapa=new RedGPS(idx.sectores.map(s=>JSON.parse(fs.readFileSync(new URL(s.url,root),'utf8'))));
let validas=0,distante=0;
for(const h of mapa.hitos){
 const r=mapa.ruta(idx.inicio.posicion,h.p);
 if(!r)continue;
 assert.ok(r.puntos.every(p=>p.length===2&&p.every(Number.isFinite)));
 assert.ok(r.metros>=Math.hypot(r.puntos[0][0]-r.destino[0],r.puntos[0][1]-r.destino[1])-.01);
 assert.ok(r.acceso_destino<=80);validas++;if(r.metros>1000)distante++;
}
assert.ok(validas>=10&&distante>=1,'Debe haber lugares conectados a más de 1 km');
console.log('GPS-ORBE '+JSON.stringify({sectores:idx.sectores.length,tramos:mapa.tramos.length,hitos:mapa.hitos.length,accesibles:validas,distantes:distante}));

const rr=g.ruta([20,0],[20,100]);
const a=progreso(rr,[70,0]);assert.equal(a.avance,50);assert.equal(a.restante,210);
assert.deepEqual(rutaRestante(rr,a)[0],[70,0]);
assert.equal(instruccion(rr,[70,0],Math.PI/2,a).tipo,'izquierda');
const off=progreso(rr,[20,-20]);assert.equal(instruccion(rr,[20,-20],0,off).tipo,'acceso');
assert.equal(instruccion(rr,[20,100],0).tipo,'llegada');
const one=new RedGPS([{tramos:[{...t('ab','a','b',[[0,0],[100,0]]),sentido:'unico'}]}]);
assert.equal(one.ruta([80,0],[20,0]),null);assert.equal(one.ruta([20,0],[80,0]).metros,60);
console.log('GPS: avance, anticipación de giro, acceso, llegada y sentido único aprobados');
