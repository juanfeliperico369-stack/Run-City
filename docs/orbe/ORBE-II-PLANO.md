# Orbe II · plano maestro territorial
**Firma documental: Eón.** Nuevo pedido del autor: mínimo 15 km² de isla, nación remota, pueblo lejano e identidad urbana memorable. Anteproyecto, no mapa jugable. Base 3994f3f775cba38f04d565acbba8b633510e6de0; se conservan 20 barrios, 24 sectores, escala e inicio [1350,1099]. No sustituir mundo/orbe/ciudad aún. Migrar costa y relieve norte/oriente conservando muelles y costa sur.

## Escala
Caja 5.500 × 4.500 m = 24,75 km²; contorno 19.179303 km²; perímetro 18.592 km; 99 celdas de 500m: 24 legadas, 70 propuestas con tierra y 5 nuevas de mar puro. Presupuesto máximo de agua interior 0,8 km², no medido aún: si se respeta, tierra seca ≥18.379 km². Norte +z en datos, -z en render. A–K oeste a este, filas 4–1 sur a norte en legado, N1–N5 más al norte. No inferir fila del último carácter del ID; usar origen. Orbe ficticia 3,2° N, 87,8° O, Pacífico oriental tropical, universo alternativo. Brisamar [4550,3650] a 4092 m en línea recta del Km0; no es distancia vial.

## Cuadrícula (norte arriba)
| Fila | A | B | C | D | E | F | G | H | I | J | K |
|---|---|---|---|---|---|---|---|---|---|---|---|
| N5 | Mar | L | L | L | C | C | C | H | H | T | Mar |
| N4 | L | L | L | C | C | C | S | S | T | B | B |
| N3 | L | L | R | C | C | C | S | S | T | B | B |
| N2 | L | R | R | J | J | F | F | S | T | T | B |
| N1 | R | R | R | J | J | F | F | M | M | P | P |
| 1 | V | V | V | V | V | V | A | M | M | P | P |
| 2 | V | V | V | V | V | V | A | N | N | N | P |
| 3 | V | V | V | V | V | V | A | N | N | N | P |
| 4 | V | V | V | V | V | V | Mar | Mar | P | P | Mar |

| Código | Región | Celdas |
|---|---|---:|
| V | Capital histórica | 24 |
| P | Punta Sal · costa oriental | 8 |
| A | Llanos del Aeropuerto | 3 |
| M | Marisma de Coral | 4 |
| N | Nueva Rotativa | 6 |
| J | Jardines del Viento | 4 |
| R | Reserva del Río Mundo | 6 |
| C | Cordillera de la Bruma | 9 |
| L | Lagos Altos | 9 |
| F | Fincas del Horizonte | 4 |
| S | Sierra del Faro | 5 |
| B | Brisamar | 5 |
| T | Bahía de Brisamar | 5 |
| H | Costa de los Farallones | 2 |
| MAR | Mar puro | 5 |

Cada celda tiene ID, origen, región, cobertura de contorno y estado en territorio.json. Las macrozonas no son los 20 barrios ni las 15 zonas temáticas originales. Mantener IDs de catálogos existentes.

## Corredores iniciales
| ID | Nombre | Longitud preliminar |
|---|---|---:|
| RC-01 | Carretera de la República | 3555 m |
| RC-02 | Corredor Costero Oriental | 3852 m |
| RC-03 | Camino de Lagos Altos | 3500 m |
| RC-04 | Ramal de Punta Sal | 1865 m |
| RC-05 | Circuito de Brisamar | 1178 m |
RC-01/02 unen tres nodos de legado con el pueblo (RC-03 conecta al RC-01 en Mirador de la Bruma); RC-04 nace en RC-02. RC-05 circuito local. Son polilíneas preliminares, no vías construidas. Probar rasantes, servidumbres, continuidad, radios, agua y edificios; no atravesar pista del aeropuerto. Metas 90–110 km viales y 28–35 km ciclistas, no contabilizar hasta generar. 

## Hitos y carácter
- Plaza del Viento [4550, 3650] · civico.
- Muelle de la Sal [4950, 3500] · pesca.
- Mercado de la Brisa [4700, 3710] · comercio.
- Casa de la Radio [4450, 3570] · cultura.
- Faro Mayor [5180, 3240] · mirador.
- Mirador de la Bruma [3070, 3070] · mirador.
- Reserva de Lagos Altos [1100, 3400] · naturaleza.
- Jardín del Viento [1800, 2350] · parque.
- Punta Sal [4880, 1100] · playa.
- Parador de la República [2500, 2780] · servicio.
- Estación Nueva Rotativa [3600, 1380] · cultura.
- Mercado del Horizonte [3550, 2550] · comercio.
- Mirador de los Farallones [3980, 4060] · mirador.
- Embarcadero de Punta Sal [4770, 950] · maritimo.
- Casa de la República [3250, 1500] · civico.
- Observatorio de la Bruma [2550, 3600] · cultura.
Capital: conservar barrio histórico, editorial, puerto, Neón y Malecón. Nueva Rotativa: 3–6 pisos, mercados, biblioteca y terminal. Jardines/Fincas: huertas y transición suburbana. Bruma/Lagos: reserva, miradores y bosque, sierra objetivo 180–260 m. Río Mundo: ampliar cuenca sin tapar cauces. Brisamar: pueblo compacto 1–3 plantas, mercado, radio, fonda, escuela, taller náutico y cancha. Ver desde miradores si la prueba de oclusión lo permite, LOD lejano sin simulación remota. Agua interior y relieve se diseñan en siguiente fase. 

## Costa con carácter (petición adicional)
Tres experiencias: Malecón capitalino (Art Déco tropical original, baldosas, terrazas, hoteles bajos y neón ámbar/rosa al anochecer), Punta Sal (arena clara, agua turquesa, palmeras, puestos de fruta, surf recreativo, senderos, duchas, salvavidas), Bahía de Brisamar (arena dorada, muelle de madera, pesca, pequeñas fondas y música al ocaso). Farallones: miradores seguros sin urbanizar acantilados. Ropa de playa y poses naturales apropiadas para todo público; sensualidad por luz, color, música, brisa, reflejos, diseño, no sexualización ni cámara invasiva. Oleaje y espuma con LOD; sin pintura en suelo, sin marcas. No copiar Ocean Drive ni su trazado. 

## Ejecución
O2-0 contrato y plano (esta entrega); O2-1 límites, DEM y costa, costuras, guardado; O2-2 corredores y pueblo piloto, validar grafo; O2-3 arquitectura, hitos, actividades, paisajes y audio; O2-4 agua/área seca medida, LOD, offline, navegador y Android físico. No abrir al jugador hasta superar ruta capital–Brisamar–capital con controles y GPS. 
