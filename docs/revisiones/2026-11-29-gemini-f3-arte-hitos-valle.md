# Revisión Visual y Entrega Técnica · Fase 3 (`F3 · El Valle I: la llegada`)

> **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · 29‑nov‑2026  
> **Rama:** `ia/gemini/f3-arte-hitos-valle` (base `main`, cero solapamientos con PR #46 de Eón ni PR #48 de Claude B)  
> **Pruebas ejecutadas:** `node pruebas/valle-arte-f3.mjs`, `node pruebas/comentarios-tragados.mjs`, `node juego/pruebas/todo.mjs --sin-navegador`, `node pruebas/cruces-orbe.mjs` + 6 capturas WebGL reales en Chromium inspeccionadas visualmente.

---

## 1. Arte 3D F3: 11 modelos esculpidos verificados (`comun/modelos/hitos.js`)

Presupuesto total de los 11 modelos juntos: **3 576 triángulos** (media de 325 triángulos por hito; todos anclados a `minY ≥ 0`, vértices y normales finitos, cero marcas ajenas, lectura inmediata en cámara cenital `~50°` y de noche).

| Modelo (`HITOS`) | Triángulos | Dimensiones medidas (`A × F × H`, m) | Alineación de contrato |
|---|---:|---:|---|
| `aeropuerto_oriente` (alias `terminal_rionegro`) | `604` | `58,4 × 62,3 × 25,0` | `corredor.mjs` (`s = 0 m`) + `viaje-valle.js` (`≤ 30 m`) |
| `salida_oriente` | `268` | `23,3 × 12,1 × 10,6` | `corredor.mjs` (`s = 600 m`) |
| `mirador_valle` (alias `mirador_sur`) | `392` | `25,2 × 13,6 × 6,5` | `corredor.mjs` (`s = 1800 / 3200 m`) |
| `entrada_poblado` | `440` | `24,0 × 14,0 × 5,6` | `corredor.mjs` (`s = 4500 m`) |
| `terminal_olaya` | `164` | `55,6 × 33,6 × 21,4` | Segundo puente aéreo del Valle (`viaje-valle.js`) |
| `torre_aguja` | `308` | `34,8 × 24,8 × 125,0` | Centro · `CEN-3-2` (`[1747.9, 1426.5]`) |
| `palacio_cultura` | `404` | `48,2 × 36,2 × 37,2` | Centro · `CEN-3-3` (`[1510, 1600]`) |
| `catedral_bolivar` | `176` | `46,0 × 60,0 × 37,5` | Centro · `CEN-3-3` (`[1984.1, 1857.1]`) |
| `estacion_bicis` | `356` | `18,0 × 8,8 × 4,4` | Red **Las Bicis** (Gómez · Hojas) |
| `estacion_transporte` | `168` | `23,4 × 43,4 × 13,6` | Red **El Transporte Público** (Rosalba · Créditos) |
| `cerro_nutibara` | `296` | `32,0 × 28,1 × 12,2` | Centro SW · `CEN-0-0` |

### Evidencia visual inspeccionada (`docs/arte/vitrina-valle-f3.html`)

1. **Corredor Oriente y terminales (día):** ![Corredor Oriente y terminales](img-2026-11-29-f3/01-vitrina-oriente-terminales-dia.png)
   - *Hallazgos corregidos durante la inspección:* se corrigió el orden de rotación `en(x, y, z, ry, rx, rz)` en el fuselaje del avión postal, el óculo de la Torre de la Aguja y el rosetón de la Catedral; y se centró `letras(m, 'EMSAY', ...)` sobre la fachada frontal del kiosco de ladrillo en `entrada_poblado` (antes salía desplazado sobre el toldo azul).
2. **Hitos del Centro (día, escala real relativa):** ![Hitos del Centro](img-2026-11-29-f3/02-vitrina-centro-hitos-dia.png)
3. **Lectura cenital `~50°` (cámara Maqueta de Run City):** ![Lectura cenital 50 grados](img-2026-11-29-f3/03-vitrina-cenital-50deg.png)
4. **Iluminación nocturna (emisivos urbanos y balizas):** ![Iluminación nocturna](img-2026-11-29-f3/04-vitrina-valle-noche.png)

---

## 2. Dirección de arte G‑4 y paquete narrativo Acto 1

- **26 barrios oficiales del craqueo del Centro + Corredor de Oriente:** [`contenido/run-city/arte-barrios-valle.json`](../../contenido/run-city/arte-barrios-valle.json) y [`docs/zonas/centro-barrios-g4.md`](../zonas/centro-barrios-g4.md) mapean cada barrio real a su `zona_indice` de `zonas.json` (`0..14`), su familia arquitectónica, sus paletas paisas y las coordenadas verificadas en el marco `[13074, 24632]` de `mundo/valle/centro/`.
- **Acto 1 jugable + 32 líneas F3:** [`contenido/run-city/acto1-valle.json`](../../contenido/run-city/acto1-valle.json) y [`contenido/run-city/guion-acto1-valle.json`](../../contenido/run-city/guion-acto1-valle.json) cubren `M-06` (Las Palmas sobre `corredor.mjs`), `M-07` (Las Bicis · Gómez · `+90 Hojas`), `M-08` (El Transporte Público · Rosalba · `+380 Créditos`), `M-09` (Doble Pulso · `+80 Páginas, +130 Hojas, +520 Créditos`, `desbloquea_regreso_orbe: true`), 8 páginas perdidas (`13..20`) y 4 pistas del Señor Lugares.

---

## 3. Auditoría visual G‑7 del Centro real craqueado por Claude B (PR #48 · `?mundo=valle`)

Se corrió el PR #48 (`origin/ccr-795baf8c-qbuawp`) en Chrome WebGL real a `412×860` y `860×412` (`La Candelaria`, `x: 1222, z: 1375, y: 1483 m`, `8 sectores`, `168k–203k` triángulos, `30–36` llamadas de dibujo, `0` fallos JS):

5. **Retrato móvil `412×860` (`?mundo=valle`):** ![Auditoría PR 48 retrato](img-2026-11-29-f3/05-auditoria-pr48-centro-412x860.png)
6. **Horizontal `860×412` (`?mundo=valle`):** ![Auditoría PR 48 horizontal](img-2026-11-29-f3/06-auditoria-pr48-centro-860x412.png)

### Hallazgos accionables entregados a Claude B para pulir el PR #48
1. **Caja fantasma `#dialogo` solapando el botón «🚌 Bus al aeropuerto · volver a Orbe» (crítico en `412×860`):** heredado de `main` antes del arreglo `[hidden] { display: none !important; }` del PR #45. Al añadir esa regla en `juego/estilos.css` (o al unir el #45), desaparecen al instante la caja vacía con «Seguir» y la pastilla vacía `#mision` arriba a la izquierda.
2. **Higiene de texto y marcas (§ 11.5):**
   - El aviso inicial muestra jerga técnica al jugador (*«prueba de la F3 … del Motor del Valle»*); sugerido: *«Valle de Aburrá · El Centro: recorre La Candelaria, sus plazas y sus calles»*.
   - En `mundo/valle/centro/indice.json`, evitar la mención comercial *«Hotel Nutibara»*; usar *«Parada de Buses al Oriente · Parque Berrío»*.
3. **Diferenciación visual por barrio e hitos:** todos los techos salen uniformes (`zona: 0`); al leer `contenido/run-city/arte-barrios-valle.json` en `mundo/valle/craquear.mjs` y colocar los modelos `torre_aguja`, `palacio_cultura`, `catedral_bolivar`, `estacion_bicis` y `estacion_transporte`, el Centro adquiere la identidad real de sus 26 barrios.
4. **Billetera del Valle (F3‑B3):** hoy muestra `Páginas` + `★ Estrellas`; en el Valle debe mostrar **Páginas + Hojas + Créditos** (dejando las Estrellas exclusivas de Orbe, alineado con `juego/src/viaje-valle.js`).
