// Peças pequenas que se repetem no desenho das roupas (itens.js e roupas.js).
import { caixa, cone, cristal, tubo } from '../construtor.js';
import { P } from '../lote.js';

export const CAB = { parte: P.cabeca, junta: [0, 1.2, 0] };
export const DEITA = [Math.PI / 2, 0, 0];
export const asa = (l) => ({ parte: l < 0 ? P.asaE : P.asaD, junta: [l * 0.05, 1.05, -0.17] });
export const PUNHO = (l) => [l * 0.05, 1.05, -0.17];
export const luz = (r) => 0.35 + r * 0.22; // brilho das partes coloridas

// peça comprida ligando o ponto a ao ponto b
export function liga(m, a, b, ra, rb, cor, op = {}, q = 6) {
  const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = Math.hypot(x, y, z);
  m.poe(tubo(rb, ra, +d.toFixed(3), q), cor, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { ...op, r: [Math.acos(y / d), Math.atan2(x, z), 0] });
}
export const aponta = (a, b) => { const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return [Math.acos(y / Math.hypot(x, y, z)), Math.atan2(x, z), 0]; };
export function gema(m, pos, cor, t, r, op = {}) { m.poe(cristal(t), cor, pos, { e: [0.8, 1.25, 0.8], brilho: luz(r), ...op }); }
export function espinhos(m, n, raio, y, alt, larg, cor, op, abre = 0.3) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.283; m.poe(cone(larg, alt, 5), cor, [Math.sin(a) * raio, y + alt * 0.42, Math.cos(a) * raio - 0.02], { r: [Math.cos(a) * abre, 0, -Math.sin(a) * abre], ...op }); }
}
export function cano(m, raio, comp, cor, z, op = {}, q = 7) { m.poe(tubo(raio, raio * 1.15, comp, q), cor, [0.3, 1.1, z], { r: DEITA, ...op }); }
export const cabo = (m, cor) => m.poe(caixa(0.075, 0.2, 0.11), cor, [0.3, 0.99, 0.46], { r: [-0.25, 0, 0] });
