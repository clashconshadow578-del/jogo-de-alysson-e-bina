// Monta modelos 3D juntando formas simples numa malha só. Todo modelo olha para +z e pisa em y = 0.
import * as THREE from 'three';

const M = new THREE.Matrix4(), N = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ');
const V = new THREE.Vector3(), S = new THREE.Vector3(), T = new THREE.Vector3(), C = new THREE.Color();

export class Modelo {
  constructor() { this.pos = []; this.nor = []; this.cor = []; this.jun = []; this.idx = []; }

  // op: r = rotação (rola em z, inclina em x, gira em y), e = escala, parte = quem anima (P em lote.js), junta = onde dobra, brilho = 0 a 1, pinta(x, y, z) = clareia ou escurece cada ponto
  poe(geo, cor, pos = [0, 0, 0], { r = [0, 0, 0], e = 1, parte = 0, junta = pos, brilho = 0, pinta = null } = {}) {
    const s = Array.isArray(e) ? e : [e, e, e];
    M.compose(T.set(...pos), Q.setFromEuler(E.set(...r)), S.set(...s)); N.getNormalMatrix(M);
    C.set(cor);
    const p = geo.attributes.position, n = geo.attributes.normal, base = this.pos.length / 3;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(M); this.pos.push(V.x, V.y, V.z); const k = pinta ? pinta(V.x, V.y, V.z) : 1;
      V.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); this.nor.push(V.x, V.y, V.z);
      this.cor.push(C.r * k, C.g * k, C.b * k, brilho); this.jun.push(junta[0], junta[1], junta[2], parte);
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

// ---------- formas orgânicas: é com elas que os chefões são esculpidos ----------
// cipó: tubo liso que passa pelos pontos e muda de grossura. Serve para tentáculo, chifre, pata, costela e garra
export function cipo(pts, raios, seg = 14, q = 8) {
  const curva = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), fr = curva.computeFrenetFrames(seg, false), pos = [], idx = [], P = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, k = t * (raios.length - 1), a = Math.min(raios.length - 2, Math.floor(k)), R = Math.max(0.004, raios[a] + (raios[a + 1] - raios[a]) * (k - a)); curva.getPointAt(t, P);
    for (let j = 0; j < q; j++) { const w = j / q * 6.2832, c = Math.cos(w) * R, s = Math.sin(w) * R, N = fr.normals[i], B = fr.binormals[i]; pos.push(P.x + N.x * c + B.x * s, P.y + N.y * c + B.y * s, P.z + N.z * c + B.z * s); }
    if (i) for (let j = 0; j < q; j++) { const u = (i - 1) * q + j, v = (i - 1) * q + (j + 1) % q; idx.push(u, v, u + q, v, v + q, u + q); }
  }
  for (const [i, vira] of [[0, 1], [seg, 0]]) { curva.getPointAt(i / seg, P); const c = pos.length / 3; pos.push(P.x, P.y, P.z); for (let j = 0; j < q; j++) { const u = i * q + j, v = i * q + (j + 1) % q; vira ? idx.push(c, v, u) : idx.push(c, u, v); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export const noCipo = (pts, t) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))).getPointAt(t).toArray(); // um ponto no meio do caminho
// massa: bola moldada por uma função, que recebe o ponto na bola de raio 1 e devolve onde ele vai parar
export function massa(q, fn) {
  const h = Math.round(q * 0.7), g = new THREE.SphereGeometry(1, q, h), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(p.getX(i), p.getY(i), p.getZ(i)));
  g.computeVertexNormals(); const n = g.attributes.normal; // costura: a primeira e a última coluna são o mesmo lugar
  for (let l = 0; l <= h; l++) { const a = l * (q + 1), b = a + q; V.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, V.x, V.y, V.z); n.setXYZ(b, V.x, V.y, V.z); }
  return g;
}
export const capuz = (r, q, ate) => new THREE.SphereGeometry(r, q, Math.max(5, Math.round(q * 0.4)), 0, 6.2832, 0, ate); // tampa de bola: pálpebra, casco
// membrana: pano esticado entre pontos, em leque a partir do primeiro (asa, lâmina, trapo)
export function membrana(pts) {
  const pos = pts.flat(), idx = []; for (let i = 1; i < pts.length - 1; i++) idx.push(0, i, i + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
