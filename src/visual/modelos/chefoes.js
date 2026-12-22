// Os chefões dos mapas de fora da masmorra. A chave é o id usado em conteudo/chefes.
import { Modelo, bola, caixa, cone, tubo, folha, cristal, rosca, pedra } from '../construtor.js';
import { P } from '../lote.js';

const DEITA = [Math.PI / 2, 0, 0];
const braco = (l, x, y, z = 0) => ({ parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * x, y, z] });
function liga(m, a, b, ra, rb, cor, op = {}, q = 7) {
  const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = Math.hypot(x, y, z);
  m.poe(tubo(rb, ra, +d.toFixed(3), q), cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { ...op, r: [Math.acos(y / d), Math.atan2(x, z), 0] });
}

// Siri Brabo: óculos escuros, chapéu de palha e uma pinça maior que a outra
function siri(m) {
  const c = '#ff5a2e', e = '#b8341a', b = '#ffcf9a';
  m.poe(bola(1.75, 14), c, [0, 1.9, -0.1], { e: [1.35, 0.8, 0.95] }); m.poe(bola(1.5, 12), b, [0, 1.45, 0.25], { e: [1.3, 0.62, 0.95] });
  for (const [x, y, z, t] of [[-1, 2.85, 0.2, 0.22], [0.9, 2.95, -0.1, 0.26], [1.5, 2.45, 0.5, 0.18], [-1.6, 2.4, 0.5, 0.2]]) m.poe(bola(t, 7), '#ff9a6a', [x, y, z]);
  const h = { parte: P.cabeca, junta: [0, 2.8, 0.6] };
  m.par((l) => {
    m.poe(tubo(0.13, 0.15, 0.9, 6), c, [l * 0.62, 3.35, 0.7], h); m.poe(bola(0.4, 10), '#ffffff', [l * 0.62, 3.9, 0.75], h);
    m.poe(caixa(0.95, 0.55, 0.16), '#1a1426', [l * 0.58, 3.9, 1.12], h); m.poe(caixa(0.6, 0.08, 0.05), '#7cf0ff', [l * 0.62, 4.02, 1.21], { r: [0, 0, 0.5], brilho: 0.8, ...h }); // óculos
    for (let i = 0; i < 3; i++) { const z = 0.7 - i * 0.7, j = { parte: P.pata, junta: [l * 1.7, 1.7, z] }; liga(m, [l * 1.7, 1.7, z], [l * 3.2, 2.2 - i * 0.1, z - 0.1 * i], 0.2, 0.15, e, j); liga(m, [l * 3.2, 2.2 - i * 0.1, z - 0.1 * i], [l * 3.9, 0.05, z - 0.2 * i], 0.15, 0.03, c, j); }
    const g = l > 0 ? 1.35 : 0.95, q = braco(l, 1.9, 2.1, 0.8), M = [l * 2.9, 2.6, 2.0]; // pinças
    liga(m, [l * 1.8, 2.1, 0.8], M, 0.24, 0.26, e, q); m.poe(bola(0.72 * g, 10), c, [M[0], M[1] + 0.25, M[2] + 0.4], { e: [1, 0.85, 1.2], ...q });
    m.poe(cone(0.42 * g, 1.5 * g, 7), c, [M[0] + l * 0.4 * g, M[1] + 0.45, M[2] + 1.3 * g], { r: [1.45, l * -0.25, 0], ...q }); m.poe(cone(0.3 * g, 1.3 * g, 7), '#ff8a5a', [M[0] - l * 0.36 * g, M[1] + 0.2, M[2] + 1.2 * g], { r: [1.6, l * 0.25, 0], ...q });
    for (let k = 0; k < 3; k++) m.poe(cone(0.08, 0.24, 4), '#fff6dc', [M[0] + l * (0.12 - k * 0.03) * g, M[1] + 0.45, M[2] + (0.9 + k * 0.28) * g], { r: [0, 0, l * 1.3], ...q });
  });
  m.poe(caixa(0.4, 0.1, 0.1), '#1a1426', [0, 3.92, 1.14], h);
  m.poe(tubo(1.35, 1.45, 0.12, 16), '#f0c860', [0, 4.42, 0.55], { r: [-0.12, 0, 0.08], ...h }); m.poe(tubo(0.62, 0.78, 0.7, 14), '#f7d880', [0, 4.8, 0.5], { r: [-0.12, 0, 0.08], ...h }); m.poe(tubo(0.8, 0.8, 0.2, 14), '#ff3f6c', [0, 4.58, 0.53], { r: [-0.12, 0, 0.08], ...h }); // chapéu
  m.poe(bola(0.45, 9), '#5a1408', [0, 1.95, 1.5], { e: [1.8, 0.7, 0.5] }); for (let i = -2; i <= 2; i++) m.poe(caixa(0.2, 0.2, 0.1), '#fff8e2', [i * 0.24, 2.13, 1.68]);
}

// Mãe Trovoada: nuvem de bobes, robe e chinelo na mão
function trovoada(m) {
  const c = '#8d95c4', e = '#6670a4', o = { parte: P.cabeca, junta: [0, 2, 0] }, raio = '#ffe14d';
  for (const [x, y, z, t, k] of [[0, 2.7, 0, 1.45, c], [1.35, 2.35, 0.1, 1.0, c], [-1.35, 2.35, 0.1, 1.0, c], [0.75, 1.75, 0.35, 0.95, e], [-0.75, 1.75, 0.35, 0.95, e], [2.15, 2.1, -0.1, 0.62, e], [-2.15, 2.1, -0.1, 0.62, e], [0, 1.7, -0.5, 1.1, e]]) m.poe(bola(t, 11), k, [x, y, z], o);
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.5; m.poe(tubo(0.3, 0.3, 0.75, 9), i % 2 ? '#ff7ab8' : '#ffa8d4', [Math.sin(a) * 1.35, 3.0 + Math.cos(a) * 1.25, 0.35], { r: [0, 0, 1.571 - a], ...o }); m.poe(rosca(0.3, 0.05, 9), '#ffffff', [Math.sin(a) * 1.35, 3.0 + Math.cos(a) * 1.25, 0.35], { r: [0, 1.571, 0], ...o }); } // bobes
  m.par((l) => {
    m.poe(bola(0.36, 10), '#ffffff', [l * 0.52, 2.95, 1.2], o); m.poe(bola(0.18, 8), '#e0205a', [l * 0.5, 2.92, 1.48], { brilho: 0.7, ...o }); m.poe(caixa(0.85, 0.2, 0.25), '#3a4070', [l * 0.54, 3.36, 1.35], { r: [0, 0, l * 0.42], ...o }); m.poe(bola(0.3, 7), '#5a6298', [l * 0.55, 2.62, 1.22], { e: [1.1, 0.45, 0.6], ...o }); // olheira
    m.poe(bola(0.12, 7), raio, [l * 1.42, 2.55, 0.75], { brilho: 0.8, ...o });
    const j = braco(l, 1.9, 2.1, 0.4); m.poe(bola(0.5, 9), c, [l * 2.6, 1.9, 1.0], j); m.poe(bola(0.42, 9), '#b4bae0', [l * 2.85, 1.85, 1.6], j);
    for (const [x, y] of [[0.7, 0.75], [1.5, 0.95]]) { m.poe(caixa(0.36, 0.85, 0.16), raio, [l * x, y, 0.2], { r: [0, 0, l * 0.4], brilho: 1, parte: P.mola, junta: [l * x, 1.4, 0] }); m.poe(cone(0.24, 0.9, 3), raio, [l * (x - 0.12), y - 0.68, 0.2], { r: [Math.PI, 0, l * -0.35], brilho: 1, parte: P.mola, junta: [l * x, 1.4, 0] }); }
  });
  const j = braco(1, 1.9, 2.1, 0.4); m.poe(caixa(0.55, 0.16, 1.4), '#38b0ff', [2.85, 2.5, 1.7], { r: [-0.9, 0, 0.1], ...j }); m.poe(caixa(0.6, 0.18, 0.2), raio, [2.85, 2.72, 1.72], { r: [-0.9, 0, 0.1], ...j }); // chinelo
  m.poe(bola(0.5, 9), '#2a2048', [0, 2.15, 1.3], { e: [1.3, 0.7, 0.5], ...o }); m.poe(bola(0.3, 7), '#ff5a7a', [0, 2.02, 1.42], { e: [1.2, 0.5, 0.6], ...o }); m.poe(caixa(1.1, 0.12, 0.08), '#ffffff', [0, 2.38, 1.5], o);
}

function polvo(m) {
  const c = '#c23a8a', e = '#8a1f66', v = '#ffb0d8', h = { parte: P.cabeca, junta: [0, 1.8, 0] };
  m.poe(bola(1.65, 14), c, [0, 3.6, -0.25], { e: [1, 1.15, 1], ...h }); m.poe(bola(1.35, 12), c, [0, 2.1, 0.1], { e: [1.1, 0.85, 1], ...h });
  for (const [x, y, z, t] of [[-0.9, 4.6, 0.55, 0.26], [0.75, 4.85, 0.4, 0.32], [0.1, 5.2, 0.3, 0.2], [1.25, 4.0, 0.6, 0.2]]) m.poe(bola(t, 7), v, [x, y, z], { brilho: 0.25, ...h });
  m.par((l) => {
    m.poe(bola(0.55, 11), '#ffe9a0', [l * 0.68, 3.0, 1.15], { brilho: 0.25, ...h }); m.poe(caixa(0.62, 0.17, 0.2), '#1a0818', [l * 0.68, 3.0, 1.65], h); m.poe(caixa(1.0, 0.24, 0.3), e, [l * 0.7, 3.5, 1.4], { r: [0, 0, l * 0.35], ...h });
    for (let i = 0; i < 4; i++) { // oito tentáculos com ventosas
      const a = l * (0.45 + i * 0.68), j = { parte: P.pata, junta: [Math.sin(a) * 1, 1.4, Math.cos(a)] }, R = (q) => Math.sin(q);
      let p = [Math.sin(a) * 0.95, 1.4, Math.cos(a) * 0.95];
      [[2.1, 0.55], [3.1, 0.3], [3.8, 1.0], [3.7, 1.9]].forEach(([d, y], k) => { const w = a + l * k * 0.09, n = [R(w) * d, y + (i % 2) * 0.15, Math.cos(w) * d]; liga(m, p, n, 0.42 - k * 0.09, 0.33 - k * 0.09, k % 2 ? e : c, j, 8); m.poe(bola(0.33 - k * 0.08, 7), c, n, j); m.poe(bola(0.12, 6), v, [n[0], n[1] + 0.05, n[2] + 0.28 - k * 0.05], { brilho: 0.2, ...j }); p = n; });
    }
  });
  m.poe(cone(0.3, 0.55, 5), '#ffb02e', [0, 2.15, 1.5], { r: [1.9, 0, 0], ...h }); m.poe(cristal(0.22), '#7cf0ff', [0, 4.0, 1.38], { brilho: 1, ...h });
  for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.8; m.poe(cone(0.15, 0.7, 5), '#ff8a5a', [Math.sin(a) * 1.05, 5.0 + Math.cos(a) * 0.45, -0.1], { r: [0, 0, -a * 0.8], brilho: 0.2, ...h }); } // coroa de coral
}

function pudim(m) {
  const o = { parte: P.cabeca, junta: [0, 0.4, 0] }, a = '#f7cf6a', k = '#a8480f';
  m.poe(tubo(2.6, 2.75, 0.22, 20), '#eaf4fa', [0, 0.12, 0]); m.poe(tubo(1.45, 2.1, 2.7, 18), a, [0, 1.65, 0], o); m.poe(bola(1.5, 16), k, [0, 3.0, 0], { e: [1, 0.3, 1], brilho: 0.15, ...o });
  for (let i = 0; i < 11; i++) { const t = i / 11 * 6.283, q = 0.5 + (i * 7 % 5) * 0.18; m.poe(tubo(0.2, 0.17, q, 7), k, [Math.sin(t) * (1.5 + q * 0.1), 2.95 - q / 2, Math.cos(t) * (1.5 + q * 0.1)], { brilho: 0.15, ...o }); m.poe(bola(0.19, 7), k, [Math.sin(t) * (1.53 + q * 0.17), 2.95 - q, Math.cos(t) * (1.53 + q * 0.17)], { brilho: 0.15, ...o }); }
  m.par((l) => {
    m.poe(bola(0.4, 10), '#ffffff', [l * 0.62, 2.05, 1.5], o); m.poe(bola(0.2, 8), '#3a1408', [l * 0.58, 2.05, 1.82], o); m.poe(bola(0.07, 5), '#ffffff', [l * 0.52, 2.16, 1.98], { brilho: 1, ...o }); m.poe(caixa(0.8, 0.18, 0.25), k, [l * 0.62, 2.5, 1.55], { r: [0, 0, l * 0.4], ...o });
    m.poe(bola(0.26, 8), '#ff8a9a', [l * 1.15, 1.6, 1.4], { e: [1, 0.7, 0.5], ...o }); // bochecha
    const j = braco(l, 1.7, 2, 0.3); liga(m, [l * 1.65, 2.0, 0.4], [l * 2.6, 1.5, 1.2], 0.2, 0.16, a, j); m.poe(bola(0.42, 9), a, [l * 2.75, 1.45, 1.4], j);
  });
  m.poe(bola(0.45, 9), '#6a1f1a', [0, 1.35, 1.75], { e: [1.5, 0.75, 0.5], ...o }); m.poe(bola(0.25, 7), '#ff6a7a', [0, 1.2, 1.88], { e: [1.3, 0.6, 0.5], ...o });
  const j = braco(1, 1.7, 2, 0.3); m.poe(tubo(0.08, 0.08, 2.6, 6), '#dfe6f0', [2.85, 2.3, 1.6], j); m.poe(bola(0.42, 9), '#eef3fa', [2.85, 3.75, 1.6], { e: [0.9, 1.25, 0.35], ...j }); // cetro de colher
  m.poe(tubo(0.75, 0.62, 0.42, 12), '#ffc93c', [0, 3.6, 0], { brilho: 0.25, ...o }); for (let i = 0; i < 7; i++) { const t = i / 7 * 6.283; m.poe(cone(0.15, 0.5, 4), '#ffc93c', [Math.sin(t) * 0.68, 4.0, Math.cos(t) * 0.68], { brilho: 0.25, ...o }); m.poe(bola(0.1, 6), '#ff3f6c', [Math.sin(t) * 0.68, 4.28, Math.cos(t) * 0.68], { brilho: 0.6, ...o }); }
  m.poe(bola(0.42, 10), '#e01f3c', [0, 4.25, 0], { brilho: 0.3, ...o }); m.poe(tubo(0.04, 0.04, 0.6, 5), '#4f8a2a', [0.1, 4.8, 0], { r: [0, 0, -0.3], ...o });
}

function olhao(m) {
  const h = { parte: P.cabeca, junta: [0, 3, 0] };
  m.poe(bola(1.9, 18), '#f4efff', [0, 3.1, 0], h); m.poe(bola(1.15, 16), '#6a3cff', [0, 3.1, 1.12], { e: [1, 1, 0.75], brilho: 0.35, ...h }); m.poe(bola(0.85, 14), '#ff5af0', [0, 3.1, 1.52], { e: [1, 1, 0.6], brilho: 0.6, ...h }); m.poe(bola(0.5, 12), '#0a0618', [0, 3.1, 1.9], { e: [0.7, 1.25, 0.4], ...h }); m.poe(bola(0.16, 7), '#ffffff', [0.35, 3.5, 2.02], { brilho: 1, ...h });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.3; liga(m, [Math.sin(a) * 1.75, 3.1 + Math.cos(a) * 1.75, 0.4], [Math.sin(a + 0.25) * 1.05, 3.1 + Math.cos(a + 0.25) * 1.05, 1.55], 0.05, 0.02, '#ff4f7a', { brilho: 0.3, ...h }, 4); } // veias
  m.poe(bola(2.0, 16), '#3a1f7a', [0, 3.35, -0.25], { e: [1.02, 1, 0.9], r: [-0.25, 0, 0], ...h }); // pálpebra
  const g = { parte: P.gira, junta: [0, 3.1, 0] }; m.poe(rosca(2.75, 0.12, 30), '#ffc93c', [0, 3.1, 0], { r: [1.35, 0, 0], brilho: 0.5, ...g }); m.poe(rosca(3.05, 0.06, 30), '#7cf0ff', [0, 3.1, 0], { r: [1.35, 0, 0], brilho: 0.7, ...g });
  for (let i = 0; i < 4; i++) { const a = i * 1.571; m.poe(pedra(0.28), '#8a7fb8', [Math.sin(a) * 2.9, 3.1 + Math.sin(a) * 0.3, Math.cos(a) * 2.9], g); }
  m.par((l) => { for (let i = 0; i < 3; i++) { const j = { parte: P.mola, junta: [l * 0.8, 1.6, -0.3] }, x = l * (0.45 + i * 0.55); liga(m, [x, 1.7 + i * 0.25, -0.3], [x * 1.3, 0.75, -0.1], 0.17, 0.1, '#5a2fb0', j); liga(m, [x * 1.3, 0.75, -0.1], [x * 1.1, 0.1, 0.4], 0.1, 0.03, '#7c4fe0', j); } m.poe(cone(0.22, 1.1, 5), '#5a2fb0', [l * 1.25, 4.9, -0.2], { r: [0, 0, l * -0.6], ...h }); m.poe(bola(0.18, 7), '#ff5af0', [l * 1.6, 5.4, -0.2], { brilho: 1, ...h }); });
}

export const CHEFOES = { siri, trovoada, polvo, pudim, olhao };
