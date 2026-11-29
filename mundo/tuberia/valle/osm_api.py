#!/usr/bin/env python3
"""Fallback acotado API OSM 0.6, cuatro teselas pequeñas, sin red en pruebas unitarias.
Conserva únicamente geometrías públicas y etiquetas pertinentes, no usuarios ni datos de edición personales.
La fecha es de adquisición HTTP, no la marca de sincronización de Overpass."""
import argparse, datetime as dt, email.utils, json, math, time
import urllib.request, urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path
from auditar_x1 import lonlat
KEYS={'highway','building','tourism','historic','railway','amenity','leisure','man_made','name','bicycle','access','cycleway','cycleway:left','cycleway:right','cycleway:both','layer','bridge','tunnel','width','lanes'}
def tags(el):return {t.attrib['k']:t.attrib['v'] for t in el.findall('tag') if t.attrib['k'] in KEYS}
def convertir(xmls,fecha):
    nodes={};ways={}
    for xml in xmls:
        root=ET.fromstring(xml)
        if root.tag!='osm' or root.get('version')!='0.6' or root.find('error') is not None:raise ValueError('Respuesta OSM incompleta')
        for el in root.findall('node'):
            n=int(el.attrib['id']);p={'lon':float(el.attrib['lon']),'lat':float(el.attrib['lat'])}
            if not all(math.isfinite(v) for v in p.values()):raise ValueError('Coordenada inválida')
            nodes[n]=(p,tags(el))
        for el in root.findall('way'):
            t=tags(el)
            if t and any(k in t for k in ('highway','building','tourism','historic','railway','amenity','leisure','man_made')):
                ways[int(el.attrib['id'])]=([int(n.attrib['ref']) for n in el.findall('nd')],t)
    elementos=[{'type':'node','id':i,**p,'tags':t} for i,(p,t) in sorted(nodes.items()) if any(k in t for k in ('tourism','historic','railway','amenity','leisure','man_made','building'))]
    for i,(refs,t) in sorted(ways.items()):
        if any(n not in nodes for n in refs):raise ValueError('Geometría OSM incompleta para vía '+str(i))
        if len(refs)>1:elementos.append({'type':'way','id':i,'tags':t,'geometry':[nodes[n][0] for n in refs]})
    if not elementos:raise ValueError('Sin geometrías')
    return {'osm3s':{'timestamp_osm_base':fecha,'timestamp_tipo':'adquisicion_api_0.6'},'fuente':'OpenStreetMap API 0.6; datos ODbL, sin relaciones ni campos de autor','elements':elementos}
def descargar(indice,salida):
    x,z,X,Z=indice['limites'];w,s=lonlat([x,z]);e,n=lonlat([X,Z]);w-=.0003;s-=.0003;e+=.0003;n+=.0003
    if (e-w)*(n-s)>.005:raise ValueError('Área fuera del alcance del cotejo Centro')
    m=(w+e)/2;k=(s+n)/2;xmls=[];fechas=[]
    for i,box in enumerate([(w,s,m,k),(m,s,e,k),(w,k,m,n),(m,k,e,n)]):
        url='https://api.openstreetmap.org/api/0.6/map?'+urllib.parse.urlencode({'bbox':','.join(f'{v:.8f}' for v in box)})
        req=urllib.request.Request(url,headers={'User-Agent':'RunCity-F3 territorial audit (public GitHub project)','Accept':'application/xml'})
        if i:time.sleep(2)
        with urllib.request.urlopen(req,timeout=35) as r:
            if r.status!=200:raise ValueError('HTTP '+str(r.status))
            raw=r.read(12*1024*1024+1)
            if len(raw)>12*1024*1024:raise ValueError('Tesela excede límite')
            if not r.headers.get('Date'):raise ValueError('Sin fecha HTTP')
            fechas.append(email.utils.parsedate_to_datetime(r.headers['Date']).astimezone(dt.timezone.utc))
            xmls.append(raw)
    fecha=max(fechas).isoformat(timespec='seconds').replace('+00:00','Z')
    res=convertir(xmls,fecha)
    res['osm3s']['ventana_adquisicion_utc']=[min(fechas).isoformat(),max(fechas).isoformat()]
    salida.write_text(json.dumps(res,ensure_ascii=False,separators=(',',':'),allow_nan=False))
    print('OSM API 0.6:',len(res['elements']),'elementos, adquisición',fecha)
def prueba():
    a=b'<osm version="0.6"><node id="1" lat="6.2" lon="-75.5" user="NO"><tag k="amenity" v="school"/><tag k="phone" v="NO"/></node><node id="2" lat="6.21" lon="-75.51"/><way id="3"><nd ref="1"/><nd ref="2"/><tag k="highway" v="cycleway"/></way></osm>'
    x=convertir([a,a],'2026-11-29T00:00:00Z');assert len(x['elements'])==2 and x['elements'][1]['geometry'][1]['lat']==6.21 and 'NO' not in json.dumps(x)
    try:convertir([b'<osm version="0.6"><way id="3"><nd ref="1"/><nd ref="2"/><tag k="highway" v="cycleway"/></way></osm>'],'2026-11-29T00:00:00Z')
    except ValueError:pass
    else:raise AssertionError('Se aceptó geometría incompleta')
    print('OK: API OSM XML, deduplicación y rechazo de geometría incompleta')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('indice',nargs='?',type=Path);p.add_argument('salida',nargs='?',type=Path);p.add_argument('--prueba',action='store_true');a=p.parse_args()
    if a.prueba:prueba()
    else:descargar(json.loads(a.indice.read_text()),a.salida)
