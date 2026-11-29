# Orbe II · paso a candidato de publicación
Firma documental: Eón. Pedido del autor: dejar de tratar la ampliación como prototipo y apoyar a Claude B. Partimos de c05b92e, que incorpora su mundo reproducible; no alteramos geometría, trama ni copia motor/.
- El armador copia los 94 sectores y el índice de Orbe II, verifica rutas, ausencia y presupuesto de 200000 B; incorpora sólo datos generados. El paquete abre Orbe II por defecto mediante meta, incluida PWA/APK si usan este mismo armador. El repositorio sin armar conserva selección explícita para que el desarrollo y las pruebas históricas sean comparables. ?mundo=orbe permite regreso a la isla histórica, con ranura independiente. No cambia automáticamente al mundo antiguo si falla un paquete de Orbe II.
- GET de índice en vez de HEAD (el service worker sólo responde GET); la caché existente incluye mundo/ automáticamente. El límite global de 30MB y 1000 archivos no se altera. Se prueba precaché de cada sector, arranque por raíz sin red y movimiento en Brisamar con guardado sembrado, no se presenta como viaje desde capital. Conserva prueba de actualización y caché aislada.
- Guardado: campos prologoVisto, prologo y racha estaban ausentes de BASE y se perdían en mezclar. Se conservan, prueba migración, progreso y aislamiento. No se sobreescribe la ranura histórica ni se reconcilian dos partidas distintas automáticamente.
- Nueva CI de paquete con artefacto sólo si pasan pruebas; recorrido largo capital–pueblo ida/vuelta disponible vía workflow_dispatch, no se declara aprobado. No publicar main ni activar una distribución hasta revisión central, CI verde, viaje largo y Android físico. B-R1 (mundo único del motor), GPS adaptado, actividades del pueblo, calidad y Android siguen pendientes. El paso a producción es concreto pero no certifica lanzamiento definitivo.

CI inicial 46234085799: prueba de migración aprobada; paquete falló en validación de extensión por escape duplicado de punto. Se corrige con clase [.] literal, sin quitar validación. Nueva CI pendiente.


Paquete 42db7a8: dos jobs offline aprobados. Se añade GPS del #32 adaptado a los límites de Orbe II; ver ORBE-II-GPS-EON.md.
