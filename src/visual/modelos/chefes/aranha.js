// A Viúva: aranha preta que enche o corredor, oito olhos, presas pingando veneno e uma caveira acesa nas costas.
import { P, BREU, bola, cone, arcada, olho, fio, massa, ruga, noCipo } from './partes.js';

export default function (m) {
  const preto = '#1c1626', pelo = '#0c0812', rubro = '#ff1636', veneno = '#9dff2a', c = { parte: P.cabeca, junta: [0, 2.3, 0.2] };
  // abdome erguido, com a marca
  m.poe(massa(40, (x, y, z) => [x * 1.95, y * 1.85 + 0.06 * ruga(x, y, z), z * 1.9 + 0.05 * ruga(y, z, x)]), preto, [0, 4.0, -2.0], { pinta: (x, y) => 0.5 + 0.12 * y });
  const mk = (x, y) => { const X = x / 1.95, Y = (y - 4) / 1.85; return -2.0 + 1.9 * Math.sqrt(Math.max(0.02, 1 - X * X - Y * Y)) + 0.05; };
  for (const [x, y, t] of [[-0.42, 4.75, 0.34], [0.42, 4.75, 0.34], [0, 4.25, 0.16]]) m.poe(bola(1, 10), rubro, [x, y, mk(x, y)], { e: [t, t * 0.85, 0.12], brilho: 1 }); // a caveira nas costas
  for (let i = 0; i < 5; i++) m.poe(bola(1, 6), rubro, [(i - 2) * 0.26, 3.82, mk((i - 2) * 0.26, 3.82)], { e: [0.08, 0.24, 0.08], brilho: 1 });
  for (let i = 0; i < 70; i++) { const a = i * 2.4, y = 1 - (i + 0.5) / 45, r = Math.sqrt(Math.max(0, 1 - y * y)); if (y < -0.5 || (Math.cos(a) > 0.55 && Math.abs(y - 0.2) < 0.5)) continue; m.poe(cone(1, 1, 4), pelo, [Math.sin(a) * r * 1.98, 4 + y * 1.95, -2 + Math.cos(a) * r * 1.95], { e: [0.05, 0.55 + 0.25 * Math.sin(i), 0.05], r: [Math.acos(y) * 1, a, 0] }); }
  // tórax e cabeça
  m.poe(massa(30, (x, y, z) => [x * 1.25, y * 0.9 + 0.05 * ruga(x, y, z), z * 1.3]), preto, [0, 2.35, 0.0]); m.poe(massa(30, (x, y, z) => [x * 0.98, y * 0.86 + 0.04 * ruga(x, y, z), z * 0.85]), '#251c30', [0, 2.5, 1.35], c);
  olho(m, [-0.36, 2.78, 2.02], 0.27, rubro, c, { fundo: 1.3 }); olho(m, [0.36, 2.78, 2.02], 0.27, rubro, c, { fundo: 1.3 });
  m.par((l) => {
    olho(m, [l * 0.74, 2.95, 1.75], 0.16, rubro, c, { fenda: 0 }); olho(m, [l * 0.22, 3.2, 1.86], 0.12, rubro, c, { fenda: 0 }); olho(m, [l * 0.55, 3.24, 1.62], 0.13, rubro, c, { fenda: 0 });
    fio(m, [[l * 0.42, 2.2, 1.95], [l * 0.62, 1.7, 2.45], [l * 0.42, 1.0, 2.6], [l * 0.16, 0.45, 2.35]], [0.32, 0.27, 0.16, 0.01], '#3a2a3a', { parte: P.tampa, junta: [0, 2.3, 1.6] }, 16, 9); // presas
    m.poe(bola(1, 7), veneno, [l * 0.17, 0.42, 2.36], { e: [0.09, 0.15, 0.09], brilho: 1, parte: P.tampa, junta: [0, 2.3, 1.6] }); m.poe(bola(1, 6), veneno, [l * 0.18, 0.05, 2.36], { e: [0.05, 0.1, 0.05], brilho: 1, parte: P.mola, junta: [l * 0.2, 0.6, 2.3] });
    fio(m, [[l * 0.75, 2.1, 1.7], [l * 1.45, 1.9, 2.5], [l * 1.35, 0.8, 3.1]], [0.17, 0.14, 0.03], pelo, { parte: P.cobra, junta: [l * 0.75, 2.1, 1.7] }, 10, 6);
    for (let i = 0; i < 4; i++) { // patas: sobem mais alto que o corpo e fincam no chão
      const z = 0.85 - i * 0.55, sai = [2.6, 1.0, -0.8, -2.6][i], alto = [4.6, 5.6, 5.9, 5.2][i], j = { parte: P.pata, junta: [l * 0.9, 2.4, z] }, pts = [[l * 0.9, 2.4, z], [l * 2.2, alto, z + sai * 0.4], [l * 3.45, alto * 0.62, z + sai * 0.8], [l * 4.1, 1.4, z + sai], [l * 4.3, -0.1, z + sai * 1.15]];
      fio(m, pts, [0.26, 0.24, 0.19, 0.13, 0.015], preto, j, 22, 7);
      for (let k = 0; k < 7; k++) { const p = noCipo(pts, 0.14 + k * 0.11); m.poe(cone(1, 1, 4), pelo, [p[0] + l * 0.06, p[1] + 0.2, p[2]], { e: [0.05, 0.5, 0.05], r: [0, 0, l * (-0.2 - k * 0.2)], ...j }); }
      const q = noCipo(pts, 0.36); m.poe(bola(1, 8), rubro, q, { e: 0.17, brilho: 0.8, ...j });
    }
  });
  m.poe(bola(1, 10), BREU, [0, 1.95, 1.9], { e: [0.45, 0.42, 0.3], ...c }); arcada(m, { y: 2.2, z: 1.85, rx: 0.38, rz: 0.32, n: 7, tam: 0.3, op: c }); arcada(m, { y: 1.62, z: 1.85, rx: 0.32, rz: 0.3, n: 6, tam: 0.26, baixo: false, op: c });
}
