// Monstros do Fundo do Mar. A chave é o id usado em conteudo/inimigos.
import { bola, cipo, cone, massa, pano, rosca, ESCAMA, OSSO, PELE, ROCHA } from '../../construtor.js';
import { P } from '../../lote.js';
import { abs, bate, cab, cos, dentes, max, olho, PI, sin, sorte, sqrt } from './partes.js';

// barbatana de raios: linha de base, tamanho e para que lado cresce
function barbatana(m, base, alt, dir, cor, o, { raios = 6, onda = 0.12, brilho = 0 } = {}) {
  const n = base.length, L = base.map((p, i) => { const t = i / (n - 1), h = alt * (0.45 + 0.75 * sin((t * 0.75 + 0.15) * PI)) * (1 - onda * (i % 2)); return [0, 0.35, 0.7, 1].map((k) => [p[0] + dir[0] * h * k, p[1] + dir[1] * h * k, p[2] + dir[2] * h * k]); });
  m.poe(pano(L), cor, [0, 0, 0], { ...o, brilho, pinta: (x, y, z) => 0.72 + 0.4 * abs(sin((x + y + z) * raios * 4)) }); for (let i = 0; i < n; i += 2) m.poe(cipo([L[i][0], L[i][3]], [0.016, 0.004], 2, 4), cor, [0, 0, 0], { ...o, pinta: () => 0.55 });
}
const cauda = { parte: P.asaE, junta: [0, 1, -0.4] };

function peixe(m) {
  const c = '#ff7418', b = '#fff4e4', n = '#241410', o = { ...cab(1), tipo: ESCAMA }, R = (z) => 0.36 * sqrt(max(0, 1 - ((z - 0.04) / 0.56) ** 2)) ** 0.85;
  m.poe(massa(24, (x, y, z) => [x * 0.24 * (1 - max(0, -z) * 0.2), y * 0.36, z * 0.56]), c, [0, 1, 0.04], o); for (const [z, t] of [[0.24, 0.075], [-0.1, 0.085], [-0.38, 0.05]]) for (const [cor, e, k] of [[n, 1.04, t * 1.5], [b, 1.07, t]]) m.poe(rosca(R(z) * e * 0.985, 0.03, 18), cor, [0, 1, z], { e: [0.68, 1, k / 0.03 * 0.62], ...o, tipo: PELE }); // faixas brancas com contorno preto
  m.poe(massa(12, (x, y, z) => [x * 0.1, y * 0.07, z * 0.06]), '#3a0a0c', [0, 0.92, 0.545], { ...o, tipo: PELE }); m.poe(cipo([[-0.11, 0.9, 0.53], [-0.05, 0.965, 0.6], [0.05, 0.965, 0.6], [0.11, 0.9, 0.53]], [0.02, 0.034, 0.034, 0.02], 8, 6), '#ffa05a', [0, 0, 0], { ...o, tipo: PELE }); m.poe(cipo([[-0.11, 0.9, 0.53], [-0.05, 0.86, 0.585], [0.05, 0.86, 0.585], [0.11, 0.9, 0.53]], [0.02, 0.034, 0.034, 0.02], 8, 6), '#ffa05a', [0, 0, 0], { ...o, tipo: PELE }); dentes(m, 6, 0.08, 0.95, 0.595, 0.055, o, { curva: 0.03 }); dentes(m, 5, 0.07, 0.875, 0.585, 0.045, o, { curva: 0.03, vira: -1 });
  m.poe(bola(0.075, 9), '#ff2a3a', [0, 1.02, 0.61], { brilho: 0.4, ...o, tipo: PELE }); // nariz de palhaço
  m.par((l) => { olho(m, [l * 0.155, 1.1, 0.42], 0.085, { ...o, tipo: PELE }, { iris: '#ffd23c', pele: '#c84a08', ira: 0.6, brilha: 0.9 }); const a = bate(l, 0.2, 0.94), B = [0, 1, 2, 3, 4].map((i) => [l * 0.22, 1.02 - i * 0.045, 0.16 - i * 0.02]); barbatana(m, B, 0.4, [l * 0.8, -0.25, -0.45], '#ffa040', a); m.poe(cipo([[l * 0.06, 0.93, -0.0], [l * 0.23, 0.86, 0.1], [l * 0.24, 1.06, 0.2]], [0.004, 0.012, 0.004], 6, 4), '#a83c08', [0, 0, 0], { ...o, tipo: PELE }); });
  barbatana(m, Array.from({ length: 9 }, (_, i) => { const z = 0.26 - i * 0.075; return [0, 0.98 + R(z), z]; }), 0.2, [0, 0.85, -0.5], '#ffa040', o); barbatana(m, Array.from({ length: 5 }, (_, i) => { const z = 0.02 - i * 0.07; return [0, 1.03 - R(z), z]; }), 0.16, [0, -0.85, -0.5], '#ffa040', o); barbatana(m, Array.from({ length: 9 }, (_, i) => [0, 0.86 + i * 0.035, -0.46]), 0.36, [0, 0, -1], '#ffa040', cauda); m.par((l) => barbatana(m, [0, 1, 2, 3].map((i) => [0, 1 + l * (0.05 + i * 0.03), -0.5]), 0.36, [0, l * 0.62, -0.75], c, cauda));
}

function baiacu(m) {
  const c = '#e8b02c', b = '#fff2d8', n = '#7a4a10', o = cab(1);
  m.poe(massa(26, (x, y, z) => { const k = 0.54 * (1 + 0.02 * sin(x * 14) * sin(y * 13)); return [x * k, y * k, z * k]; }), c, [0, 1, 0], { ...o, tipo: ESCAMA, pinta: (x, y) => 0.72 + (y - 0.6) * 0.55 }); m.poe(massa(20, (x, y, z) => [x * 0.51, y * 0.42, z * 0.52]), b, [0, 0.88, 0.035], o);
  for (let i = 0; i < 11; i++) { const y = 0.95 - (i / 11) * 0.8, a = i * 2.4, q = sqrt(1 - y * y), z = cos(a) * q; if (z > 0.55) continue; m.poe(massa(8, (x, w, k) => [x * 0.11, w * 0.11, k * 0.11]), n, [sin(a) * q * 0.455, 1 + y * 0.455, z * 0.455], o); } // manchas
  for (let i = 0; i < 38; i++) { const y = 1 - (i + 0.5) / 19, a = i * 2.4, q = sqrt(1 - y * y), z = cos(a) * q, k = 0.24 + sorte(i) * 0.1; if (z > 0.78) continue; const p = [sin(a) * q, y, z]; m.poe(cipo([p.map((v, j) => v * 0.5 + (j === 1 ? 1 : 0)), p.map((v, j) => v * (0.55 + k * 0.5) + (j === 1 ? 1 : 0)), p.map((v, j) => v * (0.54 + k) + (j === 1 ? 1 : 0))], [0.05, 0.026, 0.002], 3, 5), y > -0.2 ? '#ffe2a0' : '#fffaf0', [0, 0, 0], { ...o, tipo: OSSO }); }
  m.poe(massa(13, (x, y, z) => [x * 0.17, y * 0.12, z * 0.09]), '#3a0c12', [0, 0.89, 0.49], o); m.poe(rosca(0.145, 0.05, 16), '#e87a5a', [0, 0.89, 0.53], { e: [1.15, 0.85, 1], ...o }); for (const v of [1, -1]) m.par((l) => m.poe(massa(7, (x, y, z) => [x * 0.05, y * 0.05, z * 0.03]), '#fff6e0', [l * 0.045, 0.89 + v * 0.065, 0.535], { ...o, tipo: OSSO })); // dentões
  m.par((l) => { olho(m, [l * 0.27, 1.19, 0.37], 0.135, o, { iris: '#28c0d8', pele: '#b8801c', ira: 0.5, brilha: 0.5, q: 11 }); barbatana(m, [0, 1, 2, 3, 4].map((i) => [l * 0.5, 1.1 - i * 0.05, 0.02 - i * 0.02]), 0.34, [l * 0.85, 0.1, -0.35], '#ffc85a', bate(l, 0.5, 1)); m.poe(massa(7, (x, y, z) => [x * 0.09, y * 0.05, z * 0.03]), '#ff8a6a', [l * 0.34, 0.95, 0.4], { r: [0, l * 0.7, 0], ...o }); });
  barbatana(m, [0, 1, 2, 3, 4].map((i) => [0, 1.44 - i * 0.03, -0.12 - i * 0.08]), 0.26, [0, 0.8, -0.55], '#ffc85a', o); barbatana(m, [0, 1, 2, 3, 4, 5, 6].map((i) => [0, 0.88 + i * 0.045, -0.5]), 0.36, [0, 0, -1], '#ffc85a', { parte: P.asaE, junta: [0, 1, -0.45] });
}

function tubarao(m) {
  const c = '#4a6c88', e = '#2c4458', b = '#e4ecf0', o = cab(1), cd = { parte: P.asaE, junta: [0, 1, -1] };
  const forma = (z) => (z > 0 ? 1 - z * z * 0.55 : 1 - (-z) ** 1.6 * 0.88);
  m.poe(massa(30, (x, y, z) => { const k = forma(z); return [x * 0.52 * k, y * 0.5 * k + (z > 0.4 ? (z - 0.4) * 0.14 : 0), z * 1.22]; }), c, [0, 1, 0], { ...o, tipo: ROCHA, pinta: (x, y) => 0.75 + (y - 0.6) * 0.42 }); m.poe(massa(24, (x, y, z) => { const k = forma(z); return [x * 0.49 * k, y * 0.42 * k, z * 1.14]; }), b, [0, 0.9, 0.04], o);
  // bocarra
  m.poe(massa(16, (x, y, z) => [x * 0.34, y * 0.17 - x * x * 0.05, z * 0.26]), '#4a0c18', [0, 0.78, 0.84], o); m.poe(massa(10, (x, y, z) => [x * 0.17, y * 0.05, z * 0.22]), '#c84a5a', [0, 0.69, 0.9], o); m.poe(cipo([[-0.4, 0.76, 0.62], [-0.27, 0.9, 0.98], [0, 0.95, 1.1], [0.27, 0.9, 0.98], [0.4, 0.76, 0.62]], [0.02, 0.034, 0.036, 0.034, 0.02], 16, 7), '#6e8ca4', [0, 0, 0], o); m.poe(cipo([[-0.38, 0.74, 0.62], [-0.25, 0.62, 0.94], [0, 0.6, 1.05], [0.25, 0.62, 0.94], [0.38, 0.74, 0.62]], [0.02, 0.034, 0.036, 0.034, 0.02], 16, 7), '#c8b4b4', [0, 0, 0], o);
  dentes(m, 11, 0.34, 0.9, 1.13, 0.2, o, { curva: 0.38, cor: '#ffffff' }); dentes(m, 9, 0.17, 0.88, 1.0, 0.11, o, { curva: 0.2, cor: '#f4f4ea' }); dentes(m, 10, 0.32, 0.62, 1.07, 0.17, o, { curva: 0.34, vira: -1, cor: '#ffffff' });
  m.par((l) => {
    olho(m, [l * 0.37, 1.15, 0.7], 0.085, o, { iris: '#ff2a2a', fenda: true, pele: e, ira: 0.6, brilha: 1, branco: '#1a1014' }); m.poe(bola(0.026, 6), '#14202c', [l * 0.11, 1.08, 1.16], o); for (let i = 0; i < 4; i++) m.poe(cipo([[l * 0.455, 1.1, 0.34 - i * 0.09], [l * 0.5, 0.98, 0.36 - i * 0.09], [l * 0.46, 0.82, 0.37 - i * 0.09]], [0.006, 0.02, 0.006], 5, 4), '#1c3040', [0, 0, 0], o); // guelras
    const a = bate(l, 0.42, 0.86), A = [0, 0.33, 0.66, 1].map((t) => [0, 0.5, 1].map((k) => [l * (0.38 + t * 0.78), 0.86 - t * 0.24 + (k === 0.5 ? 0.04 * (1 - t) : 0), 0.34 - t * 0.42 - k * 0.5 * (1 - t * 0.72)])); m.poe(pano(A), c, [0, 0, 0], a); m.poe(cipo([[l * 0.38, 0.86, 0.32], [l * 0.8, 0.76, 0.14], [l * 1.16, 0.62, -0.1]], [0.055, 0.04, 0.008], 7, 6), e, [0, 0, 0], a);
  });
  const vela = (z0, h, w, q = o) => { const A = [0, 0.33, 0.66, 1].map((t) => [0, 0.5, 1].map((k) => [0, 1.42 + t * h, z0 - t * w * 0.85 - k * w * (1 - t * 0.8)])); m.poe(pano(A), c, [0, 0, 0], q); m.poe(cipo([[0, 1.4, z0], [0, 1.42 + h * 0.55, z0 - w * 0.5], [0, 1.42 + h, z0 - w * 0.9]], [0.055, 0.035, 0.008], 6, 5), e, [0, 0, 0], q); }; vela(0.2, 0.62, 0.52);
  for (const [s, h, t] of [[1, 0.72, 0.62], [-1, 0.42, 0.42]]) { const A = [0, 0.33, 0.66, 1].map((k) => [0, 0.5, 1].map((q) => [0, 1 + s * k * h, -1.08 - k * t - q * 0.3 * (1 - k * 0.8)])); m.poe(pano(A), c, [0, 0, 0], cd); m.poe(cipo([[0, 1, -1.05], [0, 1 + s * h * 0.55, -1.08 - t * 0.55], [0, 1 + s * h, -1.08 - t]], [0.07, 0.04, 0.008], 6, 5), e, [0, 0, 0], cd); }
  for (const [x, y, z, r] of [[0.32, 1.3, 0.35, 0.5], [0.36, 1.24, 0.28, 0.5], [0.38, 1.17, 0.2, 0.5], [-0.3, 1.32, -0.15, -0.8]]) m.poe(cipo([[x - 0.04, y + 0.06, z + 0.09], [x + 0.01, y + 0.02, z], [x + 0.02, y - 0.05, z - 0.1]], [0.004, 0.014, 0.004], 5, 4), '#c8a0a0', [0, 0, 0], o); // cicatrizes
  m.poe(cipo([[-0.18, 1.4, 0.0], [-0.32, 1.72, -0.18], [-0.36, 2.0, -0.32]], [0.02, 0.018, 0.018], 6, 5), '#6a4a2c', [0, 0, 0], o); m.poe(cone(0.05, 0.12, 4), '#a8a8b0', [-0.17, 1.38, 0.02], o);
}

export const MAR = { peixe, baiacu, tubarao };
export const CABECA_MAR = { peixe: [1.18, 0.15, 0.28], baiacu: [1.2, 0, 0.46], tubarao: [1.32, 0.45, 0.42] };
