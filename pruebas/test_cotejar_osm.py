import importlib.util
import unittest
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'mundo/tuberia/cotejar_osm.py'
spec=importlib.util.spec_from_file_location('cotejo',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Cotejo(unittest.TestCase):
 def datos(self):
    a={'bbox_lon_lat':[-75.58,6.24,-75.56,6.26],'fuente':{'sha':'sintetica'},'candidatos':[]}
    for i in range(20):
        lat=6.2405+i*.0008
        a['candidatos'].append({'indice_local':i,'nombre':None,'coordenadas_lon_lat':[[-75.59,lat],[-75.55,lat]]})
    o={'osm3s':{'timestamp_osm_base':'2026-01-01T00:00:00Z'},'elements':[]}
    for i,c in enumerate(a['candidatos']):
        lat=c['coordenadas_lon_lat'][0][1]
        o['elements'].append({'type':'way','id':i+1,'tags':{'highway':'cycleway'},'geometry':[{'lon':-75.58,'lat':lat},{'lon':-75.56,'lat':lat}]})
    return a,o
 def test_20_y_clip(self):
    a,o=self.datos();r=m.cotejar(a,o)
    self.assertEqual(r['resumen'],{'evaluados':20,'coincidentes':20})
    self.assertTrue(all(-75.58<=p['lon_lat'][0]<=-75.56 for p in r['puntos']))
 def test_no_inventa_puntos(self):
    a,o=self.datos();a['candidatos']=a['candidatos'][:19]
    with self.assertRaises(ValueError):m.cotejar(a,o)
 def test_fecha_y_respuesta_parcial(self):
    a,o=self.datos();o['remark']='timeout'
    with self.assertRaises(ValueError):m.cotejar(a,o)
    o.pop('remark');o['osm3s']={}
    with self.assertRaises(ValueError):m.cotejar(a,o)
 def test_excluye_no_acceso(self):
    self.assertIsNone(m.clase({'highway':'cycleway','bicycle':'no'}))
    self.assertIsNone(m.clase({'highway':'residential','cycleway':'no'}))
    self.assertEqual(m.clase({'highway':'residential','cycleway:right':'lane'}),'etiqueta_ciclista_en_via')
