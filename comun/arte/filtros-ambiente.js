/* Run City · comun/arte/filtros-ambiente.js — 6 perfiles de filtro, iluminación fílmica y atmósfera para Orbe y el Valle.
   Ayuda directa a Eón (E-P14), Claude A (A-P10 / A-P13) y Claude B (ambiente.js): coordina exposición ACESFilmic,
   luz solar ecuatorial (6° N), cielo hemisférico, niebla, encendido nocturno de ventanas/faroles y filtro CSS ligero
   (incluido el modo bolsillo 2D con píxeles nítidos). */
import * as THREE from '../three.js';

export const FILTROS_AMBIENTE = Object.freeze({
  editorial_sol: Object.freeze({
    id: 'editorial_sol',
    nombre: 'Mañana editorial',
    hora: 8.5,
    cielo: '#9CCCE0',
    niebla: '#B8DCEB',
    nieblaCerca: 65,
    nieblaLejos: 240,
    solColor: '#FFF2D6',
    solIntensidad: 2.35,
    solPos: [48, 62, 34],
    hemiCielo: '#E9F5FF',
    hemiSuelo: '#5C6F5B',
    hemiIntensidad: 1.05,
    exposicion: 1.08,
    noche: 0,
    lluvia: 0,
    cssFiltro: 'contrast(1.03) saturate(1.06)',
    pixelado: false
  }),
  dorado_tarde: Object.freeze({
    id: 'dorado_tarde',
    nombre: 'Hora dorada',
    hora: 17.2,
    cielo: '#E8A57B',
    niebla: '#F0B88F',
    nieblaCerca: 55,
    nieblaLejos: 215,
    solColor: '#FFB36B',
    solIntensidad: 2.55,
    solPos: [-58, 24, 28],
    hemiCielo: '#FFD4B0',
    hemiSuelo: '#5A4A4D',
    hemiIntensidad: 0.92,
    exposicion: 1.12,
    noche: 0.25,
    lluvia: 0,
    cssFiltro: 'contrast(1.06) saturate(1.12) sepia(0.06)',
    pixelado: false
  }),
  noche_faroles: Object.freeze({
    id: 'noche_faroles',
    nombre: 'Noche con faroles',
    hora: 21.0,
    cielo: '#0D1C36',
    niebla: '#162845',
    nieblaCerca: 45,
    nieblaLejos: 185,
    solColor: '#A6C6FA',
    solIntensidad: 0.96,
    solPos: [30, 56, -24],
    hemiCielo: '#476A9E',
    hemiSuelo: '#28364A',
    hemiIntensidad: 0.95,
    exposicion: 1.08,
    noche: 1.0,
    lluvia: 0,
    cssFiltro: 'contrast(1.06) saturate(1.08)',
    pixelado: false
  }),
  llovizna_suave: Object.freeze({
    id: 'llovizna_suave',
    nombre: 'Tarde de llovizna',
    hora: 16.0,
    cielo: '#7E95A6',
    niebla: '#8FA5B5',
    nieblaCerca: 38,
    nieblaLejos: 155,
    solColor: '#D6E4EE',
    solIntensidad: 1.15,
    solPos: [-32, 42, 18],
    hemiCielo: '#B8CCD9',
    hemiSuelo: '#3F4F52',
    hemiIntensidad: 1.18,
    exposicion: 0.98,
    noche: 0.35,
    lluvia: 1.0,
    cssFiltro: 'contrast(1.04) saturate(0.88)',
    pixelado: false
  }),
  neblina_andina: Object.freeze({
    id: 'neblina_andina',
    nombre: 'Neblina de montaña',
    hora: 6.4,
    cielo: '#C6DAE4',
    niebla: '#D5E5EE',
    nieblaCerca: 22,
    nieblaLejos: 105,
    solColor: '#FFE8C8',
    solIntensidad: 1.55,
    solPos: [56, 22, 16],
    hemiCielo: '#E4F0F7',
    hemiSuelo: '#566A61',
    hemiIntensidad: 1.25,
    exposicion: 1.04,
    noche: 0.15,
    lluvia: 0.15,
    cssFiltro: 'contrast(0.98) brightness(1.03)',
    pixelado: false
  }),
  bolsillo_pixel: Object.freeze({
    id: 'bolsillo_pixel',
    nombre: 'Bolsillo 2D píxeles',
    hora: 10.5,
    cielo: '#8EC5DC',
    niebla: '#9CCCE0',
    nieblaCerca: 120,
    nieblaLejos: 360,
    solColor: '#FFF7E4',
    solIntensidad: 2.2,
    solPos: [36, 75, 24],
    hemiCielo: '#F2FAFF',
    hemiSuelo: '#5A6E59',
    hemiIntensidad: 1.22,
    exposicion: 1.06,
    noche: 0,
    lluvia: 0,
    cssFiltro: 'contrast(1.12) saturate(1.16)',
    pixelado: true
  })
});

export const ORDEN_FILTROS = Object.freeze(Object.keys(FILTROS_AMBIENTE));

/** Aplica un perfil de filtro e iluminación a una escena Three.js y a sus luces nocturnas/emisivos. */
export function aplicarFiltroEscena({
  perfilId,
  renderer,
  escena,
  sol,
  hemi,
  faroles = [],
  materialesEmisivos = [],
  estrellas = null,
  canvas = null
}) {
  const p = FILTROS_AMBIENTE[perfilId] || FILTROS_AMBIENTE.editorial_sol;
  if (renderer) {
    if ('ACESFilmicToneMapping' in THREE) renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = p.exposicion;
  }
  if (escena) {
    escena.background = new THREE.Color(p.cielo);
    escena.fog = new THREE.Fog(p.niebla, p.nieblaCerca, p.nieblaLejos);
  }
  if (sol) {
    sol.color.set(p.solColor);
    sol.intensity = p.solIntensidad;
    sol.position.set(p.solPos[0], p.solPos[1], p.solPos[2]);
  }
  if (hemi) {
    hemi.color.set(p.hemiCielo);
    hemi.groundColor.set(p.hemiSuelo);
    hemi.intensity = p.hemiIntensidad;
  }
  const luzNoche = p.noche;
  for (const f of faroles) {
    if (f.luz) f.luz.intensity = luzNoche * 3.8;
    if (f.haloMat) f.haloMat.opacity = luzNoche * 0.85;
  }
  for (const m of materialesEmisivos) {
    if ('emissiveIntensity' in m) m.emissiveIntensity = luzNoche > 0.15 ? 0.4 + luzNoche * 1.15 : 0.0;
  }
  if (estrellas && estrellas.material) {
    estrellas.material.opacity = Math.max(0, (luzNoche - 0.35) / 0.65);
  }
  if (canvas && canvas.style) {
    canvas.style.filter = p.cssFiltro;
    canvas.style.imageRendering = p.pixelado ? 'pixelated' : 'auto';
  }
  return p;
}
