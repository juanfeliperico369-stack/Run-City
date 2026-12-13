/* Run City · el cuerpo con huesos de la gente del valle (B5 del pedido del autor del 12‑dic, Claude B; § 3.4 y § 3.5 del relevo
   del sábado). Es la opción A del relevo, la propia: el esqueleto se arma en código, sin archivos de terceros.
   - Once huesos con los nombres de Mixamo (HUESOS), cada pieza pegada a uno, con su pivote y su padre. El sombreador los recorre
     de la punta a la raíz (el antebrazo, el brazo, el torso y la cadera), así que el codo y la rodilla se doblan de verdad.
   - Una sola malla instanciada para toda la gente: la multitud se dibuja en una llamada. Cada instancia lleva:
     - aPose = (clip, fase, cantidad, semilla). La fase del paso la lleva quien llama, así el paso sigue a la rapidez sin saltos;
     - sus colores: la camisa (instanceColor), la piel (aPiel), la ropa (aRopa) y el pelo (aPelo). Así se combinan las 20
       tipologías y las 20 personalidades sin materiales nuevos;
     - sus variantes (aVar): falda, pelo largo y bolso. Lo que una instancia no lleva se recoge en un punto y no se dibuja.
   - Los clips se calculan en el sombreador, como el VAT del relevo pero sin textura (CLIP): caminar con rodillas y codos, quieto,
     sentado, conversar con gestos, comprar, esperar con el celular, estirar, tomar una foto y ver el partido.
   Las piezas miran hacia −Z y los pies quedan en y = 0. No proyecta sombra: el material de sombra no conoce los huesos. */
import * as THREE from '../three.js';
import { Malla, rgb, materialPlano } from './malla.js';

export const HUESOS = ['Hips', 'Spine', 'Head', 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', 'LeftUpLeg', 'LeftLeg', 'RightUpLeg', 'RightLeg'];
export const PADRE = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9];
/* la izquierda de la persona es −X (mira hacia −Z) */
export const PIVOTE = [[0, 0.95, 0], [0, 1.02, 0], [0, 1.47, 0], [-0.21, 1.4, 0], [-0.235, 1.12, 0], [0.21, 1.4, 0], [0.235, 1.12, 0], [-0.1, 0.92, 0], [-0.1, 0.5, 0], [0.1, 0.92, 0], [0.1, 0.5, 0]];
export const CLIP = Object.freeze({ caminar: 0, quieto: 1, sentado: 2, conversa: 3, compra: 4, espera: 5, estira: 6, foto: 7, mira: 8 });
/* lo que se baja el cuerpo al sentarse (la cadera queda a 0,55 m, sobre un asiento de 0,48 m) y lo que se corre hacia atrás */
export const SENTADO = Object.freeze({ y: -0.4, z: 0.04 });
/* los colores centinela: se vuelven blancos y el sombreador les pone el de cada instancia */
const CAMISA = '#fe01fe', PIEL = '#01fe01', ROPA = '#01fefe', PELO = '#fefe01', ZAPATO = '#2d333c', BOLSO = '#3a4a5a';
/* cuándo se ve una pieza: siempre, sin falda, con falda, con pelo largo o con bolso */
const VE = { siempre: 0, pantalon: 1, falda: 2, peloLargo: 3, bolso: 4 };

/* las piezas: [hueso, cuándo se ve, cómo se arma] */
function piezas() {
  const P = [];
  const pieza = (hueso, ve, fn) => { const m = new Malla(); fn(m); P.push({ malla: m, hueso, ve }); };
  /* la cadera y la falda */
  pieza(0, VE.siempre, m => m.caja(0, 0.93, 0, 0.32, 0.16, 0.2, ROPA));
  pieza(0, VE.falda, m => m.cilindro(0, 0.56, 0, 0.27, 0.42, 9, ROPA, 0, 0.17));
  /* el torso con los hombros, el cuello y el bolso a la espalda */
  pieza(1, VE.siempre, m => { m.caja(0, 1.2, 0, 0.36, 0.4, 0.21, CAMISA); m.caja(0, 1.36, 0, 0.43, 0.1, 0.22, CAMISA); m.cilindro(0, 1.4, 0, 0.055, 0.09, 6, PIEL); });
  pieza(1, VE.bolso, m => { m.caja(0, 1.18, 0.16, 0.27, 0.33, 0.11, BOLSO); m.caja(-0.1, 1.3, -0.005, 0.04, 0.16, 0.225, BOLSO); m.caja(0.1, 1.3, -0.005, 0.04, 0.16, 0.225, BOLSO); });
  /* la cabeza: la cara, la nariz, el pelo corto encima y el largo atrás */
  pieza(2, VE.siempre, m => { m.ico(0, 1.6, 0, 0.115, PIEL); m.caja(0, 1.59, -0.112, 0.035, 0.045, 0.03, PIEL); m.domo(0, 1.615, 0.012, 0.126, 8, 2, PELO); });
  pieza(2, VE.peloLargo, m => m.caja(0, 1.5, 0.07, 0.23, 0.27, 0.07, PELO));
  /* los brazos (la manga) y los antebrazos con la mano */
  for (const [b, sx] of [[3, -1], [5, 1]]) {
    pieza(b, VE.siempre, m => m.caja(sx * 0.235, 1.27, 0, 0.09, 0.27, 0.1, CAMISA));
    pieza(b + 1, VE.siempre, m => { m.caja(sx * 0.24, 1.0, 0, 0.075, 0.25, 0.085, PIEL); m.caja(sx * 0.24, 0.84, -0.005, 0.07, 0.09, 0.06, PIEL); });
  }
  /* los muslos, y las canillas con pantalón o al aire (con la falda), con el zapato */
  for (const [b, sx] of [[7, -1], [9, 1]]) {
    pieza(b, VE.siempre, m => m.caja(sx * 0.1, 0.71, 0, 0.14, 0.42, 0.15, ROPA));
    pieza(b + 1, VE.pantalon, m => m.caja(sx * 0.1, 0.29, 0, 0.125, 0.42, 0.135, ROPA));
    pieza(b + 1, VE.falda, m => m.caja(sx * 0.1, 0.29, 0, 0.11, 0.42, 0.12, PIEL));
    pieza(b + 1, VE.siempre, m => m.caja(sx * 0.1, 0.04, -0.035, 0.12, 0.08, 0.25, ZAPATO));
  }
  return P;
}

/* la geometría de la multitud: posición, normal, color y emisivo de la Malla, y por vértice, en un solo atributo (hpv), su hueso, su
   parte (1 camisa, 2 piel, 3 ropa, 4 pelo) y cuándo se ve. Van juntos porque WebGL da 16 atributos por vértice y la matriz de cada
   instancia ya toma 4: con los tres por separado eran 17, y el sombreador no enlazaba */
export function cuerpoConHuesos() {
  const cen = [CAMISA, PIEL, ROPA, PELO].map(rgb), igual = (c, k, i) => Math.abs(c[k] - cen[i][0]) < 2e-3 && Math.abs(c[k + 1] - cen[i][1]) < 2e-3 && Math.abs(c[k + 2] - cen[i][2]) < 2e-3;
  const geos = piezas().map(p => ({ g: p.malla.geometria(), hueso: p.hueso, ve: p.ve }));
  const tot = geos.reduce((s, q) => s + q.g.attributes.position.count, 0);
  const pos = new Float32Array(tot * 3), nor = new Float32Array(tot * 3), col = new Float32Array(tot * 3), emi = new Float32Array(tot);
  const hpv = new Float32Array(tot * 3);
  let o = 0;
  for (const { g, hueso: hb, ve: v } of geos) {
    const n = g.attributes.position.count, c = g.attributes.color.array;
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(c, o * 3);
    if (g.attributes.emisivo) emi.set(g.attributes.emisivo.array, o);
    for (let i = 0; i < n; i++) {
      const k = o + i; let p = 0;
      for (let j = 0; j < 4 && !p; j++) if (igual(c, i * 3, j)) p = j + 1;
      if (p) { col[k * 3] = 1; col[k * 3 + 1] = 1; col[k * 3 + 2] = 1; }
      hpv[k * 3] = hb; hpv[k * 3 + 1] = p; hpv[k * 3 + 2] = v;
    }
    g.dispose(); o += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('emisivo', new THREE.BufferAttribute(emi, 1));
  g.setAttribute('hpv', new THREE.BufferAttribute(hpv, 3));
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}
/* los atributos por instancia que pide el sombreador, para n personas */
export function atributosDeInstancia(geo, n) {
  geo.setAttribute('aPose', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
  for (const [k, v] of [['aPiel', 0.75], ['aRopa', 0.25], ['aPelo', 0.12]]) geo.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(v), 3));
  geo.setAttribute('aVar', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4));
  return geo;
}

const v3 = p => `vec3(${p.map(x => x.toFixed(3)).join(', ')})`;
/* los ángulos de cada hueso en cada clip (rx hacia adelante, ry de lado a lado, rz hacia afuera del brazo derecho), con la base
   «quieto» debajo de los clips que no caminan */
const ANGULOS = `
vec3 hAngulo( int b, int c, float f, float k, float sd, float t ) {
	vec3 r = vec3( 0.0 );
	float a = sin( f );
	if ( c == 0 ) {
		if ( b == 0 ) r.y = 0.07 * a * k;
		else if ( b == 1 ) r = vec3( -0.04 * k, -0.05 * a * k, 0.0 );
		else if ( b == 3 ) r = vec3( -0.42 * a * k, 0.0, -0.06 );
		else if ( b == 5 ) r = vec3( 0.42 * a * k, 0.0, 0.06 );
		else if ( b == 4 || b == 6 ) r.x = 0.22 + 0.18 * k;
		else if ( b == 7 ) r.x = 0.46 * a * k;
		else if ( b == 9 ) r.x = -0.46 * a * k;
		else if ( b == 8 ) r.x = -( 0.1 + 0.62 * max( 0.0, -a ) ) * k;
		else if ( b == 10 ) r.x = -( 0.1 + 0.62 * max( 0.0, a ) ) * k;
		return r;
	}
	float s1 = sin( t * 0.7 + sd ), s2 = sin( t * 2.1 + sd * 1.7 ), s3 = sin( t * 3.3 + sd * 2.3 ), s4 = sin( t * 0.23 + sd * 3.1 );
	if ( b == 0 ) r.z = 0.022 * s1;
	else if ( b == 2 ) r.y = 0.3 * s4;
	else if ( b == 3 ) r = vec3( 0.04, 0.0, -0.06 );
	else if ( b == 5 ) r = vec3( 0.04, 0.0, 0.06 );
	else if ( b == 4 || b == 6 ) r.x = 0.12;
	if ( c == 2 ) {
		if ( b == 7 || b == 9 ) r.x = 1.5;
		else if ( b == 8 || b == 10 ) r.x = -1.42;
		else if ( b == 1 ) r.x = 0.03;
		else if ( b == 3 || b == 5 ) r.x = 0.3 + 0.25 * k;
		else if ( b == 4 || b == 6 ) r.x = 0.85 + 0.6 * k;
		else if ( b == 2 ) { r.x = -0.25 * k; r.y *= 1.0 - k; }
	} else if ( c == 3 ) {
		if ( b == 5 ) r = vec3( 0.3 + 0.3 * s2 * k, 0.0, 0.1 + 0.1 * k );
		else if ( b == 6 ) r.x = 0.5 + ( 0.6 + 0.35 * s3 ) * k;
		else if ( b == 3 ) r.x = 0.08 + 0.22 * k * ( 0.5 + 0.5 * sin( t * 1.6 + sd ) );
		else if ( b == 4 ) r.x = 0.2 + 0.5 * k;
		else if ( b == 2 ) { r.x = -0.06 * ( 1.0 - k ) * ( 0.5 + 0.5 * sin( t * 2.4 + sd ) ); r.y *= 0.4; }
	} else if ( c == 4 ) {
		if ( b == 5 ) r.x = 1.1 + 0.08 * s2;
		else if ( b == 6 ) r.x = 0.3;
		else if ( b == 2 ) r.x = -0.12;
		else if ( b == 1 ) r.x = -0.06;
	} else if ( c == 5 ) {
		if ( b == 5 ) r.x = 0.5;
		else if ( b == 6 ) r.x = 1.75;
		else if ( b == 3 ) r.x = 0.35;
		else if ( b == 4 ) r.x = 1.35;
		else if ( b == 2 ) r = vec3( -0.42, 0.0, 0.0 );
		else if ( b == 0 ) r.z = 0.04 * sin( t * 0.4 + sd );
	} else if ( c == 6 ) {
		if ( b == 3 || b == 5 ) r.x = 2.7 + 0.15 * s1;
		else if ( b == 4 || b == 6 ) r.x = 0.15;
		else if ( b == 1 ) r.z = 0.22 * sin( t * 0.8 + sd );
	} else if ( c == 7 ) {
		if ( b == 3 || b == 5 ) r.x = 1.25;
		else if ( b == 4 || b == 6 ) r.x = 1.05;
		else if ( b == 2 ) r = vec3( 0.04, 0.0, 0.0 );
	} else if ( c == 8 ) {
		float g = pow( max( 0.0, sin( t * 0.9 + sd ) ), 8.0 );
		if ( b == 3 || b == 5 ) r.x = 0.15 + 2.5 * g;
		else if ( b == 4 || b == 6 ) r.x = 0.2 + 0.4 * g;
	}
	return r;
}
vec3 hRotar( vec3 q, vec3 r ) {
	float c = cos( r.z ), s = sin( r.z ); q.xy = vec2( c * q.x - s * q.y, s * q.x + c * q.y );
	c = cos( r.x ); s = sin( r.x ); q.yz = vec2( c * q.y - s * q.z, s * q.y + c * q.z );
	c = cos( r.y ); s = sin( r.y ); q.xz = vec2( c * q.x + s * q.z, - s * q.x + c * q.z );
	return q;
}`;

/* el material de la multitud: el plano de Run City (materialPlano) con los huesos, los colores y las variantes en el vértice.
   uT es el reloj, un uniforme { value } que se avanza fuera */
export function conHuesos(material, uT) {
  const antes = material.onBeforeCompile;
  material.onBeforeCompile = (sh, r) => {
    antes.call(material, sh, r);
    sh.uniforms.uHuesos = uT;
    sh.vertexShader = `attribute vec3 hpv;
attribute vec4 aPose;
attribute vec3 aPiel;
attribute vec3 aRopa;
attribute vec3 aPelo;
attribute vec4 aVar;
uniform float uHuesos;
const vec3 H_PIV[ 11 ] = vec3[ 11 ]( ${PIVOTE.map(v3).join(', ')} );
const int H_PADRE[ 11 ] = int[ 11 ]( ${PADRE.join(', ')} );
${ANGULOS}
` + sh.vertexShader
      .replace('#include <color_vertex>', `#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	if ( hpv.y > 0.5 && hpv.y < 1.5 ) vColor.xyz = instanceColor.xyz;
#endif
	if ( hpv.y > 1.5 && hpv.y < 2.5 ) vColor.xyz = aPiel;
	else if ( hpv.y > 2.5 && hpv.y < 3.5 ) vColor.xyz = aRopa;
	else if ( hpv.y > 3.5 ) vColor.xyz = aPelo;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
	int hC = int( aPose.x + 0.5 ), hB = int( hpv.x + 0.5 ), hN = 0;
	vec3 hR[ 4 ]; vec3 hP[ 4 ];
	for ( int i = 0; i < 4; i ++ ) {
		if ( hB < 0 ) break;
		hR[ i ] = hAngulo( hB, hC, aPose.y, aPose.z, aPose.w, uHuesos ); hP[ i ] = H_PIV[ hB ]; hN = i + 1; hB = H_PADRE[ hB ];
	}
	for ( int i = 0; i < 4; i ++ ) { if ( i >= hN ) break; objectNormal = hRotar( objectNormal, hR[ i ] ); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
	for ( int i = 0; i < 4; i ++ ) { if ( i >= hN ) break; transformed = hRotar( transformed - hP[ i ], hR[ i ] ) + hP[ i ]; }
	if ( hC == 0 ) transformed.y += 0.028 * aPose.z * abs( cos( aPose.y ) ) - 0.012 * aPose.z;
	else if ( hC == 2 ) transformed += vec3( 0.0, ${SENTADO.y.toFixed(3)}, ${SENTADO.z.toFixed(3)} );
	if ( hpv.z > 0.5 ) {
		bool hVe = hpv.z < 1.5 ? aVar.x < 0.5 : hpv.z < 2.5 ? aVar.x > 0.5 : hpv.z < 3.5 ? aVar.y > 0.5 : aVar.z > 0.5;
		if ( ! hVe ) transformed = vec3( 0.0, 0.9, 0.0 );
	}`);
  };
  const clave = material.customProgramCacheKey;
  material.customProgramCacheKey = () => clave.call(material) + '-huesos-b5-hpv';
  return material;
}

/* una multitud lista para dibujar, con la forma de los rebaños de EnCicla 3D y El Metro 3D: empezar() al comenzar el cuadro,
   poner(x, y, z, ry, k, p) por persona y terminar() al final. Así la gente de cada juego (la de su simulación) lleva este cuerpo sin
   cambiar lo que hace. p (todo opcional): semilla (la misma persona, la misma ropa), clip ('caminar', 'quieto', 'espera'…), fase y
   cantidad del clip, y camisa, piel, ropa y pelo ('#hex' o [r, g, b]); lo que no traiga sale de la semilla */
const M_PIEL = ['#a8754e', '#6b4428', '#f0c9a8', '#c98e62', '#8d5a3b', '#e0b08a'], M_CAMISA = ['#ff5a2a', '#2dffb3', '#a42cff', '#ffc23a', '#39a0ff', '#e8e4c4', '#c0191c', '#2f8a3f', '#1d4e79', '#ff8fb1'];
const M_ROPA = ['#2f4a6e', '#22252b', '#b59a6a', '#6f747b', '#5a4030', '#1d2a44', '#3b5f8a'], M_PELO = ['#1b1714', '#2a1d16', '#3a2618', '#5a3a22', '#7a2a1c', '#9a9a9a'];
const mezclar = s => { s = Math.imul(s ^ s >>> 16, 0x45d9f3b); s = Math.imul(s ^ s >>> 16, 0x45d9f3b); return (s ^ s >>> 16) >>> 0; };
export class Multitud {
  constructor(escena, cap, { emision = 0.15, nombre = 'multitud', reloj = null } = {}) {
    this.uT = reloj || { value: 0 };
    const geo = atributosDeInstancia(cuerpoConHuesos(), cap), m = this.m = new THREE.InstancedMesh(geo, conHuesos(materialPlano({ emision }), this.uT), cap);
    m.name = nombre; m.count = 0; m.frustumCulled = false; m.castShadow = false;   // sin sombra: el material de sombra no conoce los huesos
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.cap = cap; this.n = 0; this._o = new THREE.Object3D(); if (escena) escena.add(m);
  }
  empezar() { this.n = 0; }
  poner(x, y, z, ry = 0, k = 1, p = {}) {
    if (this.n >= this.cap) return false;
    const i = this.n++, O = this._o, A = this.m.geometry.attributes, h = mezclar((p.semilla ?? i * 7919) >>> 0), de = (l, sh) => l[(h >>> sh) % l.length];
    O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.setScalar(k); O.updateMatrix(); this.m.setMatrixAt(i, O.matrix);
    const cam = rgb(p.camisa || de(M_CAMISA, 0)), piel = rgb(p.piel || de(M_PIEL, 4)), ropa = rgb(p.ropa || de(M_ROPA, 8)), pelo = rgb(p.pelo || de(M_PELO, 12));
    this.m.instanceColor.setXYZ(i, cam[0], cam[1], cam[2]);
    A.aPose.setXYZW(i, CLIP[p.clip] ?? CLIP.quieto, p.fase || 0, p.cantidad ?? (p.clip === 'caminar' ? 1 : 0), (h % 628) / 100);
    A.aPiel.setXYZ(i, piel[0], piel[1], piel[2]); A.aRopa.setXYZ(i, ropa[0], ropa[1], ropa[2]); A.aPelo.setXYZ(i, pelo[0], pelo[1], pelo[2]);
    const mujer = (h >>> 16) % 2 === 0;
    A.aVar.setXYZW(i, p.falda ?? (mujer && (h >>> 17) % 5 < 2 ? 1 : 0), p.peloLargo ?? (mujer ? ((h >>> 20) % 3 < 2 ? 1 : 0) : 0), p.bolso ?? ((h >>> 22) % 5 === 0 ? 1 : 0), 0);
    return true;
  }
  terminar() {
    const m = this.m, A = m.geometry.attributes; m.count = this.n; m.visible = this.n > 0;
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; for (const k of ['aPose', 'aPiel', 'aRopa', 'aPelo', 'aVar']) A[k].needsUpdate = true;
  }
}
