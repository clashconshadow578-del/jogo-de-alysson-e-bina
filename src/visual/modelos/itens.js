// As peças que a Prilili veste. A chave é o id do conjunto; dentro, um desenho por espaço.
// Cada desenho recebe (m, cor da raridade, raridade de 0 a 4): quanto mais raro, mais enfeite e mais brilho.
import { Modelo, bola, caixa, cone, tubo, rosca, folha, pedra, cristal } from '../construtor.js';
import { P } from '../lote.js';
import { laco, pistolinha } from './prilili.js';

export const COR_RARIDADE = ['#b9adbd', '#69cf5f', '#46a6ff', '#c069ff', '#ffb02e'];

const CAB = { parte: P.cabeca, junta: [0, 1.2, 0] }, DEITA = [Math.PI / 2, 0, 0];
const asa = (l) => ({ parte: l < 0 ? P.asaE : P.asaD, junta: [l * 0.05, 1.05, -0.17] });
const PUNHO = (l) => [l * 0.05, 1.05, -0.17];
const luz = (r) => 0.35 + r * 0.22; // brilho das partes coloridas

// peça comprida ligando o ponto a ao ponto b
function liga(m, a, b, ra, rb, cor, op = {}, q = 6) {
  const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = Math.hypot(x, y, z);
  m.poe(tubo(rb, ra, +d.toFixed(3), q), cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { ...op, r: [Math.acos(y / d), Math.atan2(x, z), 0] });
}
const aponta = (a, b) => { const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return [Math.acos(y / Math.hypot(x, y, z)), Math.atan2(x, z), 0]; };
function gema(m, pos, cor, t, r, op = {}) { m.poe(cristal(t), cor, pos, { e: [0.8, 1.25, 0.8], brilho: luz(r), ...op }); }
function espinhos(m, n, raio, y, alt, larg, cor, op, abre = 0.3) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.283; m.poe(cone(larg, alt, 5), cor, [Math.sin(a) * raio, y + alt * 0.42, Math.cos(a) * raio - 0.02], { r: [Math.cos(a) * abre, 0, -Math.sin(a) * abre], ...op }); }
}
function cano(m, raio, comp, cor, z, op = {}, q = 7) { m.poe(tubo(raio, raio * 1.15, comp, q), cor, [0.3, 1.1, z], { r: DEITA, ...op }); }
const cabo = (m, cor) => m.poe(caixa(0.075, 0.2, 0.11), cor, [0.3, 0.99, 0.46], { r: [-0.25, 0, 0] });

const osso = {
  cabeca(m, c, r) {
    m.poe(rosca(0.3, 0.055, 16), '#cdbb93', [0, 1.85, -0.02], { r: DEITA, ...CAB });
    espinhos(m, 6 + r, 0.3, 1.88, 0.26 + r * 0.05, 0.06, '#efe4c8', CAB);
    for (const z of [0.33, -0.36]) { // caveirinha na frente e atrás
      m.poe(bola(0.13, 8), '#efe4c8', [0, 1.92, z], CAB); m.poe(caixa(0.13, 0.08, 0.12), '#efe4c8', [0, 1.81, z], CAB);
      m.par((l) => m.poe(bola(0.04, 5), c, [l * 0.055, 1.93, z + Math.sign(z) * 0.1], { brilho: luz(r), ...CAB }));
    }
  },
  corpo(m, c, r) {
    m.poe(caixa(0.07, 0.5, 0.07), '#cdbb93', [0, 0.96, -0.22]);
    for (let i = 0; i < 4; i++) m.poe(rosca(0.215 + i * 0.03, 0.026, 14), '#efe4c8', [0, 1.13 - i * 0.11, 0], { r: DEITA });
    m.par((l) => { m.poe(bola(0.12, 7), '#efe4c8', [l * 0.25, 1.17, 0]); m.poe(cone(0.05, 0.16 + r * 0.04, 5), '#cdbb93', [l * 0.33, 1.26, 0], { r: [0, 0, l * -0.7] }); });
    for (let i = 0; i < 1 + Math.min(3, r); i++) gema(m, [0, 1.16 - i * 0.13, -0.27], c, 0.055, r);
    gema(m, [0, 1.08, 0.24], c, 0.06, r);
  },
  asas(m, c, r) {
    m.par((l) => {
      const o = asa(l), E = [l * 0.5, 1.5, -0.3]; liga(m, PUNHO(l), E, 0.05, 0.04, '#cdbb93', o); m.poe(bola(0.075, 7), '#efe4c8', E, o);
      [[1.12, 1.98], [1.32, 1.6], [1.22, 1.18], [0.92, 0.86]].slice(0, 3 + (r > 1)).forEach(([x, y]) => { const f = [l * x, y, -0.42]; liga(m, E, f, 0.036, 0.022, '#efe4c8', o); m.poe(folha(0.62, 0.3, 0.02, 6), '#8f7f96', E, { r: aponta(E, [f[0], f[1] - 0.12, f[2]]), brilho: 0.05, ...o }); gema(m, f, c, 0.055 + r * 0.008, r, o); });
    });
  },
  mao(m, c, r) {
    cano(m, 0.05, 0.5, '#efe4c8', 0.66); cabo(m, '#8a7a58');
    for (const z of [0.42, 0.92]) for (const x of [-0.05, 0.05]) m.poe(bola(0.075, 7), '#efe4c8', [0.3 + x, 1.1, z]);
    gema(m, [0.3, 1.2, 0.66], c, 0.075, r); if (r > 1) for (const z of [0.55, 0.77]) m.poe(rosca(0.075, 0.018, 10), c, [0.3, 1.1, z], { brilho: luz(r) });
  },
};

const teia = {
  cabeca(m, c, r) {
    m.poe(rosca(0.31, 0.05, 16), '#33233f', [0, 1.82, -0.01], { r: DEITA, ...CAB });
    for (let i = 0; i < 8; i++) { const a = (i / 7 - 0.5) * 2.2, t = i % 2 ? 0.05 : 0.07; for (const l of [1, -1]) m.poe(bola(t, 6), c, [Math.sin(a) * 0.33, 1.86 + (i % 2) * 0.05, Math.cos(a) * 0.33 * l], { brilho: luz(r), ...CAB }); }
    m.par((l) => { for (let i = 0; i < 2 + (r > 2); i++) { const z = 0.12 - i * 0.16, k = [l * (0.52 + i * 0.05), 2.26 + i * 0.07, z * 1.6]; liga(m, [l * 0.27, 1.86, z], k, 0.04, 0.03, '#4a3360', CAB, 5); liga(m, k, [l * (0.72 + i * 0.05), 1.98, z * 2.2], 0.03, 0.008, '#33233f', CAB, 5); } });
  },
  corpo(m, c, r) {
    m.poe(bola(0.235, 10), '#33233f', [0, 1.01, 0], { e: [1, 1.12, 0.9] });
    for (let i = 0; i < 3; i++) m.poe(rosca(0.2 + (i === 1 ? 0.05 : 0.03), 0.013, 14), '#efeaff', [0, 1.14 - i * 0.12, 0], { r: DEITA, brilho: 0.15 });
    m.poe(bola(0.23, 9), '#33233f', [0, 0.92, -0.3], { e: [1, 1.15, 0.85] }); m.poe(cone(0.1, 0.16, 4), c, [0, 1.02, -0.49], { r: [Math.PI, 0, 0], brilho: luz(r) }); m.poe(cone(0.1, 0.16, 4), c, [0, 0.88, -0.49], { brilho: luz(r) });
    m.par((l) => m.poe(bola(0.1, 6), '#4a3360', [l * 0.24, 1.17, 0])); gema(m, [0, 1.05, 0.23], c, 0.06, r);
  },
  asas(m, c, r) {
    m.par((l) => { const o = asa(l); for (let i = 0; i < 3 + (r > 1); i++) {
      const k = [l * (0.72 - i * 0.04), 1.95 - i * 0.24, -0.35], f = [l * (1.42 - i * 0.05), 1.5 - i * 0.34, -0.4];
      liga(m, PUNHO(l), k, 0.055, 0.045, '#4a3360', o, 5); m.poe(bola(0.065, 6), c, k, { brilho: luz(r), ...o }); liga(m, k, f, 0.045, 0.01, '#33233f', o, 5);
    } });
  },
  mao(m, c, r) {
    m.poe(bola(0.15, 9), '#33233f', [0.3, 1.12, 0.58], { e: [1, 0.95, 1.35] }); cabo(m, '#4a3360'); cano(m, 0.045, 0.24, '#4a3360', 0.84);
    m.par((l) => { m.poe(cone(0.03, 0.18, 5), '#efeaff', [0.3 + l * 0.07, 1.04, 0.84], { r: [2, 0, 0] }); m.poe(bola(0.035, 5), c, [0.3 + l * 0.07, 1.2, 0.72], { brilho: luz(r) }); liga(m, [0.3 + l * 0.1, 1.15, 0.5], [0.3 + l * 0.28, 1.28, 0.5], 0.02, 0.008, '#33233f', {}, 4); });
    m.poe(bola(0.065, 6), c, [0.3, 1.1, 0.98], { brilho: luz(r) + 0.2 });
  },
};

const pedras = {
  cabeca(m, c, r) {
    m.poe(pedra(0.42), '#8f959c', [0, 1.8, -0.05], { e: [1.02, 0.7, 1.02], ...CAB }); m.poe(caixa(0.12, 0.2, 0.7), '#676e77', [0, 2.06, -0.06], CAB); m.poe(caixa(0.13, 0.05, 0.72), c, [0, 2.16, -0.06], { brilho: luz(r), ...CAB });
    m.par((l) => { m.poe(pedra(0.13), '#676e77', [l * 0.4, 1.9, -0.05], CAB); m.poe(cone(0.09, 0.3 + r * 0.05, 4), '#a9afb5', [l * 0.5, 2.06, -0.05], { r: [0, 0, l * -0.5], ...CAB }); m.poe(caixa(0.03, 0.16, 0.03), c, [l * 0.2, 1.86, 0.33], { brilho: luz(r), ...CAB }); m.poe(caixa(0.03, 0.16, 0.03), c, [l * 0.2, 1.86, -0.45], { brilho: luz(r), ...CAB }); });
  },
  corpo(m, c, r) {
    m.poe(caixa(0.48, 0.36, 0.4), '#8f959c', [0, 1.02, 0]); m.poe(caixa(0.4, 0.14, 0.42), '#676e77', [0, 0.82, 0]);
    m.par((l) => { m.poe(pedra(0.19), '#8f959c', [l * 0.34, 1.2, 0]); if (r > 1) m.poe(pedra(0.1), '#676e77', [l * 0.4, 1.38, 0]); m.poe(caixa(0.05, 0.05, 0.36), c, [l * 0.35, 1.21, 0], { brilho: luz(r) }); });
    for (const z of [0.21, -0.21]) { gema(m, [0, 1.05, z], c, 0.09, r); m.poe(caixa(0.3, 0.025, 0.02), c, [0, 0.9, z], { brilho: luz(r) }); }
  },
  asas(m, c, r) {
    m.par((l) => { const o = asa(l); [[0.42, 1.38, 0.2], [0.8, 1.62, 0.18], [1.12, 1.86, 0.14], [0.78, 1.2, 0.15], [1.12, 1.3, 0.12], [0.62, 0.9, 0.12]].slice(0, 4 + Math.min(2, r)).forEach(([x, y, t], i) => {
      m.poe(pedra(t), i % 2 ? '#676e77' : '#8f959c', [l * x, y, -0.3 - x * 0.1], { e: [1.25, 0.95, 0.5], r: [0, 0, l * 0.5], ...o }); m.poe(cristal(t * 0.42), c, [l * x, y, -0.37 - x * 0.1 - t * 0.2], { brilho: luz(r), ...o }); });
    });
  },
  mao(m, c, r) {
    cano(m, 0.12, 0.5, '#8f959c', 0.66, {}, 6); cabo(m, '#676e77'); m.poe(tubo(0.085, 0.085, 0.03, 6), '#17131c', [0.3, 1.1, 0.925], { r: DEITA });
    for (const z of [0.5, 0.7, 0.88].slice(0, 2 + (r > 1))) m.poe(rosca(0.13, 0.024, 8), c, [0.3, 1.1, z], { brilho: luz(r) }); m.poe(pedra(0.09), '#676e77', [0.3, 1.25, 0.58]);
  },
};

const gelo = {
  cabeca(m, c, r) {
    m.poe(rosca(0.3, 0.045, 16), '#ffd36a', [0, 1.84, -0.02], { r: DEITA, ...CAB }); const n = 7 + (r > 2 ? 2 : 0);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, h = (i % 2 ? 0.24 : 0.36) + r * 0.04; m.poe(cristal(1), i % 2 ? '#d8f3ff' : '#7cc4f5', [Math.sin(a) * 0.31, 1.88 + h * 0.6, Math.cos(a) * 0.31 - 0.02], { e: [0.075, h, 0.075], r: [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25], brilho: 0.25, ...CAB }); }
    for (const z of [0.33, -0.37]) gema(m, [0, 1.88, z], c, 0.085, r, CAB);
  },
  corpo(m, c, r) {
    m.poe(rosca(0.17, 0.085, 14), '#e8486c', [0, 1.2, 0], { r: DEITA }); m.poe(rosca(0.175, 0.03, 14), '#fff0f0', [0, 1.26, 0], { r: DEITA });
    m.poe(folha(0.55, 0.2, 0.06, 6), '#e8486c', [0.13, 1.2, 0.17], { r: [Math.PI - 0.2, 0, 0.1], parte: P.mola });
    for (const l of [-1, 0, 1]) { m.poe(folha(1.08, 0.5, 0.05, 8), l ? '#2f4fa8' : '#4468cc', [l * 0.1, 1.2, -0.2], { r: [Math.PI + 0.42, 0, l * -0.3], parte: P.mola }); gema(m, [l * 0.34, 0.33 + Math.abs(l) * 0.05, -0.62], c, 0.05 + r * 0.008, r, { parte: P.mola, junta: [l * 0.1, 1.2, -0.2] }); }
    gema(m, [0, 1.17, 0.27], c, 0.07, r);
  },
  asas(m, c, r) {
    m.par((l) => { const o = asa(l); [[0.35, 1.15], [0.7, 1.35], [1.05, 1.3], [1.45, 1.1], [1.85, 0.8]].slice(0, 4 + (r > 1)).forEach(([a, h], i) => {
      const f = [l * (0.12 + Math.sin(a) * h), 1.08 + Math.cos(a) * h, -0.4], e = PUNHO(l); m.poe(cristal(1), i % 2 ? '#d8f3ff' : '#7cc4f5', [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2, -0.3], { e: [0.1, h * 0.52, 0.06], r: aponta(e, f), brilho: 0.3, ...o }); gema(m, f, c, 0.05 + r * 0.008, r, o); }); });
  },
  mao(m, c, r) {
    m.poe(tubo(0.028, 0.034, 1.25, 6), '#6f86b8', [0.3, 1.2, 0.47]); for (const y of [0.98, 1.72]) m.poe(rosca(0.05, 0.022, 8), '#ffd36a', [0.3, y, 0.47], { r: DEITA });
    m.poe(cristal(1), '#bfeaff', [0.3, 2.02, 0.47], { e: [0.13, 0.28, 0.13], brilho: 0.4 }); for (let i = 0; i < 3 + (r > 1); i++) { const a = i / (3 + (r > 1)) * 6.283; m.poe(cristal(1), c, [0.3 + Math.sin(a) * 0.15, 1.84, 0.47 + Math.cos(a) * 0.15], { e: [0.045, 0.14, 0.045], r: [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5], brilho: luz(r) }); }
  },
};

const fogo = {
  cabeca(m, c, r) {
    m.par((l) => { const p = [[0.2, 1.84, 0], [0.44, 2.08, -0.08], [0.52, 2.38, -0.02], [0.42, 2.62, 0.12]].map(([x, y, z]) => [l * x, y, z]); liga(m, p[0], p[1], 0.11, 0.085, '#4a1a16', CAB); liga(m, p[1], p[2], 0.085, 0.055, '#7a2a1c', CAB); liga(m, p[2], p[3], 0.055, 0.01, c, { brilho: luz(r), ...CAB }); m.poe(rosca(0.095, 0.022, 8), c, p[1], { r: aponta(p[0], p[1]).map((v, i) => v + (i === 0 ? Math.PI / 2 : 0)), brilho: luz(r), ...CAB }); });
    for (let i = 0; i < 3 + Math.min(2, r); i++) m.poe(cone(0.07, 0.24 - i * 0.02, 4), i % 2 ? '#ff7a2a' : '#c8371f', [0, 2.0 - i * 0.12, -0.12 - i * 0.085], { r: [-0.5 - i * 0.35, 0, 0], brilho: 0.15, ...CAB });
  },
  corpo(m, c, r) {
    m.poe(bola(0.245, 10), '#b5301c', [0, 1.02, 0], { e: [1, 1.12, 0.92] }); for (let i = 0; i < 4; i++) m.poe(caixa(0.22 - i * 0.02, 0.05, 0.06), '#ffc46a', [0, 1.16 - i * 0.08, 0.2 + i * 0.006]);
    m.par((l) => { m.poe(bola(0.13, 7), '#8a2416', [l * 0.27, 1.17, 0]); m.poe(cone(0.05, 0.2 + r * 0.03, 5), c, [l * 0.36, 1.28, 0], { r: [0, 0, l * -0.7], brilho: luz(r) }); });
    const cauda = [[0, 0.78, -0.24], [0, 0.6, -0.5], [0, 0.52, -0.78], [0, 0.62, -1.04]], o = { parte: P.mola, junta: cauda[0] };
    for (let i = 0; i < 3; i++) { liga(m, cauda[i], cauda[i + 1], 0.12 - i * 0.03, 0.09 - i * 0.03, i % 2 ? '#8a2416' : '#b5301c', o); m.poe(cone(0.045, 0.13, 4), '#ff7a2a', [0, cauda[i + 1][1] + 0.1, cauda[i + 1][2]], o); }
    m.poe(cone(0.1, 0.24, 4), c, [0, 0.7, -1.12], { r: [-0.9, 0, 0], brilho: luz(r), ...o }); gema(m, [0, 1.1, -0.24], c, 0.08, r);
  },
  asas(m, c, r) {
    m.par((l) => { const o = asa(l), E = [l * 0.52, 1.72, -0.3]; liga(m, PUNHO(l), E, 0.065, 0.05, '#7a2a1c', o); m.poe(cone(0.05, 0.22, 5), c, [E[0], E[1] + 0.12, E[2]], { brilho: luz(r), ...o });
      [[1.3, 2.05], [1.52, 1.58], [1.36, 1.1], [0.95, 0.78]].slice(0, 3 + (r > 0)).forEach(([x, y], i) => { const f = [l * x, y, -0.42]; liga(m, E, f, 0.04, 0.016, '#7a2a1c', o, 5); m.poe(folha(+Math.hypot(f[0] - E[0], f[1] - E[1]).toFixed(2), 0.56, 0.02, 7), i % 2 ? '#ff6a2a' : '#d8401f', E, { r: aponta(E, [f[0], f[1] - 0.14, f[2]]), brilho: 0.12 + r * 0.05, ...o }); if (r > 1) gema(m, f, c, 0.05, r, o); }); });
  },
  mao(m, c, r) {
    m.poe(caixa(0.2, 0.18, 0.32), '#b5301c', [0.3, 1.12, 0.6]); cabo(m, '#4a1a16'); m.poe(caixa(0.17, 0.07, 0.26), '#b5301c', [0.3, 1.19, 0.86], { r: [-0.15, 0, 0] }); m.poe(caixa(0.15, 0.05, 0.22), '#8a2416', [0.3, 1.03, 0.84], { r: [0.2, 0, 0] });
    m.par((l) => { m.poe(cone(0.035, 0.2 + r * 0.03, 5), c, [0.3 + l * 0.08, 1.27, 0.48], { r: [-0.9, 0, l * -0.2], brilho: luz(r) }); m.poe(bola(0.035, 5), '#ffe14d', [0.3 + l * 0.09, 1.2, 0.72], { brilho: 1 }); m.poe(cone(0.018, 0.07, 4), '#fff6dc', [0.3 + l * 0.055, 1.13, 0.95], { r: [Math.PI, 0, 0] }); });
    m.poe(bola(0.075, 7), '#ffb04a', [0.3, 1.1, 0.86], { brilho: 1.2 });
  },
};

export const PECAS = { osso, teia, pedra: pedras, gelo, fogo };
const PADRAO = { cabeca: laco, mao: pistolinha }; // sem item: laço rosa e pistolinha

// Malha pronta de uma peça. Sem item devolve a de sempre (ou nada, se o espaço nasce vazio).
export function peca(espaco, conjunto, rar) {
  const m = new Modelo();
  if (conjunto) PECAS[conjunto][espaco](m, COR_RARIDADE[rar], rar);
  else if (PADRAO[espaco]) PADRAO[espaco](m);
  else return null;
  return m.geo();
}
