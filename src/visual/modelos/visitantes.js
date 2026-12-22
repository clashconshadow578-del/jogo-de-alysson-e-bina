// Os monstros dos mapas de fora da masmorra. A chave é o id usado em conteudo/inimigos.
import { Modelo, bola, caixa, cone, tubo, folha, pedra, rosca, cristal } from '../construtor.js';
import { P } from '../lote.js';

const perna = (l, x, y, z = 0) => ({ parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * x, y, z] });
const braco = (l, x, y, z = 0) => ({ parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * x, y, z] });
const DEITA = [Math.PI / 2, 0, 0];
function olhos(m, x, y, z, t, op = {}, cor = '#120a10') { // olho branco com pupila, dos dois lados
  m.par((l) => { m.poe(bola(t, 7), '#ffffff', [l * x, y, z], op); m.poe(bola(t * 0.55, 6), cor, [l * x, y, z + t * 0.65], op); m.poe(bola(t * 0.2, 4), '#ffffff', [l * x + t * 0.2, y + t * 0.25, z + t * 1.12], { brilho: 1, ...op }); });
}
const bravo = (m, x, y, z, larg, cor, op = {}) => m.par((l) => m.poe(caixa(larg, 0.05, 0.07), cor, [l * x, y, z], { r: [0, 0, l * 0.4], ...op }));

// ---------- praia ----------
function siri(m) {
  const c = '#ff6a3c', e = '#c8401f';
  m.poe(bola(0.5, 11), c, [0, 0.52, 0], { e: [1.25, 0.72, 0.9] }); m.poe(bola(0.42, 9), '#ffd9a8', [0, 0.38, 0.1], { e: [1.2, 0.55, 0.92] });
  for (const [x, z] of [[-0.25, -0.1], [0.2, -0.2], [0, 0.1]]) m.poe(bola(0.07, 5), '#ffa070', [x, 0.86, z]);
  m.par((l) => {
    m.poe(tubo(0.035, 0.035, 0.26, 5), c, [l * 0.2, 0.95, 0.22]); m.poe(bola(0.12, 7), '#ffffff', [l * 0.2, 1.1, 0.24]); m.poe(bola(0.065, 6), '#120a10', [l * 0.18, 1.1, 0.34]);
    m.poe(caixa(0.22, 0.05, 0.08), e, [l * 0.2, 1.21, 0.28], { r: [0, 0, l * 0.45] });
    for (let i = 0; i < 3; i++) { const j = { parte: P.pata, junta: [l * 0.45, 0.45, 0.25 - i * 0.25] }; m.poe(tubo(0.05, 0.04, 0.42, 5), e, [l * 0.72, 0.45, 0.25 - i * 0.28], { r: [0, 0, l * -1.0], ...j }); m.poe(cone(0.045, 0.4, 5), c, [l * 0.93, 0.2, 0.25 - i * 0.3], { r: [Math.PI, 0, l * -0.15], ...j }); }
    const b = braco(l, 0.5, 0.6, 0.2); // pinças
    m.poe(tubo(0.07, 0.07, 0.4, 5), e, [l * 0.68, 0.72, 0.42], { r: [1.2, 0, l * -0.4], ...b }); m.poe(bola(0.2, 8), c, [l * 0.78, 0.85, 0.66], { e: [1, 0.8, 1.2], ...b });
    m.poe(cone(0.1, 0.36, 5), c, [l * 0.86, 0.95, 0.92], { r: [1.4, 0, 0], ...b }); m.poe(cone(0.08, 0.32, 5), '#ffb08a', [l * 0.7, 0.86, 0.92], { r: [1.6, 0, 0], ...b });
  });
  m.poe(caixa(0.22, 0.04, 0.04), '#5a1408', [0, 0.52, 0.44]);
}
function gaivota(m) {
  const b = '#fbf8f0', c = '#a9b4c2';
  m.poe(bola(0.26, 9), b, [0, 1.35, 0], { e: [0.95, 0.9, 1.5] }); m.poe(bola(0.2, 8), b, [0, 1.56, 0.32], { parte: P.cabeca, junta: [0, 1.4, 0.2] });
  const h = { parte: P.cabeca, junta: [0, 1.4, 0.2] };
  m.poe(cone(0.075, 0.34, 6), '#ffa52e', [0, 1.5, 0.62], { r: [1.7, 0, 0], ...h }); m.poe(caixa(0.05, 0.04, 0.08), '#e0412e', [0, 1.45, 0.72], h);
  m.par((l) => {
    m.poe(bola(0.05, 6), '#120a10', [l * 0.12, 1.62, 0.46], h); m.poe(caixa(0.13, 0.035, 0.05), '#6b7480', [l * 0.11, 1.7, 0.46], { r: [0, 0, l * 0.5], ...h });
    const a = { parte: P.pata, junta: [l * 0.18, 1.42, 0.2 * l] };
    m.poe(folha(0.75, 0.42, 0.05, 6), b, [l * 0.16, 1.42, 0], { r: [0, 0, l * -1.4], ...a }); m.poe(folha(0.62, 0.3, 0.045, 6), c, [l * 0.78, 1.55, -0.03], { r: [0, 0, l * -1.75], ...a }); m.poe(folha(0.24, 0.16, 0.05, 5), '#2a2f38', [l * 1.28, 1.44, -0.03], { r: [0, 0, l * -1.8], ...a });
    m.poe(tubo(0.02, 0.02, 0.2, 4), '#ffa52e', [l * 0.09, 1.08, -0.05]); m.poe(caixa(0.1, 0.02, 0.14), '#ffa52e', [l * 0.09, 0.98, 0]);
  });
  m.poe(folha(0.4, 0.34, 0.05, 6), c, [0, 1.35, -0.32], { r: [-1.7, 0, 0] });
  // o chinelo roubado
  m.poe(caixa(0.17, 0.05, 0.42), '#38b0ff', [0, 0.9, 0.05], { r: [0.2, 0, 0] }); m.poe(caixa(0.17, 0.05, 0.06), '#ffe14d', [0, 0.95, 0.12], { r: [0.2, 0, 0] });
}
function coco(m) {
  const j = { parte: P.pernaE, junta: [0, 0.68, 0] }; // rola balançando
  m.poe(bola(0.68, 11), '#7a4b28', [0, 0.68, 0], j);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1 - i / 7; m.poe(cone(0.05, 0.26, 4), i % 2 ? '#5c3518' : '#a87444', [Math.sin(a) * Math.sqrt(Math.max(0, 1 - y * y)) * 0.66, 0.68 + y * 0.66, Math.cos(a) * Math.sqrt(Math.max(0, 1 - y * y)) * 0.66], { r: [Math.acos(Math.max(-1, Math.min(1, y))), a, 0], ...j }); }
  olhos(m, 0.22, 0.82, 0.56, 0.15, {}); bravo(m, 0.22, 1.02, 0.6, 0.3, '#3c1f0c'); m.poe(bola(0.13, 7), '#2a1206', [0, 0.46, 0.6], { e: [1.4, 1, 0.5] }); m.par((l) => m.poe(cone(0.04, 0.12, 4), '#fff6dc', [l * 0.08, 0.5, 0.66], { r: [Math.PI, 0, 0] }));
  for (let i = 0; i < 4; i++) m.poe(folha(0.6, 0.24, 0.05, 6), i % 2 ? '#4fae3a' : '#6fce4a', [0, 1.28, 0], { r: [0.95, i * 1.57 + 0.4, 0], parte: P.mola, junta: [0, 1.28, 0] });
}
// ---------- céu ----------
function ovelha(m) {
  const b = '#ffffff', f = '#4a3c5c';
  for (const [x, y, z, t] of [[0, 0.72, 0, 0.42], [0.28, 0.8, 0.12, 0.3], [-0.28, 0.78, 0.1, 0.3], [0.2, 0.75, -0.3, 0.32], [-0.2, 0.82, -0.28, 0.32], [0, 1.02, -0.05, 0.32]]) m.poe(bola(t, 8), b, [x, y, z], { brilho: 0.12 });
  const h = { parte: P.cabeca, junta: [0, 0.9, 0.3] };
  m.poe(bola(0.23, 8), f, [0, 0.98, 0.5], { e: [0.9, 1.15, 1], ...h }); m.poe(bola(0.2, 7), b, [0, 1.22, 0.42], { brilho: 0.12, ...h });
  m.par((l) => {
    m.poe(bola(0.075, 6), '#ffffff', [l * 0.1, 1.03, 0.69], h); m.poe(bola(0.04, 5), '#ff4f7a', [l * 0.1, 1.03, 0.76], { brilho: 0.6, ...h }); m.poe(folha(0.3, 0.16, 0.06, 6), f, [l * 0.2, 1.1, 0.48], { r: [0, 0, l * -2], ...h });
    m.poe(rosca(0.12, 0.05, 8, 4.4), '#ffd86a', [l * 0.27, 1.2, 0.42], { r: [0, l * 1.3, 0], brilho: 0.15, ...h });
    for (const z of [0.22, -0.25]) m.poe(tubo(0.065, 0.055, 0.36, 5), f, [l * 0.2, 0.2, z], perna((l < 0) === (z > 0) ? -1 : 1, 0.2, 0.42, z));
  });
}
function cupido(m) {
  const p = '#ffc9b0', c = '#ffe08a';
  m.poe(bola(0.25, 9), p, [0, 1.2, 0], { e: [1, 1.05, 0.9] }); m.poe(bola(0.2, 8), '#ffffff', [0, 1.0, 0], { e: [1.1, 0.8, 1.05] });
  const h = { parte: P.cabeca, junta: [0, 1.35, 0] };
  m.poe(bola(0.24, 9), p, [0, 1.62, 0.02], h); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; m.poe(bola(0.1, 6), c, [Math.sin(a) * 0.17, 1.78 + (i % 2) * 0.05, Math.cos(a) * 0.17 - 0.03], { brilho: 0.1, ...h }); }
  m.poe(rosca(0.18, 0.025, 12), '#ffe14d', [0, 2.08, 0], { r: DEITA, brilho: 0.9, ...h }); olhos(m, 0.09, 1.63, 0.2, 0.06, h, '#d0215a'); m.poe(bola(0.045, 5), '#ff7a9a', [0, 1.52, 0.24], h);
  m.par((l) => {
    m.poe(folha(0.6, 0.36, 0.05, 6), '#ffffff', [l * 0.12, 1.25, -0.18], { r: [-0.2, 0, l * -1.0], brilho: 0.2, parte: P.pata, junta: [l * 0.1, 1.25, l * 0.2] }); m.poe(tubo(0.05, 0.05, 0.3, 5), p, [l * 0.12, 0.8, 0.05], perna(l, 0.12, 0.95));
    m.poe(tubo(0.045, 0.045, 0.34, 5), p, [l * 0.22, 1.25, 0.2], { r: [1.4, 0, l * -0.3] });
  });
  m.poe(rosca(0.32, 0.03, 12, 3.14), '#e0405a', [0, 1.25, 0.4], { r: [-1.571, 0, 0] }); m.poe(tubo(0.018, 0.018, 0.6, 4), '#b8733a', [0, 1.25, 0.5], { r: DEITA }); m.poe(cristal(0.085), '#ff3f7a', [0, 1.25, 0.84], { brilho: 0.9 });
}
function nuvem(m) {
  const c = '#6f7699', e = '#525a80', o = { parte: P.cabeca, junta: [0, 1.4, 0] };
  for (const [x, y, z, t] of [[0, 1.5, 0, 0.5], [0.45, 1.42, 0, 0.36], [-0.45, 1.42, 0, 0.36], [0.22, 1.82, -0.05, 0.36], [-0.25, 1.78, 0, 0.33], [0, 1.45, -0.3, 0.4]]) m.poe(bola(t, 8), t > 0.4 ? c : e, [x, y, z], o);
  olhos(m, 0.2, 1.52, 0.42, 0.12, o, '#ffe14d'); bravo(m, 0.2, 1.72, 0.48, 0.32, '#2f3554', o); m.poe(caixa(0.3, 0.05, 0.05), '#2f3554', [0, 1.28, 0.46], o);
  m.par((l) => { m.poe(caixa(0.13, 0.36, 0.07), '#ffe14d', [l * 0.32, 0.98, 0], { r: [0, 0, l * 0.4], brilho: 1, ...o }); m.poe(cone(0.09, 0.4, 3), '#ffe14d', [l * 0.27, 0.68, 0], { r: [Math.PI, 0, l * -0.35], brilho: 1, ...o }); });
}
// ---------- mar ----------
function peixe(m) {
  const c = '#ff8a2a', o = { parte: P.cabeca, junta: [0, 1, 0] };
  m.poe(bola(0.34, 10), c, [0, 1, 0.05], { e: [0.72, 0.95, 1.35], ...o }); for (const [z, t] of [[0.22, 0.325], [-0.2, 0.3]]) m.poe(rosca(t * 0.86, 0.05, 12), '#ffffff', [0, 1, z], { e: [0.76, 1, 1.6], ...o });
  m.par((l) => { m.poe(bola(0.1, 7), '#ffffff', [l * 0.18, 1.1, 0.36], o); m.poe(bola(0.055, 6), '#120a10', [l * 0.22, 1.1, 0.43], o); m.poe(caixa(0.05, 0.05, 0.2), '#a8480c', [l * 0.2, 1.23, 0.36], { r: [0.4, 0, 0], ...o }); m.poe(folha(0.4, 0.26, 0.04, 6), '#ffb05a', [l * 0.2, 0.92, 0], { r: [0.6, 0, l * -1.9], parte: P.pata, junta: [l * 0.2, 0.95, l * 0.2] }); });
  m.poe(folha(0.5, 0.5, 0.05, 6), c, [0, 1, -0.35], { r: [-1.57, 0, 0], e: [0.2, 1, 6], parte: P.asaE, junta: [0, 1, -0.3] }); m.poe(folha(0.34, 0.5, 0.05, 6), '#ffb05a', [0, 1.25, 0], { r: [-0.3, 0, 0], e: [0.3, 1, 6], ...o });
  m.poe(bola(0.09, 6), '#ff5a5a', [0, 0.98, 0.52], { brilho: 0.3, ...o }); // nariz de palhaço
}
function baiacu(m) {
  const c = '#ffd23c', o = { parte: P.cabeca, junta: [0, 1, 0] };
  m.poe(bola(0.52, 12), c, [0, 1, 0], o); m.poe(bola(0.46, 10), '#fff6dc', [0, 0.9, 0.06], { e: [1, 0.9, 1.02], ...o });
  for (let i = 0; i < 22; i++) { const y = 1 - (i + 0.5) / 11, a = i * 2.4, q = Math.sqrt(1 - y * y), z = Math.cos(a) * q; if (z > 0.72) continue; m.poe(cone(0.05, 0.24, 4), '#e08a1f', [Math.sin(a) * q * 0.58, 1 + y * 0.58, z * 0.58], { r: [Math.acos(y), a, 0], ...o }); }
  olhos(m, 0.24, 1.18, 0.4, 0.13, o); m.poe(bola(0.12, 7), '#e0705a', [0, 0.94, 0.5], { e: [1.3, 0.8, 0.6], ...o }); m.poe(bola(0.06, 5), '#4a1408', [0, 0.94, 0.56], o);
  m.par((l) => m.poe(folha(0.36, 0.3, 0.04, 6), '#ffb02e', [l * 0.48, 1, 0], { r: [0, 0, l * -1.6], parte: P.pata, junta: [l * 0.48, 1, l * 0.2] })); m.poe(folha(0.36, 0.3, 0.05, 6), '#ffb02e', [0, 1, -0.48], { r: [-1.57, 0, 0], e: [0.3, 1, 5], parte: P.asaE, junta: [0, 1, -0.45] });
}
function tubarao(m) {
  const c = '#5f86a6', b = '#e8f1f6', o = { parte: P.cabeca, junta: [0, 1, 0] };
  m.poe(bola(0.62, 12), c, [0, 1, 0], { e: [0.95, 0.85, 1.9], ...o }); m.poe(bola(0.56, 10), b, [0, 0.86, 0.12], { e: [0.92, 0.78, 1.8], ...o });
  m.poe(cone(0.3, 0.95, 4), c, [0, 1.75, -0.1], { r: [-0.45, 0, 0], e: [0.35, 1, 1.2], ...o });
  m.par((l) => {
    m.poe(bola(0.09, 6), '#ffffff', [l * 0.42, 1.18, 0.78], o); m.poe(bola(0.055, 5), '#d0142e', [l * 0.47, 1.18, 0.84], { brilho: 0.6, ...o }); m.poe(caixa(0.08, 0.06, 0.3), '#3c5a72', [l * 0.46, 1.32, 0.78], { r: [0.45, 0, 0], ...o });
    m.poe(folha(0.8, 0.44, 0.06, 6), c, [l * 0.5, 0.85, 0.15], { r: [-0.5, 0, l * -1.95], parte: P.pata, junta: [l * 0.5, 0.85, l * 0.2] });
    m.poe(folha(0.75, 0.4, 0.06, 6), c, [0, 1.05, -1.1], { r: [-0.9, 0, 0], e: [0.3, 1, 5], parte: P.asaE, junta: [0, 1, -1] });
  });
  m.poe(folha(0.5, 0.36, 0.06, 6), c, [0, 1.0, -1.1], { r: [-2.3, 0, 0], e: [0.3, 1, 5], parte: P.asaE, junta: [0, 1, -1] });
  m.poe(bola(0.34, 9), '#8a1c30', [0, 0.78, 0.92], { e: [1.1, 0.7, 0.7], ...o }); for (let i = -3; i <= 3; i++) { m.poe(cone(0.055, 0.17, 3), '#ffffff', [i * 0.1, 0.93, 1.13 - Math.abs(i) * 0.045], { r: [Math.PI, 0, 0], ...o }); m.poe(cone(0.05, 0.15, 3), '#ffffff', [i * 0.1, 0.63, 1.08 - Math.abs(i) * 0.045], o); }
}
// ---------- doces ----------
function jujuba(m) {
  const c = '#ff5aa8', o = { parte: P.cabeca, junta: [0, 0, 0] };
  m.poe(tubo(0.4, 0.5, 0.7, 12), c, [0, 0.42, 0], { brilho: 0.22, ...o }); m.poe(bola(0.4, 11), c, [0, 0.76, 0], { e: [1, 0.7, 1], brilho: 0.22, ...o });
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 0.2 + (i / 16) * 0.8, r = y > 0.76 ? 0.3 : 0.47 - y * 0.08; m.poe(cristal(0.045), '#ffffff', [Math.sin(a) * r, y, Math.cos(a) * r], { brilho: 0.5, ...o }); } // açúcar
  olhos(m, 0.15, 0.62, 0.42, 0.11, o); m.poe(bola(0.09, 6), '#7a1040', [0, 0.4, 0.46], { e: [1.4, 0.9, 0.5], ...o });
}
function biscoito(m) {
  const c = '#c98445', b = '#fff4e4';
  m.poe(bola(0.28, 9), c, [0, 0.78, 0], { e: [0.95, 1.05, 0.5] }); const h = { parte: P.cabeca, junta: [0, 1, 0] }; m.poe(bola(0.3, 10), c, [0, 1.3, 0], { e: [1, 1, 0.5], ...h });
  m.par((l) => {
    const p = perna(l, 0.14, 0.6), q = braco(l, 0.24, 0.95); m.poe(tubo(0.1, 0.12, 0.5, 6), c, [l * 0.15, 0.3, 0], p); m.poe(rosca(0.1, 0.025, 8), b, [l * 0.15, 0.2, 0], { r: DEITA, ...p });
    m.poe(tubo(0.085, 0.095, 0.46, 6), c, [l * 0.4, 0.9, 0], { r: [0, 0, l * 1.15], ...q }); m.poe(rosca(0.085, 0.022, 8), b, [l * 0.5, 0.86, 0], { r: [0, 1.57, 0], ...q });
    m.poe(bola(0.06, 6), '#2a1206', [l * 0.11, 1.36, 0.14], h); m.poe(caixa(0.15, 0.035, 0.04), b, [l * 0.12, 1.47, 0.14], { r: [0, 0, l * 0.4], ...h });
  });
  m.poe(rosca(0.12, 0.022, 8, 3.14), b, [0, 1.24, 0.14], { r: [0, 0, Math.PI], ...h }); for (const [y, k] of [[0.9, '#ff3f5c'], [0.72, '#4fc85a']]) m.poe(bola(0.06, 6), k, [0, y, 0.15], { brilho: 0.2 });
}
function cupcake(m) {
  const f = '#ff9ed2', o = { parte: P.cabeca, junta: [0, 0.7, 0] };
  m.poe(tubo(0.78, 0.55, 0.85, 14), '#5ac8d8', [0, 0.52, 0]); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.poe(tubo(0.05, 0.04, 0.86, 4), '#bff0f5', [Math.sin(a) * 0.68, 0.52, Math.cos(a) * 0.68], { r: [Math.cos(a) * 0.26, 0, -Math.sin(a) * 0.26] }); }
  m.poe(bola(0.84, 12), f, [0, 1.08, 0], { e: [1, 0.55, 1], ...o }); m.poe(bola(0.62, 11), '#ffb8e0', [0, 1.42, 0], { e: [1, 0.55, 1], ...o }); m.poe(bola(0.38, 9), f, [0, 1.72, 0], { e: [1, 0.65, 1], ...o });
  m.poe(bola(0.19, 8), '#e01f3c', [0, 2.04, 0], { brilho: 0.25, ...o }); m.poe(tubo(0.018, 0.018, 0.24, 4), '#4f8a2a', [0.05, 2.26, 0], { r: [0, 0, -0.35], ...o });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1.12 + (i % 5) * 0.12, r = 0.8 - (i % 5) * 0.12; m.poe(caixa(0.045, 0.14, 0.045), ['#ffe14d', '#7cf0ff', '#ffffff', '#8aff7a'][i % 4], [Math.sin(a) * r, y, Math.cos(a) * r], { r: [a, a, 0.8], brilho: 0.2, ...o }); }
  olhos(m, 0.24, 0.72, 0.66, 0.13); bravo(m, 0.24, 0.92, 0.72, 0.28, '#1f6a78'); m.poe(bola(0.14, 7), '#4a1030', [0, 0.45, 0.62], { e: [1.5, 0.8, 0.5] });
  m.par((l) => { const p = perna(l, 0.28, 0.2); m.poe(bola(0.19, 7), '#8a4a2a', [l * 0.3, 0.08, 0.08], { e: [1, 0.55, 1.4], ...p }); });
}
// ---------- espaço ----------
function alien(m) {
  const c = '#7dff6a', e = '#4fc040';
  m.poe(cone(0.3, 0.75, 9), '#b9c4e8', [0, 0.72, 0]); m.poe(bola(0.18, 8), c, [0, 1.02, 0]); m.poe(rosca(0.2, 0.035, 12), '#ffe14d', [0, 0.72, 0], { r: DEITA, brilho: 0.5 });
  const h = { parte: P.cabeca, junta: [0, 1.15, 0] }; m.poe(bola(0.4, 11), c, [0, 1.45, 0], { e: [1.05, 0.95, 0.92], ...h }); m.poe(bola(0.2, 8), c, [0, 1.16, 0.06], h);
  m.par((l) => {
    m.poe(bola(0.17, 9), '#0c0a1c', [l * 0.17, 1.44, 0.29], { e: [0.75, 1.15, 0.6], r: [0, 0, l * 0.5], ...h }); m.poe(bola(0.04, 5), '#ffffff', [l * 0.14, 1.52, 0.42], { brilho: 1, ...h });
    m.poe(tubo(0.02, 0.02, 0.34, 4), e, [l * 0.2, 1.92, 0], { r: [0, 0, l * -0.35], parte: P.mola, junta: [l * 0.14, 1.75, 0] }); m.poe(bola(0.075, 6), '#ff5af0', [l * 0.27, 2.1, 0], { brilho: 1, parte: P.mola, junta: [l * 0.14, 1.75, 0] });
    m.poe(tubo(0.05, 0.045, 0.42, 5), c, [l * 0.34, 0.86, 0.12], { r: [0.7, 0, l * 0.5], ...braco(l, 0.22, 1) }); const p = perna(l, 0.13, 0.42); m.poe(tubo(0.06, 0.06, 0.36, 5), c, [l * 0.14, 0.2, 0], p); m.poe(bola(0.1, 6), e, [l * 0.14, 0.05, 0.06], { e: [1, 0.5, 1.5], ...p });
  });
  m.poe(caixa(0.14, 0.03, 0.03), '#1f5a18', [0, 1.18, 0.26], h);
}
function disco(m) {
  const g = { parte: P.gira, junta: [0, 1.4, 0] };
  m.poe(bola(0.75, 14), '#aeb8dc', [0, 1.4, 0], { e: [1, 0.28, 1] }); m.poe(rosca(0.7, 0.07, 18), '#7c86b0', [0, 1.4, 0], { r: DEITA }); m.poe(bola(0.36, 11), '#7cf0ff', [0, 1.58, 0], { e: [1, 0.95, 1], brilho: 0.35 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; m.poe(bola(0.08, 6), ['#ffe14d', '#ff5af0'][i % 2], [Math.sin(a) * 0.68, 1.37, Math.cos(a) * 0.68], { brilho: 1, ...g }); }
  m.poe(bola(0.16, 8), '#7dff6a', [0, 1.62, 0.1]); m.par((l) => m.poe(bola(0.05, 5), '#0c0a1c', [l * 0.07, 1.66, 0.24])); m.poe(tubo(0.18, 0.42, 0.5, 10), '#ff9af8', [0, 1.0, 0], { brilho: 0.55 }); m.poe(tubo(0.02, 0.02, 0.24, 4), '#7c86b0', [0, 2.02, 0]); m.poe(bola(0.06, 5), '#ff3f5c', [0, 2.16, 0], { brilho: 1 });
}
function meteoro(m) {
  const j = { parte: P.pernaE, junta: [0, 0.8, 0] };
  m.poe(pedra(0.6), '#5a3a4a', [0, 0.8, 0], { r: [0.3, 0.5, 0.2], ...j }); for (const [x, y, z, t] of [[0.3, 1.1, 0.3, 0.2], [-0.35, 0.65, 0.35, 0.24], [0.1, 0.4, 0.4, 0.18]]) m.poe(pedra(t), '#ff7a2a', [x, y, z], { brilho: 0.9, ...j });
  olhos(m, 0.2, 0.92, 0.52, 0.12, {}, '#ff2f1a'); bravo(m, 0.2, 1.1, 0.56, 0.28, '#2a1420');
  for (let i = 0; i < 6; i++) { const a = i * 1.05; m.poe(cone(0.2, 1.1 + (i % 2) * 0.5, 5), i % 2 ? '#ffc93c' : '#ff6a1f', [Math.sin(a) * 0.34, 0.85 + Math.cos(a) * 0.34, -0.75], { r: [-1.57, 0, 0], brilho: 0.9, parte: P.mola, junta: [0, 0.8, -0.3] }); }
}
// ---------- raro ----------
function ladrao(m) {
  const o = '#ffc93c', e = '#c8861a';
  m.poe(bola(0.34, 10), o, [0, 0.85, 0], { e: [1, 1.15, 0.9], brilho: 0.35 }); const h = { parte: P.cabeca, junta: [0, 1.15, 0] }; m.poe(bola(0.32, 10), o, [0, 1.5, 0.03], { brilho: 0.35, ...h });
  m.poe(caixa(0.6, 0.17, 0.3), '#241a2e', [0, 1.55, 0.14], h); m.par((l) => { m.poe(bola(0.08, 6), '#ffffff', [l * 0.12, 1.55, 0.29], { brilho: 0.4, ...h }); m.poe(bola(0.045, 5), '#120a10', [l * 0.13, 1.55, 0.36], h); m.poe(folha(0.5, 0.2, 0.07, 6), e, [l * 0.27, 1.58, 0], { r: [0, 0, l * -1.1], ...h }); });
  m.poe(cone(0.3, 0.42, 8), '#5a2a86', [0, 1.92, -0.04], { r: [-0.25, 0, 0.2], ...h }); m.poe(tubo(0.34, 0.34, 0.07, 10), '#7a3ab8', [0, 1.76, 0], h); m.poe(cone(0.05, 0.2, 5), e, [0, 1.42, 0.42], { r: [1.8, 0, 0], ...h });
  m.par((l) => { const p = perna(l, 0.16, 0.55); m.poe(tubo(0.08, 0.07, 0.5, 6), e, [l * 0.17, 0.28, 0], p); m.poe(bola(0.14, 7), '#5a2a86', [l * 0.17, 0.07, 0.07], { e: [1, 0.6, 1.6], ...p }); m.poe(tubo(0.055, 0.05, 0.5, 5), o, [l * 0.32, 1.05, -0.12], { r: [-0.9, 0, l * 0.4], brilho: 0.3 }); });
  const s = { parte: P.mola, junta: [0, 1.1, -0.4] }; m.poe(bola(0.55, 10), '#8a5a34', [0, 1.05, -0.62], { e: [1, 1.05, 0.9], ...s }); m.poe(tubo(0.16, 0.1, 0.2, 7), '#5c3518', [0, 1.65, -0.55], s); m.poe(rosca(0.14, 0.04, 8), '#ff3f92', [0, 1.58, -0.56], { r: DEITA, ...s }); m.poe(cristal(0.2), '#ff7ae0', [0, 1.1, -1.12], { brilho: 1, ...s });
}

export const VISITANTES = { siri, gaivota, coco, ovelha, cupido, nuvem, peixe, baiacu, tubarao, jujuba, biscoito, cupcake, alien, disco, meteoro, ladrao };
// onde fica a cabeça de cada um, para as mutações: altura, distância para a frente, raio
export const CABECA_VISITANTES = {
  siri: [0.75, 0, 0.4], gaivota: [1.62, 0.32, 0.2], coco: [1.05, 0, 0.5], ovelha: [1.12, 0.45, 0.26], cupido: [1.72, 0, 0.24], nuvem: [1.7, 0, 0.45], peixe: [1.15, 0.1, 0.3], baiacu: [1.2, 0, 0.45], tubarao: [1.35, 0.4, 0.45],
  jujuba: [0.85, 0, 0.38], biscoito: [1.38, 0, 0.28], cupcake: [1.7, 0, 0.45], alien: [1.55, 0, 0.38], disco: [1.7, 0, 0.36], meteoro: [1.05, 0, 0.5], ladrao: [1.6, 0, 0.32],
};
