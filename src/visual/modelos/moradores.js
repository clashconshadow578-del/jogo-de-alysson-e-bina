// Monstros que só moram em um mapa da masmorra (múmia, cogumelo, diabinho...). A chave é o id usado em conteudo/inimigos.
import { bola, caixa, cone, tubo, folha, pedra, rosca, cristal, cipo, noCipo } from '../construtor.js';
import { P } from '../lote.js';
import { liga, DEITA } from './pecas.js';

const perna = (l, x, y, z = 0) => ({ parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * x, y, z] });
const braco = (l, x, y, z = 0) => ({ parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * x, y, z] });
const cab = (y, z = 0) => ({ parte: P.cabeca, junta: [0, y, z] });
const roda = (n, fn) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; fn(Math.sin(a), Math.cos(a), i, a); } };

// ---------- catacumba ----------
function mumia(m) {
  const f = '#e6dcc0', s = '#b8a884', h = cab(1.25);
  m.par((l) => {
    m.poe(tubo(0.12, 0.1, 0.6, 7), f, [l * 0.17, 0.34, 0], perna(l, 0.17, 0.66)); for (const y of [0.2, 0.42]) m.poe(rosca(0.115, 0.022, 8), s, [l * 0.17, y, 0], { r: [1.4, 0, 0], ...perna(l, 0.17, 0.66) }); m.poe(bola(0.13, 7), f, [l * 0.17, 0.08, 0.06], { e: [1, 0.6, 1.4], ...perna(l, 0.17, 0.66) });
    m.poe(tubo(0.085, 0.095, 0.62, 7), f, [l * 0.32, 1.2, 0.34], { r: [1.5, 0, 0] }); for (const z of [0.2, 0.42]) m.poe(rosca(0.09, 0.02, 8), s, [l * 0.32, 1.2, z], { r: [0, l * 0.2, 0] }); m.poe(bola(0.12, 7), f, [l * 0.32, 1.19, 0.68]); // braços esticados
    m.poe(folha(0.62, 0.1, 0.02, 4), f, [l * 0.33, 1.14, 0.5], { r: [Math.PI, 0, l * 0.15], parte: P.mola });
  });
  m.poe(tubo(0.27, 0.23, 0.68, 10), f, [0, 0.98, 0]); for (let i = 0; i < 5; i++) m.poe(rosca(0.265 - i * 0.006, 0.024, 12), i % 2 ? '#cfc09a' : s, [0, 1.26 - i * 0.14, 0], { r: [DEITA[0] + (i % 2 ? 0.16 : -0.16), 0, 0] });
  m.poe(bola(0.31, 10), f, [0, 1.6, 0], { e: [0.95, 1.08, 0.95], ...h }); for (let i = 0; i < 4; i++) if (i !== 2) m.poe(rosca(0.3 - Math.abs(i - 1.5) * 0.035, 0.026, 12), s, [0, 1.84 - i * 0.14, 0], { r: [DEITA[0] + (i % 2 ? 0.2 : -0.12), 0, 0], ...h });
  m.poe(caixa(0.46, 0.13, 0.1), '#1c1410', [0, 1.6, 0.25], h); m.par((l) => m.poe(bola(0.055, 7), '#ffe14d', [l * 0.12, 1.6, 0.31], { brilho: 1.3, ...h })); m.poe(folha(0.8, 0.12, 0.02, 5), f, [0.2, 1.7, -0.2], { r: [2.3, 0, 0], parte: P.mola, junta: [0.2, 1.7, -0.2] });
}
// ---------- cogumelos ----------
function cogumelo(m) {
  const c = '#c03cd8', p = '#f0e2cf', h = cab(0.6); m.poe(tubo(0.3, 0.42, 0.8, 10), p, [0, 0.5, 0]); m.par((l) => m.poe(bola(0.2, 7), '#d8c4a8', [l * 0.24, 0.1, 0.08], { e: [1, 0.6, 1.3], ...perna(l, 0.24, 0.35) }));
  m.poe(bola(0.82, 14), c, [0, 1.12, 0], { e: [1, 0.66, 1], brilho: 0.16, ...h }); m.poe(tubo(0.72, 0.5, 0.16, 14), '#ffd8f4', [0, 0.95, 0], h); m.poe(rosca(0.76, 0.05, 18), '#e88af4', [0, 1.0, 0], { r: DEITA, ...h });
  for (const [x, z, t] of [[0, 0.55, 0.17], [0.42, 0.3, 0.13], [-0.45, 0.2, 0.15], [0.2, -0.5, 0.16], [-0.3, -0.45, 0.12]]) m.poe(bola(t, 8), '#b8ff6a', [x, 1.12 + Math.sqrt(Math.max(0, 0.67 - x * x - z * z)) * 0.66, z], { e: [1, 0.5, 1], brilho: 0.8, ...h });
  m.par((l) => { m.poe(bola(0.1, 8), '#ffffff', [l * 0.14, 0.7, 0.34]); m.poe(bola(0.055, 6), '#3a0a4a', [l * 0.13, 0.69, 0.42]); m.poe(caixa(0.2, 0.05, 0.06), '#8a6a50', [l * 0.14, 0.82, 0.37], { r: [0, 0, l * 0.4] }); m.poe(tubo(0.05, 0.06, 0.34, 6), p, [l * 0.44, 0.5, 0.12], { r: [0.5, 0, l * 0.8], ...braco(l, 0.36, 0.6) }); });
  m.poe(bola(0.1, 7), '#4a1030', [0, 0.46, 0.4], { e: [1.5, 0.8, 0.5] });
}
// ---------- fornalha ----------
function diabinho(m) {
  const c = '#e8321f', e = '#8a1410', h = cab(1.4); m.poe(bola(0.24, 9), c, [0, 1.15, 0], { e: [1, 1.2, 0.9] }); m.poe(bola(0.18, 8), '#ffa05a', [0, 1.1, 0.12], { e: [0.9, 1.1, 0.7] }); m.poe(bola(0.3, 10), c, [0, 1.58, 0], h);
  m.par((l) => {
    m.poe(cone(0.075, 0.34, 6), '#2a1010', [l * 0.18, 1.92, 0], { r: [0.1, 0, l * -0.35], ...h }); m.poe(bola(0.075, 7), '#ffe14d', [l * 0.11, 1.62, 0.25], { brilho: 1, ...h }); m.poe(bola(0.035, 5), '#2a0505', [l * 0.1, 1.61, 0.315], h); m.poe(caixa(0.18, 0.05, 0.05), e, [l * 0.12, 1.73, 0.26], { r: [0, 0, l * 0.5], ...h }); m.poe(folha(0.3, 0.16, 0.05, 5), c, [l * 0.27, 1.58, 0], { r: [0, 0, l * -1.3], ...h });
    const a = { parte: P.pata, junta: [l * 0.15, 1.3, l * 0.2] }; liga(m, [l * 0.12, 1.3, -0.15], [l * 0.62, 1.78, -0.25], 0.03, 0.02, e, a, 5); for (const [x, y] of [[1.0, 1.35], [0.72, 1.0]]) { const F = [l * 0.62, 1.78, -0.25]; m.poe(folha(+Math.hypot(x - 0.62, y - 1.78).toFixed(2), 0.44, 0.03, 5), '#ff7a2a', F, { r: [Math.PI, 0, l * -Math.atan2(x - 0.62, 1.78 - y)], brilho: 0.25, ...a }); }
    m.poe(tubo(0.05, 0.04, 0.36, 6), c, [l * 0.12, 0.78, 0], perna(l, 0.12, 0.95)); m.poe(bola(0.07, 6), '#2a1010', [l * 0.12, 0.58, 0.04], perna(l, 0.12, 0.95)); m.poe(tubo(0.045, 0.04, 0.36, 6), c, [l * 0.32, 1.12, 0.12], { r: [0.9, 0, l * 0.5], ...braco(l, 0.24, 1.25) });
  });
  m.poe(caixa(0.2, 0.05, 0.03), '#fff0d0', [0, 1.45, 0.28], h); liga(m, [0, 0.98, -0.18], [0.1, 0.72, -0.5], 0.035, 0.025, c, { parte: P.mola }); m.poe(cone(0.09, 0.18, 4), '#2a1010', [0.12, 0.7, -0.6], { r: [-1.9, 0, 0], parte: P.mola });
  m.poe(bola(0.15, 8), '#ffb02e', [0.42, 1.36, 0.42], { brilho: 1.2, ...braco(1, 0.24, 1.25) }); m.poe(cone(0.1, 0.26, 6), '#ff5a1f', [0.42, 1.56, 0.4], { brilho: 1, ...braco(1, 0.24, 1.25) });
}
function lagartixa(m) {
  const c = '#3a2226', f = '#ff7a24'; m.poe(bola(0.32, 10), c, [0, 0.36, 0], { e: [0.95, 0.7, 1.6] }); m.poe(bola(0.26, 9), c, [0, 0.42, 0.6], { e: [1, 0.75, 1.2], ...cab(0.4, 0.35) }); m.poe(caixa(0.3, 0.05, 0.3), '#ffb02e', [0, 0.33, 0.72], { brilho: 0.8, ...cab(0.4, 0.35) });
  for (let i = 0; i < 5; i++) m.poe(cone(0.085, 0.36 - Math.abs(i - 1) * 0.05, 5), i % 2 ? '#ffe14d' : f, [0, 0.66 - Math.abs(i - 1.5) * 0.04, 0.35 - i * 0.24], { r: [-0.35, 0, 0], brilho: 1, parte: P.mola }); for (let i = 0; i < 5; i++) m.par((l) => m.poe(caixa(0.05, 0.03, 0.13), f, [l * (0.24 - Math.abs(i - 2) * 0.02), 0.44, 0.35 - i * 0.2], { r: [0, l * 0.5, 0], brilho: 1 }));
  let p = [0, 0.34, -0.42]; for (let i = 1; i < 5; i++) { const q = [Math.sin(i * 1.1) * 0.12, 0.3 + i * 0.03, -0.42 - i * 0.24]; liga(m, p, q, 0.17 - i * 0.032, 0.14 - i * 0.03, i % 2 ? c : '#5a2c26', { parte: P.mola, junta: [0, 0.34, -0.42] }); p = q; } m.poe(cone(0.1, 0.32, 5), '#ffb02e', [p[0], p[1] + 0.14, p[2] - 0.06], { brilho: 1.1, parte: P.mola, junta: [0, 0.34, -0.42] });
  m.par((l) => { m.poe(bola(0.085, 7), '#ffe14d', [l * 0.16, 0.6, 0.68], { brilho: 1, ...cab(0.4, 0.35) }); m.poe(caixa(0.03, 0.12, 0.03), '#1a0505', [l * 0.17, 0.6, 0.76], cab(0.4, 0.35)); for (const z of [0.3, -0.25]) { liga(m, [l * 0.22, 0.3, z], [l * 0.5, 0.16, z + 0.1], 0.06, 0.05, c, perna((l < 0) === (z > 0) ? -1 : 1, 0.22, 0.3, z)); m.poe(bola(0.08, 6), f, [l * 0.52, 0.07, z + 0.14], { e: [1.2, 0.5, 1.2], brilho: 0.5, ...perna((l < 0) === (z > 0) ? -1 : 1, 0.22, 0.3, z) }); } });
}
function carvao(m) {
  const c = '#2c2226', b = '#ff5a14', h = cab(1.35); m.poe(pedra(0.72), c, [0, 1.05, 0], { e: [1.05, 1, 0.9], r: [0.3, 0.4, 0] }); m.poe(pedra(0.42), '#3a2c30', [0, 1.78, 0.08], h);
  for (const [x, y, z, r] of [[0.1, 1.2, 0.64, 0.6], [-0.25, 0.9, 0.62, -0.5], [0.3, 0.75, 0.56, 1.2], [-0.05, 1.0, -0.62, 0.3]]) m.poe(caixa(0.07, 0.42, 0.05), b, [x, y, z], { r: [0, 0, r], brilho: 1.1 });
  m.par((l) => { m.poe(bola(0.1, 7), '#ffe14d', [l * 0.16, 1.82, 0.42], { brilho: 1.4, ...h }); m.poe(caixa(0.24, 0.07, 0.08), '#1a1214', [l * 0.16, 1.96, 0.42], { r: [0, 0, l * 0.4], ...h }); m.poe(pedra(0.27), c, [l * 0.88, 1.35, 0]); m.poe(pedra(0.33), '#3a2c30', [l * 1.0, 0.75, 0.22], braco(l, 0.88, 1.35)); m.poe(rosca(0.2, 0.05, 8), b, [l * 0.95, 1.05, 0.1], { r: [1.3, 0, 0], brilho: 1, ...braco(l, 0.88, 1.35) }); m.poe(pedra(0.28), c, [l * 0.34, 0.26, 0.04], perna(l, 0.34, 0.6)); });
  m.poe(caixa(0.32, 0.07, 0.06), b, [0, 1.6, 0.44], { brilho: 1.2, ...h }); for (let i = 0; i < 4; i++) m.poe(cone(0.1, 0.4 - (i % 2) * 0.1, 5), i % 2 ? '#ffb02e' : b, [(i - 1.5) * 0.17, 2.2, -0.02], { r: [0, 0, (i - 1.5) * -0.22], brilho: 1, parte: P.mola, junta: [0, 1.9, 0] });
}
// ---------- ruínas ----------
function gargula(m) {
  const c = '#8f96a4', e = '#6a7180', b = '#3cf0d0', h = cab(1.05, 0.15); m.poe(bola(0.32, 9), c, [0, 0.7, 0], { e: [1, 1.15, 0.95] }); m.poe(bola(0.28, 9), c, [0, 1.18, 0.2], h); m.poe(caixa(0.28, 0.18, 0.24), c, [0, 1.06, 0.4], h);
  m.par((l) => {
    m.poe(cone(0.075, 0.4, 5), e, [l * 0.19, 1.5, 0.08], { r: [-0.4, 0, l * -0.4], ...h }); m.poe(bola(0.07, 6), b, [l * 0.12, 1.23, 0.43], { brilho: 1.3, ...h }); m.poe(caixa(0.2, 0.07, 0.08), e, [l * 0.12, 1.33, 0.42], { r: [0, 0, l * 0.45], ...h }); m.poe(cone(0.03, 0.12, 4), '#ffffff', [l * 0.08, 0.98, 0.5], { r: [Math.PI, 0, 0], ...h });
    const a = { parte: P.pata, junta: [l * 0.18, 0.95, l * 0.2] }; liga(m, [l * 0.18, 0.95, -0.12], [l * 0.7, 1.6, -0.25], 0.07, 0.05, e, a, 5); for (const [x, y] of [[1.3, 1.3], [1.15, 0.85], [0.75, 0.6]]) { const F = [l * 0.7, 1.6, -0.25]; m.poe(folha(+Math.hypot(x - 0.7, y - 1.6).toFixed(2), 0.5, 0.05, 5), c, F, { r: [Math.PI, 0, l * -Math.atan2(x - 0.7, 1.6 - y)], ...a }); }
    m.poe(bola(0.18, 7), e, [l * 0.24, 0.32, 0.14], { e: [1, 1.2, 1.3] }); m.poe(caixa(0.2, 0.12, 0.3), c, [l * 0.25, 0.1, 0.26]); m.poe(tubo(0.075, 0.09, 0.5, 6), c, [l * 0.2, 0.42, 0.36], { r: [0.15, 0, 0], ...braco(l, 0.2, 0.7, 0.2) });
  });
  for (const [x, y, z, r] of [[0.08, 0.8, 0.33, 0.5], [-0.12, 0.62, 0.32, -0.6]]) m.poe(caixa(0.035, 0.24, 0.03), b, [x, y, z], { r: [0, 0, r], brilho: 0.9 });
}
function totem(m) {
  const cores = ['#8a8f86', '#9c8a6a', '#7f8c94']; m.poe(caixa(1.1, 0.2, 1.1), '#5e6660', [0, 0.1, 0]);
  cores.forEach((c, i) => { const y = 0.6 + i * 0.75; m.poe(caixa(0.86 - i * 0.05, 0.7, 0.8 - i * 0.05), c, [0, y, 0]); m.par((l) => { m.poe(bola(0.11, 7), '#3cf0d0', [l * 0.2, y + 0.12, 0.4 - i * 0.025], { brilho: 1.2 }); m.poe(caixa(0.26, 0.07, 0.08), '#4a504a', [l * 0.2, y + 0.26, 0.41 - i * 0.025], { r: [0, 0, l * (i === 1 ? -0.3 : 0.35)] }); }); m.poe(caixa(0.4, i === 1 ? 0.2 : 0.09, 0.06), '#2a2f2a', [0, y - 0.16, 0.4 - i * 0.025]); for (let k = -1; k < 2; k++) m.poe(cone(0.05, 0.12, 4), '#f0e8d0', [k * 0.13, y - 0.1, 0.44 - i * 0.025], { r: [Math.PI, 0, 0] }); });
  m.par((l) => m.poe(folha(1.0, 0.44, 0.08, 6), '#e0603a', [l * 0.36, 1.5, 0], { r: [0, 0, l * -1.15], parte: P.mola, junta: [l * 0.36, 1.5, 0] })); m.poe(cristal(0.24), '#8afff0', [0, 2.85, 0], { brilho: 1.3, parte: P.gira, junta: [0, 2.85, 0] }); m.poe(rosca(0.42, 0.035, 16), '#3cf0d0', [0, 2.85, 0], { r: [1.3, 0, 0], brilho: 1.1, parte: P.gira, junta: [0, 2.85, 0] });
}
// ---------- cripta ----------
function fantasma(m) {
  const c = '#d4f2ff'; m.poe(bola(0.4, 13), c, [0, 1.25, 0], { brilho: 0.35 }); m.poe(tubo(0.4, 0.46, 0.55, 13), c, [0, 0.98, 0], { brilho: 0.3 }); roda(7, (s, k) => m.poe(cone(0.17, 0.5, 6), '#a8dcff', [s * 0.32, 0.56, k * 0.32], { r: [Math.PI, 0, 0], brilho: 0.35, parte: P.mola, junta: [0, 0.8, 0] }));
  m.par((l) => { m.poe(bola(0.12, 8), '#12203a', [l * 0.15, 1.32, 0.31], { e: [0.85, 1.25, 0.6] }); m.poe(bola(0.045, 6), '#5cf0ff', [l * 0.15, 1.35, 0.385], { brilho: 1.5 }); m.poe(bola(0.13, 7), c, [l * 0.46, 1.05, 0.28], { e: [0.8, 0.8, 1.5], brilho: 0.35, ...braco(l, 0.36, 1.1) }); }); m.poe(bola(0.12, 8), '#12203a', [0, 1.06, 0.4], { e: [1, 1.3, 0.5] });
  m.poe(rosca(0.46, 0.03, 16), '#7c8ca8', [0, 0.95, 0], { r: [1.3, 0.2, 0] }); m.poe(rosca(0.09, 0.03, 8), '#7c8ca8', [0.3, 0.72, 0.4], { parte: P.mola }); m.poe(rosca(0.09, 0.03, 8), '#7c8ca8', [0.33, 0.56, 0.42], { r: [0, 1.4, 0], parte: P.mola });
}
function boneco(m) {
  const b = '#f4fbff', h = cab(1.3); m.poe(bola(0.56, 13), b, [0, 0.5, 0], { e: [1, 0.92, 1] }); m.poe(bola(0.41, 12), b, [0, 1.18, 0]); m.poe(bola(0.31, 11), b, [0, 1.72, 0.02], h); m.poe(cone(0.075, 0.42, 7), '#ff8a2a', [0, 1.7, 0.46], { r: DEITA, ...h });
  m.par((l) => { m.poe(bola(0.055, 6), '#14101c', [l * 0.12, 1.8, 0.29], h); m.poe(caixa(0.2, 0.045, 0.05), '#3a2418', [l * 0.12, 1.91, 0.29], { r: [0, 0, l * 0.5], ...h }); liga(m, [l * 0.36, 1.25, 0], [l * 0.95, 1.55, 0.2], 0.035, 0.022, '#5a3a20', braco(l, 0.36, 1.25), 5); liga(m, [l * 0.82, 1.48, 0.15], [l * 0.95, 1.75, 0.15], 0.02, 0.012, '#5a3a20', braco(l, 0.36, 1.25), 4); });
  for (let i = 0; i < 5; i++) m.poe(bola(0.03, 5), '#14101c', [(i - 2) * 0.07, 1.58 + Math.abs(i - 2) * 0.022, 0.3], h); for (const y of [1.3, 1.08]) m.poe(bola(0.05, 6), '#c8203c', [0, y, 0.4], { brilho: 0.2 }); m.poe(rosca(0.29, 0.08, 13), '#c8203c', [0, 1.46, 0], { r: DEITA }); m.poe(folha(0.55, 0.2, 0.06, 5), '#c8203c', [0.2, 1.46, 0.2], { r: [Math.PI - 0.1, 0, 0.1], parte: P.mola });
  m.poe(tubo(0.36, 0.36, 0.05, 12), '#1c1826', [0, 1.98, 0], h); m.poe(tubo(0.24, 0.26, 0.4, 12), '#1c1826', [0, 2.18, 0], h); m.poe(tubo(0.265, 0.265, 0.08, 12), '#5cc8ff', [0, 2.05, 0], { brilho: 0.4, ...h });
}

// ---------- visita rara ----------
function escorpiao(m) {
  const c = '#a8541c', e = '#5c2a10', d = '#d8882c', v = '#9aff3c', h = cab(0.6, 0.4); m.poe(bola(0.46, 12), c, [0, 0.52, 0.12], { e: [1.1, 0.62, 1.05] }); m.poe(bola(0.42, 11), d, [0, 0.5, -0.36], { e: [1.05, 0.62, 1.1] }); m.poe(bola(0.32, 10), c, [0, 0.52, -0.82], { e: [1, 0.65, 1] });
  for (let i = 0; i < 4; i++) m.poe(rosca(0.36 - i * 0.03, 0.05, 14), e, [0, 0.56, 0.14 - i * 0.28], { e: [1.15, 0.72, 1] }); m.poe(bola(0.27, 10), d, [0, 0.62, 0.55], { e: [1.2, 0.7, 0.9], ...h });
  const cauda = [[0, 0.55, -1.0], [0, 0.95, -1.35], [0, 1.6, -1.42], [0, 2.2, -1.1], [0, 2.5, -0.55], [0, 2.42, -0.05]], j = { parte: P.mola, junta: [0, 0.55, -1.0] };
  for (let i = 0; i < 9; i++) { const t = i / 8.4, p = noCipo(cauda, t), r = 0.25 - i * 0.013; m.poe(bola(r, 10), i % 2 ? d : c, p, j); m.poe(cone(0.05, 0.16, 5), e, [p[0], p[1] + r * 0.8, p[2] - r * 0.6], { r: [-0.7 + t * 1.4, 0, 0], ...j }); }
  m.poe(bola(0.27, 12), d, [0, 2.34, 0.08], { e: [0.95, 0.95, 1.15], ...j }); m.poe(bola(0.17, 10), v, [0, 2.36, 0.1], { e: [1.75, 0.8, 1], brilho: 0.9, ...j }); m.poe(cipo([[0, 2.32, 0.3], [0, 2.2, 0.56], [0, 1.9, 0.62]], [0.12, 0.07, 0.008], 10, 8), '#1c0c06', [0, 0, 0], j); m.poe(bola(0.055, 7), v, [0, 1.84, 0.63], { e: [0.8, 1.4, 0.8], brilho: 1.7, ...j });
  m.par((l) => {
    for (let i = 0; i < 4; i++) { const z = 0.3 - i * 0.3, o = { parte: P.pata, junta: [l * 0.35, 0.5, z] }, a = [l * 0.78, 0.82, z + 0.12 - i * 0.1], b = [l * 1.12, 0.03, z + 0.24 - i * 0.18]; liga(m, [l * 0.35, 0.5, z], a, 0.07, 0.055, c, o, 6); liga(m, a, b, 0.055, 0.015, e, o, 6); m.poe(bola(0.07, 6), d, a, o); }
    const b = braco(l, 0.36, 0.55, 0.4), G = [l * 0.85, 0.66, 1.18]; liga(m, [l * 0.34, 0.52, 0.45], [l * 0.92, 0.72, 0.72], 0.1, 0.085, c, b, 7); liga(m, [l * 0.92, 0.72, 0.72], G, 0.085, 0.1, c, b, 7); m.poe(bola(0.23, 11), d, G, { e: [0.9, 0.75, 1.15], ...b }); for (const q of [-1, 1]) m.poe(cipo([[G[0] + q * 0.08, 0.66, 1.3], [G[0] + q * 0.27, 0.66, 1.52], [G[0] + q * 0.05, 0.66, 1.84]], [0.13, 0.1, 0.01], 10, 7), q > 0 ? d : c, [0, 0, 0], b);
    for (const [x, y, t] of [[0.09, 0.78, 0.07], [0.2, 0.72, 0.05], [0.15, 0.85, 0.04]]) m.poe(bola(t, 7), '#ff3f2a', [l * x, y, 0.74], { brilho: 1.4, ...h }); liga(m, [l * 0.08, 0.5, 0.76], [l * 0.05, 0.4, 0.92], 0.045, 0.012, '#1c0c06', h, 5);
  });
  m.poe(tubo(0.16, 0.19, 0.09, 12), '#ffc93c', [0, 0.92, 0.5], { brilho: 0.5, ...h }); roda(5, (s, k) => m.poe(cone(0.05, 0.17, 5), '#ffc93c', [s * 0.15, 1.03, 0.5 + k * 0.15], { brilho: 0.6, ...h })); m.poe(cristal(0.06), '#ff2f4c', [0, 0.96, 0.68], { brilho: 1.2, ...h });
}

export const MORADORES = { mumia, cogumelo, diabinho, lagartixa, carvao, gargula, totem, fantasma, boneco, escorpiao };
// onde fica a cabeça (para as mutações): altura, distância para a frente, raio
export const CABECA_MORADORES = { mumia: [1.6, 0, 0.31], cogumelo: [1.25, 0, 0.6], diabinho: [1.58, 0, 0.3], lagartixa: [0.45, 0.6, 0.26], carvao: [1.78, 0.08, 0.42], gargula: [1.2, 0.2, 0.28], totem: [2.2, 0, 0.45], fantasma: [1.35, 0, 0.4], boneco: [1.75, 0, 0.31], escorpiao: [0.75, 0.55, 0.36] };
