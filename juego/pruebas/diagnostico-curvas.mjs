import assert from 'node:assert/strict';
import {distanciaSegmento,huellaFuera} from '../../herramientas/diagnosticar-curvas.mjs';
assert.equal(distanciaSegmento(4,3,[0,0],[10,0]),3);
assert.equal(distanciaSegmento(4,3,[0,0],[0,0]),5);
const recta=[[0,0],[30,0]],q={x:15,z:0,rumbo:Math.PI/2};
assert.equal(huellaFuera(q,recta,6),false,'un carro centrado cabe en una calzada de 6 m');
assert.equal(huellaFuera({...q,z:2.2},recta,6),true,'se detecta una esquina fuera de la calzada');
assert.equal(huellaFuera(q,recta,1),true,'se rechaza una calzada más angosta que el vehículo');
console.log('✓ Diagnóstico geométrico de huella: centrado, borde y ancho insuficiente');
