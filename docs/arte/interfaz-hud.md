# Diseño de Interfaz y HUD · Run City y Derivados (`412 × 860 px` · Encargo G‑5)

> **Propósito:** Especificación de la interfaz común para **Run City** y sus dos juegos derivados (**EnCicla** y **El Metro**), diseñada sobre una misma base limpia, sin estética genérica de IA (`motor-city-diseno-ui`), con botones de **`≥ 44 × 44 px`** (`48 × 48 px` estándar y `56 × 56 px` en acción primaria), contraste **WCAG AA (`≥ 4,5:1`)** y zona libre central **`≥ 72 %`** tanto en vertical (`412 × 860 px`) como en horizontal (`860 × 412 px`).

---

## 1. Filosofía móvil primero: «Ciudad despejada»

El lienzo base de diseño es **`412 × 860 px`** en orientación vertical, con adaptación fluida a horizontal (`860 × 412 px`). Al menos el **`72 %` central de la pantalla** permanece completamente despejado para que la cámara cenital inclinada (`~50°`) muestre al jugador, las curvas, los cruces con semáforo y el tráfico con suficiente anticipación.

### Reglas ergonómicas e invariantes (Nivel 1 · Piso)
- **Área táctil mínima:** todos los botones interactivos miden al menos **`48 × 48 px`** (nunca menos del límite duro de **`44 × 44 px`**), con separación mínima de `8 px` entre áreas táctiles.
- **Zonas seguras (*safe areas*):** `24 px` arriba (cámara frontal / barra de estado) y `20 px` abajo (barra de gestos del sistema).
- **Contraste WCAG AA al sol, tarde y noche:** pastillas oscuras semitransparentes (`rgba(18, 24, 34, 0.78)`), borde sutil (`rgba(255, 255, 255, 0.16)`), texto marfil (`#FAF8F5`, contraste `> 11:1`) y cifras en tipografía del sistema con `font-variant-numeric: tabular-nums`.
- **Cola única FIFO de avisos (adiós a los 3 carteles apilados):** corrige el fallo de la auditoría de Run Scooter (`run-scooter-juego.webp`). Solo puede mostrarse **un aviso o banner superior a la vez** (`max-height: 44 px`), durante `2,2 s`, sin tapar nunca la cara del personaje ni el título de la portada.
- **Sin paneles invasivos:** nada de velocímetros gigantes ni minimapas permanentes pesados; la navegación ocurre mediante una píldora de rumbo superior y señalización directa en el asfalto.

---

## 2. Portada limpia: de 12 botones a 5 acciones claras (`docs/planos/run-scooter.md` § 5)

La auditoría de Run Scooter 2.5.0 señaló que los 12 botones amontonados en la portada ahogaban la vista 3D y cortaban botones abajo. En **Run City** la portada deja respirar la maqueta 3D viva en el fondo (con la rotativa de EMSAY o el valle en movimiento) y presenta **5 botones principales** con altura `≥ 48 px`:

1. **`▶ JUGAR` (`56 px` de alto, ancho completo de tarjeta inferior):** entra directo al mundo abierto (Orbe o el Valle, donde quedó el jugador).
2. **`🏁 CARRERA` (`48 px`):** entra directo a una carrera en la ciclovía o al Reto del Día.
3. **`🛴 GARAJE` (`48 px`):** creador de personaje (piel, peinado, casco, ropa, mascota), los 17 vehículos + acuáticos y mejoras.
4. **`📖 HISTORIA` (`48 px`):** las 112 páginas perdidas de EMSAY, el tablero de misiones y los mentores.
5. **`⚙ AJUSTES` (`48 px`, esquina superior derecha):** sonido, música, controles, mano dominante, calidad y guardado.

---

## 3. Distribución en pantalla jugable (`412 × 860 px` vertical y `860 × 412 px` horizontal)

### 3.1 Vista vertical (`412 × 860 px`)

```text
+------------------------------------------+  <- 24 px zona segura superior
| [📖 12] [🌿 84] [🪙 450]          [ || ] |  <- Franja superior (alto <= 56 px, pausa 48x48)
|         [ > 240 m · Malecón ]     [Cam]  |  <- Rumbo (solo en misión) + Centrar cámara (44x44)
+------------------------------------------+
|      [ Aviso único FIFO · máx 2,2 s ]    |  <- Un solo cartel a la vez, nunca apilado
|                                          |
|                                          |
|           ZONA LIBRE DE JUEGO            |  <- >= 72 % libre (gestos de cámara:
|       (Vista cenital panorámica)         |     2 dedos giro/inclinación y pellizco zoom;
|                                          |     espera ~2,5 s antes de volver al rumbo)
|                                          |
|                  [➜ Seguir la ciclorruta]|  <- Contextual (48 px alto) solo sobre ciclovía
+------------------------------------------+
| [Tarjeta diálogo máx 2 líneas (oculta)]  |  <- Solo durante diálogos breves (92 px alto)
+------------------------------------------+
|                                   [Acc]  |  <- Interactuar / Entrega ✉ (48x48, contextual)
|    (  Palanca  )             [Freno]     |  <- Freno / Derrape ■ (48x48)
|    (  116 px   )                  [ ⚡ ]  |  <- Impulso / Sprint (56x56)
+------------------------------------------+  <- 20 px zona segura inferior
```

### 3.2 Vista horizontal (`860 × 412 px`) y recomendación al girar

Al girar el celular entre vertical y horizontal:
- La escena **no se reinicia** ni pierde estado; el canvas recalcula su relación de aspecto en el mismo cuadro.
- Los controles se anclan a las esquinas inferiores izquierda (`Palanca 116 × 116 px`) y derecha (`Impulso 56 × 56 px`, `Freno 48 × 48 px`, `Contextual 48 × 48 px`), dejando libre todo el corredor central (`> 76 %` del área).
- Aparece durante `3 s` en la cola FIFO una píldora discreta: *«Pantalla girada · Toca ⚙ si prefieres fijar la palanca o ajustar el zoom»*.

### 3.3 Detalle de los controles táctiles (mundo abierto vs. modo carrera)

1. **En el mundo abierto:**
   - **Palanca de dirección (abajo izquierda):** flotante por defecto (aparece bajo el pulgar izquierdo en el tercio inferior izquierdo) o fija (`36 px` desde los bordes). Base `116 × 116 px`, perilla `52 × 52 px`, opacidad `0.35` en reposo y `0.82` activa.
   - **Botones de acción (abajo derecha):** Impulso (`56 × 56 px`), Freno/Derrape (`48 × 48 px`) y botón contextual (`48 × 48 px`: subir/bajar de vehículo, hablar con mentor o **`➜ Seguir la ciclorruta`** cuando el jugador rueda sobre una ciclovía).
2. **Al entrar a la carrera en la ciclovía (`~0,8 s` de transición de cámara):**
   - Se activan los gestos clásicos de *Run Scooter* (deslizar `←` `→` para cambiar de carril según el ancho real de la vía, `↑` para saltar/*ollie*, `↓` para agacharse o caída rápida), conservando los botones de `⚡ Impulso` (`56 × 56 px`), `■ Freno` (`48 × 48 px`, indispensable en semáforos en rojo y bajadas) y los botones contextuales de entrega `✉` (`52 × 52 px`) cuando hay un buzón o kiosco a tiro (`28 m` con la habilidad *Brazo de cartero* de Doña Correo).

---

## 4. HUD Adaptativo de Velocidad (descensos rápidos como Las Palmas)

Cuando el jugador supera el **`85 %` de la velocidad máxima** o desciende por tramos de alta velocidad como los `4,5 km` de **Las Palmas**:
- Los elementos no esenciales del HUD (billetera de monedas, contadores secundarios y accesos de menú) reducen suavemente su opacidad a **`0.25`** para despejar la visión periférica.
- Se mantiene al `100 %` el contraste de la **píldora de rumbo / aviso de curva o semáforo** y el botón de **Pausa**.
- Al reducir la velocidad o frenar, el HUD recupera su opacidad normal en `300 ms`.

---

## 5. Una sola base para los 3 juegos (Run City, EnCicla y El Metro · decisión R5)

La misma arquitectura de interfaz (`comun/ui/`) alimenta los tres juegos cambiando únicamente su paquete de tema y la billetera superior:

| Juego | Monedas visibles en la barra superior (R5) | Color de acento primario (`--ui-pri`) | Guía en tarjetas de diálogo | Botón contextual característico |
|---|---|---|---|---|
| **Run City** (juego central, sin marcas) | **Las 3 monedas:** `📖 Páginas` (EMSAY) · `🌿 Hojas` (Las Bicis) · `🪙 Créditos` (El Transporte Público) | Azul petróleo EMSAY (`#0E6378`) y coral ciclovía (`#E76F51`) | Editora de EMSAY (Orbe), Señor Lugares, Gómez y Rosalba (Valle) | `➜ Seguir la ciclorruta` / `✉ Entregar` |
| **EnCicla** (derivado, APK propia) | **Solo 1 moneda:** `🌿 Hojas` | Verde EnCicla (`#5E9A1E`) y azul cielo (`#3A86FF`) | **Gómez** y los 9 mentores de oficio (`Doña Luz`, `Santi`, `Don Jairo`…) | `🚲 Prestar / Devolver bici` / `🛠 Turno del oficio` |
| **El Metro** (derivado, APK propia) | **Solo 1 moneda:** `🪙 Créditos` (con indicador de bonificación `+Cultura Metro / +Puntualidad`) | Verde agua / azul sistema (`#2A9D8F` / `#12446C`) y mostaza (`#FFB703`) | **Rosalba**, Don Efraín, Doña Marleny y Wílmar | `🚇 Abordar / Conducir línea` / `🔄 Transbordo` |

---

## 6. Personalización y accesibilidad (en el menú de Pausa y Ajustes)

- **Esquema de palanca:** `Flotante` (defecto) / `Fija` / `Flechas grandes`.
- **Sensibilidad de giro y cámara:** `0.6x` a `1.6x` (defecto `1.0x`).
- **Mano dominante:** `Diestro` (palanca a la izquierda, acciones a la derecha) / `Zurdo` (invertido).
- **Escala de botones:** `Normal (48–56 px)` / `Grande (56–64 px)`.
- **Entrada a la carrera en ciclovía (§ 6 del plan):** `Con botón "➜ Seguir la ciclorruta"` (defecto) / `Automática al rodar por la ciclovía`.
- **Menos movimiento (§ 12 del plan):** apaga las líneas de viento, la sacudida de impacto y la apertura dinámica del campo de visión sin afectar la física.


## 7. Adenda PAKO 2 · Racha editorial y control flexible (E-P5)

**Firma documental: Eón.** Esta adenda prevalece sobre las referencias históricas a pintura en el asfalto y billetera triple en Orbe. Las tres monedas se introducen según la historia; Orbe muestra únicamente páginas. No sustituye la interfaz de producción de Claude B.

- Racha como modo independiente: contador de páginas pendientes, multiplicador y reloj de simulación en una sola línea (ej. «Racha ×2 · 28 s»). No mostrar si está inactiva. Al pausar o perder foco se congela el reloj. Diferenciar páginas aseguradas y pendientes por texto y forma, no sólo color.
- Recogida: aro azul y haz 3D con silueta de paquete. Entrega: aro dorado y haz con silueta de sobre. Buzón seguro: volumen verde con ranura reconocible. Flecha flotante junto al personaje. Nada pintado en el suelo. Usar contraste de contorno, sin luces dinámicas por cada marcador.
- Tras entregar: dos tarjetas de mejora de al menos 56 px de alto, título de máximo tres palabras y efecto legible. La elección no puede gastar tiempo de la racha mientras el usuario lee; confirmar con un único toque. Después: asegurar o encadenar con área táctil de 48 px como mínimo. No conceder recompensas dos veces por doble toque.
- Ajustes: Libre, Manubrio y Avanza solo; avance automático independiente (estado activo/inactivo visible), sensibilidad, inversión de cámara, tamaño de UI, mando. Perspectivas Maqueta, Justa y Rumbo cercano sin reiniciar. Modo Postal en pausa, salida clara mediante botón/tecla/mando, restauración del HUD y del estado de simulación.
- En vertical, objetivo compacto arriba y elección abajo fuera de la palanca. En horizontal, una tarjeta lateral por elección; durante diálogo esconder el detalle del objetivo, no el nombre. Reservar espacio real para avisos y áreas seguras. Medir a 412 × 860 y 860 × 412; objetivo libre ≥72 % vertical y ≥76 % horizontal. Registrar recortes, contraste, solapes, foco, orientación y tiempo de simulación. No declarar aceptación sin capturas y pruebas.

### Criterios de aceptación de la racha

1. Recogida, entrega, elección, encadenado y asegurado por interacción real; el saldo asegurado crece exactamente una vez.
2. El cambio de perspectiva y de orientación no altera reloj, premio, ruta ni estado de elección.
3. Pausa, pérdida de foco, modo postal y diálogo no dejan entrada atascada; ningún reloj avanza durante pausa.
4. Las tarjetas mantienen 56 px, las demás acciones 44 px como mínimo y el estado se entiende sin distinguir colores.
5. No se muestran monedas no desbloqueadas ni marcas ajenas. La economía exacta y los efectos quedan en el código de juego; no se crean monedas ni pagos desde el HUD.
