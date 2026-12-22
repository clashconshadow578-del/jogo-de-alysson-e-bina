import { bala, B } from '../../regras/balas.js';

export default {
  id: 'drone', nome: 'Vaga-lumes', desc: 'Miram sozinhos no inimigo mais perto.',
  base: { dano: 2.6, cad: 1.7, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'perf'],
  evolui: { com: 'sorte', nome: 'Enxame da Sorte', desc: 'Uma nuvem de vaga-lumes que atravessa tudo.', muda: { dano: 1.7, cad: 1.5, proj: 3, perf: 2 } },
  atirar(s, w, wi, { dano, proj, perf }) {
    for (let p = 0; p < proj; p++)
      bala(s, B.drone, s.x + (p % 2 ? 1 : -1) * 1.3, 0.2, (s.rng() - 0.5) * 8, -16, dano, 0.25, perf, 2.4, wi);
    s.fx.disparo(3, s.x);
  },
};
