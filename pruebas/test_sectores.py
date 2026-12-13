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

    def test_poligonos_invalidos(self):
        for huella in ([[10,20], [20,30], [10,30], [22,20]],
                       [[10,20], [20,20], [20,30], [10,20]]):
            with self.subTest(huella=huella):
                s = sector()
                s['objetos'][0]['huella'] = huella
                self.assertTrue(any('huella' in e for e in self.validar(s)))

    def test_superposicion_de_misma_red(self):
        s = sector()
        s['nodos'] += [{'id':'d','posicion':[20,10],'altura_m':0,'cruce':'ninguno'},
                       {'id':'e','posicion':[50,10],'altura_m':0,'cruce':'ninguno'}]
        s['tramos'].append(dict(s['tramos'][0], id='solape', desde='d', hasta='e', puntos=[[20,10],[50,10]]))
        self.assertTrue(any('superpuestos' in e for e in self.validar(s)))

    def test_encuentro_colineal_exige_nodo_compartido(self):
        s = sector()
        s['nodos'] += [{'id':'d','posicion':[40,10],'altura_m':0,'cruce':'ninguno'},
                       {'id':'e','posicion':[60,10],'altura_m':0,'cruce':'ninguno'}]
        s['tramos'].append(dict(s['tramos'][0], id='contacto', desde='d', hasta='e', puntos=[[40,10],[60,10]]))
        self.assertTrue(any('cruce sin nodo compartido' in e for e in self.validar(s)))

    def test_segundo_cruce_no_queda_oculto_por_nodo_compartido(self):
        s = sector()
        s['objetos'] = []
        s['nodos'] = [{'id':'a','posicion':[10,10],'altura_m':0,'cruce':'semaforo'},
                      {'id':'b','posicion':[60,50],'altura_m':0,'cruce':'ninguno'},
                      {'id':'c','posicion':[70,1],'altura_m':0,'cruce':'ninguno'}]
        s['tramos'][0].update(desde='a', hasta='b', puntos=[[10,10],[60,10],[60,50]])
        s['tramos'][1].update(desde='a', hasta='c', puntos=[[10,10],[30,30],[50,1],[70,1]])
        self.assertTrue(any('cruce sin nodo compartido' in e for e in self.validar(s)))

    def test_tramo_autointersectado(self):
        s = sector()
        s['tramos'][0]['puntos'] = [[10,10],[30,30],[10,30],[30,10],[40,10]]
        self.assertTrue(any('autointersectado' in e for e in self.validar(s)))

    def test_sector_invalido_no_contamina_los_demas(self):
        a, b = sector(), sector()
        a['tramos'][0]['ancho_m'] = -1
        with tempfile.TemporaryDirectory() as d:
            rutas = [Path(d) / 'a.json', Path(d) / 'b.json']
            for ruta, datos in zip(rutas, (a, b)):
                ruta.write_text(json.dumps(datos), encoding='utf-8')
            errores = validar(rutas)
        self.assertEqual(len(errores), 1)
        self.assertIn('ancho_m', errores[0])

    def test_numero_excesivo_y_objeto_json_duplicado(self):
        s = sector()
        s['nodos'][0]['altura_m'] = 10**400
        self.assertTrue(self.validar(s))
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'dup.json'
            p.write_text('{"version":1,"version":1}', encoding='utf-8')
            self.assertTrue(any('duplicado' in e for e in validar([p])))

    def test_salida_cli_invalida(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'malo.json'
            p.write_text('{}')
            r = subprocess.run([sys.executable, str(ROOT/'mundo/tuberia/orbe.py'), str(p)], capture_output=True, text=True)
            self.assertEqual(r.returncode, 1)
            self.assertIn('ERROR', r.stdout)


    def test_atajo_valido_y_compatible(self):
        for tipo in ('pasillo', 'plaza', 'rampa'):
            with self.subTest(tipo=tipo):
                s = sector()
                s['tramos'][1]['atajo'] = {'tipo': tipo, 'recompensa': 2.0}
                self.assertEqual(self.validar(s), [])

    def test_atajo_metadatos_invalidos(self):
        for valor in (None, [], {}, {'tipo': 'tunel', 'recompensa': 2},
                      {'tipo': 'plaza', 'recompensa': True},
                      {'tipo': 'plaza', 'recompensa': 0},
                      {'tipo': 'plaza', 'recompensa': 3.01},
                      {'tipo': 'plaza', 'recompensa': '2'},
                      {'tipo': 'plaza', 'recompensa': 2, 'extra': 1}):
            with self.subTest(valor=valor):
                s = sector()
                s['tramos'][1]['atajo'] = valor
                self.assertTrue(any('atajo' in e for e in self.validar(s)))

    def test_atajo_no_exime_huella(self):
        s = sector()
        s['tramos'][1]['atajo'] = {'tipo': 'pasillo', 'recompensa': 2}
        s['objetos'][0]['huella'] = [[40.5, 20], [42, 20], [42, 24], [40.5, 24]]
        self.assertTrue(any('edificio invade ciclo' in e for e in self.validar(s)))

    def test_atajo_no_exime_red_discontinua(self):
        s = sector()
        s['nodos'] += [{'id':'d','posicion':[100,100],'altura_m':0,'cruce':'ninguno'},
                       {'id':'e','posicion':[120,100],'altura_m':0,'cruce':'ninguno'}]
        s['tramos'].append(dict(s['tramos'][1], id='atajo_aislado', desde='d', hasta='e',
                                puntos=[[100,100],[120,100]], atajo={'tipo':'rampa','recompensa':1.5}))
        self.assertTrue(any('red ciclovia discontinua' in e for e in self.validar(s)))

    def validar_valle(self, s):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / 'sector.json'
            p.write_text(json.dumps(s), encoding='utf-8')
            return validar([p], ciclovia_por_pedazos=True)

    def test_valle_ciclovia_por_pedazos_que_llegan_a_una_calle(self):
        # (12‑dic) en el valle la ciclovía va entera, por pedazos, como en la ciudad: el segundo pedazo sale del nodo «a» de la calle
        s = sector()
        s['nodos'].append({'id': 'd', 'posicion': [10, 60], 'altura_m': 0, 'cruce': 'ninguno'})
        s['tramos'].append(dict(s['tramos'][1], id='ciclo2', desde='a', hasta='d', puntos=[[10, 10], [10, 60]]))
        s['nodos'][0]['cruce'] = 'cebra'
        self.assertEqual(self.validar_valle(s), [])
        self.assertTrue(any('red ciclovia discontinua' in e for e in self.validar(s)))   # en Orbe, la red sigue entera

    def test_valle_ciclovia_sendero_suelto(self):
        # un sendero de un parque, de 30 m, que no toca ninguna calle: es de verdad, y entra
        s = sector()
        s['nodos'] += [{'id': 'd', 'posicion': [100, 100], 'altura_m': 0, 'cruce': 'ninguno'}, {'id': 'e', 'posicion': [130, 100], 'altura_m': 0, 'cruce': 'ninguno'}]
        s['tramos'].append(dict(s['tramos'][1], id='sendero', desde='d', hasta='e', puntos=[[100, 100], [130, 100]]))
        self.assertEqual(self.validar_valle(s), [])

    def test_valle_ciclovia_retazo(self):
        # un retazo de 12 m no se alcanza a ver como ciclorruta: sale
        s = sector()
        s['nodos'] += [{'id': 'd', 'posicion': [100, 100], 'altura_m': 0, 'cruce': 'ninguno'}, {'id': 'e', 'posicion': [112, 100], 'altura_m': 0, 'cruce': 'ninguno'}]
        s['tramos'].append(dict(s['tramos'][1], id='retazo', desde='d', hasta='e', puntos=[[100, 100], [112, 100]]))
        self.assertTrue(any('1 pedazos de menos de 20 m' in e for e in self.validar_valle(s)))

    def test_valle_calle_discontinua(self):
        s = sector()
        s['nodos'] += [{'id': 'd', 'posicion': [100, 100], 'altura_m': 0, 'cruce': 'ninguno'}, {'id': 'e', 'posicion': [120, 100], 'altura_m': 0, 'cruce': 'ninguno'}]
        s['tramos'].append(dict(s['tramos'][0], id='aislada', desde='d', hasta='e', puntos=[[100, 100], [120, 100]]))
        self.assertTrue(any('red vial discontinua' in e for e in self.validar_valle(s)))

if __name__ == '__main__':
    unittest.main()
