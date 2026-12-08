/* Run City · Vitrina de logros y estrellas de prestigio de Orbe (contenido/run-city/logros-estrellas.json).
   Evalúa el estado real del guardado (incluyendo identificadores dinámicos históricos como perdida-N o racha-record-N)
   y devuelve fichas listas para el panel de Historia y para los avisos ★ +N · título. */

export function fichaLogro(catalogo, id) {
  const lista = catalogo?.logros || [];
  if (!id) return null;
  let f = lista.find(x => x.id === id);
  if (f) return f;
  if (String(id).startsWith('perdida-')) return lista.find(x => x.id === 'perdida-patron') || null;
  if (String(id).startsWith('racha-record-')) return lista.find(x => x.id === 'racha-record') || null;
  return null;
}

export function logroDesbloqueado(def, guardado) {
  if (!def || !guardado) return false;
  const logros = Array.isArray(guardado.logros) ? guardado.logros : [];
  if (logros.includes(def.id)) return true;
  if (def.id === 'perdida-patron') return (guardado.perdidas?.length || 0) > 0 || logros.some(x => String(x).startsWith('perdida-'));
  if (def.id === 'perdidas-todas') return (guardado.perdidas?.length || 0) >= 12;
  if (def.id === 'racha-record') return logros.some(x => String(x).startsWith('racha-record-'));
  if (def.id === 'mentores-orbe-agenda') return (guardado.mentoresHechos?.length || 0) >= 8;
  return false;
}

export function resumenLogros(catalogo, guardado) {
  const lista = catalogo?.logros || [];
  const items = lista.map(def => ({
    id: def.id,
    categoria: def.categoria || 'orbe',
    nombre: def.nombre || def.id,
    descripcion: def.descripcion || '',
    frase: def.frase_editorial || '',
    tituloAviso: def.titulo_aviso || def.nombre || def.id,
    estrellas: Number(def.estrellas) || 1,
    hecho: logroDesbloqueado(def, guardado)
  }));
  const desbloqueados = items.filter(x => x.hecho).length;
  return {
    total: items.length,
    desbloqueados,
    estrellas: Math.round(guardado?.estrellas || 0),
    items
  };
}
