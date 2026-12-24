// Um modelo por inimigo. A chave é o mesmo id usado em conteudo/inimigos.
import { Modelo, bola, caixa, cone, tubo, folha, pedra, rosca } from '../construtor.js';
import { P } from '../lote.js';
import { VISITANTES } from './visitantes.js';
import { MORADORES } from './moradores.js';
import { CATACUMBA } from './monstros/catacumba.js';
import { PRAIA } from './monstros/praia.js';
import { COGUMELOS } from './monstros/cogumelos.js';
import { CEU } from './monstros/ceu.js';
import { FORNALHA } from './monstros/fornalha.js';
import { MAR } from './monstros/mar.js';
import { RUINAS } from './monstros/ruinas.js';
import { CRIPTA } from './monstros/cripta.js';

function esqueleto() {
  const m = new Modelo(), o = '#e8dcc0', s = '#b9a680', v = '#120a10';
  m.par((l) => {
    const p = { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.15, 0.68, 0] };
    m.poe(tubo(0.05, 0.05, 0.6, 5), o, [l * 0.15, 0.36, 0], p);
    m.poe(caixa(0.14, 0.08, 0.26), s, [l * 0.15, 0.05, 0.06], p);
    const b = { parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * 0.32, 1.22, 0] };
    m.poe(tubo(0.045, 0.04, 0.5, 5), o, [l * 0.35, 1.12, 0.22], { r: [1.35, 0, 0], ...b });
    m.poe(bola(0.08, 5), s, [l * 0.35, 1.07, 0.48], b);
  });
  m.poe(caixa(0.36, 0.13, 0.2), s, [0, 0.72, 0]);
  m.poe(tubo(0.05, 0.05, 0.5, 5), s, [0, 0.95, -0.03]);
  for (let i = 0; i < 3; i++) m.poe(caixa(0.5 - i * 0.07, 0.065, 0.26), o, [0, 1.2 - i * 0.13, 0]);
  const c = { parte: P.cabeca, junta: [0, 1.35, 0] };
  m.poe(bola(0.29, 8), o, [0, 1.62, 0], c); m.poe(caixa(0.3, 0.16, 0.26), o, [0, 1.42, 0.07], c);
  m.par((l) => { m.poe(bola(0.09, 6), v, [l * 0.115, 1.6, 0.22], c); m.poe(bola(0.04, 5), '#ff5a3c', [l * 0.115, 1.6, 0.29], { brilho: 1, ...c }); });
  m.poe(caixa(0.24, 0.03, 0.02), v, [0, 1.42, 0.205], c);
  // espada enferrujada
  const e = { parte: P.bracoD, junta: [0.32, 1.22, 0] };
  m.poe(caixa(0.09, 0.8, 0.03), '#9a8f8a', [0.35, 1.5, 0.55], { r: [0.25, 0, 0], ...e });
  m.poe(caixa(0.26, 0.06, 0.07), '#7b4a2c', [0.35, 1.12, 0.47], e);
  return m.geo();
}

function rato() {
  const m = new Modelo(), p = '#6f5a66', c = '#f09aa6';
  m.poe(bola(0.4, 8), p, [0, 0.42, -0.1], { e: [0.9, 0.85, 1.35] });
  const h = { parte: P.cabeca, junta: [0, 0.5, 0.3] };
  m.poe(bola(0.25, 8), p, [0, 0.52, 0.45], { e: [1, 0.95, 1.2], ...h });
  m.poe(cone(0.13, 0.3, 6), '#8d7682', [0, 0.47, 0.78], { r: [1.57, 0, 0], ...h });
  m.poe(bola(0.055, 5), c, [0, 0.48, 0.93], h);
  m.poe(caixa(0.1, 0.1, 0.03), '#fff6dc', [0, 0.36, 0.8], h);
  m.par((l) => {
    m.poe(bola(0.17, 7), c, [l * 0.2, 0.76, 0.32], { e: [1, 1, 0.35], ...h });
    m.poe(bola(0.05, 5), '#ffdf3c', [l * 0.12, 0.6, 0.66], { brilho: 0.9, ...h });
    for (const z of [0.25, -0.4]) m.poe(tubo(0.06, 0.05, 0.3, 5), c, [l * 0.24, 0.14, z], { parte: (l < 0) === (z > 0) ? P.pernaE : P.pernaD, junta: [l * 0.24, 0.3, z] });
  });
  for (let i = 0; i < 4; i++) m.poe(tubo(0.045 - i * 0.008, 0.05 - i * 0.008, 0.26, 5), c, [0, 0.4 + i * 0.06, -0.7 - i * 0.22], { r: [1.35, 0, 0], parte: P.mola, junta: [0, 0.4, -0.6] });
  return m.geo();
}

function ogro() {
  const m = new Modelo(), v = '#6f9440', e = '#4d6b2c', t = '#7a4b2d';
  m.par((l) => {
    const p = { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.3, 0.7, 0] };
    m.poe(tubo(0.2, 0.17, 0.6, 7), v, [l * 0.3, 0.36, 0], p); m.poe(bola(0.23, 6), e, [l * 0.3, 0.1, 0.09], { e: [1, 0.55, 1.4], ...p });
    const b = { parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * 0.72, 1.65, 0] };
    m.poe(bola(0.3, 7), v, [l * 0.72, 1.62, 0]); m.poe(tubo(0.18, 0.21, 0.85, 7), v, [l * 0.88, 1.2, 0.18], { r: [0.35, 0, l * 0.18], ...b });
    m.poe(bola(0.25, 7), e, [l * 0.94, 0.8, 0.32], b);
    m.poe(cone(0.09, 0.3, 6), '#efe3c6', [l * 0.72, 1.93, 0], { r: [0, 0, l * -0.3] });
  });
  m.poe(bola(0.72, 10), v, [0, 1.2, 0.05], { e: [1.02, 0.95, 0.9] });
  m.poe(bola(0.5, 8), '#86aa55', [0, 1.08, 0.35], { e: [1.05, 1, 0.7] });
  m.poe(tubo(0.62, 0.72, 0.3, 9), t, [0, 0.72, 0]); m.poe(caixa(0.3, 0.3, 0.08), '#ffc93c', [0, 0.76, 0.68], { brilho: 0.1 });
  const c = { parte: P.cabeca, junta: [0, 1.75, 0] };
  m.poe(bola(0.36, 8), v, [0, 2.02, 0.14], c); m.poe(caixa(0.5, 0.24, 0.3), v, [0, 1.84, 0.25], c);
  m.par((l) => {
    m.poe(bola(0.075, 5), '#ffe14d', [l * 0.15, 2.08, 0.46], { brilho: 0.8, ...c });
    m.poe(caixa(0.22, 0.07, 0.1), e, [l * 0.14, 2.18, 0.45], { r: [0, 0, l * 0.35], ...c });
    m.poe(cone(0.05, 0.2, 5), '#fff6dc', [l * 0.16, 1.98, 0.42], c);
    m.poe(folha(0.34, 0.2, 0.08, 6), e, [l * 0.33, 2.02, 0.1], { r: [0, 0, l * -1.3], ...c });
  });
  const k = { parte: P.bracoD, junta: [0.72, 1.65, 0] };
  m.poe(tubo(0.23, 0.09, 1.25, 7), t, [0.98, 1.3, 0.72], { r: [0.55, 0, 0], ...k });
  for (let i = 0; i < 4; i++) m.poe(cone(0.06, 0.18, 4), '#cfc6bd', [0.98 + Math.cos(i * 1.57) * 0.22, 1.68, 0.95 + Math.sin(i * 1.57) * 0.22], { r: [Math.sin(i * 1.57) * 1.5, 0, -Math.cos(i * 1.57) * 1.5], ...k });
  return m.geo();
}

function cultista() {
  const m = new Modelo(), r = '#5a2a86', e = '#3a1a5c';
  m.poe(cone(0.46, 1.35, 9), r, [0, 0.68, 0]); m.poe(tubo(0.47, 0.5, 0.12, 9), '#ffb52e', [0, 0.08, 0]);
  const c = { parte: P.cabeca, junta: [0, 1.2, 0] };
  m.poe(bola(0.32, 8), e, [0, 1.42, 0], c); m.poe(cone(0.3, 0.55, 8), e, [0, 1.75, -0.12], { r: [-0.35, 0, 0], ...c });
  m.poe(bola(0.23, 7), '#0c0612', [0, 1.4, 0.13], c);
  m.par((l) => {
    m.poe(bola(0.05, 5), '#ff4fd8', [l * 0.1, 1.42, 0.34], { brilho: 1, ...c });
    m.poe(cone(0.14, 0.5, 6), r, [l * 0.36, 1.05, 0.18], { r: [-1.9, l * 0.3, 0], parte: l < 0 ? P.bracoE : P.fixo, junta: [l * 0.3, 1.2, 0] });
  });
  m.poe(tubo(0.035, 0.035, 1.7, 5), '#6b4326', [0.44, 0.95, 0.42]); m.poe(rosca(0.15, 0.04, 8), '#ffb52e', [0.44, 1.92, 0.42]);
  m.poe(pedra(0.11), '#ff4fd8', [0.44, 1.92, 0.42], { brilho: 1 });
  return m.geo();
}

function slime() {
  const m = new Modelo(), v = '#7fd63f';
  m.poe(bola(0.48, 10), v, [0, 0.38, 0], { e: [1, 0.85, 1], brilho: 0.18, parte: P.cabeca, junta: [0, 0, 0] });
  m.poe(bola(0.55, 9), '#5fae2c', [0, 0.1, 0], { e: [1, 0.25, 1], brilho: 0.1 });
  m.par((l) => { m.poe(bola(0.1, 6), '#fffbe8', [l * 0.17, 0.5, 0.38]); m.poe(bola(0.055, 5), '#1a0d10', [l * 0.17, 0.5, 0.465]); });
  m.poe(caixa(0.24, 0.05, 0.05), '#27480f', [0, 0.3, 0.45]);
  m.poe(bola(0.23, 8), '#211d2a', [0, 0.86, 0]); m.poe(tubo(0.03, 0.03, 0.18, 4), '#d8c39a', [0.05, 1.13, 0], { r: [0, 0, -0.3] });
  m.poe(bola(0.075, 5), '#ffb02e', [0.08, 1.24, 0], { brilho: 1 });
  return m.geo();
}

function morcego() {
  const m = new Modelo(), c = '#6a3560', e = '#421f42';
  m.poe(bola(0.26, 8), c, [0, 1.35, 0], { e: [1, 1.1, 1] });
  m.par((l) => {
    const a = { parte: l < 0 ? P.pata : P.pata, junta: [l * 0.15, 1.4, 0.2 * l] };
    m.poe(folha(0.95, 0.62, 0.04, 6), e, [l * 0.15, 1.35, -0.02], { r: [0.1, 0, l * -1.35], ...a });
    m.poe(folha(0.6, 0.5, 0.04, 6), '#8a3f6c', [l * 0.2, 1.3, 0], { r: [0.1, 0, l * -1.8], ...a });
    m.poe(folha(0.34, 0.18, 0.08, 6), c, [l * 0.12, 1.52, 0], { r: [0, 0, l * -0.3] });
    m.poe(bola(0.055, 5), '#ffe14d', [l * 0.1, 1.42, 0.22], { brilho: 1 });
    m.poe(cone(0.03, 0.1, 4), '#ffffff', [l * 0.05, 1.24, 0.24], { r: [Math.PI, 0, 0] });
  });
  return m.geo();
}

const visita = Object.fromEntries(Object.entries({ ...VISITANTES, ...MORADORES, ...CATACUMBA, ...PRAIA, ...COGUMELOS, ...CEU, ...FORNALHA, ...MAR, ...RUINAS, ...CRIPTA }).map(([k, fn]) => [k, () => { const m = new Modelo(); fn(m); return m.geo(); }]));
export const MODELOS_INIMIGOS = { ...visita };
