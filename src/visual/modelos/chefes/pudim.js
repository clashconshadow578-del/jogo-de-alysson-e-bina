// Rei Pudim, o Guloso: gelatina rasgada numa bocarra, calda que escorre feito sangue e gente engolida aparecendo por dentro.
import { P, BREU, bola, cone, arcada, olho, fio, mao, massa, ruga, caveirinha } from './partes.js';
import { tubo } from '../../construtor.js';

export default function (m) {
  const doce = '#c98a3a', calda = '#3a0d08', sangue = '#7a1408', c = { parte: P.cabeca, junta: [0, 1.0, 0] }, perfil = (y) => 1.62 + 0.95 * Math.pow(1 - y, 0.8);
  // corpo derretendo: largo embaixo, com a boca escavada
  m.poe(massa(60, (x, y, z) => { const h = (y + 1) / 2, a = Math.atan2(x, z), r = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(y), 7))) * perfil(h) * (1 + 0.035 * Math.sin(a * 8) + 0.05 * ruga(x, y * 2, z)); let Z = Math.cos(a) * r; const bx = x * r / 1.7, by = h - 0.42 - bx * bx * 0.14, k = (bx / 0.86) ** 2 + (by / 0.17) ** 2; if (z > 0 && k < 1) Z -= 0.95 * Math.sqrt(1 - k); return [Math.sin(a) * r, h * 4.6, Z]; }), doce, [0, 0.1, -0.5], { ...c, pinta: (x, y, z) => (0.5 + 0.13 * y) * (z < 0.95 && z > 0 && Math.abs(x) < 1.3 && y > 1.2 && y < 2.9 ? 0.18 : 1) });
  m.poe(bola(1, 14), '#8a0f1a', [0, 1.95, 0.55], { e: [1.25, 0.55, 0.5], brilho: 0.35, ...c });
  arcada(m, { y: 2.68, z: -0.42, rx: 1.75, rz: 2.0, n: 15, tam: 0.55, abre: 0.85, op: c }); arcada(m, { y: 1.42, z: -0.4, rx: 1.7, rz: 2.2, n: 13, tam: 0.5, abre: 0.78, baixo: false, op: c });
  fio(m, [[0.1, 1.75, 0.6], [0.25, 1.75, 1.7], [0.55, 1.2, 2.5], [0.4, 0.45, 2.8], [0.75, 0.3, 3.3]], [0.42, 0.45, 0.36, 0.26, 0.05], '#a3162a', { parte: P.cobra, junta: [0.1, 1.75, 0.6] }, 20, 10);
  // calda
  m.poe(massa(36, (x, y, z) => { const a = Math.atan2(x, z), k = 1 + 0.07 * Math.sin(a * 5 + 1); return [x * 1.85 * k, y > 0 ? y * 0.5 : y * 0.35, z * 1.8 * k]; }), calda, [0, 4.6, -0.5], c);
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, L = 0.7 + 1.3 * Math.abs(Math.sin(i * 2.7)), fr = Math.cos(a) > 0.35, l = fr ? Math.min(L, 0.75 + 0.6 * Math.abs(Math.sin(a) * 1.3)) : L, R = (h) => perfil(h / 4.6) + 0.06, X = (h) => [Math.sin(a) * R(h), h, Math.cos(a) * R(h) - 0.5]; fio(m, [[Math.sin(a) * 1.55, 4.75, Math.cos(a) * 1.5 - 0.5], X(4.4), X(4.4 - l * 0.5), X(4.4 - l)], [0.2, 0.24, 0.17, 0.2], i % 3 ? calda : sangue, c, 12, 7); }
  m.par((l) => {
    fio(m, [[l * 0.35, 3.55, 1.45], [l * 0.85, 3.85, 1.4], [l * 1.35, 4.15, 0.95]], [0.16, 0.24, 0.08], calda, c, 9, 7); olho(m, [l * 0.78, 3.42, 1.22], 0.35, '#ffe14a', c, { fenda: 1, fundo: 1.4 });
    fio(m, [[l * 0.78, 3.1, 1.6], [l * 0.85, 2.85, 1.7], [l * 0.8, 2.62, 1.72]], [0.06, 0.09, 0.05], sangue, c, 7, 5);
    // braços de calda com mãos de garra
    const g = { parte: P.garra, junta: [l * 2.0, 2.6, -0.3] }; fio(m, [[l * 1.7, 2.7, -0.4], [l * 2.9, 3.6, 0], [l * 3.6, 2.4, 0.6], [l * 3.5, 0.9, 1.1]], [0.55, 0.42, 0.36, 0.42], calda, g, 18, 10); mao(m, l, [l * 3.45, 0.55, 1.35], 0.95, calda, '#e9dcb4', g);
    for (let i = 0; i < 3; i++) fio(m, [[l * (3.0 + i * 0.3), 3.35 - i * 0.55, 0.1 + i * 0.2], [l * (3.0 + i * 0.3), 2.8 - i * 0.55, 0.15 + i * 0.2], [l * (3.02 + i * 0.3), 2.4 - i * 0.55, 0.15 + i * 0.2]], [0.14, 0.09, 0.12], sangue, g, 7, 6);
    m.poe(bola(1, 8), doce, [l * 2.2, 0.15, 0.7], { e: [1.0, 0.25, 0.8] });
  });
  // engolidos
  caveirinha(m, [1.75, 1.15, 1.05], 0.36, c, 0.4); caveirinha(m, [-1.65, 0.8, 1.25], 0.32, c, -0.3); caveirinha(m, [-1.85, 2.3, 0.65], 0.27, c, 0.2); fio(m, [[1.5, 0.45, 1.5], [1.75, 0.75, 2.0], [1.7, 1.1, 2.15]], [0.09, 0.08, 0.1], '#c9b98f', c, 7, 5);
  // coroa de facas e a cereja que olha
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; m.poe(cone(1, 1, 4), '#a9b2bd', [Math.sin(a) * 1.02, 5.6, Math.cos(a) * 1.0 - 0.5], { e: [0.2, 1.35, 0.07], r: [Math.cos(a) * 0.25, a, -Math.sin(a) * 0.25], ...c }); } m.poe(tubo(1.05, 1.1, 0.3, 14), '#6b5420', [0, 5.0, -0.5], c);
  m.poe(bola(1, 16), '#b3091c', [0, 5.5, -0.45], { e: [0.72, 0.68, 0.72], ...c }); olho(m, [0, 5.55, 0.12], 0.3, '#fff2c0', c, { fenda: 1, fundo: 1.2 }); fio(m, [[0, 6.1, -0.5], [0.25, 6.7, -0.6], [0.75, 7.1, -0.4]], [0.06, 0.05, 0.03], '#23180f', c, 8, 5);
  void BREU;
}
