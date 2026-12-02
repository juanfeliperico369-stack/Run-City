#!/usr/bin/env python3
"""Compara la red publicada con todas las componentes antes del filtro. No altera la ciudad."""
import argparse, json, math
from pathlib import Path
from auditar_x1 import run
def firma(t):
    p=tuple(tuple(round(x,2) for x in v) for v in t['puntos'])
    return (t['nivel'],min(p,p[::-1]))
def comparar(informe):
    a=informe['centro'];b=informe['red_antes_del_filtro']
    pub={firma(t):t for t in a['tramos']};raw={firma(t):t for t in b['tramos']}
    if len(pub)!=len(a['tramos']) or len(raw)!=len(b['tramos']):raise ValueError('Geometrías duplicadas')
    comunes=pub.keys()&raw.keys();ausentes=pub.keys()-raw.keys();omitidos=raw.keys()-pub.keys()
    def total(keys,ts):return round(sum(ts[k]['longitud_m'] for k in keys),3)
    return {'publicada_m':a['longitud_m'],'fuente_completa_m':b['longitud_m'],
            'coincidentes':len(comunes),'publicados_sin_equivalencia':len(ausentes),
            'publicados_sin_equivalencia_m':total(ausentes,pub),'excluidos_o_distintos':len(omitidos),
            'excluidos_o_distintos_m':total(omitidos,raw),
            'componentes_fuente':b['componentes'],
            'nota':'Firma geométrica a 2 cm, por nivel, no por ID. Las diferencias pueden reflejar otra instantánea; no añadirlas automáticamente.'}
def main():
    p=argparse.ArgumentParser();p.add_argument('publicado',type=Path);p.add_argument('raw',type=Path);p.add_argument('salida',type=Path);a=p.parse_args()
    informe=run(a.publicado,a.raw);res=comparar(informe)
    a.salida.mkdir(exist_ok=False)
    (a.salida/'informe-x1-completo.json').write_text(json.dumps(informe,ensure_ascii=False,indent=1,allow_nan=False))
    (a.salida/'diferencias.json').write_text(json.dumps(res,ensure_ascii=False,indent=2,allow_nan=False))
    print('X1 COMPLETO',json.dumps({k:v for k,v in res.items() if k!='componentes_fuente'},ensure_ascii=False))
    assert res['fuente_completa_m']>0 and res['coincidentes']>0,'No hay coincidencias de fuente'
if __name__=='__main__':main()
