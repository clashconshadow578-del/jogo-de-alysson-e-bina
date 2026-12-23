export default {
  id: 'tubarao', nome: 'Tubarão', hp: 52, vel: 1.4, dano: 24, r: 0.8, cor: '#5a7f9c', xp: 3, pesado: true, reto: true,
  horda: (q) => q * 0.2,
  // fica parado só com a barbatana de fora e, de repente, dispara reto na faixa dele (ecd acima de 50 = já disparou)
  mover(s, i, dt, v, lento) {
    if (s.ecd[i] > 50) return v + 10;
    if (s.ez[i] < -24) return v;
    if ((s.ecd[i] -= dt * lento) < 0) s.ecd[i] = 100;
    return v * 0.35;
  },
};
