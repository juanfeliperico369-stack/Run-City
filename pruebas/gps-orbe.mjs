import assert from 'node:assert/strict';import {RedGPS,progreso} from '../juego/src/gps-red.js';
const t=(id,a,b,pts)=>({id,desde:a,hasta:b,puntos:pts,red:'vial'});
const g=new RedGPS([{tramos:[t('ab','a','b',[[0,0],[100,0]]),t('bc','b','c',[[100,0],[100,100]]),t('cd','c','d',[[100,100],[0,100]]),t('xy','x','y',[[500,0],[600,0]])]}]);
let r=g.ruta([20,3],[80,2]);assert.equal(r.metros,60);assert.deepEqual(r.puntos,[[20,0],[80,0]]);
r=g.ruta([20,0],[20,100]);assert.equal(r.metros,260);assert.deepEqual(r.destino,[20,100]);assert.equal(progreso(r,[100,50]).restante,130);assert.equal(g.ruta([20,0],[550,0]),null);
assert.equal(g.ruta([1000,1000],[20,0]),null);
assert.equal(g.ruta([80,0],[20,0]).metros,60);
console.log('GPS: rutas parciales, curva, desvío y red desconectada aprobados');
