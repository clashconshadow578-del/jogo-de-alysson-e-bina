// O corpo da Prilili e das outras personagens (ver heroinas.js). Aqui moram as partes que todas dividem.
import { Modelo, bola, caixa, cone, tubo, folha, cristal, cipo, massa, PANO } from '../construtor.js';
import { liga } from './pecas.js';
import { P } from '../lote.js';

// números "aleatórios" fixos, para o cabelo sair sempre igual
const r = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };

// do joelho para baixo: use em bota, meia e tudo que calça o pé dela
export const canela = (l) => ({ parte: l < 0 ? P.canelaE : P.canelaD, junta: [l * 0.13, 0.275, 0] });

export function corpo(m, { pele, sombra, dentro, folhas, q }) {
  m.par((l) => {
    const x = l * 0.13, coxa = { parte: l < 0 ? P.pernaE : P.pernaD, junta: [x, 0.55, 0] }, c = canela(l);
    m.poe(cipo([[x * 0.8, 0.6, 0], [x, 0.44, 0.03], [x, 0.27, 0.02]], [0.09, 0.08, 0.052], 8, 9), pele, [0, 0, 0], coxa);
    m.poe(bola(0.06, 9), sombra, [x, 0.275, 0.035], c); // joelho ossudo
    m.poe(cipo([[x, 0.28, 0.02], [x, 0.17, -0.012], [x, 0.05, 0]], [0.05, 0.052, 0.036], 8, 9), pele, [0, 0, 0], c);
    m.poe(massa(11, (a, b, d) => [a * 0.075 * (1 + Math.max(0, d) * 0.25), b * 0.045, d * 0.15]), pele, [x, 0.04, 0.07], c); for (let i = 0; i < 3; i++) m.poe(bola(0.03, 6), pele, [x + (i - 1) * 0.05, 0.03, 0.215 - Math.abs(i - 1) * 0.018], c); // pé e dedinhos
  });
  m.poe(bola(0.29, q), pele, [0, 0.74, 0.03], { e: [1, 1.02, 1] });      // barriguinha
  m.poe(bola(0.2, q), pele, [0, 1.02, 0], { e: [1, 1.1, 0.8] });         // peito magrelo
  m.poe(bola(0.03, 5), sombra, [0, 0.72, 0.32]);                          // umbigo
  if (folhas) for (let i = 0; i < 9; i++) {                               // saia de folhas
    const a = i / 9 * 6.283;
    m.poe(folha(0.42, 0.26, 0.05, 6), folhas[i % folhas.length], [Math.sin(a) * 0.25, 0.76, Math.cos(a) * 0.25 + 0.02], { r: [Math.PI - 0.45, a, 0], parte: P.mola });
  }
}

export function cabeca(m, { pele, sombra, dentro, q, orelha = 1, bravo = true }) {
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

export function fios(m, cor, n, alt) { // cabelinho ralo e arrepiado
  for (let i = 0; i < n; i++) {
    const a = r(i) * 6.283, d = 0.12 + r(i + 40) * 0.24, y = 1.55 + Math.sqrt(Math.max(0, 0.14 - d * d)) + 0.02;
    m.poe(cone(0.011, alt * (0.6 + r(i + 80) * 0.7), 3), cor, [Math.sin(a) * d, y + alt * 0.2, Math.cos(a) * d - 0.04], { r: [Math.cos(a) * d * 1.8, 0, -Math.sin(a) * d * 2.2], parte: P.mola, junta: [0, 1.7, 0] });
  }
}

// Onde fica a mão que segura a arma. É a direita dela: vista de trás, no jogo, aparece do lado direito da tela.
export const MAO = [-0.64, 1.1, 0.68];
// segura = a outra mão também está ocupada (item de mão); senão o braço balança solto
export function bracos(m, { pele, manga }, segura) {
  liga(m, [-0.18, 1.08, 0.02], MAO, 0.05, 0.05, pele, {}, 8); m.poe(bola(0.1, 9), pele, MAO); for (let i = 0; i < 3; i++) m.poe(bola(0.045, 6), pele, [MAO[0] + (i - 1) * 0.012, MAO[1] - 0.075 + i * 0.066, MAO[2] + 0.115], { e: [1.7, 0.85, 0.8] });
  if (segura) { m.poe(tubo(0.045, 0.04, 0.44, 6), pele, [0.26, 1.02, 0.22], { r: [1.4, 0, 0.18] }); m.poe(bola(0.07, 6), pele, [0.3, 1.0, 0.44]); }
  else { const j = { parte: P.bracoE, junta: [0.18, 1.1, 0] }; m.poe(cipo([[0.17, 1.1, 0], [0.3, 0.95, -0.05], [0.35, 0.86, 0.05], [0.32, 0.86, 0.24]], [0.055, 0.045, 0.045, 0.034], 12, 8), pele, [0, 0, 0], j); m.poe(bola(0.055, 9), pele, [0.315, 0.865, 0.27], j); for (let i = 0; i < 3; i++) m.poe(bola(0.026, 6), pele, [0.29 + i * 0.026, 0.885 - Math.abs(i - 1) * 0.02, 0.32], { e: [0.8, 0.8, 1.6], ...j }); }
  if (manga) m.par((l) => m.poe(bola(0.115, 9), manga, [l * 0.2, 1.12, 0.02], { e: [1.1, 0.9, 1] }));
}

// O que ela usa quando não tem item: laço rosa na cabeça (peça solta, ver itens.js).
export function laco(m) {
  const cor = '#ff3f92', cor2 = '#e02476', lj = { parte: P.mola, junta: [0, 1.95, -0.05] };
  m.par((l) => {
    m.poe(folha(0.62, 0.46, 0.2, 10), cor, [l * 0.03, 1.94, -0.04], { r: [0.1, 0, l * -1.18], ...lj });
    m.poe(folha(0.4, 0.24, 0.22, 8), cor2, [l * 0.07, 1.95, -0.03], { r: [0.1, 0, l * -1.18], ...lj });
    m.poe(folha(0.85, 0.26, 0.07, 8), cor, [l * 0.05, 1.93, -0.14], { r: [Math.PI + 0.42, 0, l * -0.32], ...lj });
  });
  m.poe(bola(0.11, 8), cor2, [0, 1.95, -0.03], { e: [1, 1.1, 1], ...lj });
}
export function asas([a1, a2, nervo] = ['#ffd9ea', '#e9d5ff', '#ff9cc8']) {
  const m = new Modelo();
  m.par((l) => {
    const j = { parte: l < 0 ? P.asaE : P.asaD, junta: [l * 0.05, 1.05, -0.17] };
    m.poe(folha(1.35, 0.6, 0.02, 8), a1, [l * 0.05, 1.05, -0.17], { r: [-0.35, l * 0.3, l * -0.95], brilho: 0.12, ...j });
    m.poe(folha(0.95, 0.42, 0.02, 8), a2, [l * 0.05, 1.0, -0.17], { r: [-0.35, l * 0.3, l * -1.75], brilho: 0.12, ...j });
    for (const [a, h] of [[0.75, 1.0], [0.98, 1.2], [1.2, 1.0]]) // nervuras
      m.poe(cone(0.012, h, 3), nervo, [l * 0.05 + l * Math.sin(a) * h / 2, 1.05 + Math.cos(a) * h / 2, -0.2 - h * 0.16], { r: [-0.35, l * 0.3, l * -a], brilho: 0.3, ...j });
  });
  return m.geo();
}
