#!/usr/bin/env python3
"""X-1: cotejo reproducible de 20 puntos. No genera un grafo navegable."""
import argparse
import hashlib
import json
import math
from datetime import datetime
from pathlib import Path

def clip(a, b, box):
    w,s,e,n=box
    lo,hi=0.,1.
    dx,dy=b[0]-a[0],b[1]-a[1]
    for p,q in ((-dx,a[0]-w),(dx,e-a[0]),(-dy,a[1]-s),(dy,n-a[1])):
        if p==0:
            if q<0:return None
        elif p<0:lo=max(lo,q/p)
        else:hi=min(hi,q/p)
        if lo>hi:return None
    return ((a[0]+lo*dx,a[1]+lo*dy),(a[0]+hi*dx,a[1]+hi*dy))

def distancia(p,a,b):
    kx=111320*math.cos(math.radians(p[1]))
    ky=110574
    x,y=(a[0]-p[0])*kx,(a[1]-p[1])*ky
    u,v=(b[0]-p[0])*kx-x,(b[1]-p[1])*ky-y
    t=max(0,min(1,-(x*u+y*v)/(u*u+v*v))) if u or v else 0
    return math.hypot(x+t*u,y+t*v)

def puntos(auditoria,cantidad=20):
    if cantidad<1:raise ValueError('cantidad inválida')
    caja=auditoria['bbox_lon_lat']
    result=[]
    for c in sorted(auditoria['candidatos'],key=lambda c:c['indice_local']):
        segmentos=[clip(a,b,caja) for a,b in zip(c['coordenadas_lon_lat'],c['coordenadas_lon_lat'][1:])]
        segmentos=[(a,b) for v in segmentos if v for a,b in [v] if a!=b]
        if not segmentos:continue
        # Un punto interior por vía, en el segmento recortado más largo.
        a,b=max(segmentos,key=lambda t:distancia(t[0],t[1],t[1]))
        p=tuple(round((x+y)/2,8) for x,y in zip(a,b))
        if any(distancia(p,x['lon_lat'],x['lon_lat'])<10 for x in result):continue
        result.append({'indice_local':c['indice_local'],'nombre_motor':c['nombre'],'lon_lat':list(p)})
    if len(result)<cantidad:raise ValueError(f'Sólo {len(result)} puntos independientes; no se inventan {cantidad}')
    if cantidad==1:return [result[0]]
    return [result[round(i*(len(result)-1)/(cantidad-1))] for i in range(cantidad)]

def clase(tags):
    if tags.get('access') in ('no','private') or tags.get('bicycle') in ('no','private'):return None
    if tags.get('highway')=='cycleway':return 'ciclovia_independiente'
    if tags.get('highway') in ('construction','proposed'):return None
    if any(tags.get(k) in ('lane','track','opposite_lane','opposite_track','shared_lane') for k in ('cycleway','cycleway:left','cycleway:right','cycleway:both')):return 'etiqueta_ciclista_en_via'
    if tags.get('highway') in ('path','footway') and tags.get('bicycle')=='designated':return 'camino_designado'
    return None

def cotejar(auditoria,osm,cantidad=20,tolerancia=20):
    if not math.isfinite(tolerancia) or tolerancia<=0:raise ValueError('tolerancia inválida')
    fecha=osm.get('osm3s',{}).get('timestamp_osm_base')
    if not isinstance(fecha,str) or not fecha.endswith('Z'):raise ValueError('OSM sin fecha UTC')
    datetime.fromisoformat(fecha.replace('Z','+00:00'))
    if osm.get('remark'):raise ValueError('Overpass informa respuesta incompleta')
    vias=[]
    for w in osm['elements']:
        if w.get('type')!='way':continue
        tags=w.get('tags',{})
        tipo=clase(tags)
        if not tipo:continue
        geo=[(p['lon'],p['lat']) for p in w.get('geometry',[])]
        if len(geo)<2 or not all(math.isfinite(x) and math.isfinite(y) and -180<=x<=180 and -90<=y<=90 for x,y in geo):continue
        vias.append((w['id'],tipo,tags,geo))
    if not vias:raise ValueError('Sin geometrías ciclistas elegibles en OSM')
    filas=[]
    for p in puntos(auditoria,cantidad):
        d,ident,tipo,tags=min((min(distancia(p['lon_lat'],a,b) for a,b in zip(geo,geo[1:])),ident,tipo,tags) for ident,tipo,tags,geo in vias)
        filas.append({**p,'osm_way_cercana':ident,'distancia_m':round(d,2),'tipo_osm':tipo,'coincide_geometria':d<=tolerancia,
                      'tags_osm':{k:v for k,v in tags.items() if k in ('name','highway','bicycle','access','surface','width','incline','oneway','layer','bridge','tunnel') or k.startswith('cycleway')},
                      'confianza':'proximidad_no_verifica_topologia' if d<=tolerancia else 'sin_coincidencia_en_umbral'})
    return {'tipo':'cotejo_geometrico_no_grafo','fecha_osm':fecha,'atribucion':'© colaboradores de OpenStreetMap, ODbL (https://www.openstreetmap.org/copyright)',
            'fuente_motor':auditoria['fuente'],'bbox':auditoria['bbox_lon_lat'],'tolerancia_m':tolerancia,'puntos':filas,
            'resumen':{'evaluados':len(filas),'coincidentes':sum(f['coincide_geometria'] for f in filas)},
            'limites':['Proximidad no certifica carriles, sentido, ancho, inclinación, cruces ni continuidad.','OSM y Overture pueden compartir fuente; no es inspección de campo.','Umbral propuesto de 20 m, no regla aprobada.']}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('motor',type=Path);p.add_argument('osm',type=Path);p.add_argument('salida',type=Path)
    a=p.parse_args()
    m=a.motor.read_bytes();o=a.osm.read_bytes()
    r=cotejar(json.loads(m),json.loads(o))
    r['sha256']={'auditoria_motor':hashlib.sha256(m).hexdigest(),'respuesta_osm':hashlib.sha256(o).hexdigest()}
    with a.salida.open('x',encoding='utf-8') as f:json.dump(r,f,ensure_ascii=False,indent=2,allow_nan=False)
    print('COTEJO-X1 '+json.dumps(r['resumen'])+' fecha '+r['fecha_osm'])
if __name__=='__main__':main()
