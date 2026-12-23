// Mãe Trovoada: uma tempestade com rosto. Olhos ocos acesos, a boca é um buraco cheio de raio, e o corpo é um tornado.
import { P, bola, cone, olho, fio, massa, ruga } from './partes.js';
import { rosca } from '../../construtor.js';

const nuvem = (t) => massa(22, (x, y, z) => { const k = 1 + 0.16 * ruga(x * 1.5, y * 1.5, z * 1.5, t) + 0.08 * Math.sin(x * 7 + t) * Math.sin(y * 7) * Math.sin(z * 7 + t); return [x * k, y * k, z * k]; });
const zigue = (m, pts, r, op, cor = '#bfeaff') => { for (let i = 1; i < pts.length; i++) fio(m, [pts[i - 1], pts[i]], [r * (1 - (i - 1) / pts.length), r * (1 - i / pts.length)], cor, { brilho: 1, ...op }, 2, 5); };

export default function (m) {
  const a = '#3d4166', b = '#282a48', d = '#575d8c', raio = '#bfeaff', c = { parte: P.cabeca, junta: [0, 2.2, 0] }, q = { parte: P.boca, junta: [0, 3.1, 0] };
  for (const [x, y, z, t, k] of [[0, 4.5, -0.5, 1.75, a], [1.45, 4.3, -0.5, 1.3, b], [-1.45, 4.3, -0.5, 1.3, b], [0.8, 5.4, -0.7, 1.1, d], [-0.8, 5.4, -0.7, 1.1, d], [2.35, 3.5, -0.7, 1.0, a], [-2.35, 3.5, -0.7, 1.0, a], [0, 5.9, -0.9, 0.85, b]]) m.poe(nuvem(x * 3 + y), k, [x, y, z], { e: t, ...c, pinta: (X, Y) => 0.45 + 0.13 * (Y - 1) });
  m.par((l) => {
    fio(m, [[l * 0.3, 4.55, 1.35], [l * 0.95, 4.85, 1.25], [l * 1.65, 5.4, 0.7]], [0.24, 0.36, 0.14], b, c, 10, 8); // testa franzida
    olho(m, [l * 0.8, 4.3, 1.02], 0.4, raio, c, { fenda: 0, fundo: 1.45 }); zigue(m, [[l * 0.8, 3.95, 1.35], [l * 0.95, 3.45, 1.5], [l * 0.75, 3.1, 1.5], [l * 0.95, 2.6, 1.45]], 0.07, c); // choro de raio
    m.poe(nuvem(l), a, [l * 1.35, 3.35, 0.45], { e: [0.72, 0.6, 0.6], ...c });
    // braços de nuvem com garras de raio
    const g = { parte: P.garra, junta: [l * 2.4, 3.6, -0.4] }; for (const [x, y, z, t] of [[3.0, 3.3, -0.1, 0.8], [3.6, 2.6, 0.4, 0.72], [3.9, 1.9, 1.1, 0.74]]) m.poe(nuvem(x * l + y), x > 3.5 ? b : a, [l * x, y, z], { e: t, ...g });
    for (let i = 0; i < 4; i++) { const k = (i - 1.5) * 0.36; zigue(m, [[l * 3.9 + k, 1.6, 1.6], [l * 4.0 + k * 1.6, 1.35, 2.2], [l * 3.85 + k * 1.9, 0.9, 2.45], [l * 3.95 + k * 2.1, 0.3, 2.9]], 0.15, g); }
    // coroa de raios
    zigue(m, [[l * 0.6, 6.3, -0.7], [l * 0.95, 7.0, -0.6], [l * 0.7, 7.3, -0.6], [l * 1.3, 8.1, -0.4]], 0.17, c); zigue(m, [[l * 1.5, 5.6, -0.7], [l * 2.1, 6.1, -0.6], [l * 1.95, 6.45, -0.6], [l * 2.7, 7.0, -0.4]], 0.14, c);
    for (let i = 0; i < 3; i++) fio(m, [[l * (1.3 + i * 0.5), 5.4 - i * 0.7, -1], [l * (2.4 + i * 0.6), 5.9 - i * 0.9, -1.4], [l * (3.4 + i * 0.4), 5.2 - i, -1.2], [l * (3.9 + i * 0.3), 5.8 - i, -1.3]], [0.5, 0.42, 0.26, 0.03], i % 2 ? d : b, { parte: P.cobra, junta: [l * (1.3 + i * 0.5), 5.4 - i * 0.7, -1] }, 14, 8); // cabeleira
  });
  // a boca
  m.poe(bola(1, 18), '#04040c', [0, 2.95, 0.85], { e: [0.95, 0.85, 0.55], ...c }); m.poe(bola(1, 12), '#3aa0ff', [0, 2.9, 0.75], { e: [0.6, 0.55, 0.5], brilho: 0.5, ...c });
  for (let i = 0; i < 9; i++) { const k = i / 8 * 2 - 1; m.poe(cone(1, 1, 4), raio, [k * 0.82, 3.52 - k * k * 0.25, 1.32], { e: [0.1, 0.5 + 0.2 * Math.sin(i * 3), 0.1], r: [Math.PI, 0, k * 0.2], brilho: 0.9, ...c }); if (i % 2) m.poe(cone(1, 1, 4), raio, [k * 0.78, 2.32 + k * k * 0.2, 1.38], { e: [0.1, 0.5, 0.1], brilho: 0.9, ...q }); }
  m.poe(nuvem(5), b, [0, 1.98, 0.75], { e: [1.15, 0.5, 0.75], ...q });
  // o tornado que serve de corpo
  for (let i = 0; i < 9; i++) { const y = 2.2 - i * 0.27, r = 1.75 - i * 0.15; m.poe(rosca(1, 0.24, 20), i % 2 ? a : b, [Math.sin(i * 1.1) * 0.12, y, -0.5 + Math.cos(i * 1.1) * 0.1], { e: [r, r, 1.1], r: [1.57, 0, 0.08 * Math.sin(i * 2)], parte: P.gira, junta: [0, y, -0.5] }); }
  for (let i = 0; i < 8; i++) { const t = i * 0.785, y = 0.4 + (i % 4) * 0.5, r = 2.1 + (i % 3) * 0.3; m.poe(bola(1, 5), '#6b5a4a', [Math.sin(t) * r, y, -0.5 + Math.cos(t) * r], { e: 0.14 + (i % 3) * 0.05, parte: P.gira, junta: [0, y, -0.5] }); }
}
