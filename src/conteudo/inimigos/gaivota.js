import { clamp } from '../../regras/util.js';

export default {
  id: 'gaivota', nome: 'Gaivota Ladra', hp: 7, vel: 3.4, dano: 10, r: 0.42, cor: '#f4f1ea', voa: true,
  // vem balançando; de perto escolhe onde você está e dá um rasante (ecd acima de 50 = já mergulhou)
  mover(s, i, dt, v, lento) {
    if (s.ez[i] < -20) { s.ex[i] += Math.cos(s.efase[i] * 0.4) * 2.4 * dt * lento; return v; }
    if (s.ecd[i] < 50) s.ecd[i] = 100 + clamp((s.x - s.ex[i]) / 1.4, -5, 5);
    s.ex[i] += (s.ecd[i] - 100) * dt * lento; return v * 1.75;
  },
};
