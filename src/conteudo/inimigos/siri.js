// anda de lado, em zigue-zague, e a carapaça segura o primeiro acerto
export default {
  id: 'siri', nome: 'Siri', hp: 9, vel: 2.2, dano: 8, r: 0.5, cor: '#ff6a3c', reto: true, casca: 1,
  mover(s, i, dt, v, lento) { s.ex[i] += Math.cos(s.efase[i] * 0.35) * 3.8 * dt * lento; return v; },
};
