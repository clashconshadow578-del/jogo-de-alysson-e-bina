// Mapas abertos, um bloco por mapa. Para criar outro: um id novo aqui, as cores em temas.js e a fase em conteudo/fases.js.
//   chao  = GLSL. p = posição na pista (x, z que rola). Preenche c (cor), n (normal), e (luz própria); "discard" abre um buraco.
//   ceu   = GLSL. d = para onde se olha, c já vem com o degradê.
//   lados = enfeites: [modelo, de quantos em quantos metros, x mínimo, x máximo, tamanho mínimo, tamanho máximo, chance, op]
//   clima = desenha o que voa no ar. hash(i) devolve sempre o mesmo número de 0 a 1.
import { F } from '../brilhos.js';

const { sin, cos, floor } = Math;
export const hash = (i) => { const v = sin(i * 91.7 + 1.3) * 43758.5; return v - floor(v); };
const fr = (v) => v - floor(v);
// pontinho i num volume em volta da pista que rola junto com o chão: devolve [x, z]
const solto = (i, rol, larg = 26, comp = 46) => [(hash(i) - 0.5) * larg, fr(hash(i + 500) + rol / comp) * comp - comp + 6];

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
      float sol = max(dot(d, normalize(vec3(-0.25, 0.10, -1.0))), 0.0); c += S(1.0, 0.86, 0.5) * (smoothstep(0.9985, 0.9992, sol) * 2.0 + pow(sol, 90.0) * 0.6);
      c = mix(c, vec3(1.0), nuvens(d, 1.0) * 0.85);`,
    lados: [['estaca', 3, 5.75, 5.75, 1, 1, 1, { reto: 1 }], ['palmeira', 7, 8, 12, 0.85, 1.25, 0.8, { lado: -1 }], ['sombreiro', 11, 7.4, 8.8, 0.8, 1, 0.75], ['castelo', 17, 7, 8, 0.8, 1.1, 0.7], ['concha', 4.3, 6.4, 8.6, 0.7, 1.2, 0.7], ['palmeira', 6, 13, 26, 1, 1.5, 0.8, { lado: -1 }]],
    clima(b, t, rol) { for (let i = 0; i < 16; i++) { const [x, z] = solto(i, rol, 20), p = fr(t * 0.6 + hash(i + 9)); b.poe(F.brilho, x + 14, 0.3, z, 0.8 * sin(p * 3.14), 0, 1, 0.9, 1, 1, 0.9); } for (let i = 0; i < 4; i++) { const a = t * 0.25 + i * 1.7; b.poe(F.lua, sin(a) * (9 + i * 2), 7.5 + sin(t + i) * 0.5, -22 - cos(a) * 9 - i * 4, 0.9, 1.9 + sin(t * 6 + i) * 0.25, 1.3, 0.9, 1, 1, 1); } },
  },
  ceu: {
    chao: /* glsl */`
      float ax = abs(p.x), q = ruido(p * 0.28 + vec2(uTempo * 0.05, 0.0)) * 0.65 + ruido(p * 0.8 - uTempo * 0.03) * 0.35;
      c = mix(S(0.66, 0.78, 0.98), S(1.0, 0.99, 1.0), smoothstep(0.32, 0.68, q)); c = mix(c, S(1.0, 0.82, 0.92), 0.45 * ruido(p * 0.12 + 7.0));
      float furo = smoothstep(0.40, 0.33, q) * smoothstep(6.4, 7.8, ax); c = mix(c, S(0.30, 0.58, 0.95), furo);
      if (ax < 5.55) {
        vec2 u = p / 1.85; u.x += 0.5 * mod(floor(u.y), 2.0); vec2 k = floor(u), f = min(fract(u), 1.0 - fract(u)); float r = h(k + 3.0);
        c = mix(S(0.50, 0.60, 0.88), S(0.60, 0.66, 0.92), r) * (0.92 + 0.14 * ruido(p * 4.0)); c = mix(c, S(0.86, 0.88, 1.0), smoothstep(0.05, 0.02, min(f.x, f.y)) * 0.8);
        asp = 0.3; esp = 0.42; float ouro = smoothstep(5.05, 5.12, ax) * smoothstep(5.5, 5.42, ax); c = mix(c, S(1.0, 0.80, 0.30), ouro); e += ouro * 0.35;
        float estr = smoothstep(0.16, 0.10, length(fract(p / vec2(1.85, 5.55) + vec2(0.5, 0.5)) * vec2(1.85, 5.55) - vec2(0.92, 2.77)) * (0.6 + 0.3 * sin(atan(fract(p.x / 1.85 + 0.5) * 1.85 - 0.92, fract(p.y / 5.55 + 0.5) * 5.55 - 2.77) * 5.0))); c = mix(c, S(1.0, 0.86, 0.46), estr * 0.8);
      }
      n = normalize(n + vec3(q - 0.5, 0.0, ruido(p * 0.8 + 5.0) - 0.5) * 0.7 * step(5.55, ax));`,
    ceu: /* glsl */`
      float sol = max(dot(d, normalize(vec3(0.32, 0.13, -1.0))), 0.0); c += S(1.0, 0.92, 0.72) * (smoothstep(0.997, 0.9985, sol) + pow(sol, 40.0) * 0.45);
      c = mix(c, vec3(1.0, 0.97, 1.0), nuvens(d, 1.6) * 0.9);`,
    lados: [['nuvem', 3.4, 6.9, 9.5, 0.55, 0.95, 0.9], ['coluna', 12, 6.5, 6.5, 0.9, 0.9, 1, { reto: 1 }], ['nuvem', 4.1, 11, 24, 1.1, 2.4, 0.9], ['ilha', 19, 12, 18, 0.9, 1.4, 0.8, { y: 0.6 }], ['arco', 37, 13, 17, 1, 1.5, 0.9, { gira: 0.5 }]],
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
      float r = atan(d.x, -d.z) * 9.0; float raio = pow(ruido(vec2(r + uTempo * 0.15, uTempo * 0.1)), 2.0) * smoothstep(-0.12, 0.35, d.y); c += S(0.45, 0.95, 1.0) * raio * 0.5;`,
    lados: [['coral', 3.6, 6.4, 8.6, 0.8, 1.35, 0.85], ['alga', 2.9, 6.6, 11, 0.7, 1.3, 0.85], ['ostra', 13, 6.3, 6.9, 0.8, 1, 0.8, { olha: 1 }], ['ancora', 23, 7.4, 9, 0.9, 1.2, 0.8], ['barco', 41, 11.5, 14, 1.1, 1.4, 1], ['coral', 4.4, 10, 24, 1.4, 2.6, 0.85]],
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
      vec2 w = vec2(p.x + 0.9, p.y) / 1.8; vec2 q = min(fract(w), 1.0 - fract(w)); float quina = min(q.x, q.y); vec3 ch = S(0.42, 0.24, 0.17) * (0.86 + 0.22 * h(floor(w))); ch *= 1.0 + 0.5 * smoothstep(0.05, 0.08, quina) * smoothstep(0.16, 0.10, quina) - 0.5 * smoothstep(0.04, 0.0, quina);
      c = mix(c, ch, choc); c *= 1.0 - 0.35 * (1.0 - choc) * smoothstep(pinga + 0.22, pinga, ax); e += conf * 0.12 * (1.0 - choc); asp = mix(0.7, 0.2, choc); esp = mix(0.12, 0.5, choc); n = relevo(n, smoothstep(0.0, 0.09, quina) * 0.05 * choc * perto, 1.0);`,
    ceu: /* glsl */`
      float a = atan(d.x, -d.z); c = mix(c, S(1.0, 0.94, 0.72), smoothstep(0.02, 0.0, abs(d.y - 0.16 - 0.03 * sin(a * 6.0)) - 0.02) * 0.35);
      c = mix(c, S(1.0, 0.98, 1.0), nuvens(d, 1.3) * 0.75); c = mix(c, S(1.0, 0.80, 0.92), nuvens(d + vec3(0.4, 0.03, 0.2), 1.1) * 0.5);`,
    lados: [['bengala', 9, 6.3, 6.3, 0.95, 0.95, 1, { reto: 1 }], ['pirulito', 5.7, 7.6, 10, 0.8, 1.3, 0.85, { olha: 1 }], ['goma', 5, 7, 11, 0.7, 1.2, 0.8], ['rosquinha', 13, 8, 10.5, 0.9, 1.4, 0.8, { olha: 1 }], ['sorvete', 15, 11, 15, 1, 1.5, 0.9], ['pirulito', 6.3, 14, 26, 1.4, 2.4, 0.85, { olha: 1 }]],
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
      vec2 q = vec2(atan(d.x, -d.z) * 2.2, d.y * 3.2); float g = ruido(q * 1.6 + ruido(q * 3.0) * 1.2), g2 = ruido(q * 2.3 + 20.0);
      c = mix(c, S(0.42, 0.12, 0.62), smoothstep(0.45, 0.85, g) * 0.75); c = mix(c, S(0.10, 0.42, 0.68), smoothstep(0.55, 0.9, g2) * 0.65); c += S(1.0, 0.5, 0.75) * pow(g * g2, 3.0) * 1.6;
      for (int i = 1; i < 4; i++) { vec2 u = q * (9.0 + float(i) * 9.0), k = floor(u); float r = h(k + float(i) * 17.0); vec2 f = fract(u) - 0.5 - (vec2(h(k + 2.0), h(k + 5.0)) - 0.5) * 0.6; c += vec3(0.85, 0.92, 1.0) * step(0.80, r) * smoothstep(0.10 + r * 0.05, 0.0, length(f)) * (0.55 + 0.45 * sin(uTempo * 2.0 + r * 60.0)) * 1.5; }
      vec2 pl = q - vec2(1.05, 0.10); float dp = length(pl); c = mix(c, mix(S(0.30, 0.65, 0.95), S(0.55, 0.95, 0.80), ruido(pl * 14.0)) * (0.25 + 0.9 * smoothstep(-0.25, 0.25, pl.x + pl.y)), smoothstep(0.262, 0.255, dp)); c += S(0.4, 0.8, 1.0) * smoothstep(0.42, 0.25, dp) * smoothstep(0.24, 0.27, dp) * 0.5;`,
    lados: [['boia', 6, 6.1, 6.1, 1, 1, 1, { reto: 1 }], ['asteroide', 6.5, 9, 14, 0.7, 1.4, 0.85, { y: -1.5 }], ['cristais', 9, 7.6, 9, 0.7, 1.1, 0.7, { y: -1 }], ['satelite', 27, 9, 12, 0.9, 1.2, 0.9], ['planeta', 33, 13, 18, 1.1, 1.8, 1, { y: -1 }], ['asteroide', 5, 16, 34, 1.4, 3.2, 0.85, { y: -4 }]],
    clima(b, t, rol) {
      for (let i = 0; i < 40; i++) { const [x, z] = solto(i, rol * 1.6, 34, 60); b.poe(F.bola, x, hash(i + 3) * 9 - 2, z, 0.16 + hash(i + 8) * 0.2, 0, 1, 1.2, 0.8, 0.9, 1); }
      for (let i = 0; i < 3; i++) { const p = fr(t * 0.23 + i * 0.33); if (p < 0.4) { const x = 16 - p * 80 + i * 7, y = 9 - p * 9; b.poe(F.gota, x, y, -34 - i * 4, 4.2, -1.2 - 1.57 + 3.14, 0.12, 1, 1, 0.9, 0.7); } }
    },
  },
};
