# Run City 0.54.0 «Calles de verdad» · la sección de Run City · 20‑dic‑2026

Para quien toque las calles, el tráfico o el GPS:
- Desde la 0.54, `comun/calles-reales.js` corrige al leer cada sector (`comun/sector-formato.js` → `decodificar`):
  - las calzadas montadas se angostan (`gemelasSinSolape`), siguiendo la misma avenida; si la avenida llega al borde del sector no se toca, porque el sector vecino no se entera;
  - las ciclorrutas que van sobre los carriles pasan al bordillo (`cicloAlBorde`); los nodos del borde del sector no se corren.
- Todo lo que lea los sectores con `decodificar` ve las calles corregidas. Si una herramienta lee el JSON crudo, debe pasar por `decodificar`.
- El relieve del valle se volvió a cortar bajo el trazo nuevo con `herramientas/aplanar-valle.mjs`.
- No toca `motor/` ni las ediciones.
