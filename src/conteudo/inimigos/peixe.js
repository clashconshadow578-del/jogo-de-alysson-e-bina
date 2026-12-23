export default {
  id: 'peixe', nome: 'Peixe Palhaço', hp: 9, vel: 3.4, dano: 8, r: 0.4, cor: '#ff8a2a', voa: true,
  mover(s, i, dt, v, lento) { s.ex[i] += Math.sin(s.efase[i] * 0.4) * 2 * dt * lento; return v; },
};
