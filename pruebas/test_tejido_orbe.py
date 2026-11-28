"""X-0: tejido y edificios emblemáticos compilados, sin cambiar grafo fuente."""
import importlib.util, json, sys, tempfile, unittest
from pathlib import Path

RAIZ=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(RAIZ/'mundo/tuberia'))
from empaquetar import exportar, LIMITE
from orbe import validar, segmento_poligono, distancia_punto_segmento
from carriles_orbe import lateral
spec=importlib.util.spec_from_file_location('escena',RAIZ/'mundo/tuberia/preparar-escena-orbe.py')
escena=importlib.util.module_from_spec(spec);spec.loader.exec_module(escena)

class Tejido(unittest.TestCase):
    def test_mundo_compilado(self):
        fuente=RAIZ/'mundo/orbe'
        cfg=json.loads((RAIZ/'docs/orbe/ambiente-v1.json').read_text())
        with tempfile.TemporaryDirectory() as d:
            a,b,c=(Path(d)/n for n in ('a','b','rcs'))
            n=escena.preparar(fuente,a,cfg)
            self.assertGreater(n,500,'densidad debe superar materialmente los 310 anteriores')
            escena.preparar(fuente,b,cfg)
            self.assertEqual({f.name:f.read_bytes() for f in a.glob('*.json')},
                             {f.name:f.read_bytes() for f in b.glob('*.json')})
            idx=json.loads((a/'indice.json').read_text())
            self.assertEqual(idx,json.loads((fuente/'indice.json').read_text()))
            objetos=[]; separados=[]
            for item in idx['sectores']:
                s=json.loads((a/item['url']).read_text());orig=json.loads((fuente/item['url']).read_text())
                for k in ('nodos','hitos','zona','origen','tamano_m'):
                    self.assertEqual(s.get(k),orig.get(k),k)
                self.assertEqual([t['id'] for t in s['tramos']],[t['id'] for t in orig['tramos']])
                for t,u in zip(s['tramos'],orig['tramos']):
                    for k in ('id','red','desde','hasta','nivel','ancho_m'):
                        self.assertEqual(t[k],u[k])
                    if 'circulacion' not in t:self.assertEqual(t,u);continue
                    self.assertEqual(t['puntos'][0],u['puntos'][0])
                    self.assertEqual(t['puntos'][-1],u['puntos'][-1])
                    self.assertTrue(all(distancia_punto_segmento(q,*u['puntos'])<=2.75000001 for q in t['puntos']))
                    self.assertEqual(t['circulacion']['ancho_calzada_restante_m'],5.5)
                    separados.append(t['id'])
                if s['zona']=='mar':self.assertEqual(s['objetos'],orig['objetos'])
                for o in s['objetos']:
                    objetos.append(o)
                    self.assertTrue(all(s['origen'][i]<=q[i]<=s['origen'][i]+s['tamano_m'] for q in o['huella'] for i in (0,1)))
            self.assertEqual(len(separados),31)
            print('CARRILES VERIFICADOS:',len(separados),separados)
            ids={o['id']:o for o in objetos}
            self.assertEqual(len(ids),len(objetos))
            self.assertEqual(ids['emsay']['huella'],[[1310,1150],[1395,1150],[1395,1225],[1310,1225]])
            self.assertEqual(ids['emsay_torre_reloj']['base_m']+ids['emsay_torre_reloj']['altura_m'],53)
            self.assertEqual(ids['emsay_azotea']['base_m']+ids['emsay_azotea']['altura_m'],43)
            self.assertIn('emsay_rotativa',ids);self.assertNotIn('quiosco_rotativa',ids)
            diseno=json.loads((RAIZ/'docs/arte/fachadas-y-densidad-orbe.json').read_text())
            g3=[o for g in [diseno['complejo_plaza_rotativa_c2'],*diseno['hitos_compuestos_regionales']] for o in g['volumenes'] if o['id'].startswith(('plaza_','aero_'))]
            self.assertEqual(len(g3),11)
            for o in g3:
                v=ids[o['id']];self.assertEqual(v['huella'],o['huella']);self.assertAlmostEqual(v['base_m']+v['altura_m'],o['base_m']+o['altura_m'],places=2);self.assertLessEqual(v['base_m'],o['base_m']);self.assertEqual(v['rol_color'],o['rol_color'])
            self.assertNotIn('emsay_podio_imprenta',ids)
            self.assertEqual(ids['cine_aire']['altura_m'],10)
            self.assertEqual(ids['bodega_postal']['altura_m'],16)
            self.assertEqual(ids['terminal_orbe']['altura_m'],16)
            self.assertEqual(validar(sorted(f for f in a.glob('*.json') if f.name!='indice.json')),[])
            empaquetado=exportar(a,c,exigir_relieve=True)
            self.assertEqual(len(empaquetado['sectores']),24)
            self.assertTrue(all(0<t['bytes_json']<=LIMITE and 0<t['bytes_binarios']<=LIMITE for t in empaquetado['sectores']))
            print('TEJIDO:',n,'genéricos;',len(objetos),'volúmenes; máximo JSON',max(t['bytes_json'] for t in empaquetado['sectores']),'B; RCS1',max(t['bytes_binarios'] for t in empaquetado['sectores']),'B')

if __name__=='__main__':unittest.main()
