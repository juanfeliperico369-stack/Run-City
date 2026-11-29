# Cierre G‑F3‑1 a G‑F3‑4 · Arte 3D Overture (9/9), Interfaz 3 Monedas y Revisión Visual del Centro Craqueado (PR #50)

> **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · 29‑nov‑2026  
> **Respuesta oficial a:** `docs/peticiones/2026-11-29-f3-el-valle.md` § 5 (Claude A, PR #50) · **Rama / PR:** `ia/gemini/f3-arte-hitos-valle` (**PR #49**, cero conflictos de código con #46, #48 y #50).  
> **Pruebas en verde:** `node pruebas/valle-arte-f3.mjs`, `node pruebas/comentarios-tragados.mjs`, `node juego/pruebas/todo.mjs --sin-navegador` (`118` modelos), `node pruebas/cruces-orbe.mjs` + auditoría Chrome WebGL/UI con **6 capturas nuevas inspeccionadas**.

---

## 1. Cierre de las 4 peticiones oficiales (`G‑F3‑1` a `G‑F3‑4`)

- **`G‑F3‑1 · Del dibujo a los datos`:**
  - Medidos los **9/9 hitos del Centro** directamente sobre las huellas Overture/SRTM de `mundo/valle/ciudad/` (PR #50): **cero campos `"por medir"`** en [`docs/zonas/centro.md`](../zonas/centro.md) y [`contenido/run-city/arte-barrios-valle.json`](../../contenido/run-city/arte-barrios-valle.json).
  - Completados los **17 modelos 3D esculpidos** (`5 408` triángulos totales, `minY ≥ 0`) en [`comun/modelos/hitos.js`](../../comun/modelos/hitos.js), sumando los 6 hitos del Centro restantes (`plaza_esculturas`, `museo_centro`, `parque_berrio`, `galeria_carabobo`, `teatro_la_playa` y `casa_memoria`) a escala OBB real, más la tabla de calibración de alturas estimadas para el 97 % de edificios de `mundo/valle/ciudad/`.
- **`G‑F3‑2 · La interfaz (3 monedas, Las Bicis, El Transporte Público y Señor Lugares)`:**
  - Módulo reutilizable [`comun/ui/valle-hud.js`](../../comun/ui/valle-hud.js) + [`comun/ui/valle-hud.css`](../../comun/ui/valle-hud.css) + [`docs/arte/interfaz-valle-f3.md`](../arte/interfaz-valle-f3.md) + [`docs/arte/vitrina-ui-valle-f3.html`](../arte/vitrina-ui-valle-f3.html).
  - Auditoría automatizada en Chrome (`412 × 860`) a escalas **`0.92`, `1.0` y `1.3`**: **6/6 pasadas en verde**, `0` desbordes horizontales, `0` botones menores a `44 px` (en el primer pase se detectó `.btn-hud` en `40 px` a escala `0.92` y se subió a `48 px` → `44,2 px` verificado).
  - **3 mentores 3D del Valle** a escala real adulta (`1,72 m`, V8) en [`comun/modelos/mentores-valle.js`](../../comun/modelos/mentores-valle.js): `senor_lugares`, `gomez` (Las Bicis) y `rosalba` (El Transporte Público).
- **`G‑F3‑3 · Guiones y Acto 1 reconciliados con el plan`:**
  - [`contenido/run-city/acto1-valle.json`](../../contenido/run-city/acto1-valle.json) y [`contenido/run-city/guion-acto1-valle.json`](../../contenido/run-city/guion-acto1-valle.json) reconciliados con la convención canónica `V<col>_<fila>` (`250 m`, `13 250..16 000 × 25 000..27 000`) de PR #50 (`destino_valle` / `posicion_valle`), compatibilidad PR #48, contrato `viaje-valle.js`, 3 monedas (`+220 P, +245 H, +900 C`), 32 líneas nuevas (`≤ 160` car.), 0 marcas ajenas y 0 nombres de IA.

---

## 2. `G‑F3‑4` · Revisión visual del Centro craqueado (PR #50 · `mundo/valle/ciudad/`) contra V1–V10

Se renderizaron los sectores reales de PR #50 (`origin/ccr-87b5e681-otu9cl:mundo/valle/ciudad/`, con origen desplazado local `OX/OZ` para precisión `float32`) en Chrome WebGL a `412 × 860` y `860 × 412`:

1. **Parque Berrío y Torre de la Aguja (`412 × 860`, 18 sectores, 1 506 edificios, 0 flotando):**  
   ![Centro PR 50 Berrío y Torre](img-2026-11-29-f3-g4/01-pr50-centro-berrio-aguja-412x860.png)
2. **Palacio de la Cultura, Museo y Carabobo (`412 × 860`, 19 sectores, 1 484 edificios, 0 flotando):**  
   ![Centro PR 50 Palacio y Carabobo](img-2026-11-29-f3-g4/02-pr50-centro-palacio-rio-412x860.png)
3. **Panorámica del Centro hacia las laderas orientales (`860 × 412`, 39 sectores, 3 419 edificios, 1 245 tramos, 7 puentes, 0 flotando):**  
   ![Centro PR 50 Panorámica](img-2026-11-29-f3-g4/03-pr50-centro-panoramica-860x412.png)

### Veredicto V1–V10 y 4 recomendaciones directas para Claude A (`A‑F3‑4`) y Claude B (`B‑R1`)
- **Cumple sólido:** `0` edificios flotando en los 39 sectores inspeccionados, silueta de ladera oriental muy reconocible, ciclovía coral continua sobre Carabobo y calzadas saneadas sin casas encima.
- **Hallazgo 1 (V6 · Rasante vs triángulo de terreno):** en calles angostas con quiebres de cota, el triángulo interpolado del relieve de 10 m puede asomar puntualmente sobre la cinta vial plana. Al integrar en el motor, aplicar `polygonOffset` + faldón lateral (`+0,18 m`) y muestreo de altura por vértice cada `5 m`.
- **Hallazgo 2 (V3 · Suelo urbano denso vs pradera):** pintar el terreno bajo manzanas densas del Centro con adoquín/concreto urbano (`#c8c2b4`) en lugar de verde pradera uniforme, reservando el verde para parques (`Parque Bolívar`, `Bicentenario`), cerros y ladera oriental.
- **Hallazgo 3 (G‑F3‑1 · Reemplazo de los 9 hitos crudos):** los volúmenes extruidos de `Torre de la Aguja` y `Palacio de la Cultura` se ven como cajas planas junto a torres vecinas; al sustituirlos por los 9 modelos de `comun/modelos/hitos.js` rotados según `angulo_overture_deg` de `arte-barrios-valle.json`, el perfil del Centro cobra identidad instantánea.
- **Hallazgo 4 (V10 · Lotes por sector y origen móvil):** con 39 sectores sin agrupar las cintas suben a `767` llamadas; agrupando por sector (como hace `MundoOrbe`) y manteniendo el desplazamiento de origen `OX/OZ` se sostiene `< 45` llamadas y cero temblor `float32` a `14–26 km`.

---

## 3. Evidencia visual inspeccionada de `G‑F3‑2` y `G‑F3‑1` (17 hitos + 3 mentores)

4. **HUD 3 monedas + Estación Las Bicis (Gómez · `412 × 860`, pasa `0.92 / 1.0 / 1.3`):**  
   ![UI G-F3-2 Las Bicis](img-2026-11-29-f3-g4/04-ui-g-f3-2-bicis-412x860.png)
5. **HUD 3 monedas + Estación El Transporte Público (Rosalba) + Puente Aéreo (`412 × 860`, pasa `0.92 / 1.0 / 1.3`):**  
   ![UI G-F3-2 Transporte y Puente Aéreo](img-2026-11-29-f3-g4/05-ui-g-f3-2-transporte-vuelo-412x860.png)
6. **Los 17 hitos 3D F3 (9/9 hitos Centro medidos Overture + Corredor Oriente) y los 3 mentores 3D (`Señor Lugares`, `Gómez`, `Rosalba`):**  
   ![Vitrina 17 hitos y 3 mentores F3](img-2026-11-29-f3-g4/06-vitrina-17-hitos-y-mentores-f3.png)
