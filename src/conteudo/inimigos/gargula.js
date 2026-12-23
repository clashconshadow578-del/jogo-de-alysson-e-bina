export default {
  id: 'gargula', nome: 'Gárgula Dorminhoca', cor: '#8f96a4', hp: 12, vel: 2.4, dano: 10, r: 0.5, reto: true, voa: true,
  // dormindo é pedra e quase não sente. De perto acorda e desce voando, bem mais rápida (ecd 99 = acordada)
  defender: (s, i, dano) => (s.ecd[i] >= 99 ? dano : dano * 0.25),
  mover(s, i, dt, v, lento) {
    if (s.ecd[i] < 99) { if (s.ez[i] < -24) return v; s.ecd[i] = 99; s.eflash[i] = 1; s.fx.acordou(s.ex[i], s.ez[i]); }
    s.ecd[i] += dt; s.ey[i] = Math.min(0.9, (s.ecd[i] - 99) * 1.6); return v * 1.7;
  },
};
