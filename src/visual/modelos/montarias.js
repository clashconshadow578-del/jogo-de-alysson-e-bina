// O corpo das montarias. A chave é o id em conteudo/montarias.js. Todas olham para +z e têm as costas na altura SELA.
// Só existe uma na tela por vez: aqui dá para caprichar no detalhe.
import { Modelo, bola, capuz, cone, cipo, cristal, folha, massa, noCipo, pano, rosca, tubo, ESCAMA, METAL, OSSO, PANO, PELE, PELO } from '../construtor.js';
import { P } from '../lote.js';
import { cab, chifre, dentes, mola, olho, roda, sorte, sin, cos, PI, abs, max, min, hypot } from './monstros/partes.js';

// quanto a Prilili sobe para sentar em cada uma, e onde (para a frente é positivo)
export const SELA = { caramelo: [0.42, -0.06], capivara: [0.5, -0.05], jabuti: [0.52, -0.05], javali: [0.55, -0.12], onca: [0.52, -0.08], mula: [0.72, -0.05], boitata: [0.5, 0], estrela: [0.74, -0.08], leao: [0.62, -0.16] };

// perna de quem anda de quatro: frente e trás do lado contrário andam juntas. r = quadril, coxa, joelho e tornozelo
function pata4(m, l, z, { x, H, r: [a, b, c, d], cor, sombra = cor, tipo = PELO, frente = z > 0, q = 12 }) {
  const f = (l < 0) === frente, p = { parte: f ? P.pernaE : P.pernaD, junta: [l * x, H, z], tipo }, k = { parte: f ? P.canelaE : P.canelaD, junta: [l * x, H / 2, z], tipo }, dz = frente ? 0.02 : -0.05;
  m.poe(massa(q + 4, (u, v, w) => [u * a * 0.8, v * a * 1.35, w * a * (frente ? 1.05 : 1.35)]), cor, [l * x * 0.86, H * 0.98, z], p);
  m.poe(cipo([[l * x, H * 0.98, z], [l * x * 1.04, H * 0.72, z + (frente ? 0.03 : 0.06)], [l * x, H * 0.48, z + dz * -0.4]], [b * 1.1, b, c], 9, q), cor, [0, 0, 0], p);
  m.poe(bola(c * 1.08, q), sombra, [l * x, H * 0.5, z], k);
  m.poe(cipo([[l * x, H * 0.52, z], [l * x, H * 0.3, z + dz * (frente ? -1 : 1.2)], [l * x, 0.07, z + dz * 0.2]], [c, d * 1.05, d], 9, q), cor, [0, 0, 0], k); return k;
}
const patinha = (m, l, x, z, t, cor, k, garra = null, dedos = 4) => { // pé fofo, com dedos
  m.poe(massa(12, (u, v, w) => [u * t, max(-0.4, v) * t * 0.6, w * t * 1.25]), cor, [l * x, t * 0.42, z + t * 0.35], k);
  for (let i = 0; i < dedos; i++) { const d = (i - (dedos - 1) / 2) / max(1, dedos - 1) * 2; m.poe(bola(t * 0.34, 8), cor, [l * x + d * t * 0.72, t * 0.3, z + t * (1.5 - abs(d) * 0.3)], { e: [0.9, 0.85, 1.15], ...k }); if (garra) m.poe(cone(t * 0.1, t * 0.42, 5), garra, [l * x + d * t * 0.74, t * 0.2, z + t * (1.95 - abs(d) * 0.3)], { r: [1.8, 0, 0], ...k, tipo: OSSO }); }
};
const cascoPe = (m, l, x, z, t, cor, k, brilho = 0) => { m.poe(tubo(t * 0.82, t * 1.1, t * 1.3, 12), cor, [l * x, t * 0.65, z + t * 0.12], { r: [-0.16, 0, 0], ...k, tipo: OSSO, brilho }); };
// manta e cilha: y = altura das costas, larg = meia largura do corpo
function manta(m, y, larg, z0, z1, cor, barra, desce = 0.3, z = -0.06) {
  const L = [-1, -0.75, -0.45, 0, 0.45, 0.75, 1], linha = (w, f = 1) => L.map((u) => { const a = u * 1.45; return [sin(a) * (larg + 0.025) * f, y + 0.02 - (1 - cos(a)) * (larg * 0.95 + desce * 0.35) - max(0, abs(u) - 0.7) * desce, w + z]; });
  m.poe(pano([z0, z0 * 0.5, 0, z1 * 0.5, z1].map((w) => linha(w))), cor, [0, 0, 0], { tipo: PANO }); for (const w of [z0, z1]) m.poe(cipo(linha(w, 1.02), [0.022, 0.026, 0.022], 22, 6), barra, [0, 0, 0], { tipo: PANO });
  m.par((l) => { const [a, b] = [linha(z0).at(l < 0 ? 0 : -1), linha(z1).at(l < 0 ? 0 : -1)]; m.poe(cipo([a, [a[0], a[1], z], b], [0.026, 0.026], 8, 6), barra, [0, 0, 0], { tipo: PANO }); for (let i = 0; i < 6; i++) { const t = i / 5; m.poe(cone(0.02, 0.09, 5), barra, [a[0], a[1] - 0.06, a[2] + (b[2] - a[2]) * t], { r: [PI, 0, 0], tipo: PANO }); } }); // franja
}
const rabo = (z, y) => mola(0, y, z);

const novo = (fn) => () => { const m = new Modelo(PELO); fn(m); return m.geo(); };

function caramelo(m) {
  const c = '#cf7f30', claro = '#f2c98c', esc = '#7a3f18', h = cab(0.92, 0.5);
  m.poe(massa(34, (x, y, z) => { const p = z > 0 ? 1 : 0.86 - (1 + z) * 0.02; return [x * 0.29 * p * (1 - max(0, -y) * 0.12), y * (0.3 * p) + max(0, z) * -0.02 + (y < 0 && z < 0 ? -y * 0.09 * -z : 0), z * 0.66]; }), c, [0, 0.72, 0], { pinta: (x, y, z) => (y < 0.56 ? 1.45 : 1) * (0.92 + 0.1 * sin(z * 9 + x * 4)) });
  m.poe(massa(16, (x, y, z) => [x * 0.24, y * 0.28, z * 0.2]), claro, [0, 0.64, 0.5]); for (let i = 0; i < 12; i++) m.poe(cone(0.045, 0.17, 5), i % 3 ? claro : c, [(sorte(i) - 0.5) * 0.3, 0.52 + sorte(i + 9) * 0.26, 0.64], { r: [2.5, (sorte(i + 3) - 0.5), (sorte(i) - 0.5) * 0.8] }); // peito peludo
  m.par((l) => { for (const [z, x] of [[0.42, 0.18], [-0.44, 0.19]]) { const k = pata4(m, l, z, { x, H: 0.62, r: [0.17, 0.1, 0.066, 0.052], cor: c }); patinha(m, l, x, z, 0.075, z > 0 ? claro : c, k, '#3a2418'); } });
  m.poe(cipo([[0, 0.78, 0.5], [0, 0.94, 0.66], [0, 1.1, 0.76]], [0.2, 0.17, 0.165], 10, 16), c, [0, 0, 0]);
  // cabeça: focinho comprido, orelha em pé de um lado e caída do outro, língua de fora
  m.poe(massa(24, (x, y, z) => [x * 0.215 * (1 - max(0, z) * 0.18), y * 0.2, z * 0.23]), c, [0, 1.2, 0.8], h); m.poe(massa(20, (x, y, z) => [x * 0.115 * (1 - max(0, z) * 0.15), y * 0.092 - max(0, z) * 0.012, z * 0.2]), claro, [0, 1.12, 1.03], h);
  m.poe(massa(12, (x, y, z) => [x * 0.056, y * 0.042, z * 0.04]), '#1a0f12', [0, 1.17, 1.215], { ...h, tipo: PELE }); m.poe(cipo([[-0.1, 1.09, 1.0], [-0.06, 1.055, 1.13], [0, 1.075, 1.19], [0.06, 1.055, 1.13], [0.1, 1.09, 1.0]], [0.012, 0.014, 0.012], 14, 5), '#4a1c1c', [0, 0, 0], h);
  m.poe(massa(12, (x, y, z) => [x * 0.05, y * 0.02 - z * z * 0.05, z * 0.1]), '#ff6f8e', [0.03, 1.03, 1.17], { r: [0.5, 0, 0], ...h, tipo: PELE });
  m.par((l) => { olho(m, [l * 0.105, 1.24, 0.975], 0.04, h, { iris: '#7a3c12', brilha: 0.15, branco: '#fff4e4', ira: -0.25, pele: null }); m.poe(massa(9, (x, y, z) => [x * 0.05, y * 0.022, z * 0.02]), claro, [l * 0.1, 1.315, 0.97], { r: [0, 0, l * -0.25], ...h }); });
  m.poe(folha(0.27, 0.17, 0.05, 10), esc, [-0.13, 1.34, 0.74], { r: [-0.15, 0.2, 0.35], ...h }); m.poe(folha(0.18, 0.1, 0.03, 8), '#e8a08a', [-0.13, 1.36, 0.765], { r: [-0.12, 0.2, 0.35], ...h, tipo: PELE });
  m.poe(cipo([[0.13, 1.35, 0.75], [0.22, 1.43, 0.78], [0.3, 1.34, 0.83], [0.31, 1.22, 0.85]], [0.07, 0.085, 0.07, 0.02], 12, 10), esc, [0, 0, 0], { ...h, parte: P.mola, junta: [0.13, 1.35, 0.75] });
  m.poe(massa(10, (x, y, z) => [x * 0.1, y * 0.03, z * 0.12]), esc, [0, 0.99, -0.42]); // mancha
  m.poe(cipo([[0, 0.86, -0.6], [0.02, 1.0, -0.78], [0.0, 1.24, -0.84], [-0.02, 1.4, -0.7]], [0.06, 0.085, 0.09, 0.012], 18, 12), c, [0, 0, 0], { ...rabo(-0.6, 0.86), pinta: (x, y) => (y > 1.2 ? 1.5 : 1) });
  m.poe(rosca(0.19, 0.032, 26), '#c81e3a', [0, 0.95, 0.66], { r: [PI / 2 - 0.62, 0, 0], tipo: PANO }); m.poe(tubo(0.058, 0.058, 0.016, 14), '#ffd24a', [0, 0.8, 0.84], { r: [1.2, 0, 0], tipo: METAL }); // coleira
  manta(m, 1.0, 0.27, -0.24, 0.22, '#c2264a', '#ffd24a', 0.22);
}

function capivara(m) {
  const c = '#9a6534', esc = '#5f3a1c', h = cab(0.98, 0.5);
  m.poe(massa(36, (x, y, z) => { const g = z < 0 ? 1.05 : 0.95; return [x * 0.4 * g * (1 - max(0, -y) * 0.1), y * 0.39 * g, z * 0.76]; }), c, [0, 0.72, -0.05], { pinta: (x, y, z) => 0.86 + 0.24 * abs(sin(z * 17 + y * 6 + x * 9)) * (y > 0.6 ? 1 : 0.6) });
  m.par((l) => { for (const [z, x] of [[0.42, 0.25], [-0.5, 0.27]]) { const k = pata4(m, l, z, { x, H: 0.52, r: [0.2, 0.12, 0.085, 0.066], cor: c, sombra: esc }); patinha(m, l, x, z, 0.09, esc, k, '#2a1a12', 3); } });
  m.poe(cipo([[0, 0.86, 0.45], [0, 1.0, 0.66], [0, 1.1, 0.8]], [0.3, 0.26, 0.21], 9, 18), c);
  m.poe(massa(28, (x, y, z) => [x * (0.215 - max(0, z) * 0.02), y * (0.2 - max(0, z) * 0.012), z * 0.34]), c, [0, 1.16, 0.9], h); m.poe(massa(18, (x, y, z) => [x * 0.185, y * 0.165, z * 0.1]), esc, [0, 1.13, 1.18], h); // cara quadrada e comprida
  m.par((l) => {
    m.poe(massa(8, (x, y, z) => [x * 0.028, y * 0.02, z * 0.02]), '#1c100a', [l * 0.065, 1.185, 1.272], { ...h, tipo: PELE }); // narina
    m.poe(massa(12, (x, y, z) => [x * 0.026, y * 0.034, z * 0.04]), '#120a08', [l * 0.193, 1.235, 0.92], { ...h, tipo: PELE }); m.poe(bola(0.01, 6), '#ffffff', [l * 0.216, 1.248, 0.935], { brilho: 0.7, ...h }); m.poe(capuz(0.05, 10, 1.4), c, [l * 0.186, 1.24, 0.92], { r: [0.1, 0, l * -1.1], ...h }); // olho de quem está em paz
    m.poe(folha(0.12, 0.13, 0.045, 10), esc, [l * 0.15, 1.31, 0.7], { r: [-0.3, l * 0.5, l * -0.45], ...h }); for (let i = 0; i < 4; i++) m.poe(cipo([[l * 0.14, 1.1, 1.2], [l * 0.25, 1.09 - i * 0.02, 1.22], [l * 0.33, 1.06 - i * 0.035, 1.16]], [0.005, 0.004, 0.002], 5, 3), '#e8d8c0', [0, 0, 0], h);
  });
  m.poe(cipo([[-0.09, 1.045, 1.24], [0, 1.03, 1.28], [0.09, 1.045, 1.24]], [0.008, 0.01, 0.008], 8, 5), '#2a160c', [0, 0, 0], h);
  for (let i = 0; i < 46; i++) { const a = (sorte(i) - 0.5) * 2.1, z = -0.72 + sorte(i + 50) * 1.05; m.poe(cone(0.014, 0.13, 4), i % 3 ? c : esc, [sin(a) * 0.39 * (1 - abs(z + 0.1) * 0.25), 0.72 + cos(a) * 0.385, z], { r: [-1.15, 0, -a * 0.8] }); } // pelo duro
  // a laranja na cabeça, com folhinha, e a toalha de spa
  m.poe(massa(20, (x, y, z) => [x * 0.125, y * 0.118 - max(0, y - 0.86) * 0.12, z * 0.125]), '#ff8c1a', [0, 1.46, 0.78], { ...h, tipo: PELE, pinta: (x, y, z) => 0.94 + 0.1 * sin(x * 90) * sin(z * 90 + y * 60) }); m.poe(tubo(0.01, 0.014, 0.04, 6), '#5a7a2a', [0, 1.585, 0.78], h); m.poe(folha(0.13, 0.08, 0.015, 8), '#4fae3a', [0.01, 1.58, 0.78], { r: [-0.5, 0.4, -1.1], ...h });
  manta(m, 1.1, 0.385, -0.3, 0.2, '#f4f0e6', '#4fb8c8', 0.24, -0.08); m.poe(cipo([[-0.22, 1.13, 0.3], [0, 1.2, 0.3], [0.22, 1.13, 0.3]], [0.055, 0.062, 0.055], 12, 10), '#4fb8c8', [0, 0, 0], { tipo: PANO });
  m.poe(massa(8, (x, y, z) => [x * 0.05, y * 0.05, z * 0.05]), esc, [0, 0.82, -0.82]);
}

function jabuti(m) {
  const pele = '#7d8a4c', esc = '#4d5a30', h = cab(0.6, 0.6), casco = '#6a4a22', borda = '#c89438'; m.de(ESCAMA);
  m.poe(massa(30, (x, y, z) => [x * 0.56, y * (y > 0 ? 0.56 : 0.2), z * 0.66]), casco, [0, 0.5, -0.05], { tipo: OSSO }); m.poe(rosca(0.56, 0.075, 40), borda, [0, 0.47, -0.05], { r: [PI / 2, 0, 0], e: [1, 1.18, 1], tipo: OSSO, pinta: (x, y, z) => 0.7 + 0.42 * abs(sin(Math.atan2(x, z) * 11)) });
  // placas do casco: cada uma sobe em degraus, com o miolo dourado
  const placa = (a, d, t) => { const y = cos(d) * 0.56, R = sin(d), x = sin(a) * R * 0.56, z = cos(a) * R * 0.66, op = { r: [d * 0.96, a, 0], tipo: OSSO }; [[t, casco, 0], [t * 0.76, '#8a6028', 0.028], [t * 0.48, borda, 0.05], [t * 0.2, '#ffe08a', 0.064]].forEach(([r, c, s], k) => m.poe(tubo(r * 0.82, r, 0.05, 6), c, [x + sin(a) * R * s, 0.5 + y + cos(d) * s, -0.05 + z + cos(a) * R * s], { ...op, brilho: k === 3 ? 0.35 : 0 })); };
  placa(0, 0.001, 0.2); roda(6, (s, c, i, a) => placa(a + 0.52, 0.62, 0.19)); roda(11, (s, c, i, a) => placa(a, 1.12, 0.155));
  m.poe(massa(20, (x, y, z) => [x * 0.5, y * 0.12, z * 0.6]), '#c8b070', [0, 0.34, -0.05], { tipo: OSSO });
  m.par((l) => { for (const [z, x] of [[0.38, 0.38], [-0.46, 0.36]]) { const k = pata4(m, l, z, { x, H: 0.44, r: [0.15, 0.13, 0.115, 0.12], cor: pele, sombra: esc, tipo: ESCAMA }); m.poe(tubo(0.115, 0.14, 0.1, 14), pele, [l * x, 0.05, z], k); for (let i = 0; i < 4; i++) m.poe(cone(0.03, 0.075, 6), '#e8dcb0', [l * x + (i - 1.5) * 0.058, 0.035, z + 0.13], { r: [1.7, 0, 0], ...k, tipo: OSSO }); } });
  m.poe(cipo([[0, 0.5, 0.42], [0, 0.58, 0.66], [0, 0.78, 0.84], [0, 0.94, 0.9]], [0.17, 0.13, 0.115, 0.12], 16, 14), pele, [0, 0, 0], { ...h, pinta: (x, y, z) => 0.78 + 0.3 * abs(sin(y * 38 + z * 20)) }); // pescoço enrugado
  m.poe(massa(24, (x, y, z) => [x * 0.17, y * 0.145, z * 0.215]), pele, [0, 1.0, 0.98], h); m.poe(cone(0.075, 0.12, 8), '#d8c48a', [0, 0.985, 1.18], { r: [2.0, 0, 0], e: [1, 1, 0.7], ...h, tipo: OSSO }); m.poe(cipo([[-0.13, 0.95, 1.02], [0, 0.925, 1.17], [0.13, 0.95, 1.02]], [0.009, 0.012, 0.009], 12, 5), '#2c2a14', [0, 0, 0], h);
  m.par((l) => { olho(m, [l * 0.12, 1.05, 1.06], 0.045, h, { iris: '#c8781e', brilha: 0.3, pele: esc, ira: 0.15 }); m.poe(massa(10, (x, y, z) => [x * 0.075, y * 0.028, z * 0.03]), '#e8e4d8', [l * 0.115, 1.13, 1.075], { r: [0, 0, l * -0.3], ...h, tipo: PELO }); }); // sobrancelha de velho
  for (let i = 0; i < 9; i++) m.poe(cone(0.026, 0.2 + sorte(i) * 0.1, 5), '#e8e4d8', [(i - 4) * 0.024, 0.8 - abs(i - 4) * -0.008, 1.03], { r: [2.95, 0, (i - 4) * 0.06], ...h, tipo: PELO }); // barbicha
  m.poe(cone(0.05, 0.22, 7), pele, [0, 0.36, -0.76], { r: [-1.9, 0, 0], ...rabo(-0.7, 0.36) });
  m.poe(massa(20, (x, y, z) => [x * 0.24 * (1 - abs(y) * 0.1), y * 0.055 + (1 - x * x - z * z) * 0.012, z * 0.22]), '#b8243c', [0, 1.13, -0.05], { tipo: PANO }); m.poe(rosca(0.215, 0.018, 26), '#ffd24a', [0, 1.13, -0.05], { r: [PI / 2, 0, 0], tipo: PANO }); // almofada
  m.poe(tubo(0.014, 0.018, 0.95, 7), '#7a5a3a', [0.3, 1.18, -0.45], { r: [-0.16, 0, -0.1], tipo: OSSO }); m.poe(pano([0, 1, 2, 3, 4].map((i) => [0, 1, 2].map((k) => [0.35 + i * 0.09, 1.62 - k * 0.11 - i * 0.012, -0.53 - sin(i * 1.4) * 0.05]))), '#ff7ab8', [0, 0, 0], { tipo: PANO, ...mola(0.35, 1.5, -0.53) }); // bandeirinha
}

function javali(m) {
  const c = '#4d3630', esc = '#241a1c', claro = '#8a6a58', h = cab(0.86, 0.52);
  m.poe(massa(36, (x, y, z) => { const g = z > 0 ? 1.12 : 0.88 + z * 0.06; return [x * 0.37 * g, y * 0.4 * g + max(0, z) * 0.07, z * 0.74]; }), c, [0, 0.78, -0.06], { pinta: (x, y, z) => 0.74 + 0.42 * abs(sin(z * 21 + y * 8)) });
  m.par((l) => { for (const [z, x] of [[0.42, 0.22], [-0.5, 0.22]]) { const k = pata4(m, l, z, { x, H: 0.6, r: [0.21, 0.12, 0.075, 0.056], cor: c, sombra: esc }); cascoPe(m, l, x, z, 0.075, '#1a1416', k); } });
  m.poe(massa(28, (x, y, z) => [x * (0.27 - max(0, z) * 0.13), y * (0.26 - max(0, z) * 0.11), z * 0.44 - 0]), c, [0, 0.92, 0.78], { r: [0.22, 0, 0], ...h }); m.poe(tubo(0.115, 0.125, 0.07, 18), '#b8746c', [0, 0.815, 1.235], { r: [PI / 2 + 0.2, 0, 0], ...h, tipo: PELE }); // focinho de tomada
  m.par((l) => {
    m.poe(massa(8, (x, y, z) => [x * 0.026, y * 0.038, z * 0.02]), '#3a1418', [l * 0.045, 0.82, 1.275], { ...h, tipo: PELE }); olho(m, [l * 0.155, 1.03, 0.98], 0.042, h, { iris: '#ff4a1e', brilha: 1.1, pele: esc, ira: 0.75, branco: '#f0d8b0' });
    chifre(m, [[l * 0.1, 0.74, 1.12], [l * 0.23, 0.72, 1.2], [l * 0.29, 0.86, 1.25], [l * 0.24, 1.02, 1.24]], 0.052, '#f4ead0', h, 10); chifre(m, [[l * 0.09, 0.73, 1.05], [l * 0.18, 0.7, 1.08], [l * 0.2, 0.8, 1.1]], 0.032, '#e4d4b0', h, 8); // presas
    m.poe(rosca(0.045, 0.014, 12), '#d8a83a', [l * 0.255, 0.8, 1.235], { r: [1.2, 0, 0.4], ...h, tipo: METAL }); m.poe(folha(0.24, 0.17, 0.05, 10), esc, [l * 0.19, 1.12, 0.62], { r: [-0.5, l * 0.4, l * -0.7], ...h });
    // ombreira de ferro com cravos
    m.poe(massa(18, (x, y, z) => [x * 0.1, y * 0.24, z * 0.24]), '#8d8a94', [l * 0.36, 0.92, 0.36], { r: [0, l * 0.12, l * 0.35], tipo: METAL }); m.poe(rosca(0.2, 0.02, 22), '#c89a3a', [l * 0.4, 0.92, 0.36], { r: [0, PI / 2 + l * 0.12, 0], e: [1, 1.12, 1], tipo: METAL }); for (const [dy, dz] of [[0.09, 0.08], [-0.06, 0.1], [0.02, -0.1]]) m.poe(cone(0.035, 0.16, 7), '#c8c4cc', [l * 0.47, 0.93 + dy, 0.36 + dz], { r: [0, 0, l * -1.4], tipo: METAL });
  });
  for (let i = 0; i < 44; i++) { const t = i / 43, z = 0.72 - t * 1.35, alt = 0.34 * (1 - t * 0.55), l = (i % 3 - 1) * 0.055; if (z < 0.2 && z > -0.36) continue; m.poe(cone(0.032, alt, 5), i % 4 ? esc : '#a83a2a', [l, 1.2 + sin(t * 2.2 + 0.5) * 0.06 - t * 0.14, z], { r: [-0.65 - sorte(i) * 0.4, 0, l * -4] }); } // crina de arame
  dentes(m, 6, 0.09, 0.74, 1.13, 0.05, h); m.poe(cipo([[-0.1, 0.745, 1.05], [0, 0.72, 1.17], [0.1, 0.745, 1.05]], [0.014, 0.016, 0.014], 10, 5), '#1a0c0e', [0, 0, 0], h); m.poe(massa(9, (x, y, z) => [x * 0.17, y * 0.12, z * 0.1]), claro, [0, 0.62, 0.62]);
  m.poe(cipo([[0, 0.96, -0.72], [0.08, 1.06, -0.86], [-0.02, 1.12, -0.92], [-0.06, 1.0, -0.94], [0.03, 0.94, -1.02]], [0.034, 0.028, 0.022, 0.018, 0.012], 22, 8), c, [0, 0, 0], rabo(-0.72, 0.96)); m.poe(folha(0.17, 0.1, 0.06, 8), esc, [0.03, 0.96, -1.0], { r: [-2.4, 0, 0], ...rabo(-0.72, 0.96) });
  manta(m, 1.16, 0.335, -0.28, 0.2, '#6a1f24', '#c89a3a', 0.24, -0.1);
}

// rosetas da onça: anéis tortos, um por célula
const roseta = (x, y, z) => {
  const t = 0.155, i = Math.floor(x / t), j = Math.floor(y / t), k = Math.floor(z / t); let d = 9, dono = 0;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const n = (i + a) * 7.3 + (j + b) * 13.7 + (k + c) * 3.1, cx = (i + a + 0.25 + sorte(n) * 0.5) * t, cy = (j + b + 0.25 + sorte(n + 5) * 0.5) * t, cz = (k + c + 0.25 + sorte(n + 9) * 0.5) * t, q = hypot(x - cx, y - cy, z - cz); if (q < d) { d = q; dono = n + Math.atan2(y - cy + x - cx, z - cz); } }
  if (d < 0.02) return 0.3; if (d > 0.036 && d < 0.062 && sin(dono * 3) > -0.75) return 0.12; return d < 0.036 ? 0.78 : 1;
};
function onca(m) {
  const c = '#e09a34', claro = '#fff0d8', preto = '#1a1014', h = cab(1.02, 0.6);
  m.poe(massa(78, (x, y, z) => { const g = z > 0 ? 1.02 : 0.94; return [x * 0.28 * g, y * 0.29 * g + (z < 0 ? 0.02 : 0) - abs(z) * 0.02, z * 0.8]; }), c, [0, 0.82, -0.04], { pinta: (x, y, z) => (y < 0.64 ? 1.35 : roseta(x, y, z)) });
  m.par((l) => { for (const [z, x] of [[0.48, 0.17], [-0.54, 0.18]]) {
    const k = pata4(m, l, z, { x, H: 0.7, r: [0.19, 0.115, 0.08, 0.066], cor: c, q: 14 }); patinha(m, l, x, z, 0.095, claro, k, '#f4ecd8');
    m.poe(massa(44, (u, v, w) => [u * 0.155, v * 0.26, w * (z > 0 ? 0.2 : 0.26)]), c, [l * x * 0.98, 0.72, z], { parte: k.parte === P.canelaE ? P.pernaE : P.pernaD, junta: [l * x, 0.7, z], pinta: roseta }); for (let i = 0; i < 9; i++) m.poe(massa(6, (u, v, w) => [u * 0.02, v * 0.026, w * 0.026]), preto, [l * (x + 0.06), 0.12 + i * 0.032, z + sin(i * 2.4) * 0.05], k);
  } });
  m.poe(cipo([[0, 0.9, 0.55], [0, 1.02, 0.74], [0, 1.12, 0.86]], [0.24, 0.215, 0.2], 14, 40), c, [0, 0, 0], { pinta: (x, y, z) => (y < 0.86 ? 1.3 : roseta(x, y, z)) });
  m.poe(massa(44, (x, y, z) => [x * 0.235 * (1 - max(0, z) * 0.16), y * 0.205, z * 0.225]), c, [0, 1.2, 0.94], { ...h, pinta: (x, y, z) => (z < 1.02 ? roseta(x * 1.6, y * 1.6, z * 1.6) : 1) });
  m.poe(massa(18, (x, y, z) => [x * 0.135, y * 0.09, z * 0.13]), claro, [0, 1.135, 1.12], h); m.poe(massa(12, (x, y, z) => [x * 0.05 * (1 + y * 0.4), y * 0.034, z * 0.03]), '#c8606a', [0, 1.195, 1.236], { ...h, tipo: PELE }); m.poe(massa(12, (x, y, z) => [x * 0.1, y * 0.05, z * 0.09]), claro, [0, 1.06, 1.08], h);
  m.par((l) => {
    olho(m, [l * 0.105, 1.262, 1.085], 0.044, h, { iris: '#b8ff3a', brilha: 1.0, pele: c, ira: 0.5, fenda: true, branco: '#f8ffd8' }); m.poe(cipo([[l * 0.07, 1.24, 1.13], [l * 0.075, 1.17, 1.19], [l * 0.11, 1.1, 1.17]], [0.012, 0.014, 0.005], 8, 5), preto, [0, 0, 0], h); // lágrima preta
    m.poe(massa(14, (x, y, z) => [x * 0.085, y * 0.09, z * 0.035]), preto, [l * 0.165, 1.385, 0.87], { r: [-0.2, l * 0.3, l * -0.4], ...h }); m.poe(massa(10, (x, y, z) => [x * 0.055, y * 0.058, z * 0.02]), claro, [l * 0.168, 1.385, 0.9], { r: [-0.2, l * 0.3, l * -0.4], ...h });
    for (let i = 0; i < 4; i++) { m.poe(cipo([[l * 0.09, 1.13, 1.19], [l * 0.24, 1.16 - i * 0.035, 1.24], [l * 0.37, 1.13 - i * 0.06, 1.16]], [0.006, 0.005, 0.002], 7, 3), '#ffffff', [0, 0, 0], h); m.poe(bola(0.008, 5), preto, [l * (0.05 + i * 0.018), 1.15 - (i % 2) * 0.025, 1.235 - i * 0.008], h); }
    m.poe(cone(0.02, 0.075, 6), '#fffaf0', [l * 0.055, 1.045, 1.175], { r: [PI, 0, 0], ...h, tipo: OSSO });
  });
  m.poe(cipo([[0, 0.96, -0.76], [0, 1.0, -1.0], [0.08, 1.2, -1.2], [0.02, 1.5, -1.24], [-0.12, 1.66, -1.1]], [0.065, 0.055, 0.052, 0.055, 0.04], 60, 16), c, [0, 0, 0], { ...rabo(-0.76, 0.96), pinta: (x, y, z) => (y > 1.52 ? 0.1 : sin((y + z * -0.8) * 34) > 0.45 ? 0.12 : 1) });
  // peitoral de ouro com esmeralda
  m.poe(rosca(0.225, 0.03, 34), '#e8b83a', [0, 0.99, 0.72], { r: [PI / 2 - 0.75, 0, 0], tipo: METAL }); m.poe(cristal(0.07), '#3affa0', [0, 0.8, 0.92], { e: [0.8, 1.2, 0.5], brilho: 1.2, tipo: PELE }); m.par((l) => { for (let i = 0; i < 3; i++) m.poe(folha(0.13 - i * 0.02, 0.06, 0.02, 6), '#e8b83a', [l * (0.07 + i * 0.065), 0.82 + i * 0.05, 0.9 - i * 0.05], { r: [PI - 0.2, 0, l * 0.5], tipo: METAL }); });
  manta(m, 1.12, 0.265, -0.24, 0.2, '#173d34', '#e8b83a', 0.2, -0.1);
}

function mula(m) {
  const c = '#2c1a20', esc = '#160c12', fogo = ['#ff3a08', '#ff7a14', '#ffc83a', '#fff0a8'], n = cab(1.25, 0.7);
  m.poe(massa(36, (x, y, z) => { const g = z > 0 ? 1.02 : 0.98; return [x * 0.3 * g, y * 0.31 * g + max(0, -z) * 0.03, z * 0.78]; }), c, [0, 1.02, -0.06], { pinta: (x, y, z) => 0.8 + 0.4 * abs(sin(z * 7 + y * 11)) });
  m.par((l) => { for (const [z, x] of [[0.46, 0.18], [-0.54, 0.19]]) {
    const k = pata4(m, l, z, { x, H: 0.9, r: [0.2, 0.11, 0.07, 0.05], cor: c, sombra: esc, q: 14 }); cascoPe(m, l, x, z, 0.08, '#ff7a1e', k, 0.7);
    roda(7, (s, co, i) => { m.poe(cone(0.035, 0.18 + sorte(i + z * 9) * 0.1, 5), fogo[i % 3], [l * x + s * 0.07, 0.2, z + co * 0.07 - 0.03], { r: [co * -0.4 - 0.5, 0, s * -0.5], ...k, brilho: 0.8, tipo: PELE }); }); // polainas de fogo
  } });
  m.poe(cipo([[0, 1.1, 0.5], [0, 1.2, 0.8], [0, 1.36, 1.04], [0, 1.47, 1.15]], [0.25, 0.2, 0.155, 0.15], 18, 20), c, [0, 0, 0], n);
  m.poe(rosca(0.15, 0.035, 26), '#ff9a2a', [0, 1.48, 1.16], { r: [PI / 2 + 0.55, 0, 0], ...n, brilho: 0.9, tipo: PELE }); m.poe(bola(0.13, 14), '#fff0b0', [0, 1.52, 1.18], { e: [1, 0.6, 1], ...n, brilho: 1, tipo: PELE });
  // o fogo no lugar da cabeça: línguas em camadas, do vermelho por fora ao branco no miolo
  for (let k = 0; k < 4; k++) { const q = [11, 9, 7, 4][k], R = [0.15, 0.115, 0.075, 0.035][k]; roda(q, (s, co, i) => { const alt = (0.46 - k * 0.07) * (0.65 + sorte(i + k * 13) * 0.6), p = [s * R, 1.49, 1.17 + co * R]; m.poe(cipo([p, [p[0] * 1.5, 1.49 + alt * 0.45, p[2] + co * 0.05 - 0.03], [p[0] * 0.8 + sin(i * 2.7) * 0.06, 1.49 + alt * 0.8, p[2] - 0.05], [p[0] * 0.3, 1.49 + alt * 1.2, p[2] - 0.12]], [0.05, 0.065, 0.035, 0.004], 9, 6), fogo[k], [0, 0, 0], { brilho: 0.5 + k * 0.16, tipo: PELE, parte: P.mola, junta: [0, 1.45, 1.17] }); }); }
  for (let i = 0; i < 20; i++) { const t = i / 19, [, y, z] = noCipo([[0, 1.24, 0.34], [0, 1.34, 0.72], [0, 1.5, 1.04]], t), alt = 0.2 + sorte(i) * 0.14; m.poe(cipo([[0, y, z], [(i % 3 - 1) * 0.07, y + alt * 0.5, z - 0.12], [(i % 3 - 1) * 0.03, y + alt * 0.8, z - 0.32]], [0.05, 0.045, 0.004], 7, 6), fogo[i % 3], [0, 0, 0], { brilho: 0.7, tipo: PELE, parte: P.mola, junta: [0, y, z] }); } // crina
  for (let i = 0; i < 14; i++) { const a = sorte(i) * 0.24 - 0.12, d = 0.75 + sorte(i + 7) * 0.4; m.poe(cipo([[a * 0.3, 1.18, -0.8], [a, 1.28 + sorte(i + 3) * 0.1, -0.8 - d * 0.35], [a * 1.8, 1.02, -0.8 - d * 0.75], [a * 1.4, 1.1 + sorte(i) * 0.2, -0.8 - d]], [0.045, 0.06, 0.045, 0.004], 11, 6), fogo[i % 4], [0, 0, 0], { brilho: 0.7, tipo: PELE, ...rabo(-0.8, 1.18) }); }
  m.par((l) => { // cabresto de ferro vazio, flutuando onde a cabeça estaria; brasas rachando o couro
    m.poe(cipo([[l * 0.16, 1.5, 1.12], [l * 0.17, 1.66, 1.38], [l * 0.1, 1.58, 1.62]], [0.016, 0.018, 0.016], 12, 6), '#6a6470', [0, 0, 0], { ...n, tipo: METAL }); m.poe(cipo([[l * 0.12, 1.57, 1.6], [l * 0.3, 1.4, 1.05], [l * 0.24, 1.4, 0.35]], [0.012, 0.012], 12, 5), '#4a3230', [0, 0, 0], { ...n, tipo: PANO });
    for (let i = 0; i < 5; i++) { const z = -0.6 + i * 0.26; m.poe(cipo([[l * 0.27, 1.22 - sorte(i) * 0.1, z], [l * 0.31, 1.04, z + 0.06], [l * 0.27, 0.86, z - 0.03]], [0.006, 0.013, 0.004], 7, 5), '#ff6a1a', [0, 0, 0], { brilho: 1.5, tipo: PELE }); }
  });
  m.poe(rosca(0.105, 0.017, 18), '#8a8490', [0, 1.58, 1.6], { r: [0.4, 0, 0], ...n, tipo: METAL }); manta(m, 1.35, 0.285, -0.26, 0.2, '#4a0f1c', '#ff9a2a', 0.26, -0.08);
}

// A cobra é feita de anéis soltos, que serpenteiam atrás da cabeça (ver visual/montarias.js)
const COBRA = ['#ff5a12', '#ffb42a', '#3a0c14'];
export const cabecaBoitata = novo((m) => {
  const h = {}; m.de(ESCAMA); // a junta fica solta: quem mexe é quem desenha
  m.poe(massa(34, (x, y, z) => [x * (0.33 - max(0, z) * 0.1 + (z < 0 ? -z * 0.02 : 0)), y * (0.23 - max(0, z) * 0.05), z * 0.5]), '#b8340e', [0, 0.62, 0.35], { ...h, pinta: (x, y, z) => 0.8 + 0.5 * max(0, sin(z * 22 + abs(x) * 14)) });
  m.poe(massa(26, (x, y, z) => [x * 0.25, y * 0.09, z * 0.42]), COBRA[1], [0, 0.45, 0.4], { r: [0.12, 0, 0] }); m.poe(massa(16, (x, y, z) => [x * 0.18, y * 0.05, z * 0.36]), '#4a0810', [0, 0.52, 0.48], { r: [0.1, 0, 0], tipo: PELE });
  m.par((l) => {
    olho(m, [l * 0.2, 0.74, 0.5], 0.085, h, { iris: '#fff03a', brilha: 1.8, pele: '#8a200c', ira: 0.6, fenda: true, branco: '#ff8a1a' }); m.poe(cone(0.022, 0.17, 7), '#fff6dc', [l * 0.12, 0.45, 0.72], { r: [PI + 0.15, 0, 0], tipo: OSSO }); m.poe(bola(0.022, 7), '#1a0508', [l * 0.07, 0.68, 0.83]);
    for (let i = 0; i < 5; i++) chifre(m, [[l * (0.14 + i * 0.045), 0.78 - i * 0.05, 0.16 - i * 0.04], [l * (0.2 + i * 0.075), 0.95 - i * 0.07, -0.02 - i * 0.03], [l * (0.2 + i * 0.1), 1.02 - i * 0.1, -0.24]], 0.05 - i * 0.004, i % 2 ? '#ffc83a' : '#ff7a1e', { brilho: 0.8 }, 8); // crista de brasa
    for (let i = 0; i < 3; i++) m.poe(bola(0.034, 10), '#fff6a8', [l * (0.29 - i * 0.02), 0.62 - i * 0.03, 0.2 - i * 0.13], { brilho: 1.7 }); // olhos engolidos
  });
  m.poe(cipo([[0, 0.52, 0.8], [0, 0.5, 1.02], [0.05, 0.53, 1.2]], [0.016, 0.013, 0.004], 10, 5), '#ff3a5a', [0, 0, 0], { brilho: 0.9, tipo: PELE }); m.poe(cipo([[0, 0.5, 1.02], [-0.06, 0.53, 1.19]], [0.013, 0.004], 5, 5), '#ff3a5a', [0, 0, 0], { brilho: 0.9, tipo: PELE });
});
export const anelBoitata = novo((m) => { // um pedaço do corpo: escama escura em cima, barriga de brasa, dois olhos de lado e um espinho
  m.de(ESCAMA); m.poe(massa(24, (x, y, z) => [x * 0.31, y * 0.29, z * 0.33]), '#a82c0c', [0, 0.32, 0], { pinta: (x, y, z) => (y < 0.2 ? 1.9 : 0.75 + 0.6 * max(0, sin(z * 19 + abs(x) * 10))) }); m.poe(massa(14, (x, y, z) => [x * 0.2, y * 0.06, z * 0.3]), COBRA[1], [0, 0.07, 0], { brilho: 0.5 });
  m.par((l) => { m.poe(massa(12, (x, y, z) => [x * 0.03, y * 0.05, z * 0.075]), '#ffd83a', [l * 0.295, 0.38, 0], { brilho: 1.7, tipo: PELE }); m.poe(massa(8, (x, y, z) => [x * 0.02, y * 0.046, z * 0.016]), '#2a0608', [l * 0.32, 0.38, 0], { tipo: PELE }); });
  for (let i = 0; i < 3; i++) m.poe(cone(0.06 - i * 0.012, 0.24 - i * 0.05, 7), i % 2 ? '#ffb42a' : '#ff6a14', [0, 0.62 - i * 0.015, 0.09 - i * 0.12], { r: [-0.55, 0, 0], brilho: 1.0, tipo: OSSO });
});
const boitata = novo((m) => { // a cobra parada, para a foto
  m.de(ESCAMA); const pts = Array.from({ length: 9 }, (_, i) => [sin(i * 1.15) * 0.8 * min(1, i / 2), 0.34 - i * 0.012, 0.1 - i * 0.3]);
  m.poe(cipo(pts, [0.29, 0.3, 0.28, 0.22, 0.14, 0.03], 60, 20), '#a82c0c', [0, 0, 0], { pinta: (x, y, z) => (y < 0.2 ? 1.8 : 0.75 + 0.6 * max(0, sin(z * 19 + x * 8))) }); for (let i = 0; i < 22; i++) { const [x, y, z] = noCipo(pts, i / 24), g = 1 - i / 26; m.poe(cone(0.055 * g, 0.24 * g, 7), i % 2 ? '#ffb42a' : '#ff6a14', [x, y + 0.34 * g, z], { r: [-0.5, 0, 0], brilho: 1 }); m.par((l) => m.poe(bola(0.045 * g, 9), '#ffe04a', [x + l * 0.27 * g, y + 0.08, z], { brilho: 1.6, tipo: PELE })); }
  const c = cabecaBoitata(), base = m.pos.length / 3; m.pos.push(...c.attributes.position.array); m.nor.push(...c.attributes.normal.array); m.cor.push(...c.attributes.cor.array); m.jun.push(...c.attributes.junta.array); for (const k of c.index.array) m.idx.push(k + base);
});

function estrela(m) {
  const c = '#dfe4ff', azul = '#8f9cf0', noite = '#3a3f9a', ouro = '#ffe08a', h = cab(1.42, 0.72); m.de(PELE);
  m.poe(massa(36, (x, y, z) => { const g = z > 0 ? 1.02 : 0.97; return [x * 0.29 * g, y * 0.3 * g + max(0, -z) * 0.03, z * 0.78]; }), c, [0, 1.04, -0.06], { pinta: (x, y, z) => 0.94 - max(0, -z - 0.2) * 0.25 });
  m.par((l) => { for (const [z, x] of [[0.46, 0.17], [-0.54, 0.18]]) { const k = pata4(m, l, z, { x, H: 0.92, r: [0.19, 0.105, 0.066, 0.046], cor: c, sombra: azul, q: 14, tipo: PELE }); cascoPe(m, l, x, z, 0.075, ouro, k, 0.6); roda(6, (s, co, i) => m.poe(cone(0.028, 0.16, 5), i % 2 ? azul : '#ffffff', [l * x + s * 0.055, 0.17, z + co * 0.055 - 0.02], { r: [co * 0.5 - 2.6, 0, s * -0.6], ...k, brilho: 0.4 })); } });
  m.poe(cipo([[0, 1.14, 0.5], [0, 1.36, 0.74], [0, 1.62, 0.92]], [0.24, 0.18, 0.14], 16, 20), c, [0, 0, 0], h);
  m.poe(massa(26, (x, y, z) => [x * (0.145 - max(0, z) * 0.055), y * (0.155 - max(0, z) * 0.05), z * 0.31]), c, [0, 1.7, 1.08], { r: [0.45, 0, 0], ...h }); m.poe(massa(14, (x, y, z) => [x * 0.085, y * 0.075, z * 0.085]), azul, [0, 1.585, 1.325], h);
  m.par((l) => {
    m.poe(massa(14, (x, y, z) => [x * 0.022, y * 0.045, z * 0.042]), '#141a4a', [l * 0.118, 1.755, 1.09], { r: [0, 0, l * 0.1], ...h, tipo: PELE }); m.poe(cristal(0.018), '#ffffff', [l * 0.14, 1.77, 1.1], { brilho: 1.4, ...h }); m.poe(cipo([[l * 0.12, 1.79, 1.14], [l * 0.145, 1.81, 1.09], [l * 0.14, 1.785, 1.03]], [0.004, 0.009, 0.003], 7, 4), noite, [0, 0, 0], h);
    m.poe(folha(0.2, 0.09, 0.04, 8), c, [l * 0.08, 1.85, 0.92], { r: [-0.1, 0, l * -0.28], ...h }); m.poe(bola(0.013, 6), noite, [l * 0.04, 1.6, 1.4], h);
    // asa de luz: penas em três fileiras
    const asa = { parte: l < 0 ? P.asaE : P.asaD, junta: [l * 0.2, 1.22, 0.24] };
    m.poe(cipo([[l * 0.2, 1.22, 0.24], [l * 0.5, 1.56, 0.22], [l * 0.95, 1.72, 0.06], [l * 1.3, 1.66, -0.16]], [0.06, 0.055, 0.04, 0.015], 16, 9), c, [0, 0, 0], asa); for (let f = 0; f < 3; f++) for (let i = 0; i < 9 - f; i++) { const t = i / 9, [x, y, z] = noCipo([[0.24, 1.26, 0.22], [0.5, 1.56, 0.22], [0.95, 1.72, 0.06], [1.3, 1.66, -0.16]], 0.08 + t * 0.92), alt = (0.42 + t * 0.42) * (1 - f * 0.25); m.poe(folha(alt, 0.12, 0.016, 7), ['#aab6ff', '#d8deff', '#ffffff'][f], [l * x, y, z + 0.01 * f], { r: [-2.35 + t * 0.25, l * (0.2 + t * 0.55), l * (0.25 + t * 0.3)], ...asa, brilho: 0.35 + f * 0.12, tipo: PELE }); }
  });
  m.poe(cone(0.04, 0.42, 6), ouro, [0, 2.0, 1.22], { r: [0.55, 0, 0], ...h, brilho: 1.3, tipo: OSSO, pinta: (x, y, z) => 0.8 + 0.4 * abs(sin((y + z) * 40)) });
  const veu = ['#6a78ff', '#a884ff', '#ff9ae0', '#8ae8ff', '#ffffff']; // crina e rabo de nebulosa
  for (let i = 0; i < 24; i++) { const t = i / 23, [, y, z] = noCipo([[0, 1.26, 0.42], [0, 1.52, 0.66], [0, 1.86, 0.98]], t), l = i % 2 ? 1 : -1, d = 0.3 + sorte(i) * 0.24; m.poe(cipo([[0, y, z], [l * 0.12, y + 0.08, z - 0.1], [l * (0.2 + sorte(i + 4) * 0.08), y - d * 0.35, z - 0.18], [l * 0.17, y - d * 0.75, z - 0.34]], [0.04, 0.055, 0.04, 0.004], 10, 7), veu[i % 5], [0, 0, 0], { brilho: 0.6, parte: P.mola, junta: [0, y, z] }); }
  for (let i = 0; i < 18; i++) { const a = (sorte(i) - 0.5) * 0.3, d = 0.8 + sorte(i + 7) * 0.5; m.poe(cipo([[a * 0.3, 1.22, -0.8], [a, 1.36, -0.8 - d * 0.3], [a * 1.9, 1.02, -0.8 - d * 0.65], [a * 2.6, 0.6 + sorte(i + 2) * 0.3, -0.8 - d]], [0.04, 0.065, 0.05, 0.004], 13, 7), veu[i % 5], [0, 0, 0], { brilho: 0.7, ...rabo(-0.8, 1.22) }); }
  for (let i = 0; i < 16; i++) { const a = 0.4 + sorte(i) * 1.2, l = i % 2 ? 1 : -1, z = -0.7 + sorte(i + 8) * 1.1; if (abs(z + 0.08) < 0.26 && a < 1) continue; m.poe(cristal(0.016 + sorte(i + 3) * 0.018), ouro, [l * sin(a) * 0.3, 1.04 + cos(a) * 0.31, z], { brilho: 1.7 }); } // constelação no couro
  manta(m, 1.36, 0.275, -0.26, 0.2, noite, ouro, 0.24, -0.1); m.poe(rosca(0.2, 0.022, 28), ouro, [0, 1.27, 0.64], { r: [PI / 2 - 0.85, 0, 0], ...h, tipo: METAL }); m.poe(cristal(0.075), '#8ae8ff', [0, 1.06, 0.8], { e: [0.8, 1.1, 0.5], brilho: 1.4 });
}

// O Leão Albino: juba em camadas que acende na ponta, olho azul-gelo e joia de rei
function leao(m) {
  const c = '#f6f1ec', sombra = '#cfc4cf', rosa = '#f0a8ac', ouro = '#ffd873', h = cab(1.2, 0.66); m.de(PELE);
  m.poe(massa(48, (x, y, z) => { const g = z > 0 ? 1.1 : 0.9; return [x * 0.31 * g, y * 0.32 * g + max(0, z) * 0.05 - (y < 0 && z < 0 ? y * 0.05 : 0), z * 0.86]; }), c, [0, 0.92, -0.06], { pinta: (x, y, z) => 0.92 + 0.1 * abs(sin(z * 10 + y * 7 + x * 5)) - max(0, 0.75 - y) * 0.3 });
  m.par((l) => { for (const [z, x] of [[0.52, 0.19], [-0.6, 0.2]]) {
    const k = pata4(m, l, z, { x, H: 0.8, r: [0.21, 0.13, 0.092, 0.078], cor: c, sombra, q: 16, tipo: PELE }); patinha(m, l, x, z, 0.112, c, k, ouro); m.poe(massa(26, (u, v, w) => [u * 0.175, v * 0.3, w * (z > 0 ? 0.23 : 0.3)]), c, [l * x * 0.98, 0.82, z], { parte: k.parte === P.canelaE ? P.pernaE : P.pernaD, junta: [l * x, 0.8, z] });
    m.poe(rosca(0.092, 0.02, 20), ouro, [l * x, 0.2, z], { r: [PI / 2, 0, 0], ...k, tipo: METAL }); m.poe(cristal(0.03), '#8ae8ff', [l * x, 0.2, z + 0.105], { brilho: 1.3, ...k, tipo: PELE }); // tornozeleira
    for (let i = 0; i < 5; i++) m.poe(cone(0.03, 0.15, 5), '#ffffff', [l * (x + 0.02) + (i - 2) * 0.03, 0.5 - abs(i - 2) * 0.02, z - 0.08], { r: [PI - 0.5, 0, (i - 2) * 0.12], ...k });
  } });
  // cabeça: testa larga, focinho reto, boca entreaberta
  m.poe(cipo([[0, 1.0, 0.5], [0, 1.16, 0.72], [0, 1.3, 0.86]], [0.3, 0.26, 0.23], 12, 20), c);
  m.poe(massa(34, (x, y, z) => [x * 0.225 * (1 - max(0, z) * 0.1), y * 0.225, z * 0.235]), c, [0, 1.42, 1.0], h); m.poe(massa(24, (x, y, z) => [x * 0.128, y * 0.1 + max(0, -y) * 0.02, z * 0.18]), '#ffffff', [0, 1.35, 1.2], h);
  m.poe(cipo([[0, 1.55, 1.12], [0, 1.5, 1.24], [0, 1.43, 1.355]], [0.075, 0.062, 0.055], 10, 12), c, [0, 0, 0], h); m.poe(massa(14, (x, y, z) => [x * 0.066 * (1 + y * 0.45), y * 0.042, z * 0.036]), rosa, [0, 1.415, 1.378], { ...h, tipo: PELE });
  m.poe(massa(14, (x, y, z) => [x * 0.1, y * 0.055, z * 0.12]), '#ffffff', [0, 1.23, 1.17], h); m.poe(massa(10, (x, y, z) => [x * 0.075, y * 0.024, z * 0.09]), '#7a2a3a', [0, 1.275, 1.21], { ...h, tipo: PELE }); m.poe(cipo([[0, 1.385, 1.385], [0, 1.345, 1.37]], [0.007, 0.007], 3, 5), '#b08a94', [0, 0, 0], h);
  for (let i = 0; i < 7; i++) m.poe(cone(0.034, 0.22, 6), i % 2 ? '#ffffff' : sombra, [(i - 3) * 0.026, 1.14, 1.14 - abs(i - 3) * 0.012], { r: [PI - 0.15, 0, (i - 3) * 0.1], ...h }); // cavanhaque
  m.par((l) => {
    olho(m, [l * 0.108, 1.475, 1.165], 0.044, h, { iris: '#5ad0ff', brilha: 1.5, pele: '#e4d8dc', ira: 0.42, branco: '#ffffff' }); m.poe(cipo([[l * 0.06, 1.455, 1.225], [l * 0.115, 1.505, 1.215], [l * 0.17, 1.49, 1.16]], [0.006, 0.012, 0.004], 9, 5), '#4a3a4a', [0, 0, 0], h);
    m.poe(cone(0.02, 0.085, 7), '#ffffff', [l * 0.06, 1.262, 1.29], { r: [PI, 0, 0], ...h, tipo: OSSO }); m.poe(massa(14, (x, y, z) => [x * 0.085, y * 0.09, z * 0.035]), c, [l * 0.19, 1.63, 0.94], { r: [-0.2, l * 0.35, l * -0.5], ...h }); m.poe(massa(10, (x, y, z) => [x * 0.055, y * 0.06, z * 0.022]), rosa, [l * 0.195, 1.63, 0.966], { r: [-0.2, l * 0.35, l * -0.5], ...h });
    for (let i = 0; i < 4; i++) m.poe(cipo([[l * 0.1, 1.35, 1.3], [l * 0.27, 1.38 - i * 0.035, 1.35], [l * 0.42, 1.34 - i * 0.06, 1.27]], [0.006, 0.005, 0.002], 8, 3), '#ffffff', [0, 0, 0], { brilho: 0.3, ...h });
  });
  // juba: cinco coroas de mechas, das curtas perto do rosto às compridas que caem no peito e nas costas
  const tons = ['#ffffff', '#efe6f4', '#d8dcff', '#fff3dc'];
  [[30, 0.2, 1.0, 0.24, 0.03, 0.05], [30, 0.235, 0.92, 0.34, 0.1, 0.062], [32, 0.25, 0.82, 0.44, 0.2, 0.07], [30, 0.25, 0.7, 0.52, 0.3, 0.075], [26, 0.24, 0.56, 0.56, 0.42, 0.078]].forEach(([q, R, z, alt, tras, g], f) => roda(q, (s, co, i) => {
    const v = sorte(i + f * 31), A = alt * (0.8 + v * 0.45) * (co < -0.3 ? 1.15 : 1), y0 = 1.4 - f * 0.05, w = sin(i * 2.7 + f) * 0.05, cai = f * 0.05 + 0.04, p = [s * R, y0 + co * R, z], pt = [s * (R + A), y0 + co * (R + A * 0.82) - A * cai * 2.2, z - tras - A * 0.25];
    m.poe(cipo([p, [s * (R + A * 0.42) + w, y0 + co * (R + A * 0.45) + 0.02, z - tras * 0.35], [s * (R + A * 0.78) - w, y0 + co * (R + A * 0.72) - A * cai, z - tras * 0.75], pt], [g * 0.72, g, g * 0.72, 0.004], 9, 7), tons[(i * 7 + f) % 4], [0, 0, 0], { ...(f < 3 ? h : { parte: P.mola, junta: [0, 1.3, z] }), brilho: 0.12 + (i % 5 === 0 ? 0.3 : 0), pinta: (x, yy, zz) => 0.7 + 0.42 * min(1, hypot(x, yy - y0) / (R + A)) });
  }));
  m.poe(cipo([[0, 1.02, -0.86], [0, 0.98, -1.12], [0.1, 1.12, -1.36], [0.05, 1.42, -1.44], [-0.1, 1.6, -1.34]], [0.062, 0.05, 0.044, 0.04, 0.036], 28, 12), c, [0, 0, 0], rabo(-0.86, 1.02)); roda(14, (s, co, i) => m.poe(cipo([[-0.1, 1.58, -1.34], [-0.1 + s * 0.1, 1.7 + co * 0.06, -1.32 + sorte(i) * 0.08], [-0.16 + s * 0.06, 1.9 + co * 0.07, -1.24 + sorte(i + 3) * 0.1]], [0.04, 0.05, 0.004], 7, 6), tons[i % 4], [0, 0, 0], { brilho: 0.35, ...rabo(-0.86, 1.02) })); // tufo do rabo
  // coroa de louros de ouro e peitoral com a joia
  m.par((l) => { for (let i = 0; i < 6; i++) { const a = 0.25 + i * 0.27; m.poe(folha(0.17 - i * 0.012, 0.07, 0.018, 7), ouro, [l * sin(a) * 0.235, 1.6 + cos(a) * 0.07 - i * 0.012, 1.12 - i * 0.055], { r: [-0.35, l * 0.3, l * (-0.25 - i * 0.2)], ...h, brilho: 0.35, tipo: METAL }); } });
  m.poe(cristal(0.058), '#7ae4ff', [0, 1.645, 1.165], { e: [0.8, 1.4, 0.6], brilho: 1.6, ...h, tipo: PELE }); m.poe(cristal(0.085), '#7ae4ff', [0, 0.86, 0.86], { e: [0.8, 1.2, 0.5], brilho: 1.5, tipo: PELE }); m.poe(rosca(0.1, 0.018, 22), ouro, [0, 0.86, 0.85], { tipo: METAL, brilho: 0.3 });
  manta(m, 1.26, 0.295, -0.28, 0.2, '#2a3a7a', ouro, 0.26, -0.12); m.par((l) => { for (let i = 0; i < 3; i++) m.poe(cristal(0.024), '#ffe9a0', [l * (0.2 + i * 0.055), 1.21 - i * 0.075, -0.12], { brilho: 1.3, tipo: PELE }); });
}

export const MODELOS_MONTARIA = { caramelo: novo(caramelo), capivara: novo(capivara), jabuti: novo(jabuti), javali: novo(javali), onca: novo(onca), mula: novo(mula), boitata, estrela: novo(estrela), leao: novo(leao) };
