// Monstros do Reino dos Doces. A chave é o id usado em conteudo/inimigos.
import { bola, cipo, cone, cristal, massa, rosca, veste, OSSO, PANO, PELE, ROCHA } from '../../construtor.js';
import { abs, braco, cab, cos, dentes, DEITA, max, mola, olho, perna, PI, sin, sorte, sqrt } from './partes.js';

// urso de goma: translúcido, coberto de açúcar, com a orelha mordida
function jujuba(m) {
  const c = '#ff3f7a', e = '#b81a52', l2 = '#ff9ac0', h = cab(0.72, 0.02), g = { brilho: 0.2 };
  m.poe(massa(18, (x, y, z) => [x * 0.36 * (y < 0 ? 1.08 : 1), y * 0.4, z * 0.32 + max(0, z) * 0.06 * (1 - y * y)]), c, [0, 0.46, 0], { ...g, pinta: (x, y) => 0.7 + y * 0.6 });
  m.poe(massa(12, (x, y, z) => [x * 0.2, y * 0.24, z * 0.07]), l2, [0, 0.44, 0.33], { brilho: 0.3 }); // barriga, onde a goma é mais fina
  m.poe(massa(18, (x, y, z) => [x * 0.335 * (y < 0 ? 1.06 : 1), y * 0.29, z * 0.3]), c, [0, 0.95, 0.04], { ...g, ...h, pinta: (x, y) => 0.55 + y * 0.52 }); m.poe(massa(12, (x, y, z) => [x * 0.17, y * 0.12, z * 0.13]), l2, [0, 0.86, 0.28], { brilho: 0.25, ...h }); m.poe(massa(8, (x, y, z) => [x * 0.06, y * 0.042, z * 0.04]), '#5a0a28', [0, 0.94, 0.4], h);
  m.poe(massa(10, (x, y, z) => [x * 0.13, y * 0.06 - x * x * 0.03, z * 0.06]), '#3a0418', [0, 0.8, 0.375], h); dentes(m, 5, 0.1, 0.835, 0.42, 0.05, h, { cor: '#fff6e8', curva: 0.04 }); dentes(m, 4, 0.08, 0.755, 0.41, 0.045, h, { cor: '#fff6e8', curva: 0.03, vira: -1 });
  m.par((l) => {
    olho(m, [l * 0.135, 1.03, 0.27], 0.075, h, { iris: '#ffe14d', pele: e, ira: 0.55, brilha: 0.9 });
    m.poe(massa(10, (x, y, z) => [x * 0.12, y * 0.12, z * 0.07]), c, [l * 0.24, 1.2, 0], { ...g, ...h }); m.poe(massa(8, (x, y, z) => [x * 0.07, y * 0.07, z * 0.04]), l2, [l * 0.24, 1.2, 0.05], { brilho: 0.35, ...h });
    const p = perna(l, 0.2, 0.26); m.poe(massa(12, (x, y, z) => [x * 0.15, y * 0.17, z * 0.19]), c, [l * 0.22, 0.17, 0.07], { ...g, ...p }); m.poe(massa(8, (x, y, z) => [x * 0.09, y * 0.09, z * 0.03]), l2, [l * 0.22, 0.17, 0.25], { brilho: 0.3, ...p });
    const b = braco(l, 0.32, 0.66); m.poe(cipo([[l * 0.3, 0.66, 0.05], [l * 0.46, 0.6, 0.18], [l * 0.42, 0.66, 0.36]], [0.115, 0.115, 0.1], 7, 9), c, [0, 0, 0], { ...g, ...b }); for (let i = 0; i < 3; i++) m.poe(cone(0.028, 0.09, 5), '#fff0d8', [l * 0.42 + (i - 1) * 0.055, 0.68, 0.48], { r: [PI / 2, 0, 0], tipo: OSSO, ...b });
  });
  for (let i = 0; i < 34; i++) { // grãos de açúcar
    const a = i * 2.4, alto = i % 2, y = alto ? 0.8 + sorte(i) * 0.36 : 0.2 + sorte(i) * 0.46, q = alto ? (y - 0.95) / 0.29 : (y - 0.46) / 0.4, r = (alto ? 0.33 : 0.36) * sqrt(max(0.05, 1 - q * q)) + 0.012; if (cos(a) > 0.72) continue;
    m.poe(cristal(0.022 + sorte(i + 40) * 0.022), '#ffffff', [sin(a) * r, y, cos(a) * r * 0.92 + (alto ? 0.04 : 0)], { r: [a, a * 2, 0], brilho: 0.55, ...(alto ? h : {}) });
  }
}

// homem de gengibre: massa assada, glacê grosso, um pedaço mordido e uma bengala doce de porrete
function biscoito(m) {
  const c = '#b8702e', e = '#7a4216', b = '#fff2e0', h = cab(1.05), assa = (x, y, z) => 0.82 + 0.2 * sin(x * 13 + y * 9) * sin(y * 11 + 2) + (z > 0.08 ? 0.12 : -0.1); m.de(ROCHA);
  const massinha = (l, a, f, q = 16) => massa(q, (x, y, z) => { const k = 1 + 0.03 * sin(x * 8 + y * 5); return [x * l * k, y * a * k, Math.sign(z) * abs(z) ** 0.55 * f]; });
  m.poe(massinha(0.33, 0.36, 0.15, 18), c, [0, 0.82, 0], { pinta: assa }); m.poe(massinha(0.34, 0.33, 0.15, 20), c, [0, 1.38, 0], { ...h, pinta: assa });
  m.par((l) => {
    const k = perna(l, 0.16, 0.62), a = braco(l, 0.28, 1.0), f = l > 0 ? [0.68, 0.98, 0.16] : [-0.66, 1.2, 0.06];
    m.poe(cipo([[l * 0.15, 0.66, 0], [l * 0.2, 0.38, 0.01], [l * 0.21, 0.13, 0.02]], [0.155, 0.15, 0.165], 7, 9), c, [0, 0, 0], { ...k, pinta: assa }); m.poe(massinha(0.17, 0.13, 0.17, 10), c, [l * 0.21, 0.12, 0.05], { ...k, pinta: assa });
    m.poe(cipo([[l * 0.24, 1.0, 0], [l * 0.46, l > 0 ? 0.92 : 1.06, 0.05], f], [0.13, 0.12, 0.135], 7, 9), c, [0, 0, 0], { ...a, pinta: assa }); m.poe(massinha(0.14, 0.14, 0.12, 9), c, f, { ...a, pinta: assa });
    const zig = (de, ate, o) => m.poe(cipo([0, 1, 2, 3, 4, 5].map((i) => { const t = i / 5; return [de[0] + (ate[0] - de[0]) * t, de[1] + (ate[1] - de[1]) * t + (i % 2 ? 0.035 : -0.035), de[2] + (ate[2] - de[2]) * t]; }), [0.02, 0.026, 0.026, 0.026, 0.026, 0.02], 14, 5), b, [0, 0, 0], { ...o, tipo: PELE });
    zig([l * 0.08, 0.28, 0.17], [l * 0.35, 0.28, 0.16], k); m.poe(cipo([[f[0] - l * 0.11, f[1] - 0.13, f[2] + 0.11], [f[0] - l * 0.14, f[1], f[2] + 0.14], [f[0] - l * 0.11, f[1] + 0.13, f[2] + 0.11]], [0.018, 0.026, 0.018], 6, 5), b, [0, 0, 0], { ...a, tipo: PELE });
    m.poe(massa(9, (x, y, z) => [x * 0.085, y * 0.075, z * 0.04]), '#1c0a04', [l * 0.125, 1.44, 0.14], { ...h, tipo: PELE }); m.poe(bola(0.032, 7), '#ff5a2a', [l * 0.12, 1.43, 0.175], { brilho: 1.7, ...h, tipo: PELE }); m.poe(cipo([[l * 0.035, 1.5, 0.17], [l * 0.13, 1.56, 0.17], [l * 0.24, 1.62, 0.13]], [0.016, 0.03, 0.014], 6, 5), b, [0, 0, 0], { ...h, tipo: PELE }); // sobrancelha de glacê
  });
  m.poe(massa(12, (x, y, z) => [x * 0.17, y * 0.085 - x * x * 0.03, z * 0.05]), '#1c0a04', [0, 1.24, 0.135], { ...h, tipo: PELE }); dentes(m, 7, 0.14, 1.3, 0.175, 0.075, { ...h, tipo: PELE }, { cor: b, curva: 0.03 }); dentes(m, 6, 0.12, 1.175, 0.17, 0.065, { ...h, tipo: PELE }, { cor: b, curva: 0.03, vira: -1 });
  m.poe(cipo(Array.from({ length: 13 }, (_, i) => { const a = -2.35 + i / 12 * 4.7; return [sin(a) * 0.285, 1.4 + cos(a) * 0.265, 0.145 + (i % 2) * 0.012]; }), Array.from({ length: 13 }, (_, i) => (i % 2 ? 0.026 : 0.018)), 26, 5), b, [0, 0, 0], { ...h, tipo: PELE }); // contorno de glacê
  for (const [y, k] of [[0.98, '#ff2f55'], [0.8, '#3fd06a'], [0.63, '#4fb8ff']]) { m.poe(massa(9, (x, q, z) => [x * 0.062, q * 0.062, z * 0.045]), k, [0, y, 0.165], { brilho: 0.25, tipo: PELE }); m.poe(rosca(0.066, 0.014, 12), b, [0, y, 0.155], { tipo: PELE }); }
  for (const pts of [[[0.33, 1.28, 0.1], [0.24, 1.2, 0.155], [0.27, 1.12, 0.14]], [[-0.3, 0.95, 0.12], [-0.2, 0.86, 0.16], [-0.24, 0.74, 0.155], [-0.16, 0.66, 0.155]]]) m.poe(cipo(pts, pts.map((_, i) => (i && i < pts.length - 1 ? 0.014 : 0.004)), 7, 4), '#3a1a06'); // rachaduras
  for (const [x, y] of [[-0.33, 1.6], [-0.2, 1.69], [-0.36, 1.47]]) m.poe(massa(8, (a, q, z) => [a * 0.095, q * 0.09, z * 0.17]), '#e8b46a', [x, y, 0], { ...h }); // mordida: aparece o miolo claro
  const a = braco(1, 0.28, 1.0), R = '#e8203f', haste = [[0.68, 0.55, 0.2], [0.68, 1.0, 0.24], [0.69, 1.6, 0.3], [0.72, 1.9, 0.33], [0.88, 2.0, 0.34], [1.02, 1.88, 0.33], [1.02, 1.74, 0.32]]; m.poe(cipo(haste, haste.map(() => 0.062), 34, 9), '#fff4ec', [0, 0, 0], { ...a, tipo: PELE, pinta: () => 1 }); for (let i = 0; i < 9; i++) { const y = 0.62 + i * 0.145; m.poe(rosca(0.062, 0.017, 10), R, [0.68 + max(0, y - 1.5) * 0.08, y, 0.205 + (y - 0.6) * 0.1], { r: [PI / 2 + 0.3, 0.45, 0], ...a, tipo: PELE }); }
}

// bolinho-armadilha: a forminha é a mandíbula, a cobertura abre e a cereja é um olho
function cupcake(m) {
  const f = '#ff8ac6', f2 = '#ffd0ea', az = '#2f9fb8', h = cab(0.86, -0.35);
  m.poe(veste([[0.92, 0.79], [0.6, 0.7], [0.3, 0.62], [0.06, 0.55]], 18, 0, 54), az, [0, 0, 0], { tipo: PANO, pinta: (x, y, z) => 0.78 + 0.34 * (sin(Math.atan2(x, z) * 18) > 0 ? 1 : 0) }); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; m.poe(cipo([[sin(a) * 0.56, 0.06, cos(a) * 0.56], [sin(a) * 0.71, 0.55, cos(a) * 0.71], [sin(a) * 0.83, 0.97, cos(a) * 0.83]], [0.03, 0.034, 0.04], 5, 5), i % 2 ? '#8ae4f4' : '#c8f6ff', [0, 0, 0], { tipo: PANO }); }
  m.poe(massa(18, (x, y, z) => [x * 0.74, y * 0.12, z * 0.74]), '#5a1230', [0, 0.92, 0]); m.poe(rosca(0.75, 0.07, 26), '#c8803c', [0, 0.92, 0], { r: DEITA, tipo: ROCHA }); // miolo: garganta escura e borda de bolo
  for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 3.5, g = 0.17 + sorte(i) * 0.1; m.poe(cone(0.058, g, 5), '#fff4dc', [sin(a) * 0.74, 0.96 + g * 0.42, cos(a) * 0.74], { r: [cos(a) * 0.18, 0, -sin(a) * 0.18], tipo: OSSO }); }
  m.poe(cipo([[0.05, 0.95, 0.2], [0.1, 1.06, 0.62], [0.13, 0.98, 0.95], [0.15, 0.72, 1.06], [0.2, 0.58, 1.12]], [0.16, 0.17, 0.15, 0.11, 0.03], 14, 9), '#ff4a6e', [0, 0, 0], { ...mola(0.05, 0.95, 0.2), pinta: (x) => (abs(x - 0.11) < 0.03 ? 0.72 : 1) }); // língua
  // cobertura em espiral, inclinada para trás: a boca fica aberta
  const sobe = (t) => { const a = t * 3.3 * 2 * PI, r = 0.72 * (1 - t) ** 0.8; return [sin(a) * r, 1.2 + t * 0.98 + max(0, cos(a)) * 0.13 * (1 - t), cos(a) * r - 0.05 - t * 0.06]; };
  m.poe(cipo(Array.from({ length: 34 }, (_, i) => sobe(i / 33)), [0.21, 0.23, 0.225, 0.215, 0.2, 0.185, 0.17, 0.15, 0.13, 0.1, 0.05], 74, 10), f, [0, 0, 0], { ...h, pinta: (x, y) => 0.74 + (y - 1.1) * 0.34 }); m.poe(massa(16, (x, y, z) => [x * 0.66, y * (y > 0 ? 0.75 : 0.1), z * 0.66]), f2, [0, 1.24, -0.06], h);
  for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 3.2, g = 0.16 + sorte(i + 20) * 0.1; m.poe(cone(0.055, g, 5), '#fff4dc', [sin(a) * 0.7, 1.15 - g * 0.4 + max(0, cos(a)) * 0.13, cos(a) * 0.71 - 0.03], { r: [PI - 0.1, 0, 0], ...h, tipo: OSSO }); }
  for (const [x, z, g] of [[0.3, 0.72, 0.2], [-0.42, 0.62, 0.28], [-0.7, 0.18, 0.18], [0.68, 0.3, 0.24]]) { m.poe(cipo([[x, 1.2, z], [x * 1.06, 1.12 - g * 0.4, z * 1.06], [x * 1.05, 1.08 - g, z * 1.05]], [0.06, 0.036, 0.05], 6, 6), f, [0, 0, 0], h); } // escorrendo
  m.par((l) => { olho(m, [l * 0.27, 1.5, 0.52], 0.125, h, { iris: '#ffd21f', pele: '#e0569c', ira: 0.6, brilha: 1 }); const p = perna(l, 0.3, 0.2); m.poe(massa(10, (x, y, z) => [x * 0.19, y * 0.12, z * 0.27]), '#7a4220', [l * 0.32, 0.08, 0.14], { ...p, tipo: ROCHA }); for (let i = 0; i < 3; i++) m.poe(cone(0.04, 0.13, 5), '#fff4dc', [l * 0.32 + (i - 1) * 0.1, 0.07, 0.42], { r: [1.7, 0, 0], tipo: OSSO, ...p }); });
  for (let i = 0; i < 26; i++) { const t = 0.04 + i / 26 * 0.8, [x, y, z] = sobe(t), a = Math.atan2(x, z), r = 0.2 * (1 - t * 0.5); if (abs(a) < 0.75 && t < 0.42) continue; m.poe(cipo([[-0.055, 0, 0], [0.055, 0, 0]], [0.024, 0.024], 2, 5), ['#ffe14d', '#5fe8ff', '#ffffff', '#8aff7a', '#b06aff'][i % 5], [x + sin(a) * r * 0.9, y + r * 0.42, z + cos(a) * r * 0.9], { r: [i, i * 2.1, 0], brilho: 0.3, ...h }); }
  const o = [0.02, 2.36, -0.08]; m.poe(massa(15, (x, y, z) => [x * 0.21, y * 0.2 - (y > 0.6 ? (y - 0.6) * 0.16 : 0), z * 0.21]), '#d8102e', o, { ...h, brilho: 0.12 }); m.poe(massa(10, (x, y, z) => [x * 0.105, y * 0.105, z * 0.05]), '#ffe9a0', [0.02, 2.36, 0.1], { ...h, brilho: 0.7 }); m.poe(massa(7, (x, y, z) => [x * 0.028, y * 0.085, z * 0.03]), '#1a0208', [0.02, 2.36, 0.145], h); m.poe(cipo([[0.02, 2.52, -0.08], [0.06, 2.72, -0.1], [0.2, 2.86, -0.14]], [0.022, 0.016, 0.026], 7, 5), '#3f7a22', [0, 0, 0], h);
}

export const DOCES = { jujuba, biscoito, cupcake };
export const CABECA_DOCES = { jujuba: [0.95, 0.04, 0.32], biscoito: [1.38, 0, 0.32], cupcake: [1.8, -0.05, 0.42] };
