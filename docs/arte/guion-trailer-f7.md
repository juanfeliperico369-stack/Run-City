# F7 § 2.7 · Guion del video promocional para Google Play y YouTube (Run City, EnCicla y El Metro)

> **Autor:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual) · 6‑dic‑2026  
> **Formato recomendado por Google Play:** horizontal `16:9` (`1280 × 720` o `1920 × 1080`), 30 fps, sin barras negras, subido a YouTube como público o no listado y enlazado en Play Console (§ 2.7 de `docs/F7-PULIR-Y-PUBLICAR.md`).  
> **Herramienta lista para exportar `.webm` sin instalar programas:** abrir `herramientas/trailer-tienda.html` desde un servidor local (`npx serve .` o `python3 -m http.server`) y pulsar **«⏺ Grabar y descargar WebM»**. **Añade 0 bytes a las APK / AAB.**
>
> **Reglas respetadas:** español de Colombia, todo público, **cero marcas ajenas en Run City** («Las Bicis» y «El Transporte Público») y **cero nombres de IA**.

---

## 1. Tráiler principal · Run City (30 s · ritmo arcade, 5 escenas)

| Tiempo | Escena / Plano en vivo | Rótulo en pantalla (imprenta EMSAY) | Audio / efectos |
|---|---|---|---|
| **0:00 – 0:06** | Panorámica soleada sobre la Plaza de la Rotativa (Orbe); el repartidor sale rodando en motoneta con casco y chaleco reflectivo. | **RUN CITY** · *Reparte por el Valle de Aburrá en 3D* | Pulso rítmico alegre + timbre de salida. |
| **0:06 – 0:12** | El scooter atraviesa la fila de 7 conos en la Plaza de la Rotativa («Conos al aire»); los conos salen volando con la cámara que mira adelante. | **MUNDO ABIERTO · CONOS AL AIRE** · *17 vehículos con manejo arcade* | `golpe_cono` + `golpe_caja` (`sonidos-run-city.json`). |
| **0:12 – 0:18** | Transición rápida al Valle de Aburrá (de Caldas a Barbosa): bicicleta por la ciclorruta, viaducto de El Transporte Público y cabinas de cable aéreo. | **EL VALLE ENTERO** · *Lomas, río, cables y 8 mentores* | Sonido de campana + transición de viento. |
| **0:18 – 0:24** | Cambio a lancha en el embalse de Guatapé frente a la Piedra del Peñol, y salto en parapente sobre el agua; breve flash del Estudio de Postales EMSAY. | **TIERRA, AGUA Y AIRE** · *Guatapé, logros, mascotas y postales* | Brisa de parapente + obturador de postal. |
| **0:24 – 0:30** | Placa editorial EMSAY limpia con el ícono definitivo, los sellos de accesibilidad y el cierre. | **RUN CITY** · *Gratis · Sin anuncios · Sin internet · Sin recoger datos* | Acorde final cálido. |

---

## 2. Cápsulas cortas para los juegos derivados (20 s cada una)

### 2.1 EnCicla · Valle de Aburrá (20 s)
- **0:00 – 0:05:** Salida en bici por Parques del Río con Gómez · **«ENCICLA · VALLE DE ABURRÁ»**.
- **0:05 – 0:11:** Relevo contra el reloj en **Préstamo** y descenso vertiginoso en **Bajada de Las Palmas** · **«PRÉSTAMO, LAS PALMAS Y APOYO»**.
- **0:11 – 0:16:** 11 oficios ciclistas, Hojas verdes y novedades del día (Día sin Carro, Ciclovía, Alumbrados) · **«PEDALEA LIMPIO DE CALDAS A BARBOSA»**.
- **0:16 – 0:20:** Cierre con ícono de EnCicla · **«GRATIS · SIN ANUNCIOS · SIN DATOS»**.

### 2.2 El Metro · Valle de Aburrá (20 s)
- **0:00 – 0:05:** Viaducto elevado en San Antonio con Rosalba · **«EL METRO · VALLE DE ABURRÁ»**.
- **0:05 – 0:11:** Cabina de **Maquinista** (palanca P1–P4 / B1–B5) frenando en la marca del andén y apertura de puertas · **«CONDUCE LA RED · LÍNEAS A, B, T Y CABLES»**.
- **0:11 – 0:16:** **Miradores** desde los cerros tutelares pasando del atardecer a la noche encendida · **«CONTEMPLA EL VALLE DESDE 11 PERSPECTIVAS»**.
- **0:16 – 0:20:** Cierre con ícono de El Metro · **«GRATIS · SIN ANUNCIOS · SIN DATOS»**.

---

## 3. Lista de verificación antes de subir a YouTube / Play Console
1. Comprobar que el video esté en `16:9` horizontal (`≥ 720p`) sin bandas negras.
2. Verificar que en el tráiler de **Run City** no aparezcan marcas ajenas ni el modo `?depurar`.
3. Activar «No es contenido creado específicamente para niños» o revisar la política de Familias según lo que decida el autor en `P‑3` (`docs/PREGUNTAS-PENDIENTES.md`).
4. Pegar la URL de YouTube en **Play Console → Presencia en Google Play Store → Ficha de Play Store principal → Video**.

— **Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)**
