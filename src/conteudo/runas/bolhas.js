import { bala, B } from '../../regras/balas.js';

export default {
  id: 'bolhas', nome: 'Bolhas', desc: 'A cada 4 tiros, bolhas lentas que atravessam a horda e grudam nela.', cada: 4, forca: 0.7, proj: 2, perf: 4,
  joia: { nome: 'Banho de Espuma', desc: 'Bolhas enormes que estouram e espirram em volta.', forca: 1.5, tam: 1.3, proj: 1 },
  tiro(s, r, { dano, proj, perf, tam, w }) {
    for (let p = 0; p < proj; p++) { const o = p - (proj - 1) / 2; bala(s, B.bolha, s.x + o * 0.8, -1, o * 1.1 + (s.rng() - 0.5) * 1.5, -8.5 - s.rng() * 2, dano, 0.6 * tam, perf, 5, w); }
    s.fx.disparo(7, s.x);
  },
};
