import { zona } from '../../regras/zonas.js';

export default {
  id: 'diabinho', nome: 'Diabinho', cor: '#ff4a2a', hp: 12, vel: 2, dano: 11, r: 0.42, voa: true, xp: 2,
  horda: (q) => Math.min(6, q * 0.3),
  // paira de longe e joga bola de fogo por cima: ela cai na sua frente e o chão fica queimando
  mover(s, i, dt, v, lento) {
    if (s.ez[i] <= -23 || s.ecd[i] <= -10) return v;
    const antes = Math.floor(s.ecd[i] / 2.3); s.ecd[i] -= dt * lento;
    s.ex[i] += Math.sin(s.efase[i] * 0.25) * 3 * dt * lento;
    if (antes !== Math.floor(s.ecd[i] / 2.3)) { const x = s.x + (s.rng() * 2 - 1) * 1.2, z = -9 - s.rng() * 3; s.fx.arremesso(s.ex[i], s.ez[i], x, z, 0.7); zona(s, { x, z, r: 1.05, dura: 5, d: s.ed[i] * 0.7, tipo: 'fogo', espera: 0.7 }); }
    return 0;
  },
};
