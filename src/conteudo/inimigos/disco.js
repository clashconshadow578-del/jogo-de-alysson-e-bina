import { tiro, TK } from '../../regras/tiros.js';

export default {
  id: 'disco', nome: 'Disco Voador', hp: 24, vel: 2, dano: 11, r: 0.7, cor: '#b9c4e8', voa: true, xp: 3,
  horda: (q) => Math.min(5, q * 0.2),
  mover(s, i, dt, v, lento) {
    if (s.ez[i] <= -24 || s.ecd[i] <= -10) return v;
    const antes = Math.floor(s.ecd[i] / 1.9); s.ecd[i] -= dt;
    s.ex[i] += Math.cos(s.efase[i] * 0.22) * 4.5 * dt * lento;
    if (antes !== Math.floor(s.ecd[i] / 1.9)) for (const l of [-0.3, 0, 0.3]) {
      const a = Math.atan2(s.x - s.ex[i], -s.ez[i]) + l; tiro(s, s.ex[i], s.ez[i] + 0.5, Math.sin(a) * 9, Math.cos(a) * 9, s.ed[i], 0.3, TK.raio);
    }
    return 0;
  },
};
