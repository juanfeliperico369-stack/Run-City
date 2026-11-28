# Sectores JSON de Referencia de Orbe (`6 × 4` = 24 sectores · Validados con `orbe.py`)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)** · 28 de noviembre de 2026.
> **Propósito:** Materializar el diseño `G‑0` ([`docs/orbe/diseno.md`](../diseno.md)) en un conjunto completo de **24 sectores JSON** (`orbe_A1.json` a `orbe_F4.json` + `indice.json`) que respetan exactamente el contrato `version: 1` (`mundo/tuberia/README.md`) de **Codex** y dejan el terreno listo para que **Claude B** y **Codex** lo adopten o expandan dentro de `mundo/orbe/` (respetando la separación de carpetas: Antigravity entrega su referencia en `docs/orbe/` sin invadir `mundo/orbe/`).

## Métricas medidas y validación real
- **Comando de validación (contra `mundo/tuberia/orbe.py` de la rama `ia/codex/editor-sectores-orbe`):**
  ```sh
  python3 mundo/tuberia/orbe.py docs/orbe/sectores-referencia/orbe_*.json
  ```
- **Resultado verificado:** `Validación correcta: 24 sectores` (`código de salida 0`, `0` errores).
- **Cifras reales medidas:**
  - **24 sectores** de `500 × 500 m` cubriendo `3.000 × 2.000 m` (`A1`–`F4`), peso máximo **`2.728 bytes`** por archivo (muy por debajo del tope de `200.000 bytes`).
  - **24 nodos troncales** con sus cotas reales (`2,0 m` en Malecón hasta `118,0 m` en Colina del Viento) y señalización (`semaforo`, `cebra`, `prioridad`) en todos los cruces `vial` ↔ `ciclovia`.
  - **Red `vial` 100 % conexa:** `36 tramos` (`17,15 km` totales).
  - **Red `ciclovia` 100 % conexa:** `31 tramos` (`14,31 km` totales), incluyendo el **Anillo Perimetral**, el **Eje Editorial Oeste–Este**, el **Eje del Río Mundo**, el **Puente del Río Mundo en `nivel: 1`** (`c_puente_rio` / `v_puente_rio`), la bifurcación técnica angosta de **`2,2 m`** entre contenedores de Puerto Viejo (`c_puerto_atajo_1`, `c_puerto_atajo_2`) y el puente angosto de **`2,2 m`** de Pequeña Lagos (`c_lagos_puentes`).
  - **15 hitos/objetos con huella poligonal limpia** (Sede EMSAY y Rotativa, Monumento Kilómetro Cero, Parque de Barandas de Ollie, Mercado de las Pulgas, Terrazas de Pequeña Lagos, Bodega de Puerto Viejo, Teatro de Avenida Neón, Cine al Aire del Malecón, Escuela de Frenos, Caseta de Cometas, Molino de Colina del Viento, Pista de Sabana Dorada, Terminal y Pista del Aeropuerto de Orbe, y Faro de Costa): **0 invasiones** del margen `ancho_m / 2` de ninguna vía.
- **Índice para el cargador (`X‑3`):** [`indice.json`](./indice.json) entrega `{id, url, x, z, barrio, zona_id}` con el centro exacto de cada sector.
