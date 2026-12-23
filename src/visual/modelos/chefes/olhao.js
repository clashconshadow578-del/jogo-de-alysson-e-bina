// Olhão do Vazio: um olho do tamanho do corredor dentro de uma pálpebra cheia de dentes, com outros olhos em volta.
import { P, BREU, DENTE, bola, cone, olho, fio, massa, ruga, noCipo } from './partes.js';
import { capuz, rosca } from '../../construtor.js';

export default function (m) {
  const carne = '#3a1238', escura = '#1c0820', iris = '#ff2a4a', roxo = '#b45aff', Y = 3.9, c = { parte: P.cabeca, junta: [0, 3.9, 0] };
  m.poe(massa(52, (x, y, z) => { const k = 1 + 0.06 * ruga(x * 1.5, y * 1.5, z * 1.5) + 0.03 * Math.sin(x * 9) * Math.sin(y * 8); return [x * 2.4 * k, y * 2.4 * k, z * 2.2 * k - (z > 0.45 ? (z - 0.45) * 1.5 : 0)]; }), carne, [0, Y, -0.5], { ...c, pinta: (x, y) => 0.4 + 0.15 * (y - 1) });
  // globo
  m.poe(bola(1, 40), '#e8d9cf', [0, Y, 0.1], { e: [1.85, 1.85, 1.75], ...c, pinta: (x, y, z) => { const r = Math.hypot(x, y - Y); return z > 0 ? 1 - 0.5 * Math.min(1, r / 1.9) ** 3 : 0.4; } });
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + Math.sin(i) * 0.12, pt = (r, d = 0) => [Math.sin(a + d) * r, Y + Math.cos(a + d) * r, 0.1 + 1.75 * Math.sqrt(Math.max(0, 1 - (r / 1.85) ** 2)) + 0.02]; fio(m, [pt(1.78), pt(1.45, 0.08 * Math.sin(i * 3)), pt(1.15, -0.1 * Math.sin(i * 5)), pt(0.95, 0.05)], [0.05, 0.035, 0.02, 0.005], '#b3101e', c, 8, 4); } // veias
  m.poe(bola(1, 30), iris, [0, Y, 1.25], { e: [0.95, 0.95, 0.68], brilho: 0.85, ...c }); m.poe(rosca(0.9, 0.07, 30), '#5a0010', [0, Y, 1.6], c); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; fio(m, [[Math.sin(a) * 0.3, Y + Math.cos(a) * 0.3, 1.93], [Math.sin(a) * 0.58, Y + Math.cos(a) * 0.58, 1.82], [Math.sin(a) * 0.85, Y + Math.cos(a) * 0.85, 1.6]], [0.03, 0.025, 0.01], i % 2 ? '#ffb03a' : '#7a0012', { brilho: i % 2 ? 1 : 0, ...c }, 5, 4); }
  m.poe(bola(1, 18), '#060003', [0, Y, 1.7], { e: [0.24, 0.72, 0.32], ...c });
  // pálpebras com dentes no lugar dos cílios
  const cima = { parte: P.tampa, junta: [0, Y, 0] }, baixo = { parte: P.boca, junta: [0, Y, 0] };
  m.poe(capuz(2.12, 36, 0.98), escura, [0, Y, 0.1], { r: [0.12, 0, 0], ...cima, pinta: (x, y) => 0.7 + 0.25 * (y - Y) }); m.poe(capuz(2.1, 36, 0.86), escura, [0, Y, 0.1], { r: [Math.PI - 0.16, 0, 0], ...baixo });
  for (let i = 0; i < 15; i++) { const k = i / 14 * 2 - 1, a = k * 1.25; m.poe(cone(1, 1, 5), DENTE, [Math.sin(a) * 1.82, Y + 1.0 - k * k * 0.1, 0.1 + Math.cos(a) * 1.85], { e: [0.13, 0.62 + 0.25 * Math.abs(Math.sin(i * 2.1)), 0.13], r: [Math.PI - 0.35 * Math.cos(a), 0, Math.sin(a) * 0.35], ...cima }); if (i > 0 && i < 14) m.poe(cone(1, 1, 5), DENTE, [Math.sin(a) * 1.72, Y - 1.18 + k * k * 0.1, 0.1 + Math.cos(a) * 1.75], { e: [0.12, 0.55 + 0.2 * Math.abs(Math.sin(i * 3.3)), 0.12], r: [0.4 * Math.cos(a), 0, -Math.sin(a) * 0.35], ...baixo }); }
  // olhos menores na ponta de talos de carne
  const talos = [[0.7, 1.9, 1.2, 7.9, 0.3], [1.7, 1.4, 3.1, 7.0, 0.6], [2.2, 0.5, 4.3, 5.4, 0.9], [2.2, -0.5, 4.4, 3.3, 1.2]];
  m.par((l) => {
    talos.forEach(([x, y, x2, y2, z2], i) => { const j = { parte: P.cobra, junta: [l * x, Y + y, -0.4] }, pts = [[l * x, Y + y, -0.4], [l * (x * 0.4 + x2 * 0.6), Y + y + 0.7, -0.5], [l * x2 * 1.05, (Y + y + y2) / 2, 0], [l * x2, y2, z2]]; fio(m, pts, [0.42, 0.28, 0.2, 0.22], carne, j, 16, 8); m.poe(bola(1, 12), escura, [l * x2, y2, z2], { e: 0.5, ...j }); olho(m, [l * x2, y2 - 0.02, z2 + 0.3], 0.3, i % 2 ? roxo : iris, j, { fundo: 1.15 }); });
    // tentáculos pendurados
    for (let i = 0; i < 4; i++) { const x = 0.45 + i * 0.6, z = 0.5 - i * 0.35, L = 0.25 + (i % 2) * 0.5, pts = [[l * x, Y - 2.0 + i * 0.16, z - 0.4], [l * (x + 0.5), 1.6, z + 0.2], [l * (x + 0.15 + i * 0.25), 0.7, z + 0.9], [l * (x + 0.8 + i * 0.3), L, z + 1.6]], j = { parte: P.cobra, junta: pts[0] }; fio(m, pts, [0.38, 0.3, 0.18, 0.02], i % 2 ? escura : carne, j, 18, 8); const p = noCipo(pts, 0.45); m.poe(bola(1, 7), roxo, [p[0], p[1], p[2] + 0.2], { e: 0.1, brilho: 1, ...j }); }
    olho(m, [l * 1.75, Y - 1.35, 1.0], 0.22, roxo, c); olho(m, [l * 1.35, Y + 1.95, 0.75], 0.18, roxo, c); olho(m, [l * 2.15, Y + 0.7, 0.55], 0.2, iris, c);
  });
  // cacos de mundo girando em volta
  for (let i = 0; i < 9; i++) { const a = i * 0.698; m.poe(massa(7, (x, y, z) => { const k = 1 + 0.2 * ruga(x * 2, y * 2, z * 2, i); return [x * k, y * k, z * k]; }), '#4a4358', [Math.sin(a) * 4.2, 1.6 + (i % 4) * 1.3, Math.cos(a) * 2.6 - 0.8], { e: 0.16 + (i % 3) * 0.09, parte: P.gira, junta: [0, 0, -0.8] }); }
  void BREU;
}
