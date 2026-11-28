/* Run City · vitrina de los modelos rehechos de Run Scooter (para el autor y para la revisión visual de las pruebas).
   Muestra los 17 vehículos con el repartidor, la gente y la ciudad, en una fila a escala real, con la paleta del Centro de Orbe. */
import * as THREE from '../../comun/three.js';
import { crearPersonaje, vestuarioMentor } from '../../comun/modelos/personaje.js';
import { CIUDAD } from '../../comun/modelos/ciudad.js';
import { OBJETOS } from '../../comun/modelos/objetos.js';
import { materialPlano } from '../../comun/modelos/malla.js';
import { carroTrafico, motoTrafico, ciclistaTrafico } from '../../comun/modelos/vehiculos.js';

const cv = document.getElementById('cv');
const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
const escena = new THREE.Scene(); escena.background = new THREE.Color('#5fb3c9');
escena.add(new THREE.HemisphereLight('#e8f4ff', '#6b5a44', 1.6));
const sol = new THREE.DirectionalLight('#fff3d6', 2.2); sol.position.set(-6, 12, 8); escena.add(sol);
const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
const piso = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshLambertMaterial({ color: '#d9d2b0' })); piso.rotation.x = -Math.PI / 2; escena.add(piso);
const mat = materialPlano({ emision: 0.3 });
const pal = ['#3f8a4f', '#5b4636', '#0e6378', '#e8e4c4', '#ffd36b'];
const ids = ['foot', 'quad', 'inline', 'skate', 'long', 'scooter', 'uni', 'bike', 'trike', 'ebike', 'escooter', 'euc', 'moped', 'moto', 'auto', 'camion', 'jetpack'];
const personajes = ids.map((id, i) => { const p = crearPersonaje({ vehiculo: id }); p.raiz.position.set(-17 + i * 2.15, 0, 0); p.raiz.rotation.y = -0.6; escena.add(p.raiz); return p; });
const fila = (lista, z) => lista.forEach(([g, x, ry = 0, k = 1]) => { const m = new THREE.Mesh(g, mat); m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(k); escena.add(m); });
fila([[CIUDAD.arbol().geometria({ paleta: pal }), -16], [CIUDAD.pino().geometria({ paleta: pal }), -13], [CIUDAD.palmera().geometria({ paleta: pal }), -10], [CIUDAD.poste().geometria({ paleta: pal }), -7], [CIUDAD.semaforo().geometria(), -5], [CIUDAD.buzon().geometria(), -3.5], [CIUDAD.kiosco().geometria(), -1.5], [CIUDAD.casa(0).geometria(), 2], [CIUDAD.tienda(1).geometria(), 5, Math.PI / 2], [CIUDAD.banca().geometria({ paleta: pal }), 9], [CIUDAD.fuente().geometria(), 12], [CIUDAD.caseta(0).geometria(), 15]], -7);
fila([[carroTrafico(0).geometria(), -14, 0.4], [motoTrafico(1).geometria(), -10, 0.4], [ciclistaTrafico(2).geometria(), -7, 0.4], [CIUDAD.persona(0).geometria(), -5], [CIUDAD.persona(2).geometria(), -4], [CIUDAD.vecino(1).geometria(), -3], [CIUDAD.cono().geometria(), -1], [CIUDAD.vallaObra().geometria(), 0.5], [CIUDAD.basura().geometria(), 2], [CIUDAD.bolardos().geometria(), 3.5], [CIUDAD.andamio().geometria(), 5.5], [CIUDAD.rampa().geometria(), 8], [CIUDAD.baranda().geometria(), 10.5]], 4);
fila([[OBJETOS.pagina().geometria(), -6, 0, 2], [OBJETOS.paginaPerdida().geometria(), -4, 0, 1.5], [OBJETOS.regalo().geometria(), -2], [OBJETOS.iman().geometria(), 0, 0, 1.5], [OBJETOS.escudo().geometria(), 1.5, 0, 1.5], [OBJETOS.turbo().geometria(), 3, 0, 1.5], [OBJETOS.x2().geometria(), 4.5, 0, 1.5], [OBJETOS.letra('E').geometria(), 6, 0, 1.5], [OBJETOS.letra('M').geometria(), 7.2, 0, 1.5], [OBJETOS.letra('S').geometria(), 8.4, 0, 1.5], [OBJETOS.letra('A').geometria(), 9.6, 0, 1.5], [OBJETOS.letra('Y').geometria(), 10.8, 0, 1.5]].map(a => (a[0].translate(0, 0.9, 0), a)), 8);
const mentores = [{ aspecto: { skin: '#e0b089', hair: 'canoso', hc: '#d8d8d8', acc: 'gorra', shirt: '#0e6378' }, color: '#0e6378' }, { aspecto: { skin: '#d9a47e', hair: 'canoso', hc: '#e6e6e6', acc: 'boina', shirt: '#1b4459', must: 1 }, color: '#e8e4c4' }];
mentores.forEach((m, i) => { const p = crearPersonaje({ vestuario: vestuarioMentor(m) }); p.raiz.position.set(13 + i * 1.6, 0, 6); escena.add(p.raiz); });
function tam() { const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', tam); tam();
let t = 0;
function cuadro() {
  t += 1 / 60;
  const ang = 0.35 + Math.sin(t * 0.15) * 0.15;
  cam.position.set(Math.sin(ang) * 26, 13, Math.cos(ang) * 26); cam.lookAt(0, 1, 1);
  personajes.forEach((p, i) => p.posar({ rapidez: 6, fase: t * 6, tiempo: t, dt: 1 / 60, enSuelo: true }));
  r.render(escena, cam);
  requestAnimationFrame(cuadro);
}
cuadro();
window.RUN_CITY_VITRINA = { listo: true, modelos: personajes.length };
