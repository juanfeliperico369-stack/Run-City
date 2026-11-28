#!/usr/bin/env bash
set -euo pipefail
motor="${1:?ruta al checkout de motorcity}"
salida="${2:?ruta nueva de salida}"
test ! -e "$salida"
mkdir -p "$salida/motor-v6/datos" "$salida/js/vendor"
cp -r "$motor/motor-v6/src" "$salida/motor-v6/src"
cp "$motor/motor-v6/orbe.html" "$salida/motor-v6/orbe.html"
cp "$motor/js/vendor/three-0.170.0.module.min.js" "$salida/js/vendor/"
temporal="$(mktemp -d)"
trap 'rm -rf "$temporal"' EXIT
python3 mundo/tuberia/preparar-escena-orbe.py mundo/orbe "$temporal/escena" docs/orbe/ambiente-v1.json
python3 mundo/tuberia/empaquetar.py "$temporal/escena" "$salida/motor-v6/datos/orbe" --exigir-relieve
cp docs/orbe/ambiente-v1.json "$salida/motor-v6/datos/orbe/ambiente.json"
cp docs/arte/paletas-run-city.json "$salida/motor-v6/datos/orbe/paletas.json"
python3 - "$salida/motor-v6/datos/orbe" <<'PY'
import json, sys
from pathlib import Path
p = Path(sys.argv[1])
idx = json.loads((p / 'indice.json').read_text())
red = []
for c in idx['sectores']:
    s = json.loads((p / c['url']).read_text())
    red.append({'nodos': s['nodos'], 'tramos': s['tramos']})
(p / 'red-ciclo.json').write_text(json.dumps(red, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
PY
cat > "$salida/index.html" <<'EOF'
<!doctype html><html lang="es-CO" data-entrada-orbe="si"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="theme-color" content="#102b3b"><link rel="manifest" href="manifest.webmanifest"><title>Run City</title><a href="motor-v6/orbe.html">Entrar a Orbe</a><script src="pwa-iniciar.js"></script></html>
EOF
cat > "$salida/iniciar.py" <<'EOF'
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from functools import partial
import webbrowser
raiz = Path(__file__).resolve().parent
with ThreadingHTTPServer(("127.0.0.1", 8765), partial(SimpleHTTPRequestHandler, directory=str(raiz))) as servidor:
    url = f"http://127.0.0.1:{servidor.server_port}/"
    print("Run City:", url, "\nCtrl+C para cerrar.")
    webbrowser.open(url)
    servidor.serve_forever()
EOF
cat > "$salida/LEEME.txt" <<'EOF'
RUN CITY — ORBE
Primera integración web del motor y la cartografía de diseño G-0.
Descomprime el paquete completo. Con Python 3 instalado, ejecuta:
  python iniciar.py
o:
  python -m http.server 8080
y abre http://localhost:8080/ (usa siempre el mismo origen para conservar guardados).
Para instalar y jugar sin conexión, usa HTTPS o localhost; completa la primera
visita con conexión y espera a que termine de cargar el mundo.
Para actualizar, cierra todas las pestañas de Orbe y abre de nuevo con conexión.
No requiere descargar recursos externos al iniciar. No abrir index.html
con file://: el navegador requiere HTTP para módulos y Workers.
Controles: W / flecha arriba para avanzar, A/D para girar, S/espacio para
frenar, V para cambiar bicicleta/a pie/correr, P para pausa. R entra/sale
de carrera cuando estás sobre una ciclovía. A/D ajustan el carril;
1–9 eligen desvío anunciado. En móvil
hay palanca virtual y alternativa de flechas en Opciones. No es la APK ni la isla terminada: faltan arte,
tráfico real, historia, arte final y mecánicas avanzadas de carrera. Río, costa,
puente y edificios genéricos incorporados.
Garaje: 17 vehículos originales y correr a pie. J activa el impulso del jetpack.
Opciones: guardar, sonido y zoom; arrastra sobre el mundo para girar cámara.
EOF
printf 'motorcity=%s\nRun-City=%s\n' "$(git -C "$motor" rev-parse HEAD)" "$(git rev-parse HEAD)" > "$salida/VERSION.txt"

# Añadir PWA solo a la copia del paquete; el motor exportado no se modifica.
python3 - "$salida/motor-v6/orbe.html" <<'PY_ORBE'
import sys
from pathlib import Path
p = Path(sys.argv[1])
s = p.read_text(encoding='utf-8')
if '</head>' not in s or '</body>' not in s:
    raise SystemExit('El HTML de Orbe no tiene las etiquetas esperadas')
s = s.replace('</head>', '<link rel="manifest" href="../manifest.webmanifest"><meta name="theme-color" content="#102b3b"></head>', 1)
s = s.replace('</body>', '<script src="../pwa-iniciar.js"></script></body>', 1)
p.write_text(s, encoding='utf-8')
PY_ORBE
python3 herramientas/pwa/preparar.py "$salida"
