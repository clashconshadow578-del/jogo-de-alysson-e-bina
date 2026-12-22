import { aviso } from '../../regras/perigos.js';

export default {
  id: 'nuvem', nome: 'Nuvem Nervosa', hp: 16, vel: 1.2, dano: 14, r: 0.62, cor: '#8c93b8', voa: true, xp: 2,
  horda: (q) => Math.min(4, q * 0.2),
  // para no caminho e marca o chão embaixo de você: saia antes do raio
  mover(s, i, dt, v) {
    if (s.ez[i] <= -24 || s.ecd[i] <= -10) return v;
    const antes = Math.floor(s.ecd[i] / 2.8); s.ecd[i] -= dt;
    if (antes !== Math.floor(s.ecd[i] / 2.8) && s.perigos.length < 3 && !s.chefe) aviso(s, s.x, 0.75, s.ed[i], 1.15);
    return 0;
  },
};
