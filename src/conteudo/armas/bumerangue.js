import { bala, B } from '../../regras/balas.js';
import { curar } from '../../regras/atributos.js';

export default {
  id: 'bumerangue', nome: 'Bumerangue', desc: 'Vai, volta e corta tudo no caminho.', estrela: true,
  base: { dano: 7, cad: 0.6, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'tam'],
  evolui: { com: 'vida', nome: 'Bumerangue Vampiro', desc: 'Cada arremesso devolve um pouco de vida.', muda: { dano: 1.8, cad: 1.3, proj: 2, tam: 1.3 } },
  atirar(s, w, wi, { dano, proj, tam }) {
    for (let p = 0; p < proj; p++) {
      const o = p - (proj - 1) / 2;
      bala(s, B.bumerangue, s.x + o * 0.6, -0.8, o * 3.2, -22, dano, 0.65 * tam, 9999, 2.6, wi);
    }
    if (w.evo) curar(s, s.S.vida * 0.01);
    s.fx.disparo(4, s.x);
  },
};
