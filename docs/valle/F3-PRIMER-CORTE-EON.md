# F3 · primer corte técnico — Eón
Autorización del titular: iniciar F3 mientras se estabiliza F2. Rama independiente de main, no sustituye ni fusiona #42/#45. El motor consolidado #57 está en main. 
## Entrega
- Generador determinista del corredor de diseño, 4.5 km y 290 m de descenso relativo, 91 nodos, vía y ciclovía lateral, relieve continuo y dependencias sectoriales v1. La geometría es **sintética**, no es un levantamiento de Las Palmas. Se conserva el perfil de la ficha R13 (salida -3%, resto -5.5%, -8%, -7.23%). La trayectoria tiene curvas suaves; no se simula peralte aún. 
- `juego/src/viaje-valle.js`: protocolo transaccional de vuelo, aeropuerto a 30 m, prólogo terminado, regreso sólo tras Acto 1; progreso y estrellas se quedan en Orbe y tres monedas globales. No conectado aún a UI, persistencia ni escenas; los adaptadores deben confirmar que el destino está cargado. Pruebas de cancelación, saldo y repetición.
- CI genera artefacto de sectores con el validador v1; el paquete de producción no incluye todavía F3.
## Relevos propuestos (sin asignar trabajo remoto)
Claude A: importar sectores con motor único, conservar x este/z norte, usar rasante y streaming, validar con RCS1; no tocar el generador de diseño sin acordar contrato.
Claude B: usar protocolo de viaje, conectar pantalla de vuelo y acto 1 con guardado transaccional y retorno, sin quitar Orbe del paquete.
Codex: adquirir trazado vial y DEM reales, cotejar licencias de cada capa; GeoMedellín https://www.medellin.gov.co/geomedellin y el IGAC https://www.igac.gov.co/datos-abiertos/datos-abiertos-geoespaciales son entradas oficiales, no evidencia de licencia para capas específicas. OSM/ODbL, registrar atribución y fecha de extracción; no importar datos personales. Reemplazar sólo tras medir longitud, origen/proyección, cotas y diferencias frente al diseño condensado. 
Antigravity: arte y narrativa de terminal/miradores, validar escala y siluetas; #45 sigue F2, no duplicar interfaces.
Eón: contratos, integración, auditoría de coordenadas/pendientes/monedas y aceptación. 
F2: #45 corrige portada y GPS; sus pruebas de Android 24 y viaje al muelle fallaron (x~4640,z~3620); #42 A-P8 falla al entrar a Carrera de banco. Investigar bloqueo de tráfico y rutas tras cambio ciclista, no deshabilitar colisiones para aprobar. F3 no es excusa para ocultar esos fallos. 

## Corrección del contrato v1
CI inicial confirmó los ensayos JS, pero rechazó los nodos compartidos vial/ciclo sin prioridad explícita. Se marca prioridad en cada nodo de la red compartida, de acuerdo con el validador de sectores. Son juntas de datos cada 50 m, no una orden de colocar 91 señales físicas ni de fabricar cruces reales. La semántica visual definitiva se fijará al importar el trazado medido.

## Entrega al motor
La CI de 5081b46 aprobó los 22 sectores y el contrato de vuelos (run 46276531848). Ahora se agrega empaquetado RCS1 mediante la herramienta oficial, comprobación de costuras de relieve y roundtrip. El artefacto binario es para el banco del motor, no un mapa real ni una versión jugable certificada.
