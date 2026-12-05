"""F6 · Turno Cero · cuánto pesaría Manhattan en sectores de 250 m del formato 2, medido con los datos de Overture.
Solo mide, no escribe sectores. Cuenta en la isla (la división «Manhattan» de Overture, la parte de tierra) y en la primera
tanda (al sur de la calle 34: el Bajo Manhattan, Chelsea y Gansevoort):
- los edificios, sus vértices y sus alturas;
- las partes de edificio;
- los tramos de vía con su largo;
- los lugares;
- los sectores con algo adentro.
Los bytes salen del valle de Run City: un ajuste por mínimos cuadrados de lo que pesa cada sector de mundo/valle/ciudad según
sus objetos, sus vértices y sus tramos. La razón de compresión (5,1) se midió con gzip en los 40 sectores más grandes del valle.
El número exacto lo da el craqueo de la primera tanda (docs/F6-TURNO-CERO.md § 4.2).
Datos: © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation (versión 2026-11-18.0).
Uso (necesita: pip install duckdb numpy):
    env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY python3 docs/f6/medir_manhattan.py mundo/valle/ciudad
"""
import duckdb, glob, json, math, os, sys, time
import numpy as np

VALLE = sys.argv[1]
REL = 's3://overturemaps-us-west-2/release/2026-11-18.0'
BB = (-74.03, -73.90, 40.68, 40.885)  # lon0, lon1, lat0, lat1: la isla entera, con agua alrededor
# la calle 34, de río a río: la tanda 1 (el Bajo Manhattan, Chelsea y Gansevoort) es lo que queda al sur de esta línea
L34 = ((-74.0050, 40.7566), (-73.9718, 40.7440))
LAT0 = 40.78; MX = 111320 * math.cos(math.radians(LAT0)); MZ = 110540  # metros por grado, cerca del centro de la isla

c = duckdb.connect()
c.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial; SET s3_region='us-west-2'; "
          "CREATE SECRET anon (TYPE s3, KEY_ID '', SECRET '', REGION 'us-west-2'); SET http_timeout=120000;")
dentro = f"bbox.xmax > {BB[0]} AND bbox.xmin < {BB[1]} AND bbox.ymax > {BB[2]} AND bbox.ymin < {BB[3]}"
t = time.time()
# la isla: el área de la división «Manhattan» (barrio mayor de Nueva York), solo la parte de tierra
c.execute(f"""CREATE TABLE isla AS SELECT names.primary AS nombre, subtype, class, geometry g
  FROM read_parquet('{REL}/theme=divisions/type=division_area/*', hive_partitioning=1)
  WHERE {dentro} AND names.primary IN ('Manhattan', 'New York County') AND country = 'US'""")
print('divisiones', c.execute("SELECT nombre, subtype, class, round(ST_Area(g)*{0}*{1}/1e6, 2) FROM isla".format(MX, MZ)).fetchall(), round(time.time() - t), 's')
c.execute("""CREATE TABLE m AS SELECT g FROM isla WHERE class = 'land' ORDER BY (subtype = 'county') LIMIT 1""")
(x1, z1), (x2, z2) = L34
sur = f"((({x2})-({x1}))*(ST_Y(ST_Centroid(geometry))-({z1})) - (({z2})-({z1}))*(ST_X(ST_Centroid(geometry))-({x1}))) < 0"

def contar(nombre, sql):
    t = time.time(); c.execute(f"CREATE TABLE {nombre} AS {sql}"); n = c.execute(f"SELECT count(*) FROM {nombre}").fetchone()[0]
    print(nombre, n, round(time.time() - t), 's'); sys.stdout.flush()

contar('edif', f"""SELECT b.height, b.num_floors, ST_NPoints(b.geometry) AS v, ST_Area(b.geometry)*{MX}*{MZ} AS area, ST_X(ST_Centroid(b.geometry)) AS cx, ST_Y(ST_Centroid(b.geometry)) AS cz, {sur} AS t1
  FROM read_parquet('{REL}/theme=buildings/type=building/*', hive_partitioning=1) b, m
  WHERE {dentro.replace('bbox', 'b.bbox')} AND ST_Intersects(b.geometry, m.g)""")
contar('partes', f"""SELECT {sur} AS t1 FROM read_parquet('{REL}/theme=buildings/type=building_part/*', hive_partitioning=1) b, m
  WHERE {dentro.replace('bbox', 'b.bbox')} AND ST_Intersects(b.geometry, m.g)""")
contar('vias', f"""SELECT s.class, ST_Length(ST_Transform(s.geometry, 'EPSG:4326', 'EPSG:32618', always_xy := true)) AS largo,
  s.access_restrictions IS NOT NULL AS restr, ST_X(ST_Centroid(s.geometry)) AS cx, ST_Y(ST_Centroid(s.geometry)) AS cz, {sur.replace('geometry', 's.geometry')} AS t1
  FROM read_parquet('{REL}/theme=transportation/type=segment/*', hive_partitioning=1) s, m
  WHERE {dentro.replace('bbox', 's.bbox')} AND s.subtype = 'road' AND ST_Intersects(s.geometry, m.g)""")
contar('lugares', f"""SELECT {sur.replace('geometry', 'p.geometry')} AS t1 FROM read_parquet('{REL}/theme=places/type=place/*', hive_partitioning=1) p, m
  WHERE {dentro.replace('bbox', 'p.bbox')} AND ST_Intersects(p.geometry, m.g)""")

# los sectores de 250 m con algo adentro (un edificio o una vía), como los que deja el craqueo; rejilla alineada con el norte
x0, z0 = BB[0], BB[2]
celda = f"floor((cx - ({x0}))*{MX}/250)::INT AS i, floor((cz - ({z0}))*{MZ}/250)::INT AS j, t1"
c.execute(f"CREATE TABLE cel AS SELECT DISTINCT {celda} FROM edif UNION SELECT DISTINCT {celda} FROM vias")
celdas = c.execute("SELECT count(DISTINCT (i, j)), count(DISTINCT CASE WHEN t1 THEN (i, j) END) FROM cel").fetchone()
area = c.execute(f"SELECT ST_Area(g)*{MX}*{MZ}/1e6 FROM m").fetchone()[0]

# el valle: bytes por sector según sus objetos, sus vértices y sus tramos (mínimos cuadrados)
filas = []
for f in glob.glob(os.path.join(VALLE, 'V*.json')):
    s = json.load(open(f)); ob = s.get('objetos', []); tr = s.get('tramos', [])
    filas.append((len(ob), sum(len(o.get('huella_dm') or []) // 2 for o in ob), len(tr), os.path.getsize(f)))
A = np.array([[o, v, t, 1] for o, v, t, _ in filas], float); y = np.array([b for *_, b in filas], float)
coef, *_ = np.linalg.lstsq(A, y, rcond=None)
ob_v = sum(r[0] for r in filas); vx_v = sum(r[1] for r in filas)

r = {}
for nombre, filtro in (('isla', 'TRUE'), ('tanda1', 't1')):
    e = c.execute(f"SELECT count(*), sum(v), avg(v), count(height), count(num_floors), avg(height), max(height), sum(area) FROM edif WHERE {filtro}").fetchone()
    p = c.execute(f"SELECT count(*) FROM partes WHERE {filtro}").fetchone()[0]
    vv = c.execute(f"SELECT count(*), sum(largo)/1000, sum(CASE WHEN restr THEN 1 ELSE 0 END) FROM vias WHERE {filtro}").fetchone()
    lu = c.execute(f"SELECT count(*) FROM lugares WHERE {filtro}").fetchone()[0]
    sect = celdas[0] if nombre == 'isla' else celdas[1]
    est = coef[0] * e[0] + coef[1] * e[1] + coef[2] * vv[0] + coef[3] * sect
    r[nombre] = dict(edificios=e[0], vertices=e[1], vert_por_edif=round(e[2], 1), con_altura=e[3], con_pisos=e[4], altura_media_m=round(e[5] or 0, 1),
                     altura_max_m=round(e[6] or 0), huella_km2=round(e[7] / 1e6, 2), partes=p, vias=vv[0], vias_km=round(vv[1]), vias_con_restricciones=vv[2],
                     lugares=lu, sectores=sect, mb_crudo=round(est / 1e6, 1), mb_comprimido=round(est / 1e6 / 5.1, 1))
print(json.dumps(dict(release=REL.rsplit('/', 1)[1], area_km2=round(area, 1),
                      valle=dict(sectores=len(filas), objetos=ob_v, vert_por_objeto=round(vx_v / ob_v, 1), mb=round(y.sum() / 1e6, 1),
                                 bytes_por=dict(objeto=round(coef[0]), vertice=round(coef[1], 1), tramo=round(coef[2]), sector=round(coef[3]))),
                      **r), ensure_ascii=False, indent=1))
