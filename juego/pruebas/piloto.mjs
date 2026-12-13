/* Run City · el piloto de las pruebas honestas (el mismo de juego/pruebas/orbe-ii.mjs y de la racha): maneja en «Avanza solo»
   tocando A o D según hacia dónde queda el punto de la ruta que va adelante (persecución pura: 14 m, o más a más velocidad) y
   frena con las dos antes de una curva cerrada. La ruta es la del juego (RUN_CITY.ruta, por lo cargado) o una polilínea dada.
   El límite es en tiempo del juego (los pasos de 60 Hz), con el reloj de la pared solo como tope (3 veces). */
import assert from 'node:assert/strict';

/* la velocidad a la que se toma la curva más cerrada de la ruta entre el punto i y alcance metros adelante: el giro acumulado en cada
   ventana de 12 m da su radio (R = 12 / giro), y la velocidad es √(3 · R): 3 m/s² hacia el lado, lo que aguanta una bici o una
   moto en una bajada del 30 % sin irse de lado (8‑dic: con 4, la bici entraba a 23 km/h a la curva cerrada de la Comuna 13 y caía) */
function velocidadDeCurva(ruta, i, e, alcance) {
  const rumbo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), dif = (a, c) => Math.atan2(Math.sin(a - c), Math.cos(a - c));
  /* (8‑dic) la distancia se cuenta desde donde va, hacia adelante (antes sumaba lo ya recorrido del trozo y el trozo de atrás: 22 m
     de más, y la curva de 96° de la Comuna 13 no entraba en la mirada hasta tenerla encima), y la ventana del radio es de 12 m
     como mucho (antes, con un trozo largo después de la esquina, la de 96° parecía de 27 m de radio y se tomaba a 32 km/h) */
  let vMin = Infinity, d = 0, px = e.x, pz = e.z;
  for (let k = i + 1; k < ruta.length - 1; k++) {
    d += Math.hypot(ruta[k][0] - px, ruta[k][1] - pz); px = ruta[k][0]; pz = ruta[k][1];
    if (d >= alcance) break;
    let giro = 0, largo = 0;
    for (let m = k; m < ruta.length - 1 && largo < 12; m++) { largo += Math.hypot(ruta[m + 1][0] - ruta[m][0], ruta[m + 1][1] - ruta[m][1]); giro += Math.abs(dif(rumbo(ruta[m], ruta[m + 1]), rumbo(ruta[m - 1], ruta[m]))); }
    /* una esquina de más de 70° (giro > 1,2) se toma en 7 m: la de 93° de la Comuna 13 a 13 km/h, no a 17 */
    if (giro > 0.2) vMin = Math.min(vMin, Math.sqrt(3 * Math.max(3, Math.min(giro > 1.2 ? 7 : 12, Math.max(largo, 4)) / giro)));
  }
  return vMin;
}

/* alPaso(e): opcional, ve cada estado leído (la prueba de las vías empinadas cuenta con él los saltos y las caídas) */
export async function conducir(p, cerrarPaneles, destino, radio, polilinea = null, limite = 240000, { alPaso = null } = {}) {
  const estado = () => p.evaluate(() => window.RUN_CITY.estado());
  const t0 = Date.now(), paso0 = (await estado()).pasos, abajo = new Set(), dif = (a, c) => Math.atan2(Math.sin(a - c), Math.cos(a - c));
  let ruta = polilinea, i = 0, seg = 1, recorrido = 0, antes = null, vmax = 0, volver = 0, pasoAntes = null, vuelta = 0, pendAdelante = 0, llegada = null;
  const marcas = [], alturas = [], pedidas = { veces: 0, vacias: 0, ms: 0, peor_ms: 0 };
  const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
  const llego = e => Math.hypot(e.x - destino[0], e.z - destino[1]) < radio;
  while (Date.now() - t0 < limite * 3) {
    const e = await estado(); if (antes) recorrido += Math.hypot(e.x - antes.x, e.z - antes.z); alPaso?.(e, antes); antes = e; vmax = Math.max(vmax, e.velocidad);
    if (llego(e)) { llegada = e; break; }
    if ((e.pasos - paso0) / 60 > limite / 1000) break;
    if (e.pausa) { await apretar([]); await cerrarPaneles(); continue; }
    if (!ruta) {
      /* (13‑dic) cuántas veces se pidió la ruta, cuántas salió vacía y cuánto tardó: si no llega, el mensaje lo dice (en la parte 3 de
         valle.mjs, el piloto se quedó sin ruta a 22,6 m de San Antonio y el juego casi no avanzó mientras la pedía) */
      const t1 = Date.now(); ruta = await p.evaluate(([x, z]) => window.RUN_CITY.ruta(x, z), destino); i = 0; seg = 1;
      const ms = Date.now() - t1; pedidas.veces++; pedidas.ms += ms; pedidas.peor_ms = Math.max(pedidas.peor_ms, ms);
      if (!ruta) { pedidas.vacias++; await p.waitForTimeout(200); continue; }
    }
    /* (8‑dic) sigue la ruta como una persona: se ubica sobre ella (desde el trozo donde va, unos pocos hacia adelante: en una curva
       en U no salta a la otra vuelta, que queda cerca) y apunta al punto que va `adelante` metros más allá POR la ruta. Antes
       apuntaba al primer punto de la ruta a 14 m o más, y en las curvas en U de la Comuna 13 ese punto quedaba al otro lado de la
       curva: cortaba por la ladera, la pared de pendiente lo frenaba y la red de seguridad lo devolvía a la vía, una y otra vez */
    let pr = null;
    for (let k = seg; k < ruta.length && k <= seg + 6; k++) {
      const [ax, az] = ruta[k - 1], [bx, bz] = ruta[k], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz, u = L2 ? Math.max(0, Math.min(1, ((e.x - ax) * dx + (e.z - az) * dz) / L2)) : 0;
      const qx = ax + dx * u, qz = az + dz * u, d = Math.hypot(e.x - qx, e.z - qz);
      if (!pr || d < pr.d - 0.01) pr = { k, x: qx, z: qz, d };
    }
    seg = pr.k; i = seg - 1;
    let s = 0; for (let k = 1; k < seg; k++) s += Math.hypot(ruta[k][0] - ruta[k - 1][0], ruta[k][1] - ruta[k - 1][1]);
    s += Math.hypot(pr.x - ruta[seg - 1][0], pr.z - ruta[seg - 1][1]);
    /* el atasco: si en 2 s de juego no avanzó medio metro por la ruta (contra una fachada, en un rincón), vuelve hacia la ruta, al
       punto 2 m adelante de donde está sobre ella, como quien retrocede a la calle; y sigue cuando avanza otra vez */
    marcas.push([e.pasos, s]); while (marcas.length > 2 && marcas[0][0] < e.pasos - 120) marcas.shift();
    if (marcas.length > 2 && e.pasos - marcas[0][0] >= 110 && s - marcas[0][1] < 0.5) volver = 90;
    const adelante = volver > 0 ? 2 : Math.max(e.vehiculo === 'foot' ? 5 : 8, e.velocidad * 1.2);
    let resto = adelante, px = pr.x, pz = pr.z, w = null;
    for (let k = seg; k < ruta.length; k++) {
      const L = Math.hypot(ruta[k][0] - px, ruta[k][1] - pz);
      if (L >= resto) { w = [px + (ruta[k][0] - px) / L * resto, pz + (ruta[k][1] - pz) / L * resto]; break; }
      resto -= L; px = ruta[k][0]; pz = ruta[k][1];
    }
    const ultimo = !w; if (!w) w = ruta[ruta.length - 1];
    /* (8‑dic) en una bajada fuerte no se suelta: la velocidad tope baja con la pendiente (16 m/s hasta el 12 %, 6 m/s desde el 37 %),
       como quien maneja por la Comuna 13 o bajo el cable. La pendiente es la peor entre la que lleva (lo que bajó en los últimos
       metros de ruta) y la que ve 25 m adelante, si el juego deja leer el suelo (?depurar). Sin esto el carro llegaba a 74 km/h a la
       curva de la calle del 43 % bajo el cable y se salía */
    alturas.push([s, e.y]); while (alturas.length > 2 && alturas[1][0] < s - 15) alturas.shift();
    const pendLleva = s - alturas[0][0] > 4 ? (e.y - alturas[0][1]) / (s - alturas[0][0]) : 0;
    if (e.vehiculo !== 'foot' && vuelta++ % 3 === 0) {
      let r25 = 25, qx = pr.x, qz = pr.z, w25 = null;
      for (let k = seg; k < ruta.length; k++) { const L = Math.hypot(ruta[k][0] - qx, ruta[k][1] - qz); if (L >= r25) { w25 = [qx + (ruta[k][0] - qx) / L * r25, qz + (ruta[k][1] - qz) / L * r25]; break; } r25 -= L; qx = ruta[k][0]; qz = ruta[k][1]; }
      const h25 = w25 ? await p.evaluate(([x, z, y]) => { const M = window.RUN_CITY._mundo; return M ? M.superficie(x, z, y + 3).h : null; }, [w25[0], w25[1], e.y]) : null;
      pendAdelante = Number.isFinite(h25) ? (h25 - e.y) / 25 : 0;
    }
    const pend = Math.min(pendLleva, pendAdelante), tope = pend < -0.12 ? Math.max(6, 16 - 40 * (-pend - 0.12)) : Infinity;
    const bajada = e.vehiculo !== 'foot' && e.velocidad > tope + 0.5;
    if (volver > 0) volver -= Math.max(1, e.pasos - (pasoAntes ?? e.pasos)); pasoAntes = e.pasos;
    const err = dif(Math.atan2(w[0] - e.x, w[1] - e.z), e.rumbo);
    const alFinal = ultimo && Math.hypot(w[0] - e.x, w[1] - e.z) < 22 && Math.abs(err) > 0.45 && e.velocidad > 2.5;
    /* antes de una curva cerrada frena con las dos, como una persona. En ruedas, con la física real (3‑dic), la vuelta en U se da
       despacio: a 11 km/h la bici gira en un radio de 2,6 m y a 18 km/h en uno de 5 (con el giro arcade de antes bastaba con 18) */
    const cerrada = Math.abs(err) > 1.1 && e.velocidad > (e.vehiculo === 'foot' ? 5 : 3);
    /* (8‑dic) y mira la ruta hasta donde alcanza a frenar (2 m/s², lo que queda del freno en una bajada del 30 %, y 12 m de
       margen): si adelante viene una curva que no se toma a esta velocidad (velocidadDeCurva), frena desde antes, como una persona.
       Sin esto, la moto y el carro llegaban a 92 km/h a las curvas de la Vía Santa Elena y se salían */
    const anticipa = e.vehiculo !== 'foot' && e.velocidad > 3 && e.velocidad > velocidadDeCurva(ruta, i, e, e.velocidad * e.velocidad / 4 + 12) + 0.3;
    /* (9‑dic) frenar no es dejar de girar: frena con S (en «avanza», el freno del juego, como el botón 🛑 o las dos mitades) y gira a
       la vez con A o D. Antes frenaba con las dos mitades, que no giran: en las bajadas del 42 % de Trece de Noviembre el piloto
       frenaba casi todo el tiempo, se iba derecho al borde de la calle y chocaba con la ladera */
    const frenar = cerrada || alFinal || anticipa || bajada, lado = err > 0.12 ? ['KeyD'] : err < -0.12 ? ['KeyA'] : [];
    await apretar(frenar ? ['KeyS', ...lado] : lado);
    await p.waitForTimeout(90);
  }
  await apretar([]);
  /* (13‑dic) la llegada es la que vio el piloto. Antes se volvía a leer el estado después de soltar las teclas, y en «Avanza solo» la
     bici sigue rodando: en la parte 3 de valle.mjs la bici pasaba rozando el radio de 22 m de San Antonio, el piloto la veía
     adentro y paraba, y al volver a leer ya iba a 22,3 m. La prueba fallaba sin haber pedido la ruta («juego_s» 0, «punto» 0/0),
     con la estación ya en pantalla. Lo que sigue en cada prueba (frenar, esperar la estación) comprueba lo demás */
  const fin = llegada || await estado();
  /* si no llega, el mensaje dice cómo quedó (5‑dic: el recorrido largo se trabó dos veces en una carretera abierta; con esto se
     ve si estaba quieto, en pausa, caído o con el tráfico bloqueado) */
  assert.ok(llego(fin), 'el piloto no llegó: ' + JSON.stringify({ x: Math.round(fin.x), z: Math.round(fin.z), destino, juego_s: Math.round((fin.pasos - paso0) / 60), punto: i + '/' + (ruta ? ruta.length : 0), vel: +(+fin.velocidad || 0).toFixed(1), vmax, pausa: fin.pausa, caida: fin.caida, vehiculo: fin.vehiculo, trafico: fin.trafico || null, ruta_pedida: pedidas, pared_s: Math.round((Date.now() - t0) / 1000) }));
  return { juego_s: Math.round((fin.pasos - paso0) / 60), pared_s: Math.round((Date.now() - t0) / 1000), recorrido: Math.round(recorrido), vmax: Math.round(vmax * 10) / 10 };
}
