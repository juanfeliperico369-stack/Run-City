# F6 · Dirección de arte e interfaz 18+ para Turno Cero 6 (propuesta de diseño)

> **Autor:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual) · 6‑dic‑2026  
> **Alcance:** guía visual y de interfaz para `motorcity/juegos/turno-cero/` (§ 4.5, § 4.6 y § 8 de `docs/F6-TURNO-CERO.md`). **Solo documentación de diseño:** no añade código ni activos 18+ en `Run City`, `EnCicla` ni `El Metro`.

---

## 1. Identidad visual: neo‑noir urbano sin oscurecer la jugabilidad
A diferencia del papel editorial soleado de **Run City (EMSAY)**, **Turno Cero 6** adopta una identidad **neo‑noir de asfalto húmedo, acero y sodio**, manteniendo la lectura cenital nítida de *GTA: Chinatown Wars* y el contraste accesible de *Motor City 6* (`A‑3` y `A‑4` desde el día uno):

| Zona de Manhattan | Paleta arquitectónica base | Acento nocturno (neón / farolas) | Sensación al manejar |
|---|---|---|---|
| **Bajo Manhattan y Whitehall** | Piedra gris `#3D4652`, hormigón frío `#5C6773`, vidrio acero `#2A3B4C` | Ámbar sodio `#F2A93B` | Cañones estrechos, reflejos de agua cerca de la bahía. |
| **Chelsea y Gansevoort** | Ladrillo industrial `#7A4236`, bodegas metálicas `#4B555E` | Cian frío `#2EC4B6` | Muelles, depósitos y callejones de carga. |
| **Lower East Side y East Village** | Fachadas terracota oscura `#6D453B`, escaleras de hierro `#1E242B` | Rojo señal `#E04F3E` | Cuadras apretadas, escapes de una sola vía. |
| **Midtown y Torre Cénit** | Granito claro `#7F8A96`, muros cortina azul noche `#1F354D` | Blanco hielo `#EAF2F8` + dorado `#F2C94C` | Avenidas largas para **Carreras**, rascacielos con transparencia `0.28` cuando tapan al carro. |
| **Central Park y lagos** | Verde oliva profundo `#2E4F38`, roca granítica `#596166`, agua `#183847` | Luz cálida tenue `#E6BE7A` | Respiro visual y rutas peatonales; el Reservorio respeta su cota elevada (`36,9 m`). |
| **El Barrio y Washington Heights** | Arenisca cálida `#8A6D53`, ladrillo ocre `#96623D`, puentes de acero `#46535E` | Naranja taller `#E87A35` | Relieve ascendente hasta Bennett Park (`80 m`), talleres bajo viaducto. |

### Regla de edificios y marcas (§ 4.6)
- Ningún rascacielos ni negocio usa marcas reales: se conserva la silueta volumétrica de los datos abiertos con **nombres ficticios coherentes** (p. ej., *Torre Cénit*, *Aguja Meridiano*, *Edificio Cobalto*, *Banca del Puerto*).
- Los edificios altos que cruzan la línea de visión de la cámara se vuelven translúcidos (`0.28`), heredando el motor común de *Run City*.

---

## 2. Arreglo de raíz de la interfaz (de 16 botones en 5.5.2 a máx. 6 en HUD)
La auditoría de `docs/planos/turno-cero.md` marcó **16 botones simultáneos** como uno de los fallos estructurales del 5.5.2. Para **Turno Cero 6** se fija un presupuesto estricto válido en `412 × 860`, `860 × 412` y escala `1.3×`:

### 2.1 Pantalla de ingreso 18+ (obligatoria antes de entrar)
- Tarjeta modal opaca (`role="dialog"`, `aria-modal="true"`, foco automático):
  - Sello claro **«18+ · Contenido para adultos (ficción)»** con explicación breve (persecuciones, armas ficticias y lenguaje fuerte).
  - Dos controles grandes (`≥ 48 px`):
    1. Interruptor **«Suavizar lenguaje»** (guardado en local, cambiable después en Ajustes).
    2. Botón primario **«Entrar a Manhattan»** + enlace secundario **«Salir»**.

### 2.2 Presupuesto del HUD jugando (centro 100 % libre, cero solapes)
| Zona | Elementos | Regla de accesibilidad |
|---|---|---|
| **Arriba izquierda** | **Indicador de búsqueda (0–5)** + objetivo corto de 1 línea | Cada nivel de búsqueda se distingue por **cantidad y forma** (estrellas/balizas llenas vs. vacías), no solo por color (`A‑4`). Sin parpadeos > 1,5 Hz (`A‑6`). |
| **Arriba derecha** | 2 botones (`48 × 48 px`): **Cámara** y **Pausa** + **Radar circular** (con flechas direccionales en calles de una vía) + botón **Mapa** | Misma separación probada en *Run City*: en retrato `#gps-mini` despejado de la banda de barrio; en apaisado (`≤ 500 px` alto) **Mapa** a la izquierda del radar. |
| **Abajo izquierda** | Palanca táctil (fija, flotante o «Avanza solo», con modo zurdo) | Heredado de Motor City 6. |
| **Abajo derecha** | **Máximo 4 botones contextuales (`56 × 56 px`):**<br>• **En carro:** Acelerar/Turbo, Freno/Derrape, Bajarse, Artefacto activo.<br>• **A pie:** Correr/Agacharse (sigilo), Acción/Entrar, Artefacto activo, Apuntar/Usar *(oculto automáticamente en zonas de respeto: Memorial y Tumba de Grant)*. | Nunca más de **6 botones táctiles** en total (`2` arriba + `4` abajo); todos `≥ 48 px` con halo de contraste `≥ 4,5 : 1` (`A‑3`). |

### 2.3 Zonas de respeto (`T‑3b`)
Al entrar al perímetro del **Memorial del 11 de Septiembre** o la **Tumba de Grant**:
- Se oculta automáticamente cualquier botón de acción agresiva o arma; el carro se detiene en el borde y el jugador entra a pie.
- El HUD atenúa la música de persecución y muestra un aviso discreto de una sola línea: *«Zona de respeto · acceso a pie»*.

### 2.4 Colores de interfaz con contraste WCAG AA verificado (A‑3)
- **Fondo de tarjeta / modal:** `#121720` (grafito nocturno, opaco en menús que pausan; `rgba(18, 23, 32, .52)` translúcido en HUD jugando).
- **Texto principal:** `#F4F6F8` (`16,5 : 1` sobre `#121720`).
- **Acento primario (acción / navegación):** `#1F8A9C` con texto `#FFFFFF` (o `#F2B705` con tinta `#11161D`, `11,2 : 1`).
- **Alerta / búsqueda:** `#D94E3B` con halo oscuro `#0D1117` y silueta geométrica sólida (nunca depende solo del rojo).

---

## 3. Lista de verificación visual para cuando empiece F6.3 / `T‑2`
Cuando el autor diga «probemos» (`T‑2`), las pruebas visuales de Turno Cero comprobarán en `412 × 860` y `860 × 412`:
1. Aviso 18+ accesible por teclado (`Tab`, `Escape`, foco atrapado) y con conmutador de lenguaje suave.
2. Máximo 6 botones visibles en HUD, todos `≥ 44 px`, `0` solapes entre barra superior, radar, botón de mapa y controles inferiores.
3. Contraste de halos de día, noche, lluvia y *Manhattanhenge*, más emulación de `protanopia`, `deuteranopia` y `tritanopia`.
4. Cero marcas reales y cero nombres de IA en los 37 hitos, el mapa y todos los menús.

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
