#!/usr/bin/env python3
"""Audita G-3 contra el grafo y relieve que realmente consume Orbe.
No modifica diseño, sectores ni hitos; distingue solape por sustitución de
una invasión vial, cota flotante, y conflicto con puntos narrativos.
"""
import json, math, sys
from pathlib import Path
import importlib.util
from orbe import segmento_poligono, dentro, poligono_simple

spec=importlib.util.spec_from_file_location('escena',Path(__file__).with_name('preparar-escena-orbe.py'))
escena=importlib.util.module_from_spec(spec);spec.loader.exec_module(escena)

def caja(pol):
    return (min(p[0] for p in pol),min(p[1] for p in pol),max(p[0] for p in pol),max(p[1] for p in pol))

def solape(a,b):
    return max(a[0],b[0])<min(a[2],b[2]) and max(a[1],b[1])<min(a[3],b[3])

def muestras(pol):
    a,b,c,d=caja(pol)
    nx=max(1,math.ceil((c-a)/5));nz=max(1,math.ceil((d-b)/5))
    return [p for i in range(nx+1) for j in range(nz+1)
            if dentro(p:=[a+(c-a)*i/nx,b+(d-b)*j/nz],pol)] + pol

def auditar(entrada,cfg,diseno):
    idx=json.loads((entrada/'indice.json').read_text())
    ss=[json.loads((entrada/c['url']).read_text()) for c in idx['sectores']]
    por_id={s['id']:s for s in ss}
    tr=[t for s in ss for t in s['tramos']]
    orig=[o for s in ss for o in s['objetos']]
    hitos=[h for s in ss for h in s.get('hitos',[]) if 'posicion' in h]
    for s in ss:
        r=s['relieve'];ox,oz=s['origen'];tam=s['tamano_m']
        r['alturas_m']=[escena.transformar_altura(ox+i*tam/(r['nx']-1),oz+j*tam/(r['nz']-1),r['alturas_m'][j*r['nx']+i],cfg) for j in range(r['nz']) for i in range(r['nx'])]
    grupos=[diseno['complejo_plaza_rotativa_c2'],*diseno['hitos_compuestos_regionales']]
    propuestos=[(g['sector'],o) for g in grupos for o in g['volumenes']]
    resultados=[]
    for sid,o in propuestos:
        s=por_id[sid];pol=o['huella'];b=o['base_m'];h=o['altura_m'];bb=caja(pol)
        if not poligono_simple(pol) or not math.isfinite(b) or not math.isfinite(h) or h<=0:raise ValueError('Geometría inválida '+o['id'])
        ox,oz=s['origen'];tam=s['tamano_m']
        fuera=not all(ox<=x<=ox+tam and oz<=z<=oz+tam for x,z in pol)
        ps=muestras(pol)
        vias=sorted(t['id'] for t in tr if any(segmento_poligono(a,b,pol,t['ancho_m']/2+5) for a,b in zip(t['puntos'],t['puntos'][1:])))
        agua=any(escena.rio(p,cfg)[0]<cfg['rio']['ancho_m']/2+cfg['rio']['banco_m']+5 or escena.mar_factor(*p,cfg)>.05 for p in ps)
        ocupados=sorted(x['id'] for x in orig if solape(bb,caja(x['huella'])))
        pistas=sorted(x['id'] for x in hitos if dentro(x['posicion'],pol) and b<=x.get('altura_m',b)<=b+h)
        soportes=sorted(x['id'] for sid2,x in propuestos if sid==sid2 and x['id']!=o['id'] and abs(x['base_m']+x['altura_m']-b)<.001 and solape(bb,caja(x['huella'])))
        hs=[] if fuera else [escena.altura(s,*q) for q in ps]
        flotante=bool(hs and b>max(hs)+.5 and not soportes)
        enterrado=bool(hs and b+h<=max(hs))
        # Las huellas de un mismo edificio apilado son intencionales; en
        # cambio hay que revisar las pistas dentro de un sólido y reemplazos.
        bloqueos=[]
        if fuera:bloqueos.append('fuera_de_sector')
        if vias:bloqueos.append('margen_vial')
        if agua:bloqueos.append('margen_hidrografico')
        if flotante:bloqueos.append('base_flotante')
        if enterrado:bloqueos.append('cubierta_bajo_terreno')
        if pistas:bloqueos.append('hito_dentro_del_solido')
        resultados.append({'id':o['id'],'sector':sid,'bloqueos':bloqueos,'vias':vias,'hitos':pistas,'solapa_fuente':ocupados,'soportes_propuestos':soportes,'relieve_m':[round(min(hs),2),round(max(hs),2)] if hs else None,'base_m':b,'altura_m':h})
    zonas=[]
    for perfil in diseno['perfiles_densidad_por_barrio']:
        for sid in perfil['sectores']:
            real=por_id[sid]['zona']
            if real!=perfil['zona_id']:zonas.append({'sector':sid,'diseno':perfil['zona_id'],'grafo':real})
    return {'firma_diseno':diseno['firma'],'fuente_diseno':('5821104b7ed7bb43de602dc63a0bf7d7225a8f52' if diseno['version']==2 else 'f85f408496f7973dc1b5ebd91ed00350319ee4c3'),'total':len(resultados),'compatibles_sin_alertas':sum(not x['bloqueos'] for x in resultados),'volumenes':resultados,'zonas_discrepantes':zonas}

if __name__=='__main__':
    entrada,cfg,diseno=map(Path,sys.argv[1:4])
    r=auditar(entrada,json.loads(cfg.read_text()),json.loads(diseno.read_text()))
    print(json.dumps(r,ensure_ascii=False,indent=2))
