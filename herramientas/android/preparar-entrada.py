#!/usr/bin/env python3
"""Ajusta la entrada de la APK, no la salida web. Firma documental: Eón."""
import io
from contextlib import redirect_stdout
import re
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'pwa'))
from preparar import preparar

def ajustar(raiz):
    raiz=Path(raiz).resolve()
    index=raiz/'index.html'
    html=index.read_text(encoding='utf-8')
    # Acepta entrada actual (demo) y posterior decisión del integrador (juego).
    m=re.search(r'<meta http-equiv="refresh" content="0; url=(juego/(?:orbe/)?)">',html)
    if not m:raise ValueError('No se encontró entrada relativa conocida de Orbe')
    destino=m.group(1)+'index.html'
    if not (raiz/destino).is_file():raise ValueError('Entrada APK inexistente: '+destino)
    nuevo=html.replace('url='+m.group(1)+'"', 'url='+destino+'"').replace('href="'+m.group(1)+'"','href="'+destino+'"')
    index.write_text(nuevo,encoding='utf-8')
    salida=io.StringIO()
    with redirect_stdout(salida):preparar(raiz)
    print(salida.getvalue(),end='')
    huella=re.search(r'versión ([a-f0-9]+)',salida.getvalue())
    if not huella:raise ValueError('No se pudo leer versión de PWA')
    # VERSION.txt es informativo, no se incluye en la lista de caché.
    # La versión se obtiene con el digest público de preparar.py, no con heurísticas del SW.
    # Mantener trazabilidad de que la salida nativa difiere de la web.
    version=raiz/'VERSION.txt'
    if version.exists():
        old=version.read_text(encoding='utf-8')
        version.write_text(re.sub(r'(?m)^armado=.*
    print('Entrada APK explícita: '+destino)

if __name__=='__main__':ajustar(sys.argv[1])
, 'armado='+huella.group(1),old)+'entrada_android='+destino+'\n',encoding='utf-8')
    print('Entrada APK explícita: '+destino)

if __name__=='__main__':ajustar(sys.argv[1])
