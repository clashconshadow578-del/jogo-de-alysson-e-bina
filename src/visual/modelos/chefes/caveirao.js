// Caveirão, o Devorador: crânio gigante com chifres, mandíbula solta e mãos de osso que se arrastam no chão.
import { P, OSSO, BREU, DENTE, bola, cone, arcada, fio, mao, cranio, corrente, massa, ruga } from './partes.js';

export default function (m) {
  const c = { parte: P.cabeca, junta: [0, 2.2, -0.8] }, b = { parte: P.boca, junta: [0, 2.75, -0.35] }, velho = '#a8946a';
  cranio(m, [0, 4.0, 0], 1.75, OSSO, c, { q: 52 });
  m.par((l) => {
    m.poe(bola(1, 16), '#050205', [l * 0.72, 4.05, 1.2], { e: [0.62, 0.56, 0.5], r: [0, 0, l * 0.3], ...c }); // órbita: um buraco preto e fundo
    m.poe(bola(1, 10), '#ff2a1a', [l * 0.68, 4.0, 1.62], { e: [0.17, 0.2, 0.12], brilho: 1, ...c }); m.poe(bola(1, 8), '#fff0c0', [l * 0.67, 4.01, 1.72], { e: [0.07, 0.09, 0.05], brilho: 1, ...c }); // brasa lá dentro
    m.poe(cone(1, 1, 4), '#050205', [l * 0.17, 3.36, 1.72], { e: [0.17, 0.62, 0.2], r: [-0.25, 0, l * -0.22], ...c }); // buraco do nariz
    fio(m, [[l * 1.42, 3.55, 1.0], [l * 1.2, 3.25, 1.42], [l * 0.72, 3.12, 1.62]], [0.14, 0.2, 0.08], OSSO, c, 9, 6); // maçã do rosto
    fio(m, [[l * 0.4, 4.42, 1.75], [l * 0.95, 4.68, 1.6], [l * 1.45, 4.95, 1.0]], [0.13, 0.2, 0.08], velho, c, 9, 6); // sobrancelha de osso
    fio(m, [[l * 1.3, 4.75, -0.1], [l * 2.35, 5.15, -0.3], [l * 2.85, 6.1, 0.1], [l * 2.35, 7.1, 1.0]], [0.42, 0.36, 0.22, 0.02], '#2c2026', c, 18, 9);
    fio(m, [[l * 0.95, 5.35, -0.4], [l * 1.35, 6.0, -0.6], [l * 1.3, 6.7, -0.2]], [0.25, 0.17, 0.02], '#2c2026', c, 12, 7);
    for (let i = 0; i < 4; i++) { const k = i / 3; m.poe(cone(1, 1, 5), '#120c12', [l * (1.7 + k * 1.05), 4.98 + k * 0.75, -0.25 + k * 0.25], { e: [0.09, 0.3, 0.09], r: [0, 0, l * -(0.2 + k * 0.6)], ...c }); }
    // braços e mãos
    const g = { parte: P.garra, junta: [l * 1.5, 1.7, -1.2] };
    fio(m, [[l * 0.9, 1.7, -1.4], [l * 2.3, 2.35, -0.9], [l * 3.0, 0.75, 0.6]], [0.2, 0.13, 0.17], velho, g, 12, 7); fio(m, [[l * 0.9, 1.45, -1.4], [l * 2.05, 2.05, -0.75], [l * 2.75, 0.65, 0.65]], [0.16, 0.1, 0.14], velho, g, 12, 6);
    m.poe(bola(0.26, 8), OSSO, [l * 2.3, 2.3, -0.85], g); mao(m, l, [l * 2.95, 0.55, 0.9], 0.95, OSSO, '#1d1418', g);
    corrente(m, [l * 2.95, 0.95, 0.55], 5, 0.16, { parte: P.cobra, junta: [l * 2.95, 1.3, 0.55] });
    for (let i = 0; i < 4; i++) fio(m, [[l * 0.15, 1.75 - i * 0.36, -1.3], [l * (1.25 - i * 0.12), 1.85 - i * 0.36, -0.9], [l * (1.3 - i * 0.14), 1.3 - i * 0.33, 0.1], [l * 0.55, 1.0 - i * 0.3, 0.55]], [0.11, 0.13, 0.1, 0.03], velho, {}, 12, 6); // costelas abertas
  });
  arcada(m, { y: 2.92, z: 0.32, rx: 0.86, rz: 1.35, n: 13, tam: 0.44, op: c });
  m.poe(bola(1, 12), '#3a0508', [0, 2.6, 0.2], { e: [0.85, 0.6, 0.95], brilho: 0.25, ...c }); // garganta acesa
  // mandíbula
  m.poe(massa(30, (x, y, z) => { const f = Math.max(0, z); return [x * (1.12 - 0.25 * f), y * 0.42 + (z > 0 ? 0.1 * f : 0.75 * -z * (Math.abs(x) > 0.35 ? 1 : 0.2)), z * 1.35 + 0.2 * f + 0.03 * ruga(x, y, z)]; }), OSSO, [0, 2.0, 0.2], { ...b, pinta: (x, y, z) => (Math.hypot(x, z - 0.4) < 0.85 && y > 2.05 ? 0.25 : 0.95) });
  arcada(m, { y: 2.12, z: 0.42, rx: 0.8, rz: 1.18, n: 12, tam: 0.42, baixo: false, op: b });
  fio(m, [[0, 2.15, -0.2], [0.1, 2.32, 0.8], [-0.15, 2.2, 1.7], [-0.3, 1.6, 2.1]], [0.34, 0.36, 0.26, 0.05], '#7a1420', { parte: P.cobra, junta: [0, 2.15, -0.2] }, 14, 8); // língua
  // rachadura acesa na testa e coluna que some no escuro
  fio(m, [[0.25, 5.72, 0.5], [0.05, 5.3, 1.15], [0.35, 5.0, 1.5], [0.15, 4.7, 1.72]], [0.05, 0.07, 0.05, 0.01], '#ff3a1a', { brilho: 1, ...c }, 10, 5); fio(m, [[0.05, 5.3, 1.17], [-0.35, 5.2, 1.25], [-0.55, 5.0, 1.35]], [0.05, 0.04, 0.01], '#ff3a1a', { brilho: 1, ...c }, 8, 5);
  for (let i = 0; i < 7; i++) { const y = 2.5 - i * 0.36; m.poe(bola(0.3, 8), velho, [0, y, -1.25 - i * 0.06], { e: [1, 0.62, 1] }); m.poe(cone(0.12, 0.5, 5), velho, [0, y + 0.05, -1.65 - i * 0.05], { r: [-1.2, 0, 0] }); }
  void BREU; void DENTE;
}
