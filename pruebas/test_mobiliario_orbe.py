import json,sys,tempfile,unittest,importlib.util
from pathlib import Path
RAIZ=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(RAIZ/'mundo/tuberia'))
from mobiliario_orbe import compilar
from empaquetar import exportar
spec=importlib.util.spec_from_file_location('escena',RAIZ/'mundo/tuberia/preparar-escena-orbe.py')
escena=importlib.util.module_from_spec(spec);spec.loader.exec_module(escena)
class Mobiliario(unittest.TestCase):
    def test_compilacion(self):
        cfg=json.loads((RAIZ/'docs/orbe/ambiente-v1.json').read_text())
        g3=json.loads((RAIZ/'docs/arte/plaza-rotativa-y-reconciliacion-g3.json').read_text())
        with tempfile.TemporaryDirectory() as d:
            a,b=Path(d)/'escena',Path(d)/'datos'
            escena.preparar(RAIZ/'mundo/orbe',a,cfg)
            exportar(a,b,exigir_relieve=True)
            r=compilar(b,g3)
            self.assertEqual(r,compilar(b,g3))
            self.assertEqual(len(r['piezas'])+len(r['rechazos']),27)
            self.assertGreaterEqual(len(r['piezas']),10)
            self.assertEqual(len({o['id'] for o in r['piezas']+r['rechazos']}),27)
            self.assertTrue(all(len(o['huella'])==4 and o['altura_m']>0 for o in r['piezas']))
            self.assertTrue(r['adoquin']['adaptar_relieve'])
            ss=[json.loads(f.read_text()) for f in a.glob('*.json') if f.name!='indice.json']
            nodos={n['id'] for s in ss for n in s['nodos'] if n['cruce']=='semaforo'}
            self.assertEqual({o['nodo'] for o in r['semaforos']+r['semaforos_rechazados']},nodos)
            self.assertEqual(len(r['semaforos'])+len(r['semaforos_rechazados']),len(nodos))
            self.assertGreaterEqual(len(r['semaforos']),5)
            self.assertTrue(all(len(o['huella'])==4 for o in r['semaforos']))
            print('SEMÁFOROS:',len(r['semaforos']),'aceptados;',len(r['semaforos_rechazados']),'rechazados;',json.dumps(r['semaforos_rechazados'],ensure_ascii=False))
            pal=json.loads((RAIZ/'docs/arte/paletas-run-city.json').read_text())
            self.assertEqual(len(pal['barrios_orbe']),15)
            self.assertTrue(all(len(z['fachadas'])==4 for z in pal['barrios_orbe']))
            print('MOBILIARIO G-3:',len(r['piezas']),'aceptadas;',len(r['rechazos']),'rechazadas;',json.dumps(r['rechazos'],ensure_ascii=False))
if __name__=='__main__':unittest.main()
