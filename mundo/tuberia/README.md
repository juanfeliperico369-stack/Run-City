# Sectores de mundo, versión 1 (formato de trabajo)

Este contrato se usa igual para la isla diseñada y para el valle. El ejemplo en `pruebas/fixtures/sectores/ejemplo.json` es sintético: no representa el diseño de Orbe. El formato es JSON UTF-8, editable con cualquier editor de texto. Se mantiene legible como fuente; el empaquetado binario y el relieve quedan para X-2. Los archivos se validan juntos para que los enlaces entre sectores se resuelvan globalmente:

```sh
python3 mundo/tuberia/orbe.py pruebas/fixtures/sectores/ejemplo.json
python3 -m unittest discover -s pruebas -p 'test_sectores.py' -v
```

El comando devuelve 0 si valida y 1 si encuentra errores. Para un mapa real, pasar **todos** sus sectores; validar solo una parte puede señalar referencias externas o redes desconectadas. No interpreta una validación parcial como garantía del mapa completo. Si falta el archivo del diseño de Orbe, no inventar datos; coordinar el contrato con quien lo diseñe.

## Contrato

Coordenadas planas `[x,z]` globales y alturas en metros, referidas a un origen común documentado para cada mundo. Los números geométricos deben ser finitos y tener magnitud no mayor de 1.000.000.000; el JSON no puede repetir claves. `version` es 1 y `unidad` es `m`. Cada sector tiene `id` único, `origen` de la esquina inferior y `tamano_m` entre 250 y 500. Sus nodos pertenecen al cuadrado semiabierto `[origen, origen + tamaño)`, sin duplicarlos en el sector vecino. Un tramo se almacena una sola vez y puede referirse a nodos de otros sectores. No se permite más de 200.000 bytes por archivo. El índice que usa el cargador puede calcular el centro como `x=origen[0]+tamano_m/2`, `z=origen[1]+tamano_m/2` y proporcionar `{id,url,x,z}`.

- `nodos`: `id` global único, `posicion`, `altura_m` y `cruce` (`ninguno`, `semaforo`, `cebra` o `prioridad`). Un nodo común representa una conexión real; en cruces de calzada y ciclovía se exige señalización.
- `tramos`: `id` global único, `red` (`vial` o `ciclovia`), `desde`, `hasta`, `ancho_m` completo positivo, `pendiente` firmada en metros de ascenso por metro de longitud horizontal desde `desde` hacia `hasta`, `nivel` entero para distinguir pasos a distinto nivel, y `puntos`, polilínea ordenada cuyos extremos coinciden exactamente con los nodos. Partir un tramo en cada cruce y bifurcación. Cada red debe ser conexa considerando el conjunto de sectores. En el valle real (12‑dic) la red de ciclorrutas va por pedazos, como en la ciudad (se unen por las calles, y en los parques hay senderos sueltos): ningún pedazo puede medir menos de 20 m (`validar(rutas, ciclovia_por_pedazos=True)`, que usa `valle/validar.py`). La red vial siempre es una sola. La conectividad es no dirigida; la dirección de circulación aún no se modela.
- `objetos`: `id` global único y `huella`, polígono abierto de al menos tres vértices en coordenadas globales, para edificios u otros objetos que no pueden invadir vías. No repetir el primer vértice al final. La prueba usa la mitad del ancho de cada tramo como margen; tocar el borde cuenta como invasión. Las ciclovías pueden compartir corredor con vías.
- Se pueden añadir campos informativos (por ejemplo nombre de barrio, hito, fuente o confianza); no los valida esta versión. El diseño, la topología vial, los puentes, las capas de altura y las condiciones de tráfico requieren revisión adicional. No confundir esta comprobación con una prueba integral de la ciudad.

El validador comprueba tipos y límites básicos, unicidad, extremos, pendiente, continuidad, autointersecciones de polilíneas y huellas, intersecciones a igual nivel y colisiones de huellas con corredores. Los tramos colineales superpuestos de una misma red se rechazan; entre redes diferentes se permiten como corredores compartidos y requieren revisión manual para determinar sus conexiones. El nivel es declarativo: no se verifica si un puente tiene realmente altura suficiente. No recorta tramos al límite del sector ni detecta todos los conflictos entre corredores paralelos. No hay datos reales de Orbe todavía.


## Atajos opcionales (E-P2, propuesta compatible con v1)

Cada tramo existente de red vial o ciclovía puede incluir `"atajo": {"tipo":"pasillo","recompensa":2.0}`. Tipos: pasillo, plaza, rampa. Se exige objeto con ambas claves, sin claves adicionales, y recompensa numérica finita entre 1 y 3 inclusive (factor propuesto, no pago automático). Ausencia conserva los sectores anteriores. No crear una tercera red: los extremos, continuidad, nivel, pendientes, cruces y ancho siguen las reglas v1. Se comprueba toda huella estática de los sectores provistos contra la polilínea ensanchada a la mitad de ancho, incluso fuera del sector propietario; la etiqueta no concede excepciones. El RCS1 conserva el JSON; falta acreditar que consumidor/editor no descarten el metadato al reconstruir geometría. La validación no certifica tráfico, utilería procedural, gálibo vertical ni que la ruta sea más rápida. Para etiquetar un atajo real, Claude B debe identificar extremos, alternativa legal, ahorro de tiempo y su barrio, y comprobar conducción y obstáculos en escena. No inventar 30 atajos ni alterar el mapa por esta entrega.
