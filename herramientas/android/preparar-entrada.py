#!/usr/bin/env python3
"""Entrada explícita de APK; no altera la salida web. Firma documental: Eón."""
import io
from contextlib import redirect_stdout
import re
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'pwa'))
from preparar import preparar

EDICIONES_APK = {
    'encicla': 'EnCicla · Valle de Aburrá',
    'metro': 'El Metro · Valle de Aburrá',
}

# (15-dic) la segunda versión del juego (juego/src/variante.js): su APK entra a juego/directo.html, que arma construir-orbe.mjs
VARIANTES_APK = {
    'directo': ('juego/directo.html', 'Run City Directo'),
}

def dirigir(html, desde, destino):
    """Todas las formas de entrar (el salto con JavaScript, el de respaldo y el enlace) van al archivo exacto. Dentro del APK, una
    carpeta sin index.html devuelve la entrada de la raíz: si queda un salto a «juego/», se repite sin fin (29-dic, lo cazó el emulador)."""
    for a,b in (('url=%s"','url=%s"'),('href="%s"','href="%s"'),("location.replace('%s'","location.replace('%s'")):
        html=html.replace(a%desde,b%destino)
    if re.search(r"location\.replace\('[^']*/'",html):
        raise ValueError('Quedó un salto a una carpeta: en el APK se repite sin fin')
    return html

def ajustar(raiz, edicion=None, variante=None):
    raiz=Path(raiz).resolve()
    index=raiz/'index.html'
    html=index.read_text(encoding='utf-8')
    m=re.search(r'<meta http-equiv="refresh" content="0; url=(juego/(?:orbe/)?)">',html)
    if not m:
        raise ValueError('No se encontró entrada relativa conocida de Orbe')
    if edicion:
        if edicion not in EDICIONES_APK:
            raise ValueError('Edición APK desconocida: '+edicion)
        if not (raiz/'ediciones'/edicion/'index.html').is_file():
            raise ValueError('Portal de edición inexistente: ediciones/'+edicion+'/index.html')
        # (9-dic) la edición 3D es el juego original entero con el puente al valle (ediciones/<id>/index.html, § 3.8 del pedido
        # del autor del 7-dic): la APK entra directo a ella, no a Run City con otra piel
        destino=f'ediciones/{edicion}/index.html'
        nuevo=dirigir(html,m.group(1),destino)
        nuevo=re.sub(r'<title>[^<]*</title>', f'<title>{EDICIONES_APK[edicion]}</title>', nuevo, count=1)
    elif variante:
        if variante not in VARIANTES_APK:
            raise ValueError('Variante APK desconocida: '+variante)
        destino,titulo=VARIANTES_APK[variante]
        if not (raiz/destino).is_file():
            raise ValueError('Entrada APK inexistente: '+destino)
        nuevo=dirigir(html,m.group(1),destino)
        nuevo=re.sub(r'<title>[^<]*</title>', f'<title>{titulo}</title>', nuevo, count=1)
    else:
        destino=m.group(1)+'index.html'
        if not (raiz/destino).is_file():
            raise ValueError('Entrada APK inexistente: '+destino)
        nuevo=dirigir(html,m.group(1),destino)
    index.write_text(nuevo,encoding='utf-8')
    salida=io.StringIO()
    with redirect_stdout(salida):
        preparar(raiz)
    print(salida.getvalue(),end='')
    huella=re.search(r'versión ([a-f0-9]+)',salida.getvalue())
    if not huella:
        raise ValueError('No se pudo leer versión de PWA')
    version=raiz/'VERSION.txt'
    if version.exists():
        lineas=version.read_text(encoding='utf-8').splitlines()
        lineas=[l for l in lineas if not l.startswith(('armado=','entrada_android=','edicion=','variante='))]
        lineas.extend(['armado='+huella.group(1),'entrada_android='+destino])
        if edicion:
            lineas.append('edicion='+edicion)
        if variante:
            lineas.append('variante='+variante)
        version.write_text('\n'.join(lineas)+'\n',encoding='utf-8')
    print('Entrada APK explícita: '+destino)

if __name__=='__main__':
    ed=None
    var=None
    if len(sys.argv)>=4 and sys.argv[2]=='--edicion':
        ed=sys.argv[3].strip().lower()
    if len(sys.argv)>=4 and sys.argv[2]=='--variante':
        var=sys.argv[3].strip().lower()
    ajustar(sys.argv[1], ed, var)
