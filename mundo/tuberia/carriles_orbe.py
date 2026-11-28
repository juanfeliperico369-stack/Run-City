"""Carriles laterales dentro de corredores G-0, sin cambiar nodos ni IDs.
La calzada de 10 m es la envolvente; el color de la ciclovía y la carrera
usan la polilínea lateral real. Tramos sin solución segura siguen compartidos.
"""
import math
from orbe import cortan, distancia_punto_segmento, segmento_poligono, EPS

def longitud(ps):
    return sum(math.dist(a,b) for a,b in zip(ps,ps[1:]))

def lateral(a,b,offset,transicion=25):
    l=math.dist(a,b)
    if l<=2*transicion+5:raise ValueError('corredor corto')
    dx,dz=(b[0]-a[0])/l,(b[1]-a[1])/l
    # El arranque recto en los primeros 3 m conserva la unión de nodos.
    # No se duplican puntos y las rampas laterales son graduales.
    puntos=[list(a)]
    for d,o in [(3,0),(transicion,offset),(l-transicion,offset),(l-3,0)]:
        puntos.append([a[0]+dx*d-dz*o,a[1]+dz*d+dx*o])
    puntos.append(list(b))
    return puntos

def cruce_valido(t,ps,u,nodos):
    if t['nivel']!=u['nivel']:return True
    comunes={t['desde'],t['hasta']}&{u['desde'],u['hasta']}
    for a,b in zip(ps,ps[1:]):
        for c,d in zip(u['puntos'],u['puntos'][1:]):
            if not cortan(a,b,c,d):continue
            # Solape de las dos redes en la boca de acceso, nunca dos ciclovías.
            paralelo=abs((b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]))<=EPS
            if paralelo:
                eje=0 if abs(b[0]-a[0])>=abs(b[1]-a[1]) else 1
                solape=min(max(a[eje],b[eje]),max(c[eje],d[eje]))-max(min(a[eje],b[eje]),min(c[eje],d[eje]))
                if solape>EPS:
                    if t['red']==u['red']:return False
                    continue
            validos=[n for n in comunes if distancia_punto_segmento(nodos[n]['posicion'],a,b)<=EPS and distancia_punto_segmento(nodos[n]['posicion'],c,d)<=EPS]
            if not validos:return False
            if t['red']!=u['red'] and all(nodos[n]['cruce']=='ninguno' for n in validos):return False
    return True

def separar(sectores):
    nodos={n['id']:n for s in sectores for n in s['nodos']}
    tramos=[t for s in sectores for t in s['tramos']]
    objetos=[o for s in sectores for o in s['objetos']]
    viales={(t['desde'],t['hasta'],t['nivel']):t for t in tramos if t['red']=='vial'}
    separados,compartidos=[],[]
    for c in sorted((t for t in tramos if t['red']=='ciclovia'),key=lambda t:t['id']):
        v=viales.get((c['desde'],c['hasta'],c['nivel']))
        if not v or len(c['puntos'])!=2 or c['puntos']!=v['puntos']:continue
        if v['ancho_m']-c['ancho_m']<5.2 or longitud(c['puntos'])<=55:
            compartidos.append(c['id']);continue
        a,b=c['puntos'];offset=(v['ancho_m']-c['ancho_m'])/2
        for signo in (1,-1):
            ps=lateral(a,b,signo*offset)
            if not all(cruce_valido(c,ps,u,nodos) for u in tramos if u is not c):continue
            if any(segmento_poligono(x,y,o['huella'],c['ancho_m']/2) for o in objetos for x,y in zip(ps,ps[1:])):continue
            c['puntos']=ps
            c['pendiente']=(nodos[c['hasta']]['altura_m']-nodos[c['desde']]['altura_m'])/longitud(ps)
            c['circulacion']={'version':1,'tipo':'lateral','vial':v['id'],'offset_m':signo*offset,'transicion_m':25,'ancho_calzada_restante_m':v['ancho_m']-c['ancho_m']}
            c['fuente']+='; separación lateral técnica en compilación G-0'
            separados.append(c['id']);break
        else:compartidos.append(c['id'])
    return separados,compartidos
