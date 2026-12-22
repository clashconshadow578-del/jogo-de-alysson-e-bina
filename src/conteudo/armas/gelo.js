import { ferir, CHEFE } from '../../regras/dano.js';

export default {
  id: 'gelo', nome: 'Nevasca', desc: 'Onda gelada que fere e deixa lento.',
  base: { dano: 6, cad: 0.36, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'tam'],
  evolui: { com: 'regen', nome: 'Era do Gelo', desc: 'Onda gigante. Quem já está gelado leva o dobro.', muda: { dano: 2.5, cad: 1.6, tam: 1.5 } },
  atirar(s, w, wi, { dano, tam }) {
    const r = 6.5 * tam;
    s.fx.nevasca(s.x, 0, r, w.evo);
    for (let i = 0, n = s.n; i < n; i++) {
      const dx = s.ex[i] - s.x, dz = s.ez[i];
      if (s.ehp[i] <= 0 || dx * dx + dz * dz >= r * r) continue;
      const dobro = w.evo && s.elento[i] > 0 ? 2 : 1;
      s.elento[i] = w.evo ? 4 : 2.2; s.ekz[i] -= 2;
      ferir(s, i, dano * dobro, wi);
    }
    const c = s.chefe; // no chefão a onda chega um pouco mais longe, senão nunca acertaria
    if (c && Math.hypot(c.x - s.x, c.z) < r + c.r + 12) ferir(s, CHEFE, dano, wi);
  },
};
