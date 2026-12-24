// Feixes de luz no ar: o luar que desce das janelas da masmorra, ou o sol furando a água e as nuvens. Batem no mesmo lugar do retalho de luz no chão (janela, em luz.js).
import * as THREE from 'three';
import { U, PASSO_TOCHA, PARA_TELA } from './luz.js';

const N = 7;
export class Feixes {
  constructor(cena) {
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1, 1, 8); g.index = q.index; g.setAttribute('position', q.attributes.position);
    this.a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iPos', this.a); this.g = g;
    this.u = { uAlto: { value: 5.2 }, uForca: { value: 0 }, uLargo: { value: 2.6 } };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { ...U, ...this.u }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      vertexShader: /* glsl */`attribute vec4 iPos; uniform vec4 uSolK; uniform float uCurva, uAlto, uLargo; varying vec2 vUv; varying vec3 vM; varying float vS;
        void main() {
          vUv = position.xy + 0.5; float y = vUv.y * uAlto; vec3 m = vec3(iPos.x + uSolK.x * y, y, iPos.y + uSolK.y * y), eixo = normalize(vec3(uSolK.x, 1.0, uSolK.y)), lado = normalize(cross(eixo, cameraPosition - m));
          m += lado * position.x * uLargo * iPos.z * (1.12 - 0.3 * vUv.y); vM = m; vS = iPos.w; float z = min(m.z, 0.0); m.y -= z * z * uCurva; gl_Position = projectionMatrix * viewMatrix * vec4(m, 1.0);
        }`,
      fragmentShader: /* glsl */`uniform vec3 uSol; uniform float uForca, uTempo, uEscuro, uFim; varying vec2 vUv; varying vec3 vM; varying float vS;
        float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
        float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          float x = abs(vUv.x - 0.5) * 2.0, a = pow(max(0.0, 1.0 - x), 1.3) * smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
          a *= 0.55 + 0.45 * sin(vUv.x * 26.0 + vS) * 0.5 + 0.5 * ruido(vec2(vUv.x * 5.0 + vS, vM.y * 0.9 - uTempo * 0.22));                    // riscos da grade e poeira subindo
          a += step(0.955, h(floor(vec2(vUv.x * 34.0, vM.y * 13.0 - uTempo * 1.1) + vS))) * a * 0.9; a *= uForca * (1.0 - 0.8 * uEscuro) * smoothstep(uFim * 0.8, uFim * 0.3, -vM.z) * smoothstep(5.0, 0.0, vM.z);
          gl_FragColor = vec4(uSol * a, 1.0); ${PARA_TELA} gl_FragColor.rgb *= min(1.0, a * 3.0); gl_FragColor.a = 0.0;
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; cena.add(this.mesh);
  }
  // forca = quanto aparece; alto = de onde desce; largo = grossura
  desenhar(rol, forca, alto, largo) {
    this.mesh.visible = forca > 0.01; if (!this.mesh.visible) return; this.u.uForca.value = forca; this.u.uAlto.value = alto; this.u.uLargo.value = largo;
    const k0 = Math.floor((8 - rol) / PASSO_TOCHA), a = this.a.array; for (let i = 0; i < N; i++) { const k = k0 - i, j = i * 4, v = ((k * 3) % 5 + 5) % 5; a[j] = v === 0 || v === 3 ? -2.3 : 2.3; a[j + 1] = k * PASSO_TOCHA + 4.3 + rol; a[j + 2] = v === 1 ? 0 : 1; // v: que janela tem neste lance (ver janela, em luz.js)
      a[j + 3] = ((k % 80) + 80) % 80 * 1.7; } this.a.needsUpdate = true;
  }
}
