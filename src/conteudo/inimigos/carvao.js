export default {
  id: 'carvao', nome: 'Carvão Bravo', cor: '#ff5a1f', hp: 46, vel: 0.9, dano: 22, r: 0.8, xp: 3, pesado: true,
  horda: (q) => q * 0.24,
  // apagado anda devagar. Machucou até a metade? Acende e vem com tudo (ecd 99 = aceso)
  mover(s, i, dt, v) {
    if (s.ecd[i] >= 99) return v + 6.5;
    if (s.ehp[i] < s.emax[i] * 0.5) { s.ecd[i] = 99; s.fx.acendeu(s.ex[i], s.ez[i]); }
    return v;
  },
};
