import copy
import json
import struct
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'mundo' / 'tuberia'))
from empaquetar import (empaquetar, desempaquetar, exportar, json_canonico,
                         CABECERA, MAGIA, LIMITE, validar_costuras)

FIXTURE = ROOT / 'pruebas' / 'fixtures' / 'sectores' / 'ejemplo.json'


class RCS1(unittest.TestCase):
    def setUp(self):
        self.s = json.loads(FIXTURE.read_text(encoding='utf-8'))

    def test_roundtrip_y_determinismo(self):
        self.s['barrio'] = 'Edición Neón'
        self.s['objetos'][0]['altura_m'] = 5.125
        self.s['hitos'] = [{'id': 'emsay', 'posicion': [10, 20]}]
        blob = empaquetar(self.s)
        self.assertEqual(desempaquetar(blob), self.s)
        self.assertEqual(blob, empaquetar(copy.deepcopy(self.s)))
        self.assertLessEqual(len(blob), LIMITE)

    def test_atajo_roundtrip(self):
        self.s['tramos'][0]['atajo'] = {'tipo': 'plaza', 'recompensa': 2.0}
        self.assertEqual(desempaquetar(empaquetar(self.s)), self.s)
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            fuente = d / 'fuente'
            fuente.mkdir()
            (fuente / 'ejemplo.json').write_bytes(json_canonico(self.s))
            indice = {'version': 1, 'tamano_m': 250, 'sectores': [
                {'id': 'ejemplo', 'url': 'ejemplo.json', 'x': 125, 'z': 125, 'dependencias': []}]}
            (fuente / 'indice.json').write_text(json.dumps(indice), encoding='utf-8')
            salida = d / 'resultado'
            item = exportar(fuente, salida)['sectores'][0]
            self.assertEqual(desempaquetar((salida / item['url_binaria']).read_bytes()), self.s)
            self.assertEqual(json.loads((salida / item['url']).read_bytes()), self.s)

    def test_relieve(self):
        self.s['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [1, 2, 3, 4],
                             'fuente': 'fixture sintético'}
        self.assertEqual(desempaquetar(empaquetar(self.s)), self.s)
        self.s['relieve']['alturas_m'].pop()
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_relieve_sin_fuente(self):
        self.s['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [1, 2, 3, 4]}
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_truncado_y_magic(self):
        b = empaquetar(self.s)
        for corrupto in (b[:-1], b'XXXX' + b[4:], b + b'x'):
            with self.subTest(corrupto=len(corrupto)):
                with self.assertRaises(ValueError):
                    desempaquetar(corrupto)

    def test_crc(self):
        b = bytearray(empaquetar(self.s))
        b[12] ^= 1
        with self.assertRaises(ValueError):
            desempaquetar(b)

    def test_longitud_falsa_y_expansion_acotada(self):
        b = empaquetar(self.s)
        _, n, m, crc = CABECERA.unpack_from(b)
        for falso in (n - 1, LIMITE + 1):
            with self.assertRaises(ValueError):
                desempaquetar(CABECERA.pack(MAGIA, falso, m, crc) + b[16:])

    def test_json_grande(self):
        self.s['relleno'] = 'x' * LIMITE
        with self.assertRaises(ValueError):
            empaquetar(self.s)

    def test_costuras_distinta_resolucion(self):
        a = copy.deepcopy(self.s)
        b = copy.deepcopy(self.s)
        b.update(id='b', origen=[250, 0])
        a['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [0, 1, 2, 5], 'fuente': 'fixture'}
        b['relieve'] = {'nx': 2, 'nz': 3, 'alturas_m': [1, 1, 3, 3, 5, 5], 'fuente': 'fixture'}
        validar_costuras([a, b], exigir_relieve=True)
        b['relieve']['alturas_m'][2] += .1
        with self.assertRaisesRegex(ValueError, 'costura'):
            validar_costuras([a, b])

    def test_costura_sur_y_esquina(self):
        a = copy.deepcopy(self.s)
        b = copy.deepcopy(self.s)
        a['relieve'] = {'nx': 2, 'nz': 2, 'alturas_m': [0, 1, 2, 5], 'fuente': 'fixture'}
        b.update(id='b', origen=[0, 250], relieve={'nx': 2, 'nz': 2, 'alturas_m': [2, 5, 3, 6], 'fuente': 'fixture'})
        validar_costuras([a, b])
        b['origen'] = [250, 250]
        with self.assertRaisesRegex(ValueError, 'esquina'):
            validar_costuras([a, b])
        b['relieve']['alturas_m'][0] = 5
        validar_costuras([a, b])
        b['origen'] = [250, -250]
        b['relieve']['alturas_m'][2] = 1
        validar_costuras([a, b])
        b['relieve']['alturas_m'][2] = 2
        with self.assertRaisesRegex(ValueError, 'esquina'):
            validar_costuras([a, b])

    def test_relieve_estricto_y_cuadricula(self):
        validar_costuras([self.s])
        with self.assertRaisesRegex(ValueError, 'relieve ausente'):
            validar_costuras([self.s], exigir_relieve=True)
        b = copy.deepcopy(self.s)
        b.update(id='b', origen=[251, 0])
        with self.assertRaisesRegex(ValueError, 'alineado'):
            validar_costuras([self.s, b])
        b['origen'] = [0, 0]
        with self.assertRaisesRegex(ValueError, 'superpuestas'):
            validar_costuras([self.s, b])

    def test_exportacion_integrada(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            entrada = d / 'fuente'
            entrada.mkdir()
            (entrada / 'ejemplo.json').write_bytes(FIXTURE.read_bytes())
            idx = {'version': 1, 'tamano_m': 250,
                   'sectores': [{'id': 'ejemplo', 'url': 'ejemplo.json',
                                 'x': 125, 'z': 125, 'dependencias': []}]}
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            salida = d / 'resultado'
            indice = exportar(entrada, salida)
            item = indice['sectores'][0]
            raw = (salida / item['url']).read_bytes()
            blob = (salida / item['url_binaria']).read_bytes()
            self.assertEqual(raw, json_canonico(self.s))
            self.assertEqual(desempaquetar(blob), self.s)
            self.assertEqual(item['bytes_json'], len(raw))
            self.assertEqual(item['bytes_binarios'], len(blob))
            print(f'FIXTURE: JSON={len(raw)} bytes, RCS1={len(blob)} bytes')
            self.assertEqual((entrada / 'ejemplo.json').read_bytes(), FIXTURE.read_bytes())
            with self.assertRaises(ValueError):
                exportar(entrada, salida)
            idx['sectores'][0]['dependencias'] = ['ausente']
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            with self.assertRaises(ValueError):
                exportar(entrada, d / 'invalido')
            self.assertFalse((d / 'invalido').exists())
            idx['sectores'][0]['dependencias'] = []
            (entrada / 'indice.json').write_text(json.dumps(idx), encoding='utf-8')
            with self.assertRaisesRegex(ValueError, 'relieve ausente'):
                exportar(entrada, d / 'sin-dem', exigir_relieve=True)
            self.assertFalse((d / 'sin-dem').exists())

    def test_exportacion_rechaza_geometria(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            fuente = d / 'fuente'
            fuente.mkdir()
            self.s['tramos'][0]['ancho_m'] = 50
            (fuente / 'ejemplo.json').write_bytes(json_canonico(self.s))
            with self.assertRaisesRegex(ValueError, 'geometría rechazada'):
                exportar(fuente, d / 'salida')
            self.assertFalse((d / 'salida').exists())


if __name__ == '__main__':
    unittest.main()
