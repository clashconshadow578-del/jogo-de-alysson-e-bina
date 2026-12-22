export default {
  id: 'tubarao', nome: 'Tubarão', hp: 52, vel: 1.4, dano: 24, r: 0.8, cor: '#5a7f9c', xp: 3, pesado: true, reto: true,
  horda: (q) => q * 0.2,
  // mira devagar; quando alinha com você, dispara (ecd acima de 50 = já disparou)
  mover(s, i, dt, v, lento) {
    if (s.ecd[i] > 50) return v + 10;
    if (s.ez[i] < -30) return v;
    const d = s.x - s.ex[i]; s.ex[i] += Math.max(-3, Math.min(3, d * 2)) * dt * lento;
    if (Math.abs(d) < 0.5 && (s.ecd[i] -= dt) < 0.4) s.ecd[i] = 100;
    return v * 0.5;
  },
};
