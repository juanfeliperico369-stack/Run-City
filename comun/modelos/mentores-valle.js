/* Run City · Fase 3 (G-F3-2) · Los tres mentores del Valle de Aburrá en 3D (cero marcas ajenas):
   - Señor Lugares: cronista viajero del universo EMSAY (abrigo arena, pañuelo petróleo, gorra de viaje y bigote);
   - Gómez: director de Las Bicis (camiseta ciclista azul cielo, franja verde reflectiva, casco blanco y bicicleta);
   - Rosalba: directora de El Transporte Público (chaqueta verde agua impecable, blusa crema y puntualidad de reloj).
   Reutiliza crearPersonaje() de comun/modelos/personaje.js a escala real adulta (1,72 m, V8). */
import { crearPersonaje, VESTUARIO_BASE } from './personaje.js';

export const MENTORES_VALLE = Object.freeze({
  senor_lugares: {
    id: 'senor_lugares',
    nombre: 'Señor Lugares',
    rol: 'Cronista viajero · Puente Orbe ↔ Valle',
    organizacion: 'EMSAY',
    moneda: 'paginas',
    color_acento: '#0e6378',
    vehiculo_defecto: 'foot',
    vestuario: {
      ...VESTUARIO_BASE,
      piel: '#c79067',
      pelo: 'corto',
      colorPelo: '#cfd5dc',
      camisa: '#c49a6c',
      pantalon: '#2a3742',
      casco: '#0e6378',
      pintura: '#0e6378',
      bigote: true,
      accesorio: 'bolso'
    }
  },
  gomez: {
    id: 'gomez',
    nombre: 'Gómez',
    rol: 'Director de Las Bicis',
    organizacion: 'Las Bicis',
    moneda: 'hojas',
    color_acento: '#3a86ff',
    vehiculo_defecto: 'bike',
    vestuario: {
      ...VESTUARIO_BASE,
      piel: '#b87d52',
      pelo: 'corto',
      colorPelo: '#1f1814',
      camisa: '#3a86ff',
      pantalon: '#1f2933',
      casco: '#f5f7fa',
      pintura: '#52b788',
      bigote: false,
      accesorio: null
    }
  },
  rosalba: {
    id: 'rosalba',
    nombre: 'Rosalba',
    rol: 'Directora de El Transporte Público',
    organizacion: 'El Transporte Público',
    moneda: 'creditos',
    color_acento: '#2a9d8f',
    vehiculo_defecto: 'foot',
    vestuario: {
      ...VESTUARIO_BASE,
      piel: '#d19b74',
      pelo: 'recogido',
      colorPelo: '#2a1f1a',
      camisa: '#2a9d8f',
      pantalon: '#232c35',
      casco: null,
      pintura: '#2a9d8f',
      bigote: false,
      accesorio: null
    }
  }
});

export function crearMentorValle(id, { vehiculo = null } = {}) {
  const m = MENTORES_VALLE[id];
  if (!m) throw new Error('Mentor del Valle desconocido: ' + id);
  const p = crearPersonaje({ vestuario: m.vestuario, vehiculo: vehiculo || m.vehiculo_defecto });
  p.ficha = m;
  return p;
}
