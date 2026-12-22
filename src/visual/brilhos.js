// Quadradinhos luminosos: balas, magias, faíscas, anéis, sombras e avisos no chão. Tudo em um desenho só.
import * as THREE from 'three';
import { U, VERT_COMUM } from './luz.js';

export const F = { bola: 0, risco: 1, anel: 2, faixa: 3 }; // bola olha para a câmera; o resto fica deitado

const vert = /* glsl */`
  attribute vec4 iPos, iDados; attribute vec3 iCor;
  varying vec2 vUv; varying vec4 vCor; varying float vForma;
  ${VERT_COMUM}
  void main() {
    vUv = position.xy * 2.0; vForma = iDados.x < 0.0 ? 0.0 : floor(iDados.x + 0.5); vCor = vec4(iCor, iDados.w);
    if (vForma < 0.5) {
      vec3 m = iPos.xyz; float z = min(m.z, 0.0); m.y -= z * z * uCurva;
      vec4 v = viewMatrix * vec4(m, 1.0); v.xy += position.xy * iPos.w; v.xyz *= 1.0 - iPos.w * 0.6 / max(1.0, -v.z); /* puxa para perto da câmera: a parede não corta o brilho */ gl_Position = projectionMatrix * v;
    } else {
      float s = sin(iDados.y), c = cos(iDados.y);
      vec2 q = position.xy * vec2(iPos.w * iDados.z, iPos.w);
      gl_Position = projetar(iPos.xyz + vec3(q.x * c + q.y * s, 0.0, q.y * c - q.x * s));
    }
  }
`;
const frag = /* glsl */`
  varying vec2 vUv; varying vec4 vCor; varying float vForma;
  uniform float uSombra, uTempo;
  void main() {
    float d = length(vUv), a; vec3 c = vCor.rgb;
    if (vForma < 1.5) { a = pow(max(0.0, 1.0 - d), 1.7); if (uSombra < 0.5) c = mix(c, vec3(1.0), smoothstep(0.55, 0.95, a) * 0.85) * (1.0 + a); }
    else if (vForma < 2.5) a = (smoothstep(0.80, 0.95, d) * 0.8 + smoothstep(0.35, 0.95, d) * 0.12) * smoothstep(1.0, 0.965, d);
    else { vec2 b = 1.0 - abs(vUv); float m = smoothstep(0.0, 0.12, b.x); a = m * smoothstep(0.0, 0.15, b.y) * (0.4 + 0.6 * smoothstep(0.35, 0.0, b.x)) * (0.75 + 0.25 * sin(vUv.y * 40.0 - uTempo * 14.0)); }
    if (uSombra > 0.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, min(1.0, a * 1.7) * vCor.a); return; }
    gl_FragColor = vec4(c * a * vCor.a, 1.0);
    #include <colorspace_fragment>
  }
`;

export class Brilhos {
  constructor(cena, max, sombra = false, ordem = 5) {
    const g = (this.g = new THREE.InstancedBufferGeometry()), q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index; g.setAttribute('position', q.attributes.position);
    const novo = (n, t) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * t), t); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.aP = novo('iPos', 4); this.aD = novo('iDados', 4); this.aC = novo('iCor', 3);
    this.max = max; this.n = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, uniforms: { ...U, uSombra: { value: sombra ? 1 : 0 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: sombra ? THREE.NormalBlending : THREE.AdditiveBlending,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = ordem; g.instanceCount = 0; cena.add(this.mesh);
  }

  // larg = largura em relação ao comprimento (só para as formas deitadas)
  poe(forma, x, y, z, tam, rot, larg, alfa, r, g, b) {
    if (this.n >= this.max) return;
    const i = this.n++, k = i * 4, j = i * 3, p = this.aP.array, d = this.aD.array, c = this.aC.array;
    p[k] = x; p[k + 1] = y; p[k + 2] = z; p[k + 3] = tam;
    d[k] = forma; d[k + 1] = rot; d[k + 2] = larg; d[k + 3] = alfa;
    c[j] = r; c[j + 1] = g; c[j + 2] = b;
  }

  envia() {
    this.g.instanceCount = this.n; this.mesh.visible = this.n > 0;
    if (this.n) for (const a of [this.aP, this.aD, this.aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; }
    this.n = 0;
  }
}
