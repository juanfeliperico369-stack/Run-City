#!/usr/bin/env python3
"""Transformación reproducible de G-0: hidrografía y tejido urbano de ensayo.
No modifica sectores fuente; se valida y empaqueta el mundo resultante.
"""
import json, math, random, sys
from pathlib import Path
from orbe import segmento_poligono
from empaquetar import validar_costuras
from carriles_orbe import separar

def clamp(v, a=0, b=1):
    return max(a,min(b,v))

def proyeccion(p,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1]
    t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz))
    return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz),t

def rio(p, cfg):
    ps=cfg['rio']['puntos']
    d,t,a,b=min(((*proyeccion(p,a,b),a,b) for a,b in zip(ps,ps[1:])),key=lambda q:q[0])
    return d,a[2]+t*(b[2]-a[2])

def mar_factor(x,z,cfg):
    # Costa sur y dos celdas marinas G-0, con transición de 40 m en tierra.
    f=clamp((cfg['mar']['franja_sur_m']+40-z)/40)
    for lo,hi in [(1500,2000),(0,500)]:
        d=math.hypot(max(2500-x,0),max(lo-z,0,z-hi))
        f=max(f,clamp(1-d/40))
    return f

def transformar_altura(x,z,h,cfg):
    d,agua=rio((x,z),cfg)
    medio=cfg['rio']['ancho_m']/2
    k=clamp((medio+cfg['rio']['banco_m']-d)/cfg['rio']['banco_m'])
    # La superficie de agua queda libre bajo los puentes; no elevar terreno.
    h=h+(min(h,agua-cfg['rio']['profundidad_m'])-h)*k
    f=mar_factor(x,z,cfg)
    return round(h+(min(h,-4)-h)*f,2)

def altura(s,x,z):
    r=s['relieve']; u=(x-s['origen'][0])/s['tamano_m']*(r['nx']-1);v=(z-s['origen'][1])/s['tamano_m']*(r['nz']-1)
    i=min(r['nx']-2,int(u));j=min(r['nz']-2,int(v));f=u-i;g=v-j;k=j*r['nx']+i
    h=r['alturas_m'];a,b,c,d=h[k],h[k+1],h[k+r['nx']],h[k+r['nx']+1]
    return a+f*(b-a)+g*(c-a) if f+g<=1 else d+(1-f)*(c-d)+(1-g)*(b-d)

# Perfiles técnicos de tejido; las zonas y el orden espacial vienen de G-0.
# (paso de cuadrícula, máximo de lotes, distancia a corredor, ancho, fondo, altura).
PERFILES = {
    'zona_01': (25, 85, 145, (9,17), (10,19), (7,22)),
    'zona_02': (26, 75, 135, (9,18), (10,20), (6,18)),
    'zona_03': (36, 42, 115, (15,25), (14,26), (5,13)),
    'zona_04': (25, 75, 135, (9,17), (10,19), (5,15)),
    'zona_05': (28, 60, 105, (9,18), (10,20), (5,12)),
    'zona_06': (42, 22, 90, (10,20), (12,24), (4,9)),
    'zona_07': (26, 75, 135, (9,18), (10,20), (7,20)),
    'zona_08': (38, 32, 110, (10,22), (11,24), (4,10)),
    'zona_09': (42, 22, 90, (10,18), (10,20), (4,9)),
    'zona_10': (45, 20, 85, (10,18), (10,20), (4,9)),
    'zona_11': (30, 54, 120, (10,20), (11,22), (5,15)),
    'zona_12': (36, 38, 120, (15,26), (15,26), (5,13)),
    'zona_13': (44, 24, 90, (12,22), (14,28), (4,10)),
    'zona_14': (48, 16, 80, (10,18), (10,20), (4,8)),
    'zona_15': (48, 16, 80, (10,18), (10,20), (4,8)),
}

def rect(x,z,w,l):
    return [[x-w/2,z-l/2],[x+w/2,z-l/2],[x+w/2,z+l/2],[x-w/2,z+l/2]]

def caja(pol):
    return (min(q[0] for q in pol),min(q[1] for q in pol),max(q[0] for q in pol),max(q[1] for q in pol))

def cerca(a,b,m=0):
    return a[0]-m<=b[2] and a[2]+m>=b[0] and a[1]-m<=b[3] and a[3]+m>=b[1]

def vestir_emsay(ss,cfg,tr):
    """G-3 v2 de Antigravity: retirar sólido antiguo y respetar patio norte.
    La pista conserva sus coordenadas narrativas; no se altera el relieve.
    """
    from orbe import dentro, poligono_simple
    s=next(s for s in ss if s['id']=='C2')
    original=next(o for o in s['objetos'] if o['id']=='emsay')
    diseno=json.loads((Path(__file__).resolve().parents[2]/'docs/arte/plaza-rotativa-y-reconciliacion-g3.json').read_text())
    piezas=[o for o in diseno['complejo_plaza_rotativa_c2']['volumenes'] if o['id'].startswith('emsay_')]
    if len(piezas)!=6:raise ValueError('EMSAY: seis volúmenes requeridos')
    s['objetos'].remove(original)
    for o in piezas:
        pol=o['huella'];bb=caja(pol)
        if not poligono_simple(pol):raise ValueError('EMSAY: huella inválida')
        if any(segmento_poligono(a,b,pol,t['ancho_m']/2+5) for t in tr for a,b in zip(t['puntos'],t['puntos'][1:])):raise ValueError('EMSAY: invasión vial '+o['id'])
        if any(dentro(h['posicion'],pol) for h in s.get('hitos',[])):raise ValueError('EMSAY: hito invadido '+o['id'])
        nx=max(1,math.ceil((bb[2]-bb[0])/5));nz=max(1,math.ceil((bb[3]-bb[1])/5))
        ps=[[bb[0]+(bb[2]-bb[0])*i/nx,bb[1]+(bb[3]-bb[1])*j/nz] for i in range(nx+1) for j in range(nz+1)]
        hs=[altura(s,*q) for q in ps];techo=o['base_m']+o['altura_m']
        if techo<=max(hs)+.5:raise ValueError('EMSAY: cubierta enterrada '+o['id'])
        if any(rio(q,cfg)[0]<cfg['rio']['ancho_m']/2+cfg['rio']['banco_m']+5 or mar_factor(*q,cfg)>.05 for q in ps):raise ValueError('EMSAY: margen hidrográfico '+o['id'])
        # Sólo las dos piezas de suelo reciben cimentación; las piezas altas
        # conservan el apoyo y cotas exactas de G-3.
        base=round(min(o['base_m'],min(hs)-.05),2) if o['id'] in ('emsay_portico_reloj','emsay_podio_imprenta') else o['base_m']
        s['objetos'].append({**o,'base_m':base,'altura_m':round(techo-base,2),'base_diseno_m':o['base_m'],'altura_diseno_m':o['altura_m'],'fuente':'Antigravity G-3 v2; integración Eón; patio norte libre'})
    # El patio se reserva antes de generar parcelas genéricas.
    alturas={'cine_aire':10,'bodega_postal':16,'terminal_orbe':16}
    for celda in ss:
        for o in celda['objetos']:
            if o['id'] in alturas:
                o['altura_m']=alturas[o['id']]
                o['fuenteAltura']='G-0 §2, revisión de diseño incorporada en main'

def incorporar_g3_exteriores(ss,cfg,tr):
    """Subconjunto de G-3 sin sustituir hitos existentes.
    Autoría del diseño: Antigravity (Gemini), PR #16, blob 9dbe2487.
    Integración técnica: Eón. Se conservan la huella y la cubierta de diseño;
    la cimentación puede bajar hasta el terreno más bajo de la huella.
    """
    from orbe import dentro, poligono_simple
    archivo=Path(__file__).resolve().parents[2]/'docs/arte/plaza-rotativa-y-reconciliacion-g3.json'
    diseno=json.loads(archivo.read_text())
    grupos=[diseno['complejo_plaza_rotativa_c2'],*diseno['hitos_compuestos_regionales']]
    objetos=[o for s in ss for o in s['objetos']]
    hitos=[h for s in ss for h in s.get('hitos',[]) if 'posicion' in h]
    por_id={s['id']:s for s in ss}
    nuevos=[]
    for g in grupos:
        s=por_id[g['sector']]
        for o in g['volumenes']:
            if not o['id'].startswith(('plaza_','aero_')):continue
            pol=o['huella'];bb=caja(pol);ox,oz=s['origen'];tam=s['tamano_m']
            if not poligono_simple(pol) or not all(ox<=x<=ox+tam and oz<=z<=oz+tam for x,z in pol):raise ValueError('G-3: huella fuera de sector '+o['id'])
            if any(segmento_poligono(a,b,pol,t['ancho_m']/2+5) for t in tr for a,b in zip(t['puntos'],t['puntos'][1:])):raise ValueError('G-3: margen vial '+o['id'])
            if any(dentro(h['posicion'],pol) for h in hitos):raise ValueError('G-3: hito invadido '+o['id'])
            if any(max(bb[0],caja(v['huella'])[0])<min(bb[2],caja(v['huella'])[2]) and max(bb[1],caja(v['huella'])[1])<min(bb[3],caja(v['huella'])[3]) for v in objetos):raise ValueError('G-3: huella superpuesta '+o['id'])
            # Rectángulos G-3: evaluar esquinas y cuadrícula interior de <=5 m.
            nx=max(1,math.ceil((bb[2]-bb[0])/5));nz=max(1,math.ceil((bb[3]-bb[1])/5))
            muestras=[[bb[0]+(bb[2]-bb[0])*i/nx,bb[1]+(bb[3]-bb[1])*j/nz] for i in range(nx+1) for j in range(nz+1)]
            if any(rio(q,cfg)[0]<cfg['rio']['ancho_m']/2+cfg['rio']['banco_m']+5 or mar_factor(*q,cfg)>.05 for q in muestras):raise ValueError('G-3: margen hidrográfico '+o['id'])
            hs=[altura(s,*q) for q in muestras];techo=o['base_m']+o['altura_m']
            if techo<=max(hs)+.5:raise ValueError('G-3: cubierta enterrada '+o['id'])
            base=round(min(o['base_m'],min(hs)-.05),2)
            nuevo={**o,'base_m':base,'altura_m':round(techo-base,2),'base_diseno_m':o['base_m'],'altura_diseno_m':o['altura_m'],'fuente':'G-3 Antigravity (Gemini) PR #16, integración Eón; cimentación ajustada conservando cubierta'}
            s['objetos'].append(nuevo);objetos.append(nuevo);nuevos.append(o['id'])
    if len(nuevos)!=11:raise ValueError('G-3: se esperaban 11 volúmenes exteriores')
    return nuevos

def preparar(entrada,salida,cfg):
    idx=json.loads((entrada/'indice.json').read_text())
    ss=[json.loads((entrada/c['url']).read_text()) for c in idx['sectores']]
    tr=[t for s in ss for t in s['tramos']]
    segmentos=[(a,b,t['ancho_m']/2+5,caja([a,b])) for t in tr for a,b in zip(t['puntos'],t['puntos'][1:])]
    # Coordenadas globales: dos sectores comparten exactamente las muestras de borde.
    for s in ss:
        r=s['relieve'];ox,oz=s['origen'];tam=s['tamano_m']
        r['alturas_m']=[transformar_altura(ox+i*tam/(r['nx']-1),oz+j*tam/(r['nz']-1),r['alturas_m'][j*r['nx']+i],cfg) for j in range(r['nz']) for i in range(r['nx'])]
        r['fuente']+='; cauce y costa técnicos G-0, sin datos reales'
    validar_costuras(ss,exigir_relieve=True)
    vestir_emsay(ss,cfg,tr)
    g3=incorporar_g3_exteriores(ss,cfg,tr)
    print('G3 INTEGRADO:',len(g3),g3)
    obs=[caja(o['huella']) for s in ss for o in s['objetos']]
    # Mantener el patio norte de EMSAY abierto hasta el borde de la antigua sede.
    obs.append((1310,1196,1395,1225))
    hitos=[h['posicion'] for s in ss for h in s.get('hitos',[]) if 'posicion' in h]
    cantidad=0
    for s in ss:
        if s['zona']=='mar':continue
        ox,oz=s['origen'];tam=s['tamano_m']; rng=random.Random('orbe-tejido-v2:'+s['id'])
        paso,maximo,radio,anchos,fondos,alturas=PERFILES[s['zona']]
        # Buscar solo tramos cercanos al sector; no recorrer todo el grafo por candidato.
        sector=(ox,oz,ox+tam,oz+tam)
        locales=[(a,b,r,bb) for a,b,r,bb in segmentos if cerca(sector,bb,radio+40)]
        ocupados=[bb for bb in obs if cerca(sector,bb,8)]
        def colocar(ident,x,z,w,l,h,fuente,margen=6):
            pol=rect(x,z,w,l);bb=caja(pol)
            if bb[0]<ox+5 or bb[1]<oz+5 or bb[2]>ox+tam-5 or bb[3]>oz+tam-5:return False
            if not locales or min(proyeccion((x,z),a,b)[0] for a,b,_,_ in locales)>radio:return False
            if any(rio(q,cfg)[0]<cfg['rio']['ancho_m']/2+cfg['rio']['banco_m']+5 or mar_factor(*q,cfg)>.05 for q in pol):return False
            if any(cerca(bb,c,r) and segmento_poligono(a,b,pol,r) for a,b,r,c in locales):return False
            if 2500<x<2900 and 560<z<1420:return False
            if any(cerca(bb,(hx,hz,hx,hz),8) for hx,hz in hitos):return False
            if any(cerca(bb,b,margen) for b in ocupados):return False
            hs=[altura(s,*q) for q in pol]
            if min(hs)<.5 or max(hs)-min(hs)>3:return False
            # Base enterrada al punto más bajo: evita edificios flotantes en ladera.
            o={'id':ident,'huella':pol,'base_m':round(min(hs)-.1,2),'altura_m':h,'fuente':fuente}
            s['objetos'].append(o);obs.append(bb);ocupados.append(bb)
            return True
        cand=[(ox+x,oz+z) for x in range(22,tam-20,paso) for z in range(22,tam-20,paso)]
        rng.shuffle(cand);hechos=0
        for x,z in cand:
            if hechos>=maximo:break
            # Se conserva la explanada libre de la sede; las piezas explícitas
            # de arriba son las únicas excepciones y pasan las mismas guardas.
            if math.hypot(x-1350,z-1110)<55:continue
            w,l=rng.randint(*anchos),rng.randint(*fondos);h=round(rng.uniform(*alturas),2)
            if colocar(f'generico_{s["id"]}_{hechos:02}',x,z,w,l,h,'tejido procedural G-0 v2; no edificio real'):
                hechos+=1;cantidad+=1
    separados,compartidos=separar(ss)
    print(f'CARRILES: {len(separados)} laterales; {len(compartidos)} compartidos por restricción: {compartidos}')
    salida.mkdir()
    for s in ss:
        (salida/(s['id']+'.json')).write_text(json.dumps(s,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    (salida/'indice.json').write_text(json.dumps(idx,ensure_ascii=False),encoding='utf-8')
    total=sum(len(s['objetos']) for s in ss)
    print(f'OK: {len(ss)} sectores; {cantidad} edificios genéricos, {total} volúmenes totales; EMSAY escalonada y plaza')
    return cantidad

if __name__=='__main__':
    entrada,salida,config=map(Path,sys.argv[1:4])
    preparar(entrada,salida,json.loads(config.read_text()))
