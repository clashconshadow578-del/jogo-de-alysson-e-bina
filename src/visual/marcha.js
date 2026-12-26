// A cara da velocidade: riscos correndo no chão, vento passando dos lados e o rastro da disparada. A conta fica em regras/marcha.js
import { F } from './brilhos.js';
import { clarao } from './luz.js';

const { sin, min, abs } = Math, VERDE = '#3dffc8';
export function desenharMarcha(L, s, t, X, y) {
  const k = min(1, (s.marcha - 1.04) / 1.4); if (k <= 0) return;
  const corre = s.disparada > 0 && s.modo === 'corrida', [r, g, b] = corre ? [0.3, 1, 0.8] : [0.85, 0.92, 1], n = Math.round(8 + k * 22);
  for (let i = 0; i < n; i++) { // cada risco tem a sua faixa e a sua pressa; quem carrega todos é o chão (s.dist), então parou de correr, parou o risco
    const a = i * 7.13, q = ((s.dist * (1.25 + 0.5 * abs(sin(a * 3.1))) + a * 9) % 44) / 44, z = -34 + q * 42, lado = i % 2 ? 1 : -1, x = lado * (1.6 + 4.6 * abs(sin(a * 1.7))), f = min(1, q * 5) * min(1, (1 - q) * 5) * k;
    L.chao.poe(F.risco, x, 0.09, z, 3.2 + 5 * k, 0, 0.05, 0.5 * f, r, g, b);
    if (i % 3 === 0) L.brilhos.poe(F.bola, lado * (5.2 + abs(sin(a)) * 1.6), 0.8 + 3 * abs(sin(a * 2.3)), z, 0.16, 0, 1, 0.7 * f, r, g, b);
  }
  if (!corre) return;
  const p = min(1, s.disparada * 2); // vento nos calcanhares: acabando, ele murcha
  for (let i = 0; i < 9; i++) { const q = (t * 3 + i / 9) % 1, l = sin(i * 2.4 + t * 9) * 0.5; L.brilhos.poe(F.bola, X + l * (1 + q), y + 0.35 + (i % 4) * 0.42, 0.3 + q * 2.6, 0.6 * (1 - q), 0, 1, 0.3 * p * (1 - q), 0.2, 0.9, 0.7); }
  L.chao.poe(F.anel, X, 0.08, 0.2, 2.2 + sin(t * 16) * 0.12, 0, 1, 0.28 * p, 0.2, 0.9, 0.7);
}
export const AVISOS_MARCHA = {
  disparada(x) {
    this.anel(x, 0.4, 3.6, VERDE, 0.35); for (const l of [-1, 1]) this.grande(F.seta, x + l * 0.95, 1, -0.4, 0.5, 1.5, VERDE, 0.4, { vy: 2.4, preso: 1 }); this.solta(F.bola, x, 0.3, 0.6, '#c8b8a0', 9, { v: 2.4, vz: 5, g: 1, s: 0.7, T: 0.5 });
    if (this.freio('disparada', 7)) return; this.texto('CORRE!', x, 3.3, 0, 0.9, VERDE, 0.9); clarao(x, 1.2, 0.5, VERDE, 7, 0.35);
  },
};
