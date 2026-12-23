import { ferir, CHEFE } from '../../regras/dano.js';

export default {
  id: 'gelo', nome: 'Nevasca', desc: 'A cada 8 tiros, uma onda gelada que fere e deixa lento.', cada: 8, forca: 1.5,
  joia: { nome: 'Era do Gelo', desc: 'Onda gigante. Quem já está gelado leva o dobro.', forca: 1.5, tam: 1.5 },
  tiro(s, r, { dano, tam, w }) {
    const R = 6.5 * tam;
    s.fx.nevasca(s.x, 0, R, r.joia);
    for (let i = 0, n = s.n; i < n; i++) {
      const dx = s.ex[i] - s.x, dz = s.ez[i];
      if (s.ehp[i] <= 0 || dx * dx + dz * dz >= R * R) continue;
      const dobro = r.joia && s.elento[i] > 0 ? 2 : 1;
      s.elento[i] = r.joia ? 4 : 2.2; s.ekz[i] -= 2;
      ferir(s, i, dano * dobro, w);
    }
    const c = s.chefe; // no chefão a onda chega um pouco mais longe, senão nunca acertaria
    if (c && Math.hypot(c.x - s.x, c.z) < R + c.r + 12) ferir(s, CHEFE, dano, w);
  },
};
