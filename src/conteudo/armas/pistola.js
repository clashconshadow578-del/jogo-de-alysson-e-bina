import { bala, B } from '../../regras/balas.js';

export default {
  id: 'pistola', nome: 'Pistolinha', desc: 'Tiro reto. Fraca e lenta, mas é o que tem.',
  base: { dano: 4, cad: 1.1, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'perf'],
  evolui: { com: 'cad', nome: 'Metranca Sem Freio', desc: 'Vira uma metralhadora que fura fila de monstro.', muda: { dano: 1.6, cad: 2.4, proj: 1, perf: 3 } },
  atirar(s, w, wi, { dano, proj, perf }) {
    for (let p = 0; p < proj; p++) {
      const o = p - (proj - 1) / 2;
      bala(s, B.bala, s.x + 0.35 + o * 0.26, -0.8, o * 0.55, -30, dano, 0.22, perf, 1.7, wi);
    }
    s.fx.disparo(0, s.x + 0.35);
  },
};
