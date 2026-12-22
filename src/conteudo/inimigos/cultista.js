import { tiro, TK } from '../../regras/tiros.js';

export default {
  id: 'cultista', nome: 'Cultista', cor: '#8a3fd0', hp: 10, vel: 2, dano: 8, r: 0.45,
  horda: (q) => Math.min(7, q * 0.4),
  // chega perto, para, solta magia algumas vezes e depois avança
  mover(s, i, dt, v) {
    if (s.ez[i] <= -23 || s.ecd[i] <= -8) return v;
    const antes = Math.floor(s.ecd[i] / 1.6);
    s.ecd[i] -= dt;
    if (antes !== Math.floor(s.ecd[i] / 1.6)) {
      const dx = s.x - s.ex[i], dz = -s.ez[i], d = Math.hypot(dx, dz) || 1;
      tiro(s, s.ex[i], s.ez[i] + 0.5, dx / d * 9, dz / d * 9, s.ed[i], 0.3, TK.magia);
    }
    return 0;
  },
};
