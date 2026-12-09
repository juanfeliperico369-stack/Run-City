"""Las capas abiertas oficiales para el escaneo de lo genérico (9‑dic, pedido del autor: «hay lugares demasiado genéricos, sin un
diseño acorde a lo que son; muchos lugares que sí tienen bastantes árboles no los tienen, y muchas cosas más»).

Baja una vez, a la misma carpeta que las otras capas oficiales (BicicletasUno/motor-valle/geo/cache/oficial, la de plano.py):
- equipamientos_mde: el inventario de equipamientos de Medellín (colegios, salud, cultura, deporte, culto, seguridad...);
- red_hidrica_mde: la red hídrica del POT, con el nombre y la jerarquía de cada quebrada;
- retiros_mde: los retiros de los ríos y quebradas (la faja verde que se deja a cada lado);
- corredores_verdes_mde: los corredores verdes;
- usos_pot_mde: los usos generales del suelo urbano del POT (Acuerdo 48 de 2014);
- areas_protegidas_mde: las áreas protegidas del POT;
- parques_mde: la base de parques (nombre, categoría, barrio, infraestructura);
- drenaje_doble_mde: los cauces de las quebradas dibujados con su ancho (la cartografía de la red hidrográfica), con el tipo
  de tramo (natural, canal, cobertura o cruce vial) y la sección (base y altura) de los canales;
- drenaje_sencillo_mde: los cauces angostos, de una sola línea, con el mismo tipo de tramo;
- parques_infantiles_mde: los parques infantiles (juegos para niños) del inventario de espacio público.

Fuente: Portal de Datos Abiertos de la Alcaldía de Medellín (ArcGIS Online, www.medellin.gov.co/geomedellin). Pagina de a 2000
registros con una pausa corta. No vuelve a bajar lo que ya está.
Uso: python3 mundo/tuberia/valle/fuentes_vida.py [--oficial CARPETA]
"""
import argparse, json, sys, time, urllib.parse, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
UA = {'User-Agent': 'RunCity-datos/1.0 (juego educativo offline)'}
MDE = 'https://services1.arcgis.com/FZVaYraI7sEGQ6rF/arcgis/rest/services'
CAPAS = {   # nombre: (servicio, campos, simplificación en grados)
    'equipamientos_mde': (MDE + '/InventarioEquipamientoMDE/FeatureServer/0', 'nombre,tipo,categoria,componente,nivel,nom_barrio', '0.00001'),
    'red_hidrica_mde': (MDE + '/Red_Hidrica_POT/FeatureServer/0', 'jerarquia,nombre', '0.00002'),
    'retiros_mde': (MDE + '/shp_Retiro_rios_quebradas/FeatureServer/0', 'faja_retir,categoria_,subcategor', '0.00002'),
    'corredores_verdes_mde': (MDE + '/P2_corredoresverdes/FeatureServer/0', 'Corredor,TipoCorred', '0.00001'),
    'usos_pot_mde': (MDE + '/shp_pot48_2014_usos_generales/FeatureServer/0', 'cod_cat_us,subcategor,areagralus', '0.00002'),
    'areas_protegidas_mde': (MDE + '/shp_pot48_2014_areas_protegid/FeatureServer/0', 'zonificaci,categoria_,subcategor,elementos', '0.00003'),
    'parques_mde': (MDE + '/ParquesBase/FeatureServer/0', 'NOMBRE,CATEGORIA,SubCategor,Barrio,Infraestru,Nivel', '0.00001'),
    'drenaje_doble_mde': (MDE + '/Drenaje_Doble/FeatureServer/0', 'NOMBRE_GEO,TIPO_TRAMO,BASEI,BASES,ALTURA', '0.000005'),
    'drenaje_sencillo_mde': (MDE + '/Drenaje_Sencillo/FeatureServer/0', 'NOMBRE_GEO,TIPO_TRAMO', '0.00001'),
    'parques_infantiles_mde': (MDE + '/Parques_Infantiles/FeatureServer/0', 'Nombre,Tipo,Subtipo,Barrio,Jerarquia', '0.000005'),
}


def bajar(url):
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r: return json.loads(r.read())
        except Exception as e:
            print('  reintento', k + 1, e); time.sleep(3 * (k + 1))
    raise SystemExit('✗ no se pudo descargar: ' + url)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--oficial', default=str(RAIZ.parent / 'BicicletasUno' / 'motor-valle' / 'geo' / 'cache' / 'oficial'))
    a = ap.parse_args(); C = Path(a.oficial); C.mkdir(parents=True, exist_ok=True)
    for nombre, (url, campos, off) in CAPAS.items():
        dst = C / (nombre + '.json')
        if dst.exists(): print('ya está', nombre); continue
        feats, o = [], 0
        while True:
            q = {'where': '1=1', 'outFields': campos, 'returnGeometry': 'true', 'outSR': '4326', 'resultOffset': o, 'resultRecordCount': 2000,
                 'f': 'geojson', 'geometryPrecision': '6', 'maxAllowableOffset': off}
            d = bajar(url + '/query?' + urllib.parse.urlencode(q))
            fs = d.get('features', []); feats += fs
            print(f'  {nombre}: {len(feats)}'); sys.stdout.flush()
            if not fs or not (d.get('exceededTransferLimit') or (d.get('properties') or {}).get('exceededTransferLimit')) and len(fs) < 2000: break
            o += len(fs); time.sleep(.3)
        dst.write_text(json.dumps({'fuente': url, 'features': feats}))
        print('✓', nombre, len(feats))


if __name__ == '__main__':
    main()
