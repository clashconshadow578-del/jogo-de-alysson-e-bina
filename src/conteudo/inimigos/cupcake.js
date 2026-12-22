import { perto } from '../../regras/grade.js';

export default {
  id: 'cupcake', nome: 'Cupcake Parrudo', hp: 58, vel: 0.8, dano: 22, r: 0.85, cor: '#ff9ed2', xp: 3, pesado: true,
  horda: (q) => q * 0.2,
  // cheirinho de bolo: a cada 2 segundos cura quem está em volta. Derrube primeiro!
  mover(s, i, dt, v) {
    if ((s.ecd[i] -= dt) <= 0) {
      s.ecd[i] = 2; let q = 0;
      perto(s, s.ex[i], s.ez[i], 2, (k) => { if (k !== i && s.ehp[k] < s.emax[k]) { s.ehp[k] = Math.min(s.emax[k], s.ehp[k] + s.emax[k] * 0.25); q++; } });
      if (q) s.fx.cheirinho(s.ex[i], s.ez[i]);
    }
    return v;
  },
};
