// Polvo das Profundezas: cabeça inchada cheia de cicatriz, olhos de cabra, bico dentro de uma roda de dentes e tentáculos que não acabam.
import { P, BREU, DENTE, bola, cone, olho, fio, massa, ruga, sino, noCipo, lampreia, caveirinha } from './partes.js';
import { rosca } from '../../construtor.js';

export default function (m) {
  const pele = '#4a1f4e', escura = '#28102f', ventosa = '#d98aa6', luz = '#46ffd8', c = { parte: P.cabeca, junta: [0, 2.0, 0] };
  // a cabeça pende para trás, com veias e calombos
  m.poe(massa(50, (x, y, z) => { const k = 1 + 0.05 * ruga(x * 1.4, y * 1.4, z * 1.4) - 0.16 * sino(y + 0.35, 0.05); let Z = z * 1.7 * k - (y > 0 ? y * y * 1.1 : 0); for (const l of [-1, 1]) Z += 0.22 * sino(Math.hypot(x - l * 0.5, y + 0.28), 0.06) * (z > 0 ? 1 : 0); return [x * 1.95 * k * (1 - 0.12 * y), y * 2.35 * k, Z]; }), pele, [0, 4.5, -0.4], { ...c, pinta: (x, y) => 0.45 + 0.5 * Math.min(1, Math.max(0, (y - 2.4) / 3)) });
  m.par((l) => {
    olho(m, [l * 1.02, 3.95, 1.22], 0.42, luz, c, { fenda: 2, fundo: 1.35 }); fio(m, [[l * 0.35, 4.25, 1.6], [l * 0.95, 4.72, 1.6], [l * 1.65, 4.6, 0.95]], [0.12, 0.27, 0.1], escura, c, 11, 8); fio(m, [[l * 0.55, 3.55, 1.6], [l * 1.05, 3.42, 1.55], [l * 1.55, 3.65, 1.05]], [0.06, 0.15, 0.05], escura, c, 10, 6);
    for (let i = 0; i < 3; i++) fio(m, [[l * (0.35 + i * 0.4), 4.9 + i * 0.1, 1.35 - i * 0.28], [l * (0.5 + i * 0.42), 5.7, 0.95 - i * 0.3], [l * (0.35 + i * 0.4), 6.4, 0.2 - i * 0.2]], [0.02, 0.06, 0.01], luz, { brilho: 0.55, ...c }, 10, 5); // veia acesa
    for (let i = 0; i < 4; i++) m.poe(bola(1, 7), luz, [l * (1.62 - i * 0.1), 5.0 + i * 0.42, 0.55 - i * 0.35], { e: 0.1 - i * 0.012, brilho: 0.9, ...c });
  });
  fio(m, [[-0.4, 6.2, 0.6], [0.1, 5.7, 1.0], [0.15, 5.1, 1.35]], [0.03, 0.1, 0.02], '#8a3a5a', c, 10, 6); // cicatriz
  // boca: funil de dentes com um bico no fundo
  m.poe(rosca(1, 0.26, 22), escura, [0, 2.35, 1.35], { e: [0.92, 0.85, 1], ...c }); m.poe(bola(1, 14), BREU, [0, 2.35, 1.1], { e: [0.92, 0.85, 0.4], ...c }); lampreia(m, [0, 2.35, 1.5], 0.86, 18, 0.42, c); lampreia(m, [0, 2.35, 1.32], 0.62, 13, 0.3, c);
  m.poe(cone(1, 1, 8), '#17131a', [0, 2.5, 1.35], { e: [0.36, 0.75, 0.3], r: [2.1, 0, 0], parte: P.tampa, junta: [0, 2.6, 1.0] }); m.poe(cone(1, 1, 8), '#17131a', [0, 2.12, 1.32], { e: [0.3, 0.6, 0.26], r: [1.15, 0, 0], parte: P.boca, junta: [0, 2.1, 1.0] });
  // tentáculos: quatro no chão, dois erguidos que batem, dois enrolados nas paredes
  const tent = (l, pts, r, op, n = 11) => {
    fio(m, pts, r, pele, op, 30, 10);
    for (let i = 0; i < n; i++) { const t = 0.16 + i / n * 0.78, p = noCipo(pts, t), q = noCipo(pts, Math.min(1, t + 0.03)), R = r[0] * (1 - t) + 0.05, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; for (const k of [-1, 1]) m.poe(bola(1, 7), ventosa, [p[0] - dy / L * k * R * 0.42, p[1] + dx / L * k * R * 0.42, p[2] + R * 0.86], { e: [R * 0.36, R * 0.36, R * 0.18], ...op }); }
  };
  m.par((l) => {
    tent(l, [[l * 0.7, 1.8, 0.6], [l * 1.6, 0.9, 1.7], [l * 2.6, 0.35, 2.4], [l * 3.3, 0.45, 3.3], [l * 2.7, 0.9, 4.0], [l * 2.2, 0.5, 3.6]], [0.62, 0.5, 0.38, 0.26, 0.15, 0.03], { parte: P.cobra, junta: [l * 0.7, 1.8, 0.6] });
    tent(l, [[l * 0.4, 1.6, 0.9], [l * 0.75, 0.7, 2.2], [l * 0.55, 0.3, 3.4], [l * 1.2, 0.35, 4.3], [l * 1.5, 0.9, 4.0]], [0.52, 0.42, 0.3, 0.16, 0.03], { parte: P.cobra, junta: [l * 0.4, 1.6, 0.9] });
    tent(l, [[l * 1.2, 2.2, 0], [l * 2.9, 2.0, 0.4], [l * 4.1, 3.6, 0.7], [l * 3.7, 5.6, 1.1], [l * 4.5, 7.0, 1.7], [l * 3.8, 7.7, 2.2], [l * 3.35, 7.1, 2.2]], [0.7, 0.62, 0.5, 0.38, 0.25, 0.14, 0.03], { parte: P.garra, junta: [l * 1.2, 2.0, 0] }, 16);
    tent(l, [[l * 1.0, 2.2, -0.9], [l * 2.8, 1.6, -1.2], [l * 4.6, 2.4, -1.0], [l * 4.9, 4.2, -0.8], [l * 4.0, 4.7, -0.5], [l * 4.0, 3.9, -0.4]], [0.6, 0.5, 0.4, 0.28, 0.15, 0.03], { parte: P.cobra, junta: [l * 1.0, 2.2, -0.9] });
  });
  caveirinha(m, [2.0, 0.75, 2.9], 0.3, {}, 0.4); caveirinha(m, [-0.9, 0.55, 3.1], 0.26, {}, -0.5);
  void DENTE;
}
