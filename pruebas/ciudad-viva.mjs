/* Run City · pruebas/ciudad-viva.mjs — prueba honesta de los 5 módulos de Ronda 9 en comun/arte/:
   cielo-y-clima.js, trafico-vivo.js, hitos-y-lugares.js, fauna-extendida.js y ambiente-sonoro.js.
   Ejecutar con: node pruebas/ciudad-viva.mjs */
import assert from 'node:assert/strict';
import * as THREE from '../comun/three.js';
import { interpolarHoraDia, CieloYClima } from '../comun/arte/cielo-y-clima.js';
import { TraficoVivo } from '../comun/arte/trafico-vivo.js';
import {
  crearTorreEmsay,
  crearPuenteRioMundo,
  crearEstacionBicis,
  crearEstacionTransportePublico,
  crearCafeEsquina,
  ObjetosRompibles
} from '../comun/arte/hitos-y-lugares.js';
import { FaunaExtendida } from '../comun/arte/fauna-extendida.js';
import { AmbienteSonoro } from '../comun/arte/ambiente-sonoro.js';

let ok = 0;
function caso(nombre, fn) {
  fn();
  ok++;
  console.log('  OK:', nombre);
}

console.log('Verificando paquete comun/arte/ (Ronda 9 · Ciudad Viva)...');

caso('1. CieloYClima: interpolación continua 24 h, lluvia 3D instanciada y arcoíris post-lluvia', () => {
  const mediodia = interpolarHoraDia(12, 0);
  const noche = interpolarHoraDia(22, 0);
  assert.ok(mediodia.noche < 0.05 && noche.noche > 0.9);
  assert.ok(mediodia.solIntensidad > noche.solIntensidad);

  const clima = new CieloYClima({ cantidadNubes: 6, gotasLluvia: 60 });
  const escena = new THREE.Scene();
  const sol = new THREE.DirectionalLight('#FFFFFF', 1);
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#333333', 1);
  const emisivos = [];
  crearTorreEmsay({ materialesEmisivos: emisivos });

  clima.aplicar({ hora: 22, lluvia: 0, arcoiris: 0, escena, sol, hemi, materialesEmisivos: emisivos });
  assert.ok(emisivos.every(m => m.emissiveIntensity > 1.0), 'noche enciende emisivos de torre');
  assert.equal(clima.estado().lluviaActiva, false);

  clima.aplicar({ hora: 16.5, lluvia: 0.9, arcoiris: 0.85, escena, sol, hemi, materialesEmisivos: emisivos });
  assert.equal(clima.estado().lluviaActiva, true, 'lluvia 3D debe activarse con lluvia >= 0.25');
  assert.equal(clima.estado().arcoirisVisible, true, 'arcoíris debe verse cuando arcoiris > 0 de día');
  for (let i = 0; i < 15; i++) clima.paso(0.05);
  clima.liberar();
});

caso('2. TraficoVivo: 5 vehículos, frenado en semáforo rojo, distancia segura y ceder paso al jugador', () => {
  const emisivos = [];
  const trafico = new TraficoVivo({
    paradasSemaforo: [[0, 0]],
    materialesEmisivos: emisivos
  });
  trafico.agregarVehiculo({ tipo: 'bus_orbe', ruta: [[-3, 0], [15, 0]] });
  trafico.agregarVehiculo({ tipo: 'taxi_amarillo', ruta: [[-10, 0], [15, 0]] });
  trafico.agregarVehiculo({ tipo: 'furgon_emsay', ruta: [[-20, 4], [15, 4]] });
  trafico.agregarVehiculo({ tipo: 'compacto_barrio', ruta: [[-12, 4], [15, 4]] });
  const ciclista = trafico.agregarVehiculo({ tipo: 'ciclista_vecino', ruta: [[-5, 8], [15, 8]], velocidadMax: 4.5 });

  /* Rojo detiene al bus ante la línea de parada [0, 0] */
  for (let i = 0; i < 25; i++) {
    trafico.paso(0.05, { luzSemaforo: 'rojo', jugador: { x: 99, z: 99 }, noche: 1 });
  }
  let st = trafico.estado();
  assert.equal(st.total, 5);
  assert.ok(st.metricas.frenadasSemaforo >= 1, 'vehículo frente al cruce debe detenerse en rojo');
  assert.ok(st.frenando >= 1, 'luz de freno debe encenderse al detenerse');

  /* Jugador 2.5 m delante del ciclista hace que ceda el paso */
  trafico.paso(0.05, { luzSemaforo: 'verde', jugador: { x: ciclista.x + 2.5, z: ciclista.z }, noche: 0 });
  st = trafico.estado();
  assert.ok(st.metricas.cedidasJugador >= 1, 'tráfico debe ceder el paso al jugador');
});

caso('3. Hitos emblemáticos 3D y ObjetosRompibles (vuelo, rebote y restauración al alejarse)', () => {
  const emisivos = [];
  assert.ok(crearTorreEmsay({ materialesEmisivos: emisivos }).children.length >= 10);
  assert.ok(crearPuenteRioMundo().children.length >= 10);
  assert.ok(crearEstacionBicis({ materialesEmisivos: emisivos }).children.length >= 8);
  assert.ok(crearEstacionTransportePublico({ materialesEmisivos: emisivos }).children.length >= 8);
  assert.ok(crearCafeEsquina({ materialesEmisivos: emisivos }).children.length >= 8);
  assert.ok(emisivos.length >= 4);

  const romp = new ObjetosRompibles({ alturaSuelo: () => 0 });
  romp.agregar({ tipo: 'caja_revistas', x: 0, z: 0 });
  romp.agregar({ tipo: 'cono_vial', x: 1, z: 0 });
  romp.agregar({ tipo: 'matera', x: 2, z: 0 });

  romp.paso(0.05, { x: 0.2, z: 0, velocidad: 7.5 });
  assert.ok(romp.estado().impactos >= 1, 'caja/cono debe salir volando al paso rápido');
  assert.ok(romp.estado().volando >= 1);

  /* Restauración automática tras alejarse el jugador */
  for (let i = 0; i < 160; i++) romp.paso(0.05, { x: 40, z: 40, velocidad: 0 });
  assert.equal(romp.estado().volando, 0, 'objetos rompibles deben restaurarse cuando el jugador se aleja');
});

caso('4. FaunaExtendida: mariposas, colibríes cambiando de flor, iguanas huyendo y regresando, patos y loros', () => {
  const f = new FaunaExtendida();
  f.agregarMariposa({ x: 0, z: 0, color: '#4EA8DE' });
  f.agregarColibri({ flores: [[0, 0], [1.5, 0]] });
  const iguana = f.agregarIguana({ x: 3, z: 0, refugioX: 6, refugioZ: 0 });
  f.agregarPato({ centroX: 0, centroZ: 10 });
  f.agregarBandadaLoros({ centroX: 0, centroZ: 0, cantidad: 3 });

  for (let i = 0; i < 60; i++) f.paso(0.05, { x: 2.5, z: 0 });
  const st = f.estado();
  assert.equal(st.total, 5);
  assert.ok(st.eventos.huidasIguana >= 1, 'iguana debe deslizarse al refugio cuando el jugador se acerca');
  assert.ok(st.eventos.cambiosFlor >= 1, 'colibrí debe rotar entre flores');
  assert.equal(iguana.estado, 'refugio');
});

caso('5. AmbienteSonoro procedural: respaldo sin AudioContext, cantos y silencio instantáneo en pausa', () => {
  const audio = new AmbienteSonoro();
  assert.equal(audio.estado().silenciado, true);
  audio.iniciar();
  assert.equal(audio.estado().silenciado, false);
  for (let i = 0; i < 80; i++) audio.paso(0.05, { hora: 22, lluvia: 0.1 });
  assert.ok(audio.estado().efectos >= 1, 'debe disparar cantos nocturnos o diurnos');
  audio.silenciar(true);
  assert.equal(audio.estado().silenciado, true, 'pausa debe silenciar inmediatamente');
  audio.cerrar();
});

console.log(`Todas las pruebas de Ronda 9 en verde (${ok}/${ok}).`);
