// Os visitantes raros, que aparecem em qualquer mapa: o Ladrão de Tesouro e o Escorpião Rei.
import { bola, cipo, cone, cristal, massa, noCipo, pano, rosca, tubo, veste, ESCAMA, METAL, OSSO, PANO, PELE } from '../../construtor.js';
import { P } from '../../lote.js';
import { liga } from '../pecas.js';
import { abs, braco, cab, cos, DEITA, mao, membro, mola, olho, PI, roda, sin, sorte } from './partes.js';

// duende dourado: capuz, máscara, orelhas compridas e um saco estourando de tesouro nas costas
function ladrao(m) {
  const o = '#d8a02a', e = '#8a5a14', r = '#4a2470', r2 = '#6e38a4', h = cab(1.22, 0.02);
  m.poe(massa(16, (x, y, z) => [x * 0.3 * (y < 0 ? 1.08 : 1), y * 0.37, z * 0.27]), r, [0, 0.9, 0], { tipo: PANO, pinta: (x, y) => 0.7 + (y - 0.6) * 0.6 }); m.poe(veste([[0.74, 0.28], [0.6, 0.34], [0.42, 0.42]], 8, 0.2, 26, 0.12), r2, [0, 0, 0], { tipo: PANO, ...mola(0, 0.75, 0) });
  m.poe(rosca(0.3, 0.05, 20), '#3a2010', [0, 0.72, 0], { r: DEITA, tipo: PANO }); m.poe(massa(8, (x, y, z) => [x * 0.075, y * 0.065, z * 0.03]), '#ffd24a', [0, 0.72, 0.33], { tipo: METAL, brilho: 0.4 }); m.poe(cipo([[-0.24, 1.18, 0.12], [0, 0.98, 0.3], [0.27, 0.74, 0.22]], [0.035, 0.04, 0.035], 10, 5), '#3a2010', [0, 0, 0], { tipo: PANO });
  m.poe(massa(9, (x, y, z) => [x * 0.09, y * 0.1, z * 0.08]), '#7a4a26', [0.27, 0.62, 0.2], { tipo: PANO, ...mola(0.27, 0.72, 0.2) }); // bolsinha
  // cabeça
  m.poe(massa(17, (x, y, z) => [x * 0.285 * (y < 0 ? 1 + y * 0.28 : 1), y * 0.29, z * 0.27 + (y < 0 && z > 0 ? 0.05 : 0)]), o, [0, 1.5, 0.05], { ...h, brilho: 0.14, pinta: (x, y) => 0.75 + (y - 1.25) * 0.6 });
  m.poe(cipo([[0, 1.55, 0.3], [0, 1.52, 0.44], [0, 1.44, 0.54], [0, 1.4, 0.5]], [0.05, 0.05, 0.036, 0.008], 9, 7), o, [0, 0, 0], { ...h, brilho: 0.12 }); // narigão
  m.poe(massa(14, (x, y, z) => [x * 0.292, y * 0.1, z * 0.19]), '#1a1024', [0, 1.575, 0.15], { ...h, tipo: PANO }); // máscara
  m.poe(cipo([[-0.15, 1.33, 0.31], [-0.02, 1.3, 0.36], [0.16, 1.37, 0.3]], [0.012, 0.03, 0.01], 8, 5), '#3a0a10', [0, 0, 0], h); for (const [x, y, k] of [[-0.08, 1.325, '#fff0d0'], [-0.02, 1.32, '#ffd24a'], [0.05, 1.33, '#fff0d0'], [0.1, 1.345, '#fff0d0']]) m.poe(cone(0.022, 0.05, 4), k, [x, y, 0.35], { r: [PI, 0, 0], ...h, tipo: OSSO });
  m.par((l) => {
    olho(m, [l * 0.12, 1.58, 0.275], 0.068, h, { iris: '#7cff5a', pele: '#1a1024', ira: 0.5, brilha: 1.2, fenda: true });
    m.poe(pano([-1, -0.4, 0.4, 1].map((k) => [0, 0.35, 0.7, 1].map((q) => [l * (0.25 + q * 0.42), 1.52 + q * 0.12 + k * 0.095 * (1 - q) * (1 + q), 0.05 - q * 0.12 + (abs(k) < 0.5 ? -0.045 : 0.015) * (1 - q)]))), o, [0, 0, 0], { ...h, brilho: 0.12 }); m.poe(rosca(0.045, 0.011, 10), '#ffe27a', [l * 0.5, 1.51, -0.02], { ...h, tipo: METAL, brilho: 0.5 });
    const k = membro(m, l, { x: 0.15, H: 0.5, r: [0.11, 0.075, 0.06], cor: o, sombra: e, q: 8 }); m.poe(cipo([[l * 0.16, 0.13, -0.05], [l * 0.17, 0.05, 0.1], [l * 0.18, 0.05, 0.26], [l * 0.18, 0.17, 0.35]], [0.075, 0.09, 0.065, 0.012], 9, 8), r2, [0, 0, 0], { ...k, tipo: PANO }); m.poe(bola(0.032, 6), '#ffe27a', [l * 0.18, 0.18, 0.36], { ...k, brilho: 0.8 }); m.poe(rosca(0.085, 0.026, 10), '#ffd24a', [l * 0.16, 0.16, -0.03], { r: DEITA, ...k, tipo: METAL });
    const M = l > 0 ? [0.36, 1.34, -0.16] : [-0.44, 0.84, 0.34], b = braco(l, 0.27, 1.12); m.poe(cipo([[l * 0.25, 1.12, 0], [l * 0.45, l > 0 ? 1.06 : 0.92, l > 0 ? 0.06 : 0.1], M], [0.085, 0.065, 0.055], 8, 8), r, [0, 0, 0], { ...b, tipo: PANO }); mao(m, M, 0.062, o, e, b, 3);
  });
  // capuz pontudo caindo para o lado
  const c = { ...h, tipo: PANO }; m.poe(massa(18, (x, y, z) => [x * 0.31, y * 0.29, z * 0.3]), r2, [0, 1.62, -0.06], c); m.poe(rosca(0.285, 0.05, 22), r, [0, 1.69, 0.03], { r: [PI / 2 - 0.35, 0, 0], ...c }); m.poe(cipo([[0, 1.82, -0.06], [0.05, 2.02, -0.14], [0.2, 2.12, -0.26], [0.34, 2.0, -0.34]], [0.24, 0.15, 0.08, 0.012], 12, 10), r2, [0, 0, 0], { tipo: PANO, ...mola(0, 1.8, -0.08) }); m.poe(bola(0.055, 8), '#ffe27a', [0.35, 1.97, -0.35], { brilho: 0.7, tipo: METAL, ...mola(0, 1.8, -0.08) });
  const f = braco(-1, 0.27, 1.12); m.poe(cipo([[-0.44, 0.86, 0.38], [-0.45, 0.92, 0.56], [-0.42, 1.04, 0.76]], [0.03, 0.045, 0.003], 6, 4), '#dfe6f4', [0, 0, 0], { ...f, tipo: METAL }); m.poe(rosca(0.04, 0.014, 8), '#ffd24a', [-0.44, 0.87, 0.42], { ...f, tipo: METAL }); // faquinha
  // saco: remendado, amarrado e transbordando
  const s = { ...mola(0.05, 1.25, -0.3), tipo: PANO }; m.poe(massa(22, (x, y, z) => { const a = Math.atan2(x, z), k = 1 + 0.05 * sin(a * 6 + y * 3) + 0.03 * sin(y * 9), t = y > 0.45 ? 1 - (y - 0.45) * 0.85 : 1; return [x * 0.52 * k * t, y * 0.55, z * 0.47 * k * t]; }), '#8a5a30', [0.02, 0.98, -0.6], { ...s, pinta: (x, y) => 0.68 + (y - 0.45) * 0.42 });
  m.poe(veste([[1.78, 0.25], [1.62, 0.15], [1.5, 0.17], [1.38, 0.3]], 8, 0.1, 22), '#a06c3a', [0.02, 0, -0.55], s); m.poe(rosca(0.16, 0.036, 14), '#ff3f92', [0.02, 1.58, -0.55], { r: DEITA, ...s }); m.poe(pano([-0.09, 0.09].map((x) => [0, 1, 2].map((i) => [0.32 + x + i * 0.03, 1.1 - i * 0.12, -0.99 + i * 0.03 + abs(x) * 0.2]))), '#5a8ac0', [0, 0, 0], s);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, q = sorte(i) * 0.17; m.poe(tubo(0.07, 0.07, 0.02, 10), i % 3 ? '#ffd23c' : '#ffb01c', [0.02 + sin(a) * q, 1.72 + sorte(i + 7) * 0.12, -0.55 + cos(a) * q], { r: [a, 0, a * 1.7], ...s, tipo: METAL, brilho: 0.5 }); }
  for (const [x, y, z, k, t] of [[0.12, 1.86, -0.5, '#ff4a7a', 0.09], [-0.12, 1.84, -0.6, '#5cf0ff', 0.08], [0.02, 1.9, -0.66, '#9aff6a', 0.075]]) m.poe(cristal(t), k, [x, y, z], { r: [x * 4, y, z], brilho: 1.1, ...s, tipo: PELE }); m.poe(cipo([[-0.18, 1.78, -0.42], [-0.3, 1.62, -0.38], [-0.32, 1.4, -0.36], [-0.24, 1.3, -0.33]], [0.02, 0.028, 0.028, 0.02], 10, 5), '#fff4e4', [0, 0, 0], { ...s, brilho: 0.35, tipo: PELE, pinta: (x, y) => (sin(y * 90) > 0 ? 1 : 0.6) }); // colar de pérolas
}

// escorpião gigante: placas que se encaixam, pinças com dente de serra, cauda com veneno aceso e a coroa
function escorpiao(m) {
  const c = '#9a4a1a', e = '#4a2010', d = '#d0802a', v = '#9aff3c', h = cab(0.6, 0.4), placa = (l, a, f, q = 14) => massa(q, (x, y, z) => [x * l * (1 + 0.04 * sin(z * 6)), y * a * (y < 0 ? 0.7 : 1), z * f]); m.de(ESCAMA);
  m.poe(placa(0.5, 0.32, 0.44, 18), c, [0, 0.54, 0.22], { pinta: (x, y) => 0.6 + (y - 0.3) * 1.1 }); for (let i = 0; i < 4; i++) m.poe(placa(0.46 - i * 0.055, 0.3 - i * 0.03, 0.2), i % 2 ? c : d, [0, 0.55, -0.12 - i * 0.24], { r: [0.16, 0, 0], pinta: (x, y) => 0.55 + (y - 0.3) * 1.2 }); for (let i = 0; i < 4; i++) for (const l of [-1, 0, 1]) m.poe(cone(0.05, 0.17, 5), e, [l * 0.22, 0.84 - i * 0.03 - abs(l) * 0.06, -0.18 - i * 0.24], { r: [-0.7, 0, -l * 0.35], tipo: OSSO });
  m.poe(placa(0.31, 0.21, 0.26, 14), d, [0, 0.64, 0.58], { ...h, pinta: (x, y) => 0.6 + (y - 0.45) * 1.4 }); m.poe(massa(9, (x, y, z) => [x * 0.16, y * 0.08, z * 0.08]), '#1c0a06', [0, 0.5, 0.78], h);
  const cauda = [[0, 0.55, -0.95], [0, 0.95, -1.35], [0, 1.6, -1.42], [0, 2.2, -1.1], [0, 2.5, -0.55], [0, 2.42, -0.05]], j = { parte: P.mola, junta: [0, 0.55, -0.95] };
  for (let i = 0; i < 9; i++) { const t = i / 8.4, p = noCipo(cauda, t), r = 0.25 - i * 0.013; m.poe(massa(12, (x, y, z) => [x * r * 1.08, y * r, z * r * 1.05]), i % 2 ? d : c, p, { ...j, pinta: (x, y, z) => (hypotYZ(y - p[1], z - p[2]) > r * 0.6 ? 1 : 0.8) }); m.poe(rosca(r * 0.92, 0.026, 12), e, noCipo(cauda, Math.min(1, t + 0.055)), { r: [1.0 - t * 2.6, 0, 0], ...j }); m.poe(cone(0.055, 0.2, 5), e, [p[0], p[1] + r * (1 - t * 0.2), p[2] - r * (0.8 - t * 0.5)], { r: [-0.9 + t * 1.3, 0, 0], ...j, tipo: OSSO }); }
  m.poe(massa(14, (x, y, z) => [x * 0.27, y * 0.27, z * 0.31]), d, [0, 2.34, 0.08], j); m.par((l) => m.poe(massa(9, (x, y, z) => [x * 0.1, y * 0.15, z * 0.17]), v, [l * 0.2, 2.35, 0.1], { brilho: 1.1, ...j, tipo: PELE })); m.poe(cipo([[0, 2.32, 0.3], [0, 2.2, 0.56], [0, 1.9, 0.62]], [0.12, 0.07, 0.008], 10, 8), '#1c0c06', [0, 0, 0], { ...j, tipo: OSSO }); m.poe(bola(0.055, 7), v, [0, 1.84, 0.63], { e: [0.8, 1.4, 0.8], brilho: 1.8, ...j, tipo: PELE });
  m.par((l) => {
    for (let i = 0; i < 4; i++) { const z = 0.34 - i * 0.28, o = { parte: P.pata, junta: [l * 0.35, 0.5, z] }, a = [l * 0.72, 0.86, z + 0.14 - i * 0.12], b = [l * 1.0, 0.5, z + 0.24 - i * 0.17], q = [l * 1.16, 0.02, z + 0.26 - i * 0.2]; m.poe(cipo([[l * 0.35, 0.5, z], [l * 0.55, 0.72, z + 0.06], a], [0.075, 0.085, 0.06], 6, 7), c, [0, 0, 0], o); liga(m, a, b, 0.06, 0.045, d, o, 6); liga(m, b, q, 0.045, 0.008, e, o, 6); m.poe(bola(0.068, 7), e, a, o); }
    const b = braco(l, 0.36, 0.55, 0.4), G = [l * 0.88, 0.68, 1.12]; m.poe(cipo([[l * 0.34, 0.52, 0.45], [l * 0.72, 0.72, 0.52], [l * 0.95, 0.74, 0.76], G], [0.1, 0.115, 0.095, 0.1], 10, 9), c, [0, 0, 0], b); m.poe(massa(13, (x, y, z) => [x * 0.23, y * 0.17, z * 0.29]), d, G, { ...b, pinta: (x, y) => 0.6 + (y - 0.5) * 1.5 });
    for (const q of [-1, 1]) { m.poe(cipo([[G[0] + q * 0.09, 0.68, 1.26], [G[0] + q * 0.27, 0.69, 1.5], [G[0] + q * 0.05, 0.67, 1.86]], [0.13, 0.1, 0.008], 10, 8), q > 0 ? d : c, [0, 0, 0], b); for (let i = 0; i < 4; i++) m.poe(cone(0.03, 0.08, 4), '#f0dcb0', [G[0] + q * (0.17 - i * 0.03 - (i === 0 ? 0.03 : 0)), 0.68, 1.4 + i * 0.1], { r: [0, 0, q * PI / 2], ...b, tipo: OSSO }); }
    for (const [x, y, z, t] of [[0.09, 0.8, 0.74, 0.062], [0.2, 0.73, 0.73, 0.045], [0.16, 0.84, 0.66, 0.036]]) m.poe(bola(t, 8), '#ff3f2a', [l * x, y, z], { brilho: 1.5, ...h, tipo: PELE }); m.poe(cipo([[l * 0.09, 0.52, 0.76], [l * 0.13, 0.44, 0.9], [l * 0.04, 0.38, 0.98]], [0.05, 0.04, 0.006], 6, 6), '#1c0c06', [0, 0, 0], { ...h, tipo: OSSO });
  });
  const k = { ...h, tipo: METAL }; m.poe(tubo(0.165, 0.185, 0.09, 16), '#ffc93c', [0, 0.92, 0.5], { brilho: 0.35, ...k }); roda(7, (x, z, i) => { m.poe(cone(0.042, 0.19, 5), '#ffc93c', [x * 0.155, 1.05, 0.5 + z * 0.155], { r: [z * 0.18, 0, -x * 0.18], brilho: 0.4, ...k }); m.poe(bola(0.022, 6), i % 2 ? '#5cf0ff' : '#ff4a6a', [x * 0.165, 1.155, 0.5 + z * 0.165], { brilho: 1.1, ...h, tipo: PELE }); }); m.poe(cristal(0.06), '#ff2f4c', [0, 0.93, 0.68], { brilho: 1.3, ...h, tipo: PELE });
}
const hypotYZ = Math.hypot;

export const RAROS = { ladrao, escorpiao };
export const CABECA_RAROS = { ladrao: [1.58, 0.02, 0.31], escorpiao: [0.82, 0.5, 0.26] };
