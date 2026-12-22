// Texto dentro do mundo 3D (números de dano, portais, baús) desenhado de uma vez só.
import * as THREE from 'three';
import { U, VERT_COMUM } from './luz.js';

const LETRAS = '0123456789+-×%.,!?ABCDEFGHIJKLMNOPQRSTUVWXYZÇÃÁÂÉÊÍÓÔÕÚÑÀ$★ ', COL = 10, CEL = 96;
const LIN = Math.ceil(LETRAS.length / COL);

export class Letras {
  constructor(cena, max, fonte) {
    const cv = document.createElement('canvas'); cv.width = COL * CEL; cv.height = LIN * CEL;
    const c = cv.getContext('2d');
    c.font = `800 72px ${fonte}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    this.larg = {}; this.ind = {};
    [...LETRAS].forEach((ch, i) => {
      const x = (i % COL + 0.5) * CEL, y = (Math.floor(i / COL) + 0.54) * CEL;
      c.strokeStyle = '#1a0812'; c.lineWidth = 15; c.strokeText(ch, x, y);
      c.fillStyle = '#fff'; c.fillText(ch, x, y);
      this.larg[ch] = (c.measureText(ch).width + 5) / CEL; this.ind[ch] = i;
    });
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const g = (this.g = new THREE.InstancedBufferGeometry()), q = new THREE.PlaneGeometry(1, 1);
    g.index = q.index; g.setAttribute('position', q.attributes.position);
    const novo = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    this.aP = novo('iPos'); this.aD = novo('iDados'); this.max = max; this.n = 0;
    this.aC = novo('iCor');
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: { ...U, uTex: { value: tex } }, transparent: true, depthTest: false, depthWrite: false,
      vertexShader: /* glsl */`
        attribute vec4 iPos, iDados, iCor; varying vec2 vUv; varying vec4 vCor; ${VERT_COMUM}
        void main() {
          vec3 m = iPos.xyz; float z = min(m.z, 0.0); m.y -= z * z * uCurva; vMundo = m;
          vec4 v = viewMatrix * vec4(m, 1.0); v.xy += (position.xy + vec2(iDados.x, 0.0)) * iPos.w;
          float i = iDados.y; vec2 cel = vec2(mod(i, ${COL}.0), floor(i / ${COL}.0 + 0.001));
          vUv = vec2((cel.x + position.x + 0.5) / ${COL}.0, 1.0 - (cel.y + 0.5 - position.y) / ${LIN}.0);
          vCor = iCor; gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D uTex; varying vec2 vUv; varying vec4 vCor;
        void main() { vec4 t = texture2D(uTex, vUv); if (t.a < 0.02) discard; gl_FragColor = vec4(t.rgb * vCor.rgb, t.a * vCor.a);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 9; cena.add(this.mesh);
  }

  poe(txt, x, y, z, tam, r, g, b, alfa = 1) {
    let w = 0;
    for (const ch of txt) w += this.larg[ch] || 0.4;
    let dx = -w / 2;
    for (const ch of txt) {
      const l = this.larg[ch] || 0.4, i = this.ind[ch];
      if (i !== undefined && ch !== ' ' && this.n < this.max) {
        const k = this.n++ * 4, p = this.aP.array, d = this.aD.array, c = this.aC.array;
        p[k] = x; p[k + 1] = y; p[k + 2] = z; p[k + 3] = tam; d[k] = dx + l / 2; d[k + 1] = i;
        c[k] = r; c[k + 1] = g; c[k + 2] = b; c[k + 3] = alfa;
      }
      dx += l;
    }
  }

  envia() {
    this.g.instanceCount = this.n; this.mesh.visible = this.n > 0;
    if (this.n) for (const a of [this.aP, this.aD, this.aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; }
    this.n = 0;
  }
}
