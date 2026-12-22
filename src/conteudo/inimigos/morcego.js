export default {
  id: 'morcego', nome: 'Morcego', cor: '#8a3f6c', hp: 6, vel: 4.2, dano: 8, r: 0.4, voa: true,
  mover(s, i, dt, v, lento) { s.ex[i] += Math.cos(s.efase[i] * 0.45) * 3.4 * dt * lento; return v; },
};
