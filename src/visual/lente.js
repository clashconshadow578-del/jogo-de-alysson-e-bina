// A lente da câmera: a cena é desenhada numa tela à parte, com folga para luz forte, e só então vai para o monitor.
// No caminho, o que brilha demais vaza luz em volta, a cor ganha contraste de filme e os cantos escurecem um pouco.
import * as THREE from 'three';
import { U } from './luz.js';

const VERT = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const passe = (frag, uniforms, extra) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `varying vec2 vUv; ${frag}`, uniforms, depthTest: false, depthWrite: false, ...extra });
const NIVEIS = 4, tx = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });

export class Lente {
  constructor(r) {
    this.r = r; this.liga = true; this.amostras = 4; this.w = this.h = 0;
    this.meia = !!r.extensions.get('EXT_color_buffer_float') || !!r.extensions.get('EXT_color_buffer_half_float');
    this.cam = new THREE.Camera(); this.cena = new THREE.Scene(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.quadro = new THREE.Mesh(g); this.quadro.frustumCulled = false; this.cena.add(this.quadro);
    // 1. separa o que passa do claro (a cor já vem no jeito da tela, então volta para luz de verdade antes)
    this.separa = passe(/* glsl */`uniform sampler2D uT; uniform vec2 uP;
      vec3 pega(vec2 d) { vec3 c = max(texture2D(uT, vUv + d * uP).rgb, 0.0); float m = max(max(c.r, c.g), c.b); c *= smoothstep(0.86, 1.25, m); c = pow(c, vec3(2.2)); return c / (1.0 + max(max(c.r, c.g), c.b) * 0.35); }
      void main() { gl_FragColor = vec4((pega(vec2(-1.0)) + pega(vec2(1.0)) + pega(vec2(1.0, -1.0)) + pega(vec2(-1.0, 1.0))) * 0.25, 1.0); }`, { uT: tx(), uP: v2() });
    // 2. encolhe quatro vezes  3. cresce somando: a luz fica forte perto e fraca longe
    this.desce = passe('uniform sampler2D uT; uniform vec2 uP; void main() { vec3 c = texture2D(uT, vUv).rgb * 4.0; c += texture2D(uT, vUv - uP).rgb + texture2D(uT, vUv + uP).rgb + texture2D(uT, vUv + vec2(uP.x, -uP.y)).rgb + texture2D(uT, vUv - vec2(uP.x, -uP.y)).rgb; gl_FragColor = vec4(c * 0.125, 1.0); }', { uT: tx(), uP: v2() });
    this.sobe = passe(/* glsl */`uniform sampler2D uT; uniform vec2 uP; void main() { vec2 a = vec2(uP.x, 0.0), b = vec2(0.0, uP.y);
      vec3 c = texture2D(uT, vUv - a * 2.0).rgb + texture2D(uT, vUv + a * 2.0).rgb + texture2D(uT, vUv - b * 2.0).rgb + texture2D(uT, vUv + b * 2.0).rgb + 2.0 * (texture2D(uT, vUv + a + b).rgb + texture2D(uT, vUv + a - b).rgb + texture2D(uT, vUv - a + b).rgb + texture2D(uT, vUv - a - b).rgb); gl_FragColor = vec4(c / 12.0, 1.0); }`,
    { uT: tx(), uP: v2() }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.revela = passe(/* glsl */`uniform sampler2D uT, uB; uniform float uTempo, uCobre; // uCobre = mapa claro: a luz vaza menos
      void main() {
        vec3 c = pow(max(texture2D(uT, vUv).rgb, 0.0), vec3(2.2)) * (1.0 - 0.12 * uCobre) + texture2D(uB, vUv).rgb * (0.70 - 0.50 * uCobre);
        vec3 t = max(c - 0.62, 0.0); c = min(c, 0.62) + 0.38 * (1.0 - exp(-t / 0.38)) ;                       // o claro arredonda em vez de estourar
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, 1.10);
        c *= mix(vec3(0.95, 0.98, 1.06), vec3(1.03, 1.0, 0.96), smoothstep(0.0, 0.45, l));                       // sombra puxa para o frio, luz para o quente
        c = pow(max(c, 0.0), vec3(1.0 / 2.2)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.22);
        vec2 q = vUv - 0.5; c *= 1.0 - (0.42 - 0.26 * uCobre) * smoothstep(0.30, 0.86, length(q * vec2(0.95, 1.0)));
        c += (fract(sin(dot(gl_FragCoord.xy + fract(uTempo) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.016; // grão fino: some com as faixas na penumbra
        gl_FragColor = vec4(c, 1.0);
      }`, { uT: tx(), uB: tx(), uTempo: U.uTempo, uCobre: U.uCobre });
  }
  ajustar(w, h) {
    if (!this.liga || (w === this.w && h === this.h && this.rt)) return; this.solta(); this.w = w; this.h = h;
    const type = this.meia ? THREE.HalfFloatType : THREE.UnsignedByteType; this.rt = new THREE.WebGLRenderTarget(w, h, { type, samples: this.amostras, generateMipmaps: false });
    this.pir = Array.from({ length: NIVEIS }, (_, i) => new THREE.WebGLRenderTarget(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2)), { type, depthBuffer: false, generateMipmaps: false }));
  }
  solta() { this.rt?.dispose(); this.pir?.forEach((p) => p.dispose()); this.rt = null; }
  passa(mat, de, para) { mat.uniforms.uT.value = de.texture; mat.uniforms.uP?.value.set(1 / de.width, 1 / de.height); this.quadro.material = mat; this.r.setRenderTarget(para); this.r.render(this.cena, this.cam); }
  desenhar(cena, cam) {
    const r = this.r; if (!this.liga) { r.setRenderTarget(null); r.render(cena, cam); return; }
    r.setRenderTarget(this.rt); r.render(cena, cam); const auto = r.autoClear; r.autoClear = false;
    this.passa(this.separa, this.rt, this.pir[0]); for (let i = 1; i < NIVEIS; i++) this.passa(this.desce, this.pir[i - 1], this.pir[i]); for (let i = NIVEIS - 1; i > 0; i--) this.passa(this.sobe, this.pir[i], this.pir[i - 1]);
    this.revela.uniforms.uB.value = this.pir[0].texture; this.passa(this.revela, this.rt, null); r.autoClear = auto;
  }
}
