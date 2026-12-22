import { tiro, TK } from '../../regras/tiros.js';

export default {
  id: 'cupido', nome: 'Cupido Errado', hp: 11, vel: 2, dano: 9, r: 0.42, cor: '#ff9ac0', voa: true,
  horda: (q) => Math.min(7, q * 0.35),
  // fica de longe, indo e voltando, e solta duas flechas por vez
  mover(s, i, dt, v, lento) {
    if (s.ez[i] <= -25 || s.ecd[i] <= -9) return v;
    const antes = Math.floor(s.ecd[i] / 2); s.ecd[i] -= dt;
    s.ex[i] += Math.cos(s.efase[i] * 0.3) * 2.6 * dt * lento;
    if (antes !== Math.floor(s.ecd[i] / 2)) for (const l of [-0.13, 0.13]) {
      const a = Math.atan2(s.x - s.ex[i], -s.ez[i]) + l; tiro(s, s.ex[i], s.ez[i] + 0.5, Math.sin(a) * 9.5, Math.cos(a) * 9.5, s.ed[i], 0.28, TK.flecha);
    }
    return 0;
  },
};
