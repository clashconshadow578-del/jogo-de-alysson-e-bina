import { bala, B } from '../../regras/balas.js';
import { curar } from '../../regras/atributos.js';

export default {
  id: 'bumerangue', nome: 'Bumerangue', desc: 'A cada 5 tiros, um bumerangue que vai, volta e corta tudo no caminho.', estrela: true, cada: 5, forca: 1.3, proj: 1,
  joia: { nome: 'Bumerangue Vampiro', desc: 'Um a mais, e cada arremesso devolve um pouco de vida.', forca: 1.4, tam: 1.3, proj: 1 },
  tiro(s, r, { dano, proj, tam, w }) {
    for (let p = 0; p < proj; p++) { const o = p - (proj - 1) / 2; bala(s, B.bumerangue, s.x + o * 0.6, -0.8, o * 3.2, -22, dano, 0.65 * tam, 9999, 2.6, w); }
    if (r.joia) curar(s, s.S.vida * 0.01);
    s.fx.disparo(4, s.x);
  },
};
