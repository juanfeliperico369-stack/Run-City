import importlib.util
import tempfile
import unittest
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'herramientas/android/preparar-entrada.py'
spec=importlib.util.spec_from_file_location('entrada',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Entrada(unittest.TestCase):
 def prueba(self,entrada):
    with tempfile.TemporaryDirectory() as d:
        r=Path(d);dest=r/entrada;dest.mkdir(parents=True);(dest/'index.html').write_text('juego')
        (r/'index.html').write_text('<meta http-equiv="refresh" content="0; url='+entrada+'"><a href="'+entrada+'">Entrar</a>')
        (r/'VERSION.txt').write_text('Run-City=prueba\narmado=antigua\n')
        m.ajustar(r)
        self.assertRegex((r/'VERSION.txt').read_text(),r'armado=[a-f0-9]{20}')
        self.assertIn('entrada_android='+entrada+'index.html',(r/'VERSION.txt').read_text())
        html=(r/'index.html').read_text()
        self.assertIn('url='+entrada+'index.html"',html)
        self.assertIn('href="'+entrada+'index.html"',html)
        self.assertTrue((r/'sw.js').is_file())
        self.assertIn(entrada+'index.html',(r/'sw.js').read_text())
 def test_demo(self):self.prueba('juego/orbe/')
 def test_juego(self):self.prueba('juego/')
 def test_rechaza_entrada_ausente(self):
    with tempfile.TemporaryDirectory() as d:
        r=Path(d);(r/'index.html').write_text('<meta http-equiv="refresh" content="0; url=juego/orbe/">')
        with self.assertRaises(ValueError):m.ajustar(r)
 def test_salto_con_javascript(self):
    # (29-dic) la entrada de la web salta con JavaScript para conservar ?mundo= e ?idioma=; en el APK debe ir al archivo exacto
    for variante,destino in ((None,'juego/index.html'),('directo','juego/directo.html')):
        with tempfile.TemporaryDirectory() as d:
            r=Path(d);(r/'juego').mkdir();(r/'juego'/'index.html').write_text('juego');(r/'juego'/'directo.html').write_text('directo')
            real=(Path(__file__).resolve().parents[1]/'herramientas/construir-orbe.mjs').read_text(encoding='utf-8')
            salto=next(l for l in real.splitlines() if l.startswith("<script>location.replace('juego/'"))
            (r/'index.html').write_text('<title>Run City</title>'+salto+'<a href="juego/">Entrar</a>')
            m.ajustar(r,None,variante)
            html=(r/'index.html').read_text()
            self.assertIn("location.replace('"+destino+"'+location.search",html)
            self.assertNotIn("'juego/'",html)
 def test_directo(self):
    # (15-dic) la segunda versión, Run City Directo: su APK entra a juego/directo.html, con su título
    with tempfile.TemporaryDirectory() as d:
        r=Path(d);(r/'juego').mkdir();(r/'juego'/'index.html').write_text('juego');(r/'juego'/'directo.html').write_text('directo')
        (r/'index.html').write_text('<title>Run City</title><meta http-equiv="refresh" content="0; url=juego/"><a href="juego/">Entrar</a>')
        (r/'VERSION.txt').write_text('Run-City=prueba\n')
        m.ajustar(r,None,'directo')
        html=(r/'index.html').read_text()
        self.assertIn('url=juego/directo.html"',html)
        self.assertIn('href="juego/directo.html"',html)
        self.assertIn('<title>Run City Directo</title>',html)
        self.assertIn('variante=directo',(r/'VERSION.txt').read_text())
        with self.assertRaises(ValueError):m.ajustar(r,None,'otra')
