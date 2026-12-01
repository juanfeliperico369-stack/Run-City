#!/usr/bin/env python3
"""Inventario del raster municipal de Motor del Valle: sectores candidatos, NO geometría 3D.
La máscara es muestreada cada 8 casillas en build.py; no sustituye límites oficiales.
El marco absoluto coincide con craquear.py de Claude A (#50)."""
import argparse, collections, hashlib, json, math, zlib
from pathlib import Path
def inventariar(meta,raw,plan):
    W,H=meta['W'],meta['H']; tile=meta['tile']; mw,mh=meta['mW'],meta['mH']; eW,eH=meta['eW'],meta['eH']
    m=plan['marco']; T=m['sector_m']; kx=meta['kx']*tile; kz=meta['ky']*tile; alto=(m['latN']-m['latS'])*kz
    assert abs(meta['lon0']-m['lon0'])<1e-9 and abs(meta['latN']-m['latN'])<1e-9
    assert T==250 and abs(kz-110574)<1e-6 and mw==math.ceil(W/8) and mh==math.ceil(H/8)
    assert set(meta['munis'])==set(plan['municipios']) and len(meta['munis'])==10
    b=zlib.decompress(raw,-15)
    off=W*H+2*eW*eH
    assert len(b)>=off+mw*mh*4,'Raster truncado'
    mask=b[off:off+mw*mh]
    assert all(v<=len(meta['munis']) for v in mask),'Índice municipal inválido'
    stats={n:{'celdas_muestra':0,'area_aprox_m2':0,'sectores':set()} for n in meta['munis']}
    sectors=collections.defaultdict(lambda:collections.defaultdict(float))
    step=tile*8
    for j in range(mh):
        z0=max(0,alto-min((j+1)*step,H*tile));z1=min(alto,alto-j*step)
        if z1<=z0:continue
        for i in range(mw):
            v=mask[j*mw+i]
            if not v:continue
            name=meta['munis'][v-1];x0=i*step;x1=min((i+1)*step,W*tile)
            if x1<=x0:continue
            s=stats[name];s['celdas_muestra']+=1;s['area_aprox_m2']+=(x1-x0)*(z1-z0)
            for iz in range(math.floor(z0/T),math.ceil(z1/T)):
                for ix in range(math.floor(x0/T),math.ceil(x1/T)):
                    area=max(0,min(x1,(ix+1)*T)-max(x0,ix*T))*max(0,min(z1,(iz+1)*T)-max(z0,iz*T))
                    if area>0:
                        k=(ix,iz);sectors[k][name]+=area;s['sectores'].add(k)
    assert all(x['sectores'] for x in stats.values()),'Municipio sin cobertura en fuente'
    out=[]
    for (i,j),areas in sorted(sectors.items()):
        assert sum(areas.values())<=T*T+1e-5
        out.append({'id':f'V{i}-{j}','origen':[i*T,j*T],'municipios':{k:round(v,3) for k,v in sorted(areas.items())},'estado':'candidato_de_mascara_no_generado'})
    total=sum(x['area_aprox_m2'] for x in stats.values())
    assert abs(total-sum(sum(x['municipios'].values()) for x in out))<len(out)*.002+1
    return {'tipo':'inventario_mascara_municipal','marco':{**m,'m_por_grado':[kx,kz],'alto_fuente_m':alto},'raster':{'casillas':[W,H],'tile_m':tile,'muestra_m':step,'municipios':[mw,mh]},'municipios':{n:{'celdas_muestra':s['celdas_muestra'],'area_aprox_km2':round(s['area_aprox_m2']/1e6,3),'sectores_candidatos':len(s['sectores'])} for n,s in stats.items()},'sectores_candidatos':len(out),'sectores':out,'area_aprox_km2':round(total/1e6,3),'extension_oriental':{'estado':'no certificada: la fuente enmascara fuera del AMVA como montaña','rionegro':'requiere capa separada sin falsear máscara','olaya':'dentro de Medellín; máscara no prueba huella ni terminal'},'advertencia':'Muestreo de municipios cada 80 m; no es un límite legal, ni un índice de sectores renderizables, ni prueba de continuidad vial.'}
def main():
    p=argparse.ArgumentParser();p.add_argument('fuente',type=Path);p.add_argument('plan',type=Path);p.add_argument('salida',type=Path);a=p.parse_args()
    plan=json.loads(a.plan.read_text());meta=json.loads((a.fuente/'valle.json').read_text());raw=(a.fuente/'valle.bin').read_bytes()
    out=inventariar(meta,raw,plan)
    necesarios=['valle.json','valle.bin','vias.bin','vias-cota.bin','alturas.json','edificios-ligero.bin','edificios-ligero.json','red_metro.json','metroplus.json','sitios.bin','sitios.json']
    out['fuente']=plan['fuente'];out['archivos']={f:{'bytes':(a.fuente/f).stat().st_size,'sha256':hashlib.sha256((a.fuente/f).read_bytes()).hexdigest()} for f in necesarios}
    out['atribucion']=meta['src']
    a.salida.mkdir(exist_ok=False);(a.salida/'inventario-valle.json').write_text(json.dumps(out,ensure_ascii=False,indent=1,allow_nan=False)+'\n')
    print('VALLE INVENTARIO',json.dumps({k:out[k] for k in ('municipios','sectores_candidatos','area_aprox_km2','extension_oriental')},ensure_ascii=False))
if __name__=='__main__':main()
