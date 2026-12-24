// O mapa: o corredor da masmorra (paredes, pilares, tochas) ou um mundo aberto (ver mundos/).
// O chão não anda de verdade: o desenho das pedras é que rola dentro do shader.
import * as THREE from 'three';
import { U, corDoFundo, VERT_COMUM, FRAG_COMUM, PASSO_TOCHA, VOLTA, PARA_TELA } from './luz.js';
import { Feixes } from './feixes.js';
import { Lote, material } from './lote.js';
import { MODELOS_CENARIO } from './modelos/objetos.js';
import { TEMAS, LUZ_DO_ATO } from './temas.js';
import { MUNDOS, hash } from './mundos/index.js';
import { ENFEITES } from './mundos/enfeites.js';

const LARG = 5.85, ALT = 5.2, PERTO = 14, FUNDO = -84;

function corredor(aberto) {
  const pos = [], nor = [], idx = [], N = 48;
  const faixa = (a, b, n) => { // a e b: pontas [x, y] da faixa, esticada ao longo de z
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) { const z = PERTO + (FUNDO - PERTO) * i / N; pos.push(...a, z, ...b, z); nor.push(...n, ...n); }
    for (let i = 0; i < N; i++) { const k = base + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  };
  if (aberto) faixa([-90, 0], [90, 0], [0, 1, 0]);
  else {
  faixa([-LARG, 0], [LARG, 0], [0, 1, 0]);
  faixa([-LARG, ALT], [-LARG, 0], [1, 0, 0]);
  faixa([LARG, 0], [LARG, ALT], [-1, 0, 0]);
  faixa([-LARG - 9, ALT], [-LARG, ALT], [0, 1, 0]);
  faixa([LARG, ALT], [LARG + 9, ALT], [0, 1, 0]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}

const RUIDO = /* glsl */`
  float h(vec2 p) { p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  vec3 S(float r, float g, float b) { return pow(vec3(r, g, b), vec3(2.2)); }
`;
const matChao = (glsl) => new THREE.ShaderMaterial({
  uniforms: U, vertexShader: `${VERT_COMUM} void main() { gl_Position = projetar(position); }`,
  fragmentShader: /* glsl */`
    ${FRAG_COMUM} ${RUIDO}
    void main() {
      vec2 p = vec2(vMundo.x, mod(vMundo.z - uRol, ${VOLTA.toFixed(1)})); vec3 c = vec3(0.5), n = vec3(0.0, 1.0, 0.0), e2 = vec3(0.0);
      float e = 0.0, perto = smoothstep(34.0, 14.0, -vMundo.z); // detalhe miúdo some de longe, senão pisca
      float asp = 0.85, esp = 0.12; // quanto o chão espelha: cada mapa muda o seu
      ${glsl}
      gAspero = mix(max(asp, 0.5), asp, perto); gEspec = esp; vec3 chega = iluminar(n);
      gl_FragColor = vec4(finalizar(c * chega + gReflexo + c * e + e2 + e * 0.35), 1.0);
      ${PARA_TELA}
    }`,
});
const matCeu = (glsl) => new THREE.ShaderMaterial({
  uniforms: { ...U, uTopo: { value: new THREE.Color() }, uNoite: { value: 0 }, uEclipse: { value: 0 } }, depthWrite: false, depthTest: false,
  vertexShader: `varying vec3 vDir; void main() { vec4 v = inverse(projectionMatrix) * vec4(position.xy * 2.0, 1.0, 1.0); vDir = transpose(mat3(viewMatrix)) * v.xyz; gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0); }`,
  fragmentShader: /* glsl */`
    varying vec3 vDir; uniform vec3 uNeblina, uTopo; uniform float uTempo, uNoite, uEclipse, uEscuro; ${RUIDO}
    // noite e eclipse, por cima do céu de qualquer mapa aberto
    vec3 escurece(vec3 c, vec3 d, vec3 base) {
      c = mix(c, base + (c - base) * 0.16, max(uNoite, uEclipse));
      vec2 q = vec2(atan(d.x, -d.z) * 2.2, d.y * 3.2); float alto = smoothstep(-0.20, -0.08, d.y);
      for (int i = 1; i < 3; i++) { vec2 u = q * (9.0 + float(i) * 8.0), k = floor(u); float r = h(k + float(i) * 17.0); vec2 f = fract(u) - 0.5 - (vec2(h(k + 2.0), h(k + 5.0)) - 0.5) * 0.6; c += vec3(0.9, 0.95, 1.0) * uNoite * alto * step(0.78, r) * smoothstep(0.13, 0.0, length(f)) * (0.6 + 0.4 * sin(uTempo * 2.0 + r * 60.0)) * 1.4; }
      vec2 m = vec2(d.x / -d.z, d.y / -d.z) - vec2(0.11, -0.085); float l = length(m), lua = uNoite * (1.0 - uEclipse);
      c += S(0.55, 0.68, 1.0) * lua * 0.5 * exp(-l * 14.0); c = mix(c, S(1.0, 0.97, 0.84) * (1.05 - 0.22 * ruido(m * 70.0)), lua * smoothstep(0.045, 0.042, l) * smoothstep(0.036, 0.040, length(m - vec2(0.021, 0.012))));
      vec2 s = vec2(d.x / -d.z, d.y / -d.z) - vec2(0.0, -0.10); l = length(s); float a = atan(s.y, s.x), coroa = 0.75 + 0.25 * sin(a * 9.0 + uTempo * 0.7) * sin(a * 5.0 - uTempo * 0.5);
      c += S(1.0, 0.30, 0.34) * uEclipse * coroa * (exp(-max(0.0, l - 0.055) * 17.0) * 1.5); return mix(c, S(0.10, 0.01, 0.06), uEclipse * smoothstep(0.057, 0.054, l));
    }
    float nuvens(vec3 d, float q) { if (d.y < -0.02) return 0.0; vec2 p = d.xz / (d.y + 0.16) * q + uTempo * 0.03; float n = ruido(p * 1.3) * 0.6 + ruido(p * 3.1) * 0.28 + ruido(p * 6.7) * 0.12; return smoothstep(0.50, 0.72, n) * smoothstep(-0.02, 0.05, d.y); }
    void main() { vec3 d = normalize(vDir), c = mix(uNeblina, uTopo, smoothstep(-0.06, 0.32, d.y)), base = c; ${glsl} if (uNoite + uEclipse > 0.001) c = escurece(c, d, base); c *= 1.0 - 0.84 * uEscuro; c = c / (1.0 + max(max(c.r, c.g), c.b) * 0.28) * 1.16; gl_FragColor = vec4(c, 1.0);
      ${PARA_TELA}
    }`,
});

const matPedra = () => new THREE.ShaderMaterial({
  uniforms: { ...U, uPiso: { value: new THREE.Color() }, uParede: { value: new THREE.Color() }, uVeio: { value: new THREE.Color() }, uVeioF: { value: 0 }, uTapete: { value: new THREE.Color() }, uTapeteF: { value: 0 } },
  vertexShader: `varying vec3 vNor; ${VERT_COMUM} void main() { vNor = normal; gl_Position = projetar(position); }`,
  fragmentShader: /* glsl */`
    varying vec3 vNor;
    uniform vec3 uPiso, uParede, uVeio, uTapete; uniform float uVeioF, uTapeteF;
    ${FRAG_COMUM}
    ${RUIDO}
    void main() {
      float zf = mod(vMundo.z - uRol, ${VOLTA.toFixed(1)});
      vec3 n = vNor, base; vec2 uv, cel;
      bool chao = vNor.y > 0.5 && vMundo.y < 1.0;
      if (chao) { uv = vec2(vMundo.x + 0.8, zf) / 1.6; uv.x += 0.5 * mod(floor(uv.y), 2.0); base = uPiso; }
      else if (vNor.y > 0.5) { gl_FragColor = vec4(finalizar(uNeblina), 1.0);
        ${PARA_TELA}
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
      float perto = smoothstep(40.0, 16.0, -vMundo.z), alt = smoothstep(0.01, 0.13, d) * 0.055 + g * 0.022 + ruido(uv * 17.0) * 0.007 * perto; gAspero = 0.62; gEspec = 0.22;
      n = normalize(n + (chao ? vec3(r - 0.5, 0.0, h(cel + 9.0) - 0.5) : vec3(0.0, r - 0.5, h(cel + 9.0) - 0.5)) * 0.16);
      if (!chao) c *= 0.55 + 0.45 * smoothstep(0.0, 1.6, vMundo.y); // rodapé escuro
      if (chao) {
        c *= 0.6 + 0.4 * smoothstep(5.85, 4.6, abs(vMundo.x));
        float borda = 1.72 + (ruido(vec2(zf * 1.7, sign(vMundo.x) * 5.0)) - 0.5) * 0.22, ax = abs(vMundo.x);
        float t = uTapeteF * (1.0 - smoothstep(borda - 0.03, borda + 0.03, ax)) * (0.72 + 0.28 * smoothstep(0.25, 0.42, ruido(vec2(vMundo.x * 1.3, zf * 0.8))));
        vec3 tc = uTapete * (0.72 + 0.35 * ruido(vec2(vMundo.x * 14.0, zf * 14.0)));
        float lo = abs(fract(zf / 3.0) - 0.5) * 3.0 + ax; // losangos
        tc = mix(tc, uTapete * 1.9, smoothstep(0.08, 0.0, abs(lo - 0.95)) * 0.7);
        tc = mix(tc, vec3(1.0, 0.62, 0.16), smoothstep(0.05, 0.02, abs(ax - 1.45)) * 0.85);
        c = mix(c, tc, t); junta *= 1.0 - t; alt = mix(alt, 0.06 + ruido(vec2(vMundo.x * 9.0, zf * 9.0)) * 0.012, t); gEspec = mix(gEspec, 0.05, t); gAspero = mix(gAspero, 0.9, t);
        // poças: a pedra some debaixo da água, escurece e vira espelho para as tochas
        float agua = smoothstep(0.60, 0.70, ruido(vec2(vMundo.x * 0.42 + 9.0, zf * 0.30)) + 0.10 * (g - 0.5) + junta * 0.10) * (1.0 - 0.85 * t);
        n = normalize(mix(relevo(n, alt, perto), vec3(0.0, 1.0, 0.0) + vec3(ruido(vec2(vMundo.x * 3.0, zf * 3.0 + uTempo * 0.5)) - 0.5, 0.0, ruido(vec2(vMundo.x * 3.0 + 7.0, zf * 3.0 - uTempo * 0.4)) - 0.5) * 0.05, agua));
        c *= 1.0 - 0.52 * agua; gAspero = mix(gAspero, 0.24, agua); gEspec = mix(gEspec, 0.5, agua);
      } else n = relevo(n, alt, perto);
      gAberto = chao ? 0.55 + 0.45 * smoothstep(5.85, 4.7, abs(vMundo.x)) : 0.5 + 0.5 * smoothstep(0.0, 1.5, vMundo.y); // o canto entre a parede e o chão recebe menos luz
      vec3 l = c * iluminar(n); l += gReflexo;
      float brasa = smoothstep(0.42, 0.78, ruido(vec2(vMundo.x * 0.55 + vMundo.y * 0.4, zf * 0.42)));
      l += uVeio * uVeioF * junta * brasa * (0.75 + 0.35 * sin(uTempo * 2.0 + zf));
      gl_FragColor = vec4(finalizar(l), 1.0);
      ${PARA_TELA}
    }`,
});

const SOL_MASMORRA = '#7c7386', PRETO = '#000000';
const DIR = [-0.52, 0.74, 0.42], CORES = ['neblina', 'topo', 'amb', 'tocha', 'sol', 'chama'], VALORES = ['noite', 'eclipse', 'cobre', 'veio'];

export class Cenario {
  constructor(cena) {
    this.cena = cena; this.fundo = cena.background = new THREE.Color();
    this.mat = matPedra();
    const malha = (g, m, ordem = 0) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = ordem; cena.add(o); return o; };
    this.corredor = malha(corredor(), this.mat);
    const s = (this.solido = material());
    this.pilar = new Lote(cena, MODELOS_CENARIO.pilar(), s, 24);
    this.chama = new Lote(cena, MODELOS_CENARIO.chama(), s, 24);
    this.enf = {};
    for (const k of ['ossos', 'cogumelo', 'runa', 'gelo', 'brasa']) this.enf[k] = new Lote(cena, MODELOS_CENARIO[k](), s, 40);
    // mundos abertos: chão e céu próprios (só um aparece por vez)
    const chao = corredor(true), quadro = new THREE.PlaneGeometry(1, 1); this.mundos = {};
    for (const id in MUNDOS) this.mundos[id] = { chao: malha(chao, matChao(MUNDOS[id].chao)), ceu: malha(quadro, matCeu(MUNDOS[id].ceu), -10) };
    this.feixes = new Feixes(cena); this.chama.semSombra(); this.dir = new THREE.Vector3(...DIR); this.paraDir = this.dir.clone(); this.lente = false; // lente = a cena passa por lente.js?
    this.cor = new THREE.Color(); this.abre = 1;
    const luz = () => Object.fromEntries([...CORES.map((k) => [k, new THREE.Color()]), ...VALORES.map((k) => [k, 0])]);
    this.luz = luz(); this.para = luz(); this.muda = 0; // a luz de agora, para onde ela vai (o ato) e quanto falta
    this.trocar('catacumba');
  }

  trocar(id, ato = 1) {
    const t = (this.tema = TEMAS[id]), u = this.mat.uniforms; this.id = id; this.mundo = MUNDOS[id] || null;
    this.fim = t.fim || 60; this.abre = 0; // a neblina fecha e vai abrindo no mapa novo
    this.corredor.visible = !this.mundo; for (const k in this.mundos) this.mundos[k].chao.visible = this.mundos[k].ceu.visible = k === id;
    if (this.mundo) {
      for (const [k] of this.mundo.lados) this.enf[k] ||= new Lote(this.cena, ENFEITES[k](), this.solido, 90);
    } else {
      u.uPiso.value.set(t.piso); u.uParede.value.set(t.parede); u.uVeio.value.set(t.veio);
      u.uTapete.value.set(t.tapete || PRETO); u.uTapeteF.value = t.tapete ? 1 : 0;
    }
    this.ato(ato); this.muda = 0; this.clarear(1);
    return t;
  }

  // Mesmo mapa, outra hora do dia: a luz vai mudando aos poucos.
  ato(n) {
    const t = this.tema, d = (LUZ_DO_ATO[this.id] || LUZ_DO_ATO[this.mundo ? 'aberto' : 'fechado'])[n - 1] || {}, p = this.para, cor = new THREE.Color();
    for (const k of CORES) { p[k].set(t[k] || (k === 'sol' ? SOL_MASMORRA : PRETO)); if (d[k] && t[k]) p[k].lerp(cor.set(d[k][0]), d[k][1]); }
    p.noite = this.mundo && !t.semCeu ? d.noite || 0 : 0; p.eclipse = this.mundo ? d.eclipse || 0 : 0; p.cobre = Math.min(t.cobre || 0, d.cobre ?? 1); p.veio = (t.veioForca || 0) + (d.veio || 0);
    this.paraDir.set(...(d.dir || t.dir || DIR)).normalize(); this.muda = 3;
  }

  // q = quanto anda na direção da luz nova (1 = de uma vez)
  clarear(q) {
    const a = this.luz, p = this.para, u = this.mundo ? this.mundos[this.id].ceu.material.uniforms : null;
    for (const k of CORES) a[k].lerp(p[k], q); for (const k of VALORES) a[k] += (p[k] - a[k]) * q;
    this.dir.lerp(this.paraDir, q).normalize(); U.uSolDir.value.copy(this.dir); U.uCeu.value.copy(this.mundo ? a.topo : a.amb).multiplyScalar(this.mundo ? 1 : 0.55); U.uCena.value.set(this.mundo ? 0 : 3.8, this.mundo && !this.tema.semCeu ? 0.42 * (1 - a.noite) : 0);
    this.neblina(); U.uAmb.value.copy(a.amb); U.uTocha.value.copy(a.tocha); U.uSol.value.copy(a.sol); U.uCobre.value = a.cobre;
    this.mat.uniforms.uVeioF.value = a.veio; this.cor.copy(a.chama);
    if (u) { u.uTopo.value.copy(a.topo); u.uNoite.value = a.noite; u.uEclipse.value = a.eclipse; }
    document.documentElement.style.setProperty('--nevoa', `#${a.neblina.getHexString()}`);
  }

  neblina() { U.uNeblina.value.copy(this.luz.neblina).multiplyScalar(1 - 0.82 * U.uEscuro.value); corDoFundo(this.fundo); if (this.lente) this.fundo.convertLinearToSRGB(); } // no escuro dos chefões até a neblina apaga

  desenhar(dist, tempo, brilhos, dt = 0) {
    const rol = dist % VOLTA; U.uRol.value = rol;
    this.abre = Math.min(1, this.abre + dt * 0.8); U.uFim.value = this.fim * (0.16 + 0.84 * (1 - (1 - this.abre) ** 2));
    if (this.muda > 0) { this.muda -= dt; this.clarear(this.muda <= 0 ? 1 : 1 - Math.exp(-dt * 1.8)); }
    const f = this.tema.feixe ?? (this.mundo ? 0 : 0.5); this.feixes.desenhar(rol, f, this.mundo ? 11 : 5.2, this.mundo ? 4.2 : 2.7);
    this.neblina(); if (this.mundo) this.aberto(rol, tempo, brilhos); else this.masmorra(rol, tempo, brilhos);
    this.pilar.envia(); this.chama.envia(); for (const k in this.enf) this.enf[k].envia();
  }

  aberto(rol, tempo, brilhos) {
    this.mundo.lados.forEach(([m, passo, x0, x1, e0, e1, chance, { lado = 0, reto = 0, olha = 0, gira = 0, y = 0 } = {}], q) => {
      const l = this.enf[m];
      for (let k = Math.ceil((-this.fim - 2 - rol) / passo); k <= Math.floor((11 - rol) / passo); k++) for (const s of lado ? [lado] : [-1, 1]) {
        const i = ((k % 499) + 499) % 499 * 7 + q * 131 + s * 3; if (hash(i) > chance) continue;
        const a = hash(i + 0.37), b = hash(i + 0.71); // reto = alinhado na beira da pista; olha = virado para a câmera
        l.poe(s * (x0 + (x1 - x0) * a), y, k * passo + rol + (reto ? 0 : (b - 0.5) * passo * 0.6), e0 + (e1 - e0) * b, reto ? 0 : olha ? s * -0.35 : gira ? s * -gira : a * 6.283, tempo * 1.4 + i);
      }
    });
    this.mundo.clima(brilhos, tempo, rol);
  }

  masmorra(rol, tempo, brilhos) {
    const t = this.tema, c = this.cor, k0 = Math.ceil((FUNDO + 10 - rol) / PASSO_TOCHA), k1 = Math.floor((PERTO - 2 - rol) / PASSO_TOCHA);
    for (let k = k0; k <= k1; k++) {
      const z = k * PASSO_TOCHA + rol;
      for (const l of [-1, 1]) {
        this.pilar.poe(l * 6.35, 0, z, 1, l < 0 ? 0 : Math.PI);
        const ap = 1 - 0.94 * U.uEscuro.value, v = (0.9 + Math.sin(tempo * 13 + k * 3 + l) * 0.14) * (0.35 + 0.65 * ap); // no escuro do chefão a chama quase morre
        this.chama.poe(l * 5.48, 3.02, z, 1, 0, tempo * 9 + k, 0, 0, c.r * ap, c.g * ap, c.b * ap, v);
        brilhos.poe(0, l * 5.45, 3.3, z, 2.5 * v, 0, 1, 0.42 * ap, c.r, c.g, c.b);
      }
    }
    // enfeites espalhados junto das paredes, sempre nos mesmos lugares
    const e = this.enf[t.enfeite], P = 4.7;
    for (let k = Math.ceil((FUNDO + 14 - rol) / P); k <= Math.floor((9 - rol) / P); k++) {
      const m = ((k % 199) + 199) % 199, a = Math.sin(m * 91.7) * 1e4, r = a - Math.floor(a), l = m % 2 ? -1 : 1;
      if (r < 0.25) continue;
      e.poe(l * (5.15 + r * 0.25), 0, k * P + rol + r * 2, 0.7 + r * 0.55, r * 6);
    }
  }
}
