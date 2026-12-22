import { PISTA } from '../fases.js';

export default {
  id: 'alien', nome: 'Alien Pisca-Pisca', hp: 11, vel: 2.8, dano: 9, r: 0.45, cor: '#7dff6a',
  // some e aparece do lado: quem atira parado erra
  mover(s, i, dt, v, lento) {
    if (s.ez[i] > -34 && s.ez[i] < -6 && (s.ecd[i] -= dt * lento) <= 0) {
      s.ecd[i] = 1.5 + s.rng(); s.fx.pisca(s.ex[i], s.ez[i]);
      let x = s.ex[i] + (s.rng() < 0.5 ? -1 : 1) * (1.8 + s.rng() * 1.6); if (Math.abs(x) > PISTA - 0.4) x = s.ex[i] - Math.sign(x) * 2;
      s.ex[i] = x; s.eflash[i] = 1;
    }
    return v;
  },
};
