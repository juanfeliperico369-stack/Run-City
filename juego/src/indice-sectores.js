export function indexarSectores(indice, tamano = indice.tamano_m || 500) {
const celdas = new Map(), porId = new Map(), rapidas = new Map();
const celdaDe = (x, z) => Math.floor(x / tamano) + ',' + Math.floor(z / tamano);
const llave = (i, j) => i * 1048576 + j;
for (const s of indice.sectores || []) { porId.set(s.id, s); celdas.set(celdaDe(s.x, s.z), s); rapidas.set(llave(Math.floor(s.x / tamano), Math.floor(s.z / tamano)), s); }
const rectDe = id => { const s = porId.get(id); if (!s) return null; const i = Math.floor(s.x / tamano), j = Math.floor(s.z / tamano); return [i * tamano, j * tamano, (i + 1) * tamano, (j + 1) * tamano]; };
return {
tamano, celdas, porId, celdaDe, rectDe,
sectorEn: (x, z) => rapidas.get(llave(Math.floor(x / tamano), Math.floor(z / tamano))) || null,
cerca: (x, z, r) => {
const out = [];
for (let i = Math.floor((x - r) / tamano) - 1; i <= Math.floor((x + r) / tamano) + 1; i++) for (let j = Math.floor((z - r) / tamano) - 1; j <= Math.floor((z + r) / tamano) + 1; j++) {
const s = rapidas.get(llave(i, j)); if (s && Math.hypot(s.x - x, s.z - z) < r) out.push(s);
}
return out;
},
distanciaA: (id, x, z) => { const r = rectDe(id); if (!r) return Infinity; return Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3])); }
};
}
