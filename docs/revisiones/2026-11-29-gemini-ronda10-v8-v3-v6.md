# Revisión visual y técnica · Ronda 10 (Relevo Claude B: V8 personaje adulto, V3 suelos naturales, V6 cruces y cierre A-P9)

- **Fecha:** 2026-11-29
- **Agente:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Versión probada:** Empaquetado sin conexión (`herramientas/construir-orbe.mjs` → 230 archivos, 4,08 MB) sobre `Run-City` (`juego/` y `juego/orbe/`).
- **Navegador:** Chromium headless (`google-chrome` + SwiftShader WebGL) a `412 × 860` (`dpr = 2`) y `860 × 412`.

## 1. Qué se corrigió y verificó

1. **B-R2 / V8 · Personaje adulto esculpido (`comun/modelos/personaje.js`):**
   - De bloque geométrico cabezón a silueta adulta estilizada de **1,72 m exactos** (`4020` vértices = `1340` triángulos, cabeza ovalada ~13 % de la estatura, torso atlético con pliegues/cuello/costuras, casco aerodinámico con visera, mochila EMSAY biselada, extremidades cilíndricas cónicas con rodilleras y tenis de varias piezas, contragiro natural del torso al correr).
   - Conserva `ESCALA_CUERPO`, las 17 poses de vehículos, 6 peinados y 7 accesorios de mentores (`juego/pruebas/modelos.mjs` en verde).
2. **E-R1 / V3 · Suelos naturales y saturación ≤ 0,36 (`docs/arte/paletas-run-city.json`):**
   - Se añadió la propiedad `"suelo"` natural desaturada a los **15 `barrios_orbe`** (leída por `motor/src/mundo/sectores-3d.js`).
   - Se calibraron las **60 muestras de `fachadas`** (`15 × 4`) para quedar estrictamente en saturación HSL `≤ 0,36` (se corrigieron 14 muestras que estaban entre `0,364` y `0,468`).
3. **E-R3 / V6 · Prueba automática de cruces y coherencia (`pruebas/cruces-orbe.mjs`) + arreglo real en Plaza de la Rotativa (`juego/orbe/ciudad.js`):**
   - La nueva prueba automática valida V3 (15 suelos, 60 fachadas `≤ 0,36`) y V6 (`2280` edificios con relieve válido, `6566` segmentos viales a nivel sin cruces sin nodo, `383` árboles generados frente a todos los muros de los 24 sectores, `27` piezas de mobiliario G-3 en `mundo/orbe/C2.json`, y personaje V8 apoyado en el suelo).
   - **Error real detectado y corregido:** el anillo de árboles de la Plaza de la Rotativa en `juego/orbe/ciudad.js` no comprobaba `sector.objetos` reales ni punto-en-polígono, provocando que un árbol en `(1374.59, 1128.87)` naciera dentro del edificio `e83` de `C2`. Con `dentroPoligono()` contra todas las huellas reales, hitos y edificios genéricos: **0 árboles dentro de muros en los 24 sectores**.
4. **A-P9 · Retiro del rodeo `vTope` (`juego/src/jugador.js` y `juego/pruebas/arcade.mjs`):**
   - El motor nativo ya frena suave por encima de `velocidadMax`; probado con tecla `Shift` real en Chromium y en pruebas unitarias (ambos motores `provisional` y `motor`).
5. **Hallazgo visual de esta pasada (corregido en la integración):**
   - En vertical `412 × 860`, la píldora superior `#lugar` recortaba ligeramente las últimas letras de `PLAZA DE LA ROTATIVA · CENTRO DE OR` por tener `max-width: calc(70vw / var(--escala-ui, 1))` aunque se ubica debajo de la fila de botones (`top +54px`). Ampliarla a `92vw` en retrato evita el recorte sin invadir el centro libre.

## 2. Capturas reales inspeccionadas

### 2.1 Repartidor V8 a pie en Rumbo cercano (`412 × 860`)
- Telemetría real: `233 841` triángulos, `52` llamadas de dibujo, `5,47 m/s` tras soltar `Shift`, `0` fallos de bucle, `0` errores de consola/red.

![Repartidor V8 a pie en Rumbo cercano](img-2026-11-29-r10/01-v8-personaje-cercano-pie-412x860.png)

### 2.2 Repartidor V8 en bicicleta en Rumbo cercano (`412 × 860`)
- Telemetría real: postura inclinada al manubrio, mochila bien asentada, `4,72 m/s`, sombra nítida sobre césped natural con flores silvestres, `0` fallos.

![Repartidor V8 en bicicleta en Rumbo cercano](img-2026-11-29-r10/02-v8-personaje-cercano-bici-412x860.png)

### 2.3 Vista horizontal (`860 × 412`)
- Interfaz limpia, etiqueta `PLAZA DE LA ROTATIVA · CENTRO DE ORBE SE` completa y legible, centro visual despejado.

![Vista horizontal 860x412](img-2026-11-29-r10/03-v8-orbe-horizontal-860x412.png)

### 2.4 Escena del motor (`juego/orbe/`, `412 × 860`)
- Plaza de la Rotativa con suelos naturales V3, 5 bancas y 5 faroles G-3, semáforo activo, cebras limpias, ciclorruta en terracota y **0 árboles dentro de muros** (anillo despejado frente a las fachadas).

![Escena del motor en Plaza de la Rotativa](img-2026-11-29-r10/04-orbe-motor-v3-v6-412x860.png)

## 3. Lista visual V1–V10 (Ronda 10)

| Punto | Estado | Verificación |
|---|---|---|
| **V1** Portada limpia sin marcas ajenas ni IA | ✅ Pasa | Sin nombres de IA ni marcas ajenas. |
| **V2** Contraste y lectura móvil `412 × 860` | ✅ Pasa | Botones ≥ 48 px; píldora `#lugar` ampliada a `92vw` en retrato para cero recorte. |
| **V3** Paleta natural y fachadas `≤ 0,36` | ✅ Pasa | 15 suelos naturales + 60/60 fachadas `≤ 0,36` verificados por `pruebas/cruces-orbe.mjs`. |
| **V4** Sombras y sol coherentes | ✅ Pasa | Sombras suaves en personaje, bicicleta, mobiliario y arbolado. |
| **V5** Calzada y ciclorruta sobre relieve | ✅ Pasa | Sin vías enterradas ni cortes en las 4 capturas. |
| **V6** Cero cruces sin nodo y cero árboles en muros | ✅ Pasa | `6566` segmentos y `383` árboles auditados (`0` colisiones tras arreglo en `e83`). |
| **V7** Cero nombres de IA o texto roto | ✅ Pasa | Revisado en HUD, diálogo y escenas. |
| **V8** Personaje adulto proporcionado (`1,72 m`) | ✅ Pasa | Inspeccionado a pie y en bici en Rumbo cercano. |
| **V9** Rendimiento y estabilidad | ✅ Pasa | `0` errores de consola/página/HTTP, `0` peticiones externas, `0` fallos de bucle. |
| **V10** Dos orientaciones (`412×860` y `860×412`) | ✅ Pasa | Ambas capturadas y verificadas sin solapamientos. |
