#!/usr/bin/env python3
"""Auditoría X-1 del corredor real de #48. vias.bin tipo 5, NO valle.json lanes."""
import argparse,json,math,struct,zlib,hashlib
from pathlib import Path
from collections import defaultdict
def segmentos(datos,meta):
    b=zlib.decompress(datos,-15);cantidad,=struct.unpack_from('<I',b);off=4;u=meta['tile']/meta['vq']
    for i in range(cantidad):
        k,n,ofi,w,c=struct.unpack_from('<BHHBH',b,off);off+=8
        if not c:raise ValueError('Vía vacía')
        x=y=0;pts=[]
        for _ in range(c):
            dx,dy=struct.unpack_from('<hh',b,off);off+=4;x+=dx;y+=dy;pts.append((x*u,y*u))
        if k==5 and len(pts)>1:yield (i,meta['calles'][n-1] if n else '',w/2,pts)
    if off!=len(b):raise ValueError('Formato vias.bin inesperado')
def recorta(a,b,caja):
    x,z=a;dx=b[0]-x;dz=b[1]-z;l,h=0.,1.
    for p,q in [(-dx,x-caja[0]),(dx,caja[2]-x),(-dz,z-caja[1]),(dz,caja[3]-z)]:
        if abs(p)<1e-12:
            if q<0:return None
        else:
            t=q/p
            if p<0:l=max(l,t)
            else:h=min(h,t)
            if l>=h:return None
    return ((round(x+dx*l,2),round(z+dz*l,2)),(round(x+dx*h,2),round(z+dz*h,2)))
def informe(indice,meta,datos):
    marco=indice['marco'];xa,yb=marco['origen_valle_m'];tam=indice['tamano_m']
    assert abs(meta['lon0']-marco['lon0'])<1e-9 and abs(meta['latN']-marco['latN'])<1e-9
    kx,kz=meta['kx']*meta['tile'],meta['ky']*meta['tile']
    assert abs(kx-marco['m_por_grado'][0])<.1 and abs(kz-marco['m_por_grado'][1])<.1
    cajas=[(s['id'],(s['x']-tam/2,s['z']-tam/2,s['x']+tam/2,s['z']+tam/2)) for s in indice['sectores']]
    def local(p):return (p[0]-xa,yb-p[1])
    def geo(p):return [round(meta['lon0']+(p[0]+xa)/kx,8),round(meta['latN']-(yb-p[1])/kz,8)]
    edges=[];vistos=set();originales=set();nodos=defaultdict(set)
    for i,n,w,p in segmentos(datos,meta):
        originales.add(i);q=[local(x) for x in p]
        for j,(a,b) in enumerate(zip(q,q[1:])):
            if a==b:continue
            for sid,c in cajas:
                if max(a[0],b[0])<c[0] or min(a[0],b[0])>c[2] or max(a[1],b[1])<c[1] or min(a[1],b[1])>c[3]:continue
                r=recorta(a,b,c)
                if not r or math.dist(*r)<.1:continue
                firma=(i,j,tuple(sorted(r)))
                if firma in vistos:continue
                vistos.add(firma)
                u,v=r;L=math.dist(u,v);nodos[u].add(v);nodos[v].add(u)
                edges.append({'id':f'v5-{i}-{j}-{sid}','fuente_id':i,'nombre':n,'sector':sid,'puntos':[u,v],'largo_m':round(L,3),'ancho_m':w,'confianza':'OSM/Overture clase cycleway; ancho nominal no medido; nivel y cruces por cotejar','pendiente':None,'nivel':None,'lon_lat':[geo(u),geo(v)]})
    if not edges:raise ValueError('No hay red ciclista en el corredor')
    # Coincidencia geométrica de extremos; no presupone conectividad a nivel.
    comp={};grupos=[]
    for u in sorted(nodos):
        if u in comp:continue
        q=[u];k=len(grupos);nn=0
        while q:
            v=q.pop()
            if v in comp:continue
            comp[v]=k;nn+=1;q.extend(nodos[v])
        grupos.append({'id':k,'nodos':nn,'largo_m':0,'tramos':0})
    for e in edges:
        g=grupos[comp[tuple(e['puntos'][0])]];g['largo_m']+=e['largo_m'];g['tramos']+=1;e['componente_geom']=g['id']
    pts=[];candidatos=sorted(edges,key=lambda e:e['id'])
    while candidatos and len(pts)<20:
        def medio(e):return tuple((a+b)/2 for a,b in zip(*e['puntos']))
        e=max(candidatos,key=lambda e:min((math.dist(medio(e),p['posicion']) for p in pts),default=0))
        candidatos.remove(e);p=medio(e)
        if not pts or min(math.dist(p,r['posicion']) for r in pts)>=10:pts.append({'id':e['id'],'posicion':p,'lon_lat':geo(p),'nombre':e['nombre']})
    return {'fuente':meta['src'],'sha256_vias_bin':hashlib.sha256(datos).hexdigest(),'tipo':5,'lanes_automotor_no_utilizados':len(meta.get('lanes',[])),'vias_ciclistas_fuente':len(originales),'vias_en_zona':len({e['fuente_id'] for e in edges}),'largo_m':round(sum(e['largo_m'] for e in edges),2),'tramos':edges,'componentes_geom':sorted(grupos,key=lambda g:-g['largo_m']),'controles':pts,'advertencia':'No es grafo de navegación: cruces, capas y pendientes deben verificarse; no se insertan objetos jugables.'}
def main():
    p=argparse.ArgumentParser();p.add_argument('indice',type=Path);p.add_argument('fuente',type=Path);p.add_argument('salida',type=Path);a=p.parse_args()
    meta=json.loads((a.fuente/'valle.json').read_text());idx=json.loads(a.indice.read_text());raw=(a.fuente/'vias.bin').read_bytes()
    res=informe(idx,meta,raw);assert res['lanes_automotor_no_utilizados']==754 and len(res['controles'])==20
    a.salida.mkdir();(a.salida/'x1-palmas-centro.json').write_text(json.dumps(res,ensure_ascii=False,indent=1,allow_nan=False))
    print('X1 PALMAS-CENTRO',json.dumps({k:v for k,v in res.items() if k not in ('tramos','controles','componentes_geom','fuente')},ensure_ascii=False))
if __name__=='__main__':main()
