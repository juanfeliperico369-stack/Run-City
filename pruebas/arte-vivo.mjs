/* Run City · pruebas/arte-vivo.mjs — prueba honesta de los 6 módulos de comun/arte/ (gráficos, partículas, filtros, flora, arquitectura, fauna e IA de NPCs).
   Ejecutar con: node pruebas/arte-vivo.mjs */
import assert from 'node:assert/strict';
import * as THREE from '../comun/three.js';
import { crearBancoTexturas } from '../comun/arte/texturas-ciudad.js';
import { FILTROS_AMBIENTE, ORDEN_FILTROS, aplicarFiltroEscena } from '../comun/arte/filtros-ambiente.js';
import { PiscinaParticulas } from '../comun/arte/particulas-vivas.js';
import { crearArbol, crearPraderaViva, crearCasaBarrio, crearEdificioBandas, crearLugarCivico } from '../comun/arte/flora-y-arquitectura.js';
import { FaunaViva } from '../comun/arte/fauna-viva.js';
import { MultitudUrbana, RivalEditorial, densidadHoraria } from '../comun/arte/npcs-ciudad.js';

let pruebas = 0;
function caso(nombre, fn) {
  fn();
  pruebas++;
  console.log('  OK:', nombre);
}

console.log('Verificando paquete comun/arte/ (Mundo Vivo)...');

caso('1. Banco de texturas procedurales con respaldo sin DOM y liberar()', () => {
  const banco = crearBancoTexturas();
  for (const k of ['ladrillo', 'panete', 'azulejo', 'madera', 'prado', 'adoquin', 'asfalto', 'agua']) {
    assert.ok(banco[k] instanceof THREE.Texture, `falta textura ${k}`);
  }
  banco.liberar();
});

caso('2. Los 6 filtros de ambiente aplican iluminación, emisivos nocturnos, estrellas y modo bolsillo', () => {
  assert.equal(ORDEN_FILTROS.length, 6);
  const escena = new THREE.Scene();
  const sol = new THREE.DirectionalLight('#FFFFFF', 1);
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#333333', 1);
  const renderer = { toneMapping: 0, toneMappingExposure: 1 };
  const faroles = [];
  const materialesEmisivos = [];
  const estrellas = { material: { opacity: 0 } };
  const canvas = { style: { filter: '', imageRendering: 'auto' } };

  crearLugarCivico('farol', { conLuz: true, materialesEmisivos, faroles });
  crearEdificioBandas({ materialesEmisivos });

  const noche = aplicarFiltroEscena({
    perfilId: 'noche_faroles', renderer, escena, sol, hemi, faroles, materialesEmisivos, estrellas, canvas
  });
  assert.equal(noche.noche, 1.0);
  assert.ok(faroles[0].luz.intensity > 3.0, 'farol debe encenderse de noche');
  assert.ok(materialesEmisivos.every(m => m.emissiveIntensity > 1.0), 'emisivos deben brillar de noche');
  assert.ok(estrellas.material.opacity > 0.9, 'estrellas deben verse de noche');

  const dia = aplicarFiltroEscena({
    perfilId: 'editorial_sol', renderer, escena, sol, hemi, faroles, materialesEmisivos, estrellas, canvas
  });
  assert.equal(dia.noche, 0);
  assert.equal(faroles[0].luz.intensity, 0);
  assert.ok(materialesEmisivos.every(m => m.emissiveIntensity === 0));
  assert.equal(estrellas.material.opacity, 0);

  const bolsillo = aplicarFiltroEscena({
    perfilId: 'bolsillo_pixel', renderer, escena, sol, hemi, faroles, materialesEmisivos, estrellas, canvas
  });
  assert.equal(bolsillo.pixelado, true);
  assert.equal(canvas.style.imageRendering, 'pixelated');
});

caso('3. PiscinaParticulas emite las 6 familias en 1 draw call y rebota papel en el suelo', () => {
  const piscina = new PiscinaParticulas({ capacidad: 120, semilla: 42, alturaSuelo: () => 0 });
  assert.ok(piscina.malla instanceof THREE.InstancedMesh);
  for (const tipo of ['papel', 'petalo', 'polvo', 'gota', 'luciernaga', 'chispa']) {
    piscina.emitir(tipo, 0, 1.2, 0, 6);
  }
  for (let i = 0; i < 50; i++) piscina.paso(0.04);
  const st = piscina.estado();
  assert.ok(st.rebotes > 0, 'el confeti de papel debe rebotar físicamente contra el suelo');
  assert.ok(st.vivas > 0, 'deben seguir activas partículas de vida media/larga');
  piscina.liberar();
});

caso('4. Flora (6 especies + pradera viva) y arquitectura (casa, edificio por bandas y 5 lugares cívicos)', () => {
  const especies = ['guayacan_amarillo', 'guayacan_rosado', 'saman_coposo', 'mango_frondoso', 'palmera_caribe', 'pino_andino'];
  for (const esp of especies) {
    const a = crearArbol(esp);
    assert.ok(a.children.length >= 4, `árbol ${esp} debe tener geometría multilobulada o ramificada`);
  }
  const pradera = crearPraderaViva({
    puntosYerba: [[0, 0, 0], [1, 0, 1], [2, 0, 0]],
    puntosFlores: [[0.5, 0, 0.5], [1.5, 0, 0.2]],
    puntosJuncos: [[3, 0, 2], [3.4, 0, 2.2]]
  });
  assert.equal(pradera.grupo.children.length, 2, 'pradera usa exactamente 2 InstancedMesh');
  pradera.paso(0.05);
  pradera.liberar();

  const emisivos = [];
  const casa = crearCasaBarrio({ materialesEmisivos: emisivos });
  const edif = crearEdificioBandas({ pisosAltos: 3, materialesEmisivos: emisivos });
  assert.ok(casa.children.length >= 8);
  assert.ok(edif.children.length >= 16);
  assert.ok(emisivos.length >= 4, 'casa y edificio deben registrar materiales emisivos nocturnos');

  for (const tipo of ['quiosco_emsay', 'farol', 'semaforo', 'banca', 'ducha_playa']) {
    const l = crearLugarCivico(tipo);
    assert.ok(l.children.length >= 3, `lugar ${tipo} debe tener partes 3D`);
    if (tipo === 'semaforo') {
      l.userData.ajustarLuz('rojo');
      l.userData.ajustarLuz('verde');
    }
  }
});

caso('5. FaunaViva reacciona al repartidor (palomas, perro con distancia segura, peces con gotas y garza)', () => {
  const piscina = new PiscinaParticulas({ capacidad: 80 });
  const fauna = new FaunaViva({ semilla: 77, particulas: piscina });
  const paloma = fauna.agregarPaloma({ x: 0, z: 0 });
  const perro = fauna.agregarPerro({ x: 3, z: 0 });
  fauna.agregarGato({ x: 6, y: 4, z: 0 });
  fauna.agregarGaviota({ centroX: 0, centroZ: 10 });
  fauna.agregarPez({ x: 0, z: 12, nivelAgua: 0 });
  const garza = fauna.agregarGarza({ x: 4, z: 0 });

  for (let i = 0; i < 80; i++) {
    fauna.paso(0.05, { x: 0.4 + i * 0.25, z: 0, velocidad: 6.0, rumbo: Math.PI * 0.5 });
    piscina.paso(0.05);
  }
  const st = fauna.estado();
  assert.equal(st.total, 6);
  assert.ok(st.eventos.vuelosPaloma >= 1, 'paloma debe levantar vuelo al acercarse el repartidor');
  assert.ok(st.eventos.acompanamientosPerro >= 1, 'perro debe acompañar al repartidor');
  assert.ok(st.eventos.saltosPez >= 1, 'pez debe saltar en arco sobre el río');
  assert.ok(st.eventos.vuelosGarza >= 1, 'garza debe despegar al acercarse');
  assert.ok(paloma.x !== 0 || paloma.z !== 0);
  assert.ok(perro.recorrido > 0);
  assert.ok(garza.x !== 4 || garza.z !== 0);
  piscina.liberar();
});

caso('6. MultitudUrbana y RivalEditorial: semáforo, vitrina, banca, saludo, esquive, paraguas y vueltas', () => {
  assert.equal(densidadHoraria(12), 1.0);
  assert.ok(densidadHoraria(2) < densidadHoraria(12));

  const m = new MultitudUrbana({
    toldosRefugio: [[10, 0]],
    crucesSemaforo: [[0, 0]],
    vitrinas: [[4, 0]],
    bancas: [[8, 8, 0]]
  });
  m.agregarPeaton({ ruta: [[0, 0], [6, 0]], velocidad: 1.5 });
  m.agregarPeaton({ ruta: [[4.1, 0], [9, 0]], velocidad: 1.5 });
  m.agregarPeaton({ ruta: [[8, 8]], bancaIndice: 0 });

  /* Semáforo en rojo detiene al peatón del cruce; banca sienta al tercero; vitrina captura al segundo */
  m.paso(0.05, { jugador: { x: 50, z: 50, velocidad: 0 }, lluvia: 0, hora: 11, luzSemaforo: 'rojo' });
  let st = m.estado();
  assert.ok(st.metricas.esperasSemaforo >= 1, 'peatón en cruce debe esperar en rojo');
  assert.equal(st.porEstado.sentarse_banca, 1, 'vecino asignado a banca debe sentarse');
  assert.ok(st.metricas.miradasVitrina >= 1, 'vecino junto a vitrina debe mirarla');

  /* Saludo a baja velocidad */
  m.paso(0.05, { jugador: { x: 1.5, z: 0, velocidad: 2.0 }, lluvia: 0, hora: 11, luzSemaforo: 'verde' });
  assert.ok(m.estado().metricas.saludos >= 1, 'vecino debe saludar al repartidor lento');

  /* Esquive suave a velocidad alta */
  m.paso(0.05, { jugador: { x: 0.5, z: 0, velocidad: 8.5 }, lluvia: 0, hora: 11, luzSemaforo: 'verde' });
  assert.ok(m.estado().metricas.esquives >= 1, 'vecino debe esquivar suavemente al repartidor rápido');

  /* Llovizna activa paraguas y búsqueda de toldo */
  for (let i = 0; i < 20; i++) {
    m.paso(0.05, { jugador: { x: 50, z: 50, velocidad: 0 }, lluvia: 0.9, hora: 16, luzSemaforo: 'verde' });
  }
  st = m.estado();
  assert.equal(st.conParaguas, st.total, 'todos los vecinos activos deben sacar paraguas en llovizna');
  assert.ok(st.metricas.refugiosLluvia >= 1, 'vecinos deben buscar refugio bajo toldos');

  /* Rival adaptativo completa vueltas */
  const rival = new RivalEditorial({ ruta: [[0, 0], [5, 0], [5, 5], [0, 5]], velocidadBase: 9.0 });
  for (let i = 0; i < 120; i++) rival.paso(0.05, { velocidadJugador: 10.0, distanciaJugador: 8 });
  assert.ok(rival.estado().vueltas >= 1, 'el rival debe completar al menos una vuelta');
});

console.log(`Todas las pruebas de comun/arte/ en verde (${pruebas}/${pruebas}).`);
