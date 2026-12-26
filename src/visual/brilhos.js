// Quadradinhos luminosos: balas, magias, faíscas, auras, sombras e avisos no chão. Tudo em um desenho só.
import * as THREE from 'three';
import { U, VERT_COMUM, PARA_TELA } from './luz.js';

// Até 9: deitadas no chão (menos a bola). De 10 em diante: figuras que olham sempre para a câmera.
export const F = {
  bola: 0, risco: 1, anel: 2, faixa: 3, espiral: 4, teia: 5, circulo: 6, rachadura: 7, onda: 8, poca: 9,
  brilho: 10, coracao: 11, floco: 12, bolha: 13, estrela: 14, chama: 15, pena: 16, nota: 17, caveira: 18, olho: 19,
  redemoinho: 20, letraZ: 21, raio: 22, flor: 23, osso: 24, planeta: 25, lua: 26, gota: 27, cristal: 28, runa: 29, halo: 30, seta: 31, // halo = bola de luz suave, que nunca estoura em branco por mais que se junte
};

const vert = /* glsl */`
  attribute vec4 iPos, iDados; attribute vec3 iCor;
  varying vec2 vUv; varying vec4 vCor; varying float vForma;
  ${VERT_COMUM}
  void main() {
    vUv = position.xy * 2.0; vForma = iDados.x < 0.0 ? 0.0 : floor(iDados.x + 0.5); vCor = vec4(iCor, iDados.w);
    float s = sin(iDados.y), c = cos(iDados.y);
    if (vForma < 0.5 || vForma > 9.5) {
      vec3 m = iPos.xyz; float z = min(m.z, 0.0); m.y -= z * z * uCurva;
      vec2 q = position.xy; if (vForma > 9.5) { q.x *= iDados.z; q = vec2(q.x * c - q.y * s, q.x * s + q.y * c); }
      vec4 v = viewMatrix * vec4(m, 1.0); v.xy += q * iPos.w; v.xyz *= 1.0 - iPos.w * 0.6 / max(1.0, -v.z); /* puxa para perto da câmera: a parede não corta o brilho */ gl_Position = projectionMatrix * v;
    } else {
      vec2 q = position.xy * vec2(iPos.w * iDados.z, iPos.w);
      gl_Position = projetar(iPos.xyz + vec3(q.x * c + q.y * s, 0.0, q.y * c - q.x * s));
    }
  }
`;
const frag = /* glsl */`
  varying vec2 vUv; varying vec4 vCor; varying float vForma;
  uniform float uSombra, uTempo, uCobre, uContato;
  float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0)); }
  float cheio(float d) { return smoothstep(0.045, -0.045, d); }
  float gomo(float a, float n) { float t = 6.2832 / n; return mod(a + t * 0.5, t) - t * 0.5; }
  // devolve (quanto cobre, quanto clareia)
  vec2 figura(vec2 p, float k) {
    float r = length(p), a = atan(p.x, p.y), t = uTempo;
    if (k < 4.5) return vec2(smoothstep(0.35, 0.75, sin(a * 2.0 + r * 11.0 - t * 7.0)) * smoothstep(1.0, 0.6, r) * smoothstep(0.02, 0.25, r), 0.3 * (1.0 - r));
    if (k < 5.5) { float g = gomo(a, 10.0), lin = abs(sin(g)) * r, q = fract((r + 0.05 * cos(g * 10.0)) * 5.0); return vec2(max(smoothstep(0.035, 0.012, lin), smoothstep(0.12, 0.04, abs(q - 0.5))) * step(r, 0.96), 0.4); }
    if (k < 6.5) { float g = gomo(a + t * 0.5, 6.0), h = abs(r * cos(gomo(a - t * 0.4, 3.0)) - 0.4), h2 = abs(r * cos(gomo(a - t * 0.4 + 3.1416, 3.0)) - 0.4); float l = min(min(abs(r - 0.93), abs(r - 0.76)), min(h + step(0.8, r), h2 + step(0.8, r))); float tr = step(0.78, r) * step(r, 0.91) * step(abs(g), 0.1); return vec2(max(smoothstep(0.035, 0.008, l), tr) + 0.1 * smoothstep(1.0, 0.0, r) * step(r, 0.93), 0.35); }
    if (k < 7.5) { float g = gomo(a + sin(r * 13.0) * 0.13 + sin(r * 5.0) * 0.2, 9.0); return vec2(smoothstep(0.05 * (1.1 - r), 0.0, abs(g) * r) * smoothstep(1.0, 0.75, r + 0.12 * sin(a * 7.0)), 0.6 * (1.0 - r)); }
    if (k < 8.5) { float y = p.y + 0.12 * sin(p.x * 9.0 + t * 5.0); return vec2(smoothstep(0.75, 0.35, abs(y + 0.25)) * (0.35 + 0.65 * smoothstep(-0.2, -0.7, y)) * smoothstep(1.0, 0.85, abs(p.x)), smoothstep(-0.45, -0.75, y)); }
    if (k < 9.5) { float R = 0.84 + 0.07 * sin(a * 5.0 + 0.7) + 0.05 * sin(a * 8.0 + t); return vec2(cheio(r - R) * (0.55 + 0.45 * smoothstep(R - 0.22, R, r)), 0.35 * smoothstep(0.3, 0.0, length(p - vec2(-0.3, 0.35)))); }
    if (k < 10.5) { float q = 1.0 - sqrt(abs(p.x)) - sqrt(abs(p.y)); return vec2(clamp(q * 2.6, 0.0, 1.0) + 0.35 * pow(max(0.0, 1.0 - r), 3.0), smoothstep(0.25, 0.7, q)); }
    if (k < 11.5) { vec2 q = vec2(abs(p.x), p.y + 0.12); return vec2(cheio(length(vec2(q.x, q.y - 0.72 * sqrt(q.x))) - 0.68), 0.7 * smoothstep(0.28, 0.0, length(p - vec2(-0.32, 0.36)))); }
    if (k < 12.5) { float g = gomo(a, 6.0); vec2 q = r * vec2(cos(g), abs(sin(g))); float d = min(q.y, min(seg(q, vec2(0.4, 0.0), vec2(0.6, 0.2)), seg(q, vec2(0.65, 0.0), vec2(0.8, 0.15)))); return vec2(smoothstep(0.085, 0.03, d) * step(r, 0.95), 0.5); }
    if (k < 13.5) return vec2(smoothstep(0.72, 0.9, r) * smoothstep(0.98, 0.92, r) + 0.14 * step(r, 0.92) + 0.9 * smoothstep(0.17, 0.05, length(p - vec2(-0.38, 0.42))), smoothstep(0.2, 0.05, length(p - vec2(-0.38, 0.42))));
    if (k < 14.5) { float g = abs(gomo(a, 5.0)) / 0.6283; return vec2(cheio(r - mix(0.92, 0.4, sqrt(g))), 0.55 * smoothstep(0.6, 0.0, r)); }
    if (k < 15.5) { float y = p.y * 0.5 + 0.5, w = 0.62 * sqrt(max(0.0, y)) * (1.0 - y) * 2.1, x = p.x + 0.12 * y * sin(y * 7.0 - t * 12.0); return vec2(cheio(abs(x) - w), smoothstep(0.55, 0.0, abs(x) / max(w, 0.01)) * (1.0 - y)); }
    if (k < 16.5) { float w = 0.36 * (1.0 - p.y * p.y) * (1.0 - 0.3 * p.y); return vec2(max(cheio(abs(p.x) - w * (0.86 + 0.14 * sin(p.y * 26.0 + abs(p.x) * 14.0))), smoothstep(0.05, 0.02, seg(p, vec2(0.0, -1.0), vec2(0.0, 0.7)))), 0.55 * smoothstep(0.07, 0.0, abs(p.x))); }
    if (k < 17.5) { float d = min(length((p - vec2(-0.28, -0.6)) * vec2(1.0, 1.35)) - 0.3, min(seg(p, vec2(-0.02, -0.55), vec2(-0.02, 0.8)) - 0.07, seg(p, vec2(-0.02, 0.78), vec2(0.5, 0.3)) - 0.09)); return vec2(cheio(d), 0.25); }
    if (k < 18.5) { float d = min(length(p - vec2(0.0, 0.2)) - 0.68, max(abs(p.x) - 0.36, abs(p.y + 0.55) - 0.28)); d = max(d, 0.21 - length(vec2(abs(p.x) - 0.28, p.y - 0.12))); d = max(d, 0.09 - length(p - vec2(0.0, -0.18))); d = max(d, 0.035 - abs(abs(p.x) - 0.12) - step(-0.45, p.y)); return vec2(cheio(d), 0.3); }
    if (k < 19.5) { float w = 0.62 * (1.0 - p.x * p.x), d = abs(p.y) - w; float iris = length(p) - 0.36; return vec2(cheio(d) * (iris < 0.0 && iris > -0.2 ? 0.55 : 1.0), iris > 0.0 ? 0.85 : iris > -0.2 ? 0.0 : -1.0); }
    if (k < 20.5) return vec2(smoothstep(0.2, 0.7, sin(a * 2.0 + r * 9.0 - t * 6.0)) * smoothstep(1.0, 0.7, r), 0.4 * (1.0 - r));
    if (k < 21.5) { float d = min(min(seg(p, vec2(-0.55, 0.6), vec2(0.55, 0.6)), seg(p, vec2(0.55, 0.6), vec2(-0.55, -0.6))), seg(p, vec2(-0.55, -0.6), vec2(0.55, -0.6))); return vec2(cheio(d - 0.13), 0.3); }
    if (k < 22.5) { float d = min(min(seg(p, vec2(0.25, 0.95), vec2(-0.28, 0.1)), seg(p, vec2(-0.28, 0.08), vec2(0.28, 0.08))), seg(p, vec2(0.28, 0.06), vec2(-0.22, -0.95))); return vec2(cheio(d - 0.13 * (1.0 - abs(p.y) * 0.6)), 0.5); }
    if (k < 23.5) return vec2(cheio(r - 0.62 - 0.28 * cos(a * 5.0)), smoothstep(0.28, 0.2, r));
    if (k < 24.5) { vec2 q = vec2(abs(p.x), abs(p.y)); return vec2(cheio(min(seg(p, vec2(-0.6, 0.0), vec2(0.6, 0.0)) - 0.16, length(q - vec2(0.66, 0.2)) - 0.23)), 0.3); }
    if (k < 25.5) { vec2 q = vec2(p.x * 0.94 - p.y * 0.34, p.x * 0.34 + p.y * 0.94); float an = abs(length(q * vec2(1.0, 3.4)) - 0.86) - 0.09; if (q.y > 0.0 && r < 0.52) an = 1.0; return vec2(cheio(min(r - 0.52, an)), an < 0.0 ? 0.7 : 0.35 * step(0.0, sin(q.y * 14.0))); }
    if (k < 26.5) return vec2(cheio(max(r - 0.85, 0.72 - length(p - vec2(0.38, 0.18)))), 0.35);
    if (k < 27.5) { float y = p.y * 0.5 + 0.5, w = 0.58 * sqrt(max(0.0, y)) * pow(max(0.0, 1.0 - y), 0.8) * 1.9; return vec2(cheio(abs(p.x) - w), 0.8 * smoothstep(0.16, 0.0, length(p - vec2(-0.16, -0.42)))); }
    if (k < 28.5) { float d = abs(p.x) * 1.9 + abs(p.y) - 0.95; return vec2(cheio(d), p.x < 0.0 ? 0.5 : 0.08); }
    if (k > 30.5) { vec2 q = vec2(abs(p.x), p.y); float d = min(seg(q, vec2(0.0, 0.75), vec2(0.62, 0.12)), seg(q, vec2(0.0, 0.02), vec2(0.62, -0.61))); return vec2(cheio(d - 0.15), 0.45 * smoothstep(0.1, 0.0, d)); } // duas setas para cima: correr
    if (k > 29.5) return vec2(pow(max(0.0, 1.0 - r), 1.5), 0.0);
    { float d = min(min(seg(p, vec2(0.0, -0.8), vec2(0.0, 0.8)), seg(p, vec2(0.0, 0.7), vec2(0.42, 0.25))), min(seg(p, vec2(0.0, 0.1), vec2(0.42, -0.35)), seg(p, vec2(0.0, 0.25), vec2(-0.4, -0.1)))); return vec2(cheio(d - 0.07), 0.6); }
  }
  void main() {
    float d = length(vUv), a; vec3 c = vCor.rgb;
    if (vForma > 3.5) {
      vec2 f = figura(vUv, vForma); if (f.x * vCor.a < 0.004) discard;
      c = f.y < 0.0 ? c * 0.15 : mix(c, vec3(1.0), clamp(f.y, 0.0, 1.0)); f.x = min(1.0, f.x) * min(1.0, vCor.a);
      gl_FragColor = vec4(c, 1.0);
      ${PARA_TELA}
      gl_FragColor = vec4(gl_FragColor.rgb * f.x, f.x * 0.88); // a transparência entra depois do ajuste de cor, senão várias figuras juntas viram um borrão branco
      return;
    }
    if (vForma < 1.5) { a = pow(max(0.0, 1.0 - d), 1.7); if (uSombra < 0.5) c = mix(c, vec3(1.0), smoothstep(0.55, 0.95, a) * 0.85) * (1.0 + a); }
    else if (vForma < 2.5) a = (smoothstep(0.80, 0.95, d) * 0.8 + smoothstep(0.35, 0.95, d) * 0.12) * smoothstep(1.0, 0.965, d);
    else { vec2 b = 1.0 - abs(vUv); float m = smoothstep(0.0, 0.12, b.x); a = m * smoothstep(0.0, 0.15, b.y) * (0.4 + 0.6 * smoothstep(0.35, 0.0, b.x)) * (0.75 + 0.25 * sin(vUv.y * 40.0 - uTempo * 14.0)); }
    if (vForma > 2.5) { a = min(1.0, a * vCor.a * 0.8); gl_FragColor = vec4(vCor.rgb, 1.0); // aviso de golpe: tapa o chão, para dar para ler em qualquer mapa
      ${PARA_TELA}
      gl_FragColor = vec4(gl_FragColor.rgb * a, a * 0.9); return; }
    if (uSombra > 0.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, min(1.0, a * 1.7) * vCor.a * uSombra * uContato); return; }
    // uCobre: nos mapas claros a luz também tapa um pouco o que está atrás, senão ela some no fundo
    gl_FragColor = vec4(c * a * vCor.a, min(1.0, a * vCor.a) * uCobre);
    ${PARA_TELA}
  }
`;

export class Brilhos {
  constructor(cena, max, sombra = false, ordem = 5) {
    const g = (this.g = new THREE.InstancedBufferGeometry()), q = new THREE.PlaneGeometry(1, 1, 1, 6);
    g.index = q.index; g.setAttribute('position', q.attributes.position);
    const novo = (n, t) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * t), t); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.aP = novo('iPos', 4); this.aD = novo('iDados', 4); this.aC = novo('iCor', 3);
    this.max = max; this.n = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, uniforms: { ...U, uSombra: { value: sombra ? 1 : 0 } },
      blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: sombra ? THREE.NormalBlending : THREE.CustomBlending,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = ordem; g.instanceCount = 0; cena.add(this.mesh);
  }

  // larg = largura em relação ao comprimento (as deitadas e as figuras)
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
