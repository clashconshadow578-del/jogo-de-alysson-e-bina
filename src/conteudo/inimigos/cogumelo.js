import { zona } from '../../regras/zonas.js';
import { tiro, TK } from '../../regras/tiros.js';

export default {
  id: 'cogumelo', nome: 'Cogumelo Fedido', cor: '#c86cff', hp: 20, vel: 1.2, dano: 12, r: 0.6, xp: 2, pesado: true,
  horda: (q) => q * 0.4,
  // para e espirra esporos para os lados; morto, deixa uma nuvem fedida no chão. Derrube de longe!
  mover(s, i, dt, v, lento) {
    if (s.ez[i] < -24 || s.ez[i] > -8 || s.ecd[i] >= 50) return v;
    if ((s.ecd[i] -= dt * lento) > 0) return v;
    s.ecd[i] = 99; s.fx.espirro(s.ex[i], s.ez[i]);
    for (let k = -1; k < 2; k++) tiro(s, s.ex[i], s.ez[i] + 0.4, k * 2.6, 6, s.ed[i] * 0.7, 0.36, TK.esporo);
    return v;
  },
  morrer(s, x, z, hp, dano) { zona(s, { x, z, r: 1.5, dura: 6, d: dano * 0.35, tipo: 'esporo' }); },
};
