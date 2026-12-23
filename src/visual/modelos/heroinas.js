// A cara de cada personagem de conteudo/heroinas.js. O corpo é o da Prilili (prilili.js); aqui mudam pele, cabelo, roupa, enfeite e asas.
//   roupa = some quando ela veste um item no corpo   enfeite = some quando veste um item na cabeça   costas = nunca some (é o que mais aparece no jogo)
//   voz e porte ficam em conteudo/heroinas.js
import { Modelo, bola, caixa, cone, cristal, rosca, folha, tubo, cipo, massa } from '../construtor.js';
import { P } from '../lote.js';
import { corpo, cabeca, fios, bracos, laco, asas } from './prilili.js';
import { CAB, liga, DEITA } from './pecas.js';

const { sin, cos, PI } = Math, roda = (n, fn) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; fn(sin(a), cos(a), i, a); } };
const MOLA = (y) => ({ parte: P.mola, junta: [0, y, 0] });
// saia armada: camadas de gomos
const saia = (m, cores, r = 0.3, y = 0.62, h = 0.3) => cores.forEach((c, k) => m.poe(tubo(0.2 + k * 0.01, r + k * 0.045, h, 14), c, [0, y - k * 0.07, 0.02], { ...MOLA(0.8), brilho: 0.06 }));
// faixa de miss: dá a volta inteira, para aparecer de costas também
const faixa = (m, cor, borda) => { m.poe(rosca(0.265, 0.042, 22), cor, [0, 0.95, 0.02], { r: [PI / 2 + 0.1, 0.62, 0], e: [1, 1.12, 1.7], brilho: 0.15 }); m.poe(rosca(0.262, 0.05, 22), borda, [0, 0.95, 0.02], { r: [PI / 2 + 0.1, 0.62, 0], e: [0.99, 1.1, 1.2] }); };
const coroa = (m, cor, y, r, pedra, n = 7) => { m.poe(tubo(r, r * 0.94, 0.09, 14), cor, [0, y, -0.02], { brilho: 0.5, ...CAB }); roda(n, (s, c, i) => { m.poe(cone(0.045, i % 2 ? 0.17 : 0.24, 5), cor, [s * r, y + 0.12, c * r - 0.02], { brilho: 0.5, ...CAB }); m.poe(bola(0.028, 6), i % 2 ? '#ffffff' : pedra, [s * r, y + (i % 2 ? 0.2 : 0.25), c * r - 0.02], { brilho: 1.1, ...CAB }); }); };
const mecha = (m, pts, r, cor) => m.poe(cipo(pts, r, 14, 7), cor, [0, 0, 0], { parte: P.mola, junta: pts[0] });

export const VISUAL = {
  prilili: { cores: { pele: '#f2c4c4', sombra: '#c98f95', dentro: '#f58fa2', folhas: ['#5c7f3a', '#456b33', '#7a9a45'] }, fios: ['#fff0ea', 30, 0.34], enfeite: laco },
  priki: {
    cores: { pele: '#c9bfe8', sombra: '#8f83bb', dentro: '#a68be0', folhas: ['#7a5636', '#5c4028', '#94703f'] }, fios: ['#6a4a34', 26, 0.22], orelha: 0.92, bravo: false, asas: ['#d8e8ff', '#c4d0ff', '#8aa0e8'],
    costas(m) { // a concha de caracol da moto, usada de mochila
      const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * 4.4 * PI, R = 0.34 * (1 - t) ** 0.8 + 0.02; pts.push([cos(a) * R * 0.16 + (t - 0.5) * 0.05, 1.0 + sin(a) * R, -0.42 + cos(a) * R]); }
      m.poe(cipo(pts, [0.15, 0.125, 0.09, 0.06, 0.03], 60, 9), '#e8a05a', [0, 0, 0], { pinta: (x, y, z) => 0.78 + 0.3 * sin(Math.atan2(y - 1, z + 0.42) * 7) }); m.par((l) => { m.poe(bola(0.075, 8), '#ffd24a', [l * 0.2, 0.86, -0.32], { brilho: 0.5 }); m.poe(rosca(0.2, 0.02, 14, 2.4), '#5c3a20', [l * 0.16, 1.05, -0.02], { r: [0, PI / 2, 0.4] }); }); m.poe(bola(0.05, 7), '#ff3f4a', [0, 0.72, -0.62], { brilho: 1.3 });
    },
    roupa(m) { m.poe(bola(0.235, 11), '#3a6a8a', [0, 1.0, 0], { e: [1, 1.05, 0.9] }); m.poe(rosca(0.13, 0.045, 12), '#e8c040', [0, 1.19, 0.01], { r: DEITA }); m.par((l) => m.poe(folha(0.22, 0.14, 0.04, 6), '#e8c040', [0, 1.12, 0.21], { r: [0, 0, l * 1.7 + PI * 0], ...MOLA(1.12) })); },
    enfeite(m) { m.par((l) => { m.poe(tubo(0.15, 0.15, 0.1, 13), '#e0404a', [l * 0.37, 1.6, -0.02], { r: [0, 0, PI / 2], ...CAB }); m.poe(tubo(0.09, 0.09, 0.12, 11), '#ffe0b0', [l * 0.38, 1.6, -0.02], { r: [0, 0, PI / 2], brilho: 0.3, ...CAB }); }); m.poe(rosca(0.4, 0.035, 18, PI), '#2a2030', [0, 1.6, -0.02], CAB); m.poe(tubo(0.2, 0.2, 0.03, 18), '#17131c', [0.1, 2.05, -0.02], { r: [PI / 2 - 0.2, 0, 0.3], ...CAB }); m.poe(tubo(0.07, 0.07, 0.036, 12), '#ff7a3a', [0.1, 2.05, -0.02], { r: [PI / 2 - 0.2, 0, 0.3], brilho: 0.4, ...CAB }); },
  },
  miss: {
    cores: { pele: '#f8ccd0', sombra: '#cc929c', dentro: '#ff94b0', folhas: null }, fios: ['#ffe2a0', 20, 0.24], bravo: false, asas: ['#fff0c8', '#ffd0ea', '#ffc040'],
    roupa(m) { m.poe(bola(0.225, 12), '#fff4fa', [0, 1.0, 0], { e: [1, 1.05, 0.92] }); saia(m, ['#ffb8dc', '#fff4fa', '#ff8cc4'], 0.4, 0.66, 0.3); faixa(m, '#ff4f9a', '#ffd24a'); m.par((l) => m.poe(bola(0.14, 10), '#ffb8dc', [l * 0.21, 1.13, 0], { e: [1, 0.85, 1] })); m.poe(cristal(0.06), '#7cf0ff', [0.19, 1.13, 0.2], { brilho: 1 }); },
    enfeite(m) { roda(9, (s, c, i) => m.poe(bola(0.13, 8), i % 2 ? '#ffe2a0' : '#f4c870', [s * 0.24, 1.82 + (i % 3) * 0.05, c * 0.24 - 0.08], CAB)); m.poe(bola(0.2, 10), '#ffe2a0', [0, 1.92, -0.1], CAB); coroa(m, '#ffd24a', 2.06, 0.2, '#ff4f9a'); m.par((l) => { m.poe(folha(0.32, 0.22, 0.07, 8), '#ff4f9a', [l * 0.04, 1.8, -0.36], { r: [0.2, 0, l * -1.5], ...CAB }); mecha(m, [[l * 0.32, 1.72, 0.02], [l * 0.42, 1.5, 0.08], [l * 0.34, 1.32, 0.04]], [0.07, 0.06, 0.02], '#ffe2a0'); }); },
  },
  lilika: {
    cores: { pele: '#f4d8b0', sombra: '#c49a6c', dentro: '#f0a070', folhas: null }, fios: ['#ffd24a', 8, 0.16], orelha: 1.08, asas: ['#ffe48a', '#ffb84a', '#c8781a'],
    roupa(m) { m.poe(bola(0.225, 12), '#7a2a9a', [0, 1.0, 0], { e: [1, 1.05, 0.92] }); saia(m, ['#7a2a9a', '#a040c0'], 0.27, 0.62, 0.42); faixa(m, '#17131c', '#ffd24a'); m.poe(rosca(0.15, 0.05, 12), '#ff4f7a', [0, 1.2, 0], { r: DEITA, brilho: 0.2 }); for (let i = 0; i < 7; i++) m.poe(folha(0.24, 0.12, 0.04, 6), i % 2 ? '#ff4f7a' : '#ff7a9a', [sin(i * 0.9) * 0.15, 1.18, cos(i * 0.9) * 0.15], { r: [1.1, i * 0.9, 0], ...MOLA(1.18) }); },
    enfeite(m) { // topete armado de laquê
      const c = '#ffc93c', d = '#e89a1c'; m.poe(massa(16, (x, y, z) => [x * 0.36, y * 0.26, z * 0.36]), c, [0, 1.84, -0.1], CAB); m.poe(massa(16, (x, y, z) => [x * 0.3 * (1 + 0.08 * sin(y * 9)), y * 0.36, z * 0.3]), c, [0, 2.12, -0.12], CAB); m.poe(bola(0.19, 11), d, [0, 2.44, -0.12], CAB); for (let i = 0; i < 3; i++) m.poe(rosca(0.27 - i * 0.05, 0.045, 14), d, [0, 1.98 + i * 0.17, -0.12], { r: DEITA, ...CAB });
      m.par((l) => mecha(m, [[l * 0.32, 1.78, 0.06], [l * 0.45, 1.55, 0.12], [l * 0.36, 1.3, 0.1], [l * 0.44, 1.12, 0.14]], [0.08, 0.075, 0.06, 0.02], c)); m.poe(rosca(0.3, 0.03, 16, PI), '#e8f0ff', [0, 1.86, 0.18], { r: [-0.4, 0, 0], brilho: 0.8, ...CAB }); for (let i = -1; i < 2; i++) m.poe(cristal(0.055), '#c04aff', [i * 0.15, 2.13 - Math.abs(i) * 0.05, 0.12], { brilho: 1.2, ...CAB }); m.poe(bola(0.03, 6), '#3a1a10', [0.13, 1.4, 0.4], CAB);
    },
  },
  belladonna: {
    cores: { pele: '#b8d0a8', sombra: '#7a9a78', dentro: '#a060b8', folhas: ['#3a1a58', '#54246e', '#2a3a28'] }, fios: ['#3a1a58', 26, 0.26], bravo: true, asas: ['#a060d8', '#5a2a8a', '#e08aff'],
    roupa(m) { m.poe(bola(0.225, 12), '#3a1a58', [0, 1.0, 0], { e: [1, 1.05, 0.92] }); curvaCipo(m, [[-0.2, 1.16, 0.08], [0.05, 1.0, 0.24], [0.22, 0.86, 0.1], [0.05, 0.72, -0.24], [-0.24, 0.62, 0.05]], '#4f8a3a'); [[0.05, 1.0, 0.25], [0.24, 0.86, 0.1], [0.05, 0.74, -0.27], [-0.2, 1.14, -0.12]].forEach((p) => m.poe(bola(0.045, 7), '#120818', p, { brilho: 0.05 })); },
    costas(m) { for (let i = -1; i < 2; i++) m.poe(folha(0.62, 0.3, 0.04, 8), i ? '#54246e' : '#3a1a58', [i * 0.09, 1.16, -0.2], { r: [PI - 0.35, 0, i * -0.35], ...MOLA(1.16) }); },
    enfeite(m) { roda(6, (s, c, i, a) => { m.poe(folha(0.62, 0.42, 0.06, 9), i % 2 ? '#8a3ac0' : '#6a2a9a', [0, 2.02, -0.04], { r: [2.0, a, 0], brilho: 0.12, ...CAB }); m.poe(cone(0.03, 0.2, 5), '#c880ff', [s * 0.42, 1.86, c * 0.42 - 0.04], { r: [2.3, a, 0], brilho: 0.5, ...CAB }); }); m.poe(tubo(0.05, 0.13, 0.2, 9), '#4f8a3a', [0, 2.12, -0.04], CAB); liga(m, [0, 2.2, -0.04], [0.1, 2.44, -0.08], 0.035, 0.025, '#4f8a3a', CAB, 6); m.poe(bola(0.09, 10), '#140a1c', [0.3, 1.98, 0.2], { brilho: 0.08, ...CAB }); m.poe(bola(0.022, 5), '#d8b0ff', [0.33, 2.03, 0.27], { brilho: 1.2, ...CAB }); },
  },
  tempestade: {
    cores: { pele: '#eec4d2', sombra: '#b88aa4', dentro: '#e88ab0', folhas: ['#3a5a8a', '#2a4470', '#5a80b4'] }, fios: ['#dff0ff', 18, 0.2], bravo: false, asas: ['#a8d8ff', '#7aa8ff', '#ffe14d'],
    costas(m) { m.poe(massa(16, (x, y, z) => [x * 0.36 * (1 + (y < 0 ? -y * 0.35 : 0)), y * 0.44, z * 0.1 - 0.02 * y]), '#ffc92e', [0, 0.9, -0.27], MOLA(1.2)); m.poe(caixa(0.1, 0.24, 0.03), '#4a62d0', [0.03, 0.98, -0.385], { r: [0.05, 0, -0.45], brilho: 0.6, ...MOLA(1.2) }); m.poe(caixa(0.1, 0.24, 0.03), '#4a62d0', [-0.03, 0.8, -0.4], { r: [0.05, 0, -0.45], brilho: 0.6, ...MOLA(1.2) }); },
    roupa(m) { m.poe(bola(0.25, 12), '#ffc92e', [0, 1.0, 0], { e: [1, 1.08, 0.94] }); for (let i = 0; i < 3; i++) m.poe(bola(0.032, 6), '#ffffff', [0, 1.14 - i * 0.12, 0.235 + i * 0.004]); m.par((l) => { m.poe(bola(0.135, 9), '#4a62d0', [l * 0.13, 0.08, 0.08], { e: [0.95, 0.9, 1.65], parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.13, 0.55, 0] }); m.poe(tubo(0.085, 0.09, 0.2, 9), '#4a62d0', [l * 0.13, 0.2, 0.01], { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.13, 0.55, 0] }); }); },
    enfeite(m) { m.poe(massa(16, (x, y, z) => [x * 0.42, y * 0.36, z * 0.42]), '#ffc92e', [0, 1.72, -0.12], CAB); m.poe(tubo(0.42, 0.56, 0.07, 18), '#ffb41a', [0, 1.8, -0.06], { r: [0.12, 0, 0], ...CAB }); m.poe(cone(0.1, 0.18, 9), '#ffc92e', [0, 2.12, -0.12], CAB); m.poe(bola(0.13, 9), '#dfe8ff', [0.3, 2.06, 0.02], { brilho: 0.3, ...CAB }); m.poe(bola(0.1, 9), '#ffffff', [0.42, 2.02, 0.02], { brilho: 0.3, ...CAB }); m.poe(bola(0.1, 9), '#c8d8ff', [0.19, 2.03, 0.06], { brilho: 0.3, ...CAB }); m.poe(caixa(0.05, 0.13, 0.03), '#ffe14d', [0.31, 1.9, 0.12], { r: [0, 0, -0.45], brilho: 1.4, ...CAB }); },
  },
  kiki: {
    cores: { pele: '#ffcf9a', sombra: '#d8925a', dentro: '#ff9a5a', folhas: ['#ff7a3a', '#ffb02e', '#ff5a4a'] }, fios: ['#ff7a3a', 14, 0.2], orelha: 1.18, bravo: false, asas: ['#fff0a0', '#ffd0a0', '#ff8a3a'],
    roupa(m) { m.poe(bola(0.222, 11), '#ff5a4a', [0, 1.0, 0], { e: [1, 1.02, 0.9] }); m.poe(rosca(0.235, 0.03, 16), '#ffffff', [0, 1.03, 0], { r: DEITA, brilho: 0.2 }); m.par((l) => { const j = { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.13, 0.55, 0] }; m.poe(bola(0.11, 8), '#38b0ff', [l * 0.13, 0.06, 0.07], { e: [0.9, 0.65, 1.7], ...j }); m.poe(folha(0.22, 0.12, 0.03, 6), '#ffffff', [l * 0.18, 0.1, -0.02], { r: [-1.1, 0, l * -0.5], brilho: 0.4, ...j }); }); },
    costas(m) { m.poe(caixa(0.26, 0.3, 0.03), '#ffffff', [0, 0.98, -0.19]); m.poe(caixa(0.05, 0.2, 0.034), '#ff5a4a', [0.0, 0.98, -0.192]); },
    enfeite(m) { m.par((l) => { m.poe(bola(0.2, 12), '#ff7a3a', [l * 0.27, 1.98, -0.06], CAB); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.poe(cone(0.06, 0.16, 5), '#ffa04a', [l * 0.27 + sin(a) * 0.17, 1.98 + cos(a) * 0.17, -0.06], { r: [0, 0, -a], ...CAB }); } m.poe(rosca(0.1, 0.035, 10), '#38b0ff', [l * 0.2, 1.86, -0.05], { r: [PI / 2, l * 0.7, 0], brilho: 0.4, ...CAB }); }); m.poe(rosca(0.375, 0.045, 18), '#38b0ff', [0, 1.72, -0.01], { r: [PI / 2 - 0.12, 0, 0], ...CAB }); m.par((l) => m.poe(rosca(0.1, 0.03, 12), '#ffffff', [l * 0.12, 1.8, 0.35], { r: [-0.3, 0, 0], brilho: 0.4, ...CAB })); },
  },
  blili: {
    cores: { pele: '#b8e4e8', sombra: '#78a8b8', dentro: '#7ac8f0', folhas: null }, fios: ['#5a7aff', 12, 0.2], bravo: false, asas: ['#ff9af0', '#8af0ff', '#ffffff'],
    roupa(m) { m.poe(bola(0.23, 12), '#c8cee8', [0, 1.0, 0], { e: [1, 1.05, 0.92], brilho: 0.25 }); saia(m, ['#ff5ac8', '#8a5aff'], 0.34, 0.66, 0.26); for (let i = 0; i < 9; i++) { const a = i * 0.7; m.poe(cristal(0.035), i % 2 ? '#7cf0ff' : '#ffffff', [sin(a) * 0.235, 0.9 + (i % 3) * 0.1, cos(a) * 0.225], { brilho: 1.2 }); } },
    costas(m) { for (const l of [-0.17, 0, 0.17]) mecha(m, [[l * 0.9, 1.72, -0.28], [l * 1.3, 1.35, -0.42], [l * 1.1, 0.95, -0.36], [l * 1.7, 0.62, -0.46]], [0.12, 0.12, 0.09, 0.02], l ? '#5a7aff' : '#8a5aff'); },
    enfeite(m) { m.poe(massa(15, (x, y, z) => [x * 0.39, y * 0.3, z * 0.38]), '#5a7aff', [0, 1.75, -0.09], CAB); m.par((l) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.poe(cone(0.055, 0.13, 4), '#ff5ac8', [l * 0.19 + sin(a) * 0.08, 1.57 + cos(a) * 0.08, 0.42], { r: [0, 0, -a], e: [1, 1, 0.4], brilho: 0.7, ...CAB }); } m.poe(bola(0.075, 8), '#ffb0f0', [l * 0.19, 1.57, 0.42], { e: [1, 1, 0.4], brilho: 0.6, ...CAB }); }); m.poe(rosca(0.4, 0.03, 18, PI), '#ffffff', [0, 1.62, -0.04], { brilho: 0.4, ...CAB }); m.poe(bola(0.08, 8), '#ffffff', [-0.4, 1.58, -0.02], { brilho: 0.4, ...CAB }); m.poe(cipo([[-0.4, 1.52, 0.02], [-0.36, 1.34, 0.26], [-0.18, 1.27, 0.44]], [0.015, 0.014, 0.014], 10, 5), '#ffffff', [0, 0, 0], CAB); m.poe(bola(0.045, 7), '#ff3f92', [-0.17, 1.27, 0.45], { brilho: 1, ...CAB }); m.poe(cristal(0.13), '#ffe14d', [0.2, 2.02, 0.05], { brilho: 1, ...CAB }); },
  },
  nikki: {
    cores: { pele: '#c8d49a', sombra: '#8c9a5c', dentro: '#c88a5a', folhas: ['#6a4a28', '#8a6434', '#54381c'] }, fios: ['#6a4a28', 14, 0.18], orelha: 0.94, asas: ['#e8c890', '#c89a5a', '#8a5a2a'],
    roupa(m) { m.poe(bola(0.25, 11), '#7a5230', [0, 1.0, 0], { e: [1.02, 1.08, 0.95], pinta: (x, y) => 0.8 + 0.3 * sin(y * 40 + x * 9) }); m.poe(rosca(0.27, 0.04, 14), '#4fae5a', [0, 0.82, 0.02], { r: DEITA }); m.par((l) => { m.poe(massa(11, (x, y, z) => [x * 0.17, y * 0.12 + 0.02, z * 0.17]), '#8a5a2a', [l * 0.29, 1.18, 0]); m.poe(cone(0.04, 0.14, 6), '#5a3a1a', [l * 0.31, 1.32, 0], { r: [0, 0, l * -0.4] }); }); },
    costas(m) { m.poe(massa(15, (x, y, z) => [x * 0.3, y * 0.34, z * 0.09]), '#8a6434', [0, 0.98, -0.32], { pinta: (x, y) => 0.75 + 0.35 * sin(Math.hypot(x, y - 0.98) * 38) }); m.poe(rosca(0.29, 0.035, 18), '#4fae5a', [0, 0.98, -0.31], { e: [1, 1.12, 1] }); m.poe(cristal(0.07), '#9aff5a', [0, 0.98, -0.42], { brilho: 0.9 }); },
    enfeite(m) { m.poe(massa(18, (x, y, z) => [x * 0.46, y > 0 ? y * 0.36 : y * 0.09, z * 0.46]), '#7a4a22', [0, 1.78, -0.03], { pinta: (x, y, z) => 0.72 + 0.34 * (sin(x * 26 + y * 22) * sin(z * 26 - y * 22)), ...CAB }); m.poe(rosca(0.45, 0.05, 20), '#5a3416', [0, 1.76, -0.03], { r: DEITA, ...CAB }); liga(m, [0, 2.1, -0.03], [0.07, 2.34, -0.06], 0.05, 0.035, '#5a3416', CAB, 7); m.poe(folha(0.34, 0.18, 0.04, 7), '#4fae5a', [0.06, 2.26, -0.05], { r: [0, 0, -1.2], ...CAB }); m.par((l) => m.poe(cone(0.07, 0.26, 7), '#e8dcc0', [l * 0.44, 1.92, 0.02], { r: [0, 0, l * -0.75], ...CAB })); },
  },
};
function curvaCipo(m, pts, cor) { m.poe(cipo(pts, [0.02, 0.025, 0.025, 0.02, 0.01], 24, 6), cor); }

// segura = item na outra mão   vestida = falso quando um item de corpo está por cima
export function modeloHeroina(id, segura = false, vestida = true) {
  const v = VISUAL[id], m = new Modelo(), cores = { q: 14, orelha: v.orelha ?? 1, bravo: v.bravo ?? true, ...v.cores };
  if (!vestida && !cores.folhas) cores.folhas = ['#c8a0b8', '#a87a98', '#d8b8c8'];
  corpo(m, cores); cabeca(m, cores); fios(m, ...v.fios); bracos(m, cores, segura); v.costas?.(m); if (vestida) v.roupa?.(m); return m.geo();
}
export function enfeite(id) { const m = new Modelo(); VISUAL[id].enfeite(m); return m.geo(); }
export const modeloAsas = (id) => asas(VISUAL[id].asas);
