// Peças que os monstros dividem: pernas com joelho, olhos, dentes, garras... Cada monstro mora no arquivo do mapa dele.
import { bola, capuz, cone, cipo, massa, OSSO, PELE } from '../../construtor.js';
import { P } from '../../lote.js';

export const { sin, cos, PI, abs, max, min, hypot, sqrt } = Math;
export const DEITA = [PI / 2, 0, 0];
export const perna = (l, x, y, z = 0) => ({ parte: l < 0 ? P.pernaE : P.pernaD, junta: [l * x, y, z] });
export const canela = (l, x, y, z = 0) => ({ parte: l < 0 ? P.canelaE : P.canelaD, junta: [l * x, y / 2, z] }); // y = altura do quadril
export const braco = (l, x, y, z = 0) => ({ parte: l < 0 ? P.bracoE : P.bracoD, junta: [l * x, y, z] });
export const cab = (y, z = 0) => ({ parte: P.cabeca, junta: [0, y, z] });
export const mola = (...j) => ({ parte: P.mola, junta: j });
export const bate = (l, x, y) => ({ parte: P.pata, junta: [l * x, y, 0.2 * l] }); // asa ou barbatana que abana
export const roda = (n, fn) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; fn(sin(a), cos(a), i, a); } };
export const sorte = (i) => { const v = sin(i * 127.1) * 43758.5; return v - Math.floor(v); }; // sempre igual para o mesmo i

// perna inteira: coxa, joelho e canela. H = altura do quadril; r = grossura no quadril, no joelho e no tornozelo
export function membro(m, l, { x, H, z = 0, r: [a, b, c], cor, sombra = cor, q = 8, tipo }) {
  const o = tipo === undefined ? {} : { tipo }, p = { ...perna(l, x, H, z), ...o }, k = { ...canela(l, x, H, z), ...o };
  m.poe(cipo([[l * x * 0.82, H + 0.05, z], [l * x * 1.06, H * 0.78, z + 0.03], [l * x, H * 0.5, z + 0.03]], [a * 0.9, a, b], 6, q), cor, [0, 0, 0], p);
  m.poe(bola(b * 1.12, q), sombra, [l * x, H * 0.5, z + 0.035], k); m.poe(cipo([[l * x, H * 0.5, z + 0.03], [l * x, H * 0.3, z - 0.03], [l * x, 0.05, z]], [b, b * 1.12, c], 6, q), cor, [0, 0, 0], k); return k;
}
// pé com dedos e garras
export function pe(m, l, x, t, cor, garra, k, z = 0, dedos = 3) {
  m.poe(massa(9, (a, b, d) => [a * t * (0.8 + max(0, d) * 0.35), b * t * 0.55, d * t * 1.5]), cor, [l * x, t * 0.42, z + t * 0.7], k);
  for (let i = 0; i < dedos; i++) { const d = (i - (dedos - 1) / 2) / max(1, dedos - 1) * 2; m.poe(cone(t * 0.28, t * 0.9, 5), garra, [l * x + d * t * 0.75, t * 0.25, z + t * (2.2 - abs(d) * 0.3)], { r: [1.75, d * 0.3, 0], ...k, tipo: OSSO }); }
}
// mão fechada em garra
export function mao(m, p, t, cor, garra, o, n = 4) {
  m.poe(massa(9, (a, b, c) => [a * t, b * t * 0.8, c * t * 1.1]), cor, p, o);
  for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * t * 0.62; m.poe(cipo([[p[0] + d, p[1] + t * 0.2, p[2] + t * 0.6], [p[0] + d * 1.25, p[1] + t * 0.1, p[2] + t * 1.5], [p[0] + d * 1.2, p[1] - t * 0.7, p[2] + t * 1.9]], [t * 0.3, t * 0.26, t * 0.06], 5, 5), i % 2 ? cor : garra, [0, 0, 0], o); }
}
// olho de verdade: branco, íris, pupila, brilho e pálpebra caída de raiva
export function olho(m, p, t, o, { iris = '#ffb02e', brilha = 0.5, pele = null, ira = 0.45, branco = '#f4ead8', lado = sign(p[0]), fenda = false, q = 9 } = {}) {
  const [x, y, z] = p; m.poe(bola(t, q), branco, p, { ...o, tipo: PELE }); m.poe(bola(t * 0.66, q), iris, [x, y, z + t * 0.45], { ...o, brilho: brilha }); m.poe(bola(t * 0.36, 6), '#0a0508', [x, y, z + t * 0.84], { e: fenda ? [0.45, 1.5, 0.8] : 1, ...o }); m.poe(bola(t * 0.15, 5), '#ffffff', [x + t * 0.3, y + t * 0.34, z + t * 0.95], { ...o, brilho: 1.2 });
  if (pele) { m.poe(capuz(t * 1.16, q + 1, 1.25), pele, p, { r: [0.42, 0, lado * ira], ...o }); m.poe(capuz(t * 1.13, q + 1, 0.95), pele, p, { r: [PI - 0.35, 0, 0], ...o }); }
}
const sign = Math.sign;
// fileira de dentes numa boca em arco: de cima (vira = 1) ou de baixo (vira = -1)
export function dentes(m, n, larg, y, z, h, o, { cor = '#f2e6c4', vira = 1, curva = 0.1, ponta = true } = {}) {
  for (let i = 0; i < n; i++) { const d = n > 1 ? i / (n - 1) * 2 - 1 : 0, g = h * (0.75 + 0.5 * sorte(i + n * 3)); m.poe(cone(larg / n * 0.95, g, ponta ? 5 : 4), cor, [d * larg, y - vira * g * 0.42, z - d * d * curva], { r: [vira > 0 ? PI : 0, 0, 0], ...o, tipo: OSSO }); }
}
export const chifre = (m, pts, r, cor, o, q = 7) => m.poe(cipo(pts, [r, r * 0.8, r * 0.45, 0.004], 9, q), cor, [0, 0, 0], { tipo: OSSO, ...o, pinta: (x, y, z) => 0.72 + 0.34 * abs(sin((x + y * 1.7 + z) * 32)) });
