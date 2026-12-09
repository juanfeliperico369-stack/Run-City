#!/usr/bin/env python3
"""Auditoría reproducible del Centro. No modifica datos jugables ni inventa conexiones."""
import argparse, json, math, hashlib
from pathlib import Path
from collections import defaultdict
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from sector_formato import decodificar, normalizar_indice   # noqa: E402  el formato 2 (2‑dic)
from datetime import datetime
KX,KZ=110661,110574
def lonlat(p): return [round(p[0]/KX-75.70,8),round(p[1]/KZ+6.015,8)]
def xy(p): return [(p['lon']+75.70)*KX,(p['lat']-6.015)*KZ]
def largo(t): return sum(math.dist(a,b) for a,b in zip(t['puntos'],t['puntos'][1:]))
def dist(p,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1]; l=dx*dx+dz*dz
    t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l)) if l else 0
    return math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t)
def mitad(t):
    s=largo(t)/2
    for a,b in zip(t['puntos'],t['puntos'][1:]):
        l=math.dist(a,b)
        if l and s<=l:return [a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l]
        s-=l
    return t['puntos'][-1]
def seleccionar(items,n):
    # Selección por cobertura espacial; determinista, sin repetir ID ni puntos casi iguales.
    items=sorted(items,key=lambda p:p['id']); out=[]
    while items and len(out)<n:
        p=max(items,key=lambda q:min((math.dist(q['posicion'],r['posicion']) for r in out),default=0))
        items.remove(p)
        if not out or min(math.dist(p['posicion'],r['posicion']) for r in out)>=10:out.append(p)
    if len(out)!=n:raise ValueError('No hay suficientes puntos distintos')
    return out
def grafo(nodos,ts,origen):
    vec=defaultdict(set); por=defaultdict(list); edges=[]
    for t in ts:
        a,b=t['desde'],t['hasta']; n,m=nodos[a],nodos[b]; L=largo(t)
        if L<=0 or t['puntos'][0]!=n['posicion'] or t['puntos'][-1]!=m['posicion']:raise ValueError('Extremos inválidos '+t['id'])
        if not math.isfinite(t['ancho_m']) or t['ancho_m']<=0:raise ValueError('Ancho inválido')
        pendiente=(m['altura_m']-n['altura_m'])/L
        if 'pendiente' in t and abs(t['pendiente']-pendiente)>.001:raise ValueError('Pendiente inválida '+t['id'])
        # No conectar capas diferentes sólo por coincidencia de nodo.
        u=(a,t['nivel']);v=(b,t['nivel']);vec[u].add(v);vec[v].add(u);por[u].append(t['id']);por[v].append(t['id'])
        edges.append({**t,'longitud_m':round(L,3),'pendiente_calculada':round(pendiente,5),'fuente':origen,'confianza':t.get('confianza','geometria_derivada; ancho y rasante por cotejar')})
    comp={}; grupos=[]
    for u in sorted(vec):
        if u in comp:continue
        grupo=[];q=[u];k=len(grupos)
        while q:
            v=q.pop()
            if v in comp:continue
            comp[v]=k;grupo.append(v);q.extend(vec[v])
        grupos.append({'id':k,'nodos':len(grupo),'tramos':0,'longitud_m':0})
    for e in edges:
        k=comp[(e['desde'],e['nivel'])];e['componente']=k;grupos[k]['tramos']+=1;grupos[k]['longitud_m']+=e['longitud_m']
    for g in grupos:g['longitud_m']=round(g['longitud_m'],3)
    nout=[{'id':n,'nivel':nivel,'posicion':nodos[n]['posicion'],'altura_m':nodos[n]['altura_m'],'cruce':nodos[n].get('cruce','por_cotejar'),'grado':len(por[(n,nivel)]),'componente':comp[(n,nivel)]} for n,nivel in sorted(vec)]
    return {'nodos':nout,'tramos':edges,'componentes':sorted(grupos,key=lambda g:-g['longitud_m']),'longitud_m':round(sum(e['longitud_m'] for e in edges),3)}
def cotejo(puntos,osm,tipo):
    fecha=osm.get('osm3s',{}).get('timestamp_osm_base')
    if not isinstance(fecha,str) or not fecha.endswith('Z') or osm.get('remark'):raise ValueError('OSM incompleto o sin fecha')
    datetime.fromisoformat(fecha.replace('Z','+00:00'))
    candidatos=[]
    for e in osm.get('elements',[]):
        tags=e.get('tags',{});h=tags.get('highway')
        if tipo=='ciclovia':
            ok=tags.get('bicycle') not in ('no','private') and tags.get('access') not in ('no','private') and (h=='cycleway' or any(tags.get(k) in ('lane','track','opposite_lane','opposite_track','shared_lane') for k in ('cycleway','cycleway:left','cycleway:right','cycleway:both')) or (h in ('path','footway') and tags.get('bicycle')=='designated'))
        else:ok=bool(h or tags.get('building') or tags.get('tourism') or tags.get('historic') or tags.get('railway') or tags.get('amenity'))
        if not ok:continue
        geo=[xy(x) for x in e.get('geometry',[])] if e.get('type')=='way' else ([xy(e)] if e.get('type')=='node' and 'lon' in e else [])
        if geo:candidatos.append((e,geo))
    if not candidatos:raise ValueError('Sin candidatos OSM para '+tipo)
    cruces=defaultdict(set)
    if tipo=='centro':
        for e,g in candidatos:
            tags=e.get('tags',{})
            if e['type']!='way' or not tags.get('highway') or tags.get('highway') in ('construction','proposed'):continue
            nivel=tags.get('layer','1' if tags.get('bridge')=='yes' else '-1' if tags.get('tunnel')=='yes' else '0')
            for q in g:cruces[(round(q[0],3),round(q[1],3),nivel)].add(e['id'])
    rows=[]
    for p in puntos:
        opts=[]
        if tipo=='centro' and p.get('tipo')=='cruce':
            for (x,z,nivel),ids in cruces.items():
                if len(ids)>1:opts.append((math.dist(p['posicion'],[x,z]),'cruce',min(ids),{'vias':sorted(ids),'nivel':nivel}))
        else:
            for e,g in candidatos:
                tags=e.get('tags',{})
                if tipo=='centro' and p.get('tipo')=='hito' and not any(tags.get(k) for k in ('building','tourism','historic','railway','amenity','leisure','man_made')):continue
                d=min((dist(p['posicion'],a,b) for a,b in zip(g,g[1:])),default=math.dist(p['posicion'],g[0]))
                opts.append((d,e['type'],e['id'],tags))
        if not opts:
            rows.append({**p,'osm':None,'distancia_m':None,'en_umbral_20m':False,'confianza':'sin candidato elegible'});continue
        d,typ,ident,tags=min(opts,key=lambda v:v[:3])
        rows.append({**p,'osm':{'type':typ,'id':ident,'tags':tags},'distancia_m':round(d,2),'en_umbral_20m':d<=20,'confianza':'proximidad; no certifica identidad, accesibilidad ni cruce'})
    return {'fecha_osm':fecha,'tipo_fecha':osm.get('osm3s',{}).get('timestamp_tipo','base_overpass'),'puntos':rows,'en_umbral':sum(x['en_umbral_20m'] for x in rows)}
def run(carpeta,raw=None,osm=None):
    idx=normalizar_indice(json.loads((carpeta/'indice.json').read_text())); ss=[decodificar(json.loads((carpeta/x['url']).read_text())) for x in idx['sectores']]
    ns={n['id']:n for s in ss for n in s['nodos']};ts=[t for s in ss for t in s['tramos']];cs=[t for t in ts if t['red']=='ciclovia']
    propietario={n['id']:s['id'] for s in ss for n in s['nodos']}
    deps={s['id']:sorted({propietario[t[k]] for t in s['tramos'] for k in ('desde','hasta')}-{s['id']}) for s in ss}
    inconsistencias=[s['id'] for s in idx['sectores'] if sorted(s.get('dependencias',[]))!=deps[s['id']]]
    red=grafo(ns,cs,'sectores Centro / Motor del Valle; OSM/Overture, rasante SRTM')
    cp=seleccionar([{'id':t['id'],'posicion':mitad(t),'nombre':t.get('nombre',''),'nivel':t['nivel']} for t in cs],20)
    cruces=defaultdict(set)
    for t in ts:
        for n in (t['desde'],t['hasta']):cruces[n].add(t['id'])
    # Los hitos de la ficha (edificios y plazas) son controles; los parques del índice no (son muchos y ya vienen de OSM), ni lo
    # genérico que sumó la tubería el 9-dic (las zonas verdes, las canchas, los juegos y las UVA, casi siempre sin nombre).
    hitos=[{'id':h['id'],'posicion':h['posicion'],'nombre':h['nombre'],'tipo':'hito'} for s in ss for h in s['hitos'] if h.get('tipo') in ('edificio','plaza')][:20]
    controles=hitos+seleccionar([{'id':k,'posicion':ns[k]['posicion'],'tipo':'cruce','nombre':ns[k]['cruce']} for k,v in cruces.items() if len(v)>=3 and all(math.dist(ns[k]['posicion'],h['posicion'])>=10 for h in hitos)],max(0,20-len(hitos)))
    for p in cp+controles:p['lon_lat']=lonlat(p['posicion'])
    out={'atribucion':'© colaboradores OpenStreetMap (ODbL), vía Overture; SRTM NASA/AWS; Motor del Valle','centro':red,'dependencias_sectoriales':deps,'dependencias_incompletas':inconsistencias,'puntos_ciclistas':cp,'puntos_control':controles,'cotejo_osm':'pendiente: falta respuesta independiente con fecha','las_palmas':'pendiente de trazado real; corredor #46 es diseño condensado, no OSM'}
    if raw:
        x=json.loads(raw.read_text());out['red_antes_del_filtro']=grafo({n['id']:n for n in x['nodos']},x['tramos'],x['fuente'])
    if osm:
        x=json.loads(osm.read_text());out['cotejo_osm']={'ciclovia':cotejo(cp,x,'ciclovia'),'centro':cotejo(controles,x,'centro'),'sha256':hashlib.sha256(osm.read_bytes()).hexdigest()}
    return out
def main():
    p=argparse.ArgumentParser();p.add_argument('carpeta',type=Path);p.add_argument('salida',type=Path);p.add_argument('--raw',type=Path);p.add_argument('--osm',type=Path);a=p.parse_args()
    r=run(a.carpeta,a.raw,a.osm);a.salida.mkdir()
    (a.salida/'informe-x1.json').write_text(json.dumps(r,ensure_ascii=False,indent=1,allow_nan=False))
    # Consulta reproducible para contrastar con una instantánea pública de OSM; sin llamar a red en CI.
    idx=json.loads((a.carpeta/'indice.json').read_text());x,z,X,Z=idx['limites'];w,s=lonlat([x,z]);e,n=lonlat([X,Z]);box=f'{s-.0003},{w-.0003},{n+.0003},{e+.0003}'
    (a.salida/'consulta-overpass.ql').write_text('[out:json][timeout:120];(way["highway"]('+box+');way["building"]('+box+');nwr["tourism"]('+box+');nwr["historic"]('+box+');nwr["amenity"]('+box+');nwr["leisure"]('+box+');nwr["man_made"]('+box+'););out tags geom;')
    print('X1:',len(r['centro']['tramos']), 'tramos,',r['centro']['longitud_m'],'m,',len(r['puntos_ciclistas']), 'controles ciclo,',len(r['puntos_control']),'controles centro; OSM:',bool(a.osm))
if __name__=='__main__':main()
