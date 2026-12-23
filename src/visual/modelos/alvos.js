// Pedaços quebráveis das lutas de chefão. A chave é o g de regras/alvos.js.
import { Modelo, rosca, cristal, folha } from '../construtor.js';
import { P, BREU, DENTE, bola, cone, tubo, massa, ruga, fio, noCipo, olho, arcada, caveirinha } from './chefes/partes.js';

const monta = (fn) => () => { const m = new Modelo(); fn(m); return m.geo(); };
export const MODELOS_ALVOS = {
  pinca: monta((m) => { // pinça fincada no chão
    const v = '#a3241a', e = '#4a0d0c';
    fio(m, [[0.2, 9, -3.5], [0.9, 7.2, -2.6], [0.3, 5.2, -1.2], [0, 3.8, -0.3]], [0.5, 0.75, 0.7, 0.9], e, {}, 16, 12); m.poe(massa(30, (x, y, z) => [x * 1.75 + 0.06 * ruga(x, y, z), y * 1.35 + 0.05 * ruga(y, z, x), z * 1.1]), v, [0, 3.2, 0]);
    fio(m, [[0.9, 2.9, 0.1], [2.2, 2.0, 0.3], [2.0, 0.8, 0.5], [1.0, -0.3, 0.5]], [1.05, 0.85, 0.5, 0.05], v, {}, 18, 12); fio(m, [[-0.9, 2.9, 0.1], [-2.1, 2.1, 0.3], [-1.9, 0.9, 0.5], [-0.8, -0.3, 0.5]], [0.9, 0.7, 0.42, 0.05], e, {}, 18, 12);
    m.par((l) => { for (let i = 0; i < 5; i++) m.poe(cone(1, 1, 5), DENTE, [l * (1.25 + 0.1 * Math.sin(i * 2)), 2.1 - i * 0.42, 0.55], { e: [0.17, 0.62, 0.17], r: [0, 0, l * 1.35] }); });
    for (let i = 0; i < 6; i++) m.poe(cone(1, 1, 6), e, [-1.6 + i * 0.64, 4.25 - Math.abs(i - 2.5) * 0.18, 0.3], { e: [0.2, 0.9, 0.2], r: [0.4, 0, (2.5 - i) * 0.2] });
  }),
  ovo: monta((m) => {
    m.poe(massa(20, (x, y, z) => [x * 0.78, y * 1.02 + 0.03 * ruga(x, y, z), z * 0.78]), '#cfc2dd', [0, 1.0, 0], { parte: P.cobra, junta: [0, 0, 0], pinta: (x, y) => 0.55 + 0.25 * y });
    for (let i = 0; i < 6; i++) { const a = i * 1.047; fio(m, [[Math.sin(a) * 0.42, 1.88, Math.cos(a) * 0.42], [Math.sin(a + 0.4) * 0.82, 1.1, Math.cos(a + 0.4) * 0.82], [Math.sin(a) * 1.25, 0.02, Math.cos(a) * 1.25]], [0.02, 0.05, 0.1], '#efe9f5', {}, 8, 5); }
    m.poe(bola(1, 12), '#ff1636', [0, 1.05, 0.42], { e: [0.34, 0.42, 0.42], brilho: 0.9, parte: P.cobra, junta: [0, 0, 0] }); for (const l of [-1, 1]) for (let i = 0; i < 3; i++) fio(m, [[l * 0.1, 1.1 - i * 0.12, 0.8], [l * 0.42, 1.35 - i * 0.22, 0.74], [l * 0.52, 0.9 - i * 0.2, 0.68]], [0.05, 0.04, 0.02], BREU, { parte: P.cobra, junta: [0, 0, 0] }, 7, 5);
  }),
  tentaculo: monta((m) => { // sai do chão e se dobra para dentro
    const pts = [[-0.6, -0.4, 0], [-0.9, 1.8, 0.1], [-0.2, 3.7, 0.1], [1.1, 4.4, 0.2], [2.0, 3.5, 0.3], [1.7, 2.6, 0.3], [1.1, 2.9, 0.3]], r = [1.0, 0.85, 0.66, 0.5, 0.32, 0.18, 0.04], op = { parte: P.cobra, junta: [-0.6, -0.4, 0] };
    fio(m, pts, r, '#5a2560', op, 34, 14); for (let i = 0; i < 13; i++) { const t = 0.06 + i * 0.068, p = noCipo(pts, t), q = noCipo(pts, t + 0.03), R = 0.95 * (1 - t) + 0.08, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; for (const k of [-0.2, 0.75]) { m.poe(bola(1, 9), '#e29ab4', [p[0] + dy / L * k * R * 0.7, p[1] - dx / L * k * R * 0.7, p[2] + R * 0.72], { e: [R * 0.32, R * 0.32, R * 0.18], ...op }); m.poe(bola(1, 7), '#4a1030', [p[0] + dy / L * k * R * 0.7, p[1] - dx / L * k * R * 0.7, p[2] + R * 0.86], { e: [R * 0.15, R * 0.15, R * 0.08], ...op }); } }
    for (let i = 0; i < 7; i++) { const a = i * 0.9; m.poe(massa(8, (x, y, z) => { const k = 1 + 0.2 * ruga(x * 2, y * 2, z * 2, i); return [x * k, y * k, z * k]; }), '#5a5468', [-0.6 + Math.sin(a) * 1.25, 0.1, Math.cos(a) * 1.1], { e: 0.3 + (i % 3) * 0.1 }); }
  }),
  pedregulho: monta((m) => {
    const op = { parte: P.rola, junta: [0, 1.35, 0] }, g = massa(18, (x, y, z) => { const k = 1 / Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) * 0.42 + 0.6 + 0.12 * ruga(x * 1.6, y * 1.6, z * 1.6, 3); return [x * k, y * k, z * k]; }).toNonIndexed(); g.computeVertexNormals();
    m.poe(g, '#6b6058', [0, 1.35, 0], { e: 1.25, ...op }); for (let i = 0; i < 7; i++) { const a = i * 0.9, p = (d, h) => [Math.sin(a + d) * 1.3, 1.35 + h, Math.cos(a + d) * 1.3]; fio(m, [p(0, -0.7), p(0.25, -0.1), p(0.05, 0.4), p(0.3, 0.8)], [0.03, 0.09, 0.07, 0.01], '#ff6a1a', { brilho: 1, ...op }, 8, 5); }
    caveirinha(m, [0, 1.75, 1.15], 0.34, op, 0.3);
  }),
  doce: monta((m) => {
    m.poe(bola(1, 14), '#ff4a8a', [0, 0.8, 0], { e: 0.62, brilho: 0.25, parte: P.rola, junta: [0, 0.8, 0] }); for (let i = 0; i < 3; i++) m.poe(rosca(0.6, 0.09, 18), '#fff4ea', [0, 0.8, 0], { r: [0, i * 1.05, 0], brilho: 0.2, parte: P.rola, junta: [0, 0.8, 0] });
    m.par((l) => { m.poe(cone(1, 1, 8), '#ffd23c', [l * 0.92, 0.8, 0], { e: [0.42, 0.6, 0.16], r: [0, 0, l * 1.57], brilho: 0.25 }); });
  }),
  mini: monta((m) => { // filhote do Rei Pudim
    const c = { parte: P.mola, junta: [0, 0, 0] }; m.poe(tubo(0.62, 0.95, 1.15, 16), '#d79a4a', [0, 0.6, 0], c); m.poe(tubo(0.66, 0.7, 0.24, 16), '#4a120a', [0, 1.22, 0], c); for (let i = 0; i < 7; i++) { const a = i * 0.9; m.poe(bola(1, 7), '#4a120a', [Math.sin(a) * 0.68, 1.0 - 0.15 * Math.sin(i * 3), Math.cos(a) * 0.68], { e: [0.13, 0.28, 0.1], ...c }); }
    m.poe(bola(1, 12), BREU, [0, 0.55, 0.78], { e: [0.5, 0.26, 0.2], ...c }); arcada(m, { y: 0.74, z: 0.25, rx: 0.5, rz: 0.72, n: 8, tam: 0.2, abre: 0.8, op: c }); arcada(m, { y: 0.36, z: 0.28, rx: 0.48, rz: 0.72, n: 7, tam: 0.18, abre: 0.75, baixo: false, op: c }); m.par((l) => olho(m, [l * 0.28, 0.98, 0.62], 0.15, '#ffe14a', c));
    m.poe(bola(1, 10), '#c4122a', [0, 1.5, 0], { e: 0.24, ...c });
  }),
  alma: monta((m) => {
    m.poe(cristal(1), '#7fe8ff', [0, 1.8, 0], { e: [0.75, 1.45, 0.75], brilho: 0.75, parte: P.gira, junta: [0, 0, 0] }); m.poe(cristal(1), '#d6faff', [0, 1.8, 0], { e: [0.42, 0.95, 0.85], r: [0, 0.7, 0], brilho: 1, parte: P.gira, junta: [0, 0, 0] });
    caveirinha(m, [0, 1.85, 0.55], 0.34); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; m.poe(folha(1.0, 0.3, 0.1, 6), '#bff4ff', [Math.sin(a) * 0.75, 0.2, Math.cos(a) * 0.75], { r: [0.3 * Math.cos(a), 0, -0.3 * Math.sin(a)], brilho: 0.6 }); }
  }),
};
export const COR_ALVO = { pinca: '#ff5a2a', ovo: '#ff2a5a', tentaculo: '#22e0b8', pedregulho: '#ff7a1a', doce: '#ff6aa8', mini: '#ffb03a', alma: '#5ad8ff' };
