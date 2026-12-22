// A Prilili e as fadinhas do exército.
import { Modelo, bola, caixa, cone, tubo, folha, cristal } from '../construtor.js';
import { P } from '../lote.js';

// números "aleatórios" fixos, para o cabelo sair sempre igual
const r = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };

function corpo(m, { pele, sombra, dentro, folhas, q }) {
  m.par((l) => {
    const j = [l * 0.13, 0.55, 0];
    m.poe(tubo(0.075, 0.05, 0.3, 6), pele, [l * 0.13, 0.42, 0.01], { parte: l < 0 ? P.pernaE : P.pernaD, junta: j });
    m.poe(bola(0.065, 6), sombra, [l * 0.13, 0.28, 0.03], { parte: l < 0 ? P.pernaE : P.pernaD, junta: j }); // joelho ossudo
    m.poe(tubo(0.05, 0.04, 0.26, 6), pele, [l * 0.13, 0.15, 0], { parte: l < 0 ? P.pernaE : P.pernaD, junta: j });
    m.poe(bola(0.1, 7), pele, [l * 0.13, 0.04, 0.07], { e: [0.8, 0.45, 1.6], parte: l < 0 ? P.pernaE : P.pernaD, junta: j });
  });
  m.poe(bola(0.29, q), pele, [0, 0.74, 0.03], { e: [1, 1.02, 1] });      // barriguinha
  m.poe(bola(0.2, q), pele, [0, 1.02, 0], { e: [1, 1.1, 0.8] });         // peito magrelo
  m.poe(bola(0.03, 5), sombra, [0, 0.72, 0.32]);                          // umbigo
  for (let i = 0; i < 9; i++) {                                           // saia de folhas
    const a = i / 9 * 6.283;
    m.poe(folha(0.42, 0.26, 0.05, 6), folhas[i % folhas.length], [Math.sin(a) * 0.25, 0.76, Math.cos(a) * 0.25 + 0.02], { r: [Math.PI - 0.45, a, 0], parte: P.mola });
  }
}

function cabeca(m, { pele, sombra, dentro, q, orelha = 1, bravo = true }) {
  const b = { parte: P.cabeca, junta: [0, 1.2, 0] };
  m.poe(tubo(0.09, 0.11, 0.2, 6), pele, [0, 1.22, 0]);
  m.poe(bola(0.37, q + 2), pele, [0, 1.55, 0], { e: [1, 1.04, 0.96], ...b });
  m.poe(bola(0.2, q), pele, [0, 1.4, 0.22], { e: [1.15, 0.8, 0.9], ...b });
  // nariz de bico, comprido e torto para baixo
  m.poe(bola(0.1, 7), sombra, [0, 1.47, 0.38], b);
  m.poe(cone(0.09, 0.46, 8), pele, [0, 1.36, 0.55], { r: [2.05, 0, 0], ...b });
  m.poe(cone(0.035, 0.12, 6), dentro, [0, 1.25, 0.76], { r: [2.35, 0, 0], ...b });
  m.poe(bola(0.08, 6), sombra, [0, 1.28, 0.36], { e: [1.4, 0.3, 0.6], ...b }); // boca
  m.par((l) => {
    m.poe(bola(0.135, 8), sombra, [l * 0.175, 1.56, 0.265], { e: [1, 1, 0.6], ...b });
    m.poe(bola(0.115, 9), '#08050a', [l * 0.18, 1.56, 0.3], b);
    m.poe(bola(0.034, 5), '#ffffff', [l * 0.18 + 0.035, 1.61, 0.395], { brilho: 0.8, ...b });
    m.poe(bola(0.018, 5), '#ffffff', [l * 0.18 - 0.04, 1.525, 0.4], { brilho: 0.5, ...b });
    if (bravo) m.poe(caixa(0.24, 0.05, 0.08), sombra, [l * 0.17, 1.695, 0.315], { r: [0, 0, l * 0.42], ...b });
    m.poe(caixa(0.2, 0.025, 0.05), sombra, [l * 0.08, 1.79, 0.29], { r: [-0.3, 0, l * 0.12], ...b }); // rugas da testa
    // orelhão de morcego
    const oj = { parte: P.mola, junta: [l * 0.3, 1.58, -0.02] };
    m.poe(folha(0.98 * orelha, 0.5, 0.13, q + 2), pele, [l * 0.29, 1.54, -0.02], { r: [0.12, l * -0.25, l * -0.92], ...oj });
    m.poe(folha(0.8 * orelha, 0.34, 0.1, q), dentro, [l * 0.35, 1.585, 0.035], { r: [0.12, l * -0.25, l * -0.92], ...oj });
  });
}

function fios(m, cor, n, alt) { // cabelinho ralo e arrepiado
  for (let i = 0; i < n; i++) {
    const a = r(i) * 6.283, d = 0.12 + r(i + 40) * 0.24, y = 1.55 + Math.sqrt(Math.max(0, 0.14 - d * d)) + 0.02;
    m.poe(cone(0.011, alt * (0.6 + r(i + 80) * 0.7), 3), cor, [Math.sin(a) * d, y + alt * 0.2, Math.cos(a) * d - 0.04], { r: [Math.cos(a) * d * 1.8, 0, -Math.sin(a) * d * 2.2], parte: P.mola, junta: [0, 1.7, 0] });
  }
}

export function prilili() {
  const cores = { pele: '#f2c4c4', sombra: '#c98f95', dentro: '#f58fa2', folhas: ['#5c7f3a', '#456b33', '#7a9a45'], q: 14 };
  const m = new Modelo();
  corpo(m, cores); cabeca(m, cores); fios(m, '#fff0ea', 30, 0.34);
  // braços
  m.poe(tubo(0.045, 0.04, 0.36, 6), cores.pele, [-0.27, 0.95, 0.02], { r: [0, 0, -0.45], parte: P.bracoE, junta: [-0.18, 1.1, 0] });
  m.poe(bola(0.06, 6), cores.pele, [-0.35, 0.77, 0.03], { parte: P.bracoE, junta: [-0.18, 1.1, 0] });
  m.poe(tubo(0.045, 0.04, 0.44, 6), cores.pele, [0.26, 1.02, 0.22], { r: [1.4, 0, 0.18] });
  m.poe(bola(0.07, 6), cores.pele, [0.3, 1.0, 0.44]);
  return m.geo();
}

// O que ela usa quando não tem item: laço rosa na cabeça e pistolinha na mão (peças soltas, ver itens.js).
export function laco(m) {
  const cor = '#ff3f92', cor2 = '#e02476', lj = { parte: P.mola, junta: [0, 1.95, -0.05] };
  m.par((l) => {
    m.poe(folha(0.62, 0.46, 0.2, 10), cor, [l * 0.03, 1.94, -0.04], { r: [0.1, 0, l * -1.18], ...lj });
    m.poe(folha(0.4, 0.24, 0.22, 8), cor2, [l * 0.07, 1.95, -0.03], { r: [0.1, 0, l * -1.18], ...lj });
    m.poe(folha(0.85, 0.26, 0.07, 8), cor, [l * 0.05, 1.93, -0.14], { r: [Math.PI + 0.42, 0, l * -0.32], ...lj });
  });
  m.poe(bola(0.11, 8), cor2, [0, 1.95, -0.03], { e: [1, 1.1, 1], ...lj });
}
export function pistolinha(m) {
  m.poe(caixa(0.1, 0.13, 0.46), '#3a3f4d', [0.3, 1.1, 0.62]);
  m.poe(caixa(0.075, 0.2, 0.11), '#6b3f2a', [0.3, 0.99, 0.46], { r: [-0.25, 0, 0] });
  m.poe(caixa(0.11, 0.035, 0.47), '#ffc93c', [0.3, 1.045, 0.62], { brilho: 0.15 });
  m.poe(tubo(0.035, 0.035, 0.1, 6), '#14161d', [0.3, 1.12, 0.88], { r: [1.571, 0, 0] });
}

export function asas() {
  const m = new Modelo();
  m.par((l) => {
    const j = { parte: l < 0 ? P.asaE : P.asaD, junta: [l * 0.05, 1.05, -0.17] };
    m.poe(folha(1.35, 0.6, 0.02, 8), '#ffd9ea', [l * 0.05, 1.05, -0.17], { r: [-0.35, l * 0.3, l * -0.95], brilho: 0.12, ...j });
    m.poe(folha(0.95, 0.42, 0.02, 8), '#e9d5ff', [l * 0.05, 1.0, -0.17], { r: [-0.35, l * 0.3, l * -1.75], brilho: 0.12, ...j });
    for (const [a, h] of [[0.75, 1.0], [0.98, 1.2], [1.2, 1.0]]) // nervuras
      m.poe(cone(0.012, h, 3), '#ff9cc8', [l * 0.05 + l * Math.sin(a) * h / 2, 1.05 + Math.cos(a) * h / 2, -0.2 - h * 0.16], { r: [-0.35, l * 0.3, l * -a], brilho: 0.3, ...j });
  });
  return m.geo();
}

// Versão econômica para o exército: menos triângulos, cabelão branco e varinha.
export function fadinha() {
  const cores = { pele: '#e6d9e6', sombra: '#a893ae', dentro: '#f59ab4', folhas: ['#6d8f4a', '#8a7a4a'], q: 7 };
  const m = new Modelo();
  corpo(m, cores); cabeca(m, { ...cores, orelha: 0.8, bravo: false });
  m.poe(bola(0.39, 8), '#f4f1ff', [0, 1.64, -0.09], { e: [1, 0.95, 0.92], parte: P.cabeca, junta: [0, 1.2, 0] });
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.4; m.poe(folha(0.85, 0.22, 0.12, 5), i % 2 ? '#e4dcfa' : '#f7f4ff', [Math.sin(a) * 0.3, 1.66, -0.12 - Math.cos(a) * 0.2], { r: [Math.PI + 0.16, -a, 0], parte: P.mola }); }
  m.poe(tubo(0.04, 0.035, 0.42, 5), cores.pele, [0.25, 1.02, 0.2], { r: [1.4, 0, 0.15] });
  m.poe(tubo(0.02, 0.028, 0.55, 5), '#7b4f33', [0.29, 1.1, 0.55], { r: [1.2, 0, 0] });
  m.poe(cristal(0.08), '#7cf0ff', [0.29, 1.21, 0.84], { brilho: 1 });
  return m.geo();
}


