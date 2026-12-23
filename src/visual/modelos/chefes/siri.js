// Siri Carniceiro: carapaça de espinhos com cara de caveira, boca que abre para os lados e uma pinça que esmaga barco.
import { P, BREU, DENTE, bola, cone, arcada, olho, fio, massa, ruga, sino, lampreia } from './partes.js';

export default function (m) {
  const casco = '#8a1c12', escuro = '#3d0a0a', podre = '#8d8268', brasa = '#ffc21a';
  m.poe(massa(48, (x, y, z) => { const b = 1 + 0.07 * sin9(Math.atan2(x, z)) * (1 - Math.abs(y)); return [x * 2.55 * b, y * (y > 0 ? 1.15 : 0.95) + 0.08 * ruga(x * 1.4, y, z * 1.4), z * 1.75 * b - 0.35 * sino(Math.hypot(x, y + 0.2), 0.12) * (z > 0 ? 1 : 0)]; }), casco, [0, 2.45, -0.3], { pinta: (x, y) => 0.35 + 0.65 * Math.min(1, Math.max(0, (y - 1.6) / 1.4)) });
  for (let i = 0; i < 17; i++) { const a = (i / 16 - 0.5) * 4.6, t = 0.5 + 0.3 * Math.abs(Math.sin(i * 2.3)); m.poe(cone(1, 1, 6), escuro, [Math.sin(a) * 2.6, 2.65, Math.cos(a) * 1.72 - 0.35], { e: [0.17, t, 0.17], r: [1.35, a, 0] }); } // espinhos na borda
  for (let i = 0; i < 9; i++) { const x = (i / 8 - 0.5) * 3.6, h = 3.62 - Math.abs(x) * 0.28; m.poe(cone(1, 1, 5), escuro, [x, h, -0.6 - (i % 2) * 0.5], { e: [0.16, 0.65 - Math.abs(x) * 0.12, 0.16], r: [-0.35, 0, -x * 0.2] }); }
  for (const [x, y, z, t] of [[-1.5, 3.1, 0.2, 0.2], [-1.2, 3.35, 0, 0.15], [1.65, 3.0, 0.3, 0.24], [1.3, 3.3, 0.35, 0.14], [0.4, 3.55, -0.2, 0.17]]) { m.poe(cone(1, 1, 7), podre, [x, y + 0.05, z], { e: [t, t * 1.1, t] }); m.poe(bola(1, 6), BREU, [x, y + t * 0.6, z], { e: t * 0.4 }); } // cracas
  // boca de lado, com mandíbulas e dentes
  m.poe(bola(1, 14), BREU, [0, 2.05, 1.12], { e: [0.95, 0.85, 0.45] }); m.poe(bola(1, 10), '#6a0a10', [0, 2.0, 1.0], { e: [0.7, 0.6, 0.4], brilho: 0.4 }); lampreia(m, [0, 2.05, 1.42], 0.72, 15, 0.42); lampreia(m, [0, 2.05, 1.2], 0.48, 10, 0.3);
  m.par((l) => {
    fio(m, [[l * 1.0, 2.35, 1.1], [l * 1.25, 1.85, 1.75], [l * 0.75, 1.2, 1.95], [l * 0.18, 1.15, 1.75]], [0.22, 0.2, 0.13, 0.02], casco, { parte: P.cobra, junta: [l * 1.0, 2.35, 1.1] }, 14, 8); // mandíbula em gancho
    fio(m, [[l * 0.95, 2.55, 1.15], [l * 1.7, 2.2, 1.9], [l * 1.3, 1.55, 2.3]], [0.14, 0.1, 0.02], escuro, { parte: P.cobra, junta: [l * 0.95, 2.55, 1.15] }, 10, 6);
    // olhos em haste e uma penca de olhos menores
    const h = { parte: P.cobra, junta: [l * 0.6, 3.1, 0.9] }; fio(m, [[l * 0.55, 3.1, 0.8], [l * 0.85, 3.9, 1.05], [l * 0.95, 4.55, 1.1]], [0.2, 0.14, 0.18], casco, h, 10, 7); olho(m, [l * 0.97, 4.75, 1.18], 0.36, brasa, h, { fundo: 1.25 });
    for (let k = 0; k < 3; k++) m.poe(cone(1, 1, 5), escuro, [l * (0.75 + k * 0.22), 5.15 - Math.abs(k - 1) * 0.08, 1.0], { e: [0.07, 0.35, 0.07], r: [0, 0, l * (0.35 - k * 0.35)], ...h });
    olho(m, [l * 0.62, 2.98, 1.22], 0.16, '#ff5a1a', {}, { fenda: 0 }); olho(m, [l * 1.08, 2.82, 1.05], 0.12, '#ff5a1a', {}, { fenda: 0 }); olho(m, [l * 0.25, 3.12, 1.2], 0.1, '#ff5a1a', {}, { fenda: 0 });
    for (let i = 0; i < 4; i++) { const z = 0.3 - i * 0.62, j = { parte: P.pata, junta: [l * 2.0, 2.2, z] }, pts = [[l * 1.9, 2.2, z], [l * 3.3, 3.5 - i * 0.12, z + 0.2 - i * 0.18], [l * 4.2, 1.9, z + 0.35 - i * 0.25], [l * 4.75, -0.1, z + 0.5 - i * 0.35]]; fio(m, pts, [0.26, 0.24, 0.17, 0.02], i % 2 ? escuro : casco, j, 16, 7); m.poe(cone(1, 1, 5), escuro, [l * 3.35, 3.85 - i * 0.12, z + 0.2 - i * 0.18], { e: [0.1, 0.45, 0.1], r: [0, 0, l * -0.4], ...j }); }
    // pinças: a direita é monstruosa
    const g = l > 0 ? 1.5 : 1.0, q = { parte: P.garra, junta: [l * 2.0, 2.3, 0.4] }, M = [l * 3.25, 2.5 + g * 0.25, 1.9];
    fio(m, [[l * 1.9, 2.2, 0.5], [l * 3.0, 1.55, 0.9], [M[0], M[1] - 0.2, M[2] - 0.3]], [0.32, 0.36, 0.45 * g], escuro, q, 12, 8);
    m.poe(massa(24, (x, y, z) => [x * 0.72 + 0.04 * ruga(x, y, z), y * 0.85 + 0.05 * ruga(z, x, y), z * 0.95]), casco, M, { e: g, ...q });
    fio(m, [[M[0] + l * 0.3 * g, M[1] + 0.35 * g, M[2] + 0.5 * g], [M[0] + l * 0.75 * g, M[1] + 0.95 * g, M[2] + 1.35 * g], [M[0] + l * 0.2 * g, M[1] + 1.15 * g, M[2] + 2.1 * g]], [0.5 * g, 0.36 * g, 0.03], casco, q, 14, 8);
    fio(m, [[M[0] - l * 0.15 * g, M[1] - 0.3 * g, M[2] + 0.5 * g], [M[0] - l * 0.2 * g, M[1] - 0.25 * g, M[2] + 1.4 * g], [M[0] - l * 0.05 * g, M[1] + 0.4 * g, M[2] + 2.05 * g]], [0.42 * g, 0.3 * g, 0.03], escuro, q, 14, 8);
    for (let k = 0; k < 5; k++) { const t = k / 4; m.poe(cone(1, 1, 5), DENTE, [M[0] + l * (0.42 - t * 0.2) * g, M[1] + (0.42 + t * 0.42) * g, M[2] + (0.85 + t * 0.95) * g], { e: [0.1 * g, 0.36 * g, 0.1 * g], r: [Math.PI + 0.3, 0, 0], ...q }); m.poe(cone(1, 1, 5), DENTE, [M[0] - l * 0.15 * g, M[1] + (0.02 + t * 0.2) * g, M[2] + (0.8 + t * 0.9) * g], { e: [0.09 * g, 0.32 * g, 0.09 * g], r: [0.2, 0, 0], ...q }); }
    for (let k = 0; k < 4; k++) m.poe(cone(1, 1, 5), escuro, [M[0] + l * 0.7 * g, M[1] + (0.4 - k * 0.3) * g, M[2] + (0.1 - k * 0.12) * g], { e: [0.13 * g, 0.5 * g, 0.13 * g], r: [0, 0, l * -1.3], ...q });
    for (let k = 0; k < 3; k++) fio(m, [[l * (1.2 + k * 0.5), 1.9, 0.9 - k * 0.3], [l * (1.25 + k * 0.5), 1.2, 1.0 - k * 0.3], [l * (1.15 + k * 0.5), 0.45, 0.9 - k * 0.3]], [0.08, 0.1, 0.01], '#2f4a2a', { parte: P.cobra, junta: [l * (1.2 + k * 0.5), 1.9, 0.9 - k * 0.3] }, 8, 5); // algas
  });
  void arcada;
}
const sin9 = (a) => Math.sin(a * 9);
