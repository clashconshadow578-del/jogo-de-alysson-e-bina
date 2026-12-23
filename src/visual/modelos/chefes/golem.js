// Golem, a Montanha que Anda: blocos de templo quebrado, rosto de estátua com bocarra e um coração de magma no peito.
import { P, BREU, cone, caixa, olho, fio, massa, ruga, bola, corrente, caveirinha } from './partes.js';
import { cristal } from '../../construtor.js';

const rocha = (t, q = 12) => { const g = massa(q, (x, y, z) => { const k = 1 / Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) * 0.78 + 0.1 * ruga(x * 1.3, y * 1.3, z * 1.3, t); return [x * k, y * k, z * k]; }).toNonIndexed(); g.computeVertexNormals(); return g; }; // bloco lascado, com quinas
export default function (m) {
  const a = '#6b6660', b = '#45413f', d = '#8a8272', lava = '#ff6a1a', musgo = '#43522a', c = { parte: P.cabeca, junta: [0, 4.6, 0.2] }, q = { parte: P.boca, junta: [0, 5.2, 0.5] };
  m.poe(rocha(1, 16), a, [0, 3.5, -0.4], { e: [2.35, 1.6, 1.35] }); m.poe(rocha(2), b, [0, 1.9, -0.4], { e: [1.5, 0.85, 1.0] });
  // coração exposto numa cratera
  m.poe(bola(1, 16), BREU, [0, 3.45, 0.78], { e: [0.95, 0.95, 0.35] }); m.poe(massa(20, (x, y, z) => { const k = 1 + 0.18 * ruga(x * 2, y * 2, z * 2); return [x * k, y * k * 1.1, z * k]; }), lava, [0, 3.45, 0.8], { e: 0.6, brilho: 1 });
  for (let i = 0; i < 11; i++) { const t = i / 11 * 6.283, r = 0.95 + 0.12 * Math.sin(i * 5); m.poe(cone(1, 1, 4), b, [Math.sin(t) * r, 3.45 + Math.cos(t) * r, 1.05], { e: [0.24, 0.62, 0.24], r: [0.9 * Math.cos(t), 0.9 * Math.sin(t), Math.PI - t] }); }
  for (const p of [[[0.9, 3.9, 1.0], [1.5, 4.3, 1.02], [2.1, 4.1, 0.8]], [[-0.9, 3.8, 1.0], [-1.5, 3.5, 1.05], [-2.2, 3.8, 0.75]], [[0.4, 2.6, 1.0], [0.8, 2.1, 0.85], [0.6, 1.4, 0.6]], [[-0.5, 2.6, 1.0], [-0.35, 2.0, 0.85], [-0.8, 1.5, 0.6]]]) fio(m, p, [0.09, 0.08, 0.01], lava, { brilho: 1 }, 9, 5);
  // cabeça de estátua
  m.poe(rocha(3, 16), d, [0, 5.75, 0.35], { e: [1.2, 1.05, 1.05], ...c }); m.poe(rocha(4), b, [0, 6.35, 0.95], { e: [1.3, 0.28, 0.55], r: [0.25, 0, 0], ...c });
  m.poe(caixa(1, 1, 1), b, [0, 5.65, 1.3], { e: [0.3, 0.75, 0.35], r: [-0.15, 0, 0], ...c }); m.poe(bola(1, 12), BREU, [0, 5.05, 1.0], { e: [0.92, 0.42, 0.35], ...c }); m.poe(bola(1, 10), lava, [0, 5.0, 0.85], { e: [0.7, 0.28, 0.3], brilho: 0.9, ...c });
  for (let i = 0; i < 6; i++) { const k = i / 5 * 2 - 1; m.poe(cone(1, 1, 4), '#b5ab94', [k * 0.72, 5.18, 1.25 - k * k * 0.18], { e: [0.16, 0.48, 0.14], r: [Math.PI, 0.6, 0], ...c }); m.poe(cone(1, 1, 4), '#b5ab94', [k * 0.62, 4.82, 1.28 - k * k * 0.15], { e: [0.17, 0.5, 0.15], r: [0, 0.6, 0], ...q }); }
  m.poe(rocha(5), a, [0, 4.55, 0.65], { e: [1.15, 0.42, 0.85], ...q });
  m.par((l) => {
    olho(m, [l * 0.55, 5.92, 1.18], 0.21, lava, c, { fenda: 0, fundo: 1.6 }); fio(m, [[l * 0.6, 5.68, 1.4], [l * 0.7, 5.35, 1.35], [l * 0.6, 5.0, 1.3]], [0.05, 0.05, 0.01], lava, { brilho: 1, ...c }, 7, 5);
    m.poe(cone(1, 1, 5), b, [l * 1.1, 6.85, 0.1], { e: [0.35, 1.7, 0.35], r: [0, 0, l * -0.45], ...c }); m.poe(cone(1, 1, 5), b, [l * 0.45, 6.95, 0], { e: [0.24, 1.0, 0.24], r: [0, 0, l * -0.15], ...c });
    // ombros com ruína em cima
    m.poe(rocha(6 + l, 14), b, [l * 2.75, 4.5, -0.4], { e: [1.15, 1.0, 1.1] }); m.poe(caixa(1, 1, 1), d, [l * 2.7, 5.75, -0.5], { e: [0.4, 1.3, 0.4], r: [0.1, 0.3, l * -0.18] }); m.poe(caixa(1, 1, 1), d, [l * 3.25, 5.5, -0.3], { e: [0.32, 0.9, 0.32], r: [-0.2, 0.5, l * -0.4] }); m.poe(bola(1, 9), musgo, [l * 2.6, 5.35, 0], { e: [0.85, 0.18, 0.7] });
    fio(m, [[l * 2.2, 5.2, 0.5], [l * 2.4, 4.4, 0.8], [l * 2.2, 3.4, 0.9]], [0.07, 0.09, 0.02], musgo, {}, 9, 5);
    // braço que arrasta no chão, com punho do tamanho dela
    const g = { parte: P.garra, junta: [l * 2.75, 4.4, -0.2] };
    m.poe(rocha(9 + l), a, [l * 3.2, 3.0, 0.1], { e: [0.75, 0.95, 0.75], ...g }); m.poe(bola(1, 9), lava, [l * 3.25, 2.15, 0.35], { e: 0.5, brilho: 0.9, ...g }); m.poe(rocha(12 + l, 14), b, [l * 3.35, 1.25, 0.75], { e: [1.0, 0.95, 1.0], ...g });
    for (let i = 0; i < 4; i++) m.poe(rocha(i + l * 3, 8), d, [l * 3.35 + (i - 1.5) * 0.48, 0.65, 1.65], { e: [0.23, 0.42, 0.34], ...g }); for (let i = 0; i < 3; i++) m.poe(cone(1, 1, 4), b, [l * (3.9 - i * 0.1), 1.9 - i * 0.55, 0.4 + i * 0.35], { e: [0.2, 0.75, 0.2], r: [0, 0, l * -1.2], ...g });
    fio(m, [[l * 3.05, 1.9, 1.35], [l * 3.35, 1.45, 1.75], [l * 3.7, 1.15, 1.7]], [0.05, 0.08, 0.01], lava, { brilho: 1, ...g }, 8, 5); corrente(m, [l * 3.95, 2.2, 0.6], 5, 0.17, { ...g });
    const p = { parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * 0.95, 1.8, -0.2] }; m.poe(rocha(20 + l), a, [l * 1.15, 0.95, 0], { e: [0.8, 0.8, 0.8], ...p }); m.poe(rocha(22 + l), b, [l * 1.2, 0.35, 0.35], { e: [0.98, 0.42, 1.2], ...p });
  });
  for (const [x, y, z, t, r] of [[-1.0, 5.3, -1.1, 0.95, 0.4], [0.2, 5.4, -1.3, 1.25, 0], [1.2, 5.2, -1.1, 0.9, -0.4]]) m.poe(cristal(1), '#ff9a3a', [x, y, z], { e: [0.35, t, 0.35], r: [-0.4, 0, r], brilho: 0.7 });
  caveirinha(m, [-1.55, 2.75, 0.85], 0.3, {}, 0.3); caveirinha(m, [1.6, 2.95, 0.88], 0.26, {}, -0.4);
}
