import json,sys,unittest
from pathlib import Path
RAIZ=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(RAIZ/'mundo/tuberia'))
from auditar_g3 import auditar
class G3(unittest.TestCase):
    def test_auditoria_determinista(self):
        cfg=json.loads((RAIZ/'docs/orbe/ambiente-v1.json').read_text())
        diseno=json.loads((RAIZ/'docs/arte/fachadas-y-densidad-orbe.json').read_text())
        r=auditar(RAIZ/'mundo/orbe',cfg,diseno)
        self.assertEqual(r['total'],22)
        self.assertEqual(len({v['id'] for v in r['volumenes']}),22)
        self.assertTrue(all(v['relieve_m'] is not None for v in r['volumenes']))
        self.assertEqual(r,auditar(RAIZ/'mundo/orbe',cfg,diseno))
        self.assertIn('emsay',next(v for v in r['volumenes'] if v['id']=='emsay_podio_imprenta')['solapa_fuente'])
        self.assertTrue(r['zonas_discrepantes'])
        print('G3:',json.dumps(r,ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':unittest.main()
