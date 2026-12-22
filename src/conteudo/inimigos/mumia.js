import { tiro, TK } from '../../regras/tiros.js';
import { mirar } from '../../regras/mira.js';

export default {
  id: 'mumia', nome: 'Múmia Enrolada', cor: '#e6dcc0', hp: 17, vel: 0.9, dano: 9, r: 0.5, xp: 2,
  horda: (q) => Math.min(4, q * 0.25),
  // joga faixa: se pegar em você, por um instante você anda devagar
  mover(s, i, dt, v, lento) {
    if (s.ez[i] < -32 || s.ez[i] > -7 || (s.ecd[i] -= dt * lento) > 0) return v;
    s.ecd[i] = 2.8; mirar(s, i, (vx, vz) => tiro(s, s.ex[i], s.ez[i] + 0.5, vx, vz, s.ed[i] * 0.7, 0.34, TK.faixa), 8.5); return v;
  },
};
