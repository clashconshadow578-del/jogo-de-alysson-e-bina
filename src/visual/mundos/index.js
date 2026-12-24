// Mapas abertos, um bloco por mapa. Para criar outro: um id novo aqui, as cores em temas.js e a fase em conteudo/fases.js.
//   chao  = GLSL. p = posição na pista (x, z que rola). Preenche c (cor), n (normal), e (luz própria); "discard" abre um buraco.
//   ceu   = GLSL. d = para onde se olha, c já vem com o degradê. Na partida só aparece d.y entre -0.25 e 0.05: é ali que vai o desenho.
//   lados = enfeites: [modelo, de quantos em quantos metros, x mínimo, x máximo, tamanho mínimo, tamanho máximo, chance, op]
//   clima = desenha o que voa no ar. hash(i) devolve sempre o mesmo número de 0 a 1.
import { F } from '../brilhos.js';
import { fr, hash, solto } from './acaso.js';

const { sin, cos } = Math;
export const MUNDOS = {
  praia: {
    chao: /* glsl */`
      float g = ruido(p * vec2(1.1, 3.2) + ruido(p * 0.6) * 2.0), ax = abs(p.x);
      c = S(0.97, 0.84, 0.62) * (0.84 + 0.22 * g);
      c *= 1.0 - 0.10 * step(0.72, ruido(p * 21.0)) * perto;
      float pista = smoothstep(5.75, 5.3, ax);
      c = mix(c, S(0.90, 0.74, 0.52) * (0.9 + 0.16 * ruido(p * vec2(3.0, 0.5))), pista);
      vec2 u = vec2(ax - 1.1, fract(p.y / 1.5 + step(0.0, p.x) * 0.5) - 0.5); c *= 1.0 - 0.16 * smoothstep(0.34, 0.26, length(u * vec2(1.7, 1.0))) * perto; // pegadas
      c = mix(c, S(0.42, 0.66, 0.30) * (0.8 + 0.4 * ruido(p * vec2(7.0, 2.0))), smoothstep(-12.0, -14.5, p.x + ruido(p * 0.35) * 3.5));
      float mar = p.x - 10.0 - sin(p.y * 0.16) * 1.3 - sin(uTempo * 0.8) * 1.1 - ruido(p * 0.8 + uTempo * 0.2);
      float molhada = smoothstep(-2.4, -0.2, mar); c *= mix(1.0, 0.62, molhada); asp = mix(0.88, 0.24, molhada); esp = mix(0.08, 0.45, molhada); n = relevo(n, (ruido(p * vec2(2.2, 6.0)) * 0.05 + ruido(p * 9.0) * 0.012) * perto, 1.0 - molhada);
      if (mar > 0.0) {
        c = mix(S(0.56, 0.92, 0.86), S(0.08, 0.60, 0.78), smoothstep(0.0, 9.0, mar));
        float w = sin(mar * 1.15 - uTempo * 1.3 + ruido(p * 0.5) * 4.0); c += 0.5 * smoothstep(0.86, 1.0, w) + 0.9 * smoothstep(0.9, 0.0, mar) * smoothstep(0.25, 0.6, ruido(p * 2.2 - uTempo * 0.4));
        e += smoothstep(0.80, 0.86, ruido(p * 3.0 + uTempo * 0.7)) * 0.6; asp = 0.13; esp = 0.7; n = normalize(vec3((ruido(p * 1.3 + uTempo * 0.6) - 0.5) * 0.35, 1.0, (ruido(p * 1.3 - uTempo * 0.5 + 9.0) - 0.5) * 0.35));
      }`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; vec2 l = vec2(a + 0.20, y + 0.055); float m = length(l); c += S(1.0, 0.82, 0.45) * (0.85 * exp(-m * 13.0)); c = mix(c, S(1.0, 0.97, 0.80) * 1.25, smoothstep(0.034, 0.030, m));
      vec2 n1 = cumulo(a + uTempo * 0.0015, y, -0.155, 0.150, 5.0, 3.0), n2 = cumulo(a + uTempo * 0.003, y, -0.185, 0.085, 9.0, 8.0); c = mix(c, mix(S(0.62, 0.74, 0.90), S(1.0, 0.98, 0.94), n1.y), n1.x * 0.92); c = mix(c, mix(S(0.72, 0.80, 0.90), S(1.0, 0.95, 0.88), n2.y), n2.x * 0.9);
      // lá no fim, a ilha da caveira, com um farol
      vec2 p = vec2(abs(a), y + 0.215); float cx = min(length((p - vec2(0.0, 0.078)) * vec2(1.0, 1.12)) - 0.046, max(p.x - 0.029 + 0.10 * (0.05 - p.y), abs(p.y - 0.028) - 0.028)), pe = p.y - 0.040 * smoothstep(0.17, 0.02, p.x) - 0.010 * ruido(vec2(a * 60.0, 1.0)), rocha = min(cx, pe);
      float osso = ruido(vec2(a * 50.0, y * 50.0)); vec3 rc = mix(uNeblina, mix(S(0.42, 0.38, 0.36), S(0.80, 0.70, 0.56), osso * 0.6 + 0.5 * smoothstep(0.03, 0.12, p.y)), 0.72); c = mix(c, rc, smoothstep(0.0015, -0.0015, rocha));
      float buraco = min(length((p - vec2(0.0185, 0.074)) * vec2(1.0, 0.85)) - 0.0125, max(p.x - 0.004, abs(p.y - 0.056) - 0.006 + p.x)); buraco = min(buraco, max(abs(p.y - 0.030) - 0.0085, abs(fract(a * 85.0) - 0.5) * 0.024 - 0.0085 + step(0.022, p.x))); c = mix(c, S(0.10, 0.06, 0.10), smoothstep(0.001, -0.001, buraco) * step(cx, 0.0)); c += S(1.0, 0.35, 0.10) * 1.2 * exp(-length(p - vec2(0.0185, 0.074)) * 220.0);
      float mato = pe - 0.012 * abs(sin(a * 95.0)) - 0.006 * ruido(vec2(a * 160.0, 2.0)); c = mix(c, mix(uNeblina, S(0.16, 0.42, 0.18), 0.75), smoothstep(0.0015, -0.0015, mato) * step(0.036, p.x));
      vec2 f = vec2(a - 0.105, p.y); float torre = max(abs(f.x) - 0.0065 + f.y * 0.022, abs(f.y - 0.062) - 0.048); c = mix(c, mix(S(0.92, 0.25, 0.22), S(1.0, 0.96, 0.90), step(0.5, fract(f.y * 48.0))), smoothstep(0.001, -0.001, torre)); c += S(1.0, 0.86, 0.45) * (1.3 * exp(-length(f - vec2(0.0, 0.114)) * 130.0));
      float mg = 0.030 + 0.045 * ruido(vec2(a * 5.0, 9.0)) + 0.012 * ruido(vec2(a * 22.0, 3.0)); c = mix(c, mix(uNeblina, S(0.14, 0.46, 0.34), 0.50), smoothstep(0.002, -0.002, p.y - mg * smoothstep(-0.10, -0.26, a)));`,
    lados: [['estaca', 3, 5.75, 5.75, 1, 1, 1, { reto: 1 }], ['palmeira', 7, 7.6, 10.5, 0.85, 1.2, 0.85, { lado: -1 }], ['sombreiro', 12, 7.6, 8.6, 0.9, 1.05, 0.8], ['castelo', 19, 7.4, 8.4, 0.85, 1.15, 0.75], ['concha', 4.3, 6.3, 8.8, 0.6, 1.0, 0.75], ['palmeira', 5, 12, 24, 1, 1.6, 0.85, { lado: -1 }], ['penedo', 21, 15, 24, 0.9, 1.6, 0.8, { lado: 1 }], ['veleiro', 29, 16, 23, 1, 1.4, 0.9, { lado: 1 }]],
    clima(b, t, rol) { for (let i = 0; i < 16; i++) { const [x, z] = solto(i, rol, 20), p = fr(t * 0.6 + hash(i + 9)); b.poe(F.brilho, x + 14, 0.3, z, 0.8 * sin(p * 3.14), 0, 1, 0.9, 1, 1, 0.9); } for (let i = 0; i < 4; i++) { const a = t * 0.25 + i * 1.7; b.poe(F.lua, sin(a) * (9 + i * 2), 7.5 + sin(t + i) * 0.5, -22 - cos(a) * 9 - i * 4, 0.9, 1.9 + sin(t * 6 + i) * 0.25, 1.3, 0.9, 1, 1, 1); } },
  },
  ceu: {
    chao: /* glsl */`
      float ax = abs(p.x), q = ruido(p * 0.28 + vec2(uTempo * 0.05, 0.0)) * 0.65 + ruido(p * 0.8 - uTempo * 0.03) * 0.35;
      c = mix(S(0.66, 0.78, 0.98), S(1.0, 0.99, 1.0), smoothstep(0.32, 0.68, q)); c = mix(c, S(1.0, 0.82, 0.92), 0.45 * ruido(p * 0.12 + 7.0));
      float furo = smoothstep(0.40, 0.33, q) * smoothstep(6.4, 7.8, ax); c = mix(c, S(0.30, 0.58, 0.95), furo);
      if (ax < 5.55) {
        vec2 u = p / 1.85; u.x += 0.5 * mod(floor(u.y), 2.0); vec2 k = floor(u), f = min(fract(u), 1.0 - fract(u)); float r = h(k + 3.0);
        float ve = smoothstep(0.045, 0.0, abs(ruido(p * 1.1 + r * 30.0 + ruido(p * 2.7) * 0.9) - 0.5)); c = mix(S(0.52, 0.62, 0.90), S(0.80, 0.82, 0.98), r * 0.7 + 0.3 * ruido(p * 3.0)) * (0.92 + 0.14 * ruido(p * 4.0)); c = mix(c, S(0.42, 0.48, 0.84), ve * 0.45 * perto); c = mix(c, S(1.0, 0.80, 0.36), smoothstep(0.032, 0.014, min(f.x, f.y)) * 0.75);
        asp = 0.3; esp = 0.42; float ouro = smoothstep(5.05, 5.12, ax) * smoothstep(5.5, 5.42, ax); c = mix(c, S(1.0, 0.80, 0.30), ouro); e += ouro * 0.35;
        float estr = smoothstep(0.16, 0.10, length(fract(p / vec2(1.85, 5.55) + vec2(0.5, 0.5)) * vec2(1.85, 5.55) - vec2(0.92, 2.77)) * (0.6 + 0.3 * sin(atan(fract(p.x / 1.85 + 0.5) * 1.85 - 0.92, fract(p.y / 5.55 + 0.5) * 5.55 - 2.77) * 5.0))); c = mix(c, S(1.0, 0.86, 0.46), estr * 0.8);
      }
      n = normalize(n + vec3(q - 0.5, 0.0, ruido(p * 0.8 + 5.0) - 0.5) * 0.7 * step(5.55, ax));`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; vec2 l = vec2(a - 0.21, y + 0.035); float m = length(l); c += S(1.0, 0.88, 0.62) * (0.7 * exp(-m * 9.0)); c = mix(c, S(1.0, 0.98, 0.88) * 1.25, smoothstep(0.042, 0.037, m));
      float rb = (length(vec2(a, y + 0.27)) - 0.235) / 0.034; if (abs(rb - 0.5) < 0.5) c += (0.5 + 0.5 * cos(6.283 * ((1.0 - rb) * 0.75 + vec3(0.0, 0.33, 0.67)))) * 0.20 * sin(rb * 3.14) * smoothstep(-0.22, -0.08, y); // arco-íris
      vec2 n1 = cumulo(a - uTempo * 0.0012, y, -0.150, 0.140, 6.0, 1.0); c = mix(c, mix(S(0.68, 0.70, 0.96), S(1.0, 0.98, 1.0), n1.y), n1.x * 0.9);
      // lá no fim, o palácio das nuvens
      vec2 p = vec2(abs(a), y + 0.215); float mu = max(p.x - 0.062, p.y - 0.052), to = min(max(p.x - 0.018, p.y - 0.098), min(max(abs(p.x - 0.038) - 0.010, p.y - 0.080), max(abs(p.x - 0.064) - 0.009, p.y - 0.066))); vec2 q0 = p - vec2(0.0, 0.098), q1 = p - vec2(0.038, 0.080), q2 = p - vec2(0.064, 0.066);
      float dm = min(min(max(length(q0 * vec2(1.0, 0.72)) - 0.0215, -q0.y), max(length(q1 * vec2(1.0, 0.72)) - 0.0130, -q1.y)), max(length(q2 * vec2(1.0, 0.72)) - 0.0118, -q2.y)); dm = min(dm, max(p.x - (0.156 - p.y) * 0.075, 0.12 - p.y)); dm = min(dm, max(abs(p.x - 0.038) - (0.114 - p.y) * 0.07, 0.09 - p.y));
      float pr = min(mu, to); vec3 mar = mix(S(0.62, 0.62, 0.90), S(1.0, 0.98, 0.95), clamp(0.55 + a * 5.0, 0.0, 1.0)); c = mix(c, mar * (0.90 + 0.10 * step(0.3, fract(p.y * 90.0))), smoothstep(0.0012, -0.0012, pr)); c = mix(c, mix(S(0.86, 0.50, 0.14), S(1.0, 0.86, 0.42), clamp(0.55 + a * 7.0, 0.0, 1.0)) * 1.1, smoothstep(0.0012, -0.0012, dm));
      float ja = min(max(p.x - 0.0055, abs(p.y - 0.072) - 0.013 + p.x), max(abs(p.x - 0.038) - 0.0028, abs(p.y - 0.062) - 0.009)); ja = min(ja, max(p.x - 0.010, p.y - 0.034 + p.x * 0.8)); c = mix(c, S(0.36, 0.42, 0.86), smoothstep(0.001, -0.001, ja)); c += S(1.0, 0.86, 0.5) * 0.35 * exp(-max(0.0, min(pr, dm)) * 38.0);
      vec2 n2 = cumulo(a + uTempo * 0.0025, y, -0.225, 0.075, 11.0, 5.0); c = mix(c, mix(S(0.78, 0.80, 1.0), S(1.0, 0.97, 0.99), n2.y), n2.x); float base2 = smoothstep(-0.170, -0.190, y + 0.012 * abs(sin(a * 38.0)) + 0.010 * ruido(vec2(a * 30.0, 4.0))); c = mix(c, mix(uNeblina, S(1.0, 0.97, 1.0), 0.6), base2);`,
    lados: [['nuvem', 3.4, 7.0, 9.5, 0.55, 0.95, 0.9], ['coluna', 12, 6.5, 6.5, 0.9, 0.9, 1, { reto: 1 }], ['nuvem', 4.1, 11, 24, 1.1, 2.4, 0.9], ['ilha', 19, 11.5, 17, 0.9, 1.4, 0.85, { y: 0.6 }], ['arco', 41, 13, 17, 1, 1.5, 0.9, { gira: 0.5 }], ['templo', 33, 11, 14, 0.9, 1.2, 0.9, { gira: 0.5 }], ['balao', 23, 9.5, 16, 0.8, 1.2, 0.75, { y: 1.2 }]],
    clima(b, t, rol) { for (let i = 0; i < 18; i++) { const [x, z] = solto(i, rol, 22), p = fr(t * 0.09 + hash(i + 7)); b.poe(F.pena, x + sin(t * 0.8 + i) * 1.2, 9 - p * 9, z, 0.42, sin(t * 1.4 + i) * 0.9, 1, 0.75, 1, 1, 1); } for (let i = 0; i < 12; i++) { const [x, z] = solto(i + 40, rol, 18), p = fr(t * 0.5 + hash(i)); b.poe(F.brilho, x, 1 + hash(i + 3) * 4, z, 0.7 * sin(p * 3.14), 0, 1, 1, 1, 0.9, 0.55); } },
  },
  mar: {
    chao: /* glsl */`
      float g = ruido(p * vec2(0.9, 2.6) + ruido(p * 0.5) * 2.0), ax = abs(p.x);
      c = mix(S(0.46, 0.62, 0.60), S(0.66, 0.74, 0.62), g) * 0.8; c = mix(c, S(0.34, 0.50, 0.58), smoothstep(5.8, 5.2, ax) * 0.75);
      float a = ruido(p * 0.75 + vec2(uTempo * 0.5, uTempo * 0.3)), b2 = ruido(p * 0.95 - vec2(uTempo * 0.35, uTempo * 0.45) + 9.0), luz = pow(1.0 - abs(a - b2), 14.0);
      e += luz * 0.55; c += luz * 0.12; float borda = smoothstep(5.25, 5.4, ax) * smoothstep(5.75, 5.6, ax) * step(0.42, fract(p.y / 0.9)); c = mix(c, S(1.0, 0.55, 0.62), borda * 0.85);
      c *= 1.0 - 0.10 * step(0.7, ruido(p * 17.0)) * perto; n = normalize(n + vec3(0.0, 0.0, g - 0.5) * 0.8); n = relevo(n, (g * 0.09 + ruido(p * 6.0) * 0.02) * perto, 1.0); asp = 0.6; esp = 0.2;`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y, r = a * 9.0; float raio = pow(ruido(vec2(r + uTempo * 0.15 + y * 6.0, uTempo * 0.1)), 2.0) * smoothstep(-0.24, 0.02, y); c += S(0.45, 0.95, 1.0) * raio * 0.55;
      c = mix(c, uNeblina * 0.62, smoothstep(0.003, -0.003, y + 0.165 - 0.05 * ruido(vec2(a * 6.0, 2.0)) - 0.016 * ruido(vec2(a * 26.0, 6.0))) * smoothstep(0.03, 0.12, abs(a))); // morros no fundo
      // o polvo gigante espera lá no fim: só a sombra e os olhos
      vec2 p = vec2(abs(a), y + 0.205); float bo = 0.004 * sin(uTempo * 0.8), cab = length((p - vec2(0.0, 0.092 + bo)) * vec2(1.0, 0.80)) - 0.047; cab = min(cab, max(p.x - 0.040 - 0.02 * (0.05 - p.y), abs(p.y - 0.040) - 0.030)); float te = 1.0;
      for (int i = 0; i < 4; i++) { float fi = float(i), t = clamp((p.x - 0.018) / (0.075 + fi * 0.030), 0.0, 1.0), cy = 0.012 + (0.030 + fi * 0.030) * t + 0.020 * sin(t * 6.0 + uTempo * (0.7 + fi * 0.1) + fi * 1.9) * t; te = min(te, max(abs(p.y - cy) - 0.0115 * (1.0 - t * 0.86), max(0.018 - p.x, p.x - 0.093 - fi * 0.030))); }
      float som = min(cab, te); c += S(0.10, 0.60, 0.75) * 0.22 * exp(-max(0.0, som) * 30.0); c = mix(c, mix(uNeblina * 0.42, uNeblina * 0.9, smoothstep(0.10, 0.14, p.y) * 0.6), smoothstep(0.002, -0.002, som));
      float pis = smoothstep(0.02, 0.10, abs(fract(uTempo * 0.17) - 0.5)); vec2 ol = p - vec2(0.021, 0.066 + bo); float oh = max(length(ol * vec2(1.0, 1.25)) - 0.0085, (ol.y - 0.006 + ol.x * 0.5)); c += S(1.0, 0.72, 0.18) * pis * (1.5 * smoothstep(0.001, -0.001, oh) * smoothstep(0.0012, 0.0028, abs(ol.y)) + 0.55 * exp(-length(ol) * 75.0));`,
    lados: [['coral', 3.6, 6.4, 8.6, 0.8, 1.35, 0.85], ['alga', 2.9, 6.6, 11, 0.7, 1.3, 0.85], ['leque', 5.3, 6.5, 9, 0.8, 1.3, 0.75], ['ostra', 13, 6.3, 6.9, 0.8, 1, 0.8, { olha: 1 }], ['ancora', 23, 7.4, 9, 0.9, 1.2, 0.8], ['barco', 41, 11.5, 14, 1.1, 1.4, 1], ['ruina', 27, 9.5, 12.5, 0.95, 1.3, 0.85, { gira: 0.5 }], ['coral', 4.4, 10, 24, 1.4, 2.6, 0.85]],
    clima(b, t, rol) {
      for (let i = 0; i < 34; i++) { const [x, z] = solto(i, rol, 22), p = fr(t * (0.1 + hash(i + 2) * 0.1) + hash(i + 7)); b.poe(F.bolha, x + sin(t * 2 + i) * 0.25, p * 9, z, 0.16 + hash(i + 4) * 0.34, 0, 1, 0.75, 0.7, 0.98, 1); }
      for (let c = 0; c < 3; c++) for (let i = 0; i < 9; i++) { const p = fr(t * 0.035 + c * 0.37), l = c % 2 ? -1 : 1, x = (p * 2 - 1) * 24 * l + hash(i) * 3, y = 3.6 + c * 1.1 + hash(i + 3) * 1.6; b.poe(F.gota, x, y + sin(t * 3 + i) * 0.15, -15 - c * 9 - hash(i + 5) * 3, 0.5, l * 1.57, 0.8, 0.8, 1, 0.75 - c * 0.2, 0.3 + c * 0.3); }
      for (let i = 0; i < 5; i++) { const [x0, z] = solto(i + 90, rol, 1, 60), x = (i % 2 ? 1 : -1) * (7.5 + hash(i) * 4) + x0, y = 3 + sin(t * 0.7 + i) * 0.8, s = 1 + sin(t * 2 + i) * 0.12; b.poe(F.bola, x, y, z, 2.6, 0, 1, 0.35, 1, 0.45, 0.9); b.poe(F.lua, x, y, z, 1.1 * s, 0.6, 1, 0.8, 1, 0.6, 0.95); for (let k = -1; k < 2; k++) b.poe(F.gota, x + k * 0.22, y - 0.75, z, 0.8, sin(t * 3 + k + i) * 0.2, 0.3, 0.6, 1, 0.7, 1); }
    },
  },
  doces: {
    chao: /* glsl */`
      float ax = abs(p.x), g = ruido(p * 0.7); vec3 cob = mix(S(1.0, 0.62, 0.82), S(1.0, 0.76, 0.90), g); c = cob;
      vec2 u = p * 1.7, k = floor(u), f = fract(u) - 0.5; float r = h(k + 11.0), an = r * 6.28; f = vec2(f.x * cos(an) - f.y * sin(an), f.x * sin(an) + f.y * cos(an)); float conf = smoothstep(0.11, 0.07, max(abs(f.x) * 0.42, abs(f.y) * 1.5)) * step(0.45, r) * perto;
      vec3 cc = r < 0.6 ? S(1.0, 0.9, 0.3) : r < 0.72 ? S(0.4, 0.9, 1.0) : r < 0.86 ? S(1.0, 1.0, 1.0) : S(0.5, 0.95, 0.4); c = mix(c, cc, conf);
      c = mix(c, S(0.70, 0.96, 0.84) * (0.86 + 0.2 * ruido(p * 1.5)), smoothstep(12.0, 14.0, ax + ruido(p * 0.3) * 4.0));
      float pinga = 5.15 + 0.32 * sin(p.y * 1.3 + sign(p.x) * 2.0) + 0.22 * sin(p.y * 3.1), choc = smoothstep(pinga + 0.04, pinga - 0.04, ax);
      vec2 w = vec2(p.x + 0.9, p.y) / 1.8; vec2 q = min(fract(w), 1.0 - fract(w)); float quina = min(q.x, q.y); vec3 ch = mix(S(0.40, 0.20, 0.13), S(0.56, 0.31, 0.19), step(0.62, h(floor(w) + 4.0))) * (0.84 + 0.26 * h(floor(w))) * (0.94 + 0.12 * ruido(p * 5.0)); ch *= 1.0 + 0.5 * smoothstep(0.05, 0.08, quina) * smoothstep(0.16, 0.10, quina) - 0.5 * smoothstep(0.04, 0.0, quina);
      c = mix(c, ch, choc); c *= 1.0 - 0.35 * (1.0 - choc) * smoothstep(pinga + 0.22, pinga, ax); e += conf * 0.12 * (1.0 - choc); asp = mix(0.7, 0.2, choc); esp = mix(0.12, 0.30, choc); n = relevo(n, smoothstep(0.0, 0.09, quina) * 0.05 * choc * perto, 1.0);`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; c += S(1.0, 0.86, 0.55) * 0.45 * exp(-length(vec2(a + 0.18, y + 0.02)) * 9.0);
      vec2 n1 = cumulo(a - uTempo * 0.0015, y, -0.150, 0.150, 5.5, 2.0), n2 = cumulo(a + uTempo * 0.002, y, -0.190, 0.080, 10.0, 9.0); c = mix(c, mix(S(0.86, 0.56, 0.92), S(1.0, 0.88, 0.97), n1.y), n1.x * 0.92); c = mix(c, mix(S(0.62, 0.80, 0.98), S(0.92, 0.98, 1.0), n2.y), n2.x * 0.85);
      // lá no fim, o castelo do Rei Pudim: torres de casquinha e telhado de sorvete
      vec2 p = vec2(abs(a), y + 0.215); float co = max(p.x - 0.052, p.y - 0.050 - 0.004 * step(0.5, fract(a * 80.0))), t1 = max(abs(p.x - 0.052) - 0.0135, p.y - 0.086), t0 = max(p.x - 0.021, p.y - 0.104), tr = min(t0, t1);
      vec3 ca = mix(S(0.86, 0.52, 0.28), S(1.0, 0.76, 0.46), clamp(0.55 + a * 6.0, 0.0, 1.0)); float wa = min(abs(fract((a + p.y) * 95.0) - 0.5), abs(fract((a - p.y) * 95.0) - 0.5)); c = mix(c, S(1.0, 0.66, 0.84) * (0.9 + 0.1 * step(0.5, fract(p.y * 60.0))), smoothstep(0.0012, -0.0012, co)); c = mix(c, ca * (0.72 + 0.28 * smoothstep(0.03, 0.12, wa)), smoothstep(0.0012, -0.0012, tr));
      vec2 b0 = p - vec2(0.0, 0.112), b1 = p - vec2(0.052, 0.092); float s0 = length(b0 * vec2(1.0, 0.92)) - 0.0265 - 0.0022 * sin(b0.x * 420.0) * step(b0.y, 0.0), s1 = length(b1 * vec2(1.0, 0.92)) - 0.0180 - 0.0018 * sin(b1.x * 520.0) * step(b1.y, 0.0); c = mix(c, mix(S(0.86, 0.36, 0.62), S(1.0, 0.72, 0.88), clamp(0.5 + b0.y * 22.0 + a * 8.0, 0.0, 1.0)), smoothstep(0.0012, -0.0012, s0)); c = mix(c, mix(S(0.36, 0.72, 0.66), S(0.78, 1.0, 0.90), clamp(0.5 + b1.y * 26.0, 0.0, 1.0)), smoothstep(0.0012, -0.0012, s1));
      c = mix(c, S(0.95, 0.12, 0.25) * (0.8 + 0.6 * smoothstep(0.006, 0.0, length(b0 - vec2(-0.002, 0.036)))), smoothstep(0.001, -0.001, min(length(b0 - vec2(0.0, 0.032)) - 0.0075, length(b1 - vec2(0.0, 0.022)) - 0.0055))); float ja = max(p.x - 0.0105, p.y - 0.030 + p.x * 0.7); ja = min(ja, max(abs(p.x - 0.052) - 0.004, abs(p.y - 0.060) - 0.008)); ja = min(ja, length(vec2(p.x, p.y - 0.078)) - 0.0065); c = mix(c, S(1.0, 0.90, 0.50) * 1.2, smoothstep(0.001, -0.001, ja));
      float mr = 0.030 + 0.022 * sin(a * 13.0 + 1.0) + 0.010 * sin(a * 31.0); c = mix(c, mix(S(1.0, 0.70, 0.86), S(1.0, 0.95, 0.98), smoothstep(-0.016, 0.0, p.y - mr)), smoothstep(0.0015, -0.0015, p.y - mr) * smoothstep(0.03, 0.09, p.x));`,
    lados: [['bengala', 9, 6.3, 6.3, 0.95, 0.95, 1, { reto: 1 }], ['pirulito', 5.7, 7.6, 10, 0.8, 1.3, 0.85, { olha: 1 }], ['goma', 5, 7, 11, 0.7, 1.2, 0.8], ['rosquinha', 13, 8, 10.5, 0.9, 1.4, 0.8, { olha: 1 }], ['sorvete', 17, 10, 13, 0.9, 1.3, 0.9], ['bolo', 23, 10, 13, 0.9, 1.3, 0.85], ['casinha', 31, 9.5, 12, 1, 1.3, 0.9, { gira: 0.6 }], ['algodao', 5.5, 12, 25, 1.2, 2.2, 0.85]],
    clima(b, t, rol) { const C = [[1, 0.45, 0.7], [0.4, 0.9, 1], [1, 0.88, 0.3], [0.5, 0.95, 0.45]]; for (let i = 0; i < 30; i++) { const [x, z] = solto(i, rol, 22), p = fr(t * 0.12 + hash(i + 7)), c = C[i % 4]; b.poe(i % 5 ? F.osso : F.coracao, x, 9 - p * 9, z, i % 5 ? 0.22 : 0.34, t * 1.5 + i, 0.8, 0.9, c[0], c[1], c[2]); } },
  },
  espaco: {
    chao: /* glsl */`
      float ax = abs(p.x); if (ax > 5.75) discard;
      vec2 u = p / 1.45, q = min(fract(u), 1.0 - fract(u)); float lin = smoothstep(0.035, 0.0, min(q.x, q.y)), r = h(floor(u) + 5.0);
      vec3 arco = 0.5 + 0.5 * cos(6.283 * (p.x * 0.09 + p.y * 0.035 - uTempo * 0.12 + vec3(0.0, 0.33, 0.67)));
      c = mix(S(0.13, 0.10, 0.30), S(0.20, 0.13, 0.40), r) + arco * 0.05; float pulso = smoothstep(0.92, 1.0, sin(p.y * 0.35 + uTempo * 3.0)); e2 += arco * lin * (0.30 + pulso * 0.8);
      float b1 = smoothstep(5.0, 5.2, ax); e2 += arco * b1 * 1.1; e2 += vec3(1.0) * step(0.985, h(floor(p * 9.0))) * 0.35 * (0.5 + 0.5 * sin(uTempo * 4.0 + p.y * 9.0)) * perto; asp = 0.16; esp = 0.75;`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z), y = d.y; vec2 q = vec2(a * 2.2, y * 3.2); float g = ruido(q * 1.6 + ruido(q * 3.0) * 1.2), g2 = ruido(q * 2.3 + 20.0), g3 = ruido(q * 7.0 + g * 3.0);
      c = mix(c, S(0.52, 0.14, 0.72), smoothstep(0.40, 0.85, g) * (0.55 + 0.45 * g3)); c = mix(c, S(0.10, 0.46, 0.74), smoothstep(0.50, 0.9, g2) * (0.4 + 0.5 * g3)); c += S(1.0, 0.5, 0.75) * pow(g * g2, 2.5) * (0.6 + 1.6 * g3);
      for (int i = 1; i < 4; i++) { vec2 u = q * (9.0 + float(i) * 9.0), k = floor(u); float r = h(k + float(i) * 17.0); vec2 f = fract(u) - 0.5 - (vec2(h(k + 2.0), h(k + 5.0)) - 0.5) * 0.6; c += vec3(0.85, 0.92, 1.0) * step(0.80, r) * smoothstep(0.10 + r * 0.05, 0.0, length(f)) * (0.55 + 0.45 * sin(uTempo * 2.0 + r * 60.0)) * 1.5; }
      // o Olhão do Vazio: um planeta que observa quem vem
      vec2 p = vec2(a, y + 0.125), an = vec2(p.x + p.y * 0.30, p.y - p.x * 0.30); float dp = length(p), rg = length(an * vec2(1.0, 4.2)); c += S(0.75, 0.35, 1.0) * 0.55 * exp(-max(0.0, dp - 0.066) * 26.0);
      float anel = smoothstep(0.088, 0.092, rg) * smoothstep(0.142, 0.136, rg) * (0.45 + 0.55 * step(0.30, ruido(vec2(rg * 190.0, 1.0)))); vec3 ra = mix(S(1.0, 0.78, 0.50), S(0.72, 0.52, 1.0), smoothstep(0.09, 0.14, rg)); if (an.y > 0.0) c = mix(c, ra, anel * 0.75);
      vec2 mi = vec2(sin(uTempo * 0.31) * 0.014 + sin(uTempo * 1.9) * 0.002, -0.004 + sin(uTempo * 0.23) * 0.006), e2 = p - mi; float ir = length(e2), ag = atan(e2.y, e2.x), luz = 0.35 + 0.75 * smoothstep(-0.06, 0.05, p.y - p.x * 0.7); vec3 es = mix(S(0.86, 0.78, 0.84), S(0.80, 0.28, 0.36), smoothstep(0.52, 0.60, ruido(vec2(ag * 6.0, dp * 60.0)) * smoothstep(0.03, 0.066, dp) + 0.12)) * luz;
      vec3 ri = mix(S(1.0, 0.85, 0.25), S(0.62, 0.12, 0.75), smoothstep(0.008, 0.030, ir)) * (0.7 + 0.6 * ruido(vec2(ag * 11.0, ir * 80.0))); es = mix(es, ri * 1.25, smoothstep(0.031, 0.029, ir)); es = mix(es, vec3(0.01, 0.0, 0.02), smoothstep(0.0015, -0.0015, length(e2 * vec2(2.4, 1.0)) - 0.0165)); es += vec3(1.0) * smoothstep(0.0055, 0.0035, length(e2 - vec2(0.010, 0.011)));
      float pisca = smoothstep(0.985, 1.0, sin(uTempo * 0.55)), pal = 0.050 - 0.110 * pisca - p.x * p.x * 5.0; es = mix(es, mix(S(0.20, 0.08, 0.32), S(0.46, 0.22, 0.60), ruido(p * 90.0)) * luz, smoothstep(-0.002, 0.002, max(p.y - pal, -0.052 - p.y + p.x * p.x * 5.0))); c = mix(c, es, smoothstep(0.0665, 0.0645, dp)); if (an.y <= 0.0) c = mix(c, ra, anel * 0.85);`,
    lados: [['boia', 6, 6.1, 6.1, 1, 1, 1, { reto: 1 }], ['asteroide', 6.5, 9, 14, 0.7, 1.4, 0.85, { y: -1.5 }], ['cristais', 9, 7.6, 9, 0.7, 1.1, 0.75, { y: -0.6 }], ['satelite', 27, 9, 12, 0.9, 1.2, 0.9], ['foguete', 23, 9.5, 13, 0.9, 1.3, 0.8, { y: -0.8 }], ['planeta', 33, 13, 18, 1.1, 1.8, 1, { y: -1 }], ['asteroide', 5, 16, 34, 1.4, 3.2, 0.85, { y: -4 }]],
    clima(b, t, rol) {
      for (let i = 0; i < 40; i++) { const [x, z] = solto(i, rol * 1.6, 34, 60); b.poe(F.bola, x, hash(i + 3) * 9 - 2, z, 0.16 + hash(i + 8) * 0.2, 0, 1, 1.2, 0.8, 0.9, 1); }
      for (let i = 0; i < 3; i++) { const p = fr(t * 0.23 + i * 0.33); if (p < 0.4) { const x = 16 - p * 80 + i * 7, y = 9 - p * 9; b.poe(F.gota, x, y, -34 - i * 4, 4.2, -1.2 - 1.57 + 3.14, 0.12, 1, 1, 0.9, 0.7); } }
    },
  },
};
