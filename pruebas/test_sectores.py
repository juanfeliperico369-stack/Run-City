import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'mundo' / 'tuberia'))
from orbe import validar


def sector():
    return {'version': 1, 'unidad': 'm', 'id': 'ejemplo', 'origen': [0, 0], 'tamano_m': 250,
            'nodos': [{'id': 'a', 'posicion': [10, 10], 'altura_m': 0, 'cruce': 'ninguno'},
                      {'id': 'b', 'posicion': [40, 10], 'altura_m': 0, 'cruce': 'semaforo'},
                      {'id': 'c', 'posicion': [40, 40], 'altura_m': 0, 'cruce': 'ninguno'}],
            'tramos': [{'id': 'calle', 'red': 'vial', 'desde': 'a', 'hasta': 'b', 'ancho_m': 6, 'pendiente': 0, 'nivel': 0, 'puntos': [[10, 10], [40, 10]]},
                       {'id': 'ciclo', 'red': 'ciclovia', 'desde': 'b', 'hasta': 'c', 'ancho_m': 2, 'pendiente': 0, 'nivel': 0, 'puntos': [[40, 10], [40, 40]]}],
            'objetos': [{'id': 'edificio', 'huella': [[12, 16], [16, 16], [16, 20], [12, 20]]}]}


class Sectores(unittest.TestCase):
    def validar(self, s):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'sector.json'
            p.write_text(json.dumps(s), encoding='utf-8')
            return validar([p])

    def test_valido(self):
        self.assertEqual(self.validar(sector()), [])

    def test_edificio_invade_borde_via(self):
        s = sector()
        s['objetos'][0]['huella'] = [[12, 12], [16, 12], [16, 16], [12, 16]]
        self.assertTrue(any('invade' in e for e in self.validar(s)))

    def test_red_discontinua(self):
        s = sector()
        s['nodos'] += [{'id': 'd', 'posicion': [100, 100], 'altura_m': 0, 'cruce': 'ninguno'}, {'id': 'e', 'posicion': [120, 100], 'altura_m': 0, 'cruce': 'ninguno'}]
        s['tramos'].append(dict(s['tramos'][0], id='aislado', desde='d', hasta='e', puntos=[[100,100],[120,100]]))
        self.assertTrue(any('discontinua' in e for e in self.validar(s)))

    def test_nodo_y_pendiente(self):
        s = sector()
        s['tramos'][0]['pendiente'] = 0.1
        s['tramos'][1]['hasta'] = 'ausente'
        errores = self.validar(s)
        self.assertTrue(any('pendiente' in e for e in errores))
        self.assertTrue(any('inexistente' in e for e in errores))

    def test_cruce_no_conectado(self):
        s = sector()
        s['nodos'] += [{'id':'d','posicion':[20,1],'altura_m':0,'cruce':'ninguno'}, {'id':'e','posicion':[20,20],'altura_m':0,'cruce':'ninguno'}]
        s['tramos'].append(dict(s['tramos'][1], id='cruce', desde='d', hasta='e', puntos=[[20,1],[20,20]]))
        self.assertTrue(any('cruce sin nodo' in e for e in self.validar(s)))

    def test_enlace_entre_sectores(self):
        a = sector()
        b = {'version': 1, 'unidad': 'm', 'id': 'vecino', 'origen': [250, 0], 'tamano_m': 250,
             'nodos': [{'id': 'd', 'posicion': [260, 10], 'altura_m': 0, 'cruce': 'ninguno'}],
             'tramos': [], 'objetos': []}
        a['tramos'].append(dict(a['tramos'][0], id='conexion', desde='b', hasta='d', puntos=[[40,10],[260,10]]))
        with tempfile.TemporaryDirectory() as d:
            rutas = [Path(d) / 'a.json', Path(d) / 'b.json']
            for ruta, datos in zip(rutas, (a, b)):
                ruta.write_text(json.dumps(datos), encoding='utf-8')
            self.assertEqual(validar(rutas), [])

    def test_sector_mayor_al_limite(self):
        s = sector()
        s['relleno'] = 'x' * 200001
        self.assertTrue(any('excede' in e for e in self.validar(s)))

    def test_salida_cli_invalida(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'malo.json'
            p.write_text('{}')
            r = subprocess.run([sys.executable, str(ROOT/'mundo/tuberia/orbe.py'), str(p)], capture_output=True, text=True)
            self.assertEqual(r.returncode, 1)
            self.assertIn('ERROR', r.stdout)

if __name__ == '__main__':
    unittest.main()
