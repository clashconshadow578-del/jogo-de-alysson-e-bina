// Um modelo por chefão. A chave é o mesmo id usado em conteudo/chefes.
import { Modelo, bola, caixa, cone, tubo, folha, pedra, cristal, rosca } from '../construtor.js';
import { P } from '../lote.js';
import { CHEFOES } from './chefoes.js';

function coroa(m, y, z, r, op = {}) {
  m.poe(tubo(r, r * 0.92, r * 0.36, 10), '#ffc93c', [0, y, z], { brilho: 0.15, ...op });
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; m.poe(cone(r * 0.17, r * 0.55, 4), '#ffc93c', [Math.sin(a) * r * 0.92, y + r * 0.4, z + Math.cos(a) * r * 0.92], { brilho: 0.15, ...op }); }
  m.poe(cristal(r * 0.18), '#ff3f6c', [0, y, z + r], { brilho: 0.9, ...op });
}

function caveirao() {
  const m = new Modelo(), o = '#eadfc4', s = '#b7a47e', v = '#140a12', c = { parte: P.cabeca, junta: [0, 1, 0] };
  m.poe(bola(1.7, 14), o, [0, 3.3, 0], { e: [1, 0.95, 1.02], ...c });
  m.poe(caixa(1.9, 0.7, 1.4), o, [0, 1.95, 0.55], c);
  m.par((l) => {
    m.poe(bola(0.52, 10), v, [l * 0.68, 3.15, 1.35], c); m.poe(bola(0.2, 8), '#ff4f9a', [l * 0.66, 3.12, 1.78], { brilho: 1, ...c });
    m.poe(caixa(1, 0.26, 0.4), s, [l * 0.68, 3.75, 1.42], { r: [0, 0, l * 0.32], ...c }); m.poe(bola(0.42, 7), s, [l * 1.25, 2.45, 0.9], c);
    // mãozonas flutuando
    const j = { parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * 2.6, 3, 0] };
    m.poe(pedra(0.62), o, [l * 3.1, 1.6, 0.9], j);
    for (let i = 0; i < 4; i++) { m.poe(tubo(0.13, 0.13, 0.6, 5), o, [l * (2.7 + i * 0.28), 1.5, 1.55], { r: [1.4, 0, 0], ...j }); m.poe(cone(0.13, 0.4, 5), s, [l * (2.7 + i * 0.28), 1.4, 2], { r: [1.8, 0, 0], ...j }); }
  });
  m.poe(cone(0.2, 0.4, 4), v, [0, 2.65, 1.68], c);
  m.poe(caixa(1.7, 0.5, 1.2), s, [0, 1.15, 0.5], { parte: P.mola, junta: [0, 1.6, -0.6] });
  for (let i = -3; i <= 3; i++) { m.poe(caixa(0.2, 0.32, 0.12), '#fff8e2', [i * 0.25, 1.62, 1.24], c); m.poe(caixa(0.2, 0.28, 0.12), '#fff8e2', [i * 0.25, 1.4, 1.12], { parte: P.mola, junta: [0, 1.6, -0.6] }); }
  coroa(m, 4.95, -0.1, 0.95, c);
  return m.geo();
}

function aranha() {
  const m = new Modelo(), c = '#4b2352', e = '#2b1230';
  m.poe(bola(1.55, 12), c, [0, 2.1, -1.5], { e: [1, 0.9, 1.15] });
  for (let i = 0; i < 5; i++) m.poe(cristal(0.3), '#ff4f9a', [0, 3.35 - Math.abs(i - 2) * 0.12, -2.6 + i * 0.55], { e: [1.5 - Math.abs(i - 2) * 0.35, 0.5, 0.8], brilho: 0.7 });
  m.poe(bola(1.0, 11), c, [0, 1.7, 0.5]);
  const h = { parte: P.cabeca, junta: [0, 1.6, 0.4] };
  m.par((l) => {
    m.poe(bola(0.28, 8), '#fff3f8', [l * 0.36, 2.1, 1.28], h); m.poe(bola(0.14, 7), '#ff2f6c', [l * 0.36, 2.08, 1.5], { brilho: 0.8, ...h });
    m.poe(bola(0.13, 6), '#ff2f6c', [l * 0.72, 2.25, 1.0], { brilho: 0.8, ...h }); m.poe(bola(0.1, 6), '#ff2f6c', [l * 0.2, 2.5, 1.1], { brilho: 0.8, ...h });
    m.poe(cone(0.17, 0.75, 6), '#ffe9c9', [l * 0.28, 1.12, 1.4], { r: [2.8, 0, l * 0.15], ...h });
    for (let i = 0; i < 4; i++) {
      const z = 1.1 - i * 0.62, j = { parte: P.pata, junta: [l * 0.8, 1.8, z] }, av = (1.5 - i) * 0.35;
      m.poe(tubo(0.17, 0.15, 2.0, 6), e, [l * 1.6, 2.55, z + av * 0.5], { r: [av * 0.3, 0, l * -0.85], ...j });
      m.poe(bola(0.2, 6), '#ff4f9a', [l * 2.35, 3.2, z + av], j);
      m.poe(tubo(0.15, 0.04, 3.4, 6), e, [l * 2.95, 1.6, z + av * 1.3], { r: [0, 0, l * 0.36], ...j });
    }
    // vaidosa: lacinho
    m.poe(folha(0.75, 0.6, 0.25, 8), '#ff3f92', [0, 2.75, 0.45], { r: [0, 0, l * -1.2], ...h });
  });
  m.poe(bola(0.16, 7), '#e02476', [0, 2.75, 0.45], h);
  return m.geo();
}

function golem() {
  const m = new Modelo(), a = '#7b7f8c', b = '#5a5e6c', r = '#3cf0d0';
  m.poe(pedra(1.5), a, [0, 2.9, 0], { e: [1.25, 1.1, 0.95], r: [0.2, 0.4, 0] }); m.poe(pedra(0.95), b, [0, 1.55, 0], { e: [1.2, 0.8, 1] });
  m.poe(cristal(0.5), r, [0, 2.95, 1.25], { brilho: 1 });
  const c = { parte: P.cabeca, junta: [0, 4, 0.3] };
  m.poe(caixa(1.15, 0.95, 1.05), a, [0, 4.45, 0.45], c); m.poe(caixa(1.3, 0.3, 0.4), b, [0, 4.72, 0.9], c); m.poe(caixa(0.95, 0.3, 0.3), b, [0, 4.05, 0.95], c);
  m.poe(folha(0.5, 0.3, 0.1, 6), '#6fae4a', [0.1, 4.9, 0.4], { r: [0, 0.4, -0.3], ...c }); m.poe(bola(0.16, 6), '#ff7ab0', [0.25, 5.35, 0.4], c);
  m.par((l) => {
    m.poe(caixa(0.3, 0.16, 0.1), r, [l * 0.28, 4.45, 1.0], { r: [0, 0, l * 0.25], brilho: 1, ...c });
    const p = { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.75, 1.5, 0] };
    m.poe(pedra(0.62), b, [l * 0.8, 0.95, 0], { e: [1, 1.3, 1], ...p }); m.poe(caixa(1, 0.5, 1.3), a, [l * 0.8, 0.25, 0.2], p);
    const j = { parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * 1.9, 3.6, 0] };
    m.poe(pedra(0.85), b, [l * 1.95, 3.7, 0]); m.poe(caixa(0.8, 1.5, 0.8), a, [l * 2.35, 2.5, 0.3], { r: [0.2, 0, l * 0.1], ...j });
    m.poe(pedra(0.95), a, [l * 2.45, 1.35, 0.6], j); m.poe(caixa(0.86, 0.14, 0.86), r, [l * 2.35, 2.55, 0.31], { r: [0.2, 0, l * 0.1], brilho: 0.9, ...j });
    m.poe(cone(0.35, 0.9, 5), b, [l * 1.95, 4.6, -0.1], { r: [0, 0, l * -0.4] });
  });
  return m.geo();
}

function lich() {
  const m = new Modelo(), t = '#2c5fa8', e = '#1b3a70', o = '#dbe6ea', g = '#7fe8ff';
  m.poe(cone(1.75, 3.6, 12), t, [0, 1.8, 0]); m.poe(tubo(1.77, 1.85, 0.35, 12), '#dff6ff', [0, 0.2, 0]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; m.poe(cone(0.16, 0.7, 5), g, [Math.sin(a) * 1.7, 0.1, Math.cos(a) * 1.7], { r: [Math.PI, 0, 0], brilho: 0.5 }); }
  const c = { parte: P.cabeca, junta: [0, 3.3, 0] };
  m.poe(rosca(0.62, 0.27, 12), '#ff5a5a', [0, 3.35, 0.05], { r: [1.57, 0, 0] }); m.poe(caixa(0.42, 1.25, 0.18), '#ff5a5a', [0.5, 2.7, 0.92], { r: [-0.35, 0, 0.12], parte: P.mola, junta: [0.4, 3.3, 0.6] });
  m.poe(bola(0.85, 11), o, [0, 4.25, 0.1], c); m.poe(caixa(0.85, 0.4, 0.7), o, [0, 3.65, 0.3], c);
  m.par((l) => {
    m.poe(bola(0.25, 7), '#0a1420', [l * 0.32, 4.25, 0.78], c); m.poe(bola(0.12, 6), g, [l * 0.32, 4.25, 0.96], { brilho: 1, ...c });
    const j = { parte: l < 0 ? P.bracoE : P.mola, junta: [l * 0.8, 3.1, 0] };
    m.poe(cone(0.5, 1.7, 7), e, [l * 1.35, 2.75, 0.45], { r: [-2.2, l * 0.6, 0], ...j }); m.poe(pedra(0.28), o, [l * 1.75, 2.35, 1.1], j);
  });
  m.poe(bola(0.13, 7), '#ff5a5a', [0, 4.05, 0.95], { brilho: 0.4, ...c }); // nariz resfriado
  coroa(m, 5.05, 0, 0.62, c);
  const j = { parte: P.mola, junta: [0.8, 3.1, 0] };
  m.poe(tubo(0.09, 0.09, 4.4, 6), '#54402f', [1.8, 2.3, 1.25], j); m.poe(cristal(0.5), g, [1.8, 4.9, 1.25], { e: [1, 1.5, 1], brilho: 1, ...j });
  return m.geo();
}

function dragao() {
  const m = new Modelo(), v = '#c23a2b', e = '#7d1f22', b = '#ffb45a';
  m.poe(bola(1.7, 12), v, [0, 2.1, -0.8], { e: [1.05, 1, 1.3] }); m.poe(bola(1.35, 10), b, [0, 1.9, 0.1], { e: [0.9, 1, 1] });
  for (let i = 0; i < 4; i++) m.poe(bola(0.85 - i * 0.07, 9), v, [0, 3 + i * 0.55, 0.3 + i * 0.32], { parte: P.cabeca, junta: [0, 2.5, 0] });
  const c = { parte: P.cabeca, junta: [0, 2.5, 0] };
  m.poe(bola(0.95, 11), v, [0, 5, 1.6], c); m.poe(caixa(1.05, 0.55, 1.3), v, [0, 4.85, 2.5], c); m.poe(caixa(0.9, 0.25, 1.2), e, [0, 4.38, 2.4], { r: [0.22, 0, 0], ...c });
  m.poe(bola(0.35, 7), '#ffdf5a', [0, 4.55, 2.6], { brilho: 1, ...c });
  for (let i = 0; i < 6; i++) m.poe(cone(0.22, 0.65, 4), b, [0, 5.7 - i * 0.62, 0.9 - i * 0.62], { r: [-0.7, 0, 0], brilho: 0.2, ...(i < 3 ? c : {}) });
  m.par((l) => {
    m.poe(bola(0.22, 7), '#ffe14d', [l * 0.5, 5.35, 2.2], { brilho: 1, ...c }); m.poe(bola(0.09, 5), '#1a0508', [l * 0.52, 5.35, 2.4], c);
    m.poe(caixa(0.55, 0.16, 0.4), e, [l * 0.5, 5.58, 2.2], { r: [0, 0, l * 0.4], ...c }); m.poe(cone(0.2, 1.2, 6), '#ffeccb', [l * 0.55, 5.95, 1.1], { r: [-0.8, 0, l * -0.3], ...c });
    m.poe(bola(0.1, 5), e, [l * 0.3, 5.15, 3.1], c); for (let i = 0; i < 3; i++) m.poe(cone(0.08, 0.28, 4), '#fff8e2', [l * 0.45, 4.5, 2.2 + i * 0.35], { r: [Math.PI, 0, 0], ...c });
    // asonas
    const a = { parte: P.pata, junta: [l * 1.1, 3.1, -0.8] };
    m.poe(tubo(0.14, 0.2, 3.2, 6), e, [l * 2.3, 4.1, -1], { r: [0, 0, l * -0.9], ...a });
    m.poe(folha(3.6, 1.9, 0.08, 8), '#e8623a', [l * 1.1, 3, -1], { r: [0, 0, l * -1.15], brilho: 0.12, ...a }); m.poe(folha(2.8, 1.5, 0.08, 8), '#e8623a', [l * 1.1, 2.9, -1.05], { r: [0, 0, l * -1.65], brilho: 0.12, ...a });
    const p = { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 1.2, 1.4, 0] };
    m.poe(bola(0.6, 7), v, [l * 1.35, 1, 0.2], p); m.poe(bola(0.5, 7), e, [l * 1.4, 0.3, 0.6], { e: [1, 0.6, 1.4], ...p });
  });
  for (let i = 0; i < 5; i++) m.poe(bola(0.75 - i * 0.12, 7), v, [Math.sin(i * 0.8) * 0.8, 1.4 - i * 0.12, -2.6 - i * 0.75], { parte: P.mola, junta: [0, 1.4, -2] });
  return m.geo();
}

const fora = Object.fromEntries(Object.entries(CHEFOES).map(([k, fn]) => [k, () => { const m = new Modelo(); fn(m); return m.geo(); }]));
export const MODELOS_CHEFES = { caveirao, aranha, golem, lich, dragao, ...fora };
