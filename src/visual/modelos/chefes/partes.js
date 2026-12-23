// Pedaços que os chefões dividem: dentes, olhos, mãos, chifres e caveiras.
import { bola, cone, caixa, tubo, cipo, massa, noCipo } from '../../construtor.js';
import { P } from '../../lote.js';

export { bola, cone, caixa, tubo, cipo, massa, noCipo, P };
export const OSSO = '#c9b98f', BREU = '#050308', DENTE = '#e9dcb4';
const { sin, cos, exp, hypot, PI } = Math;
// calombo: ruído suave que deixa a carne e a pedra irregulares
export const ruga = (x, y, z, s = 0) => sin(x * 3.1 + s) * sin(y * 3.7 + s * 1.7) * sin(z * 2.9 + s * 0.6) + 0.5 * sin(x * 6.3 + y * 5.1 + s) * sin(z * 6.7 + y * 2.3 + s * 2.1);
export const sino = (d, l) => exp(-(d * d) / l); // montinho redondo em volta de um ponto

// fileira de dentes em arco. baixo = apontam para baixo; os caninos saem maiores
export function arcada(m, { x = 0, y, z, rx, rz, n, tam, abre = 1.25, baixo = true, cor = DENTE, torto = 0.3, grosso = 0.26, op = {} }) {
  for (let i = 0; i < n; i++) {
    const k = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = k * abre, j = sin(i * 12.9 + n) * 0.5, t = tam * (1 + j * 0.5) * (Math.abs(Math.abs(k) - 0.42) < 0.5 / n ? 1.7 : 1);
    m.poe(cone(1, 1, 5), cor, [x + sin(a) * rx, y + (baixo ? -1 : 1) * t * 0.42, z + cos(a) * rz], { e: [tam * grosso, t, tam * grosso], r: [(baixo ? PI : 0) + j * torto, 0, (j + k * 0.2) * torto], ...op });
  }
}
// boca redonda de lampreia: dentes apontando para o meio
export function lampreia(m, [x, y, z], R, n, tam, op = {}, cor = DENTE) {
  for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; m.poe(cone(1, 1, 5), cor, [x + sin(a) * R, y + cos(a) * R, z], { e: [tam * 0.24, tam * (0.85 + 0.3 * sin(i * 7)), tam * 0.24], r: [0.35 * cos(a), 0, PI - a], ...op }); }
}
// olho aceso no fundo de um buraco. fenda: 1 = pupila em pé, 2 = deitada, 0 = só brasa
export function olho(m, [x, y, z], R, cor, op = {}, { fenda = 1, fundo = 1.5 } = {}) {
  if (fundo) m.poe(bola(1, 12), BREU, [x, y, z - R * 0.45], { e: [R * fundo, R * fundo, R], ...op });
  m.poe(bola(1, 12), cor, [x, y, z + R * 0.2], { e: [R, R, R * 0.7], brilho: 1, ...op });
  if (fenda) m.poe(bola(1, 8), '#120004', [x, y, z + R * 0.8], { e: fenda === 2 ? [R * 0.78, R * 0.2, R * 0.2] : [R * 0.2, R * 0.8, R * 0.2], ...op });
}
// tubo pelos pontos, já no modelo
export const fio = (m, pts, raios, cor, op = {}, seg = 14, q = 8) => m.poe(cipo(pts, raios, seg, q), cor, [0, 0, 0], op);
// mão de garras apoiada no chão, dedos para a frente. l = lado
export function mao(m, l, [x, y, z], t, cor, unha, op = {}, dedos = 4) {
  m.poe(massa(14, (a, b, c) => [a * 0.75, b * 0.4 + 0.06 * ruga(a, b, c), c * 0.7]), cor, [x, y, z], { e: t, ...op });
  for (let i = 0; i <= dedos; i++) {
    const pol = i === dedos, k = pol ? -l * 1.05 : (i / (dedos - 1) * 2 - 1) * 0.62, g = pol ? 0.75 : 1, X = (d) => x + (k * (1 + d * 0.55)) * t, pts = [[X(0), y + 0.05 * t, z + (pol ? 0 : 0.45) * t], [X(0.5), y + 0.55 * t * g, z + (pol ? 0.35 : 0.95) * t], [X(0.8), y + 0.3 * t * g, z + (pol ? 0.8 : 1.5) * t], [X(0.9), y - 0.35 * t, z + (pol ? 1 : 1.85) * t]];
    fio(m, pts, [0.19 * t * g, 0.2 * t * g, 0.15 * t * g, 0.1 * t], cor, op, 9, 6); m.poe(cone(1, 1, 6), unha, [pts[3][0], pts[3][1] - 0.16 * t, pts[3][2] + 0.1 * t], { e: [0.13 * t, 0.75 * t * g, 0.13 * t], r: [PI - 0.35, 0, 0], ...op });
  }
}
// crânio esculpido: testa, têmporas fundas, órbitas e buraco do nariz. Centro em [x, y, z]; comp estica para a frente
export function cranio(m, [x, y, z], e, cor, op = {}, { comp = 1, q = 40, bravo = 1 } = {}) {
  m.poe(massa(q, (a, b, c) => {
    const f = Math.max(0, c); let X = a * (b < 0 ? 1 + 0.42 * b : 1), Y = b * 0.98, Z = c * 1.08 * comp;
    X *= 1 - 0.2 * sino(b - 0.02, 0.05) * (1 - f * 0.3);
    for (const l of [-1, 1]) Z -= 0.42 * sino(hypot(a - l * 0.4, (b - 0.02 + l * a * 0.25 * bravo) * 1.15), 0.05) * (c > 0 ? 1 : 0);
    Z -= 0.3 * sino(hypot(a * 1.6, b + 0.4), 0.02) * (c > 0 ? 1 : 0);
    Z += 0.16 * sino(b - 0.33 - Math.abs(a) * 0.25 * bravo, 0.012) * f; X += Math.sign(a) * 0.13 * sino(b + 0.32, 0.03) * f; Z += 0.1 * sino(b + 0.62, 0.05) * f;
    return [X + 0.02 * ruga(a, b, c), Y + 0.02 * ruga(b, c, a), Z];
  }), cor, [x, y, z], { e, pinta: (X, Y, Z) => { const a = (X - x) / e, b = (Y - y) / e, c = (Z - z) / e; return c > 0 ? 1 - 0.85 * sino(hypot(Math.abs(a) - 0.38, b - 0.04), 0.045) - 0.8 * sino(hypot(a * 1.5, b + 0.4), 0.02) : 0.7; }, ...op });
}
// caveirinha pendurada ou enterrada no corpo dos outros
export function caveirinha(m, [x, y, z], e, op = {}, r = 0) {
  m.poe(bola(1, 9), OSSO, [x, y, z], { e: [e, e * 0.95, e * 1.05], r: [0, 0, r], ...op }); m.poe(caixa(1, 1, 1), OSSO, [x + sin(r) * e * 0.8, y - cos(r) * e * 0.8, z + e * 0.35], { e: [e * 0.95, e * 0.55, e * 0.9], r: [0, 0, r], ...op });
  for (const l of [-1, 1]) m.poe(bola(1, 7), BREU, [x + l * e * 0.38, y - e * 0.05, z + e * 0.82], { e: e * 0.3, ...op });
}
// corrente quebrada
export function corrente(m, [x, y, z], n, t, op = {}, cor = '#3d3a44') { for (let i = 0; i < n; i++) m.poe(tubo(1, 1, 1, 6), cor, [x, y - i * t * 1.5, z], { e: [t * (i % 2 ? 0.25 : 0.7), t * 0.95, t * (i % 2 ? 0.7 : 0.25)], ...op }); }
