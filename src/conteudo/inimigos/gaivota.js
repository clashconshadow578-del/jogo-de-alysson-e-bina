export default {
  id: 'gaivota', nome: 'Gaivota Ladra', hp: 7, vel: 3.4, dano: 10, r: 0.42, cor: '#f4f1ea', voa: true,
  // vem balançando; de perto fecha as asas e mergulha reto, no dobro da velocidade
  mover(s, i, dt, v, lento) {
    if (s.ez[i] < -20) { s.ex[i] += Math.cos(s.efase[i] * 0.4) * 2.4 * dt * lento; return v; }
    return v * 1.9;
  },
};
