# Orbe · inventario territorial y estado de la ciudad
**Firma documental: Eón · 28 de noviembre de 2026 (Colombia).**
**Base jugable:** main c0b9096bff599a61acfd2f3d98e915cf205d80a9. No confundir con el otro conjunto mundo/orbe/*.json de la escena técnica ni sumar ambos. Los datos provienen del índice y los 24 JSON de mundo/orbe/ciudad; resumen.json para semáforos, cebras y otros contadores. La costa es un polígono de diseño, no un levantamiento geográfico. Las ramas se describen como propuestas, no como despliegue.

## Dimensión y densidad
| Métrica | Valor |
|---|---:|
| Caja del mundo | 3.000 × 2.000 m = 6 km² |
| Superficie encerrada por el contorno costero (fórmula del cordón) | 4,855828 km² |
| Resto de la caja fuera del contorno | 1,144172 km² |
| Perímetro costero geométrico | 9,418562 km |
| Sectores de 500 × 500 m | 24 (6 × 4) |
| Barrios geográficos | 20 (15 no rurales, 5 rurales) |
| Zonas temáticas | 15, algunas compartidas por varios barrios |
| Nodos de red | 728 |
| Tramos de carretera | 858 |
| Tramos de ciclovía | 152 |
| Longitud vial | 59,974 km |
| Longitud ciclista | 15,417 km |
| Edificios no singulares | 2.264 |
| Huellas totales (incluye hitos) | 2.280 |
| Hitos con huella | 16 |
| Semáforos / cebras / prioridad | 37 / 78 / 324 |
| Bifurcaciones ciclistas / tramos angostos / puentes | 16 / 30 / 9 |
| Máximas pendientes vial / ciclista (resumen) | 15,22 % / 15,16 % |
| Rango de muestras de relieve (incluye lecho marino) | -8 a 111,56 m |
| Alturas de objetos (sin sumar torres decorativas) | 3,9–69 m |
| Peso 24 archivos de sectores sin índice ni plano | 1.106.986 B (~1,107 MB) |
| Sector mayor | B2, 118.152 B (59,1% del límite de 200.000 B) |
| Sector con más huellas | B2, 287 |
 
La superficie costera incluye río, lagunas y canales interiores; no es superficie seca ni área transitable. La red vial + ciclovía suma 75,391 km de ejes (hay trazados paralelos, no equivalen a 75 km de caminos únicos). El perímetro no es una ruta de costa transitable. Los 2.280 objetos se clasifican en 2.010 edificios de uso «edificio», 218 bodegas, 36 casas y 16 hitos con huella. El generador excluye los hitos del contador edificios (2.264). No son 2.280 interiores explorables. Hay 38 registros de hitos en sectores, entre ellos monumentos, parques, pistas y edificios; no sumar a las huellas. La diagonal de la caja es 3,606 km. A las velocidades de diseño del plan, 3 km rectos equivalen a ~14 min 17 s andando a 3,5 m/s, 7 min 9 s corriendo a 7 m/s y 4 min 10 s–5 min en bici a 10–12 m/s. Son estimaciones sin cruces, giro, pendiente ni obstáculos, no tiempos medidos en juego.

## Los 20 barrios
| Barrio (nomenclatura exacta del índice) | Zona de índice (0–14) | Polígono km² | Rural |
|---|---:|---:|---|
| Plaza de la Rotativa · Centro de Orbe | 0 | 0,114620 | no |
| Barrio Brújula · La Medina | 3 | 0,261000 | no |
| Astillero Seco | 11 | 0,169400 | no |
| Puerto Viejo · Puerto Nórdico | 2 | 0,230100 | no |
| Muelles y Ruta de la Costa | 11 | 0,062400 | no |
| Pequeña Lagos | 4 | 0,429085 | no |
| Ribera Central · Puente del Río Mundo | 10 | 0,091540 | no |
| Malecón Oeste | 7 | 0,175950 | no |
| Malecón Este · Playa | 7 | 0,142450 | no |
| Paseo Faro Este | 11 | 0,060650 | no |
| Alameda del Correo · Avenida Neón | 6 | 0,254350 | no |
| Distrito Pista | 12 | 0,232800 | no |
| Barrio Tinta · Barrio Sakura | 1 | 0,170850 | no |
| Parque de las Hojas · Sabana Dorada | 5 | 0,225600 | no |
| Sabana Dorada Norte | 5 | 0,201600 | sí |
| Colina del Viento · Cumbre Nevado | 13 | 0,245000 | sí |
| Mirador del Río · Alto Andino | 9 | 0,154350 | sí |
| Loma Alta · Bosque Nublado | 8 | 0,332500 | sí |
| Bosque de Lagos | 14 | 0,220800 | sí |
| Aeropuerto de Orbe · Terminal del Este | 12 | 0,413600 | no |

Los polígonos de barrio no constituyen una partición exacta: algunos se superponen (Pequeña Lagos y Ribera Central) y otros dejan espacio sin clasificar. No sumar sus superficies para calcular tierra.

## Lugares y redes
- C2: Sede de EMSAY y la Rotativa, Cruz y Plaza del Kilómetro Cero, skatepark de Ollie, glorieta y pistas del Señor Lugares; inicio [1350,1099].
- A3/B3: Bodega Postal, Heladería del Puerto, Andamios de Kiko Parkour; canales norte/sur/oeste.
- B2: Mercado de las Pulgas y glorieta de la Brújula; Arcos de la Medina.
- C3: puente del Río Mundo, Feria del Libro, Parque de la Ribera.
- D3: Teatro de Avenida Neón; D2: Parque de los Cerezos; E2: Parque de las Hojas; E3: Glorieta del Distrito Pista.
- C4/D4/E4: playa del Malecón, Cine al Aire y Faro del Este.
- F2/F3: torre de control, 2 hangares, terminal y pista del aeropuerto.
- B1/C1/D1: Escuela de frenos, Mirador del Río, tres molinos de viento.
- Hidrografía: Río Mundo, tres canales, tres lagunas del bosque y laguna del nacimiento; la costa encierra la isla.
- Ejes: Eje Editorial, Avenida del Río, Avenida del Puerto, Avenida del Malecón, Avenida Neón, Avenida del Aeropuerto, Carretera de las Lomas; ciclovías del Eje Editorial, Puerto, Río, Neón, Lomas, Aeropuerto; ramales como Sendero de los Cerezos, Arcos de la Medina y Curvas de las Hojas.

## Juego y expansión: qué distinguir
En main #25 integrado: prólogo del cartero EMSAY, carrera de ciclovía, Racha editorial (recoger, entregar, beneficio, encadenar o cobrar), tres manejos y perspectivas, Modo Postal. El plano de Run Scooter recoge 17 vehículos y 112 páginas (catálogo, no garantía de 112 hallazgos distintos en mapa).
En #27 (ed27c70, abierto): portada revista, arquitectura por bandas y cimientos de 233 edificios que flotaban según su informe, vegetación cercana, noche y día de 24 min, llovizna, niebla, faroles, fauna (palomas y gaviotas), papelitos, estrellas/vestuario, Racha 2D/píxeles. La regla de Orbe cambia a páginas y estrellas, sin hojas ni créditos hasta el valle.
En #30–#31 (abiertos): 8 mentores, agenda, arquetipos, 30 atajos diseñados (dos por zona temática, no por los 20 barrios físicos), rival, pinturas/estelas/mascotas y guiones. No confundir con rutas realmente conectadas. CI del #26: 102 candidatos brutos de aristas existentes, 12 locales en dos barrios (7 Medina, 5 Hojas), 49 sin alternativa. Contraste previo de los 30 diseños: 18 referencias con ID, 26 zonas coherentes, tres candidatos próximos, cero atajos nuevos conectados demostrados.
En #32–#34 y motor #52/#54/#55 (abiertos): cine, materiales, clima, cielo, tráfico, fauna adicional, hitos y audio; componentes y pruebas propias no equivalen a todos funcionando a la vez en el juego. No duplicar motores de ambiente o audio; integrar mediante una sola autoridad de estado, pausa y calidad.
F3/F4: el valle real de Barbosa a Caldas, 12 zonas detalladas, Rionegro, Las Palmas, Olaya Herrera y Guatapé. No están incluidos en los 6 km² de Orbe ni se presenta su superficie como construida. Derivados EnCicla y El Metro comparten motor/mundo después; Turno Cero es otro proyecto.

## Siguiente paso técnico y E-P12
Medir las vías nombradas con loma/mirador/colina/sabana/faro a partir de las polilíneas existentes, sin sumar pendientes ni presentar segmentos discontinuos como una ruta. El inventario incluye longitud agrupada por nombre y pendiente absoluta máxima de sus tramos. Para nuevas lomas del faro y del mirador: primero diseñar perfil continuo con accesos y drenaje, después revisar anchura/curvatura/cotas/colisiones, no añadir rampas ni desniveles arbitrarios a un grafo validado. Conservar juego y motor del equipo responsable; no introducir cambios en geometría de producción sin revisión. 
Prioridad: integrar #27 y reconciliar #32–#34/#52–#55, cerrar el espejo A-P8 antes del valle, probar cruces y atajos reales, medir cada perspectiva con jugador en movimiento y Android físico. En el banco motor #51 (CPU4×, software WebGL, estático): p95 45,3/39,2/35,7 ms, 43/52/49 llamadas (cercana/maqueta/justa); no cumple p95 de 33,33 ms, ni acredita RAM. CI de componentes 46218925545 y 46218921731 verde; CI general 46218925548 roja por tres fallos de Ciudad viva del motor anterior (ruta ambulancia 0 m, calor policial sin aumento, fases médicas ausentes). No se rebajan umbrales.
 
## Reproducibilidad
`node mundo/tuberia/inventario-ciudad.mjs` genera JSON actualizado de sectores, barrios, vías, cotas, usos, hitos e hidrografía; no modifica archivos. `node pruebas/inventario-ciudad.mjs` contrasta los contadores de resumen.json y el presupuesto por sector, sin inmovilizar el mapa en cifras de esta fecha. Nueva CI pendiente al publicar.
Fuentes: [mapa principal](https://github.com/juanfeliperico369-stack/Run-City/tree/c0b9096bff599a61acfd2f3d98e915cf205d80a9/mundo/orbe/ciudad), [plan](https://github.com/juanfeliperico369-stack/Run-City/blob/c0b9096bff599a61acfd2f3d98e915cf205d80a9/docs/PLAN-RUN-CITY.md), [#27](https://github.com/juanfeliperico369-stack/Run-City/pull/27), [#31](https://github.com/juanfeliperico369-stack/Run-City/pull/31), [#34](https://github.com/juanfeliperico369-stack/Run-City/pull/34), [#51 motor](https://github.com/juanfeliperico369-stack/motorcity/pull/51). 
