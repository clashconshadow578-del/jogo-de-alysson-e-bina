// Dragão da Fornalha: escama preta rachada de lava, pescoço comprido, asas rasgadas e uma boca que já vem acesa.
import { P, bola, cone, arcada, olho, fio, mao, massa, ruga, sino, noCipo } from './partes.js';
import { membrana } from '../../construtor.js';

export default function (m) {
  const e = '#2b1a1e', e2 = '#4a1d1a', lava = '#ff5a14', osso = '#d8c49a', c = { parte: P.cabeca, junta: [0, 3.0, -0.6] }, b = { parte: P.boca, junta: [0, 5.0, 1.2] };
  m.poe(massa(40, (x, y, z) => [x * 1.75, y * 1.65 + 0.07 * ruga(x, y, z), z * 1.9]), e, [0, 2.3, -1.6]); m.poe(massa(28, (x, y, z) => [x * 1.05, y * 1.45, z * 0.7 + 0.05 * Math.sin(y * 14)]), e2, [0, 2.2, -0.15]);
  for (let i = 0; i < 6; i++) fio(m, [[-0.75 + 0.07 * i, 3.1 - i * 0.38, 0.35 - i * 0.02], [0, 2.95 - i * 0.38, 0.62], [0.75 - 0.07 * i, 3.1 - i * 0.38, 0.35 - i * 0.02]], [0.02, 0.06, 0.02], lava, { brilho: 1 }, 8, 5); // fornalha no peito
  // pescoço
  const pes = [[0, 3.2, -1.0], [0, 4.4, -1.15], [0, 5.35, -0.5], [0, 5.4, 0.7]]; fio(m, pes, [1.1, 0.8, 0.68, 0.7], e, c, 20, 14);
  for (let i = 0; i < 9; i++) { const p = noCipo(pes, i / 9); m.poe(cone(1, 1, 5), osso, [0, p[1] + 0.55, p[2] - 0.62 + i * 0.05], { e: [0.13, 0.95 - i * 0.04, 0.2], r: [-0.95 + i * 0.07, 0, 0], ...c }); }
  // cabeça comprida
  m.poe(massa(44, (x, y, z) => { const f = (z + 1) / 2; let X = x * (0.98 - 0.42 * f), Y = y * (0.78 - 0.34 * f) + 0.14 * sino(z + 0.15, 0.08) * (y > 0 ? 1 : 0); const Z = z * 1.65; X += Math.sign(x) * 0.16 * sino(z + 0.35, 0.06); Y += y > 0 ? 0.13 * sino(z - 0.86, 0.02) : 0; if (y < 0) Y *= 0.55; return [X, Y + 0.02 * ruga(x, y, z), Z]; }), e, [0, 5.45, 1.75], c);
  m.par((l) => {
    olho(m, [l * 0.6, 5.72, 1.72], 0.2, '#ffd21a', { ...c }, { fundo: 1.4 }); fio(m, [[l * 0.32, 5.85, 2.35], [l * 0.66, 6.05, 1.75], [l * 0.95, 6.35, 0.95]], [0.08, 0.2, 0.05], e2, c, 9, 6);
    m.poe(bola(1, 7), lava, [l * 0.24, 5.76, 3.22], { e: [0.1, 0.07, 0.1], brilho: 1, ...c });
    fio(m, [[l * 0.55, 5.95, 0.6], [l * 1.05, 6.6, -0.2], [l * 1.35, 7.35, -0.5], [l * 1.0, 8.1, 0.1]], [0.3, 0.26, 0.17, 0.01], osso, c, 18, 8); fio(m, [[l * 0.85, 5.6, 0.7], [l * 1.6, 5.75, 0.1], [l * 2.05, 6.3, -0.1]], [0.22, 0.16, 0.01], osso, c, 12, 7); fio(m, [[l * 0.85, 5.2, 0.9], [l * 1.35, 5.0, 0.45], [l * 1.75, 5.2, 0.2]], [0.16, 0.12, 0.01], osso, c, 10, 6);
    for (let i = 0; i < 4; i++) m.poe(cone(1, 1, 5), osso, [l * (0.7 - i * 0.08), 4.9 - i * 0.02, 1.1 + i * 0.4], { e: [0.07, 0.32, 0.07], r: [2.6, 0, l * 0.5], ...b });
    // asas rasgadas
    const a = { parte: P.cobra, junta: [l * 1.2, 3.4, -1.8] }, O = [l * 1.2, 3.4, -1.8], K = [l * 3.0, 6.4, -2.0], pontas = [[l * 6.4, 6.9, -2.6], [l * 6.3, 4.6, -2.5], [l * 5.0, 2.9, -2.4], [l * 3.2, 2.1, -2.2]];
    fio(m, [O, [l * 2.2, 5.0, -1.9], K], [0.36, 0.26, 0.2], e, a, 12, 8); for (const p of pontas) fio(m, [K, [(K[0] + p[0]) / 2, (K[1] + p[1]) / 2 + 0.35, p[2]], p], [0.17, 0.11, 0.02], e, a, 12, 6); m.poe(cone(1, 1, 5), osso, [K[0], K[1] + 0.35, K[2]], { e: [0.13, 0.9, 0.13], r: [0, 0, l * 0.4], ...a });
    const vale = (p, q, k) => [(p[0] + q[0]) / 2 * k + K[0] * (1 - k), (p[1] + q[1]) / 2 * k + K[1] * (1 - k), (p[2] + q[2]) / 2 - 0.05]; const lista = [...pontas, O];
    for (let i = 0; i < lista.length - 1; i++) { const p = lista[i], q = lista[i + 1], v1 = vale(p, q, 0.72), r = [(v1[0] + q[0]) / 2, (v1[1] + q[1]) / 2 + 0.3, v1[2]]; m.poe(membrana([K, p, v1, r, q]), i % 2 ? '#7a1f14' : '#5e1812', [0, 0, 0], { brilho: 0.14, ...a }); }
    // patas da frente
    const g = { parte: P.garra, junta: [l * 1.3, 2.4, -0.8] }; fio(m, [[l * 1.3, 2.4, -0.9], [l * 2.4, 2.3, -0.3], [l * 2.45, 0.7, 0.9]], [0.62, 0.5, 0.34], e, g, 14, 10); mao(m, l, [l * 2.45, 0.42, 1.2], 0.8, e, osso, g, 4);
    fio(m, [[l * 1.75, 2.75, 0.2], [l * 2.2, 2.2, 0.35], [l * 2.5, 1.3, 0.9]], [0.02, 0.06, 0.02], lava, { brilho: 1, ...g }, 8, 5);
    fio(m, [[l * 0.55, 4.6, 0.05], [l * 0.65, 3.9, -0.05], [l * 0.95, 3.2, 0.05]], [0.02, 0.06, 0.02], lava, { brilho: 1, ...c }, 8, 5);
  });
  arcada(m, { y: 5.2, z: 1.7, rx: 0.52, rz: 1.5, n: 15, tam: 0.4, abre: 1.4, cor: osso, op: c }); m.poe(bola(1, 12), lava, [0, 5.05, 1.6], { e: [0.42, 0.24, 1.0], brilho: 1, ...c });
  m.poe(massa(30, (x, y, z) => { const f = (z + 1) / 2; return [x * (0.8 - 0.35 * f), y * 0.3 - 0.08, z * 1.45]; }), e, [0, 4.78, 1.75], b); arcada(m, { y: 4.86, z: 1.75, rx: 0.46, rz: 1.32, n: 13, tam: 0.36, abre: 1.35, baixo: false, cor: osso, op: b });
  fio(m, [[0, 4.9, 1.0], [0, 5.0, 2.2], [0.1, 4.85, 3.2], [0.35, 4.5, 3.8]], [0.22, 0.2, 0.13, 0.01], '#b3202a', { parte: P.cobra, junta: [0, 4.9, 1.0] }, 14, 7);
  fio(m, [[0, 2.0, -3], [1.8, 1.4, -4.2], [3.6, 1.0, -3.6], [4.6, 1.8, -2.8]], [1.0, 0.6, 0.35, 0.03], e, { parte: P.cobra, junta: [0, 2, -3] }, 18, 9); m.poe(cone(1, 1, 4), osso, [4.7, 2.1, -2.7], { e: [0.25, 1.1, 0.12], r: [0, 0, -0.5], parte: P.cobra, junta: [0, 2, -3] });
}
