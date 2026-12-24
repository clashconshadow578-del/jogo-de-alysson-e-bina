// O mapa: o corredor da masmorra (paredes, pilares, tochas) ou um mundo aberto (ver mundos/).
// O chão não anda de verdade: o desenho das pedras é que rola dentro do shader.
import * as THREE from 'three';
import { U, corDoFundo, VERT_COMUM, FRAG_COMUM, PASSO_TOCHA, VOLTA, PARA_TELA } from './luz.js';
import { F } from './brilhos.js';
import { Feixes } from './feixes.js';
import { Lote, material } from './lote.js';
import { MODELOS_CENARIO } from './modelos/objetos.js';
import { TEMAS, LUZ_DO_ATO } from './temas.js';
import { MUNDOS } from './mundos/index.js';
import { MASMORRAS } from './mundos/masmorras.js';
import { ENFEITES } from './mundos/enfeites.js';
import { ENFEITES_MASMORRA } from './mundos/enfeites_masmorra.js';
import { ALT, FUNDO, LARG, PERTO, corredor, lanceDe, matPedra } from './mundos/pedra.js';
import { RUIDO } from './mundos/ruido.js';
import { hash } from './mundos/acaso.js';

const PECAS = { ...MODELOS_CENARIO, ...ENFEITES, ...ENFEITES_MASMORRA }; // cada peça só é esculpida quando o mapa que usa ela aparece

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
      c = mix(c, base + (c - base) * 0.16, max(uNoite * 0.86, uEclipse));
      vec2 q = vec2(atan(d.x, -d.z) * 2.2, d.y * 3.2); float alto = smoothstep(-0.20, -0.08, d.y);
      for (int i = 1; i < 3; i++) { vec2 u = q * (9.0 + float(i) * 8.0), k = floor(u); float r = h(k + float(i) * 17.0); vec2 f = fract(u) - 0.5 - (vec2(h(k + 2.0), h(k + 5.0)) - 0.5) * 0.6; c += vec3(0.9, 0.95, 1.0) * uNoite * alto * step(0.78, r) * smoothstep(0.13, 0.0, length(f)) * (0.6 + 0.4 * sin(uTempo * 2.0 + r * 60.0)) * 1.4; }
      vec2 m = vec2(d.x / -d.z, d.y / -d.z) - vec2(0.11, -0.085); float l = length(m), lua = uNoite * (1.0 - uEclipse);
      c += S(0.55, 0.68, 1.0) * lua * 0.5 * exp(-l * 14.0); c = mix(c, S(1.0, 0.97, 0.84) * (1.05 - 0.22 * ruido(m * 70.0)), lua * smoothstep(0.045, 0.042, l) * smoothstep(0.036, 0.040, length(m - vec2(0.021, 0.012))));
      vec2 s = vec2(d.x / -d.z, d.y / -d.z) - vec2(0.0, -0.10); l = length(s); float a = atan(s.y, s.x), coroa = 0.75 + 0.25 * sin(a * 9.0 + uTempo * 0.7) * sin(a * 5.0 - uTempo * 0.5);
      c += S(1.0, 0.30, 0.34) * uEclipse * coroa * (exp(-max(0.0, l - 0.055) * 17.0) * 1.5); return mix(c, S(0.10, 0.01, 0.06), uEclipse * smoothstep(0.057, 0.054, l));
    }
    // nuvens de algodão em pé no horizonte: y0 = altura da base, alt = até onde sobem, k = quantas cabem. Devolve (quanto cobre, quanto de luz)
    vec2 cumulo(float a, float y, float y0, float alt, float k, float s) {
      float x = a * k + s, m = ruido(vec2(x * 0.9, s)), H = alt * smoothstep(0.30, 0.85, m), gomo = 0.0;
      for (int i = 0; i < 3; i++) { float f = 2.3 + float(i) * 2.9, u = x * f + float(i) * 1.7, q = fract(u) - 0.5; gomo += sqrt(max(0.0, 0.25 - q * q)) * (0.6 + 0.8 * h(vec2(floor(u), s + float(i)))) / (1.0 + float(i) * 0.9); }
      float topo = y0 + H * (0.45 + 0.62 * gomo) , cobre = smoothstep(0.0035, -0.0025, y - topo) * smoothstep(y0 - 0.02, y0 + 0.012, y) * step(0.004, H);
      float bola = ruido(vec2(x * 5.0, (y - y0) * k * 5.0 + s)) * 0.6 + ruido(vec2(x * 11.0, (y - y0) * k * 11.0)) * 0.4; return vec2(cobre, clamp((y - y0) / max(0.004, topo - y0) * 0.75 + (bola - 0.42) * 0.9, 0.0, 1.0));
    }
    void main() { vec3 d = normalize(vDir), c = mix(uNeblina, uTopo, smoothstep(-0.21, 0.09, d.y)), base = c; if (d.y > -0.42) { ${glsl} c = mix(uNeblina, c, smoothstep(-0.42, -0.33, d.y)); } if (uNoite + uEclipse > 0.001) c = escurece(c, d, base); c *= 1.0 - 0.84 * uEscuro; c = c / (1.0 + max(max(c.r, c.g), c.b) * 0.28) * 1.16; gl_FragColor = vec4(c, 1.0);
      ${PARA_TELA}
    }`,
});

const SOL_MASMORRA = '#7c7386', PRETO = '#000000', BRANCO = new THREE.Color('#ffffff');
const DIR = [-0.52, 0.74, 0.42], CORES = ['neblina', 'topo', 'amb', 'tocha', 'sol', 'chama'], VALORES = ['noite', 'eclipse', 'cobre', 'veio'];

export class Cenario {
  constructor(cena) {
    this.cena = cena; this.fundo = cena.background = new THREE.Color();
    const malha = (g, m, ordem = 0) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = ordem; cena.add(o); return o; };
    const s = (this.solido = material()); this.enf = {}; this.cores = {}; this.chama = new Lote(cena, MODELOS_CENARIO.chama(), s, 24);
    // cada mapa tem o seu chão e o seu céu (só um aparece por vez)
    const chao = corredor(true), quadro = new THREE.PlaneGeometry(1, 1), pedra = corredor(); this.mundos = {};
    for (const id in MASMORRAS) this.mundos[id] = { chao: malha(pedra, matPedra(MASMORRAS[id])), ceu: malha(quadro, matCeu(MASMORRAS[id].ceu), -10) };
    for (const id in MUNDOS) this.mundos[id] = { chao: malha(chao, matChao(MUNDOS[id].chao)), ceu: malha(quadro, matCeu(MUNDOS[id].ceu), -10) };
    this.feixes = new Feixes(cena); this.chama.semSombra(); this.dir = new THREE.Vector3(...DIR); this.paraDir = this.dir.clone(); this.lente = false; // lente = a cena passa por lente.js?
    this.cor = new THREE.Color(); this.abre = 1;
    const luz = () => Object.fromEntries([...CORES.map((k) => [k, new THREE.Color()]), ...VALORES.map((k) => [k, 0])]);
    this.luz = luz(); this.para = luz(); this.muda = 0; // a luz de agora, para onde ela vai (o ato) e quanto falta
    this.trocar('catacumba');
  }

  trocar(id, ato = 1) {
    const t = (this.tema = TEMAS[id]); this.id = id; this.mundo = MUNDOS[id] || null;
    this.fim = t.fim || 60; this.abre = 0; // a neblina fecha e vai abrindo no mapa novo
    for (const k in this.mundos) this.mundos[k].chao.visible = this.mundos[k].ceu.visible = k === id;
    if (!this.mundo) {
      const u = this.mundos[id].chao.material.uniforms, m = MASMORRAS[id]; u.uPiso.value.set(t.piso); u.uParede.value.set(t.parede); u.uVeio.value.set(t.veio); u.uTapete.value.set(t.tapete || PRETO); u.uTapeteF.value = t.tapete ? 1 : 0;
      U.uVidroLuz.value.forEach((c, i) => c.set(m.vidro[i]).lerp(BRANCO, 0.25)); this.pedra = new THREE.Color(t.parede).multiplyScalar(1.5); // a pedra solta (pilar, ameia) tem a cor da parede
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
    const a = this.luz, p = this.para, u = this.mundos[this.id].ceu.material.uniforms;
    for (const k of CORES) a[k].lerp(p[k], q); for (const k of VALORES) a[k] += (p[k] - a[k]) * q;
    this.dir.lerp(this.paraDir, q).normalize(); U.uSolDir.value.copy(this.dir); U.uCeu.value.copy(this.mundo ? a.topo : a.amb).multiplyScalar(this.mundo ? 1 : 0.55); U.uCena.value.set(this.mundo ? 0 : 3.8, this.mundo && !this.tema.semCeu ? 0.42 * (1 - a.noite) : 0);
    this.neblina(); U.uAmb.value.copy(a.amb); U.uTocha.value.copy(a.tocha); U.uSol.value.copy(a.sol); U.uCobre.value = a.cobre;
    if (!this.mundo) this.mundos[this.id].chao.material.uniforms.uVeioF.value = a.veio; this.cor.copy(a.chama);
    u.uTopo.value.copy(a.topo); u.uNoite.value = a.noite; u.uEclipse.value = a.eclipse;
    document.documentElement.style.setProperty('--nevoa', `#${a.neblina.getHexString()}`);
  }

  neblina() { U.uNeblina.value.copy(this.luz.neblina).multiplyScalar(1 - 0.82 * U.uEscuro.value); corDoFundo(this.fundo); if (this.lente) this.fundo.convertLinearToSRGB(); } // no escuro dos chefões até a neblina apaga

  desenhar(dist, tempo, brilhos, dt = 0) {
    const rol = dist % VOLTA; U.uRol.value = rol;
    this.abre = Math.min(1, this.abre + dt * 0.8); U.uFim.value = this.fim * (0.16 + 0.84 * (1 - (1 - this.abre) ** 2));
    if (this.muda > 0) { this.muda -= dt; this.clarear(this.muda <= 0 ? 1 : 1 - Math.exp(-dt * 1.8)); }
    const f = this.tema.feixe ?? (this.mundo ? 0 : 0.5); this.feixes.desenhar(rol, f, this.mundo ? 11 : 5.2, this.mundo ? 4.2 : 2.7);
    this.neblina(); if (this.mundo) this.aberto(rol, tempo, brilhos); else this.masmorra(rol, tempo, brilhos);
    this.chama.envia(); for (const k in this.enf) this.enf[k].envia();
  }

  lote(k) { return (this.enf[k] ||= new Lote(this.cena, PECAS[k](), this.solido, 90)); }

  // enfeites soltos, sempre nos mesmos lugares do caminho: o formato da lista está em mundos/index.js
  lados(lista, rol, tempo, brilhos) {
    lista.forEach(([m, passo, x0, x1, e0, e1, chance, { lado = 0, reto = 0, olha = 0, gira = 0, y = 0, luz = null, alto = 1 } = {}], q) => {
      const l = this.lote(m);
      for (let k = Math.ceil((-this.fim - 2 - rol) / passo); k <= Math.floor((11 - rol) / passo); k++) for (const s of lado ? [lado] : [-1, 1]) {
        const i = ((k % 499) + 499) % 499 * 7 + q * 131 + s * 3; if (hash(i) > chance) continue;
        const a = hash(i + 0.37), b = hash(i + 0.71), x = s * (x0 + (x1 - x0) * a), z = k * passo + rol + (reto ? 0 : (b - 0.5) * passo * 0.6), e = e0 + (e1 - e0) * b; // reto = alinhado na beira da pista; olha = virado para a câmera
        l.poe(x, y, z, e, reto ? 0 : olha ? s * -0.35 : gira ? s * -gira : a * 6.283, tempo * 1.4 + i);
        if (luz) this.brilho(brilhos, luz, x, y + alto * e, z, 2.6 * e, 0.34 * (0.85 + 0.15 * Math.sin(tempo * 9 + i))); // clarão em volta do que acende
      }
    });
  }
  brilho(b, cor, x, y, z, tam, alfa) { const c = (this.cores[cor] ||= new THREE.Color(cor)), ap = 1 - 0.9 * U.uEscuro.value; b.poe(F.halo, x, y, z, tam, 0, 1, alfa * ap, c.r, c.g, c.b); }

  aberto(rol, tempo, brilhos) { this.lados(this.mundo.lados, rol, tempo, brilhos); this.mundo.clima(brilhos, tempo, rol); }

  masmorra(rol, tempo, brilhos) {
    const c = this.cor, m = MASMORRAS[this.id], { r, g, b } = this.pedra, ap = 1 - 0.94 * U.uEscuro.value, pilar = this.lote('pilar'), ameia = this.lote('ameia'); // ap: no escuro do chefão a chama quase morre
    for (let k = Math.ceil((FUNDO + 10 - rol) / PASSO_TOCHA); k <= Math.floor((PERTO - 2 - rol) / PASSO_TOCHA); k++) {
      const z = k * PASSO_TOCHA + rol, meio = z + PASSO_TOCHA / 2;
      for (const l of [-1, 1]) {
        const v = (0.9 + Math.sin(tempo * 13 + k * 3 + l) * 0.14) * (0.35 + 0.65 * ap), gira = l < 0 ? Math.PI / 2 : -Math.PI / 2; pilar.poe(l * 6.35, 0, z, 1, l < 0 ? 0 : Math.PI, 0, 0, 0, r, g, b);
        this.chama.poe(l * 5.48, 3.06, z, 1, 0, tempo * 9 + k, 0, 0, c.r * ap, c.g * ap, c.b * ap, v); brilhos.poe(F.bola, l * 5.45, 3.34, z, 2.5 * v, 0, 1, 0.36 * ap, c.r, c.g, c.b);
        for (let q = 0; q < 2; q++) { const p = (tempo * (1.5 + q * 0.4) + k * 0.37 + q * 0.5 + l) % 1; brilhos.poe(F.chama, l * 5.47 + Math.sin(tempo * 7 + q * 2 + k) * 0.05, 3.34 + p * 0.34, z + 0.05, 0.95 * (1 - p * 0.55), 0, 0.8, (1 - p) * 0.8 * ap, c.r, c.g * (0.9 - p * 0.3), c.b * 0.8); }
        for (let q = 0; q < 5; q++) if (hash(((k % 80) + 80) % 80 * 10 + q + l * 3) > 0.12) ameia.poe(l * (LARG + 0.58), ALT, z + 1.2 + q * 2.4, 1, 0, 0, 0, 0, r, g, b);
        const tipo = lanceDe(((k % 80) + 80) % 80, l), p = m.lances[tipo]; if (!p) continue;
        if (tipo === 2) this.lote('misula').poe(l * (LARG - p[2]), p[1], meio, 1, gira, 0, 0, 0, r, g, b);
        this.lote(p[0]).poe(l * (LARG - p[2]), p[1], meio, 1, gira, tempo * 1.1 + k + l); if (tipo === 2 && m.velas) this.brilho(brilhos, m.vidro[1], l * (LARG - 0.35), p[1] + m.velas - 0.7, meio, 3.4, 0.30 * (0.9 + 0.1 * Math.sin(tempo * 8 + k)));
      }
    }
    this.lados(m.lados, rol, tempo, brilhos); m.clima(brilhos, tempo, rol);
  }
}
