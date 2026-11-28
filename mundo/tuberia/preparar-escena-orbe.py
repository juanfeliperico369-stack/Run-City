#!/usr/bin/env python3
"""Transformación reproducible de G-0: hidrografía y tejido urbano de ensayo.
No modifica sectores fuente; se valida y empaqueta el mundo resultante.
"""
import json, math, random, sys
from pathlib import Path
from orbe import segmento_poligono
from empaquetar import validar_costuras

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

def preparar(entrada,salida,cfg):
    idx=json.loads((entrada/'indice.json').read_text())
    ss=[json.loads((entrada/c['url']).read_text()) for c in idx['sectores']]
    tr=[t for s in ss for t in s['tramos']]
    obs=[o for s in ss for o in s['objetos']]
    segmentos=[(a,b,t['ancho_m']/2+5) for t in tr for a,b in zip(t['puntos'],t['puntos'][1:])]
    # Coordenadas globales: dos sectores comparten exactamente las muestras de borde.
    for s in ss:
        r=s['relieve'];ox,oz=s['origen'];tam=s['tamano_m']
        r['alturas_m']=[transformar_altura(ox+i*tam/(r['nx']-1),oz+j*tam/(r['nz']-1),r['alturas_m'][j*r['nx']+i],cfg) for j in range(r['nz']) for i in range(r['nx'])]
        r['fuente']+='; cauce y costa técnicos G-0, sin datos reales'
    validar_costuras(ss,exigir_relieve=True)
    cantidad=0
    for s in ss:
        if s['zona']=='mar':continue
        ox,oz=s['origen']; rng=random.Random('orbe-tejido-v1:'+s['id'])
        # Tejido genérico, no hitos: candidatos interiores en cuadrícula, cerca de vías.
        cand=[(ox+x,oz+z) for x in range(45,460,50) for z in range(45,460,50)]
        rng.shuffle(cand); hechos=0
        for x,z in cand:
            if hechos>=18:break
            if min(proyeccion((x,z),a,b)[0] for a,b,_ in segmentos)>110:continue
            w,l=rng.randint(10,25),rng.randint(12,28)
            pol=[[x-w/2,z-l/2],[x+w/2,z-l/2],[x+w/2,z+l/2],[x-w/2,z+l/2]]
            if any(rio(q,cfg)[0]<cfg['rio']['ancho_m']/2+cfg['rio']['banco_m']+5 or mar_factor(*q,cfg)>.05 for q in pol):continue
            if any(segmento_poligono(a,b,pol,radio) for a,b,radio in segmentos):continue
            # Mantener libre la terminal, pista y los alrededores de los hitos.
            if 2500<x<2900 and 560<z<1420:continue
            if math.hypot(x-1350,z-1110)<55:continue
            if any(min(q[0] for q in o['huella'])-6<=x+w/2 and max(q[0] for q in o['huella'])+6>=x-w/2 and min(q[1] for q in o['huella'])-6<=z+l/2 and max(q[1] for q in o['huella'])+6>=z-l/2 for o in obs):continue
            hs=[altura(s,*q) for q in pol]
            if min(hs)<.5 or max(hs)-min(hs)>3:continue
            o={'id':f'generico_{s["id"]}_{hechos:02}','huella':pol,'base_m':round(min(hs)-.1,2),'altura_m':round(rng.uniform(5,14),2),'fuente':'tejido procedural G-0; no edificio real'}
            s['objetos'].append(o);obs.append(o);hechos+=1;cantidad+=1
    salida.mkdir()
    for s in ss:
        (salida/(s['id']+'.json')).write_text(json.dumps(s,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    (salida/'indice.json').write_text(json.dumps(idx,ensure_ascii=False),encoding='utf-8')
    print(f'OK: {len(ss)} sectores con relieve hidrográfico, {cantidad} edificios genéricos sin invadir vías')
    return cantidad

if __name__=='__main__':
    entrada,salida,config=map(Path,sys.argv[1:4])
    preparar(entrada,salida,json.loads(config.read_text()))
