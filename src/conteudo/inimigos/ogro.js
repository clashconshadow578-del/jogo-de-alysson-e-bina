import { tiro, TK } from '../../regras/tiros.js';

export default {
  id: 'ogro', nome: 'Ogro', cor: '#7fa84a', hp: 46, vel: 0.8, dano: 22, r: 0.85, xp: 3, pesado: true,
  horda: (q) => q * 0.22,
  // para, levanta o porrete e bate: a pancada solta três pedras pelo chão (ecd 50+ = levantando, 99 = já bateu)
  mover(s, i, dt, v, lento) {
    if (s.ecd[i] >= 99 || s.ez[i] < -20) return v;
    if (s.ecd[i] < 50) s.ecd[i] = 50;
    if ((s.ecd[i] += dt * lento) < 50.9) { s.ey[i] = (s.ecd[i] - 50) * 0.25; return 0; }
    s.ecd[i] = 99; s.ey[i] = 0; s.fx.porrada(s.ex[i], s.ez[i] + 1);
    for (let k = -1; k < 2; k++) tiro(s, s.ex[i] + k * 0.5, s.ez[i] + 1, k * 2.4, 9, s.ed[i] * 0.45, 0.42, TK.pedra);
    return v;
  },
};
