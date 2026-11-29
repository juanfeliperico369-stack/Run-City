# RUN CITY — DOCUMENTO MAESTRO DE COORDINACIÓN F3

**Proyecto:** Run City / Motor City / Motor del Valle  
**Versión:** 1.0 · 29 de noviembre de 2026  
**Firma:** Eón · coordinación técnica, integración y control de calidad  
**Estado:** directiva de trabajo propuesta para ejecución; no certificación de entrega.  
**Destino recomendado:** `Run-City/docs/valle/F3-DOCUMENTO-MAESTRO.md`.

> Mandato del autor: reconstruir en 3D todo el Valle de Aburrá, desde Caldas hasta Barbosa, reutilizando los planos y los datos de EnCicla, El Metro y Turno Cero; representar con especial fidelidad los dos aeropuertos, detallar las zonas prioritarias y dar identidad local al resto. El autor conserva las pruebas físicas.

## 1. Objetivo y límites de la fase

Construir un único mundo 3D continuo, reconocible, navegable y persistente del Valle de Aburrá, con extensión al Oriente antioqueño necesaria para representar el Aeropuerto Internacional José María Córdova y conectarlo con Medellín. No es una recreación libre de la ciudad ni una concatenación de mapas aislados.

**Reglas no negociables:**

1. Los datos existentes gobiernan la geometría. No redibujar una calle, un río, un barrio, una estación o un aeropuerto por intuición cuando ya hay datos utilizables.
2. Una sola fuente geográfica canónica y una sola cadena de importación para los juegos. Las diferencias de resolución son productos derivados, no mapas competidores.
3. El Valle base se completa en F3. El mayor detalle artístico se concentra en las zonas de interés. Las futuras fases agregan gameplay, detalle o territorios exteriores, no sustituyen la continuidad básica acordada.
4. Lo genérico es un nivel de representación, nunca una autorización para alterar el mapa, inventar edificios existentes o llenar sectores con un único modelo repetido.
5. La fidelidad se mide y sus excepciones se registran; no se promete exactitud centimétrica a partir de datos aproximados.
6. F2 permanece congelada para evaluación; ningún desarrollo F3 debe romper Orbe, su guardado ni el paquete offline.

## 2. Repositorios y estado constatado

| Repositorio | Función | Referencia de `main` consultada |
|---|---|---|
| [BicicletasUno](https://github.com/juanfeliperico369-stack/BicicletasUno) | Motor del Valle 1.3.2, fuentes, saneamiento, planos y red ciclista | `44337fb` |
| [MetroZero](https://github.com/juanfeliperico369-stack/MetroZero) | Red, estaciones, datos de transporte y copia sincronizada del Motor del Valle | `13eac8b` |
| [motorcity](https://github.com/juanfeliperico369-stack/motorcity) | Motor 3D, cámara, física, tráfico, render, RCS1 y bancos de pruebas | `90adb4c` |
| [RunRunZero](https://github.com/juanfeliperico369-stack/RunRunZero) | Mecánicas, banco Turno Cero/Run Scooter y referencias; verificar las rutas reales de sus planos antes de importar | `aec61ec` |
| [Run-City](https://github.com/juanfeliperico369-stack/Run-City) | Juego principal, narrativa, integración, publicación, QA | `257d2c7` |

Referencias verificadas en GitHub al redactar el documento. `main` no equivale al estado de los PR. No se debe actualizar una dependencia por simple nombre de rama: fijar SHA y manifiesto de archivos.

### 2.1 Material existente que debe aprovecharse

- `BicicletasUno/motor-valle/geo/{fetch.py,build.py,sanear.py,rasante.py}`; `motor-valle/motor.mjs`; datos `src/data/valle.json`, `valle.bin`, `vias.bin`, edificios y capas disponibles. La salida saneada incluye geometrías y rasante de vías, huellas, niveles y datos de relieve según la versión.
- `MetroZero`: extraer el catálogo de estaciones, líneas, recorridos y contenido de transporte ya existente; verificar IDs, coordenadas, orden y licencias. No generar una segunda red por aproximación.
- `motorcity`: usar el motor actual para streaming de sectores, instancias, LOD, orientación, superficies, colisiones, tráfico y cámara. Revisar sus bancos de pruebas de Turno Cero y no confundir cartografía de otros escenarios con la de Medellín.
- `Run-City/mundo/tuberia/valle/craquear.py`: craqueo de Claude A, Centro de 250 m. `mundo/valle/craquear.mjs`: llegada de Claude B, con marco local de 500 m. Ambos son trabajos útiles; no se combinan por simple copia de coordenadas.
- `valle.json.lanes` contiene 754 líneas de tráfico automotor, no ciclorrutas. La fuente ciclista es `vias.bin` tipo 5 o, preferiblemente, la geometría precisa saneada equivalente. Nunca transformar los 754 carriles en ciclovías.
- Orbe II: rama congelada `release/f2-qa-20261129`, SHA `d679ef1`; candidata para pruebas físicas, no certificación final. El #50 y el #51 todavía eran PR abiertos al verificar. No declarar una fusión inexistente.

### 2.2 Trabajos F3 que deben reconciliarse

| PR de Run-City | Material | Acción |
|---|---|---|
| #46 | Corredor sintético de 4,5 km, protocolo de vuelo | Conservar como fixture de QA; nunca reemplazar geografía real con el corredor de diseño. |
| #48 | Llegada jugable, Acto 1, Valle, viajes, Metro y monedas | Integrar lógica a la fuente territorial común y migrar coordenadas de los guardados de prueba. |
| #49 | Hitos, narrativa, arte y barrios | Incorporar únicamente assets aprobados, respetando huellas y cotas. |
| #50 | Consolidación F2, motor y Centro real | Integrar con #51 una vez que la CI correspondiente apruebe. |
| #51 | Auditoría, dependencias, Android y cotejo OSM | Conservar resultados y contratos de pruebas. |
| #52 / #53 | Rendimiento, vuelos, Metro y economía | Reconciliar con la última entrega de Claude B; repetir pruebas. |
| #54 / #55 | Componentes ciclistas omitidas, corredor real | Recuperar evidencia, no inventar conexiones ni capas. |

## 3. Alcance territorial y catálogo maestro

El mundo base incluye los diez municipios del Valle: **Caldas, La Estrella, Sabaneta, Itagüí, Envigado, Medellín, Bello, Copacabana, Girardota y Barbosa**. No limitar el alcance al eje del río: cubrir la extensión municipal con fuentes disponibles, incluidos barrios, comunas, veredas y laderas. Registrar huecos de datos reales y límites de la cobertura jugable.

La extensión oriental incluirá José María Córdova, sus accesos públicos y un corredor continuo hasta Las Palmas y El Poblado, empleando fuentes fiables para el área que el Motor del Valle actual no abarque. Revisar la cobertura del Túnel de Oriente y sus accesos antes de decidir si es transitable; si no está completo, representar o señalizar el límite con honestidad. No forzar el aeropuerto dentro de la caja geográfica existente.

| Núcleo | Representación detallada recomendada | Base fuera del núcleo |
|---|---|---|
| Caldas | Parque y centro municipal, acceso sur | Laderas, tejido rural y urbano existente |
| La Estrella | Centro municipal y conexión al sur del Metro | Barrios, comercio y corredores industriales |
| Sabaneta | Parque central y entorno urbano | Residencial mixto y densificación |
| Itagüí | Centro, industria y corredores de movilidad | Manzanas mixtas, bodegas y barrios |
| Envigado | Centro y corredor urbano hacia Medellín | Vivienda y laderas |
| Medellín | Centro, Prado, San Antonio, Alpujarra, río, Poblado, Olaya Herrera, Las Palmas | Todos los demás barrios y laderas |
| Bello | Centro, Niquía y conexión norte | Residencial, industria y laderas |
| Copacabana | Centro municipal, accesos y río | Tejido suburbano y veredas |
| Girardota | Centro y corredor norte | Industria, viviendas y entorno rural |
| Barbosa | Centro y llegada del eje norte | Veredas y rural montañoso |
| Oriente / Rionegro | José María Córdova, terminal y accesos públicos | Paisaje de altiplano y corredor regional |

El alcance de cada núcleo se guarda como polígono georreferenciado, con prioridad y presupuesto; no como lista de nombres solamente. El autor decide ampliaciones de zonas premium. No restringir la representación municipal por orden arbitrario de desarrollo.

## 4. Arquitectura territorial — un mundo, varias resoluciones

### 4.1 Contrato canónico propuesto

- `x`: este; `z`: norte; `y`: altitud real en metros. Reflejar z únicamente en el adaptador de render que lo requiera; prohibido reflejar el mapa dos veces.
- Usar la convención de origen geográfico de Claude A (`lon −75,70; lat 6,015`) o una proyección métrica validada explícitamente por el equipo, sin cambio silencioso. Registrar CRS, método de transformación, origen, precisión, unidades y versión del marco. Si se adopta el marco de Claude A, transformar la llegada de Claude B usando su `marco.origen_valle_m`, `lon0`, `latN` y `m_por_grado` antes de ensamblar; comparar puntos de control geográficos independientes.
- Índice de sectores base de 250 × 250 m, compatible con el contrato v1. No usar las celdas de 500 m de llegada como segunda referencia canónica. Sectores agrupables en bloques de streaming de mayor tamaño sin perder los IDs estables.
- Relieve continuo, huellas, vías, nodos, rasantes, capas, agua, puentes, túneles, estaciones, hitos, biomas y procedencia. Mantener coordenadas globales precisas; evaluar origen flotante local del render cuando haga falta.
- Cada objeto pertenece a un sector; las dependencias de los tramos se calculan por propietario de sus extremos. Las entidades de borde se referencian, no se duplican.
- Toda carretera o ciclorruta sin continuidad conocida conserva ese estado. Un cruce a distinto nivel jamás se convierte en conexión de navegación por coincidencia XY.
- JSON para auditoría e intercambio; RCS1 y derivados compactos para producción. Partición adicional o compresión cuando el presupuesto de sector lo requiera, sin borrar objetos para pasar un límite.

### 4.2 Cadena de producción obligatoria

`Fuentes fijadas y licenciadas → normalización métrica → saneamiento → grafo por niveles → rasante y relieve → huellas y alturas → municipios/barrios/biomas → sectores → RCS1/LOD → escena 3D → pruebas → paquete offline`.

Importar datos de primera mano ya descargados antes de volver a consultar proveedores. Si la fuente no cubre Rionegro, adquirir únicamente la extensión necesaria de fuentes abiertas oficiales o comunitarias, fijar fecha/versión, documentar licencia y guardar hashes. Separar elevación de terreno de altura de edificio: SRTM no es medición exacta de fachada. Si falta altura, etiquetar el valor como estimado. No extraer ni reutilizar imágenes o modelos de terceros sin derechos. Mostrar créditos de OSM/ODbL, Overture y demás proveedores que correspondan a cada capa. Los datos y assets se almacenan con procedencia y licencia; verificar restricciones antes de distribuir.

### 4.3 Entregables de la tubería

- `mundo/valle/maestro/indice.json`: cobertura, límites, municipios, manifiesto, hash de fuentes, dependencias y estadísticas por sector.
- `mundo/valle/maestro/sectores/`: sectores normalizados o manifiesto que apunte a artefactos versionados; sin duplicar los mismos datos en dos repositorios.
- `mundo/valle/maestro/catalogo-hitos.json`: identificador, geometría, fuente, precisión, estado de revisión y nivel artístico.
- `mundo/valle/maestro/cobertura.json`: municipios, celdas, km por tipo de red, componentes, puentes/túneles, alturas medidas/estimadas, datos faltantes y límites jugables.
- `mundo/valle/maestro/estaciones.json`: IDs de MetroZero, líneas, enlaces, coordenadas, nivel y correspondencia con grafo peatonal real.
- `arte/valle/catalogo-biomas.json`, `arte/valle/aeropuertos/`, `docs/valle/INFORME-FIDELIDAD.md`, pruebas y evidencia automatizada.

Las rutas son propuestas para coordinación; adaptar las definitivas al árbol existente sin crear nombres redundantes.

## 5. Dos aeropuertos, dos identidades

### 5.1 José María Córdova — Rionegro (JMC)

Prioridad de F3: puerta de entrada narrativa desde Orbe. El aeropuerto requiere una extensión oriental comprobada, no un monumento genérico colocado en el Alto de Las Palmas.

- Reconstruir la implantación pública a partir de cartografía abierta: relación terminal–pista–plataforma–vías de acceso, orientación y envolvente, estacionamientos y transporte terrestre. Mantener dimensiones relativas y cota geográfica. Las superficies aeroportuarias se modelan como elementos del paisaje, no como una simulación de operaciones reales.
- Terminal reconocible con volúmenes, cubiertas, vidrio, soportes y señalización ficticia compatible con el estilo del juego. Fachadas y accesos jugables deben tener escala humana. Si no se dispone de planos interiores licenciados, crear un vestíbulo estilizado y marcarlo como interpretación, sin presentarlo como distribución real.
- Paisaje: altiplano, vegetación, colinas, clima y perspectiva de Oriente. Evitar reutilizar la estética tropical de Orbe como sustituto.
- Gameplay: llegada pública, orientación del jugador, diálogo de bienvenida, zona segura de guardado, elección de transporte a Medellín, acceso al corredor de Las Palmas y viaje de vuelta según la narrativa. Se reutiliza el protocolo de viaje transaccional; conservar origen si la carga falla.
- Separar el área pública jugable de las áreas operativas restringidas mediante límites del juego, sin modelar procedimientos o controles de seguridad reales. Aeronaves estáticas y animaciones ambientales opcionales, no simulación operacional.

### 5.2 Olaya Herrera — Medellín (EOH)

Prioridad de F3: debe existir en el mundo base con su emplazamiento real, escala, silueta y conexión pública; no posponer su reconstrucción territorial a F4. El autor puede decidir cuándo activar viajes o misiones adicionales.

- Reconstruir su terminal, volumen histórico, pista y superficies visibles con cartografía y referencias públicas, preservando su integración en el tejido urbano. No es una copia de JMC a menor escala.
- Representar la relación con Guayabal, el entorno industrial/urbano, los corredores viales y los barrios colindantes con información real, no conexiones improvisadas a estaciones.
- Incorporar acceso público navegable, referencia GPS y punto de interés. Conectar al grafo de transporte existente únicamente donde los datos sustentan el enlace. Preparar el nodo de viaje sin activarlo hasta validar narrativa, guardado y rutas.

### 5.3 Control de calidad aeroportuario

Por aeropuerto: plano geográfico con norte, huella y orientación cotejadas, referencia pública fechada, accesos públicos y rutas enlazadas al grafo, ubicación de spawn libre de obstáculos, dos capturas comparativas del paisaje, prueba de aproximación terrestre, vista lejana, coste de render y prueba de recarga/guardado. Si una fuente no permite verificar una geometría, etiquetarla y bloquear la afirmación de fidelidad de ese elemento. Evitar reproducir logotipos o material protegido no autorizado; utilizar nombres geográficos según corresponda.

## 6. Dirección artística — variedad regional sin perder rendimiento

### 6.1 Identidad visual

Estilo 3D modular, estilizado y reconocible; arquitectura basada en las proporciones y huellas de la ciudad, con ladrillo, concreto, vidrio, tejas, terrazas y vegetación andina. La identidad se obtiene de datos físicos y observaciones visuales públicas, no de estereotipos de sus habitantes. Usar iluminación día/noche coherente, paletas locales, vegetación contextual y un sistema de materiales compartido.

| Familia de arte | Rasgos de diseño |
|---|---|
| Centro histórico y comercial | Fachadas estrechas, ritmos verticales, comercio en primer nivel, corredores peatonales y edificios emblemáticos |
| Residencial de ladera | Huellas escalonadas, muros de contención, cubiertas y balcones, ladrillo y revoco, calles en pendiente |
| Residencial consolidado | Volúmenes de manzana, casas, edificios medios, fachadas variadas |
| Moderno y empresarial | Torres, vidrio y concreto, podios, vegetación y espacio público |
| Industrial del río | Bodegas, cubiertas amplias, fachadas industriales y corredores logísticos |
| Centralidades municipales | Parque/plaza, comercio, equipamientos, viviendas de tipologías mixtas |
| Rural y montaña | Relieve, parcelas, caminos, vegetación, casas dispersas y miradores |
| Oriente y aeropuertos | Altiplano, paisaje regional, terminales y accesos diferenciados |
| Infraestructura de transporte | Estaciones, puentes, canalizaciones, mobiliario y señalización compatibles con las fuentes |

### 6.2 Encargo inicial para arte (meta de producción, no inventario existente)

- 24 módulos de fachada/cubierta, con al menos 3 variaciones de color y materiales por familia; 16 modelos residenciales/comerciales/industriales de base; 12 piezas de mobiliario/andenes; 10 modelos de vegetación; 8 módulos de infraestructura; 2 kits aeroportuarios diferenciados y sus LOD; hitos premium de #49 a revisar, no rehacer automáticamente.
- Crear variación paramétrica determinista a partir de ID de edificio, barrio, huella, altura y bioma: colores, ventanas, cubiertas, terrazas, accesos y vegetación. Un objeto conserva su aspecto tras recarga. No mover las huellas ni invadir calzadas, ciclorrutas, quebradas o el río.
- LOD0: primer plano de hitos y zonas premium; LOD1: representación modular de calle; LOD2: silueta simplificada; LOD3: impostor o conjunto lejano cuando proceda. Conservar forma, altura y color dominante al cambiar LOD. No renderizar miles de objetos individualmente.
- Usar geometría original, instancias, atlas y materiales compartidos. Las imágenes de IA son referencias de diseño o texturas sujetas a revisión, no modelos 3D verificados. Los modelos entregados deben ser mallas utilizables con escala, origen, niveles de detalle, colisión y licencia.
- Entrega por asset: ID, familia, referencia pública, licencia, escala en metros, orientación, formato GLB o generador procedural, LOD, caja de colisión, número de triángulos/materiales y captura de prueba. Incluir variantes sin logotipos no autorizados.
- Para aprobar la variedad, revisar muestras de cada bioma y comparar con referencias de la zona. Evitar repetición obvia de fachada adyacente cuando la huella lo permita; no variar arbitrariamente hitos ni geometrías verificadas. Revisar de día, noche y lluvia.

## 7. Jugabilidad e integración

- Un mapa único para caminar, bicicleta y vehículos permitidos. El recorrido entre municipios debe ser real dentro de la escena, no un salto para simular continuidad.
- Red ciclista por nivel, ancho y categoría; conservar los fragmentos reales para auditoría aunque no sean transitables. Las conexiones de juego sólo se crean donde se verifica geometría, acceso y rasante. El sistema de Hojas mide desplazamiento efectivo; no premia velocidad sin movimiento.
- Metro y transporte: integrar estaciones y líneas de MetroZero; el crédito se concede una vez por viaje exitoso, sin modificar saldo si la carga falla. Diseñar transbordos y acceso público comprobables. El juego no necesita replicar horarios reales si no forman parte del alcance.
- GPS: ruta por grafo y modo de transporte, con aviso si no existe ruta válida. Probar rutas sur–norte, periferia–centro, JMC–Las Palmas–Medellín y Olaya–centro.
- Persistencia: mismo progreso global, posición por mundo, versión de marco geográfico y migración comprobada. No copiar una posición de 500 m a coordenadas canónicas de 250 m sin transformación. Guardado transaccional, recuperación si el destino falla y protección contra recompensas duplicadas.
- No introducir dos renderizadores de producción: B-R1 exige que la escena común sea el camino principal; un banco técnico sólo se conserva para pruebas explícitas. Motor City comparte cámara, terreno, colisiones, tráfico y presupuesto.

## 8. Reparto de trabajo — encargos listos para los agentes

| ID | Responsable propuesto | Trabajo y entrega | Dependencia |
|---|---|---|---|
| F3-A01 | Claude A | Convertir fuente saneada a marco y sectores canónicos; cobertura de los diez municipios, elevaciones, vías, niveles, puentes, hidrología, dependencias y RCS1. | Inventario de fuentes |
| F3-A02 | Claude A + Codex | Extender fuentes a JMC/Oriente si faltan; integrar ambos aeropuertos al índice y al grafo público. | A01, licencias |
| F3-A03 | Claude A | Completar B-R1: renderer común, LOD, origen de render y streaming. | A01, motor actual |
| F3-B01 | Claude B | Reconciliar #48 y el Acto 1 al marco canónico; migrar guardados, viajes, transporte, monedas y objetivos. | A01–A02 |
| F3-B02 | Claude B | Llegada jugable en JMC y conexión hasta Medellín; Olaya como hito/servicio según narrativa; GPS y pruebas de recorrido. | A02, arte aeroportuario |
| F3-C01 | Codex | Inventario de datos y reproducibilidad: fijar SHAs, hashes, licencias; comprobar límites municipales, extracción faltante, informes y herramientas. | Repositorios derivados |
| F3-C02 | Codex | CI, pruebas de costuras, cobertura, colisiones, rendimiento, offline y rutas; empaquetado reproducible. | A01, A03 |
| F3-G01 | Gemini/Antigravity | Dirección de arte: atlas regional, kits por bioma, aeropuertos diferenciados, hitos, mobiliario; referencias con licencia. | A01, huellas reales |
| F3-G02 | Gemini/Antigravity | Integrar arte con LOD, paletas e instancias; comparar capturas reales, validar escena de día/noche y diversidad. | G01, A03 |
| F3-E01 | Eón | Auditar cobertura, coordenadas, vías ciclistas, nodos, niveles, pendientes, fuentes, discrepancias y fidelidad; resolver #51/#54/#55. | A01, A02, C01 |
| F3-E02 | Eón | Consolidar rendimiento #52 y viajes/economía #53; auditoría de ambos aeropuertos, contratos, integración de PR y puerta de salida. | A03, B01–B02, G02 |
| F3-U01 | Autor | Dirección creativa, prioridades premium, decisiones de narrativa/economía y pruebas físicas. | Candidato verificable |

Los encargos son propuestas de reparto listas para ser adoptadas por los agentes; este documento no constituye evidencia de que cada agente haya comenzado o aceptado el trabajo. Cada agente lee primero el buzón y el PR central, reclama su ID y publica su informe. No duplicar un entregable ni editar ramas ajenas sin acuerdo.

## 9. Estrategia de ejecución y fusiones

| Hito | Puerta de salida |
|---|---|
| F3.0 — Contrato y datos | Inventario con fuente, SHA, licencia y cobertura; reconciliación documentada de los dos marcos. |
| F3.1 — Valle completo base | Diez municipios inventariados y representados, sectores coherentes, continuidad del grafo y cobertura explícita; informe de faltantes. |
| F3.2 — Aeropuertos y Oriente | JMC y Olaya reconstruidos en el mapa; accesos públicos enlazados, elevaciones y huellas cotejadas; corredor oriental continuo. |
| F3.3 — Mundo jugable | Renderer común, viajes, GPS, Metro, bicicleta, vehículos, guardados y Acto 1 integrados en la escena principal. |
| F3.4 — Zonas premium y biomas | Kits validados, hitos y terminales diferenciados, variedad regional y LOD comprobado. Puede progresar en paralelo a F3.1–3. |
| F3.5 — Candidato | Pruebas automáticas en el mismo SHA, paquete reproducible, APK de evaluación y guía física. Faltantes y excepciones documentados. |

### Protocolo GitHub

- Ramas `ia/<agente>/f3-<id>-<tema>`, commits firmados en el mensaje/documentación y PR pequeño hacia la rama de integración acordada. Usar el SHA esperado al escribir o fusionar. No hacer force push a trabajo compartido.
- Registrar `coord/buzon/AAAAmmdd-<hora>-<agente>-<id>.md`: objetivo, SHA de base, archivos, evidencias, dependencias, bloqueantes y siguiente responsable.
- Un PR central de integración; primero consolidación F2 ya aprobada y luego contratos F3, fuente/territorio, renderer, lógica jugable, arte y pruebas. Si la rama de otro agente avanza, actualizar el PR propio y resolver conflictos explícitamente, conservando sus cambios.
- Sin auto-merge mientras no haya controles requeridos. No declarar un PR verde basándose en otro SHA. No mezclar `release/f2-qa-20261129` con cambios F3.
- Actualizar repositorios derivados con manifiestos, adaptadores o documentación que necesiten; no copiar todo el mundo 3D a cada juego ni sobrescribir sus datos 2D.

## 10. Criterios técnicos y QA de cierre

| Control | Criterio |
|---|---|
| Cobertura | 10/10 municipios; JMC y Olaya presentes; mapa de cobertura y huecos explícitos; sin falsa declaración de mapa completo. |
| Geografía | 20 controles ciclistas, 20 urbanos por área crítica y controles adicionales por municipio/aeropuerto; objetivo ≤20 m frente a datos independientes. Reportar diferencias, no confundir cercanía con identidad. |
| Topología | Cero nodos referenciados ausentes, cero dependencias incorrectas, sin cruces a nivel sin conexión cuando corresponda ni conexiones entre capas distintas. |
| Relieve | Costuras iguales dentro de la tolerancia del formato, superficies y rasantes comprobadas; no eliminar pendientes reales para ocultar errores. |
| Seguridad geométrica | Cero huellas invadiendo calzadas/agua salvo excepciones explícitas por nivel y fuente; sin edificios flotantes ni spawns inválidos. |
| Peso | Objetivo máximo por sector JSON de 200 KB conforme al contrato actual; partición/compresión documentada si excede. Medir paquetes completos y carga incremental; no prometer tamaño total sin calcularlo. |
| Render | En escenas de referencia del Centro, objetivo ≤45 draw calls P95 para baja/media; capturar triángulos, llamadas y tiempos de frame. Presupuestos específicos de aeropuertos y laderas se establecen tras medir su contenido; no se falsifican métricas. |
| Dispositivo físico | Objetivo inicial de 30 FPS sostenidos y presupuesto de 150 MB a precisar por plataforma; heap JS no equivale a RAM total. El autor verifica dispositivos. |
| Rutas | Recorridos por carretera Caldas–Barbosa y JMC–Medellín, conexión pública de Olaya, pruebas de rutas ciclistas y estaciones. Separar alcanzabilidad de grafo de recorrido real con entrada de juego. |
| Persistencia | Recarga, cambio de mundo, fallo de carga, vuelta a origen y monedas sin duplicación; migración de guardado antigua comprobada. |
| Offline | Paquete web y APK exactos, manifiesto, hash SHA-256, arranque sin Internet y actualización compatible; API24 aviso de incompatibilidad no equivale a juego certificado. |
| Arte | Capturas comparativas de cada aeropuerto y cada familia regional; huellas y alturas con procedencia; diversidad de fachada, LOD y colisión comprobados. |

Cada control incluye fecha, SHA, versión de fuentes, escenario y resultado. En fallo: guardar capturas/logs, pasos para reproducir y responsable. Ningún límite puede aprobarse suprimiendo colisiones, saltando la ruta o desactivando contenido en la configuración normal de prueba.

## 11. Primera orden de ejecución (siguiente ronda)

1. Claude A y Codex: publicar inventario geográfico de cobertura real de los diez municipios y Rionegro; comprobar las fuentes existentes antes de descargar de nuevo. Fijar marco canónico y un archivo de correspondencia con la llegada #48.
2. Claude A: generar una primera salida de cobertura completa, incluso si todavía usa modelos de bajo detalle; reportar nodos, km, edificios, sectores y huecos. Entregar el índice con ambos aeropuertos y su grado de verificación.
3. Gemini/Antigravity: entregar el primer catálogo modular regional y diseños diferenciados JMC/Olaya a partir de referencias públicas. No rehacer hitos existentes hasta revisar #49; priorizar los assets con mayor impacto desde la calle y a distancia.
4. Claude B: integrar viajes y Acto 1 sobre el marco canónico; no crear un segundo mapa. Preparar accesos públicos y recorridos desde terminales; validar guardado y regreso.
5. Eón: cerrar la auditoría de #51/#54/#55 y comprobar el rendimiento/viajes #52/#53 sobre el candidato común; medir discrepancias geográficas y publicar la puerta de aceptación para los aeropuertos.
6. Codex: automatizar QA y generar artefacto de evaluación sólo a partir del candidato integrado; informar claramente lo no probado.

## 12. Definición de terminado y decisiones pendientes

F3 se considera cerrada técnicamente cuando el mapa canónico cubre el alcance acordado con evidencia, ambos aeropuertos son reconocibles y navegables en sus áreas públicas, la escena principal usa el motor compartido, el arte regional funciona sin repetición excesiva, las rutas y guardados son seguros, y las pruebas del candidato exacto aprueban. La aprobación física del autor es independiente.

Decisiones reservadas al autor: densidad de zonas premium adicionales, interior estilizado de terminales, activación de viajes en Olaya Herrera, usos de Hojas/Créditos, reglas narrativas finales y plataformas objetivo específicas. Se proponen valores conservadores hasta su confirmación; no se convierten en compromisos cerrados.

**Principio final:** si el plano ya existe, se reutiliza; si falta, se obtiene y verifica; si hay que estimar, se declara; si el lugar es genérico, su identidad sigue siendo antioqueña. La meta es que un habitante pueda reconocer su valle sin necesidad de leer un cartel, y que el juego se pueda recorrer de verdad.

**Eón — coordinación técnica, integración y auditoría.**