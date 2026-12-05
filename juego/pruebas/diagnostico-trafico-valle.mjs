/* Diagnóstico reproducible, no prueba visual: simula 60 s con los datos reales
 * de tres puertas y la física normal. No afirma que la zona sea jugable ni
 * que el jugador pueda ver los carros; esas comprobaciones van en navegador. */
import fs from 'node:fs';
import { decodificar } from '../../comun/sector-formato.js';
import { TraficoPrincipal } from '../src/trafico-principal.js';
import { RedTrafico } from '../../motor/src/fisica/red-trafico.js';
import { muestraVial } from '../../motor/src/fisica/trafico.js';
import { pasoProtegidoJugador } from '../../motor/src/fisica/choques-trafico.js';

const carpeta = new URL('../../mundo/valle/ciudad/', import.meta.url);
const indice = JSON.parse(fs.readFileSync(new URL('indice.json', carpeta)));
class CapaSinDibujo { constructor() { this.raiz = {}; } }
const motor = { RedTrafico, muestraVial, pasoProtegidoJugador, CapaTrafico: CapaSinDibujo, MarcoTerritorial: class {} };
for (const id of ['parada_berrio', 'alto_palmas', 'aeropuerto_rionegro']) {
  const puerta = indice.puertas.find(p => p.id === id);
  if (!puerta) throw new Error(`Falta la puerta ${id}`);
  const [x, z] = puerta.posicion, datos = new Map();
  // Ventana de 7 x 7 sectores: una aproximación generosa, no la carga real del navegador.
  const cx = Math.floor(x / indice.tamano_m), cz = Math.floor(z / indice.tamano_m);
  for (let ix = cx - 3; ix <= cx + 3; ix++) for (let iz = cz - 3; iz <= cz + 3; iz++) {
    const archivo = new URL(`V${ix}_${iz}.json`, carpeta);
    if (!fs.existsSync(archivo)) continue;
    const sector = decodificar(JSON.parse(fs.readFileSync(archivo)));
    datos.set(sector.id, sector);
  }
  const mundo = { datos, sectores: new Map([...datos.keys()].map(k => [k, {}])), revisionDatos: 1 };
  const trafico = new TraficoPrincipal({ motor, mundo, escena: { add() {} }, calidad: 'baja' });
  const jugador = { x, y: puerta.altura_m, z };
  let maximo = 0, total = 0;
  for (let tick = 0; tick < 3600; tick++) {
    trafico.paso(1 / 60, jugador);
    maximo = Math.max(maximo, trafico.actual.actores.length);
    total += trafico.actual.actores.length;
  }
  console.log(JSON.stringify({ puerta: id, sectores: datos.size, carriles: trafico.red.carriles.size,
    altas: trafico.cuenta, maximo, media: Number((total / 3600).toFixed(2)) }));
}
