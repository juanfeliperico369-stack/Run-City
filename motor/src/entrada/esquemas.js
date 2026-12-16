export const ESQUEMAS = Object.freeze(['directo', 'manubrio', 'avanza']);
export function mandoDesdeVector(v, base, esquema = 'directo', { freno = false, umbralFreno = 0.35 } = {}) {
if (esquema === 'avanza') {
const tocado = v?.m > 0, f = freno || !!v?.freno || (tocado && v.y < -umbralFreno);
return { giro: tocado ? Math.max(-1, Math.min(1, v.x)) : 0, avance: f ? 0 : 1, freno: f };
}
if (!v || !(v.m > 0)) return { freno };
if (esquema === 'manubrio') return { giro: v.x, avance: Math.max(0, v.y), freno: freno || v.y < -umbralFreno };
const wx = base.adelante.x * v.y + base.derecha.x * v.x, wz = base.adelante.z * v.y + base.derecha.z * v.x;
return { direccion: Math.atan2(wx, wz), magnitud: Math.min(1, v.m), freno };
}
export function vectorHacia(rumbo, base, m = 1) {
const dx = Math.sin(rumbo), dz = Math.cos(rumbo);
const y = dx * base.adelante.x + dz * base.adelante.z, x = dx * base.derecha.x + dz * base.derecha.z, l = Math.hypot(x, y) || 1;
return { x: x / l * m, y: y / l * m, m };
}
