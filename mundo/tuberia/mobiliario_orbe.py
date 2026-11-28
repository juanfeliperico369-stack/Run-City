#!/usr/bin/env python3
"""Implantación G-3 sobre el mundo compilado, sin modificar objetos fuente.
Las piezas rechazadas se conservan en el diagnóstico, no en el render.
"""
import json, math, sys
from pathlib import Path
import importlib.util
from orbe import segmento_poligono, dentro, cortan
spec=importlib.util.spec_from_file_location('escena',Path(__file__).with_name('preparar-escena-orbe.py'))
escena=importlib.util.module_from_spec(spec);spec.loader.exec_module(escena)

def rect(x,z,w,l,rumbo):
    c,s=math.cos(rumbo),math.sin(rumbo)
    return [[x+c*a+s*b,z-s*a+c*b] for a,b in [(-w/2,-l/2),(w/2,-l/2),(w/2,l/2),(-w/2,l/2)]]

def toca(a,b):
    return any(dentro(p,b) for p in a) or any(dentro(p,a) for p in b) or any(cortan(p,q,u,v) for p,q in zip(a,a[1:]+a[:1]) for u,v in zip(b,b[1:]+b[:1]))

def compilar(entrada,diseno):
    idx=json.loads((entrada/'indice.json').read_text())
    ss=[json.loads((entrada/c['url']).read_text()) for c in idx['sectores']]
    s=next(c for c in ss if c['id']=='C2')
    vias=[t for c in ss for t in c['tramos']]
    objetos=[o for c in ss for o in c['objetos']]
    hitos=[h for c in ss for h in c.get('hitos',[]) if 'posicion' in h]
    g=diseno['mobiliario_y_adoquin_plaza_rotativa']
    piezas=[];rechazos=[];ids=set()
    for tipo,grupo in [('banca',g['bancas']),('farol',g['faroles'])]:
        for o in grupo:
            ident=o['id'];x,z=o['x'],o['z'];rumbo=o.get('rumbo',0)
            if ident in ids or not all(math.isfinite(n) for n in [x,z,rumbo]):raise ValueError('Mobiliario inválido: '+ident)
            ids.add(ident)
            # Dimensiones técnicas provisionales; el modelo definitivo deberá
            # caber en la misma envolvente de colisión.
            w,l,h=(1.8,.65,1.0) if tipo=='banca' else (.45,.45,o['altura_m'])
            pol=rect(x,z,w,l,rumbo);base=round(min(escena.altura(s,*q) for q in pol),3)
            razones=[]
            if any(segmento_poligono(a,b,pol,t['ancho_m']/2+.6) for t in vias for a,b in zip(t['puntos'],t['puntos'][1:])):razones.append('margen_vial')
            if any(toca(pol,v['huella']) for v in objetos if v['base_m']<=base+h and v['base_m']+v['altura_m']>=base):razones.append('edificio')
            if any(math.dist([x,z],v['posicion'])<2 for v in hitos):razones.append('hito')
            if any(toca(pol,v['huella']) for v in piezas):razones.append('mobiliario')
            if max(escena.altura(s,*q) for q in pol)-base>.5:razones.append('pendiente')
            if razones:rechazos.append({'id':ident,'razones':razones});continue
            piezas.append({'id':ident,'tipo':tipo,'modelo_id':o['modelo_id'],'x':x,'z':z,'y':base,'rumbo':rumbo,'ancho_m':w,'fondo_m':l,'altura_m':h,'huella':pol})
    # El disco de G-3 es decoración, no suelo físico. Se delega al render
    # la adaptación a la altura local; una placa horizontal ocultaría laderas.
    return {'version':1,'sector':'C2','firma_diseno':diseno['firma'],'fuente_diseno':'5821104b7ed7bb43de602dc63a0bf7d7225a8f52','piezas':piezas,'rechazos':rechazos,'adoquin':{**g['adoquin_plaza'],'adaptar_relieve':True,'colision':False}}

if __name__=='__main__':
    entrada,diseno,salida=map(Path,sys.argv[1:4])
    r=compilar(entrada,json.loads(diseno.read_text()))
    salida.write_text(json.dumps(r,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('MOBILIARIO G-3:',len(r['piezas']),'aceptadas;',len(r['rechazos']),'rechazadas;',json.dumps(r['rechazos'],ensure_ascii=False))
