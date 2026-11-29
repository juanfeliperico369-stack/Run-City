"""Pruebas del lector X-1 con datos sintéticos, sin fuentes externas ni red."""
import copy
import importlib.util
import json
import struct
import tempfile
import unittest
import zlib
from pathlib import Path

MODULO = Path(__file__).resolve().parents[1] / 'mundo/tuberia/auditar_red_ciclo.py'
spec = importlib.util.spec_from_file_location('auditar_red_ciclo', MODULO)
auditoria = importlib.util.module_from_spec(spec)
spec.loader.exec_module(auditoria)


def carretera(k, nombre, puntos, ancho=5):
    # x,y son enteros cuantizados; el primer punto también se guarda como delta.
    acumulado = (0, 0)
    datos = bytearray(struct.pack('<BHHBH', k, nombre, 0, ancho, len(puntos)))
    for x, y in puntos:
        datos += struct.pack('<hh', x-acumulado[0], y-acumulado[1]); acumulado = (x, y)
    return bytes(datos)


def deflate(raw):
    c = zlib.compressobj(wbits=-15)
    return c.compress(raw) + c.flush()


class AuditarRedCiclo(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.vias = Path(self.tmp.name) / 'vias.bin'; self.meta = Path(self.tmp.name) / 'valle.json'
        # Los extremos quedan fuera de la caja, pero el segmento pasa por ella.
        self.raw = struct.pack('<I', 3) + carretera(5, 1, [(0, 4), (8, 4)]) + carretera(5, 0, [(20, 20), (24, 24)]) + carretera(1, 1, [(0, 0), (8, 8)])
        self.m = {'v': 3, 'tile': 10, 'vq': 4, 'kx': 1, 'ky': 1, 'lon0': -75, 'latN': 6,
                  'viasB': len(self.raw), 'vias': 3, 'calles': ['Prueba'], 'src': 'Fuente sintética, sin licencia geográfica'}
        self.guardar()

    def guardar(self, raw=None, meta=None):
        self.vias.write_bytes(deflate(self.raw if raw is None else raw))
        self.meta.write_text(json.dumps(self.m if meta is None else meta), encoding='utf-8')

    def ejecutar(self, caja=(-74.8, 4.8, -73.2, 5.2)):
        return auditoria.auditar(self.vias, self.meta, caja)

    def test_interseccion_cruza_bbox_conversion_y_procedencia(self):
        resultado = self.ejecutar()
        self.assertEqual(resultado['tipo'], 'auditoria_no_jugable')
        self.assertEqual(resultado['resumen']['vias_tipo_5_totales'], 2)
        self.assertEqual(resultado['resumen']['candidatos_que_intersectan_bbox'], 1)
        c = resultado['candidatos'][0]
        self.assertEqual(c['coordenadas_lon_lat'], [[-75.0, 5.0], [-73.0, 5.0]])
        self.assertEqual(c['longitud_completa_m_aprox'], 20)
        self.assertEqual(c['nombre'], 'Prueba')
        for k in ('ancho_m', 'pendiente', 'senales', 'identificadores_osm'):
            self.assertIsNone(c[k])
        self.assertEqual(len(resultado['fuente']['vias_sha256']), 64)
        self.assertIn('sin licencia geográfica', resultado['fuente']['atribucion_declarada_en_meta'])

    def test_fuera_no_cuenta_y_limites_invalidos(self):
        self.assertEqual(self.ejecutar((-72, 3, -71, 4))['candidatos'], [])
        for caja in ((-75, 5, -75, 6), (-181, 0, 0, 1), (-75, 5, float('nan'), 6)):
            with self.subTest(caja=caja), self.assertRaises(ValueError): self.ejecutar(caja)

    def test_truncado_y_bytes_extra(self):
        comprimido = self.vias.read_bytes()
        for datos in (comprimido[:-1], comprimido+b'basura'):
            with self.subTest(datos=len(datos)):
                self.vias.write_bytes(datos)
                with self.assertRaises(ValueError): self.ejecutar()

    def test_cabecera_puntos_y_nombre_corruptos(self):
        for raw in (struct.pack('<I', 3)+self.raw[4:-1], struct.pack('<I', 3)+carretera(5, 2, [(0,0),(1,1)])+self.raw[4+len(carretera(5,1,[(0,4),(8,4)])):]):
            meta = dict(self.m, viasB=len(raw)); self.guardar(raw, meta)
            with self.assertRaises(ValueError): self.ejecutar()

    def test_rechaza_incompatibilidad_y_metadata_invalida(self):
        for clave, valor in (('v', 2), ('vq', 0), ('kx', False), ('vias', 4), ('viasB', len(self.raw)+1), ('src', '')):
            with self.subTest(clave=clave):
                meta = copy.deepcopy(self.m); meta[clave] = valor; self.guardar(meta=meta)
                with self.assertRaises(ValueError): self.ejecutar()


if __name__ == '__main__':
    unittest.main()
