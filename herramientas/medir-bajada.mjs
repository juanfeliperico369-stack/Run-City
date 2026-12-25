/* Run City · los lados de la vía de la bajada por Las Palmas (juego/src/bajada.js). herramientas/ruta-bajada.py saca el eje de los
   datos; aquí se abre el valle y se mira, con rayos sobre la vía armada, dónde hay asfalto de este lado: entre el separador (o el
   borde) y el andén. Escribe «lados_dm» en contenido/run-city/bajada-palmas.json: por cada punto, el borde izquierdo y el derecho, en
   decímetros desde el eje (positivo a la derecha). Se corre después de ruta-bajada.py, si se rehace el valle o cambia el dibujo de
   las vías.   node herramientas/medir-bajada.mjs */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/')('playwright'), RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SALE = path.join(RAIZ, 'contenido/run-city/bajada-palmas.json');
const datos = JSON.parse(fs.readFileSync(SALE, 'utf8')), N = datos.x_cm.length, H = datos.paso_m, PASO = 0.5, LADO = 12;
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml' };
const sv = http.createServer((q, s) => { const u = path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); fs.readFile(path.join(RAIZ, u), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(u)] || 'application/octet-stream' }); s.end(d); }); });
await new Promise(r => sv.listen(0, '127.0.0.1', r));
const medir = async (a, b) => {
  const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await nav.newPage({ viewport: { width: 200, height: 200 } });
    await p.goto(`http://127.0.0.1:${sv.address().port}/juego/index.html?mundo=valle&depurar&trafico=0&cine=0`); await p.waitForFunction(() => window.RUN_CITY?.listo, null, { timeout: 100000 });
    return await p.evaluate(async ([a, b, PASO, LADO]) => {
      const { abrirRuta, enRuta } = await import('/juego/src/bajada.js'), T = await import('/motor/vendor/three.module.min.js');
      const d = await (await fetch('/contenido/run-city/bajada-palmas.json')).json(); delete d.lados_dm; const R = abrirRuta(d), M = RUN_CITY._mundo, sale = [], rayo = new T.Raycaster(), abajo = new T.Vector3(0, -1, 0);
      for (let i0 = a; i0 < b; i0 += 70) {
        const c = enRuta(R, Math.min(i0 + 35, b) * R.h); await M.asegurar(c.x, c.z); for (const g of M.sectores.values()) g.updateMatrixWorld(true);
        for (let i = i0; i < Math.min(b, i0 + 70); i++) {
          const fila = [];
          for (let l = -LADO; l <= LADO; l += PASO) {
            const q = enRuta(R, i * R.h, l), g = M.sectores.get(M.idSector(q.x, q.z)); let r = 0;
            if (g) {
              rayo.set(new T.Vector3(q.x, q.y + 2.2, -q.z), abajo); const h = rayo.intersectObjects(g.children.filter(o => ['relieve', 'vias', 'puentes', 'bordes'].includes(o.name)), true)[0], K = h?.object.geometry.attributes.color;
              if (h && (h.object.name === 'vias' || h.object.name === 'puentes')) { const [x, y, z] = [K.getX(h.face.a), K.getY(h.face.a), K.getZ(h.face.a)]; r = x < 0.35 && z >= y ? 1 : Math.min(x, y, z) > 0.85 ? 2 : 0; }   /* 1, asfalto; 2, una raya blanca; 0, separador, andén, bordillo o tierra */
            }
            fila.push(r);
          }
          sale.push(fila);
        }
      }
      return sale;
    }, [a, b, PASO, LADO]);
  } finally { await nav.close(); }
};
const t = Math.ceil(N / 3), filas = (await Promise.all([[0, t], [t, 2 * t], [2 * t, N]].map(q => medir(...q)))).flat(); sv.close();
if (process.env.CRUDO) fs.writeFileSync(process.env.CRUDO, JSON.stringify(filas));
/* los corredores de asfalto de cada punto (3 m o más) y, de punta a punta, el camino que menos salta de lado y más ancho queda */
const tramos = filas.map(f => { const o = []; let a = -1; for (let k = 0; k <= f.length; k++) { if (f[k]) { if (a < 0) a = k; } else if (a >= 0) { const izq = a * PASO - LADO - 0.25, der = (k - 1) * PASO - LADO + 0.25; if (der - izq >= 3) o.push({ izq, der }); a = -1; } } return o; });
let antes = [{ izq: 0.5, der: 8.5, costo: 0, de: null }]; const capas = [];
for (const o of tramos) {
  const mejor = antes.reduce((x, y) => (y.costo < x.costo ? y : x));   /* un punto suelto con algo atravesado no cambia de calzada: se sigue derecho */
  const capa = [...o, { izq: mejor.izq, der: mejor.der, hueco: true }].map(q => { const c = (q.izq + q.der) / 2; let m = null; for (const p of antes) { const k = p.costo + Math.abs(c - (p.izq + p.der) / 2) + Math.abs(q.der - 8.5) * 0.15 + (q.hueco ? 2 : 0) + Math.max(0, 7 - (q.der - q.izq)) * 0.2; if (!m || k < m.costo) m = { ...q, costo: k, de: p }; } return m; });
  capas.push(capa); antes = capa;
}
let q = antes.reduce((a, b) => (b.costo < a.costo ? b : a)); const lados = []; for (let i = N - 1; i >= 0; i--) { lados[i] = [q.izq, q.der]; q = q.de; }
/* sin escalones: el borde más angosto manda 24 m a cada lado y después se suaviza */
const V = 6, junto = (k, f) => lados.map((_, i) => f(...lados.slice(Math.max(0, i - V), i + V + 1).map(l => l[k]))), suave = v => { for (let n = 0; n < 4; n++) v = v.map((x, i) => (v[Math.max(0, i - 1)] + 2 * x + v[Math.min(N - 1, i + 1)]) / 4); return v; };
let I = junto(0, Math.max), D = junto(1, Math.min); I = I.map((x, i) => (D[i] - x < 3.4 ? (x + D[i]) / 2 - 1.7 : x)); D = D.map((x, i) => Math.max(x, I[i] + 3.4)); I = suave(I); D = suave(D);
datos.lados_dm = I.map((x, i) => [Math.round(x * 10), Math.round(D[i] * 10)]);
fs.writeFileSync(SALE, JSON.stringify(datos) + '\n');
let fuera = 0, total = 0; filas.forEach((f, i) => { for (let l = I[i] + 0.7; l <= D[i] - 0.7; l += PASO) { total++; if (!f[Math.round((l + LADO) / PASO)]) fuera++; } });
const an = I.map((x, i) => D[i] - x); console.log(`✓ ${N} puntos: de ${Math.min(...an).toFixed(1)} a ${Math.max(...an).toFixed(1)} m de ancho; ${(100 * fuera / total).toFixed(1)} % del carril pisa algo que no es asfalto`);
console.log('  angosto o con algo atravesado:', filas.map((f, i) => { let m = 0; for (let l = I[i] + 0.7; l <= D[i] - 0.7; l += PASO) if (!f[Math.round((l + LADO) / PASO)]) m++; return m > 1 ? i * H : 0; }).filter(Boolean).join(' '));
