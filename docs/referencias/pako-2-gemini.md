> **Procedencia:** investigación hecha por Gemini y entregada por el autor el 28‑nov‑2026, con el pedido de sumarla a la de Claude y a los documentos de ChatGPT (Eón) para encontrar la forma correcta de llevarla a cabo. Se guarda tal como llegó. **Cómo se reconcilia con las reglas del autor y con lo verificado:** `docs/referencias/pako-2.md` § 6. **Las peticiones que salen de aquí:** `docs/peticiones/2026-11-28-pako-2.md`.

# Investigación de PAKO 2 y Plan Maestro Aplicado a Run City

**Documento único de investigación, traducción de diseño y especificaciones listas para integrar en `Run-City` y `motorcity`**

- **Referencia analizada:** **PAKO 2** (Tree Men Games, 2017–2018; video de referencia: gameplay PC en español de `VipZwd1jEgo`).
- **Propósito:** Desarmar exactamente *por qué* PAKO 2 se siente tan bien al jugar y al mirar, aprender de sus aciertos y corregir sus fallas documentadas para que **Run City** tenga esa misma magia —vista panorámica tipo maqueta, conducción inmediata, ciudades hechas a mano llenas de atajos y partidas adictivas—, pero **100 % apto para todo público, sin violencia, sin marcas reales y diseñado para celulares Android modestos** (30 fps o más, 150 MB de memoria o menos, sectores de hasta 200 KB).
- **Idioma y tono del juego:** Español de Colombia, luminoso, editorial y cercano.

---

## Parte 1 · Investigación a fondo de PAKO 2

### 1.1 Ficha técnica y contexto
- **Estudio:** Tree Men Games (Finlandia).
- **Lanzamiento:** Noviembre de 2017 (PC/Mac/Linux en Steam) y febrero–abril de 2018 (iOS y Android, superando los 5 millones de descargas en Google Play).
- **Motor y rendimiento base:** Unity, con estética *low-poly* facetada, peso compacto y funcionamiento sin conexión.
- **Por qué sobresale en su propia saga:** A diferencia del primer *PAKO* (arenas pequeñas cerradas donde solo sobrevivías unos segundos) y de *PAKO 3* (niveles cerrados por estrellas), **PAKO 2 es el capítulo más querido por los jugadores** porque dio el salto a **mapas urbanos amplios, abiertos y hechos a mano con misiones encadenadas**, combinando libertad de exploración con adrenalina inmediata.

### 1.2 Los 10 pilares que hacen brillar a PAKO 2

| # | Pilar | Cómo funciona en PAKO 2 | Por qué atrapa al jugador |
|---|---|---|---|
| **1** | **Cámara cenital/isométrica de maqueta (+ Chase Cam opcional)** | Vista aérea panorámica ligeramente inclinada con lectura limpia de varias cuadras alrededor. En la actualización 1.0.8 sumaron una *Chase Camera* opcional que sigue detrás del vehículo. | Permite leer curvas, callejones, rotondas y tráfico con antelación real. Todo parece una ciudad de juguete viva al sol. |
| **2** | **Estética *low-poly* limpia y sombras nítidas** | Geometría de pocos polígonos, colores planos bien contrastados, asfalto oscuro con líneas claras y sombras duras pegadas al piso. | Se entiende en milisegundos sin saturar el ojo ni exigir texturas pesadas. Años después sigue viéndose vigente. |
| **3** | **Bucle «Entra, sal y cobra» (Riesgo vs. Recompensa)** | Conduces hacia un punto luminoso de recogida (`A`), esperas un instante a que suba el equipo, corres al punto de entrega (`B`) y decides: **asegurar lo ganado escapando del mapa** o **encadenar otra entrega** con mayor dificultad y mejor pago. | Crea tensión deliciosa en partidas de 3 a 5 minutos. Cada entrega se siente como una victoria completa, no como un trámite largo. |
| **4** | **Mapas hechos a mano que premian memorizar atajos** | 9 mapas con identidades muy marcadas (*Devils Plains*, *Misty Fields*, *Sunny Coast*, *Martins Valley*, *Motor Bay*, *Golden Sands*, *Magpie Island*, *Suburbia*, *Arena*). Cada uno tiene parques, estacionamientos, puentes, muelles y callejones cruzables. | Cuanto más juegas un mapa, mejor te lo sabes: dejas de seguir solo las avenidas y empiezas a cortar por plazas, muelles y pasillos como un conductor experto. |
| **5** | **Controles mínimos e inmediatos (cero fricción)** | En celular el vehículo acelera automáticamente: el modo básico usa toques a izquierda/derecha para girar y un gesto para frenar/reversar; incluye además un modo avanzado personalizable y soporte de control. | En 3 segundos ya estás derrapando. Cero tutoriales eternos, cero pantallas llenas de botones. |
| **6** | **Física arcade con derrape sabroso («juice»)** | Los vehículos inclinan la carrocería en curva, deslizan la parte trasera con marcas negras de llanta en el pavimento, levantan polvo y responden al instante al contragiro. | Nada se siente lento ni pesado. Manejar por sí solo ya es divertido incluso sin misión activa. |
| **7** | **Entorno vivo con utilería liviana interactiva** | Cercas, conos, arbustos, señales pequeñas, sillas y cajas salen volando o se tumban al pasarles por encima, mientras edificios y muros gruesos sí detienen el vehículo. | Hace que la maqueta se sienta física y real, dando respuesta táctil constante sin frenarte en seco por rozar una esquina. |
| **8** | **Orientación diegética en el piso (sin depender de minimapa)** | Una flecha pegada alrededor del vehículo apunta al objetivo activo, y los puntos de recogida/entrega son aros luminosos gigantes pintados directo sobre la calle. | Nunca apartas la vista del centro de la pantalla. Conduces mirando el camino, no una esquina del HUD. |
| **9** | **Mejoras en caliente durante la partida + progresión entre partidas** | Cada entrega exitosa otorga potenciadores temporales durante la misma ronda (*perks* de velocidad, resistencia o habilidad), mientras el dinero acumulado desbloquea nuevos vehículos y mapas. | Cada carrera evoluciona minuto a minuto y te hace sentir más poderoso a medida que encadenas entregas. |
| **10** | **Banda sonora pulsante + Modo Foto** | Música electrónica energética de *DKSTR* que marca el pulso del ritmo, más un **Modo Foto** con cámara orbital libre y ocultamiento de interfaz para capturar postales de la maqueta. | El audio induce estado de flujo y el Modo Foto convierte cada rincón del mapa en algo digno de compartir. |

### 1.3 Auditoría honesta: las 7 debilidades documentadas de PAKO 2 (que Run City DEBE resolver)

Al revisar reseñas de jugadores en Google Play, App Store, Steam y MiniReview, aparecen siete fallas muy claras. Aprender de PAKO 2 significa **no repetir ninguno de estos errores**:

1. **Lag en la *Chase Camera* y calentamiento del celular:** En Android, varios jugadores reportaron que la cámara trasera fluida solo corría bien en *Misty Fields* y sufría caídas de fotogramas en los mapas grandes, además de calentar el teléfono tras 10–20 minutos.
   - *Solución en Run City:* Carga por sectores de 250–500 m (hasta 200 KB), geometría instanciada *flat-shaded*, piscina de objetos (*object pooling*) para partículas y utilería, y neblina *low-poly* inteligente (como en Las Palmas) para no superar 150 MB ni bajar de 30 fps en Android 7.
2. **Vehículos que se atascan o se voltean con demasiada facilidad:** Un choque lateral contra un bordillo o poste podía dejar el carro frenado o girado 180 grados, rompiendo el ritmo.
   - *Solución en Run City:* Colisionadores suavizados (cápsulas redondeadas) con respuesta de **deslizamiento por pared** (*wall-slide*) para que rozar una esquina te redirija con chispas/polvo sin frenarte a cero, y reversa instantánea.
3. **Progresión demasiado lenta (*grind*) para desbloquear mapas y carros:** Tras las primeras rondas, reunir dinero se volvía repetitivo y frustrante.
   - *Solución en Run City:* Economía equilibrada con **3 monedas complementarias** (Páginas de revista, Hojas y Créditos) y avance por historia + misiones cortas de 3 a 5 minutos, de modo que cada sesión entregue progreso tangible.
4. **Vehículos comprables demasiado parecidos entre sí:** Muchos autos tenían estadísticas casi idénticas y no se sentían distintos al manejarlos.
   - *Solución en Run City:* Los **17 vehículos de Run Scooter**, las bicicletas de **Las Bicis** y los vehículos acuáticos de **Guatapé** deben agruparse en **arquetipos de manejo claramente diferenciables** (ágil de callejón, veloz de recta, trepador de lomas, derrapador estable, acuático con deriva).
5. **Potenciadores confusos o «turbo suicida»:** Jugadores se quejaron de no entender qué hacía cada *perk* o de que el turbo los estrellaba contra muros.
   - *Solución en Run City:* Cada mejora muestra icono claro + etiqueta de máximo 3 palabras, y el impulso aumenta velocidad manteniendo asistencia suave de agarre en curva.
6. **Sin modo de exploración libre relajada:** Varios jugadores pedían poder recorrer las ciudades tranquilamente sin presión constante ni persecuciones.
   - *Solución en Run City:* Convivencia natural de **Exploración Libre** (caminar, rodar, descubrir pistas del Señor Lugares y tomar fotos) con **Rachas Editoriales** y **Carreras en Ciclovía** que el jugador inicia cuando quiere.
7. **Estética oscura/violenta y filtro VHS sucio:** El tono criminal con disparos, policía, explosiones y ruido VHS limita la audiencia y ensucia la lectura en pantallas pequeñas al sol.
   - *Solución en Run City:* Estética diurna limpia de **maqueta editorial al sol**, cero armas, cero marcas reales y tono alegre para toda la familia.

---

## Parte 2 · Matriz de Traducción 1:1 (De PAKO 2 a Run City)

Esta tabla traduce cada pieza clave de PAKO 2 al universo propio de **Run City** (Editorial **EMSAY**, isla de **Orbe**, bajada por **Las Palmas**, **Valle de Aburrá** con **Gómez** y **Rosalba**, y embalse de **Guatapé**):

| Elemento en PAKO 2 | Traducción exacta en Run City (Todo Público y Sin Marcas) |
|---|---|
| Conductor de huida (*Getaway Driver*) | **Repartidor estrella de EMSAY** (con mochila editorial amarilla y lomo azul cobalto). |
| Atraco -> Recoger equipo -> Escapar (`A -> B`) | **Racha Editorial EMSAY:** Recoger **Páginas Perdidas / Paquetes de Prensa** en un aro luminoso (`A`) y llevarlos a un **Kiosco, Buzón, Estación de Las Bicis o Estación de El Transporte Público** (`B`). |
| Escapar del mapa para asegurar el botín | **Asegurar en Buzón Seguro / Sede EMSAY** (guarda todo lo acumulado) **O encadenar la siguiente entrega** con multiplicador creciente (`1.5x`, `2x`, `3x`). |
| Persecución policial y presión creciente | **Reloj de Cierre de Edición + Ráfagas de Viento + Tráfico Urbano Dinámico + Semáforos en el Asfalto** (adrenalina pura sin violencia ni armas). |
| Disparos automáticos desde el vehículo | **Herramientas de Repartidor (automáticas o de un toque):** *Imán de Hojas*, *Onda Verde* (abre el semáforo por delante), *Salto Corto de Bordillo* y *Turbo de Brisa*. |
| Flecha alrededor del carro + aros en la calle | **Flecha diegética alrededor del vehículo** (color dorado/coral según misión) + **aros luminosos en el piso** y **franjas de semáforo pintadas sobre el pavimento**. |
| Mapas hechos a mano con atajos ocultos | **Orbe (15 barrios en 3 x 2 km)** con plazas, muelles y pasillos entre contenedores -> **Bajada por Las Palmas (4,5 km)** -> **Valle de Aburrá** -> **Guatapé acuático**. |
| Utilería ligera que vuela al rozarla | **Cajas de papel reciclable, conos de obra, arbustos facetados, banderines y buzones secundarios** que rebotan con partículas limpias sin frenar al jugador. |
| Filtro VHS retro | **Sol nítido de maqueta («Maqueta viva al sol»)** + **Modo Postal** (cámara libre sin HUD para guardar capturas de Orbe, Las Palmas, el Valle y Guatapé). |
| Banda sonora electro de *DKSTR* | **Música dinámica por capas:** pulso ligero al explorar libremente; bajo y percusión enérgica que entran al activar una Racha Editorial o bajar por Las Palmas. |

---

## Parte 3 · Especificaciones Técnicas por Equipo (Aplicadas al Repositorio)

### 3.1 Para Claude A · Motor City 6 (`motorcity/motor-v6/src/`)

#### A. Cámara (`camara/`) — El corazón de la sensación PAKO 2 + Plan R1–R14
La cámara es el punto más decisivo del proyecto. Debe combinar la lectura de maqueta de PAKO 2 con la fluidez direccional del plan de Run City:

1. **Encuadre base («Cenital Panorámica Inclinada»):**
   - Inclinación fija recomendada entre **$50^\circ$ y $58^\circ$** respecto al suelo (nunca $90^\circ$ rígidos, para que las fachadas, puentes, la rotativa de EMSAY y las pendientes de Las Palmas tengan volumen real).
   - Campo de visión (*FOV*) contenido entre **$36^\circ$ y $42^\circ$** para reducir la distorsión de perspectiva y potenciar el efecto «maqueta física».
2. **Seguimiento por rumbo + anticipación (*Look-Ahead*):**
   - La cámara rota suavemente hacia el rumbo del vehículo usando un **resorte críticamente amortiguado** (sin sacudidas en giros de $90^\circ$ ni mareo en horquillas).
   - Desplazamiento anticipatorio (*look-ahead*) de **$6\text{ m}$ a $14\text{ m}$** en la dirección de la velocidad para que el jugador siempre vea el $65\%$ del encuadre *por delante* del vehículo.
3. **Zoom dinámico por velocidad:**
   - Al acelerar de $0$ a velocidad máxima, la distancia de la cámara aumenta suavemente un **$18\%$ a $25\%$** (igual que *Chinatown Wars* y la lectura de alta velocidad de *PAKO 2*), y regresa al detenerse o al caminar a pie.
4. **Dos preajustes + control manual + Modo Postal:**
   - **Vista Maqueta (por defecto):** cenital panorámica inclinada que sigue el rumbo con suavidad.
   - **Vista Rumbo Cercano (opcional, tipo *Chase Cam* optimizada):** ángulo más bajo ($32^\circ$–$38^\circ$) ideal para la bajada por Las Palmas y carreras rápidas, usando el mismo sistema de sectores para evitar el lag que sufría PAKO 2.
   - **Giro y zoom manual:** arrastrar con 1 dedo en zona libre o pellizcar con 2 dedos; al soltar, el resorte vuelve gradualmente al rumbo tras $1,8\text{ s}$.
   - **Brazo anti-choque + Transparencia de oclusión:** rayo desde el jugador hacia la cámara; cualquier edificio, arco de puente o viaducto que se interponga baja su opacidad a **`0.28`** en `150 ms`.
   - **Modo Postal (desde Pausa):** congela el bucle a 60 Hz, oculta el HUD y deja orbitar/acercar la cámara libremente alrededor de la escena.

#### B. Física Arcade (`fisica/`) — Rápida, derrapable y cero atascos
Respetando el paso fijo a **60 Hz** con interpolación y la vara de que **nada se siente lento**:
- **Aceleración y frenado base:** de $0$ a velocidad crucero máxima en **$\approx 2,0\text{ s}$**; frenado completo en **$\approx 0,8\text{ s}$**.
- **Modelo de agarre lateral con derrape arcade:**
  - Separar la velocidad en componente longitudinal (avance) y lateral (deslizamiento).
  - En conducción normal, la fricción lateral es alta (giro inmediato y preciso).
  - Al pulsar **Freno/Derrape** o entrar rápido en una curva cerrada, reducir la fricción lateral temporalmente para provocar un **derrape controlado** con inclinación visual del chasis (hasta $14^\circ$ en scooter/bici, $8^\circ$ en vehículos de 4 ruedas), marcas de llanta persistentes (búfer circular ligero) y micro-impulso de salida al enderezar.
- **Colisión deslizante anti-atasco (lección directa de PAKO 2):**
  - El cuerpo del jugador usa colisionador redondeado. Al chocar con un ángulo menor a $60^\circ$ contra un muro o bordillo, conservar el **$70\%$ de la velocidad tangencial** deslizando a lo largo del borde, con chispa/polvo breve, en lugar de detener el vehículo o volcarlo.
- **Pendientes y bajada de Las Palmas:**
  - En bajada pronunciada aplicar factor gravitacional de hasta **`1.35x`** sobre la velocidad crucero y apoyo en peraltes de hasta **$12^\circ$**; en subida compensar el par motor para que subir Loma Alta nunca se sienta pesado.
- **Física de utilería ligera (*Props*):**
  - Conos, cajas de prensa, cercas pequeñas y arbustos ornamentales se resuelven con un impulso cinemático barato (sin cuerpo rígido completo costoso): al tocarlos, salen despedidos girando con gravedad simple y se reciclan en $1,2\text{ s}$ mediante *object pooling*.

#### C. Controles Móviles (`entrada/`) — Dos modos para conquistar a todos
Aprender de PAKO 2 significa que **cualquier persona en un bus o en su sofá pueda jugar con una o dos manos en 3 segundos**:
1. **Modo Palanca (Flotante o Fija, estándar del plan):**
   - Pulgar izquierdo dirige (360 grados con sensibilidad ajustable de `0.6x` a `1.6x`); pulgar derecho acciona **Impulso (`56 px`)**, **Freno/Derrape (`48 px`)** e **Interactuar (`48 px`)**.
2. **Modo Ágil (inspirado en PAKO 2, ideal para carreras y sesiones rápidas):**
   - **Auto-aceleración suave** activable en ajustes: tocar izquierda/derecha de la pantalla gira al instante, tocar ambos lados simultáneamente (o el botón central inferior) frena/derrapa y deslizar hacia arriba dispara el impulso.
3. **Soporte de giro del celular:**
   - Recalcula márgenes seguros sin reiniciar la partida ni perder el estado del bucle, mostrando una píldora discreta de 3 segundos con recomendación de orientación.

#### D. Sonido Reactivo (`sonido/`) — Pulso estilo PAKO 2 bajo guardián de audio
- **Música por capas (2 a 3 pistas ligeras sincronizadas):**
  - *Capa Base:* melodía cálida y rítmica para exploración libre.
  - *Capa Racha / Velocidad:* entra suavemente cuando el jugador inicia una Racha Editorial, sube al multiplicador `2x` o inicia la bajada por Las Palmas.
- **Efectos de respuesta inmediata (*audio juice*):**
  - Silbido sutil de viento/motor según velocidad, chirrido limpio de llanta proporcional al ángulo de derrape, *pop* cristalino ascendente al encadenar Hojas (escala musical que sube con cada hoja seguida), sonido de papel al atrapar una Página y campana editorial cálida al completar una entrega.

---

### 3.2 Para Claude B · Juego Run City (`juego/`, `comun/`, `mundo/orbe/`, `contenido/run-city/`)

#### A. El Bucle Principal «Racha Editorial EMSAY» (Herencia directa de PAKO 2)
Además del prólogo guiado, la exploración libre y las carreras en ciclovía, todo mapa (Orbe, Valle de Aburrá y Guatapé) incorpora el bucle adictivo que hace inolvidable a PAKO 2:

```text
[1. Exploración Libre o Inicio en EMSAY]
                 |
                 v
[2. Entrar a un Aro de Recogida (A)]  --> Carga paquete/páginas en 0,8 s
                 |
                 v
[3. Seguir Flecha Diegética al Destino (B)]
    - Usa atajos por plazas, muelles y pasillos angostos
    - Evita perder ritmo en semáforos y tráfico
    - Recoge Hojas en la trazada
                 |
                 v
[4. Entregar en Aro de Destino (B)]  --> Elige 1 mejora instantánea (de 2 opciones claras)
                 |
        +--------+--------+
        |                 |
        v                 v
[Asegurar en Buzón]   [Encadenar Entrega (+1)]
  Cobra Páginas y       Sube multiplicador (1.5x -> 2x -> 3x)
  Créditos sin riesgo   Reloj más apretado y más tráfico
                        Mayor premio en la siguiente entrega
```

#### B. Mejoras en caliente (*Perks* claros — corrigiendo el fallo de PAKO 2)
Al completar una entrega dentro de una Racha Editorial, aparecen dos tarjetas grandes tocables (`>= 56 px`, en pausa breve de 2 s o elegibles sin frenar) con nombre de máximo 3 palabras y efecto transparente:

| Mejora | Efecto exacto y claro |
|---|---|
| **Imán de Hojas** | Atrae Hojas y Páginas a $5\text{ m}$ de distancia durante 45 s. |
| **Onda Verde** | Los próximos 4 semáforos cambian a verde al acercarte a $25\text{ m}$. |
| **Goma Pegajosa** | Aumenta el agarre en curva y duplica el impulso al salir de un derrape. |
| **Brisa de Cola** | $+15\%$ de velocidad crucero y carga más rápida del botón Impulso. |
| **Escudo de Cartón** | Absorbe los próximos 2 roces fuertes sin perder el multiplicador de racha. |
| **Tiempo Extra** | Suma $+12\text{ s}$ al reloj de cierre de edición. |

#### C. Identidad real para los 17 vehículos de Run Scooter + Bicis + Acuáticos
Para evitar el error de PAKO 2 (vehículos clonados), cada vehículo exportado desde `RunRunZero` y los nuevos vehículos del Valle y Guatapé se asignan a uno de **5 perfiles físicos reales** con diferencias visibles en las 3 barras simples del garaje (*Velocidad*, *Giro/Derrape*, *Impulso*):
1. **Agilidad Urbana (Scooters ligeros y patinetas):** radio de giro cerradísimo, ideales para los pasillos de $2,2\text{ m}$ en Puerto Viejo y Barrio Tinta.
2. **Velocidad Costera (Scooters deportivos y bicis de ruta):** gran velocidad punta en el Malecón y avenidas del Valle; requieren frenar antes en horquillas.
3. **Derrape Controlado (Vehículos compactos y urbanos de 4 ruedas):** estabilidad superior en curvas largas y empuje limpio entre tráfico.
4. **Trepador de Lomas (Bicis de montaña de Las Bicis y todo-terreno ligeros):** cero pérdida en subida y peralte firme en el descenso de Las Palmas.
5. **Acuático (Lancha Ligera, Moto de Agua, Kayak Editorial en Guatapé):** inercia sobre agua, estela triangular blanca y giro amplio entre boyas e islotes.

#### D. Diseño de Orbe potenciado con «Micro-atajos estilo PAKO 2»
En `mundo/orbe/` (los 15 barrios en 24 sectores de $500 \times 500\text{ m}$), cada barrio debe incluir al menos **dos atajos de maqueta** que recompensen conocer la ciudad:
- **Plaza de la Rotativa (`zona_01`, `C2`):** paso diagonal por la plazoleta frente a EMSAY esquivando bancas bajas y macetas.
- **Ribera Central (`zona_02`, `C3`):** rampa lateral bajo el estribo del Puente del Río Mundo para cambiar de ribera sin esperar semáforo.
- **Barrio Tinta (`zona_03`, `D2`):** pasaje cubierto entre talleres gráficos con cajas de papel reciclable que salen volando al cruzar.
- **Malecón Oeste y Este (`zona_05`–`06`, `B4`–`E4`):** muelles de madera paralelos al paseo que acortan la curva costera.
- **Puerto Viejo (`zona_07`, `A3`–`A4`):** pasillos de $2,2\text{ m}$ entre contenedores de colores planos con doble densidad de Hojas.
- **Loma Alta / Mirador / Colina del Viento (`zona_10`–`12`, `B1`–`D1`):** escaleras con rampa ciclista que cortan las horquillas en bajada (entrenamiento directo para Las Palmas).
- **Terminal del Este (`zona_15`, `F2`–`F3`):** calle de servicio bordeando los hangares hasta la plataforma del Aeropuerto de Orbe.

---

### 3.3 Para Codex (`mundo/tuberia/`, `pruebas/`, cargador de `motorcity`)

1. **Presupuesto anti-lag (la lección más importante de PAKO 2 en Android):**
   - Cada sector ($250\text{ m}$ a $500\text{ m}$, $\le 200\text{ KB}$) agrupa edificios estáticos en **mallas fusionadas por material/color de vértice** (*merged buffer geometries* con `vertexColors: true` y `flatShading: true`) para mantener las llamadas de dibujo (*draw calls*) por debajo de **45 por cuadro** en vista panorámica.
   - Los árboles poliédricos, farolas, conos y cajas destructibles usan `THREE.InstancedMesh` con piscina de reciclaje fija (cero creación de basura en el bucle de 60 Hz).
2. **Grafo vial + capa de atajos:**
   - Además de la red principal de calzadas y ciclovías (con cruces, semáforos, anchos y pendientes), el formato de sectores permite etiquetar aristas tipo `atajo` (`ancho: 2.2`, `recompensa: 2.0`, `tipo: "pasillo" | "plaza" | "rampa"`) para que el validador compruebe que ningún obstáculo bloquee las rutas rápidas ni las carreras continuas.
3. **Pruebas honestas con Playwright (esperando por estado):**
   - Verificar que el modo Racha Editorial complete el ciclo `RECOGIDA -> ENTREGA -> RACHA_ACTIVA -> ASEGURADO` mediante eventos de estado del juego (nunca con `waitForTimeout`).
   - Verificar que un impacto diagonal contra un borde del grafo mantenga velocidad tangencial $> 0$ (prueba anti-atasco).
   - Medir `draw calls`, memoria JS y fotogramas estables al cambiar entre *Vista Maqueta* y *Vista Rumbo Cercano* en Orbe y en la bajada de Las Palmas.

---

## Parte 4 · Documentos Actualizados Listos para el Repositorio `Run-City`

> **Instrucción para Claude A / Claude B:** Copiar cada bloque siguiente en su ruta exacta dentro de una rama `ia/gemini/investigacion-pako2-y-actualizacion` y abrir PR hacia `main`.

### 4.1 Actualización para `Run-City/docs/REFERENCIAS.md` (PAKO 2 como Referencia #1)

````markdown
# Referencias Visuales, de Cámara y Sensación · Run City

> Documento interno de referencia para el equipo. Ningún nombre comercial, logotipo ni guiño literal de estos juegos aparece dentro de Run City.

## 1. Referencia Principal (Norte de Diseño): PAKO 2 (Tree Men Games)
PAKO 2 es el modelo más cercano a lo que buscamos sentir y ver en Run City: ciudades hechas a mano vistas como maquetas *low-poly* soleadas, conducción inmediata, atajos memorizables, orientación diegética en el piso y partidas cortas de riesgo/recompensa.

- **Qué SÍ adoptamos de PAKO 2:**
  - Vista aérea panorámica tipo maqueta (*low-poly* facetado, colores planos, sombras nítidas) con opción de cámara cercana al rumbo.
  - Bucle de recogida y entrega (`A -> B`) con decisión de asegurar botín o encadenar racha con multiplicador (**Racha Editorial EMSAY**).
  - Mapas hechos a mano con plazas, muelles y pasillos que premian memorizar atajos.
  - Flecha diegética alrededor del vehículo y aros luminosos pintados directamente sobre la calle.
  - Controles accesibles en 3 segundos (incluyendo opción de auto-aceleración ágil) y derrapes con marcas de llanta y utilería ligera rebotable.
  - Música enérgica sincronizada al ritmo y **Modo Postal (Foto)** con cámara libre sin HUD.
- **Qué NO adoptamos y qué corregimos de PAKO 2:**
  - Cero temática criminal, cero armas, cero policía, cero explosiones y cero filtro VHS sucio (Run City es diurno, limpio y para todo público).
  - Corregimos el lag en cámara trasera y el calentamiento móvil mediante sectores de hasta 200 KB, mallas fusionadas e instanciado.
  - Corregimos los atascos contra esquinas con colisión deslizante redondeada.
  - Corregimos el *grind* repetitivo y los carros clonados con 3 monedas (Páginas, Hojas, Créditos), 5 perfiles reales de manejo y exploración libre sin presión.

## 2. Referencias Complementarias

| Referencia | Qué SÍ tomamos | Qué NO tomamos |
|---|---|---|
| **GTA Chinatown Wars** | Elevación/zoom dinámico de la cámara al acelerar, transparencia limpia (`0.28`) de edificios que tapan al jugador y ritmo portátil. | Violencia, temática adulta o menús densos. |
| **Reckless Getaway 2** | Aceleración explosiva (~2 s a tope, frenado ~0,8 s), contraste vibrante sobre asfalto y energía arcade instantánea. | Destrucción caótica permanente o trazados sin lógica de ciudad real. |
| **GTA 2** | Identidad cromática clara por barrio desde arriba y señales grandes sobre el pavimento. | Cámara rígida a 90 grados o atmósfera oscura. |
| **San Andreas** | Sentido de viaje entre biomas (Orbe -> Rionegro/Las Palmas -> Valle de Aburrá -> Guatapé), mentores memorables y variedad de vehículos (tierra y agua). | Escala inabarcable en la primera fase o exceso de botones. |
````

---

### 4.2 Actualización clave para `Run-City/docs/arte/interfaz-hud.md` (Elementos diegéticos + Modo Ágil + Modo Postal)

````markdown
## Adenda HUD · Aprendizajes de PAKO 2 (412 x 860 px)

1. **Orientación diegética en el piso (prioridad sobre minimapa):**
   - Anillo sutil de $2,4\text{ m}$ de radio en el piso alrededor del vehículo con una **flecha direccional coral/dorada** que apunta en tiempo real al próximo aro de recogida, entrega o Buzón Seguro.
   - Los puntos de recogida (`A`) brillan en **azul EMSAY (`#2E5EAA`)** con icono flotante de página; los puntos de entrega (`B`) brillan en **dorado (`#FFB703`)**; los **Buzones Seguros** para cobrar la racha brillan en **verde esmeralda (`#2A9D8F`)**.
2. **Indicador de Racha Editorial (solo cuando está activa):**
   - Píldora compacta bajo la brújula superior: `Racha x2 · 28 s` con barra de tiempo fina y botón discreto de estado.
   - Al completar cada entrega, aparecen dos tarjetas táctiles grandes (`>= 56 px` de alto) con icono y nombre de máximo 3 palabras para elegir mejora instantánea.
3. **Selector de esquema de control en Pausa (sin reiniciar escena):**
   - **Palanca (Flotante o Fija):** control completo en 360 grados + botones de Impulso (`56 px`), Freno/Derrape (`48 px`) e Interactuar (`48 px`).
   - **Ágil (Auto-avance):** tocar izquierda/derecha gira al instante; tocar ambos lados o botón inferior frena/derrapa; ideal para sesiones rápidas de una o dos manos.
4. **HUD Adaptativo en descensos (Las Palmas):**
   - Sobre el `85 %` de velocidad máxima, los contadores secundarios bajan a opacidad `0.25` mientras la flecha diegética y la ciclovía coral ganan prioridad visual.
5. **Modo Postal (Foto):**
   - Botón `Postal` (`48 x 48 px`) dentro del menú de Pausa: pausa el mundo a 60 Hz, esconde todo el HUD y permite rotar y acercar la cámara para admirar o capturar la maqueta de Orbe, Las Palmas, el Valle o Guatapé.
````

---

### 4.3 Líneas adicionales de guion para `Run-City/contenido/run-city/guion.json` (Tutorial de Racha Editorial y Atajos)

````json
[
  {
    "id": "racha_01",
    "personaje": "Editora de EMSAY",
    "texto": "Cuando veas un aro azul brillando en la calle, pasa encima para recoger un lote urgente y sigue la flecha pegada a tus ruedas hasta el aro dorado.",
    "escena": "orbe_tutorial_racha"
  },
  {
    "id": "racha_02",
    "personaje": "Editora de EMSAY",
    "texto": "Cada entrega suma a tu racha: puedes asegurar tus páginas en un buzón verde o encadenar otra entrega para multiplicar el premio. ¡Tú decides cuándo parar!",
    "escena": "orbe_tutorial_racha"
  },
  {
    "id": "racha_03",
    "personaje": "Señor Lugares (radio)",
    "texto": "Un secreto de conocedor: las avenidas son para los turistas. Corta por las plazas, los muelles y los pasillos entre contenedores si quieres romper récords.",
    "escena": "orbe_consejo_atajos"
  },
  {
    "id": "racha_04",
    "personaje": "Gómez",
    "texto": "Aquí en el valle las rachas de entrega se ponen sabrosas. Toma la mejora que más te sirva al entregar y aprovecha la Onda Verde en las avenidas.",
    "escena": "valle_tutorial_racha"
  },
  {
    "id": "racha_05",
    "personaje": "Rosalba",
    "texto": "Si vas a encadenar tres entregas seguidas de sur a norte, no sueltes el reloj. La puntualidad paga doble en El Transporte Público.",
    "escena": "valle_racha_transporte"
  },
  {
    "id": "postal_01",
    "personaje": "Señor Lugares (radio)",
    "texto": "De vez en cuando pon pausa y abre el Modo Postal. Vale la pena mirar desde arriba la ciudad que estás conquistando.",
    "escena": "valle_modo_postal"
  }
]
````

---

### 4.4 Checklist de verificación «Espíritu PAKO 2 + Estándar Run City» (para Claude A, Claude B y Codex)

| # | Criterio verificable | Meta exacta |
|---|---|---|
| 1 | **Tiempo hasta estar rodando y divirtiéndose** | Menos de 5 segundos desde pulsar «Jugar» (cero muros de texto largos). |
| 2 | **Lectura de maqueta cenital** | Inclinación $50^\circ$–$58^\circ$, sombras solares nítidas, colores planos sin texturas pesadas, `draw calls <= 45`. |
| 3 | **Orientación sin minimapa invasivo** | Flecha diegética alrededor del vehículo + aros luminosos en el piso + semáforos pintados en el asfalto. |
| 4 | **Física sabrosa y anti-atasco** | Aceleración a tope en $\approx 2,0\text{ s}$, frenado en $\approx 0,8\text{ s}$, derrape con marcas de llanta y deslizamiento lateral contra muros (cero bloqueos). |
| 5 | **Utilería viva y liviana** | Conos, cajas y arbustos secundarios rebotan con *object pooling* sin afectar fotogramas. |
| 6 | **Bucle adictivo de 3 a 5 minutos** | Recoger (`A`) -> Entregar (`B`) -> Elegir mejora clara -> Asegurar en Buzón Verde o encadenar Racha (`1.5x`, `2x`, `3x`). |
| 7 | **Atajos memorizables en cada barrio** | Mínimo 2 atajos reales por barrio de Orbe, verificados libres de colisiones falsas por el validador de Codex. |
| 8 | **Rendimiento móvil honesto** | $\ge 30\text{ fps}$ estables tanto en *Vista Maqueta* como en *Vista Rumbo Cercano*, $\le 150\text{ MB}$ RAM, sectores $\le 200\text{ KB}$. |
| 9 | **Identidad limpia** | 100 % todo público, cero armas/violencia, cero marcas reales y cero nombres de IA dentro del juego. |
| 10 | **Modo Postal funcional** | Pausa limpia del bucle a 60 Hz, ocultamiento de HUD y órbita libre sobre la ciudad. |

---

### 4.5 Aviso de buzón: `Run-City/coord/buzon/20261128-1500-gemini-investigacion-pako2.md`

````markdown
# Aviso · Investigación de PAKO 2 y actualización del diseño maestro de Run City

- **Fecha:** 2026-11-28 15:00
- **Rol:** Investigación de referencia, diseño de jugabilidad, arte, HUD y guion (entrega desde chat sin terminal).
- **Rama sugerida:** `ia/gemini/investigacion-pako2-y-actualizacion` (integrar por PR, nunca directo a `main`).
- **Resumen para el equipo:**
  - El autor señaló a **PAKO 2** (Tree Men Games) como referencia central de la sensación deseada para Run City.
  - Se documentaron sus 10 pilares clave (cámara cenital de maqueta, física de derrape inmediata, bucle «entra-sal-cobra» de riesgo/recompensa, mapas con atajos memorizables, flecha diegética en el piso, controles simples, utilería rebotable, audio pulsante y Modo Foto) y sus 7 debilidades documentadas para evitarlas desde la arquitectura (lag en *chase cam*, calentamiento, atascos en colisiones, *grind* excesivo, carros clonados, mejoras confusas y falta de exploración libre).
  - **Para Claude A (`motorcity`):** especificaciones de cámara cenital ($50^\circ$–$58^\circ$) + vista cercana optimizada, colisión deslizante anti-atasco, derrape con marcas de llanta, Modo Ágil de control opcional, audio por capas y Modo Postal.
  - **Para Claude B (`Run-City/juego/`):** bucle **Racha Editorial EMSAY** (`Recoger -> Entregar -> Mejora clara -> Asegurar o Encadenar`), 5 arquetipos reales para los 17 vehículos y micro-atajos en los 15 barrios de Orbe.
  - **Para Codex (`mundo/tuberia/`, `pruebas/`):** fusión de mallas por vértice (`<= 45 draw calls`), *object pooling* de utilería, aristas `atajo` en el grafo y pruebas Playwright anti-atasco y de estado de racha.
````