// O que nasce na cabeça do monstro mutante. A chave é o id usado em conteudo/mutacoes.js.
// Tudo é desenhado para uma cabeça de raio 1 no centro; a cena encaixa no tamanho de cada monstro.
import { Modelo, bola, caixa, cone, cristal, tubo, pedra } from '../construtor.js';
import { P } from '../lote.js';
import { CABECA_VISITANTES } from './visitantes.js';
import { CABECA_MORADORES } from './moradores.js';

const MOLA = { parte: P.mola, junta: [0, 0.6, 0] };

function gigante(m) {
  m.par((l) => { m.poe(cone(0.36, 1.1, 6), '#efe3c6', [l * 0.85, 0.85, 0], { r: [0, 0, l * -0.75] }); m.poe(cone(0.22, 0.8, 6), '#fff6dc', [l * 1.4, 1.45, 0], { r: [0, 0, l * 0.1] }); });
  for (let i = 0; i < 3; i++) m.poe(cone(0.2, 0.55, 5), '#c23a2a', [0, 1.1 - i * 0.25, -0.35 - i * 0.4], { r: [-0.4 - i * 0.5, 0, 0], brilho: 0.2 });
}
function turbo(m) {
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.45; m.poe(cristal(1), i % 2 ? '#fff3a0' : '#ffd21f', [Math.sin(a) * 1.0, 0.95 + Math.cos(a) * 0.35, -0.55], { e: [0.16, 0.85, 0.16], r: [-0.85, 0, -a * 0.8], brilho: 0.9, ...MOLA }); }
}
function casca(m) {
  m.poe(pedra(1), '#8fa3bd', [0, 0.35, 0], { e: [1.35, 0.95, 1.35] }); m.poe(caixa(2.1, 1.9, 0.22), '#6d82a0', [0, -1.5, 1.35]); m.poe(caixa(1.5, 1.3, 0.3), '#a9bdd8', [0, -1.5, 1.36]); m.poe(cristal(0.35), '#7ce0ff', [0, -1.5, 1.55], { brilho: 0.9 });
}
function cuspidor(m) {
  m.poe(bola(0.75, 9), '#b43cff', [0, 1.2, 0], { brilho: 0.75, ...MOLA }); m.poe(bola(0.4, 7), '#ffb0ff', [0.12, 1.35, 0.45], { brilho: 1, ...MOLA });
  for (let i = 0; i < 6; i++) { const a = i * 1.047; m.poe(cone(0.13, 0.8, 5), '#7a1fb8', [Math.sin(a) * 0.8, 0.65, Math.cos(a) * 0.8], { r: [Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9], ...MOLA }); }
}
function regenera(m) {
  [[0.7, 0.75, 0.3, 0.42], [-0.6, 0.9, -0.1, 0.36], [0.1, 1.15, -0.35, 0.5], [-0.85, 0.2, 0.35, 0.28], [0.9, 0.05, -0.2, 0.3], [0.2, 0.95, 0.55, 0.26]].forEach(([x, y, z, t], i) => m.poe(bola(t, 7), i % 2 ? '#b8ff5a' : '#4fe03a', [x, y, z], { brilho: 0.7 }));
}
function dupla(m) { // a segunda cabeça sai torta, do lado
  const o = { parte: P.cabeca, junta: [0.3, 0, 0] };
  m.poe(tubo(0.3, 0.35, 0.9, 6), '#d8b8a0', [0.75, 0.35, -0.1], { r: [0, 0, -0.8], ...o }); m.poe(bola(0.82, 9), '#f0d2b8', [1.35, 0.95, 0], o);
  m.par((l) => { m.poe(bola(0.27, 6), '#120a10', [1.35 + l * 0.32, 1.02, 0.66], o); m.poe(bola(0.12, 5), '#ff3f5a', [1.35 + l * 0.32, 1.02, 0.88], { brilho: 1, ...o }); }); m.poe(caixa(0.7, 0.1, 0.1), '#120a10', [1.35, 0.6, 0.75], o);
}

function brabo(m) { // chifres de brasa e testa franzida
  m.par((l) => { m.poe(cone(0.3, 1.25, 6), '#b3121c', [l * 0.7, 1.0, 0.1], { r: [0.25, 0, l * -0.5], brilho: 0.25 }); m.poe(cone(0.16, 0.6, 6), '#ff7a3c', [l * 1.02, 1.62, 0.25], { r: [0.4, 0, l * -0.3], brilho: 1 }); m.poe(caixa(0.75, 0.2, 0.24), '#5a0a10', [l * 0.42, 0.45, 0.92], { r: [0, 0, l * 0.5] }); });
}
function dourado(m) { // coroa
  m.poe(tubo(0.85, 0.75, 0.42, 10), '#ffc93c', [0, 1.05, 0], { brilho: 0.4 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.poe(cone(0.2, 0.62, 4), '#ffd95c', [Math.sin(a) * 0.76, 1.5, Math.cos(a) * 0.76], { brilho: 0.45 }); m.poe(bola(0.12, 6), i % 2 ? '#ff4f9a' : '#5cd6ff', [Math.sin(a) * 0.76, 1.86, Math.cos(a) * 0.76], { brilho: 0.9 }); }
}
function berrante(m) { // corneta de chifre e bandeirinha
  m.poe(cone(0.62, 1.5, 9), '#e8d2a0', [0.75, 0.25, 1.15], { r: [-1.35, 0, 0.35] }); m.poe(tubo(0.66, 0.6, 0.16, 9), '#ff9a3c', [0.95, 0.4, 1.85], { r: [0.22, 0, 0.35], brilho: 0.4 });
  m.poe(tubo(0.06, 0.06, 2.4, 5), '#6a4526', [-0.8, 1.5, -0.3]); m.poe(caixa(1.1, 0.75, 0.06), '#ff5a2a', [-0.2, 2.3, -0.3], { brilho: 0.4, ...MOLA });
}

export const MODELOS_MUTACOES = Object.fromEntries(Object.entries({ gigante, turbo, casca, cuspidor, regenera, dupla, brabo, dourado, berrante }).map(([k, fn]) => [k, () => { const m = new Modelo(); fn(m); return m.geo(); }]));
// tinta que o corpo do monstro ganha
export const TINTA = { gigante: [1.3, 0.78, 0.7], turbo: [1.3, 1.2, 0.55], casca: [0.75, 0.88, 1.15], cuspidor: [1.1, 0.6, 1.35], regenera: [0.6, 1.3, 0.6], dupla: [1.15, 1, 0.85], brabo: [1.5, 0.5, 0.48], dourado: [1.6, 1.25, 0.45], berrante: [1.3, 0.95, 0.7] };
// onde fica a cabeça de cada monstro: altura, distância para a frente, raio
export const CABECA = { esqueleto: [1.62, 0, 0.29], rato: [0.55, 0.42, 0.25], ogro: [2.02, 0.14, 0.36], cultista: [1.5, -0.03, 0.31], slime: [0.45, 0, 0.42], morcego: [1.4, 0, 0.26], ...CABECA_VISITANTES, ...CABECA_MORADORES };
