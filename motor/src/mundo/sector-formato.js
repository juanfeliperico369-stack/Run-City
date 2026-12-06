/* Motor City 6 · mundo/sector-formato.js — el formato 2 de los sectores, el compacto, que sube de Run City
   (comun/sector-formato.js) al motor para que lo lean todos los juegos: Run City y Turno Cero (F6.0, «lo común sube al motor»).
   - decodificar(s): el sector compacto al de siempre (el formato 1), el que valida y dibuja el motor:
     - las huellas van como diferencias enteras desde el origen del sector: huella_dm en decímetros o huella_cm en centímetros;
     - las vías van igual, en centímetros (p_cm);
     - el relieve va en centímetros, cada valor como diferencia del anterior (alturas_cm).
     Un sector del formato 1 pasa sin cambios.
   - normalizarIndice(ind): el índice compacto ({ id, dependencias } o solo el id) al catálogo del cargador
     ({ id, url, x, z, dependencias }), con el centro de cada celda sacado de su id V<columna>_<fila>.
   El trabajador de los sectores (mundo/trabajador-sectores.js) lleva su propia copia de decodificar, porque no importa
   código: también corre como guion suelto en las pruebas. Si cambias una, cambia la otra. */

/* los puntos en enteros relativos al origen, cada uno como diferencia del anterior; se suman en enteros y se divide una
   sola vez, para que el resultado sea exacto (el mismo número que escribió la tubería) */
const desplano = (v, ox, oz, k) => {
  const out = new Array(v.length / 2);
  let x = v[0], z = v[1];
  out[0] = [(ox * k + x) / k, (oz * k + z) / k];
  for (let i = 2, j = 1; i < v.length; i += 2, j++) { x += v[i]; z += v[i + 1]; out[j] = [(ox * k + x) / k, (oz * k + z) / k]; }
  return out;
};

/** El sector del formato 2 al formato 1 (lo cambia en su sitio y lo devuelve). */
export function decodificar(s) {
  if (!s || s.formato !== 2) return s;
  const [ox, oz] = s.origen;
  for (const o of s.objetos || []) {
    if (o.huella_dm) { o.huella = desplano(o.huella_dm, ox, oz, 10); delete o.huella_dm; }
    else if (o.huella_cm) { o.huella = desplano(o.huella_cm, ox, oz, 100); delete o.huella_cm; }
  }
  for (const t of s.tramos || []) if (t.p_cm) { t.puntos = desplano(t.p_cm, ox, oz, 100); delete t.p_cm; }
  const R = s.relieve;
  if (R && R.alturas_cm) {
    const a = new Array(R.alturas_cm.length);
    let v = 0;
    for (let i = 0; i < a.length; i++) { v += R.alturas_cm[i]; a[i] = v / 100; }
    R.alturas_m = a; delete R.alturas_cm;
  }
  delete s.formato;
  return s;
}

/** El índice compacto al catálogo que pide el cargador (lo cambia en su sitio y lo devuelve). */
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
