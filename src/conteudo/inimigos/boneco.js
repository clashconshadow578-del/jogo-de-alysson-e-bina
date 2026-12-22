import { tiro, TK } from '../../regras/tiros.js';
import { mirar } from '../../regras/mira.js';

export default {
  id: 'boneco', nome: 'Boneco de Neve Zangado', cor: '#f4fbff', hp: 20, vel: 1.5, dano: 11, r: 0.6, xp: 2, pesado: true,
  horda: (q) => q * 0.4,
  // joga bola de neve, que deixa você lenta; quando cai, a cabeça sai rolando
  mover(s, i, dt, v, lento) {
    if (s.ez[i] < -28 || s.ez[i] > -8 || (s.ecd[i] -= dt * lento) > 0) return v;
    s.ecd[i] = 2.6; mirar(s, i, (vx, vz) => tiro(s, s.ex[i], s.ez[i] + 0.5, vx, vz, s.ed[i] * 0.6, 0.34, TK.neve), 9.5); return v;
  },
  morrer(s, x, z, hp, dano, escala) { if (z > -34 && z < -6 && s.tn < 90) tiro(s, x, z, 0, 8.5, dano * 0.7, 0.45 * Math.min(1.4, escala), TK.cabeca); },
};
