import assert from 'node:assert/strict';
import { seguro } from '../src/cine.js';
let semilla = 19; const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const edificios = Array.from({ length: 70 }, () => { const x = azar() * 200 - 100, z = azar() * 200 - 100; return { caja: [x, z, x + 1 + azar() * 10, z + 1 + azar() * 10] }; });
const m = {
  datos: new Map([['cargado', {}]]), idSector: () => 'cargado', rejObs: {},
  enRecintoAeropuerto: (x, z) => x > 80 && z > 80,
  sueloEn: (x, z) => ({ tipo: x < -90 ? 'agua' : z < -90 ? 'via' : 'anden' }),
  *_cerca(_rej, x, z, r) { for (const o of edificios) { const b = o.caja; if (b[2] >= x - r - 40 && b[0] <= x + r + 40 && b[3] >= z - r - 40 && b[1] <= z + r + 40) yield o; } },
  cajasCerca(x, z, r) { return [...this._cerca(this.rejObs, x, z, r)].map(o => ({ minX: o.caja[0], maxX: o.caja[2], minZ: -o.caja[3], maxZ: -o.caja[1] })); }
};
const anterior = (x, z) => {
  if (!m.datos.has(m.idSector(x, z)) || m.enRecintoAeropuerto(x, z)) return false;
  if (!['pasto', 'tierra', 'anden', 'arena'].includes(m.sueloEn(x, z).tipo)) return false;
  return !m.cajasCerca(x, z, 2).some(b => x > b.minX - .35 && x < b.maxX + .35 && -z > b.minZ - .35 && -z < b.maxZ + .35);
};
for (let i = 0; i < 12000; i++) { const x = azar() * 200 - 100, z = azar() * 200 - 100; assert.equal(seguro(m, x, z), anterior(x, z), `punto ${x}, ${z}`); }
for (const o of edificios) for (const d of [-.3501, -.35, -.3499, 0, .3499, .35, .3501]) {
  const [x, z] = o.caja; assert.equal(seguro(m, x + d, z + .5), anterior(x + d, z + .5), 'el borde conserva su margen');
}
m.datos.clear(); assert.equal(seguro(m, 0, 0), false, 'un sector descargado no admite peatones');
console.log('✓ Peatones: decisión de seguridad equivalente en 12.000 puntos y bordes');
