// Lote = um modelo desenhado centenas de vezes em UMA chamada só para a placa de vídeo.
// É o segredo do desempenho: 1.000 esqueletos custam quase o mesmo que 1.
import * as THREE from 'three';
import { U, VERT_COMUM, FRAG_COMUM } from './luz.js';

// Partes que o shader mexe sozinho (caminhar, bater asa, balançar orelha...)
export const P = { fixo: 0, pernaE: 1, pernaD: 2, bracoE: 3, bracoD: 4, asaE: 5, asaD: 6, mola: 7, cabeca: 8, gira: 9, pata: 10 };

const vert = /* glsl */`
  attribute vec4 cor, junta, iPos, iDados, iCor;
  varying vec4 vCor; varying vec3 vNor; varying vec2 vFx;
  ${VERT_COMUM}
  mat3 rx(float a) { float s = sin(a), c = cos(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
  mat3 ry(float a) { float s = sin(a), c = cos(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
  mat3 rz(float a) { float s = sin(a), c = cos(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
  void main() {
    vec3 p = position, n = normal;
    float f = iDados.y, s = sin(f), k = junta.w;
    mat3 m = mat3(1.0);
    if (k > 0.5) {
      if (k < 1.5) m = rx(s * 0.75);
      else if (k < 2.5) m = rx(-s * 0.75);
      else if (k < 3.5) m = rx(-s * 0.55);
      else if (k < 4.5) m = rx(s * 0.55);
      else if (k < 5.5) m = ry(sin(f * 2.6) * 0.55);
      else if (k < 6.5) m = ry(-sin(f * 2.6) * 0.55);
      else if (k < 7.5) m = rz(sin(f * 1.3 + p.x * 3.0) * 0.12) * rx(cos(f * 2.0) * 0.10);
      else if (k < 8.5) m = rz(s * 0.07) * rx(cos(f * 2.0) * 0.05);
      else if (k < 9.5) m = ry(f * 1.5);
      else m = rz(sin(f * 1.4 + junta.z * 5.0 + sign(junta.x)) * 0.22) * ry(cos(f * 1.4 + junta.z * 5.0) * 0.18);
      p = m * (p - junta.xyz) + junta.xyz; n = m * n;
    }
    p.y *= iCor.w; p.xz *= 1.0 + (1.0 - iCor.w) * 0.6; // amassa e estica
    #ifdef QUICA
      p.y += abs(s) * 0.09;
    #endif
    mat3 r = ry(iDados.x);
    vCor = vec4(cor.rgb * iCor.rgb, cor.a); vNor = r * n; vFx = iDados.zw;
    gl_Position = projetar(r * p * iPos.w + iPos.xyz);
  }
`;
const frag = /* glsl */`
  varying vec4 vCor; varying vec3 vNor; varying vec2 vFx;
  uniform float uAlfa;
  ${FRAG_COMUM}
  void main() {
    vec3 n = normalize(vNor), v = normalize(cameraPosition - vMundo);
    float borda = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 c = vCor.rgb * iluminar(n);
    c += borda * (uTocha * 0.16 + uHeroiCor * 0.05) * (0.4 + vCor.rgb);
    c += vCor.rgb * vCor.a * 1.9;                       // partes que brilham sozinhas
    c = mix(c, vec3(0.45, 0.85, 1.5) * (0.35 + c), vFx.y * 0.65); // congelado
    c = mix(c, vec3(1.7, 1.55, 1.5), vFx.x * 0.8);       // levou tiro
    gl_FragColor = vec4(finalizar(c), uAlfa * (1.0 + borda * 0.8));
    #include <colorspace_fragment>
  }
`;

export function material({ alfa = 1, quica = false, dois = false } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, uniforms: { ...U, uAlfa: { value: alfa } },
    defines: quica ? { QUICA: 1 } : {}, transparent: alfa < 1, depthWrite: alfa >= 1,
    side: dois || alfa < 1 ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export class Lote {
  constructor(cena, geo, mat, max, ordem = 0) {
    const g = (this.g = new THREE.InstancedBufferGeometry());
    g.index = geo.index;
    for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    this.max = max; this.n = 0;
    const novo = (nome) => {
      const at = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
      at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(nome, at); return at;
    };
    this.aP = novo('iPos'); this.aD = novo('iDados'); this.aC = novo('iCor');
    this.p = this.aP.array; this.d = this.aD.array; this.c = this.aC.array;
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = ordem;
    g.instanceCount = 0;
    cena.add(this.mesh);
  }

  // posição + escala | rotação, fase da animação, brilho do tiro, gelo | cor + achatamento
  poe(x, y, z, e = 1, rot = 0, fase = 0, flash = 0, gelo = 0, r = 1, g = 1, b = 1, alt = 1) {
    if (this.n >= this.max) return;
    const k = this.n++ * 4, { p, d, c } = this;
    p[k] = x; p[k + 1] = y; p[k + 2] = z; p[k + 3] = e;
    d[k] = rot; d[k + 1] = fase; d[k + 2] = flash; d[k + 3] = gelo;
    c[k] = r; c[k + 1] = g; c[k + 2] = b; c[k + 3] = alt;
  }

  envia() {
    this.g.instanceCount = this.n; this.mesh.visible = this.n > 0;
    if (this.n) for (const a of [this.aP, this.aD, this.aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; }
    this.n = 0;
  }
}
