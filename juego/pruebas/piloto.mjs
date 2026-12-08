/* Run City · el piloto de las pruebas honestas (el mismo de juego/pruebas/orbe-ii.mjs y de la racha): maneja en «Avanza solo»
   tocando A o D según hacia dónde queda el punto de la ruta que va adelante (persecución pura: 14 m, o más a más velocidad) y
   frena con las dos antes de una curva cerrada. La ruta es la del juego (RUN_CITY.ruta, por lo cargado) o una polilínea dada.
   El límite es en tiempo del juego (los pasos de 60 Hz), con el reloj de la pared solo como tope (3 veces). */
import assert from 'node:assert/strict';

/* alPaso(e): opcional, ve cada estado leído (la prueba de las vías empinadas cuenta con él los saltos y las caídas) */
export async function conducir(p, cerrarPaneles, destino, radio, polilinea = null, limite = 240000, { alPaso = null } = {}) {
  const estado = () => p.evaluate(() => window.RUN_CITY.estado());
  const t0 = Date.now(), paso0 = (await estado()).pasos, abajo = new Set(), dif = (a, c) => Math.atan2(Math.sin(a - c), Math.cos(a - c));
  let ruta = polilinea, i = 0, recorrido = 0, antes = null, vmax = 0;
  const apretar = async teclas => { for (const k of [...abajo]) if (!teclas.includes(k)) { await p.keyboard.up(k); abajo.delete(k); } for (const k of teclas) if (!abajo.has(k)) { await p.keyboard.down(k); abajo.add(k); } };
  const llego = e => Math.hypot(e.x - destino[0], e.z - destino[1]) < radio;
  while (Date.now() - t0 < limite * 3) {
    const e = await estado(); if (antes) recorrido += Math.hypot(e.x - antes.x, e.z - antes.z); alPaso?.(e, antes); antes = e; vmax = Math.max(vmax, e.velocidad);
    if (llego(e) || (e.pasos - paso0) / 60 > limite / 1000) break;
    if (e.pausa) { await apretar([]); await cerrarPaneles(); continue; }
    if (!ruta) { ruta = await p.evaluate(([x, z]) => window.RUN_CITY.ruta(x, z), destino); i = 0; if (!ruta) { await p.waitForTimeout(200); continue; } }
    const adelante = Math.max(14, e.velocidad * 1.5);
    let j = i; while (j < ruta.length - 1 && Math.hypot(ruta[j][0] - e.x, ruta[j][1] - e.z) < adelante) j++; i = Math.max(i, j);
    const w = ruta[j], err = dif(Math.atan2(w[0] - e.x, w[1] - e.z), e.rumbo);
    const alFinal = j === ruta.length - 1 && Math.hypot(w[0] - e.x, w[1] - e.z) < 22 && Math.abs(err) > 0.45 && e.velocidad > 2.5;
    /* antes de una curva cerrada frena con las dos, como una persona. En ruedas, con la física real (3‑dic), la vuelta en U se da
       despacio: a 11 km/h la bici gira en un radio de 2,6 m y a 18 km/h en uno de 5 (con el giro arcade de antes bastaba con 18) */
    const cerrada = Math.abs(err) > 1.1 && e.velocidad > (e.vehiculo === 'foot' ? 5 : 3);
    await apretar(cerrada || alFinal ? ['KeyA', 'KeyD'] : err > 0.12 ? ['KeyD'] : err < -0.12 ? ['KeyA'] : []);
    await p.waitForTimeout(90);
  }
  await apretar([]);
  const fin = await estado();
  /* si no llega, el mensaje dice cómo quedó (5‑dic: el recorrido largo se trabó dos veces en una carretera abierta; con esto se
     ve si estaba quieto, en pausa, caído o con el tráfico bloqueado) */
  assert.ok(llego(fin), 'el piloto no llegó: ' + JSON.stringify({ x: Math.round(fin.x), z: Math.round(fin.z), destino, juego_s: Math.round((fin.pasos - paso0) / 60), punto: i + '/' + (ruta ? ruta.length : 0), vel: +(+fin.velocidad || 0).toFixed(1), vmax, pausa: fin.pausa, caida: fin.caida, vehiculo: fin.vehiculo, trafico: fin.trafico || null }));
  return { juego_s: Math.round((fin.pasos - paso0) / 60), pared_s: Math.round((Date.now() - t0) / 1000), recorrido: Math.round(recorrido), vmax: Math.round(vmax * 10) / 10 };
}
