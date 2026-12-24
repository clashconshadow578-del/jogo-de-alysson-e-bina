// Monstros da Caverna dos Cogumelos. A chave é o id usado em conteudo/inimigos.
import { bola, cipo, cone, massa, pano, rosca, tubo, METAL, OSSO, PELE, PELO } from '../../construtor.js';
import { cranio } from './catacumba.js';
import { bate, braco, cab, cos, dentes, DEITA, hypot, mao, max, membro, min, mola, olho, pe, PI, roda, sin, sorte, sqrt } from './partes.js';

function slime(m) {
  const v = '#6fcf2c', e = '#3f8a16', c = '#b8ff5a', h = cab(0), g = { ...h, brilho: 0.16 };
  m.poe(massa(24, (x, y, z) => { const a = Math.atan2(x, z), b = y < -0.1 ? 1 + (-0.1 - y) * 0.42 * (1 + 0.35 * sin(a * 5 + 1)) : 1; return [x * 0.5 * b, y > 0 ? y * 0.5 : y * 0.36, z * 0.5 * b]; }), v, [0, 0.38, 0], { ...g, pinta: (x, y) => 0.62 + y * 0.62 });
  m.poe(massa(20, (x, y, z) => { const a = Math.atan2(x, z), r = 0.66 * (1 + 0.16 * sin(a * 5) + 0.07 * sin(a * 11)); return [x * r, y * 0.075, z * r]; }), e, [0, 0.055, 0], { brilho: 0.08 }); // poça
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.43, y = 0.5 - (i % 3) * 0.12; m.poe(cipo([[sin(a) * r * 0.92, y + 0.12, cos(a) * r * 0.92], [sin(a) * r * 1.12, y - 0.05, cos(a) * r * 1.12], [sin(a) * r * 1.18, y - 0.22, cos(a) * r * 1.18]], [0.02, 0.05, 0.075], 5, 6), i % 2 ? v : '#86e03c', [0, 0, 0], g); } // escorridos
  for (let i = 0; i < 10; i++) { const a = i * 2.1, y = 0.25 + sorte(i) * 0.45, r = 0.44 * sqrt(max(0.1, 1 - ((y - 0.38) / 0.55) ** 2)); m.poe(bola(0.03 + sorte(i + 9) * 0.045, 7), c, [sin(a) * r, y, cos(a) * r], { brilho: 0.45, ...h }); } // bolhas
  m.poe(massa(14, (x, y, z) => [x * 0.25, y * 0.13 + x * x * 0.05, z * 0.12]), '#16300a', [0, 0.32, 0.42], h); m.poe(massa(8, (x, y, z) => [x * 0.13, y * 0.045, z * 0.1]), '#c84a6a', [0, 0.255, 0.47], h);
  for (const x of [-0.13, 0.02, 0.12]) m.poe(cipo([[x, 0.46, 0.5], [x + 0.01, 0.32, 0.545], [x - 0.01, 0.2, 0.52]], [0.028, 0.01, 0.026], 6, 5), c, [0, 0, 0], g); // baba
  m.par((l) => olho(m, [l * 0.17, 0.6, 0.38], l > 0 ? 0.13 : 0.105, h, { iris: '#ff5a1c', pele: '#4a9a1c', ira: 0.5, brilha: 0.7 }));
  m.poe(cipo([[-0.32, 0.38, 0.36], [-0.44, 0.5, 0.36], [-0.5, 0.62, 0.3]], [0.035, 0.025, 0.035], 5, 6), '#efe6c8', [0, 0, 0], { ...h, tipo: OSSO }); m.poe(bola(0.04, 6), '#efe6c8', [-0.53, 0.63, 0.28], { ...h, tipo: OSSO }); // osso meio digerido
  const b = { ...cab(0.6), tipo: METAL }; m.poe(massa(16, (x, y, z) => [x * 0.24, y * 0.24, z * 0.24]), '#2a2830', [0, 0.95, -0.02], b); m.poe(rosca(0.243, 0.016, 18), '#5a5560', [0, 0.95, -0.02], { r: [0.3, 0.4, 0], ...b }); m.poe(tubo(0.075, 0.085, 0.09, 10), '#4a4650', [0.05, 1.18, -0.02], { r: [0, 0, -0.22], ...b }); roda(6, (s, k) => m.poe(bola(0.02, 5), '#7a7580', [s * 0.18, 0.95 + k * 0.16, 0.14 * (1 - (s * s + k * k) * 0.3)], b)); cranio(m, 0.96, 0.17, 0.085, cab(0.6), { cor: '#f4ecd8', luz: '#ff3a1c', q: 9 });
  m.poe(cipo([[0.06, 1.22, -0.02], [0.13, 1.33, 0], [0.07, 1.41, 0.02], [0.13, 1.48, 0.02]], [0.017, 0.016, 0.016, 0.014], 8, 5), '#cdb68a', [0, 0, 0], mola(0.06, 1.2, 0)); m.poe(bola(0.055, 7), '#fff0a0', [0.13, 1.5, 0.02], { brilho: 1.6, ...mola(0.06, 1.2, 0) }); m.poe(cone(0.06, 0.17, 6), '#ff8a1c', [0.13, 1.57, 0.02], { brilho: 1.2, ...mola(0.06, 1.2, 0) });
}

function morcego(m) {
  const c = '#5a2a4a', s = '#331428', r = '#a8405c', h = cab(1.38, 0); m.de(PELO);
  m.poe(massa(15, (x, y, z) => [x * 0.21, y * 0.29, z * 0.2]), c, [0, 1.22, -0.02], { r: [0.25, 0, 0] }); roda(9, (x, z, i) => m.poe(cone(0.055, 0.2, 4), i % 2 ? '#8a5068' : '#6e3a54', [x * 0.15, 1.36, z * 0.13 + 0.03], { r: [z * 2.3, 0, -x * 2.3] })); // gola fofa
  m.poe(massa(15, (x, y, z) => [x * 0.2, y * 0.185, z * 0.19 + (z > 0 ? 0.03 * (1 - y * y) : 0)]), c, [0, 1.55, 0.07], h); m.de(PELE);
  m.poe(massa(10, (x, y, z) => [x * 0.1, y * 0.075, z * 0.09]), '#8a4a58', [0, 1.5, 0.25], h); m.poe(cipo([[0, 1.51, 0.33], [0, 1.58, 0.335], [0, 1.66, 0.29]], [0.045, 0.036, 0.004], 5, 6), r, [0, 0, 0], h); m.poe(massa(10, (x, y, z) => [x * 0.1, y * 0.065, z * 0.05]), '#26060c', [0, 1.42, 0.24], h); m.poe(massa(7, (x, y, z) => [x * 0.05, y * 0.02, z * 0.06]), '#d84a62', [0, 1.385, 0.27], h);
  m.par((l) => {
    m.poe(bola(0.022, 5), '#1c060c', [l * 0.035, 1.515, 0.34], h); olho(m, [l * 0.1, 1.61, 0.215], 0.05, h, { iris: '#ffb01c', brilha: 1.3, pele: s, ira: 0.6, branco: '#3a1010' });
    m.poe(cipo([[l * 0.048, 1.46, 0.29], [l * 0.05, 1.38, 0.31], [l * 0.045, 1.33, 0.295]], [0.017, 0.013, 0.002], 4, 5), '#fff4dc', [0, 0, 0], { ...h, tipo: OSSO });
    m.poe(pano([0, 0.5, 1].map((t) => [0, 0.33, 0.66, 1].map((k) => { const w = sin(min(1, k * 0.85 + 0.15) * PI); return [l * (0.08 + k * 0.2 + (t - 0.5) * 0.2 * w), 1.67 + k * 0.36 - (t - 0.5) * 0.1 * w * l * l, 0.05 + (t === 0.5 ? -0.05 : 0.04) * w]; }))), r, [0, 0, 0], { ...h, pinta: (x, y) => 0.7 + 0.35 * sin(y * 46) }); m.poe(cipo([[l * 0.17, 1.68, 0.05], [l * 0.35, 1.82, 0.05], [l * 0.28, 2.04, 0.05]], [0.03, 0.022, 0.006], 7, 5), c, [0, 0, 0], h);
    // asa: braço, dedos e a pele esticada entre eles
    const a = bate(l, 0.14, 1.4), O = [l * 0.14, 1.42, -0.02], co = [l * 0.46, 1.64, -0.1], pu = [l * 0.72, 1.86, -0.04], D = [[1.36, 1.72, -0.12], [1.3, 1.22, -0.16], [0.98, 0.96, -0.14], [0.6, 0.94, -0.12]].map(([x, y, z]) => [l * x, y, z]);
    m.poe(cipo([O, co, pu], [0.055, 0.036, 0.034], 8, 6), c, [0, 0, 0], { ...a, tipo: PELO }); m.poe(cipo([pu, [pu[0] + l * 0.04, pu[1] + 0.1, 0.04], [pu[0] - l * 0.01, pu[1] + 0.16, 0.1]], [0.026, 0.018, 0.002], 5, 5), '#e8dcc0', [0, 0, 0], { ...a, tipo: OSSO });
    const osso = D.map((d) => [0, 0.25, 0.5, 0.75, 1].map((t) => [pu[0] + (d[0] - pu[0]) * t + l * sin(t * PI) * 0.05, pu[1] + (d[1] - pu[1]) * t + sin(t * PI) * 0.035, pu[2] + (d[2] - pu[2]) * t])), corpo = [0, 0.25, 0.5, 0.75, 1].map((t) => [pu[0] + (l * 0.14 - pu[0]) * t, pu[1] + (1.02 - pu[1]) * t + 0.1 * sin(t * PI) * (1 - t), -0.08]);
    osso.forEach((o) => m.poe(cipo([o[0], o[2], o[4]], [0.022, 0.016, 0.005], 6, 4), s, [0, 0, 0], a)); const todas = [...osso, corpo], linhas = []; todas.forEach((o, i) => { if (i) { const b = todas[i - 1]; linhas.push(o.map((p, k) => { const t = k / 4, f = 1 - t * t * 0.2; return [pu[0] + ((p[0] + b[k][0]) / 2 - pu[0]) * f, pu[1] + ((p[1] + b[k][1]) / 2 - pu[1]) * f, (p[2] + b[k][2]) / 2 - t * 0.07]; })); } linhas.push(o); });
    m.poe(pano(linhas), '#8a2c48', [0, 0, 0], { ...a, pinta: (x, y) => 0.62 + 0.5 * hypot(x - pu[0], y - pu[1]) }); m.poe(cipo([[l * 0.08, 1.0, -0.04], [l * 0.09, 0.9, 0.03], [l * 0.08, 0.84, 0.0]], [0.03, 0.02, 0.006], 5, 5), s);
  });
}

function cogumelo(m) {
  const c = '#a02cc0', p = '#e8d6b8', e = '#a8906c', l2 = '#b8ff4a', h = cab(0.62), T = [];
  m.poe(massa(18, (x, y, z) => { const a = Math.atan2(x, z), g = y < 0 ? 1 - y * 0.45 : 1 - y * 0.12; return [x * 0.33 * g * (1 + 0.05 * sin(a * 7)), y * 0.44, z * 0.31 * g * (1 + 0.05 * sin(a * 7))]; }), p, [0, 0.54, 0], { pinta: (x, y) => 0.72 + y * 0.42 }); m.par((l) => { const k = membro(m, l, { x: 0.22, H: 0.34, r: [0.15, 0.13, 0.12], cor: p, sombra: e, q: 8 }); pe(m, l, 0.22, 0.14, e, '#5a4630', k, 0, 3); });
  // chapéu: pele, borda enrolada, lamelas por baixo e verrugas que brilham
  const alt = (r) => 1.02 + 0.56 * sqrt(max(0, 1 - r * r)) + 0.05 * sin(r * 9); m.poe(massa(28, (x, y, z) => { const a = Math.atan2(x, z), r = 0.86 * (1 + 0.045 * sin(a * 5) + 0.02 * sin(a * 13)); return [x * r, y > 0 ? y * 0.6 : y * 0.1, z * r]; }), c, [0, 1.0, 0], { ...h, brilho: 0.1, pinta: (x, y, z) => 0.66 + 0.5 * (1 - hypot(x, z) / 0.9) + 0.14 * sin(Math.atan2(x, z) * 9) }); m.poe(rosca(0.83, 0.055, 26), '#d873ee', [0, 0.985, 0], { r: DEITA, ...h });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI; T.push([0.3, 0.5, 0.7, 0.8].map((r, k) => [sin(a) * r, 0.93 - (k === 1 || k === 2 ? 0.05 : 0) * (i % 2 ? 1 : 0.2) + k * 0.012, cos(a) * r])); } T.push(T[0]); m.poe(pano(T), '#f4c8ee', [0, 0, 0], { ...h, pinta: (x, y, z) => 0.55 + 0.5 * (0.5 + 0.5 * sin(Math.atan2(x, z) * 22)) });
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.12 + 0.68 * sqrt(i / 15), t = 0.045 + sorte(i) * 0.075; m.poe(massa(8, (x, y, z) => [x * t * 1.15, y * t * 0.7, z * t * 1.15]), i % 3 ? l2 : '#eaffb0', [sin(a) * r, alt(r / 0.86) - 0.005, cos(a) * r], { r: [cos(a) * r * 1.2, 0, -sin(a) * r * 1.2], ...h, brilho: 0.75 }); }
  m.poe(rosca(0.36, 0.05, 18), '#f0ddc0', [0, 0.78, 0], { r: DEITA, e: [1, 1, 1.5] }); roda(11, (x, z, i) => m.poe(cone(0.06, 0.15 + (i % 3) * 0.04, 4), '#f0ddc0', [x * 0.38, 0.69, z * 0.37], { r: [PI + z * 0.25, 0, -x * 0.25] })); // saia do cogumelo
  m.poe(massa(14, (x, y, z) => [x * 0.22, y * 0.105 + x * x * 0.03, z * 0.1]), '#2c0a34', [0, 0.42, 0.35]); dentes(m, 7, 0.17, 0.5, 0.44, 0.085, {}, { curva: 0.05 }); dentes(m, 5, 0.13, 0.35, 0.43, 0.07, {}, { curva: 0.04, vira: -1 }); m.poe(cipo([[0.04, 0.37, 0.42], [0.08, 0.3, 0.52], [0.1, 0.18, 0.5]], [0.05, 0.05, 0.02], 7, 6), '#8aff5a', [0, 0, 0], { ...mola(0.05, 0.36, 0.4), brilho: 0.35 });
  m.par((l) => { olho(m, [l * 0.145, 0.65, 0.3], 0.085, {}, { iris: '#c83cff', pele: '#b09470', ira: 0.55, brilha: 0.9 }); const b = braco(l, 0.34, 0.66); m.poe(cipo([[l * 0.32, 0.64, 0.02], [l * 0.52, 0.52, 0.12], [l * 0.52, 0.42, 0.34]], [0.075, 0.06, 0.055], 8, 7), p, [0, 0, 0], b); mao(m, [l * 0.52, 0.42, 0.38], 0.075, p, '#6a5238', b, 3); });
  for (const [x, z, t] of [[-0.36, 0.2, 1], [0.38, -0.12, 0.8], [-0.24, -0.34, 0.7]]) { m.poe(cipo([[x, 0.2, z], [x * 1.2, 0.3, z * 1.2], [x * 1.25, 0.4, z * 1.25]], [0.03 * t, 0.024 * t, 0.024 * t], 4, 5), p); m.poe(massa(9, (a, y, b) => [a * 0.095 * t, max(-0.2, y) * 0.075 * t, b * 0.095 * t]), '#c85ae0', [x * 1.25, 0.4, z * 1.25], { brilho: 0.4 }); } // filhotes
}

export const COGUMELOS = { slime, morcego, cogumelo };
export const CABECA_COGUMELOS = { slime: [0.5, 0, 0.44], morcego: [1.58, 0.07, 0.21], cogumelo: [1.25, 0, 0.62] };
