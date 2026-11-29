/* Motor City 6 · render/iluminacion.js — la luz de una ciudad al aire libre que se vea de verdad (no de juguete):
   - el sol, con sombras suaves que siguen al jugador (una caja de ±radio metros a su alrededor, movida de a un texel para
     que no titilen al andar);
   - el cielo y el suelo que rebotan (luz hemisférica), para que lo que queda a la sombra no se vea negro;
   - el tono fílmico (ACES) en sRGB, la niebla del aire y un cielo con degradado, del cenit al horizonte;
   - la calidad se ajusta a lo que aguante el celular: sombras de 2048 o 1024, o sin sombras (nucleo/calidad.js decide).
   Todo sale de PERFIL_LUZ, y cada juego puede cambiar lo que quiera (la hora, el color del aire, la exposición):
     const luz = crearIluminacion({ renderer, escena, perfil: { sol: { intensidad: 2.8 } } });
     cada cuadro: luz.seguir(jugador.x, jugador.y, jugador.z, camara);  al cambiar la calidad: luz.calidad('media'). */
import * as THREE from './three.js';

export const PERFIL_LUZ = Object.freeze({
  sol: Object.freeze({ color: 0xfff0d8, intensidad: 2.55, direccion: Object.freeze([0.56, 0.68, 0.36]) }),
  cielo: Object.freeze({ cenit: 0x4f86b9, horizonte: 0xc9d9e2, luz: 0xbfd0df, rebote: 0x6e6858, intensidad: 0.95 }),
  niebla: Object.freeze({ color: 0xc3d3dc, cerca: 260, lejos: 1150 }),
  exposicion: 1.06,
  sombras: Object.freeze({ radio: 72, alta: 2048, media: 1024, sesgo: -0.0004, sesgoNormal: 0.45 }),
});
const mezclar = (base, cambio = {}) => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v && typeof v === 'object' && !Array.isArray(v) ? { ...v, ...(cambio[k] || {}) } : cambio[k] ?? v]));

const CIELO_V = /* glsl */`varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`;
const CIELO_F = /* glsl */`uniform vec3 uCenit; uniform vec3 uHorizonte; varying vec3 vDir;
void main(){ float h = clamp(vDir.y, 0.0, 1.0); vec3 c = mix(uHorizonte, uCenit, pow(h, 0.55)); gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** La luz de la escena. Devuelve { sol, hemi, cielo, seguir(x, y, z, camara), calidad(nivel), nivel, cerrar() }. */
export function crearIluminacion({ renderer, escena, perfil = {} } = {}) {
  if (!renderer || !escena) throw new TypeError('Falta el renderer o la escena');
  const P = mezclar(PERFIL_LUZ, perfil), R = P.sombras.radio;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = P.exposicion;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const hemi = new THREE.HemisphereLight(P.cielo.luz, P.cielo.rebote, P.cielo.intensidad);
  const sol = new THREE.DirectionalLight(P.sol.color, P.sol.intensidad);
  sol.castShadow = true; sol.shadow.mapSize.set(P.sombras.alta, P.sombras.alta);
  Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 700 }); sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = P.sombras.sesgo; sol.shadow.normalBias = P.sombras.sesgoNormal;
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: true,
    uniforms: { uCenit: { value: new THREE.Color(P.cielo.cenit) }, uHorizonte: { value: new THREE.Color(P.cielo.horizonte) } },
    vertexShader: CIELO_V, fragmentShader: CIELO_F }));
  cielo.name = 'cielo'; cielo.frustumCulled = false; cielo.renderOrder = -10; cielo.scale.setScalar(1500);
  escena.add(hemi, sol, sol.target, cielo);
  escena.fog = new THREE.Fog(P.niebla.color, P.niebla.cerca, P.niebla.lejos);
  escena.background = new THREE.Color(P.cielo.horizonte);
  /* la base de la luz, para mover la caja de sombras de a un texel */
  const dir = new THREE.Vector3(...P.sol.direccion).normalize(), f = dir.clone().negate();
  const der = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), arr = new THREE.Vector3().crossVectors(der, f).normalize();
  const p = new THREE.Vector3();
  const luz = {
    sol, hemi, cielo, nivel: 'alta',
    seguir(x, y, z, camara) {
      const texel = (2 * R) / sol.shadow.mapSize.x;
      p.set(x, y, z);
      const a = Math.round(p.dot(der) / texel) * texel, b = Math.round(p.dot(arr) / texel) * texel, c = Math.round(p.dot(f) / texel) * texel;
      sol.target.position.set(der.x * a + arr.x * b + f.x * c, der.y * a + arr.y * b + f.y * c, der.z * a + arr.z * b + f.z * c);
      sol.position.copy(sol.target.position).addScaledVector(dir, 320);
      sol.target.updateMatrixWorld();
      if (camara) { cielo.position.copy(camara.position); cielo.scale.setScalar(Math.max(50, (camara.far || 2000) * 0.8)); }
    },
    /** 'alta' (sombras de 2048), 'media' (1024) o 'baja' (sin sombras): para que nada se sienta lento. */
    calidad(nivel) {
      if (!['alta', 'media', 'baja'].includes(nivel) || nivel === luz.nivel) return luz.nivel;
      luz.nivel = nivel; sol.castShadow = nivel !== 'baja';
      if (nivel !== 'baja') { const t = P.sombras[nivel]; if (sol.shadow.mapSize.x !== t) { sol.shadow.mapSize.set(t, t); sol.shadow.map?.dispose(); sol.shadow.map = null; } }
      return nivel;
    },
    cerrar() { escena.remove(hemi, sol, sol.target, cielo); cielo.geometry.dispose(); cielo.material.dispose(); sol.shadow.map?.dispose(); sol.dispose?.(); hemi.dispose?.(); },
  };
  return luz;
}
