export default {
  id: 'rato', nome: 'Ratão', cor: '#8d6f7c', hp: 5, vel: 5, dano: 5, r: 0.4,
  // perto de você para um instante, se encolhe e dá o bote (ecd: 1 a 2 = correndo, 50+ = preparando, 99 = pulou)
  mover(s, i, dt, v, lento) {
    if (s.ecd[i] >= 99) { s.ecd[i] += dt * lento; s.ey[i] = Math.max(0, Math.sin(Math.min(1, (s.ecd[i] - 99) / 0.55) * Math.PI) * 1.1); return v * 1.7; }
    if (s.ecd[i] >= 50) { if ((s.ecd[i] += dt * lento) > 50.35) s.ecd[i] = 99; return 1.5; }
    if (s.ez[i] > -11 && s.ez[i] < -8) s.ecd[i] = 50;
    return v;
  },
};
