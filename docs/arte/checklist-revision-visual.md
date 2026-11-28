# Protocolo de Revisión Visual · Run City (Encargo G‑7)

Antes de unir cualquier PR que modifique modelos, Orbe, Las Palmas, el Valle, Guatapé, la cámara, el HUD o la iluminación, verificar estos **12 puntos** en captura real a **`412 × 860 px`** (vertical) y **`860 × 412 px`** (horizontal) y con estrangulamiento de CPU 4× / celular Android modesto:

1. **Cero marcas ni nombres de IA (§ 11.5):** ni en texturas, ni en vallas, ni en botones, ni en diálogos, ni en créditos. En Run City las organizaciones se llaman siempre «Las Bicis» y «El Transporte Público».
2. **Lectura instantánea del corredor:** la ciclovía coral (`#E76F51`) y las franjas de semáforo en el asfalto se distinguen de la calzada en menos de `0,5 s`.
3. **Protagonista siempre visible (§ 5):** edificios, arcos de puente y viaductos que se interponen entre la cámara y el jugador aplican transparencia suave (`0.28`) sin parpadeos, y la cámara nunca queda dentro de un edificio.
4. **Cámara con resorte y sin mareo (§ 5):** la reorientación al rumbo usa resorte independiente de los FPS, respeta la espera de `~2,5 s` tras tocarla con dos dedos y no tiembla en esquinas de 90° ni en horquillas.
5. **Al menos 72 % de pantalla despejada (G‑5):** ningún botón, ficha ni aviso invade la zona central de juego ni tapa al personaje. Un solo aviso FIFO a la vez (nunca 3 carteles apilados).
6. **HUD adaptativo en bajada (G‑5):** en descensos rápidos como Las Palmas (`> 85 %` de velocidad máxima), los contadores secundarios bajan su opacidad a `0.25` y priorizan el rumbo, los semáforos y la trazada.
7. **Botones tocables y contraste AA (§ 11.4):** todos los botones miden al menos `48 × 48 px` (mínimo absoluto `44 × 44 px`), sin textos recortados y con relación de contraste `≥ 4,5:1` de día, tarde y noche.
8. **Consistencia facetada y detalles corregidos de Run Scooter:** ninguna malla tiene normales invertidas al espejar (`kx = -1`), las vallas tienen el respaldo detrás del lienzo (`z = -0.06`), las montañas no se mecen con el shader de viento de los árboles y las ruedas de los vehículos giran al avanzar.
9. **Red vial limpia y nada pintado en el suelo (§ 4.1 y § 13):** cero árboles, postes, casas o contenedores invadiendo la ciclovía o la calzada (`orbe.py` en verde), y todo mobiliario urbano tiene volumen 3D real.
10. **Neblina y transiciones LOD sin huecos:** la neblina *low-poly* de altura en Las Palmas oculta limpiamente la carga de sectores lejanos, con `0` sectores visibles pendientes a los `2 s` a `30 km/h`.
11. **Giro de celular seguro (§ 5):** al rotar entre `412 × 860` y `860 × 412`, la partida no se reinicia, ningún control se corta ni se solapa, y aparece la recomendación breve.
12. **Presupuesto móvil (§ 3):** fluidez sostenida de al menos `30 fps`, memoria `≤ 150 MB`, ningún cuadro de carga `> 100 ms`, arranque en `≤ 5 s` y cada sector `≤ 200 KB`.
