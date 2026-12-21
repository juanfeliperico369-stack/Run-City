import { cicloAlBorde, gemelasSinSolape } from './calles-reales.js';
const desplano = (v, ox, oz, k) => {
const out = new Array(v.length / 2); let x = v[0], z = v[1];
out[0] = [(ox * k + x) / k, (oz * k + z) / k];
for (let i = 2, j = 1; i < v.length; i += 2, j++) { x += v[i]; z += v[i + 1]; out[j] = [(ox * k + x) / k, (oz * k + z) / k]; }
return out;
};
export function decodificar(s) {
if (!s || s.formato !== 2) return s;
const [ox, oz] = s.origen;
for (const o of s.objetos || []) {
if (o.huella_dm) { o.huella = desplano(o.huella_dm, ox, oz, 10); delete o.huella_dm; }
else if (o.huella_cm) { o.huella = desplano(o.huella_cm, ox, oz, 100); delete o.huella_cm; }
}
for (const t of s.tramos || []) {
if (t.p_cm) { t.puntos = desplano(t.p_cm, ox, oz, 100); delete t.p_cm; }
if (t.h_cm) { const a = new Array(t.h_cm.length); let v = 0; for (let i = 0; i < a.length; i++) { v += t.h_cm[i]; a[i] = v / 100; } t.alturas = a; delete t.h_cm; }
}
const R = s.relieve;
if (R && R.alturas_cm) { const a = new Array(R.alturas_cm.length); let v = 0; for (let i = 0; i < a.length; i++) { v += R.alturas_cm[i]; a[i] = v / 100; } R.alturas_m = a; delete R.alturas_cm; }
gemelasSinSolape(s); cicloAlBorde(s);
delete s.formato;
return s;
}
export function normalizarIndice(ind) {
if (!ind || !Array.isArray(ind.sectores)) return ind;
const T = ind.tamano_m || 250;
ind.sectores = ind.sectores.map(e => {
if (typeof e === 'string') e = { id: e };
if (e.url && Number.isFinite(e.x) && Number.isFinite(e.z) && e.dependencias) return e;
const m = /^V(\d+)_(\d+)$/.exec(e.id), c = m ? { x: (+m[1] + 0.5) * T, z: (+m[2] + 0.5) * T } : {};
return { ...c, url: e.id + '.json', dependencias: [], ...e };
});
delete ind.formato;
return ind;
}
