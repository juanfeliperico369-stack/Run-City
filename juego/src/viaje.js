/* Run City · ver el viaje (pedido del autor del 30‑nov: «que se pueda llegar por embarcación por el mar o por vuelo, sin tener que ir
   hasta el barco o el avión: poder ver el viaje e ir allí»). Una lámina animada a pantalla completa, con su mapa de la región:
   - Orbe a la izquierda, el mar Caribe, la costa de Urabá y las cordilleras de Antioquia, con el Valle de Aburrá y el aeropuerto
     José María Córdova, en Rionegro;
   - ✈ en avión: un arco de Orbe al aeropuerto (o al revés), con las nubes pasando;
   - ⛴ en barco: de Orbe a Necoclí por el mar y, en bus, por la vía al mar hasta el valle (o al revés);
   - se puede saltar y termina sola. Devuelve una promesa que se cumple al terminar.
   Coordenadas de la lámina: 1000 × 700, x a la derecha y y hacia abajo; se ajusta a la pantalla (vertical u horizontal). */
const CIELO_MAR = ['#7cc0e4', '#4f9ccc'];
const ORBE = (() => { const p = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = 96 + Math.sin(a * 3) * 14 + Math.cos(a * 5) * 9; p.push([200 + Math.cos(a) * r * 1.15, 360 + Math.sin(a) * r]); } return p; })();
const TIERRA = [[600, -20], [640, 120], [628, 210], [652, 262], [700, 300], [690, 350], [650, 345], [668, 410], [640, 520], [610, 720], [1020, 720], [1020, -20]];
const PUNTOS = { aeropuertoOrbe: [236, 352], puertoOrbe: [300, 380], necocli: [652, 286], valle: [838, 430], rionegro: [884, 446] };
const BUS = [[652, 286], [690, 318], [726, 352], [752, 376], [782, 396], [812, 414], [838, 430]];
const curva = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
const polilinea = (pts, t) => { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); tot += l; } let d = t * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const f = d / L[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } d -= L[i]; } return pts[pts.length - 1]; };

export function verViaje({ modo = 'avion', haciaValle = true, destino = '', tituloDestino = '' } = {}) {
  return new Promise(resolve => {
    const capa = document.createElement('div'); capa.id = 'viaje'; capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-label', 'El viaje');
    capa.innerHTML = '<canvas></canvas><div class="viaje-texto"><b></b><span></span><i><em></em></i></div><button class="b48" id="viaje-saltar">Saltar ▸</button>';
    document.body.append(capa);
    const c = capa.querySelector('canvas'), ctx = c.getContext('2d'), barra = capa.querySelector('em');
    const avion = modo !== 'barco', DUR = avion ? 6 : 7.5;
    capa.querySelector('b').textContent = (avion ? '✈ ' : '⛴ ') + (tituloDestino || (haciaValle ? 'Orbe → Valle de Aburrá' : 'Valle de Aburrá → Orbe'));
    capa.querySelector('span').textContent = (avion ? (haciaValle ? 'En avión hasta el oriente antioqueño y la pista de Rionegro' : 'En avión desde Rionegro hasta el aeropuerto de Orbe')
      : (haciaValle ? 'En barco hasta Necoclí y por carretera hasta Antioquia' : 'Por carretera hasta Necoclí y en barco hasta Orbe')) + (destino ? ' · llegas a ' + destino : '');
    const dpr = Math.min(2, devicePixelRatio || 1);
    let fin = false, t0 = performance.now();
    const terminar = () => { if (fin) return; fin = true; capa.remove(); removeEventListener('resize', tam); resolve(); };
    capa.querySelector('#viaje-saltar').onclick = terminar;
    function tam() { c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr); }
    tam(); addEventListener('resize', tam);
    /* las tramas del viaje: [desde, control, hasta] para el vuelo; el mar y la vía para el barco */
    const vuelo = haciaValle ? [PUNTOS.aeropuertoOrbe, [560, 110], PUNTOS.rionegro] : [PUNTOS.rionegro, [560, 110], PUNTOS.aeropuertoOrbe];
    const mar = haciaValle ? [PUNTOS.puertoOrbe, [470, 240], PUNTOS.necocli] : [PUNTOS.necocli, [470, 240], PUNTOS.puertoOrbe];
    const via = haciaValle ? BUS : [...BUS].reverse();
    const pos = t => {
      if (avion) { const p = curva(...vuelo, t), q = curva(...vuelo, Math.min(1, t + 0.01)); return { p, ang: Math.atan2(q[1] - p[1], q[0] - p[0]), que: 'avion' }; }
      const enMar = haciaValle ? t < 0.6 : t >= 0.4, u = haciaValle ? (enMar ? t / 0.6 : (t - 0.6) / 0.4) : (enMar ? (t - 0.4) / 0.6 : t / 0.4);
      if (enMar) { const p = curva(...mar, u), q = curva(...mar, Math.min(1, u + 0.01)); return { p, ang: Math.atan2(q[1] - p[1], q[0] - p[0]), que: 'barco' }; }
      const p = polilinea(via, u), q = polilinea(via, Math.min(1, u + 0.01)); return { p, ang: Math.atan2(q[1] - p[1], q[0] - p[0]), que: 'bus' };
    };
    const cuadro = ahora => {
      if (fin) return;
      const t = Math.min(1, (ahora - t0) / 1000 / DUR), W = c.width, H = c.height, k = Math.min(W / 1000, H / 700), ox = (W - 1000 * k) / 2, oy = (H - 700 * k) / 2;
      const X = x => ox + x * k, Y = y => oy + y * k;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, CIELO_MAR[0]); g.addColorStop(1, CIELO_MAR[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      /* las olas */
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5 * dpr;
      for (let i = 0; i < 26; i++) { const x = (i * 137 + ahora * 0.012) % 620, y = 40 + (i * 89) % 640; ctx.beginPath(); ctx.arc(X(x), Y(y), 7 * k, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      const poligono = (pts, relleno, borde) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.closePath(); ctx.fillStyle = relleno; ctx.fill(); if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = 2 * dpr; ctx.stroke(); } };
      poligono(ORBE, '#e8dfc4', '#f7f2e2'); poligono(ORBE.map(([x, y]) => [200 + (x - 200) * 0.6, 360 + (y - 360) * 0.6]), '#9cc58a');
      poligono(TIERRA, '#cfe0b0', '#f2ecd8');
      /* las cordilleras y el valle */
      ctx.strokeStyle = '#7f9c5f'; ctx.lineWidth = 3 * dpr; ctx.lineCap = 'round';
      for (const [x0, y0, x1, y1] of [[720, 120, 790, 660], [860, 80, 940, 660]]) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const f = i / 24, x = x0 + (x1 - x0) * f + Math.sin(f * 40) * 9, y = y0 + (y1 - y0) * f; i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); } ctx.stroke(); }
      ctx.fillStyle = '#e9d8a6'; ctx.beginPath(); ctx.ellipse(X(PUNTOS.valle[0]), Y(PUNTOS.valle[1]), 12 * k, 34 * k, -0.25, 0, Math.PI * 2); ctx.fill();
      /* la vía al mar */
      ctx.setLineDash([6 * dpr, 6 * dpr]); ctx.strokeStyle = '#b07a3a'; ctx.lineWidth = 2.5 * dpr; ctx.beginPath(); BUS.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))); ctx.stroke(); ctx.setLineDash([]);
      /* los lugares */
      const lugar = (p, texto, abajo = false) => { ctx.fillStyle = '#c4452b'; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 5 * dpr, 0, Math.PI * 2); ctx.fill(); ctx.font = '700 ' + Math.round(Math.max(11, 14 * k / dpr) * dpr) + 'px Tallas,Chivo,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4 * dpr; ctx.strokeStyle = 'rgba(255,253,246,0.9)'; const y = Y(p[1]) + (abajo ? 20 : -12) * dpr; ctx.strokeText(texto, X(p[0]), y); ctx.fillStyle = '#2b2a26'; ctx.fillText(texto, X(p[0]), y); };
      lugar([200, 360], 'Orbe', true); lugar(PUNTOS.necocli, 'Necoclí'); lugar(PUNTOS.valle, 'Valle de Aburrá', true); lugar(PUNTOS.rionegro, 'Rionegro');
      /* la estela y el que viaja */
      ctx.setLineDash([3 * dpr, 7 * dpr]); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3 * dpr; ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const q = pos(t * i / 60).p; i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1])); } ctx.stroke(); ctx.setLineDash([]);
      const { p, ang, que } = pos(t); ctx.save(); ctx.translate(X(p[0]), Y(p[1])); ctx.rotate(ang); ctx.scale(dpr * Math.max(0.8, k / dpr), dpr * Math.max(0.8, k / dpr));
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1d2f3d'; ctx.lineWidth = 1.5;
      if (que === 'avion') { ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(4, -3); ctx.lineTo(-2, -16); ctx.lineTo(-6, -16); ctx.lineTo(-3, -3); ctx.lineTo(-12, -3); ctx.lineTo(-15, -8); ctx.lineTo(-17, -8); ctx.lineTo(-15, 0); ctx.lineTo(-17, 8); ctx.lineTo(-15, 8); ctx.lineTo(-12, 3); ctx.lineTo(-3, 3); ctx.lineTo(-6, 16); ctx.lineTo(-2, 16); ctx.lineTo(4, 3); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else if (que === 'barco') { ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(8, -7); ctx.lineTo(-14, -7); ctx.lineTo(-14, 7); ctx.lineTo(8, 7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c4452b'; ctx.fillRect(-8, -4, 10, 8); }
      else { ctx.fillStyle = '#f4b942'; ctx.fillRect(-13, -6, 26, 12); ctx.strokeRect(-13, -6, 26, 12); ctx.fillStyle = '#cfe7f5'; for (let i = -10; i < 10; i += 6) ctx.fillRect(i, -4, 4, 3); }
      ctx.restore();
      /* las nubes del vuelo */
      if (avion) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 6; i++) { const x = 1100 - ((ahora * 0.05 + i * 190) % 1300), y = 80 + (i * 113) % 520; ctx.beginPath(); ctx.ellipse(X(x), Y(y), 46 * k, 14 * k, 0, 0, Math.PI * 2); ctx.ellipse(X(x + 30), Y(y - 8), 30 * k, 12 * k, 0, 0, Math.PI * 2); ctx.fill(); } }
      barra.style.width = Math.round(t * 100) + '%';
      if (t >= 1) { setTimeout(terminar, 450); return; }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  });
}
