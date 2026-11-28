/* Run City · juego/orbe/vehiculos.js — el garaje de Run Scooter (RunRunZero/src/data.js VEH): los 17 vehículos más correr.
   Cada uno lleva su forma (para garaje-3d.js), su tipo de movimiento (la física del motor: fisica/arcade.js
   TIPOS_MOVIMIENTO), su manejo (multiplica el giro) y sus medidas en metros (modelos simplificados, sin marcas).
   La velocidad sale del multiplicador de Run Scooter sobre la bici de 11 m/s (plan § 12). */
import { perfilMovimiento, velocidadVehiculo, VELOCIDADES } from '../../motor/src/fisica/arcade.js';

//                 id          nombre                 forma       movimiento manejo ancho largo
export const VEHICULOS = Object.freeze([
  ['bike',     'Bicicleta',           'ciclo',    'ciclo',   0.94, 0.7, 1.7],
  ['foot',     'A pie',               'pie',      'caminar', 1.3,  0.6, 0.6],
  ['correr',   'Correr',              'pie',      'correr',  1.3,  0.6, 0.6],
  ['quad',     'Patines quad',        'quad',     'tabla',   1.32, 0.6, 0.5],
  ['inline',   'Patines en línea',    'inline',   'tabla',   1.18, 0.6, 0.5],
  ['skate',    'Skate',               'tabla',    'tabla',   1.06, 0.65, 0.9],
  ['long',     'Longboard',           'long',     'tabla',   0.96, 0.65, 1.2],
  ['scooter',  'Monopatín',           'scooter',  'tabla',   1,    0.55, 1.05],
  ['uni',      'Monociclo',           'uni',      'tabla',   1.2,  0.6, 0.65],
  ['trike',    'Triciclo de carga',   'trike',    'ciclo',   0.9,  1.1, 2.05],
  ['ebike',    'Bicicleta eléctrica', 'ebike',    'ciclo',   0.96, 0.7, 1.8],
  ['escooter', 'Monopatín eléctrico', 'escooter', 'tabla',   1,    0.65, 1.2],
  ['euc',      'Monociclo eléctrico', 'euc',      'tabla',   1.12, 0.65, 0.7],
  ['moped',    'Scooter eléctrico',   'moped',    'motor',   0.98, 0.75, 1.8],
  ['moto',     'Moto de reparto',     'moto',     'motor',   1,    0.85, 2.1],
  ['auto',     'Auto de prensa',      'auto',     'motor',   0.92, 1.8, 4.2],
  ['camion',   'Camión EMSAY',        'camion',   'pesado',  0.82, 2.2, 5.8],
  ['jetpack',  'Jetpack',             'jetpack',  'vuelo',   1.15, 0.85, 0.7],
].map(([id, nombre, forma, movimiento, manejo, ancho, largo]) => Object.freeze({ id, nombre, forma, movimiento, manejo, ancho, largo })));

/** El perfil de la física para un vehículo del garaje. */
export function perfilVehiculo(v) {
  const velocidadMax = v.id === 'foot' ? VELOCIDADES.caminar : v.id === 'correr' ? VELOCIDADES.correr : velocidadVehiculo(v.id);
  return perfilMovimiento(v.movimiento, { velocidadMax, manejo: v.manejo });
}
export const radioVehiculo = v => Math.max(0.36, Math.hypot(v.ancho, v.largo) / 2);
/** En la ciclorruta van la bici y lo liviano; los vehículos de motor y el jetpack no (plan § 6). */
export const admiteCarrera = v => !['moto', 'auto', 'camion', 'jetpack'].includes(v.id);
export const conMotor = v => ['moto', 'auto', 'camion', 'moped', 'jetpack'].includes(v.id);
export const aPie = v => v.movimiento === 'caminar' || v.movimiento === 'correr';
