// Lich, o Rei que Não Morre: esqueleto de manto rasgado, coroa cravada no osso, gola de gelo e uma alma presa no peito.
import { P, OSSO, BREU, bola, cone, arcada, olho, fio, mao, cranio, massa, ruga, caveirinha, corrente } from './partes.js';
import { membrana, cristal, tubo } from '../../construtor.js';

export default function (m) {
  const manto = '#141c33', forro = '#2a3f6e', gelo = '#7fe8ff', osso = '#aebfc4', c = { parte: P.cabeca, junta: [0, 5.2, 0] }, q = { parte: P.boca, junta: [0, 5.85, 0.2] };
  // manto oco, rasgado embaixo
  m.poe(massa(48, (x, y, z) => { const h = (y + 1) / 2, a = Math.atan2(x, z), r = (0.95 + 1.5 * (1 - h) ** 1.25) * Math.sqrt(Math.max(0, 1 - Math.abs(y) ** 9)) * (1 + 0.07 * Math.sin(a * 11) + 0.04 * Math.sin(a * 5 + y * 3)); return [Math.sin(a) * r, h * 5.0, Math.cos(a) * r * 0.8]; }), manto, [0, 0.35, -0.3], { pinta: (x, y) => 0.45 + 0.16 * y });
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = 2.3, w = 0.24; m.poe(membrana([[Math.sin(a - w) * r, 0.95, Math.cos(a - w) * r * 0.8 - 0.3], [Math.sin(a + w) * r, 0.95, Math.cos(a + w) * r * 0.8 - 0.3], [Math.sin(a) * (r + 0.35), -0.15 + 0.35 * Math.abs(Math.sin(i * 3)), Math.cos(a) * (r + 0.35) * 0.8 - 0.3]]), i % 2 ? manto : forro, [0, 0, 0], { parte: P.mola, junta: [Math.sin(a) * r, 0.95, Math.cos(a) * r * 0.8] }); }
  // costelas com a alma presa
  m.poe(bola(1, 16), BREU, [0, 3.7, 0.4], { e: [0.95, 1.15, 0.5] }); m.poe(bola(1, 14), gelo, [0, 3.75, 0.75], { e: [0.38, 0.5, 0.3], brilho: 1 }); m.poe(cone(1, 1, 8), gelo, [0, 4.4, 0.75], { e: [0.25, 0.7, 0.2], brilho: 1 });
  fio(m, [[0, 4.95, 0.7], [0, 3.7, 1.1], [0, 2.7, 0.85]], [0.1, 0.08, 0.04], osso, {}, 8, 6);
  m.par((l) => {
    for (let i = 0; i < 6; i++) fio(m, [[0, 4.75 - i * 0.34, 0.95 + 0.1 * Math.sin(i / 5 * 3.1)], [l * (0.72 - i * 0.03), 4.72 - i * 0.36, 1.0], [l * (1.02 - i * 0.06), 4.35 - i * 0.36, 0.45], [l * (0.85 - i * 0.06), 4.1 - i * 0.34, -0.1]], [0.07, 0.1, 0.08, 0.03], osso, {}, 11, 6);
    // ombreiras de gelo e gola
    m.poe(massa(18, (x, y, z) => [x * 0.95, y * 0.55 + 0.06 * ruga(x, y, z), z * 0.85]), forro, [l * 1.45, 5.0, -0.2]); for (let i = 0; i < 5; i++) m.poe(cone(1, 1, 5), gelo, [l * (1.05 + i * 0.3), 5.55 - i * 0.1, -0.35 + (i % 2) * 0.4], { e: [0.17, 1.35 - Math.abs(i - 2) * 0.25, 0.17], r: [-0.2, 0, l * (-0.15 - i * 0.24)], brilho: 0.35 });
    m.poe(membrana([[l * 0.35, 4.9, -0.8], [l * 1.0, 7.4, -1.1], [l * 1.6, 6.9, -0.9], [l * 2.0, 6.2, -0.6], [l * 1.5, 5.0, -0.3]]), forro, [0, 0, 0], { pinta: (x, y) => 0.4 + (y - 4.8) * 0.3 });
    olho(m, [l * 0.46, 6.65, 0.92], 0.21, gelo, c, { fenda: 0, fundo: 1.35 }); fio(m, [[l * 0.48, 6.8, 1.1], [l * 0.7, 7.2, 0.95], [l * 0.95, 7.75, 0.7]], [0.12, 0.08, 0.01], gelo, { brilho: 0.9, ...c }, 8, 5); // chama saindo do olho
    fio(m, [[l * 0.95, 6.2, -0.2], [l * 1.2, 5.3, 0.1], [l * 1.1, 4.3, 0.55], [l * 1.25, 3.5, 0.75]], [0.16, 0.13, 0.08, 0.01], '#cfdfe6', { parte: P.cobra, junta: [l * 0.95, 6.2, -0.2] }, 12, 6); // cabelo branco
    fio(m, [[l * 0.8, 6.3, -0.4], [l * 1.35, 5.6, -0.2], [l * 1.5, 4.8, 0.3]], [0.14, 0.1, 0.01], '#cfdfe6', { parte: P.cobra, junta: [l * 0.8, 6.3, -0.4] }, 10, 6);
  });
  cranio(m, [0, 6.6, 0.05], 1.12, osso, c, { q: 44 }); arcada(m, { y: 5.88, z: 0.28, rx: 0.55, rz: 0.78, n: 11, tam: 0.24, op: c });
  m.poe(massa(24, (x, y, z) => { const f = Math.max(0, z); return [x * (0.74 - 0.18 * f), y * 0.24 + (z < 0 ? -z * (Math.abs(x) > 0.35 ? 0.55 : 0.1) : 0.05 * f), z * 0.92 + 0.12 * f]; }), osso, [0, 5.32, 0.2], { ...q, pinta: (x, y, z) => (Math.hypot(x, z - 0.3) < 0.5 && y > 5.36 ? 0.25 : 0.95) }); arcada(m, { y: 5.4, z: 0.3, rx: 0.5, rz: 0.75, n: 10, tam: 0.22, baixo: false, op: q });
  m.poe(cone(1, 1, 6), gelo, [0, 4.85, 1.0], { e: [0.1, 0.75, 0.1], r: [Math.PI, 0, 0], brilho: 0.4, ...q });
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, f = Math.cos(a) > 0.8; m.poe(cone(1, 1, 5), '#3a3f52', [Math.sin(a) * 0.95, 7.55 + (f ? 0.25 : 0), Math.cos(a) * 0.98 + 0.02], { e: [0.16, i % 2 ? 1.0 : 1.7, 0.12], r: [Math.cos(a) * 0.28, a, -Math.sin(a) * 0.28], ...c }); } m.poe(tubo(1.0, 0.98, 0.3, 16), '#3a3f52', [0, 7.1, 0.02], c); m.poe(cristal(0.24), '#ff2a4a', [0, 7.2, 1.03], { brilho: 1, ...c });
  // braço do cajado e braço que agarra
  const g = { parte: P.garra, junta: [1.5, 4.8, -0.1] }; fio(m, [[1.45, 4.8, -0.1], [2.5, 4.2, 0.4], [2.75, 3.1, 1.2]], [0.5, 0.42, 0.75], manto, g, 12, 10); fio(m, [[2.6, 3.5, 0.95], [2.8, 2.9, 1.45], [2.85, 2.6, 1.7]], [0.12, 0.1, 0.12], osso, g, 7, 6);
  for (let i = 0; i < 4; i++) fio(m, [[2.65, 2.5 + i * 0.16, 1.7], [3.05, 2.52 + i * 0.16, 2.0], [2.75, 2.5 + i * 0.16, 2.12]], [0.08, 0.08, 0.04], osso, g, 6, 5);
  fio(m, [[2.95, 0.1, 1.7], [2.88, 2.6, 1.82], [3.0, 5.2, 1.7], [2.9, 6.4, 1.65]], [0.09, 0.13, 0.11, 0.14], '#2a2028', g, 14, 7); caveirinha(m, [2.9, 6.95, 1.7], 0.5, g); for (const l of [-1, 1]) { fio(m, [[2.9 + l * 0.4, 7.1, 1.6], [2.9 + l * 0.95, 7.5, 1.6], [2.9 + l * 0.85, 8.2, 1.7]], [0.14, 0.11, 0.01], '#2a2028', g, 9, 6); m.poe(bola(1, 7), gelo, [2.9 + l * 0.19, 6.93, 2.14], { e: 0.11, brilho: 1, ...g }); }
  m.poe(cristal(0.5), gelo, [2.9, 8.0, 1.65], { e: [0.7, 1.3, 0.7], brilho: 1, ...g });
  const h = { parte: P.garra, junta: [-1.5, 4.8, -0.1] }; fio(m, [[-1.45, 4.8, -0.1], [-2.7, 4.3, 0.3], [-3.0, 3.0, 1.3]], [0.5, 0.45, 0.85], manto, h, 12, 10); fio(m, [[-2.95, 3.4, 1.0], [-3.1, 2.4, 1.6], [-3.1, 1.8, 1.9]], [0.12, 0.1, 0.12], osso, h, 8, 6); mao(m, -1, [-3.1, 1.6, 2.0], 0.85, osso, '#5fc0d8', h); corrente(m, [-3.1, 1.9, 1.75], 5, 0.14, h);
  for (let i = 0; i < 5; i++) { const a = i * 1.257; m.poe(bola(1, 8), gelo, [Math.sin(a) * 3.4, 1.2 + (i % 3) * 0.7, Math.cos(a) * 2.0 - 0.6], { e: [0.16, 0.24, 0.16], brilho: 0.9, parte: P.gira, junta: [0, 1, -0.6] }); }
  void OSSO;
}
