import { bala, B } from '../../regras/balas.js';

export default {
  id: 'chinelo', nome: 'Chinelo da Mãe', desc: 'Persegue, acerta e quica no próximo. Ninguém escapa.', secreta: true,
  base: { dano: 13, cad: 0.7, proj: 1, perf: 4, tam: 1 }, up: ['dano', 'cad', 'proj', 'perf'],
  evolui: { com: 'dano', nome: 'Chinelada Suprema', desc: 'Três chinelos de uma vez, e quem leva fica tonto.', muda: { dano: 1.7, cad: 1.3, proj: 2, perf: 4 } },
  atirar(s, w, wi, { dano, proj, perf, tam }) {
    for (let p = 0; p < proj; p++) { const o = p - (proj - 1) / 2; bala(s, B.chinelo, s.x + o * 0.6, -0.8, o * 7, -20, dano, 0.45 * tam, perf, 4, wi); }
    s.fx.disparo(4, s.x);
  },
};
