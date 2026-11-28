#!/usr/bin/env bash
set -euo pipefail
motor="${1:?ruta al checkout de motorcity}"
salida="${2:?ruta nueva de salida}"
test ! -e "$salida"
mkdir -p "$salida/motor-v6/datos" "$salida/js/vendor"
cp -r "$motor/motor-v6/src" "$salida/motor-v6/src"
cp "$motor/motor-v6/orbe.html" "$salida/motor-v6/orbe.html"
cp "$motor/js/vendor/three-0.170.0.module.min.js" "$salida/js/vendor/"
python3 mundo/tuberia/empaquetar.py mundo/orbe "$salida/motor-v6/datos/orbe" --exigir-relieve
cat > "$salida/index.html" <<'EOF'
<!doctype html><html lang="es-CO"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Run City</title><meta http-equiv="refresh" content="0; url=motor-v6/orbe.html"><a href="motor-v6/orbe.html">Entrar a Orbe</a></html>
EOF
cat > "$salida/iniciar.py" <<'EOF'
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from functools import partial
import webbrowser
raiz = Path(__file__).resolve().parent
with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(raiz))) as servidor:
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
y abre http://localhost:8080/
No requiere descargar recursos externos al iniciar. No abrir index.html
con file://: el navegador requiere HTTP para módulos y Workers.
Controles: W / flecha arriba para avanzar, A/D para girar, S/espacio para
frenar, V para cambiar bicicleta/a pie/correr, P para pausa. En móvil
hay botones de control. No es la APK ni la isla terminada: faltan arte,
puentes físicos, tráfico, historia, 14 vehículos restantes y modo carrera.
EOF
printf 'motorcity=%s\nRun-City=%s\n' "$(git -C "$motor" rev-parse HEAD)" "$(git rev-parse HEAD)" > "$salida/VERSION.txt"
