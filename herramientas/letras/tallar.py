#!/usr/bin/env python3
"""Run City · las letras del juego (25‑dic‑2026, «usa nuevas tipografías»). Escribe comun/letras/ y los íconos de juego/src/iconos.js:
   - Rotativa: la de los títulos y los botones. Es Passion One (y Alegreya Sans Black en cirílico), con cada curva tallada en facetas
     y las esquinas melladas por la gubia, como el mundo del juego. Lleva otro nombre porque su licencia (OFL) lo pide.
   - Alegreya Sans, la de leer; y Piazzolla, la de las páginas de la revista. Tal como las hizo Huerta Tipográfica.
   - Signos: los dibujos de signos.py, en el lugar de los emojis.
   Uso: python3 herramientas/letras/tallar.py   (pide: pip install fonttools brotli; baja las letras de registry.npmjs.org)"""
import io, json, math, random, re, sys, tarfile, urllib.request, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
def tallar(src,dst,paso=48,jit=5,mella=16,nombre='Rotativa EMSAY'):
    f=TTFont(src); gs=f.getGlyphSet(); upm=f['head'].unitsPerEm; k=upm/1000; out={}
    for g in f.getGlyphOrder():
        pen=DecomposingRecordingPen(gs); gs[g].draw(pen); r=random.Random(g); cs=[]; c=None
        def curva(p0,ps):
            # puntos de la bezier: tantos cortes como gire la curva, uno cada «paso» grados
            def B(t):
                q=[p0]+ps
                while len(q)>1: q=[((1-t)*a[0]+t*b[0],(1-t)*a[1]+t*b[1]) for a,b in zip(q,q[1:])]
                return q[0]
            a=[math.atan2(b[1]-x[1],b[0]-x[0]) for x,b in zip([p0]+ps,ps) if math.dist(x,b)>.5]
            gi=sum(abs((b-x+math.pi)%(2*math.pi)-math.pi) for x,b in zip(a,a[1:]))
            n=max(1,round(math.degrees(gi)/paso)); return [B(i/n) for i in range(1,n+1)]
        for op,a in pen.value:
            if op=='moveTo': c=[a[0]]
            elif op=='lineTo': c.append(a[0])
            elif op=='curveTo': c+=curva(c[-1],list(a))
            elif op=='qCurveTo':
                a=list(a)
                if a[-1] is None:
                    a=a[:-1]; c=[((a[-1][0]+a[0][0])/2,(a[-1][1]+a[0][1])/2)]; a.append(c[0])
                on=[]
                for i in range(len(a)-1):
                    fin=a[-1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2); on.append((a[i],fin))
                if len(a)==1: c.append(a[0])
                for x,y in on: c+=curva(c[-1],[x,y])
            elif op in('closePath','endPath') and c: cs.append(c); c=None
        L=[]
        for c in cs:
            if math.dist(c[0],c[-1])<1: c=c[:-1]
            # junta tramos muy cortos o casi rectos
            q=[p for i,p in enumerate(c) if i==0 or math.dist(p,c[i-1])>9*k]
            m=[]
            for i,p in enumerate(q):
                a,b=q[i-1],q[(i+1)%len(q)]
                d=abs((math.atan2(b[1]-p[1],b[0]-p[0])-math.atan2(p[1]-a[1],p[0]-a[0])+math.pi)%(2*math.pi)-math.pi)
                if d>math.radians(7) or len(q)<5: m.append((p,d))
            q=[]
            for i,(p,d) in enumerate(m):
                a,b=m[i-1][0],m[(i+1)%len(m)][0]; la,lb=math.dist(p,a),math.dist(p,b)
                if d>math.radians(70) and min(la,lb)>90*k and r.random()<.34:   # una esquina mellada por la gubia
                    z=mella*k*(.8+r.random()*.9); q.append((p[0]+(a[0]-p[0])*z/la,p[1]+(a[1]-p[1])*z/la)); z*=.5+r.random(); q.append((p[0]+(b[0]-p[0])*z/lb,p[1]+(b[1]-p[1])*z/lb))
                else: q.append((p[0]+r.uniform(-jit,jit)*k,p[1]+r.uniform(-jit,jit)*k))
            if len(q)>2: L.append([(round(x),round(y)) for x,y in q])
        out[g]=L
    if 'glyf' in f:
        for g,L in out.items():
            p=TTGlyphPen(None)
            for c in L: p.moveTo(c[0]); [p.lineTo(x) for x in c[1:]]; p.closePath()
            f['glyf'][g]=p.glyph()
        for t in ('fpgm','prep','cvt ','gasp','hdmx','VDMX','LTSH'): 
            if t in f: del f[t]
    else:
        cff=f['CFF '].cff; top=cff.topDictIndex[0]; chs=top.CharStrings
        for g,L in out.items():
            p=T2CharStringPen(f['hmtx'][g][0],None)
            for c in L: p.moveTo(c[0]); [p.lineTo(x) for x in c[1:]]; p.closePath()
            o=chs[g]; n=p.getCharString(o.private,o.globalSubrs); chs[g]=n
    for n in f['name'].names:
        if n.nameID in(1,3,4,16): n.string=nombre
        if n.nameID==6: n.string=nombre.replace(' ','')
    f.flavor='woff2'; f.save(dst)

AQUI = pathlib.Path(__file__).resolve().parent; RAIZ = AQUI.parent.parent; SAL = RAIZ / 'comun/letras'; TMP = AQUI / '.bajadas'
def bajar(n, v):
    d = TMP / n
    if not d.exists():
        u = f'https://registry.npmjs.org/@fontsource/{n}/-/{n}-{v}.tgz'
        with urllib.request.urlopen(u) as r: tarfile.open(fileobj=io.BytesIO(r.read())).extractall(d, filter='data')
    return d / 'package'
def rango(arch):
    c, r = sorted(TTFont(arch).getBestCmap()), []
    for x in c:
        if r and x == r[-1][1] + 1: r[-1][1] = x
        else: r.append([x, x])
    return ','.join('U+%X' % a if a == b else 'U+%X-%X' % (a, b) for a, b in r)
def signos():
    from fontTools.fontBuilder import FontBuilder
    sys.path.insert(0, str(AQUI)); from signos import SIGNOS, ICONOS, cortes, camino
    nom, mapa, gl, met = ['.notdef', 'vacio'], {0x200D: 'vacio', 0xFE0F: 'vacio'}, {}, {}
    for g in nom: gl[g] = TTGlyphPen(None).glyph(); met[g] = (0, 0)
    for k, q in SIGNOS.items():
        g = 'u%04X' % ord(k); nom.append(g); mapa[ord(k)] = g if q else 'vacio'; p = TTGlyphPen(None)
        for c in cortes(q): r = [(round(40 + x * 38), round(790 - y * 38)) for x, y in c]; p.moveTo(r[0]); [p.lineTo(x) for x in r[1:]]; p.closePath()
        gl[g] = p.glyph(); met[g] = (992, 40)
    b = FontBuilder(1000, isTTF=True); b.setupGlyphOrder(nom); b.setupCharacterMap(mapa); b.setupGlyf(gl); b.setupHorizontalMetrics(met)
    b.setupHorizontalHeader(ascent=850, descent=-200); b.setupNameTable({'familyName': 'Signos EMSAY', 'styleName': 'Regular'}); b.setupOS2(sTypoAscender=850, sTypoDescender=-200, usWinAscent=850, usWinDescent=200); b.setupPost()
    b.font.flavor = 'woff2'; b.save(SAL / 'signos.woff2')
    i = RAIZ / 'juego/src/iconos.js'; t = i.read_text('utf8')
    lista = 'const TRAZOS = {\n' + ',\n'.join(f"  {k}: '{camino(q)}'" for k, q in ICONOS.items()) + '\n};'
    i.write_text(re.sub(r'const TRAZOS = \{.*?\n\};', lambda m: lista, t, count=1, flags=re.S), 'utf8')
    return ','.join('U+%X' % c for c in sorted(mapa) if c != 0x200D and c != 0xFE0F) + ',U+200D,U+FE0F'
def main():
    SAL.mkdir(parents=True, exist_ok=True); css = ['/* Lo escribe herramientas/letras/tallar.py. Las licencias, en LICENCIAS.txt */']; lic = []
    def cara(fam, peso, arch, r, extra=''): css.append(f"@font-face {{ font-family: '{fam}'; font-weight: {peso}; font-display: swap; {extra}src: url({arch}) format('woff2'); unicode-range: {r}; }}")
    cara('Signos', '100 900', 'signos.woff2', signos())
    V = {'passion-one': '6.0.0', 'alegreya-sans': '6.0.0', 'piazzolla': '6.0.0'}; D = {n: bajar(n, v) for n, v in V.items()}
    f = lambda n, s, w: D[n] / f'files/{n}-{s}-{w}-normal.woff2'
    for s, n, w in (('latin', 'passion-one', 700), ('latin-ext', 'passion-one', 700), ('cyrillic', 'alegreya-sans', 900)):
        tallar(f(n, s, w), SAL / f'rotativa-{s}.woff2', 48, 4, 16); cara('Rotativa', '100 900', f'rotativa-{s}.woff2', rango(f(n, s, w)), 'size-adjust: 112%; ' if s == 'cyrillic' else '')
    for fam, n, ws, aj in (('Alegreya Sans', 'alegreya-sans', (500, 800), 'size-adjust: 109%; '), ('Piazzolla', 'piazzolla', (500,), '')):
        for w in ws:
            for s in ('latin', 'latin-ext', 'cyrillic'):
                a = f'{n}-{s}-{w}.woff2'; (SAL / a).write_bytes(f(n, s, w).read_bytes()); cara(fam, '100 600' if w == 500 and len(ws) > 1 else '700 900' if w == 800 else '100 900', a, rango(f(n, s, w)), aj)
    for n in V: lic.append(f'===== {n} =====\n' + (D[n] / 'LICENSE').read_text('utf8').strip())
    (SAL / 'LICENCIAS.txt').write_text('«Rotativa EMSAY» es una versión modificada de Passion One y de Alegreya Sans, bajo la misma licencia (SIL OFL 1.1).\n«Signos EMSAY» es un dibujo propio de Run City.\n\n' + '\n\n'.join(lic) + '\n', 'utf8')
    (SAL / 'letras.css').write_text('\n'.join(css) + '\n', 'utf8'); print('✓', sum(x.stat().st_size for x in SAL.glob('*.woff2')) // 1024, 'KB en', len(list(SAL.glob('*.woff2'))), 'archivos')
if __name__ == '__main__': main()
