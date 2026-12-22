import { bala, B } from '../../regras/balas.js';

export default {
  id: 'escopeta', nome: 'Escopeta', desc: 'Leque de chumbo. Devasta de perto.',
  base: { dano: 3, cad: 0.7, proj: 5, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'perf'],
  evolui: { com: 'dano', nome: 'Bafo de Chumbo', desc: 'O leque alcança a masmorra inteira.', muda: { dano: 1.8, cad: 1.5, proj: 4, perf: 2 } },
  atirar(s, w, wi, { dano, proj, perf }) {
    const abre = Math.min(0.13, 0.9 / proj);
    for (let p = 0; p < proj; p++) {
      const a = (p - (proj - 1) / 2) * abre;
      bala(s, B.chumbo, s.x, -0.8, Math.sin(a) * 26, -Math.cos(a) * 26, dano, 0.22, perf, w.evo ? 1.7 : 0.62, wi);
    }
    s.fx.disparo(1, s.x);
  },
};
