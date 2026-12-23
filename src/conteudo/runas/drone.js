import { bala, B } from '../../regras/balas.js';

export default {
  id: 'drone', nome: 'Vaga-lumes', desc: 'A cada 3 tiros, vaga-lumes que miram sozinhos no mais perto.', cada: 3, forca: 0.8, proj: 1,
  joia: { nome: 'Enxame da Sorte', desc: 'Uma nuvem de vaga-lumes que atravessa tudo.', forca: 1.2, proj: 2, perf: 2 },
  tiro(s, r, { dano, proj, perf, w }) {
    for (let p = 0; p < proj; p++) bala(s, B.drone, s.x + (p % 2 ? 1 : -1) * 0.5, -0.8, (s.rng() - 0.5) * 12, -14, dano, 0.25, perf, 2.4, w);
    s.fx.disparo(3, s.x);
  },
};
