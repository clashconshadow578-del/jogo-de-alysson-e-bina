// Monta modelos 3D juntando formas simples numa malha só. Todo modelo olha para +z e pisa em y = 0.
import * as THREE from 'three';

const M = new THREE.Matrix4(), N = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ');
const V = new THREE.Vector3(), S = new THREE.Vector3(), T = new THREE.Vector3(), C = new THREE.Color();

export class Modelo {
  constructor() { this.pos = []; this.nor = []; this.cor = []; this.jun = []; this.idx = []; }

  // op: r = rotação (rola em z, inclina em x, gira em y), e = escala, parte = quem anima (P em lote.js), junta = onde dobra, brilho = 0 a 1
  poe(geo, cor, pos = [0, 0, 0], { r = [0, 0, 0], e = 1, parte = 0, junta = pos, brilho = 0 } = {}) {
    const s = Array.isArray(e) ? e : [e, e, e];
    M.compose(T.set(...pos), Q.setFromEuler(E.set(...r)), S.set(...s)); N.getNormalMatrix(M);
    C.set(cor);
    const p = geo.attributes.position, n = geo.attributes.normal, base = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(M); this.pos.push(V.x, V.y, V.z);
      V.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); this.nor.push(V.x, V.y, V.z);
      this.cor.push(C.r, C.g, C.b, brilho); this.jun.push(junta[0], junta[1], junta[2], parte);
    }
    const vira = s[0] * s[1] * s[2] < 0; // espelhado: inverte os triângulos
    if (geo.index) for (let i = 0; i < geo.index.count; i += 3) {
      const a = geo.index.getX(i) + base, b = geo.index.getX(i + 1) + base, c = geo.index.getX(i + 2) + base;
      vira ? this.idx.push(a, c, b) : this.idx.push(a, b, c);
    } else for (let i = 0; i < p.count; i += 3) vira ? this.idx.push(base + i, base + i + 2, base + i + 1) : this.idx.push(base + i, base + i + 1, base + i + 2);
    return this;
  }

  // a mesma peça dos dois lados: fn(lado) com lado = -1 e 1
  par(fn) { fn(-1); fn(1); return this; }

  geo() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3));
    g.setAttribute('cor', f(this.cor, 4)); g.setAttribute('junta', f(this.jun, 4)); g.setIndex(this.idx);
    return g;
  }
}

const guarda = {};
const forma = (nome, fn) => (...a) => (guarda[nome + a] ||= fn(...a));
export const bola = forma('b', (r = 1, q = 10) => new THREE.SphereGeometry(r, q, Math.max(5, Math.round(q * 0.7))));
export const caixa = forma('c', (x = 1, y = 1, z = 1) => new THREE.BoxGeometry(x, y, z));
export const cone = forma('k', (r = 1, h = 1, q = 7) => new THREE.ConeGeometry(r, h, q));
export const tubo = forma('t', (a = 1, b = 1, h = 1, q = 7) => new THREE.CylinderGeometry(a, b, h, q));
export const rosca = forma('r', (r = 1, t = 0.2, q = 14, arco = 6.2832) => new THREE.TorusGeometry(r, t, 6, q, arco));
export const pedra = forma('p', (r = 1) => new THREE.DodecahedronGeometry(r, 0));
export const cristal = forma('x', (r = 1) => new THREE.OctahedronGeometry(r, 0));
// folha pontuda: serve para orelha, laço, asa e folha mesmo. Nasce na origem e cresce para cima.
export const folha = forma('f', (alt = 1, larg = 0.5, esp = 0.12, q = 10) => {
  const perfil = [[0, 0], [0.55, 0.08], [0.92, 0.25], [1, 0.42], [0.8, 0.64], [0.42, 0.84], [0, 1]];
  const g = new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x * larg / 2, y * alt)), q);
  g.scale(1, 1, esp / larg); g.computeVertexNormals();
  return g;
});
