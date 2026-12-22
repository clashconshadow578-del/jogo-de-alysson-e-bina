// O corredor da masmorra: chão, paredes, pilares, tochas e enfeites.
// O chão não anda de verdade: o desenho das pedras é que rola dentro do shader.
import * as THREE from 'three';
import { U, corDoFundo, VERT_COMUM, FRAG_COMUM, PASSO_TOCHA, VOLTA } from './luz.js';
import { Lote, material } from './lote.js';
import { MODELOS_CENARIO } from './modelos/objetos.js';
import { TEMAS } from './temas.js';

const LARG = 5.85, ALT = 5.2, PERTO = 14, FUNDO = -84;

function corredor() {
  const pos = [], nor = [], idx = [], N = 48;
  const faixa = (a, b, n) => { // a e b: pontas [x, y] da faixa, esticada ao longo de z
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) { const z = PERTO + (FUNDO - PERTO) * i / N; pos.push(...a, z, ...b, z); nor.push(...n, ...n); }
    for (let i = 0; i < N; i++) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  };
  faixa([-LARG, 0], [LARG, 0], [0, 1, 0]);
  faixa([-LARG, ALT], [-LARG, 0], [1, 0, 0]);
  faixa([LARG, 0], [LARG, ALT], [-1, 0, 0]);
  faixa([-LARG - 9, ALT], [-LARG, ALT], [0, 1, 0]);
  faixa([LARG, ALT], [LARG + 9, ALT], [0, 1, 0]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}

const matPedra = () => new THREE.ShaderMaterial({
  uniforms: { ...U, uPiso: { value: new THREE.Color() }, uParede: { value: new THREE.Color() }, uVeio: { value: new THREE.Color() }, uVeioF: { value: 0 }, uTapete: { value: new THREE.Color() }, uTapeteF: { value: 0 } },
  vertexShader: `varying vec3 vNor; ${VERT_COMUM} void main() { vNor = normal; gl_Position = projetar(position); }`,
  fragmentShader: /* glsl */`
    varying vec3 vNor;
    uniform vec3 uPiso, uParede, uVeio, uTapete; uniform float uVeioF, uTapeteF;
    ${FRAG_COMUM}
    float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
    float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      float zf = mod(vMundo.z - uRol, ${VOLTA.toFixed(1)});
      vec3 n = vNor, base; vec2 uv, cel;
      bool chao = vNor.y > 0.5 && vMundo.y < 1.0;
      if (chao) { uv = vec2(vMundo.x + 0.8, zf) / 1.6; uv.x += 0.5 * mod(floor(uv.y), 2.0); base = uPiso; }
      else if (vNor.y > 0.5) { gl_FragColor = vec4(finalizar(uNeblina), 1.0);
        #include <colorspace_fragment>
        return; }
      else { uv = vec2(zf / 1.6, vMundo.y / 0.74); uv.x += 0.5 * mod(floor(uv.y), 2.0); base = uParede; }
      cel = floor(uv); vec2 f = fract(uv);
      float r = h(cel + 3.0), g = ruido(uv * 5.0 + r * 40.0);
      vec2 b = min(f, 1.0 - f) * (chao ? vec2(1.6) : vec2(1.6, 0.74));
      float d = min(b.x, b.y) + (g - 0.5) * 0.045;
      float junta = 1.0 - smoothstep(0.02, 0.065, d);
      vec3 c = base * (0.62 + 0.42 * r + 0.22 * (g - 0.5));
      c *= 1.0 + 0.35 * (smoothstep(0.05, 0.075, d) - smoothstep(0.075, 0.14, d)); // quina iluminada
      c *= 1.0 - 0.72 * junta;
      n = normalize(n + (chao ? vec3(r - 0.5, 0.0, h(cel + 9.0) - 0.5) : vec3(0.0, r - 0.5, h(cel + 9.0) - 0.5)) * 0.32);
      if (!chao) c *= 0.55 + 0.45 * smoothstep(0.0, 1.6, vMundo.y); // rodapé escuro
      if (chao) {
        c *= 0.6 + 0.4 * smoothstep(5.85, 4.6, abs(vMundo.x));
        float borda = 1.72 + (ruido(vec2(zf * 1.7, sign(vMundo.x) * 5.0)) - 0.5) * 0.22, ax = abs(vMundo.x);
        float t = uTapeteF * (1.0 - smoothstep(borda - 0.03, borda + 0.03, ax)) * (0.72 + 0.28 * smoothstep(0.25, 0.42, ruido(vec2(vMundo.x * 1.3, zf * 0.8))));
        vec3 tc = uTapete * (0.72 + 0.35 * ruido(vec2(vMundo.x * 14.0, zf * 14.0)));
        float lo = abs(fract(zf / 3.0) - 0.5) * 3.0 + ax; // losangos
        tc = mix(tc, uTapete * 1.9, smoothstep(0.08, 0.0, abs(lo - 0.95)) * 0.7);
        tc = mix(tc, vec3(1.0, 0.62, 0.16), smoothstep(0.05, 0.02, abs(ax - 1.45)) * 0.85);
        c = mix(c, tc, t); junta *= 1.0 - t;
      }
      vec3 l = c * iluminar(n);
      float brasa = smoothstep(0.42, 0.78, ruido(vec2(vMundo.x * 0.55 + vMundo.y * 0.4, zf * 0.42)));
      l += uVeio * uVeioF * junta * brasa * (0.75 + 0.35 * sin(uTempo * 2.0 + zf));
      gl_FragColor = vec4(finalizar(l), 1.0);
      #include <colorspace_fragment>
    }`,
});

export class Cenario {
  constructor(cena) {
    this.fundo = cena.background = new THREE.Color();
    this.mat = matPedra();
    const m = new THREE.Mesh(corredor(), this.mat); m.frustumCulled = false; cena.add(m);
    const s = material();
    this.pilar = new Lote(cena, MODELOS_CENARIO.pilar(), s, 24);
    this.chama = new Lote(cena, MODELOS_CENARIO.chama(), s, 24);
    this.enf = {};
    for (const k of ['ossos', 'cogumelo', 'runa', 'gelo', 'brasa']) this.enf[k] = new Lote(cena, MODELOS_CENARIO[k](), s, 40);
    this.cor = new THREE.Color();
    this.trocar('catacumba');
  }

  trocar(id) {
    const t = (this.tema = TEMAS[id]), u = this.mat.uniforms;
    U.uNeblina.value.set(t.neblina); U.uAmb.value.set(t.amb); U.uTocha.value.set(t.tocha);
    u.uPiso.value.set(t.piso); u.uParede.value.set(t.parede); u.uVeio.value.set(t.veio); u.uVeioF.value = t.veioForca;
    u.uTapete.value.set(t.tapete || '#000'); u.uTapeteF.value = t.tapete ? 1 : 0;
    this.cor.set(t.chama); corDoFundo(this.fundo);
    document.documentElement.style.setProperty('--nevoa', t.neblina);
    return t;
  }

  desenhar(dist, tempo, brilhos) {
    const rol = dist % VOLTA; U.uRol.value = rol;
    const t = this.tema, c = this.cor, k0 = Math.ceil((FUNDO + 10 - rol) / PASSO_TOCHA), k1 = Math.floor((PERTO - 2 - rol) / PASSO_TOCHA);
    for (let k = k0; k <= k1; k++) {
      const z = k * PASSO_TOCHA + rol;
      for (const l of [-1, 1]) {
        this.pilar.poe(l * 6.35, 0, z, 1, l < 0 ? 0 : Math.PI);
        const v = 0.9 + Math.sin(tempo * 13 + k * 3 + l) * 0.14;
        this.chama.poe(l * 5.48, 3.02, z, 1, 0, tempo * 9 + k, 0, 0, c.r, c.g, c.b, v);
        brilhos.poe(0, l * 5.45, 3.3, z, 2.5 * v, 0, 1, 0.42, c.r, c.g, c.b);
      }
    }
    // enfeites espalhados junto das paredes, sempre nos mesmos lugares
    const e = this.enf[t.enfeite], P = 4.7;
    for (let k = Math.ceil((FUNDO + 14 - rol) / P); k <= Math.floor((9 - rol) / P); k++) {
      const m = ((k % 199) + 199) % 199, a = Math.sin(m * 91.7) * 1e4, r = a - Math.floor(a), l = m % 2 ? -1 : 1;
      if (r < 0.25) continue;
      e.poe(l * (5.15 + r * 0.25), 0, k * P + rol + r * 2, 0.7 + r * 0.55, r * 6);
    }
    this.pilar.envia(); this.chama.envia(); for (const k in this.enf) this.enf[k].envia();
  }
}
