// As masmorras, um bloco por mapa. As cores ficam em temas.js, a pedra em pedra.js e as peças em enfeites_masmorra.js.
//   vidro  = três cores das janelas (e da luz que elas jogam no chão)
//   dentro = GLSL do que se vê dentro do arco. q2 = metros [ao longo da parede, altura], s = distância até a borda, janela, sorte.
//            Preenche c (cor), n (normal) e soma em e (luz própria); claro serve de rascunho
//   pele   = GLSL do que cobre a parede (musgo, neve, fuligem). q, y, g1, g2, da   canal = o que corre na canaleta do canto: q -> cc (cor), ce (luz)
//   ceu    = GLSL, igual ao dos mapas abertos. Na partida só aparece d.y entre -0.25 e 0.04
//   lances = o que vai em cada tipo de lance da parede: { tipo: [modelo, altura, quanto entra no corredor] }   velas = altura do brilho de vela, se tiver
//   lados  = enfeites soltos, igual ao dos mapas abertos (x além de 7 fica atrás do muro)   clima = o que voa no ar
import { F } from '../brilhos.js';
import { solto, hash, fr } from './acaso.js';

const { sin, cos } = Math;
const morcegos = (b, t, n, r, g, bl) => { for (let i = 0; i < n; i++) { const a = t * (0.35 + i * 0.04) + i * 1.3, w = 0.55 + 0.45 * Math.abs(sin(t * 9 + i)); b.poe(F.lua, sin(a) * (7 + i % 3 * 3), 6.4 + sin(a * 2.3 + i) * 1.2 + i % 2, -24 - cos(a) * 12 - i * 2.5, 0.95, 1.57 + sin(a) * 0.4, w, 0.9, r, g, bl); } };
const poeira = (b, t, rol, n, cor, tam = 0.2, sobe = 0.05) => { for (let i = 0; i < n; i++) { const [x, z] = solto(i, rol, 11.5, 40), p = fr(t * sobe * (0.6 + hash(i + 5)) + hash(i + 7)); b.poe(F.bola, x + sin(t * 0.6 + i) * 0.4, p * 5.5, z, tam * (0.5 + hash(i + 2)), 0, 1, sin(p * 3.14) * 0.8, ...cor); } };

export const MASMORRAS = {
  catacumba: {
    vidro: ['#ff2f7a', '#ffae3c', '#6a4aff'],
    dentro: /* glsl */`
      if (janela) { vec3 v = vitral(q2, sorte, claro); c = v * 0.25; e += v * (1.15 + 0.12 * sin(uTempo * 0.7 + sorte * 9.0)); n = normalize(vNor + vec3(0.0, ruido(q2 * 9.0) - 0.5, ruido(q2 * 9.0 + 5.0) - 0.5) * 0.3); gAspero = 0.25; gEspec = 0.4; }
      else e += uTocha * base * 0.9 * exp(-max(0.0, q2.y - 1.0) * 0.9) * (0.85 + 0.15 * sin(uTempo * 9.0 + k));`,
    pele: /* glsl */`
      float mofo = smoothstep(0.50, 0.72, ruido(m * vec2(0.55, 0.8) + 11.0) + 0.28 * smoothstep(1.4, 0.0, y) - 0.15 * g2.x); c = mix(c, vec3(0.10, 0.13, 0.07) * (0.7 + 0.8 * g2.x), mofo * 0.62);
      float esc = smoothstep(0.62, 0.9, ruido(vec2(m.x * 2.6, y * 0.32) + 3.0)) * smoothstep(5.0, 2.0, y); c *= 1.0 - 0.45 * esc;`,
    canal: `cc = vec3(0.05, 0.03, 0.05); float gr = smoothstep(0.30, 0.36, abs(fract(zf * 1.7) - 0.5)); cc = mix(cc, vec3(0.16, 0.13, 0.16), gr); gEspec = 0.35; gAspero = 0.4;`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; c = mix(uNeblina, uTopo, smoothstep(-0.30, 0.02, y));
      vec2 q = vec2(a * 2.2, y * 3.2); for (int i = 1; i < 3; i++) { vec2 u = q * (10.0 + float(i) * 9.0), k = floor(u); float r = h(k + float(i) * 17.0); vec2 f = fract(u) - 0.5 - (vec2(h(k + 2.0), h(k + 5.0)) - 0.5) * 0.6; c += S(0.9, 0.85, 1.0) * step(0.80, r) * smoothstep(0.12, 0.0, length(f)) * smoothstep(-0.16, 0.0, y) * (0.6 + 0.4 * sin(uTempo * 2.0 + r * 60.0)); }
      vec2 l = vec2(a + 0.16, y + 0.045); float m = length(l); c += S(1.0, 0.62, 0.72) * (0.55 * exp(-m * 11.0)); c = mix(c, S(1.0, 0.90, 0.80) * (1.15 - 0.35 * ruido(l * 50.0 + 3.0) - 0.15 * ruido(l * 130.0)), smoothstep(0.072, 0.068, m));
      float nv = ruido(vec2(a * 5.0 + uTempo * 0.03, y * 22.0)) * 0.6 + ruido(vec2(a * 13.0 - uTempo * 0.05, y * 44.0)) * 0.4; c = mix(c, mix(uNeblina * 2.2, S(0.62, 0.34, 0.50), exp(-m * 5.0)), smoothstep(0.46, 0.80, nv) * smoothstep(0.03, -0.05, y) * smoothstep(-0.26, -0.14, y) * 0.8);
      // lá no fim, a catedral onde mora o chefão
      vec2 p = vec2(abs(a), y + 0.235); float cat = min(max(p.x - 0.056, p.y - 0.060), max(p.x - 0.030, p.y - 0.085 + p.x * 1.4)); cat = min(cat, max(abs(p.x - 0.048) - 0.0115, p.y - 0.105)); cat = min(cat, max(abs(p.x - 0.048) - (0.150 - p.y) * 0.26, 0.105 - p.y)); cat = min(cat, max(p.x - (0.185 - p.y) * 0.115, 0.07 - p.y)); cat = min(cat, max(abs(p.x - 0.066) - (0.07 - p.y) * 0.12, p.y - 0.07));
      c += S(0.9, 0.30, 0.42) * 0.35 * exp(-max(0.0, cat) * 26.0); c = mix(c, uNeblina * 0.9, smoothstep(0.0012, -0.0012, cat));
      float ro = length(p - vec2(0.0, 0.052)), ja = min(max(abs(p.x - 0.048) - 0.0036, abs(p.y - 0.085) - 0.011), max(abs(p.x - 0.017) - 0.0030, abs(p.y - 0.018) - 0.014)); ja = min(ja, max(p.x - 0.0075, p.y - 0.024 + p.x)); float ac = smoothstep(0.0012, -0.0006, ja) + smoothstep(0.0115, 0.0100, ro) * (0.45 + 0.55 * step(0.25, abs(fract(atan(p.y - 0.052, a) * 1.2732) - 0.5)));
      c += S(1.0, 0.50, 0.16) * ac * (1.15 + 0.15 * sin(uTempo * 2.1)) + S(1.0, 0.36, 0.20) * 0.20 * exp(-ro * 34.0);`,
    lances: { 1: ['bandeira_catacumba', 0, 0.02], 4: ['corrente', 0, 0], 2: ['estatua', 0.95, 0.36] }, velas: 1.5,
    lados: [['ossada', 7.3, 4.95, 5.25, 0.7, 1.05, 0.55], ['velas', 8.9, 5.0, 5.25, 0.9, 1.3, 0.6, { luz: '#ffb050', alto: 0.9 }], ['caixao', 23, 4.75, 4.85, 0.72, 0.8, 0.8, { gira: 0.25 }], ['torre', 21, 13, 21, 0.75, 1.15, 0.85, { y: -4 }], ['arvore', 13, 9.2, 12, 0.8, 1.15, 0.8, { y: 0.2 }]],
    clima(b, t, rol) { poeira(b, t, rol, 26, [1, 0.72, 0.45], 0.16, 0.05); morcegos(b, t, 7, 0.24, 0.10, 0.22); },
  },
  cogumelos: {
    vidro: ['#2fffc0', '#8aff5a', '#3ab0ff'],
    dentro: /* glsl */`
      vec2 w = q2 * 1.5 + 0.25 * sin(q2.yx * 3.0 + sorte * 6.0), i = floor(w), f = fract(w); float d1 = 9.0, d2 = 9.0; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 o = vec2(float(a), float(b)), p = o + vec2(h(i + o), h(i + o + 31.0)) * 0.8 + 0.1 - f; float l = dot(p, p); if (l < d1) { d2 = d1; d1 = l; } else if (l < d2) d2 = l; }
      float par = smoothstep(0.02, 0.22, sqrt(d2) - sqrt(d1)), pul = 0.7 + 0.3 * sin(uTempo * 1.4 + d1 * 6.0 + sorte * 20.0); // colmeia viva: paredes escuras e miolo aceso
      c = mix(vec3(0.05, 0.07, 0.05), vec3(0.10, 0.30, 0.22), par); e += mix(uVidro[0], uVidro[1], h(i + sorte)) * par * pul * (janela ? 0.75 : 0.22) * (1.0 - 0.6 * smoothstep(0.0, 0.5, sqrt(d1)));`,
    pele: /* glsl */`
      float mus = smoothstep(0.42, 0.62, ruido(m * 0.6 + 4.0) * 0.7 + g1.x * 0.2 + 0.32 * smoothstep(1.8, 0.0, y) + 0.30 * smoothstep(3.6, 5.6, y)); c = mix(c, mix(vec3(0.03, 0.10, 0.035), vec3(0.12, 0.26, 0.06), g2.x), mus * 0.85); g += g2.yz * 0.25 * mus; veio *= 1.0 - mus;
      vec2 pt = m * 2.3, pi = floor(pt); float ps = h(pi + 13.0); e += uVidro[0] * step(0.86, ps) * smoothstep(0.16, 0.02, length(fract(pt) - 0.5 - (vec2(h(pi), h(pi + 5.0)) - 0.5) * 0.6)) * (0.35 + 0.35 * sin(uTempo * 1.7 + ps * 70.0)) * perto; // esporos presos na pedra`,
    canal: `float w = ruido(q * vec2(2.0, 1.2) + vec2(0.0, uTempo * 0.6)) * 0.6 + ruido(q * vec2(5.0, 3.0) - vec2(0.0, uTempo * 0.9)) * 0.4; cc = vec3(0.02, 0.10, 0.09); ce = S(0.16, 0.95, 0.70) * (0.10 + 0.55 * smoothstep(0.52, 0.80, w)); gEspec = 0.6; gAspero = 0.15;`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; c = mix(uNeblina, uTopo, smoothstep(-0.28, 0.03, y)); c += S(0.10, 0.75, 0.60) * 0.22 * exp(-abs(y + 0.17) * 16.0);
      for (int i = 0; i < 3; i++) { float fi = float(i), x = a * (9.0 - fi * 2.0) + fi * 7.0, k = floor(x), f = fract(x) - 0.5, t = 0.02 + 0.09 * h(vec2(k, fi)); float bico = 0.05 - t * (1.0 - abs(f) * 2.1) - fi * 0.018; c = mix(c, uNeblina * (0.45 + fi * 0.5), smoothstep(0.004, -0.004, bico - y) * (1.0 - fi * 0.12)); } // estalactites no teto da caverna
      vec2 q = vec2(a * 16.0, y * 24.0), k = floor(q); float r = h(k + 3.0); c += S(0.3, 1.0, 0.75) * step(0.80, r) * smoothstep(0.20, 0.0, length(fract(q) - 0.5)) * (0.5 + 0.5 * sin(uTempo * 1.3 + r * 50.0)) * 0.9;
      // lá no fim, o rei dos cogumelos
      vec2 p = vec2(abs(a), y + 0.235); float ch = length((p - vec2(0.0, 0.080)) * vec2(1.0, p.y > 0.080 ? 1.35 : 5.0)) - 0.070, pe = max(p.x - 0.017 - 0.010 * smoothstep(0.05, 0.0, p.y), p.y - 0.085); vec3 lu = S(0.20, 1.0, 0.75);
      c += lu * 0.40 * exp(-max(0.0, min(ch, pe)) * 24.0); c = mix(c, uNeblina * 1.5 + lu * 0.05, smoothstep(0.0015, -0.0015, pe)); c = mix(c, mix(S(0.03, 0.22, 0.20), S(0.10, 0.62, 0.50), smoothstep(0.08, 0.135, p.y)), smoothstep(0.0015, -0.0015, ch)); c += lu * smoothstep(0.004, 0.0, abs(p.y - 0.076)) * step(ch, 0.0) * 1.1;
      vec2 bo = vec2(a + 0.5 + 0.5 * floor(p.y * 72.0) / 72.0, p.y) * 72.0, bi = floor(bo); c += mix(lu, S(1.0, 0.45, 0.80), step(0.6, h(bi + 3.0))) * smoothstep(0.42, 0.30, length(fract(bo) - 0.5 + (h(bi) - 0.5) * 0.3) + 0.25 * h(bi + 7.0)) * step(ch, -0.005) * step(0.084, p.y) * 0.9;`,
    lances: { 1: ['orelhas', 0, 0], 4: ['orelhas', 0, 0], 2: ['brotos', 0.95, 0.3] },
    lados: [['cogumelo', 5.3, 4.9, 5.3, 0.6, 1.15, 0.8, { luz: '#46e8c0', alto: 0.9 }], ['estalagmite', 14, 5.1, 5.3, 0.45, 0.65, 0.7], ['samambaia', 6.1, 4.9, 5.3, 0.55, 0.85, 0.7], ['cogumelao', 12, 11, 20, 0.7, 1.35, 0.9, { y: -2 }], ['estalagmite', 9, 8.6, 13, 1.6, 2.8, 0.8, { y: -0.5 }]],
    clima(b, t, rol) { poeira(b, t, rol, 44, [0.4, 1, 0.75], 0.2, 0.06); for (let i = 0; i < 9; i++) { const [x, z] = solto(i + 70, rol, 10, 34), a = t * (0.5 + hash(i) * 0.4) + i * 2; b.poe(F.brilho, x + sin(a) * 1.1, 1.8 + sin(a * 1.7) * 1.1, z + cos(a) * 0.8, 0.7 * (0.6 + 0.4 * sin(t * 4 + i)), 0, 1, 1, 0.85, 1, 0.4); } },
  },
  ruinas: {
    vidro: ['#3cf0d0', '#7ce0ff', '#ffe08a'],
    dentro: /* glsl */`
      if (janela) { // painel entalhado: um sol de pedra e fileiras de sinais acesos
        vec2 r = q2 - vec2(0.0, 3.3); float d = length(r), a = atan(r.y, r.x), t = 9.0; t = min(abs(d - 0.30), abs(d - 0.92)); float raio = abs(fract(a * 1.9099) - 0.5) * d * 0.52; if (d > 0.38 && d < 0.84) t = min(t, raio); if (d < 0.30) t = min(t, min(length(vec2(abs(r.x) - 0.11, r.y - 0.05)) - 0.035, max(abs(r.y + 0.11) - 0.012, abs(r.x) - 0.12)));
        if (d > 1.02 && q2.y < 2.6) { vec2 u = vec2(q2.x + 1.6, q2.y - 0.95) / vec2(0.4, 0.42), i = floor(u), f = fract(u) - 0.5; float p = h(i + sorte * 40.0); f *= p < 0.5 ? 1.0 : -1.0; if (h(i + 9.0) < 0.5) f = f.yx; t = min(max(abs(f.x + 0.12) - 0.02, abs(f.y) - 0.30), max(abs(f.y - (p - 0.5) * 0.4) - 0.03, abs(f.x - 0.04) - 0.20)); t = min(t, abs(length(f - vec2(0.12, -0.16)) - 0.09)) * 0.4; }
        float ac = smoothstep(0.045, 0.010, t), on = 0.5 + 0.5 * sin(uTempo * 1.1 - d * 3.0 + sorte * 6.0); c = base * (0.75 + 0.3 * g1.x) * (1.0 - 0.5 * smoothstep(0.10, 0.03, t)); e += uVidro[0] * (ac * (0.55 + 0.9 * on) + 0.16 * exp(-max(0.0, t) * 9.0) * on); }
      else e += uVidro[0] * base * 0.8 * exp(-max(0.0, q2.y - 1.0) * 0.8);`,
    pele: /* glsl */`
      float mus = smoothstep(0.40, 0.66, ruido(m * 0.5 + 7.0) * 0.75 + g1.x * 0.25 + 0.40 * smoothstep(3.0, 5.6, y) + 0.25 * smoothstep(1.2, 0.0, y)); c = mix(c, mix(vec3(0.05, 0.10, 0.03), vec3(0.20, 0.30, 0.09), g2.x), mus * 0.8); g += g2.yz * 0.22 * mus; veio *= 1.0 - 0.7 * mus;`,
    chao: `float mus = smoothstep(0.55, 0.75, ruido(m * 0.45 + 3.0) + 0.2 * junta) * (1.0 - agua); c = mix(c, vec3(0.10, 0.17, 0.05) * (0.6 + 0.9 * g2.x), mus * 0.7); veio *= 1.0 - mus;`,
    canal: `float w = ruido(q * vec2(1.6, 1.0) + vec2(0.0, uTempo * 0.9)) * 0.6 + ruido(q * vec2(5.0, 2.6) + vec2(0.0, uTempo * 1.4)) * 0.4; cc = vec3(0.04, 0.16, 0.17); ce = S(0.30, 0.95, 0.95) * (0.05 + 0.40 * smoothstep(0.58, 0.82, w)); gEspec = 0.75; gAspero = 0.12;`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; c = mix(uNeblina * 1.6, uTopo, smoothstep(-0.26, 0.02, y));
      vec2 q = vec2(a * 2.2, y * 3.2); for (int i = 1; i < 4; i++) { vec2 u = q * (9.0 + float(i) * 8.0), k = floor(u); float r = h(k + float(i) * 17.0); vec2 f = fract(u) - 0.5 - (vec2(h(k + 2.0), h(k + 5.0)) - 0.5) * 0.6; c += S(0.8, 0.95, 1.0) * step(0.76, r) * smoothstep(0.12, 0.0, length(f)) * smoothstep(-0.20, -0.02, y) * (0.6 + 0.4 * sin(uTempo * 2.0 + r * 60.0)); }
      vec2 l = vec2(a - 0.18, y + 0.03); float m = length(l); c += S(0.55, 0.85, 1.0) * 0.5 * exp(-m * 12.0); c = mix(c, S(0.92, 0.97, 1.0) * (1.05 - 0.25 * ruido(l * 60.0)), smoothstep(0.046, 0.043, m) * smoothstep(0.036, 0.040, length(l - vec2(0.022, 0.012))));
      float dg = floor(max(0.0, abs(a) - 0.012) * 90.0) / 90.0, pir = -0.115 - dg * 1.0, dp = y - pir; c += S(0.3, 1.0, 0.85) * 0.22 * exp(-max(0.0, dp) * 26.0); c = mix(c, mix(uNeblina * 2.2, S(0.10, 0.30, 0.32), 0.5 + 0.5 * step(0.5, fract((dp + 0.002) * -45.0))) * (1.0 + 0.6 * step(abs(a), 0.010)), smoothstep(0.002, -0.002, dp)); // no fim do corredor, a pirâmide do chefão, com o topo aceso
      c += S(0.3, 1.0, 0.85) * (1.1 * smoothstep(0.0022, 0.0, abs(dp + 0.003)) * step(abs(a), 0.13) + smoothstep(0.0045, 0.0025, abs(a)) * step(y, -0.125) * step(0.35, fract(y * 90.0)) * 0.5 + 0.9 * exp(-length(vec2(a, y + 0.107)) * 55.0) + 0.25 * smoothstep(0.012, 0.0, abs(a)) * step(-0.10, y) * smoothstep(0.03, -0.10, y));
      float mata = -0.215 + 0.035 * ruido(vec2(a * 14.0, 2.0)) + 0.014 * ruido(vec2(a * 60.0, 5.0)); c = mix(c, uNeblina * 0.55, smoothstep(0.004, -0.004, y - mata));`,
    lances: { 1: ['trepadeira', 0, 0], 4: ['trepadeira', 0, 0], 2: ['guardiao', 0.95, 0.34] },
    lados: [['samambaia', 4.1, 4.85, 5.3, 0.6, 1.05, 0.75], ['obelisco', 19, 5.0, 5.15, 0.62, 0.72, 0.8, { luz: '#3cf0d0', alto: 1.4 }], ['runa', 11, 5.0, 5.2, 0.6, 0.85, 0.6, { gira: 0.4 }], ['arvorona', 10, 10.5, 20, 0.85, 1.4, 0.9, { y: -2 }], ['samambaia', 5.3, 8, 11, 2.2, 3.2, 0.8, { y: 2.6 }]],
    clima(b, t, rol) { poeira(b, t, rol, 22, [0.55, 1, 0.9], 0.15, 0.05); for (let i = 0; i < 14; i++) { const [x, z] = solto(i + 60, rol, 11, 38), a = t * (0.4 + hash(i) * 0.5) + i * 2.1; b.poe(F.bola, x + sin(a) * 1.3, 1.6 + sin(a * 1.6 + i) * 1.2, z + cos(a * 0.8), 0.28, 0, 1, 0.3 + 0.7 * Math.max(0, sin(t * 1.6 + i * 1.9)), 0.8, 1, 0.35); } for (let i = 0; i < 8; i++) { const [x, z] = solto(i + 90, rol, 12, 36), p = fr(t * 0.1 + hash(i)); b.poe(F.pena, x + sin(t + i * 2) * 0.8, 6 - p * 6, z, 0.34, sin(t * 1.5 + i) * 1.2, 1, 0.8, 0.35, 0.6, 0.2); } },
  },
  cripta: {
    vidro: ['#7cd8ff', '#e4f8ff', '#8a9cff'],
    dentro: /* glsl */`
      if (janela) { vec3 v = vitral(q2, sorte, claro); float ge = smoothstep(0.55, 0.0, s) + 0.55 * smoothstep(0.55, 0.85, ruido(q2 * 3.0 + sorte * 9.0)); v = mix(v, S(0.80, 0.94, 1.0) * (0.45 + 0.5 * ruido(q2 * 11.0)), clamp(ge, 0.0, 1.0) * 0.75); c = v * 0.3; e += v * (0.85 + 0.15 * sin(uTempo * 0.6 + sorte * 9.0)); gAspero = 0.18; gEspec = 0.55; }
      else e += uVidro[0] * base * 0.75 * exp(-max(0.0, q2.y - 1.0) * 0.7);`,
    pele: /* glsl */`
      float neve = smoothstep(0.55, 0.75, g1.x * 0.45 + 0.55 * smoothstep(0.95, 0.0, y + 0.25 * ruido(vec2(m.x * 0.9, 1.0)))) + smoothstep(5.36, 5.42, y) + smoothstep(0.70, 0.74, y) * smoothstep(0.88, 0.80, y); float pg = 4.86 - 0.62 * pow(ruido(vec2(m.x * 3.4, 3.0)), 2.2); float gel = smoothstep(pg - 0.02, pg + 0.04, y) * smoothstep(5.0, 4.8, y);
      c = mix(c, vec3(0.80, 0.90, 1.0) * (0.75 + 0.25 * g2.x), clamp(neve, 0.0, 1.0) * 0.92); c = mix(c, vec3(0.42, 0.68, 0.88), gel * 0.85); e += vec3(0.10, 0.22, 0.32) * gel; gEspec = mix(gEspec, 0.6, gel); gAspero = mix(gAspero, 0.2, gel); g *= 1.0 - 0.7 * clamp(neve + gel, 0.0, 1.0); veio *= 1.0 - clamp(neve, 0.0, 1.0);
      float ris = smoothstep(0.035, 0.0, abs(ruido(m * 1.6 + 5.0) - 0.5)) * 0.25; c = mix(c, vec3(0.7, 0.88, 1.0), ris * perto);`,
    chao: `float ng = smoothstep(4.2, 5.0, ax + (g1.x - 0.5) * 1.2) * (1.0 - agua); c = mix(c, vec3(0.80, 0.90, 1.0) * (0.72 + 0.3 * g1.x), ng * 0.92); veio *= 1.0 - ng; g = mix(g, g1.yz * 0.3, ng); gEspec = mix(gEspec, 0.45, 0.6 * (1.0 - ng)); gAspero = mix(gAspero, 0.32, 0.6 * (1.0 - ng));`,
    canal: `float w = ruido(q * vec2(1.0, 0.7)); cc = mix(vec3(0.16, 0.40, 0.62), vec3(0.55, 0.80, 0.95), w); ce = S(0.35, 0.75, 1.0) * 0.10 + vec3(0.6, 0.85, 1.0) * 0.4 * smoothstep(0.03, 0.0, abs(ruido(q * vec2(1.4, 1.1) + 7.0) - 0.5)); gEspec = 0.8; gAspero = 0.12;`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; c = mix(uNeblina * 1.3, uTopo, smoothstep(-0.26, 0.02, y));
      vec2 q = vec2(a * 2.2, y * 3.2); for (int i = 1; i < 4; i++) { vec2 u = q * (9.0 + float(i) * 8.0), k = floor(u); float r = h(k + float(i) * 17.0); vec2 f = fract(u) - 0.5 - (vec2(h(k + 2.0), h(k + 5.0)) - 0.5) * 0.6; c += S(0.85, 0.95, 1.0) * step(0.76, r) * smoothstep(0.12, 0.0, length(f)) * smoothstep(-0.18, 0.0, y) * (0.6 + 0.4 * sin(uTempo * 2.0 + r * 60.0)); }
      for (int i = 0; i < 3; i++) { float fi = float(i), o = -0.10 + fi * 0.045 + 0.030 * sin(a * (5.0 + fi) + uTempo * 0.22 + fi * 2.0) + 0.012 * sin(a * 17.0 - uTempo * 0.5), v = y - o; float cort = exp(-max(0.0, v) * 17.0) * smoothstep(-0.012, 0.004, v) * (0.45 + 0.55 * ruido(vec2(a * 34.0 + fi * 9.0, uTempo * 0.35))); c += mix(S(0.25, 1.0, 0.70), S(0.60, 0.40, 1.0), clamp(v * 8.0 + fi * 0.25, 0.0, 1.0)) * cort * 0.75; } // aurora
      float se = -0.150 + 0.07 * abs(fract(a * 2.3 + 0.2) - 0.5) + 0.035 * abs(fract(a * 6.1) - 0.5) + 0.010 * ruido(vec2(a * 50.0, 1.0)); vec3 mt = mix(uNeblina * 1.1, S(0.72, 0.85, 1.0) * 0.55, smoothstep(se - 0.035, se, y) * step(0.45, ruido(vec2(a * 60.0, y * 120.0)))); c = mix(c, mt, smoothstep(0.003, -0.003, y - se));
      // lá no fim, o palácio de gelo
      vec2 p = vec2(abs(a), y + 0.235); float pa = 1.0; for (int i = 0; i < 5; i++) { float fi = float(i), x = fi * 0.0165, al = 0.150 - fi * 0.022 + 0.018 * mod(fi, 2.0); pa = min(pa, max(abs(p.x - x) - min(0.0085, (al - p.y) * 0.17), -p.y)); }
      c += S(0.45, 0.85, 1.0) * 0.38 * exp(-max(0.0, pa) * 26.0); vec3 ge = mix(S(0.05, 0.14, 0.34), S(0.45, 0.80, 1.0), smoothstep(0.0, 0.15, p.y) * (0.45 + 0.55 * step(0.0, sin(a * 420.0)))); c = mix(c, ge, smoothstep(0.0012, -0.0012, pa)); c += S(0.7, 0.95, 1.0) * smoothstep(0.0035, 0.0015, max(abs(p.x - 0.0165) - 0.001, abs(p.y - 0.062) - 0.010)) * 0.9 + S(0.6, 0.9, 1.0) * smoothstep(0.0012, -0.0008, max(p.x - 0.006, p.y - 0.030 + p.x * 1.6)) * 0.9;`,
    lances: { 1: ['bandeira_cripta', 0, 0.02], 4: ['corrente', 0, 0], 2: ['estatua', 0.95, 0.36] }, velas: 1.5,
    lados: [['gelo', 5.6, 4.95, 5.3, 0.55, 0.95, 0.8, { luz: '#7cd8ff', alto: 0.7 }], ['lapide', 9.4, 4.85, 5.0, 0.62, 0.8, 0.75, { gira: 0.45 }], ['velas', 14.2, 4.95, 5.2, 0.85, 1.1, 0.7, { luz: '#9ad4ff', alto: 0.9 }], ['espinho', 11, 10, 19, 0.85, 1.5, 0.9, { y: -2.5 }], ['torre', 34, 14, 20, 0.8, 1.1, 0.9, { y: -4 }]],
    clima(b, t, rol) { for (let i = 0; i < 46; i++) { const [x, z] = solto(i, rol, 18, 40), p = fr(t * (0.09 + hash(i + 3) * 0.06) + hash(i + 7)); b.poe(i % 3 ? F.bola : F.floco, x + sin(t * 0.9 + i) * 0.7, 8 - p * 8, z, i % 3 ? 0.13 + hash(i) * 0.12 : 0.34, t + i, 1, 0.85, 0.85, 0.95, 1); } },
  },
  fornalha: {
    vidro: ['#ff6a1c', '#ffc04a', '#ff2f1c'],
    dentro: /* glsl */`
      if (janela) { // boca do forno: fogo subindo atrás das grades
        float f1 = ruido(vec2(q2.x * 2.2 + sorte * 9.0, q2.y * 1.4 - uTempo * 1.7)), f2 = ruido(vec2(q2.x * 5.0 - sorte * 7.0, q2.y * 3.0 - uTempo * 3.1)), fg = f1 * 0.65 + f2 * 0.35 + 0.48 - (q2.y - 0.95) * 0.20; vec3 fo = mix(S(0.75, 0.10, 0.02), S(1.0, 0.45, 0.06), smoothstep(0.45, 0.72, fg)); fo = mix(fo, S(1.0, 0.88, 0.42), smoothstep(0.74, 0.98, fg));
        float gr = min(abs(fract(q2.x / 0.52) - 0.5) * 0.52, abs(fract((q2.y - 0.95) / 0.95) - 0.5) * 0.95), fe = smoothstep(0.070, 0.045, gr); c = mix(vec3(0.02), vec3(0.09, 0.06, 0.07) * (1.0 + smoothstep(0.03, 0.0, gr)), fe); e += fo * smoothstep(0.30, 0.55, fg) * 1.7 * (1.0 - fe) + fo * 0.16 * fe; }
      else e += uVidro[0] * base * 1.6 * exp(-max(0.0, q2.y - 0.95) * 0.75) * (0.85 + 0.15 * sin(uTempo * 7.0));`,
    pele: /* glsl */`
      float ful = smoothstep(1.6, 0.2, abs(q.x) - 0.6) * smoothstep(3.0, 5.0, y) + 0.6 * smoothstep(0.55, 0.85, ruido(vec2(m.x * 0.9, y * 0.35) + 2.0)); c *= 1.0 - 0.62 * clamp(ful, 0.0, 1.0); e += S(1.0, 0.30, 0.05) * 0.20 * exp(-y * 2.2) * (0.8 + 0.2 * sin(uTempo * 1.7 + zf * 0.5)); // fuligem, e o clarão da canaleta de lava`,
    chao: `e += S(1.0, 0.30, 0.05) * 0.16 * smoothstep(3.6, 5.0, ax);`,
    canal: `vec2 u = q * vec2(1.0, 0.75) + vec2(0.0, uTempo * 0.45); float w = ruido(u * 1.6) * 0.6 + ruido(u * 4.2 + uTempo * 0.2) * 0.4, cr = smoothstep(0.50, 0.62, w); cc = vec3(0.05, 0.02, 0.02); ce = mix(S(1.0, 0.62, 0.16), S(0.80, 0.16, 0.02), smoothstep(0.30, 0.52, w)) * (1.0 - cr) * 1.5 + S(0.7, 0.1, 0.02) * 0.12;`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; c = mix(uNeblina * 1.9, uTopo, smoothstep(-0.25, 0.03, y));
      float fu = ruido(vec2(a * 6.0 + uTempo * 0.05, y * 14.0 - uTempo * 0.06)) * 0.6 + ruido(vec2(a * 15.0, y * 30.0 - uTempo * 0.12)) * 0.4; c = mix(c, S(0.62, 0.16, 0.08), smoothstep(0.45, 0.85, fu) * 0.65);
      float vx = a, vu = -0.118 - max(0.0, abs(vx) - 0.022) * 0.85 - 0.010 * ruido(vec2(a * 40.0, 3.0)), dt = y - vu; c += S(1.0, 0.45, 0.10) * (0.9 * exp(-length(vec2(vx, (y + 0.105) * 0.7)) * 14.0)); vec3 mt = mix(uNeblina * 1.3, S(0.30, 0.09, 0.05), smoothstep(0.10, 0.0, vu - y) * 0.7); float rio = min(abs(vx + 0.006 * sin(y * 90.0) + 0.012 + (vu - y) * 0.25), abs(vx - 0.012 - (vu - y) * 0.35 - 0.005 * sin(y * 120.0))); mt += S(1.0, 0.42, 0.06) * 1.5 * smoothstep(0.007, 0.001, rio) * smoothstep(-0.27, -0.13, y); c = mix(c, mt, smoothstep(0.003, -0.003, dt)); // vulcão
      float se = -0.215 + 0.05 * abs(fract(a * 4.0) - 0.5) + 0.012 * ruido(vec2(a * 60.0, 1.0)); c = mix(c, uNeblina * 0.5, smoothstep(0.003, -0.003, y - se));`,
    lances: { 1: ['bandeira_fornalha', 0, 0.02], 4: ['corrente', 0, 0], 2: ['bocarra', 0.95, 0.12] }, velas: 1.6,
    lados: [['brasa', 5.4, 4.9, 5.25, 0.55, 0.95, 0.75, { luz: '#ff7a24', alto: 0.6 }], ['bigorna', 17, 4.85, 5.0, 0.95, 1.1, 0.75, { luz: '#ff9a34', alto: 1.1 }], ['rochedo', 10, 10, 19, 0.75, 1.3, 0.9, { y: -2.5 }], ['chamine', 31, 11, 14, 0.8, 1.05, 0.9, { y: -2 }]],
    clima(b, t, rol) { for (let i = 0; i < 48; i++) { const [x, z] = solto(i, rol, 13, 40), p = fr(t * (0.16 + hash(i + 3) * 0.14) + hash(i + 7)); b.poe(F.bola, x + sin(t * 1.5 + i) * 0.5 + p * 0.8, p * 7, z, (0.1 + hash(i) * 0.16) * (1 - p * 0.6), 0, 1, 1 - p, 1, 0.45 + hash(i + 1) * 0.3, 0.12); } for (let i = 0; i < 12; i++) { const [x, z] = solto(i + 80, rol, 13, 38), p = fr(t * 0.07 + hash(i)); b.poe(F.osso, x + sin(t + i) * 0.6, 7 - p * 7, z, 0.13, t * 0.8 + i, 1, 0.7, 0.32, 0.26, 0.26); } },
  },
};
