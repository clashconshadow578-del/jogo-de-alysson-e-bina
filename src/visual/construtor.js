// Monta modelos 3D juntando formas simples numa malha só. Todo modelo olha para +z e pisa em y = 0.
import * as THREE from 'three';

const M = new THREE.Matrix4(), N = new THREE.Matrix3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ');
let fino = 1; // ver comDetalhe
const V = new THREE.Vector3(), S = new THREE.Vector3(), T = new THREE.Vector3(), C = new THREE.Color();

// De que a peça é feita: o shader (lote.js) desenha poro, rachadura, risco, fio ou trama conforme o tipo
export const PELE = 0, OSSO = 1, METAL = 2, PELO = 3, PANO = 4, ESCAMA = 5, ROCHA = 6, FAIXA = 7;

export class Modelo {
  constructor(tipo = PELE) { this.pos = []; this.nor = []; this.cor = []; this.jun = []; this.idx = []; this.vol = []; this.tipo = tipo; this.anda = false; }
  de(tipo) { this.tipo = tipo; return this; } // as próximas peças são feitas disto

  // op: tipo = de que é feita (se não disser, vale o último de()), r = rotação (rola em z, inclina em x, gira em y), e = escala, parte = quem anima (P em lote.js), junta = onde dobra, brilho = 0 a 1, pinta(x, y, z) = clareia ou escurece cada ponto
  poe(geo, cor, pos = [0, 0, 0], { r = [0, 0, 0], e = 1, parte = 0, junta = pos, brilho = 0, pinta = null, tipo = this.tipo } = {}) {
    const s = Array.isArray(e) ? e : [e, e, e];
    M.compose(T.set(...pos), Q.setFromEuler(E.set(...r)), S.set(...s)); N.getNormalMatrix(M);
    C.set(cor);
    const p = geo.attributes.position, n = geo.attributes.normal, base = this.pos.length / 3, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; if (parte > 15) this.anda = true;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(M); this.pos.push(V.x, V.y, V.z); for (let q = 0; q < 3; q++) { const v = V.getComponent(q); if (v < a[q]) a[q] = v; if (v > b[q]) b[q] = v; } const k = pinta ? pinta(V.x, V.y, V.z) : 1;
      V.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); this.nor.push(V.x, V.y, V.z);
      this.cor.push(C.r * k, C.g * k, C.b * k, brilho); this.jun.push(junta[0], junta[1], junta[2], parte + tipo * 0.1);
    }
    if (fino < 0.5 && brilho < 0.5 && Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < 0.15) { this.pos.length = this.nor.length = base * 3; this.cor.length = this.jun.length = base * 4; return this; } // de longe, detalhe miúdo nem aparece
    if (brilho < 0.5) this.vol.push([base, base + p.count, ...a.map((v, q) => (v + b[q]) / 2), ...a.map((v, q) => Math.max(0.02, (b[q] - v) / 2))]);
    const vira = s[0] * s[1] * s[2] < 0; // espelhado: inverte os triângulos
    if (geo.index) for (let i = 0; i < geo.index.count; i += 3) {
      const a = geo.index.getX(i) + base, b = geo.index.getX(i + 1) + base, c = geo.index.getX(i + 2) + base;
      vira ? this.idx.push(a, c, b) : this.idx.push(a, b, c);
    } else for (let i = 0; i < p.count; i += 3) vira ? this.idx.push(base + i, base + i + 2, base + i + 1) : this.idx.push(base + i, base + i + 1, base + i + 2);
    return this;
  }

  // a mesma peça dos dois lados: fn(lado) com lado = -1 e 1
  par(fn) { fn(-1); fn(1); return this; }

  // Escurece as dobras: onde uma peça encosta na outra chega menos luz. É feito uma vez só, quando o modelo nasce.
  dobras() {
    const { pos, nor, cor, vol } = this, grandes = vol.filter((v) => Math.max(v[5], v[6], v[7]) > 0.07);
    for (const v of vol) for (let i = v[0]; i < v[1]; i++) {
      const j = i * 3, x = pos[j], y = pos[j + 1], z = pos[j + 2]; let soma = 0;
      for (const o of grandes) {
        if (o === v) continue; const a = (o[2] - x) / o[5], b = (o[3] - y) / o[6], c = (o[4] - z) / o[7], q = a * a + b * b + c * c; if (q > 9) continue;
        const l = Math.hypot(o[2] - x, o[3] - y, o[4] - z) || 1, d = (nor[j] * (o[2] - x) + nor[j + 1] * (o[3] - y) + nor[j + 2] * (o[4] - z)) / l; if (d > 0) soma += d / Math.max(0.8, q);
      }
      const k = Math.max(0.34, 1 / (1 + soma * 0.85)), m = i * 4; cor[m] *= k; cor[m + 1] *= k * (0.94 + 0.06 * k); cor[m + 2] *= k * (0.95 + 0.05 * k);
    }
    this.vol = [];
  }

  geo() {
    this.dobras(); const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.pos, 3)); g.setAttribute('normal', f(this.nor, 3));
    g.setAttribute('cor', f(this.cor, 4)); g.setAttribute('junta', f(this.jun, 4)); g.setIndex(this.idx); g.userData.anda = this.anda;
    return g;
  }
}

// Quem está longe não precisa de tanto triângulo: comDetalhe(0.5, () => modelo()) monta a versão leve do mesmo desenho
export function comDetalhe(k, fn) { const a = fino; fino = k; try { return fn(); } finally { fino = a; } }
const sg = (q, min = 4) => Math.max(Math.min(q, fino < 0.5 ? 3 : min), Math.round(q * fino));

const guarda = {};
const forma = (nome, fn) => (...a) => (guarda[nome + a + fino] ||= fn(...a));
export const bola = forma('b', (r = 1, q = 10) => new THREE.SphereGeometry(r, sg(q, 5), Math.max(fino < 0.5 ? 3 : 4, Math.round(sg(q, 5) * 0.7))));
export const caixa = forma('c', (x = 1, y = 1, z = 1) => new THREE.BoxGeometry(x, y, z));
export const cone = forma('k', (r = 1, h = 1, q = 7) => new THREE.ConeGeometry(r, h, sg(q)));
export const tubo = forma('t', (a = 1, b = 1, h = 1, q = 7) => new THREE.CylinderGeometry(a, b, h, sg(q)));
export const rosca = forma('r', (r = 1, t = 0.2, q = 14, arco = 6.2832) => new THREE.TorusGeometry(r, t, sg(6), sg(q, 6), arco));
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
  seg = sg(seg, 3); q = sg(q);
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
  q = sg(q, 7);
  const h = Math.round(q * 0.7), g = new THREE.SphereGeometry(1, q, h), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(p.getX(i), p.getY(i), p.getZ(i)));
  g.computeVertexNormals(); const n = g.attributes.normal; // costura: a primeira e a última coluna são o mesmo lugar
  for (let l = 0; l <= h; l++) { const a = l * (q + 1), b = a + q; V.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, V.x, V.y, V.z); n.setXYZ(b, V.x, V.y, V.z); }
  return g;
}
export const capuz = (r, q, ate) => new THREE.SphereGeometry(r, sg(q, 6), Math.max(3, Math.round(sg(q, 6) * 0.4)), 0, 6.2832, 0, ate); // tampa de bola: pálpebra, casco
// membrana: pano esticado entre pontos, em leque a partir do primeiro (asa, lâmina, trapo)
export function membrana(pts) {
  const pos = pts.flat(), idx = []; for (let i = 1; i < pts.length - 1; i++) idx.push(0, i, i + 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// pano: superfície lisa entre linhas de pontos (todas com a mesma quantidade), com frente e verso. Serve para asa, barbatana, capa e bandeira
export function pano(linhas) {
  const n = linhas[0].length, meia = linhas.length * n, pos = [], idx = [];
  for (let v = 0; v < 2; v++) for (const l of linhas) for (const p of l) pos.push(...p);
  for (let i = 0; i < linhas.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, b, c, b, d, c, meia + a, meia + c, meia + b, meia + b, meia + c, meia + d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// veste: tecido em volta do corpo. perfil = [[altura, raio]...] de cima para baixo; as pregas abrem conforme descem
export function veste(perfil, pregas = 9, fundo = 0.12, q = 24, rasgo = 0) {
  q = sg(q, 10); const n = perfil.length, pos = [], idx = [];
  for (let i = 0; i < n; i++) for (let j = 0; j <= q; j++) { const a = j / q * 6.2832, t = i / (n - 1), [y, r] = perfil[i], R = r * (1 + fundo * t * (Math.sin(a * pregas) + 0.4 * Math.sin(a * pregas * 2 + 1.3))); pos.push(Math.sin(a) * R, y - (i === n - 1 ? rasgo * (0.5 + 0.5 * Math.sin(a * pregas * 1.7 + 2)) : 0), Math.cos(a) * R); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < q; j++) { const a = i * (q + 1) + j, b = a + 1, c = a + q + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const k = g.attributes.normal; for (let i = 0; i < n; i++) { const a = i * (q + 1), b = a + q; V.set(k.getX(a) + k.getX(b), k.getY(a) + k.getY(b), k.getZ(a) + k.getZ(b)).normalize(); k.setXYZ(a, V.x, V.y, V.z); k.setXYZ(b, V.x, V.y, V.z); } return g;
}
