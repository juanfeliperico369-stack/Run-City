#!/usr/bin/env python3
"""Transfiere las fichas de Motor City al marco absoluto #50. No emite geometría ni simula coordenadas faltantes."""
import argparse,json,math,hashlib
from pathlib import Path
def construir(plan,cat,alt,meta):
    assert cat['total_sitios']==len(cat['sitios'])==30
    assert meta['lon0']==-75.7 and meta['latN']==6.46
    assert abs(meta['ky']*meta['tile']-110574)<.001
    K=111320*math.cos(math.radians((6.46+6.015)/2))
    assert abs(K-meta['kx']*meta['tile'])<.1
    hits=[];ids=set()
    for h in cat['sitios']:
        i=h['id'];assert i not in ids;ids.add(i)
        p=h['coordenadas'];lat,lon=p['lat'],p['lon']
        x=(lon+75.7)*K;z=(lat-6.015)*110574
        assert 0<=x<=meta['W']*meta['tile'] and 0<=z<=(6.46-6.015)*110574
        assert abs(x-h['mc4']['x'])<=10 and abs((6.46-lat)*110574-h['mc4']['y'])<=10
        nombre=plan['alias'].get(i,h['nombre'])
        hits.append({'id':i,'nombre_visible':nombre,'categoria':h['categoria'],'posicion_m':[round(x,3),round(z,3)],'sector':f'V{int(x//250)}_{int(z//250)}','coordenadas_fuente':p,'estado':'punto_de_ficha_por_cotejar','prioridad':'hero' if i in plan['hero'] else 'hito_obligatorio','dimensiones_referencia':h['dimensiones'],'presupuesto_tris_referencia':h['presupuesto_tris'],'materiales_referencia':h['materiales'],'colores_referencia':h['colores_hex'],'rasgos_referencia':h['rasgos'],'marca_visible':i=='coltejer','nota':'Ficha preexistente: ni altura ni huella certificadas; no sustituir por malla duplicada.'})
    assert len({x['id'] for x in plan['pendientes']})==len(plan['pendientes'])
    assert not ids.intersection(x['id'] for x in plan['pendientes'])
    assert all(x['coordenadas'] is None for x in plan['pendientes'])
    assert next(h for h in hits if h['id']=='coltejer')['nombre_visible']=='Edificio Coltejer'
    assert next(h for h in hits if h['id']=='edificio_epm')['nombre_visible']=='Edificio Inteligente del Río'
    # Son registros de geometría de fuentes, no estructuras distintas. Conservamos sólo conteos aquí; el motor recibe alturas.json.
    assert alt['q']>0 and alt['puentes'] and alt['tuneles']
    return {'version':1,'estado':'inventario de referencias, no escena 3D','fuente_fichas':cat['autor'],'marco':{'x':'este','z':'norte','sector_m':250,'lon0':-75.7,'latS':6.015,'m_por_grado':[K,110574]},'hitos':hits,'pendientes':plan['pendientes'],'infraestructura_fuente':{'registros_puente':len(alt['puentes']),'registros_tunel':len(alt['tuneles']),'registros_metro_altura':len(alt['metro']),'fuente':alt['fuente'],'aviso':'No confundir registros con número de puentes o túneles únicos.'},'movilidad':{'metro':plan['metro'],'encicla':plan['encicla']},'combustible':plan['combustible'],'agua':plan['agua'],'biomas':plan['biomas'],'iluminacion':plan['iluminacion'],'fuentes':plan['fuentes']}
def main():
    p=argparse.ArgumentParser();p.add_argument('repo_fuente',type=Path);p.add_argument('plan',type=Path);p.add_argument('salida',type=Path);a=p.parse_args()
    paths={'cat':a.repo_fuente/'motor-city/docs/sitios/sitios.json','alt':a.repo_fuente/'src/data/alturas.json','meta':a.repo_fuente/'src/data/valle.json'}
    data={k:json.loads(v.read_text()) for k,v in paths.items()};plan=json.loads(a.plan.read_text())
    out=construir(plan,**data);out['sha256_fuentes']={k:hashlib.sha256(v.read_bytes()).hexdigest() for k,v in paths.items()}
    a.salida.mkdir(exist_ok=False);(a.salida/'hitos-valle.json').write_text(json.dumps(out,ensure_ascii=False,indent=1,allow_nan=False)+'\n')
    print('HITOS F3',json.dumps({'fichas_reutilizadas':len(out['hitos']),'pendientes':len(out['pendientes']),'sectores_hito':len(set(h['sector'] for h in out['hitos'])),'infraestructura':out['infraestructura_fuente']},ensure_ascii=False))
if __name__=='__main__':main()
