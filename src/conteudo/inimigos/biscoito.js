export default {
  id: 'biscoito', nome: 'Biscoito Fujão', hp: 7, vel: 5.4, dano: 7, r: 0.4, cor: '#c98445', reto: true,
  // quando você mira nele, dá um passinho para o lado e desvia
  mover(s, i, dt, v, lento) {
    if (s.ecd[i] > 0.85) s.ex[i] += s.ekx[i] * dt * lento;
    if ((s.ecd[i] -= dt * lento) <= 0 && s.ez[i] > -34 && s.ez[i] < -4 && Math.abs(s.x - s.ex[i]) < 0.6) { s.ecd[i] = 1.1; s.ekx[i] = (s.ex[i] > 3 ? -1 : s.ex[i] < -3 ? 1 : s.rng() < 0.5 ? -1 : 1) * 7; }
    return v;
  },
};
