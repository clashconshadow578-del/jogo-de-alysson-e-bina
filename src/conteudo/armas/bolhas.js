import { bala, B } from '../../regras/balas.js';

export default {
  id: 'bolhas', nome: 'Bolhas', desc: 'Bolhas lentas que atravessam a horda e grudam nela.',
  base: { dano: 4, cad: 0.6, proj: 2, perf: 4, tam: 1 }, up: ['dano', 'cad', 'proj', 'tam'],
  evolui: { com: 'xp', nome: 'Banho de Espuma', desc: 'Bolhas enormes que estouram e espirram em volta.', muda: { dano: 1.7, cad: 1.4, proj: 2, tam: 1.3 } },
  atirar(s, w, wi, { dano, proj, perf, tam }) {
    for (let p = 0; p < proj; p++) {
      const o = p - (proj - 1) / 2;
      bala(s, B.bolha, s.x + o * 0.8, -1, o * 1.1 + (s.rng() - 0.5) * 1.5, -8.5 - s.rng() * 2, dano, 0.6 * tam, perf, 5, wi);
    }
    s.fx.disparo(7, s.x);
  },
};
