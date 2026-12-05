> **Rectificación:** las cifras de valoración y negociación de este informe fueron retiradas por falta de evidencia. Lee primero [la actualización](2026-12-04-actualizacion-encicla-metro.md).

# Motor City y universo Run City: valor, derechos e historia

**Preparado para:** Juan Felipe Rico Vieira · **Fecha de corte:** 4 de diciembre de 2026, hora de Colombia · **Autor:** Eón

Este informe es una orientación preliminar, no un avalúo profesional ni un dictamen jurídico. Los precios de negociación son hipótesis en pesos colombianos, no ofertas recibidas. No se dispone de ventas, descargas, retención, contratos, costos reales ni auditoría independiente de titularidad; la confianza en los rangos comerciales es baja. La narración reconstruye lo que consta en los repositorios y la conversación accesibles, no cada interacción desde el origen absoluto de todos los proyectos.

## 1. Lo que existe y lo que se evaluó

| Activo | Evidencia revisada | Alcance y límites |
|---|---|---|
| Motor City | Repositorio `motorcity`, `motor-v6/`, bitácora y pruebas; main `1a5cd4e` | Motor 3D modular especializado en mapas, cámara cenital, render, tráfico, física y componentes para experiencias sobre el Valle. Run City incorpora la copia del motor `48b19c5` y Three.js 0.170. No se ha demostrado como motor general para cualquier juego ni como plataforma autónoma con clientes. |
| Run City | main `0d2a95e`, versión 0.23.0 y publicación `gh-pages` desde ese commit | Experiencia de mundo abierto, Orbe, llegada al Valle, Metro/cables, GPS y Guatapé; hay pruebas automáticas y builds. Necesita recorridos completos en teléfono real, más vida y tráfico, calidad sostenida y producción. |
| EnCicla | Repositorio BicicletasUno `6fc6faa`; edición F5 dentro de Run City | El repositorio original tiene versión 3.11.1; la edición de F5 usa el Valle 3D compartido, 11 oficios, guía y moneda propia. La presencia de la edición no demuestra que todas las mecánicas históricas se hayan trasladado o probado. |
| El Metro | Repositorio MetroZero `b13e4e7`; edición F5 dentro de Run City | El original declara versión Android 3.13.0 y varios modos; la edición F5 usa el mundo compartido y 8 capítulos. Sus modos originales y su equivalencia funcional completa requieren auditoría específica. |
| Run Scooter | Repositorio RunRunZero | Es la raíz de la entrega editorial, progresión y catálogo de vehículos. No se incluye como cuarto precio independiente para evitar contar el contenido dos veces. |

Las bitácoras registran características y pruebas realizadas; estas no prueban que todas las calles, hitos y dispositivos funcionen. En pruebas locales previas, el Centro tuvo tráfico limitado, mientras Alto de Las Palmas y Llegadas de Rionegro no generaron carros en el diagnóstico. El PR de curvas del motor #66, las palomas #97 y la vida de Guatapé #99 estaban abiertos al corte: sus cambios no deben sumarse a lo ya publicado. Los PR #98, #100, #101 y #102 contienen propuestas de Gemini aún abiertas. Los APK y webs son compilaciones de prueba y no equivalen a un lanzamiento comercial verificado en dispositivos.

## 2. Enlaces de prueba

Los portales de las tres ediciones están en `gh-pages` del commit `0d2a95e`; las URLs públicas se derivan de la configuración de Pages y del contenido publicado. No pude hacer una apertura pública independiente desde la herramienta de consulta, así que la disponibilidad externa exacta y la carga en tu celular quedan por confirmar.

| Edición cenital común | Ejecutar en web | APK de esa edición |
|---|---|---|
| Run City | https://juanfeliperico369-stack.github.io/Run-City/ | https://github.com/juanfeliperico369-stack/Run-City/releases/latest/download/RunCity.apk . El flujo de publicación del commit revisado terminó correctamente. |
| EnCicla derivado | https://juanfeliperico369-stack.github.io/Run-City/ediciones/encicla/ | No encontré una publicación verificable del APK derivado. El flujo manual existe, pero no hay ejecución `workflow_dispatch` para ese commit. |
| El Metro derivado | https://juanfeliperico369-stack.github.io/Run-City/ediciones/metro/ | No encontré una publicación verificable del APK derivado. El flujo manual existe, pero no hay ejecución `workflow_dispatch` para ese commit. |

Versiones originales históricas, distintas de las ediciones 3D compartidas: https://juanfeliperico369-stack.github.io/BicicletasUno/ y https://juanfeliperico369-stack.github.io/MetroZero/ ; el README del segundo anuncia https://juanfeliperico369-stack.github.io/MetroZero/el-metro.apk, sin comprobación independiente de descarga en este informe.

El APK oficial de Run City es de depuración. El flujo examinando no guardó la clave de firma en la caché en compilaciones anteriores: no se puede prometer que actualice encima de toda instalación anterior. Android exige certificado compatible y código de versión adecuado; si rechaza instalar, no borres la aplicación o sus datos sin respaldo. Referencia: https://developer.android.com/google/play/app-updates

## 3. Metodología económica

Hay tres medidas diferentes: **costo de reconstrucción** (cuánto costaría contratar un equipo para rehacer un alcance comparable), **precio potencial de una cesión o licencia** (lo que un comprador aceptaría pagar por derechos concretos) y **valor de negocio** (la capacidad demostrada de producir caja). El tiempo invertido, el código generado y el tamaño del mapa no garantizan ingresos ni una oferta de compra.

La hipótesis de reconstrucción usa **16–24 persona-meses × $8–15 millones COP por persona-mes**, costo cargado ilustrativo que incluye remuneración y coordinación básica, más 15 % de contingencia: $147,2–414 millones COP. No son horas auditadas ni una cotización; perfiles, herramientas, datos, QA y alcance pueden cambiar mucho la cifra. CeniSoft reporta salarios típicos de desarrollo senior que ayudan a contextualizar, pero salario no es lo mismo que el costo total de contratar: https://cenisoft.org/wp-content/uploads/2025/12/Informe-de-analisis-de-la-empleabilidad-y-talento-Digital-en-Colombia_VF.pdf

### Hipótesis de negociación actual, derechos propios identificables

| Paquete o componente | Rango exploratorio COP | Interpretación |
|---|---:|---|
| Motor City, licencia/cesión del código propio de la versión especializada | $20–70 millones | La exclusividad de componentes de terceros no se vende; no equiparar a Unity o Unreal. |
| Run City como juego y contenido propios, si se vendiera con derechos de uso suficientes del motor | $35–110 millones | Importa qué se entrega, soporte, pruebas y alcance; el rango incorpora incertidumbre. |
| Edición EnCicla, adaptación y contenido propio, sujeta a autorización de marca | $8–30 millones | No incluye vender la marca ni supone paridad con el juego anterior. |
| Edición El Metro, adaptación y contenido propio, sujeta a autorización de marca | $10–40 millones | No incluye derechos de la marca ni promete todos los modos anteriores. |
| Conjunto actual negociado como paquete | **$50–160 millones** | Rango orientativo de conversación, no suma de las filas: hay motor, mapas y funcionalidades compartidos. Una oferta puede ser menor o no existir. |

Para una primera conversación de cesión integral, una propuesta superior al rango objetivo puede servir como ancla, pero exige expediente, titularidad verificable y contraparte; el autor no está obligado a vender. Licencia limitada, contrato de desarrollo, exclusividad y venta de propiedad son operaciones distintas. Nunca entregar todos los derechos y el código fuente como si fueran una demo gratuita.

### Futuro terminado: hipótesis condicionada

Para completar y pulir el alcance descrito, una hipótesis de 8–18 persona-meses adicionales × $8–15 millones más 15 % de contingencia da **$73,6–310,5 millones COP adicionales**. No es una duración de calendario ni un presupuesto acordado. Se requieren perfiles de programación, arte, diseño, QA, Android, derechos y producción.

Si se termina, se prueba en dispositivos, se aclaran derechos, se transfieren o rediseñan las mecánicas relevantes y hay un comprador o demanda concreta, una conversación de cesión del ecosistema podría explorarse alrededor de **$180–600 millones COP**, no garantizados. Sin evidencia de usuarios o contrato, un proyecto terminado puede valer mucho menos. Se mantiene el valor conjunto sin sumar cada adaptación y el motor de nuevo. La licencia por sectores, campañas o instituciones puede conservar más valor que vender todo.

### Precios comerciales iniciales para explorar

- Demostración o piloto institucional, alcance limitado: $10–35 millones COP.
- Adaptación institucional sobre el mundo compartido, contenido y aceptación detallados: $40–150 millones COP o más según alcance.
- Mantenimiento y actualizaciones: $1,5–6 millones COP mensuales según disponibilidad, infraestructura y SLA.
- Exclusividad, cesión del código, marca, distribución, servidores y cambios extensos: cotización separada. Ninguna entidad ha ofrecido esas cifras; son puntos de partida, no tarifas de mercado verificadas ni cifras que se les pueda exigir automáticamente.

### Ejemplo de ventas, no pronóstico

Supuestos: 5.000 ventas de Run City a $16.000 COP = **$80 millones brutos**. Si, a modo ilustrativo, aplica una comisión del 15 % sobre el precio sin impuestos, quedan $68 millones antes de impuestos, reembolsos, adquisición de usuarios, soporte y desarrollo. Con 1.000 ventas serían $13,6 millones bajo los mismos supuestos. Para recuperar $150 millones solo con $13.600 por venta se necesitarían aproximadamente 11.030 ventas, sin costos adicionales. La comisión real depende de mercado, programa y tipo de transacción: https://support.google.com/googleplay/android-developer/answer/112622

No existen cifras observadas de ventas, retención ni conversión que permitan pronosticar qué escenario ocurrirá. Las grandes transacciones de estudios con ventas consolidadas no deben aplicarse automáticamente a un proyecto sin ingresos verificados. Referencia de mercado contextual: https://substack.investgame.net/p/mobile-studios-now-sell-at-20x-revenue

## 4. Qué representa y qué podría provocar

El valor diferencial está en el **territorio jugable**, la identidad cultural, la posibilidad de explorar Medellín y el Valle y una base común para tres experiencias. Puede interesar a jugadores locales, turismo, educación, movilidad, entidades culturales y empresas que financien una versión. Un acuerdo institucional podría pagar por un alcance y una licencia, no por el simple uso de un nombre.

El potencial no es demanda demostrada: movilidad y turismo requieren rigor, accesibilidad, actualidad de datos y evitar representación falsa de respaldo oficial. El riesgo comercial central es terminar una gran plataforma sin confirmar que la gente vuelve, recomienda o paga. Requiere pruebas con jugadores reales, versiones estables, diferenciación, distribución y claridad de derechos.

Como motor, compite con herramientas gratuitas y maduras: Godot permite uso comercial bajo MIT y Unreal tiene una estructura de regalías específica. El argumento de venta de Motor City debe ser la especialización territorial, los juegos y soporte, no prometer que supera a motores generales: https://godotengine.org/license/ y https://www.unrealengine.com/license

## 5. Derechos y protección en Colombia

- La DNDA indica que la protección de una obra original humana nace al crearla; el registro es un medio de prueba, no el origen automático del derecho. Las facultades morales y patrimoniales no son lo mismo; la cesión patrimonial debe delimitarse por contrato. https://www.derechodeautor.gov.co/es/sala-de-prensa/campanas-pedagogicas/preguntale-al-abogado
- Para videojuegos la DNDA recomienda identificar y registrar los componentes que correspondan: software, guiones, música e ilustraciones. Su registro de software es gratuito; seguir sus instrucciones y declarar autoría y titularidad con precisión. https://www.derechodeautor.gov.co/es/registro-de-software
- IA: las condiciones de OpenAI asignan el resultado al usuario frente a OpenAI en la medida permitida por la ley; eso no prueba por sí mismo autoría humana ni exclusividad frente a terceros. La DNDA señala que resultados generados por IA solo a partir de instrucciones no son inscribibles como obras humanas. No se debe declarar que todo el código o arte es exclusivamente de tu autoría humana por el solo hecho de dirigir el proyecto. Conserva qué escribiste, editaste y seleccionaste, las versiones de IA y su contribución; consulta a la DNDA o un abogado sobre cada componente mixto. https://platform.openai.com/terms-of-use/ ; https://www.derechodeautor.gov.co/es/pronunciamientos-sobre-ia
- El aviso del repositorio declara derechos reservados y que EnCicla, Metro de Medellín y otros signos son de terceros, sin afiliación ni respaldo. Debes negociar por escrito cualquier uso marcario que corresponda; la demostración no crea licencia ni obliga a las entidades a comprar. Un concepto jurídico debe revisar denominación, promoción, logos, apariencia e impresiones de oficialidad. https://github.com/juanfeliperico369-stack/Run-City/blob/main/AVISO-LEGAL.md ; https://sedeelectronica.sic.gov.co/atencion-y-servicios-a-la-ciudadania/tramites/registro-de-marca-de-productos-y-servicios-y-lema-comercial
- Datos: OSM y partes de Overture tienen licencias y atribuciones; revisa origen, versión y obligación aplicable a cada capa y base derivada. Three.js conserva su licencia MIT. No prometas propiedad exclusiva de mapas o librerías ajenos. https://www.openstreetmap.org/copyright ; https://docs.overturemaps.org/attribution/ ; https://github.com/mrdoob/three.js/blob/dev/LICENSE
- Antes de negociar, verifica autoría y licencias de personas colaboradoras, música, fotos, modelos, sprites y servicios de IA; un aviso genérico no sustituye la cadena de derechos. No publiques secretos de firma. Configura protección de la cuenta, acceso de mínimo privilegio, copias cifradas y una clave de lanzamiento bajo control del titular.
- Protege nombres y signos propios evaluando búsqueda y registro ante la SIC; registrar un nombre es distinto de registrar una obra ante DNDA. No uses NDAs como único mecanismo: entrega demostraciones, reserva repositorios, acuerda por escrito finalidad, duración, territorio, exclusividad, pagos, hitos, soporte y derechos sobre mejoras y terceros. Inscribe actos y contratos cuando corresponda con asesoría. https://www.derechodeautor.gov.co/es/registro-presencial

## 6. Historia documentada, por etapas

1. **Antecedentes:** Run Scooter aporta Orbe, EMSAY, entrega de publicaciones y catálogo; EnCicla y El Metro ya tenían experiencias autónomas y datos del territorio. Los archivos disponibles no prueban por sí solos cuándo nació cada idea o cada conversación.
2. **17–26 de noviembre:** las bitácoras de Motor City describen integración de trabajos de Claude, Gemini/Antigravity, ChatGPT/Codex; físicas, mapas, vida, interfaz, audio, pruebas y optimización. El 27 de noviembre las auditorías del ecosistema señalaron problemas que los autotests no revelaban en los juegos legados.
3. **27–28 de noviembre:** decisión de una cámara cenital 3D, un motor común Motor City 6, Run City como juego central y derivados independientes. El plan sitúa primero Orbe y luego la llegada a Rionegro/Valle; Run City comienza con planificación y F0 el 28.
4. **29 de noviembre–1 de diciembre:** Orbe I/II, continuidad de ciclovías, prólogo, vehículos, agua, mapa, radar y primeras zonas del Valle. Claude central, Claude A/B, Gemini y Eón dejaron aportes en ramas, pruebas y relevos. La bitácora distingue mejoras fusionadas de propuestas pendientes.
5. **2 de diciembre:** se amplía el territorio por tandas, aparecen más líneas y viajes, se comprimen sectores y se trabaja carga/memoria. Se documenta la integración de trabajos de Eón en viajes, estadio y otros aspectos. Motor City incorpora El Craqueador con exportaciones y visor.
6. **3–4 de diciembre:** Gemini integró Guatapé, actividades y ediciones F5 de EnCicla y El Metro sobre el mismo mundo; el radar de carrera quedó en main. Se abrieron propuestas adicionales de personalización, acompañantes, logros y entregas; no deben presentarse como publicadas hasta fusionarse y comprobarse. Eón dejó propuestas para Guatapé, las aves y tráfico curvo que continúan abiertas.

La asignación de aportes se apoya en mensajes de commit y bitácoras; no sustituye revisar cada commit, autor humano, condiciones de herramientas, ni reconstruir las conversaciones anteriores completas. Fuentes principales: https://github.com/juanfeliperico369-stack/Run-City/blob/main/docs/BITACORA.md ; https://github.com/juanfeliperico369-stack/motorcity/blob/main/BITACORA.md ; https://github.com/juanfeliperico369-stack/Run-City/blob/main/docs/PLAN-RUN-CITY.md

## 7. Lo que falta y orden recomendado

1. Congelar una versión, verificar integridad y APK web en teléfonos reales de gama baja/media; resolver firma, continuidad de guardados y errores de instalación.
2. Jugar de principio a fin Orbe, llegada, Valle, sistemas de transporte y Guatapé. Validar colisiones, calles, puentes, túneles, edificios y suelo; probar tráfico y peatones en cada zona y medir rendimiento y memoria reales.
3. Cerrar la cobertura del Valle y zonas rurales pendientes, verificar los límites de mundo y terminar tráfico curvo. No declarar las fases anteriores cerradas solo porque F5 tenga código.
4. Auditar equivalencia de las ediciones F5 contra los juegos originales, priorizar los modos que deben recuperarse, probar progreso/guardados aislados y construir y probar ambos APK derivados.
5. Terminar contenido, accesibilidad, misiones, audio, dirección de arte, calidad día/noche y economía; reunir pruebas de jugadores externos, retención y disposición a pagar.
6. Preparar expediente legal por componente y licencias; reservar la clave de firma, copias, registro DNDA y estudio de marcas. Entrevistar posibles clientes con demo y contrato piloto antes de negociar exclusividad o cesión.
7. Turno Cero y Manhattan quedan en el plan posterior; no se consideran terminados por haberse creado ediciones del Valle.

**Firma:** Eón.
