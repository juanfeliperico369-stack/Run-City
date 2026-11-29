/* Run City · comun/arte/flora-y-arquitectura.js — árboles de 6 especies, yerbas/flores/juncos 3D, casas colombianas,
   edificios por bandas con vitrinas/ventanas nocturnas y lugares cívicos (quiosco, farol, banca, ducha y sombrilla).
   Diseñado para ayudar a Eón, Claude A (A-P11 / A-P16) y Claude B: 0 texturas pesadas externas, 0 caras invertidas,
   0 ventanas en planta baja y materiales emisivos listos para filtros-ambiente.js. */
import * as THREE from '../three.js';

function crearAzar(semilla = 99) {
  let s = (semilla >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Construye una de las 6 especies de árboles de Orbe y el Valle (tronco con ramas + copa multilobulada, sin conos planos). */
export function crearArbol(especie = 'guayacan_amarillo', { escala = 1, semilla = 7 } = {}) {
  const azar = crearAzar(semilla);
  const g = new THREE.Group();
  g.name = 'arbol-' + especie;

  const matTronco = new THREE.MeshLambertMaterial({ color: especie === 'palmera_caribe' ? '#8A6B4A' : '#5D4332', flatShading: true });
  const paletasCopa = {
    guayacan_amarillo: ['#F4C95D', '#FFD76E', '#E3AF3B'],
    guayacan_rosado: ['#F4A6C0', '#E884A6', '#FAD0DE'],
    saman_coposo: ['#3F7D47', '#4E9456', '#33693B'],
    mango_frondoso: ['#357A44', '#4B9452', '#2E693B'],
    palmera_caribe: ['#489E5A', '#5BB36A', '#3A8249'],
    pino_andino: ['#2A5E3B', '#37734B', '#214A2F']
  };
  const tonos = paletasCopa[especie] || paletasCopa.saman_coposo;

  if (especie === 'palmera_caribe') {
    let x = 0, y = 0;
    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.16 - i * 0.015, 0.22 - i * 0.015, 0.95, 6), matTronco);
      x += i * 0.07;
      y += 0.88;
      seg.position.set(x, y - 0.44, 0);
      seg.rotation.z = -0.06 * i;
      seg.castShadow = true;
      g.add(seg);
    }
    const matFronda = new THREE.MeshLambertMaterial({ color: tonos[0], flatShading: true, side: THREE.DoubleSide });
    for (let k = 0; k < 7; k++) {
      const ang = (k / 7) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.position.set(x, y + 0.05, 0);
      piv.rotation.y = ang;
      const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 2.2), matFronda);
      hoja.position.set(0, 0.15, 1.05);
      hoja.rotation.x = 0.36;
      hoja.castShadow = true;
      piv.add(hoja);
      g.add(piv);
    }
    g.scale.setScalar(escala);
    return g;
  }

  if (especie === 'pino_andino') {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 2.6, 6), matTronco);
    tr.position.y = 1.3; tr.castShadow = true; g.add(tr);
    for (let nivel = 0; nivel < 4; nivel++) {
      const mat = new THREE.MeshLambertMaterial({ color: tonos[nivel % tonos.length], flatShading: true });
      const cono = new THREE.Mesh(new THREE.ConeGeometry(1.55 - nivel * 0.32, 1.85, 7), mat);
      cono.position.y = 2.3 + nivel * 1.15;
      cono.rotation.y = nivel * 0.5;
      cono.castShadow = true;
      g.add(cono);
    }
    g.scale.setScalar(escala);
    return g;
  }

  const altoTronco = especie === 'saman_coposo' ? 2.6 : 2.3;
  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, altoTronco, 7), matTronco);
  tronco.position.y = altoTronco * 0.5;
  tronco.castShadow = true;
  g.add(tronco);

  for (let r = 0; r < 3; r++) {
    const ang = (r / 3) * Math.PI * 2 + azar() * 0.4;
    const rama = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.25, 5), matTronco);
    rama.position.set(Math.cos(ang) * 0.42, altoTronco + 0.25, Math.sin(ang) * 0.42);
    rama.rotation.z = -Math.cos(ang) * 0.55;
    rama.rotation.x = Math.sin(ang) * 0.55;
    rama.castShadow = true;
    g.add(rama);
  }

  const anchoCopa = especie === 'saman_coposo' ? 2.1 : 1.45;
  const lobulos = especie === 'saman_coposo' ? 7 : 6;
  for (let i = 0; i < lobulos; i++) {
    const mat = new THREE.MeshLambertMaterial({ color: tonos[i % tonos.length], flatShading: true });
    const radio = (i === 0 ? 1.05 : 0.72 + azar() * 0.32) * (especie === 'saman_coposo' ? 1.15 : 1.0);
    const lob = new THREE.Mesh(new THREE.DodecahedronGeometry(radio, 0), mat);
    const ang = (i / (lobulos - 1)) * Math.PI * 2 + azar() * 0.35;
    const dist = i === 0 ? 0 : anchoCopa * (0.58 + azar() * 0.25);
    lob.position.set(Math.cos(ang) * dist, altoTronco + 0.85 + (i === 0 ? 0.55 : azar() * 0.45), Math.sin(ang) * dist);
    lob.scale.set(1.08, especie === 'saman_coposo' ? 0.68 : 0.86, 1.04);
    lob.castShadow = true;
    lob.receiveShadow = true;
    g.add(lob);
  }

  if (especie === 'mango_frondoso') {
    const matFruto = new THREE.MeshLambertMaterial({ color: '#F4A261', flatShading: true });
    for (let f = 0; f < 4; f++) {
      const ang = (f / 4) * Math.PI * 2 + 0.3;
      const mango = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), matFruto);
      mango.position.set(Math.cos(ang) * 0.95, altoTronco + 0.45, Math.sin(ang) * 0.95);
      g.add(mango);
    }
  }

  g.scale.setScalar(escala);
  return g;
}

/** Construye una pradera 3D de yerbas, flores tropicales y juncos con animación de brisa en 2 draw calls. */
export function crearPraderaViva({ puntosYerba = [], puntosFlores = [], puntosJuncos = [], semilla = 31 } = {}) {
  const azar = crearAzar(semilla);
  const grupo = new THREE.Group();
  grupo.name = 'pradera-viva-3d';
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  const totalVerdes = puntosYerba.length + puntosJuncos.length;
  let mallaVerdes = null;
  const basesVerdes = [];
  if (totalVerdes > 0) {
    const geo = new THREE.ConeGeometry(0.09, 0.55, 4);
    geo.translate(0, 0.275, 0);
    const mat = new THREE.MeshLambertMaterial({ color: '#FFFFFF', flatShading: true });
    mallaVerdes = new THREE.InstancedMesh(geo, mat, totalVerdes);
    mallaVerdes.name = 'yerbas-y-juncos';
    const tonosYerba = ['#4C8F4A', '#62A856', '#3F7A42', '#7CB562'];
    const tonosJunco = ['#4A7B46', '#679150', '#879E58'];
    let idx = 0;
    for (const p of puntosYerba) {
      const escY = 0.55 + azar() * 0.55;
      const escXZ = 0.8 + azar() * 0.6;
      const fase = azar() * Math.PI * 2;
      basesVerdes.push({ x: p[0], y: p[1], z: p[2], escXZ, escY, fase, amplitud: 0.14 });
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(0, azar() * Math.PI, 0);
      dummy.scale.set(escXZ, escY, escXZ);
      dummy.updateMatrix();
      mallaVerdes.setMatrixAt(idx, dummy.matrix);
      mallaVerdes.setColorAt(idx, color.set(tonosYerba[idx % tonosYerba.length]));
      idx++;
    }
    for (const p of puntosJuncos) {
      const escY = 1.45 + azar() * 0.85;
      const escXZ = 0.65 + azar() * 0.3;
      const fase = azar() * Math.PI * 2;
      basesVerdes.push({ x: p[0], y: p[1], z: p[2], escXZ, escY, fase, amplitud: 0.18 });
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(0, azar() * Math.PI, 0);
      dummy.scale.set(escXZ, escY, escXZ);
      dummy.updateMatrix();
      mallaVerdes.setMatrixAt(idx, dummy.matrix);
      mallaVerdes.setColorAt(idx, color.set(tonosJunco[idx % tonosJunco.length]));
      idx++;
    }
    mallaVerdes.instanceMatrix.needsUpdate = true;
    if (mallaVerdes.instanceColor) mallaVerdes.instanceColor.needsUpdate = true;
    grupo.add(mallaVerdes);
  }

  let mallaFlores = null;
  const basesFlores = [];
  if (puntosFlores.length > 0) {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    geo.scale(1.25, 0.55, 1.25);
    const mat = new THREE.MeshLambertMaterial({ color: '#FFFFFF', flatShading: true });
    mallaFlores = new THREE.InstancedMesh(geo, mat, puntosFlores.length);
    mallaFlores.name = 'flores-tropicales';
    const tonosFlor = ['#FAF6EE', '#FFD166', '#E76F51', '#C94A6A', '#F4A6C0'];
    for (let i = 0; i < puntosFlores.length; i++) {
      const p = puntosFlores[i];
      const h = 0.24 + azar() * 0.22;
      const fase = azar() * Math.PI * 2;
      basesFlores.push({ x: p[0], y: p[1] + h, z: p[2], fase });
      dummy.position.set(p[0], p[1] + h, p[2]);
      dummy.rotation.set(0, azar() * Math.PI, 0);
      dummy.scale.setScalar(0.85 + azar() * 0.55);
      dummy.updateMatrix();
      mallaFlores.setMatrixAt(i, dummy.matrix);
      mallaFlores.setColorAt(i, color.set(tonosFlor[i % tonosFlor.length]));
    }
    mallaFlores.instanceMatrix.needsUpdate = true;
    if (mallaFlores.instanceColor) mallaFlores.instanceColor.needsUpdate = true;
    grupo.add(mallaFlores);
  }

  let tiempo = 0;
  return {
    grupo,
    conteos: { yerbas: puntosYerba.length, flores: puntosFlores.length, juncos: puntosJuncos.length },
    paso(dt) {
      tiempo += Math.min(0.05, Math.max(0, dt));
      if (mallaVerdes) {
        for (let i = 0; i < basesVerdes.length; i++) {
          const b = basesVerdes[i];
          dummy.position.set(b.x, b.y, b.z);
          dummy.rotation.set(Math.sin(tiempo * 2.1 + b.fase) * b.amplitud, b.fase, Math.cos(tiempo * 1.7 + b.fase) * b.amplitud * 0.6);
          dummy.scale.set(b.escXZ, b.escY, b.escXZ);
          dummy.updateMatrix();
          mallaVerdes.setMatrixAt(i, dummy.matrix);
        }
        mallaVerdes.instanceMatrix.needsUpdate = true;
      }
      if (mallaFlores) {
        for (let i = 0; i < basesFlores.length; i++) {
          const b = basesFlores[i];
          const brisa = Math.sin(tiempo * 2.3 + b.fase) * 0.05;
          dummy.position.set(b.x + brisa, b.y, b.z + brisa * 0.5);
          dummy.rotation.set(brisa * 1.8, b.fase, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          mallaFlores.setMatrixAt(i, dummy.matrix);
        }
        mallaFlores.instanceMatrix.needsUpdate = true;
      }
    },
    liberar() {
      mallaVerdes?.geometry.dispose(); mallaVerdes?.material.dispose();
      mallaFlores?.geometry.dispose(); mallaFlores?.material.dispose();
    }
  };
}

/** Construye una casa tradicional colombiana/costera (andén, zócalo, portón con escalón, balcón con flores y tejado de barro). */
export function crearCasaBarrio({
  ancho = 7.2, fondo = 6.2, alto = 5.4,
  colorMuro = '#E4DEC8', colorZocalo = '#6E5A49', colorTejado = '#B35C44',
  colorPuerta = '#5B4636', texturaMuro = null, materialesEmisivos = []
} = {}) {
  const g = new THREE.Group();
  g.name = 'casa-barrio';

  const anden = new THREE.Mesh(
    new THREE.BoxGeometry(ancho + 2.4, 0.18, fondo + 2.4),
    new THREE.MeshLambertMaterial({ color: '#D6CEB2' })
  );
  anden.position.y = 0.09; anden.receiveShadow = true; g.add(anden);

  const zocalo = new THREE.Mesh(
    new THREE.BoxGeometry(ancho + 0.08, 0.95, fondo + 0.08),
    new THREE.MeshLambertMaterial({ color: colorZocalo })
  );
  zocalo.position.y = 0.18 + 0.475; zocalo.castShadow = true; zocalo.receiveShadow = true; g.add(zocalo);

  const muroMat = new THREE.MeshLambertMaterial({ color: colorMuro, map: texturaMuro || null });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto - 0.95, fondo), muroMat);
  cuerpo.position.y = 0.18 + 0.95 + (alto - 0.95) * 0.5;
  cuerpo.castShadow = true; cuerpo.receiveShadow = true; g.add(cuerpo);

  const escalon = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.22, 0.6), new THREE.MeshLambertMaterial({ color: '#9E9A90' }));
  escalon.position.set(-1.3, 0.29, fondo * 0.5 + 0.25); g.add(escalon);
  const porton = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.35, 0.14), new THREE.MeshLambertMaterial({ color: colorPuerta }));
  porton.position.set(-1.3, 0.18 + 1.18, fondo * 0.5 + 0.04); g.add(porton);

  const matAplique = new THREE.MeshStandardMaterial({ color: '#FFE3A3', emissive: '#FFD166', emissiveIntensity: 0, roughness: 0.4 });
  materialesEmisivos.push(matAplique);
  const aplique = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), matAplique);
  aplique.position.set(-1.3, 2.85, fondo * 0.5 + 0.14); g.add(aplique);

  const matVidrio = new THREE.MeshStandardMaterial({ color: '#243445', emissive: '#FFE3A3', emissiveIntensity: 0, roughness: 0.35 });
  materialesEmisivos.push(matVidrio);
  const matMarco = new THREE.MeshLambertMaterial({ color: '#FAF6EE' });
  for (const wx of [1.1, 2.55]) {
    const marco = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.12), matMarco);
    marco.position.set(wx, 2.15, fondo * 0.5 + 0.03); g.add(marco);
    const vidrio = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.02, 0.15), matVidrio);
    vidrio.position.set(wx, 2.15, fondo * 0.5 + 0.04); g.add(vidrio);
  }

  const jardinera = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 0.42), new THREE.MeshLambertMaterial({ color: '#8E6F56' }));
  jardinera.position.set(1.8, 1.35, fondo * 0.5 + 0.22); g.add(jardinera);
  const floresJard = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.28, 0.3), new THREE.MeshLambertMaterial({ color: '#C94A6A' }));
  floresJard.position.set(1.8, 1.62, fondo * 0.5 + 0.22); g.add(floresJard);

  const tejado = new THREE.Mesh(
    new THREE.ConeGeometry(Math.hypot(ancho, fondo) * 0.56, 2.1, 4),
    new THREE.MeshLambertMaterial({ color: colorTejado, flatShading: true })
  );
  tejado.position.y = 0.18 + alto + 1.02;
  tejado.rotation.y = Math.PI * 0.25;
  tejado.castShadow = true;
  g.add(tejado);

  return g;
}

/** Construye un edificio urbano por bandas (cimiento, andén, planta baja SIN ventanas con vitrina y toldo, cornisa, pisos altos con ventanas nocturnas y pretil con tanque). */
export function crearEdificioBandas({
  ancho = 10.5, fondo = 8.4, pisosAltos = 3,
  colorMuro = '#E4DEC8', colorPB = '#D2C4A0', colorToldo = '#E76F51',
  texturaMuro = null, materialesEmisivos = []
} = {}) {
  const g = new THREE.Group();
  g.name = 'edificio-bandas';
  const hPB = 3.6, hPiso = 3.0, hAlto = pisosAltos * hPiso;

  const cimiento = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.2, 0.6, fondo + 0.2), new THREE.MeshLambertMaterial({ color: '#4D4740' }));
  cimiento.position.y = -0.25; g.add(cimiento);

  const anden = new THREE.Mesh(new THREE.BoxGeometry(ancho + 2.6, 0.18, fondo + 2.6), new THREE.MeshLambertMaterial({ color: '#D9D2B0' }));
  anden.position.y = 0.09; anden.receiveShadow = true; g.add(anden);

  const pb = new THREE.Mesh(new THREE.BoxGeometry(ancho, hPB, fondo), new THREE.MeshLambertMaterial({ color: colorPB }));
  pb.position.y = 0.18 + hPB * 0.5; pb.castShadow = true; pb.receiveShadow = true; g.add(pb);

  const matVitrina = new THREE.MeshStandardMaterial({ color: '#263B4D', emissive: '#FFF0C2', emissiveIntensity: 0, roughness: 0.25 });
  materialesEmisivos.push(matVitrina);
  for (const vx of [-2.6, 2.6]) {
    const vitrina = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.25, 0.14), matVitrina);
    vitrina.position.set(vx, 0.18 + 1.35, fondo * 0.5 + 0.04); g.add(vitrina);
    const toldo = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.20, 1.05), new THREE.MeshLambertMaterial({ color: colorToldo }));
    toldo.position.set(vx, 0.18 + 2.75, fondo * 0.5 + 0.45);
    toldo.rotation.x = 0.28; toldo.castShadow = true; g.add(toldo);
    const matFranja = new THREE.MeshLambertMaterial({ color: '#FAF6EE' });
    for (const fx of [-1.1, 0, 1.1]) {
      const franja = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 1.07), matFranja);
      franja.position.set(vx + fx, 0.18 + 2.76, fondo * 0.5 + 0.45);
      franja.rotation.x = 0.28; g.add(franja);
    }
  }
  const acceso = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.45, 0.14), new THREE.MeshLambertMaterial({ color: '#4B3A2C' }));
  acceso.position.set(0, 0.18 + 1.25, fondo * 0.5 + 0.04); g.add(acceso);

  const cornisa = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.45, 0.34, fondo + 0.45), new THREE.MeshLambertMaterial({ color: '#FAF6EE' }));
  cornisa.position.y = 0.18 + hPB + 0.17; cornisa.castShadow = true; g.add(cornisa);

  const torre = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, hAlto, fondo),
    new THREE.MeshLambertMaterial({ color: colorMuro, map: texturaMuro || null })
  );
  torre.position.y = 0.18 + hPB + 0.34 + hAlto * 0.5;
  torre.castShadow = true; torre.receiveShadow = true; g.add(torre);

  const matVentEncendida = new THREE.MeshStandardMaterial({ color: '#243445', emissive: '#FFE3A3', emissiveIntensity: 0, roughness: 0.35 });
  const matVentApagada = new THREE.MeshLambertMaterial({ color: '#223142' });
  materialesEmisivos.push(matVentEncendida);
  const matMarco = new THREE.MeshLambertMaterial({ color: '#FAF6EE' });

  const cols = Math.max(2, Math.floor(ancho / 2.6));
  const pasoX = ancho / (cols + 0.4);
  for (let p = 0; p < pisosAltos; p++) {
    const wy = 0.18 + hPB + 0.34 + p * hPiso + 1.55;
    for (let c = 0; c < cols; c++) {
      const wx = -((cols - 1) * 0.5) * pasoX + c * pasoX;
      const encendida = ((p * 3 + c) % 5) < 2;
      for (const lado of [-1, 1]) {
        const marco = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.38, 0.10), matMarco);
        marco.position.set(wx, wy, lado * (fondo * 0.5 + 0.03)); g.add(marco);
        const vidrio = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.14, 0.13), encendida ? matVentEncendida : matVentApagada);
        vidrio.position.set(wx, wy, lado * (fondo * 0.5 + 0.04)); g.add(vidrio);
      }
    }
  }

  const techoY = 0.18 + hPB + 0.34 + hAlto;
  const pretil = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.3, 0.55, fondo + 0.3), new THREE.MeshLambertMaterial({ color: '#0E6378' }));
  pretil.position.y = techoY + 0.275; pretil.castShadow = true; g.add(pretil);

  const cuarto = new THREE.Mesh(new THREE.BoxGeometry(ancho * 0.28, 1.45, fondo * 0.32), new THREE.MeshLambertMaterial({ color: '#C8CFD6' }));
  cuarto.position.set(-ancho * 0.22, techoY + 0.72, -fondo * 0.14); cuarto.castShadow = true; g.add(cuarto);

  const tanque = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.25, 10), new THREE.MeshLambertMaterial({ color: '#4F8696' }));
  tanque.position.set(ancho * 0.24, techoY + 0.85, fondo * 0.12); tanque.castShadow = true; g.add(tanque);

  return g;
}

/** Construye un lugar cívico icónico (Quiosco EMSAY, farol con luz real opcional, semáforo vivo, banca o ducha de playa). */
export function crearLugarCivico(tipo, { conLuz = false, materialesEmisivos = [], faroles = [] } = {}) {
  const g = new THREE.Group();
  g.name = 'lugar-' + tipo;

  if (tipo === 'quiosco_emsay') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.3, 2.6), new THREE.MeshLambertMaterial({ color: '#0E6378' }));
    base.position.y = 1.15; base.castShadow = true; g.add(base);
    const mostrador = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 0.7), new THREE.MeshLambertMaterial({ color: '#E8E4C4' }));
    mostrador.position.set(0, 1.15, 1.45); g.add(mostrador);
    const matFoco = new THREE.MeshStandardMaterial({ color: '#FFF4CC', emissive: '#FFD166', emissiveIntensity: 0, roughness: 0.25 });
    materialesEmisivos.push(matFoco);
    const foco = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.20), matFoco);
    foco.position.set(0, 2.15, 1.38); g.add(foco);
    const coloresRev = ['#E76F51', '#FFD166', '#FAF6EE', '#2F9FD1'];
    for (let i = 0; i < 4; i++) {
      const rev = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.16), new THREE.MeshLambertMaterial({ color: coloresRev[i] }));
      rev.position.set(-1.05 + i * 0.7, 1.45, 1.42); g.add(rev);
    }
    const techo = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.15, 4), new THREE.MeshLambertMaterial({ color: '#E76F51', flatShading: true }));
    techo.position.y = 2.85; techo.rotation.y = Math.PI * 0.25; techo.castShadow = true; g.add(techo);
    return g;
  }

  if (tipo === 'farol') {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 4.1, 7), new THREE.MeshLambertMaterial({ color: '#27313D' }));
    poste.position.y = 2.05; poste.castShadow = true; g.add(poste);
    const matGlobo = new THREE.MeshStandardMaterial({ color: '#FFF4CC', emissive: '#FFD166', emissiveIntensity: 0, roughness: 0.2 });
    materialesEmisivos.push(matGlobo);
    const globo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), matGlobo);
    globo.position.y = 4.22; g.add(globo);
    const haloMat = new THREE.MeshBasicMaterial({ color: '#FFD166', transparent: true, opacity: 0, depthWrite: false });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), haloMat);
    halo.position.y = 4.22; g.add(halo);
    let luz = null;
    if (conLuz) {
      luz = new THREE.PointLight('#FFD180', 0, 18, 1.5);
      luz.position.y = 4.0;
      g.add(luz);
    }
    faroles.push({ grupo: g, luz, haloMat });
    return g;
  }

  if (tipo === 'semaforo') {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.6, 7), new THREE.MeshLambertMaterial({ color: '#27313D' }));
    poste.position.y = 1.8; poste.castShadow = true; g.add(poste);
    const caja = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.92, 0.34), new THREE.MeshLambertMaterial({ color: '#1F2933' }));
    caja.position.set(0, 3.35, 0); caja.castShadow = true; g.add(caja);
    const matRojo = new THREE.MeshStandardMaterial({ color: '#5A2020', emissive: '#FF5A4E', emissiveIntensity: 0.08 });
    const matVerde = new THREE.MeshStandardMaterial({ color: '#1C5A34', emissive: '#3BE87A', emissiveIntensity: 1.5 });
    const luzRoja = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), matRojo);
    luzRoja.position.set(0, 3.58, 0.16); g.add(luzRoja);
    const luzVerde = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), matVerde);
    luzVerde.position.set(0, 3.16, 0.16); g.add(luzVerde);
    g.userData.ajustarLuz = (estado) => {
      const esRojo = estado === 'rojo';
      matRojo.emissiveIntensity = esRojo ? 1.8 : 0.08;
      matVerde.emissiveIntensity = esRojo ? 0.08 : 1.6;
    };
    return g;
  }

  if (tipo === 'banca') {
    const matMad = new THREE.MeshLambertMaterial({ color: '#9C6B3F' });
    const matHie = new THREE.MeshLambertMaterial({ color: '#2B3440' });
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 0.56), matMad);
    asiento.position.y = 0.48; asiento.castShadow = true; g.add(asiento);
    const respaldo = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 0.09), matMad);
    respaldo.position.set(0, 0.78, -0.24); respaldo.rotation.x = -0.15; respaldo.castShadow = true; g.add(respaldo);
    for (const px of [-0.75, 0.75]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.52), matHie);
      pata.position.set(px, 0.24, 0); g.add(pata);
    }
    return g;
  }

  const tarima = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 1.2), new THREE.MeshLambertMaterial({ color: '#9C734B' }));
  tarima.position.y = 0.06; g.add(tarima);
  const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.35, 6), new THREE.MeshLambertMaterial({ color: '#0E6378' }));
  tubo.position.set(0, 1.24, -0.35); g.add(tubo);
  const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 6), new THREE.MeshLambertMaterial({ color: '#0E6378' }));
  brazo.rotation.x = Math.PI * 0.5; brazo.position.set(0, 2.35, -0.12); g.add(brazo);
  return g;
}
