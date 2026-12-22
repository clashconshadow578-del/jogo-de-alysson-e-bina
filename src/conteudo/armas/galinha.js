import { bala, B } from '../../regras/balas.js';

export default {
  id: 'galinha', nome: 'Galinha Explosiva', desc: 'Corre atrás de um monstro e... bum.',
  base: { dano: 16, cad: 0.4, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'tam'],
  evolui: { com: 'sold', nome: 'Galinheiro Nuclear', desc: 'Cada galinha solta 3 pintinhos que também explodem.', muda: { dano: 1.6, cad: 1.4, proj: 1, tam: 1.2 } },
  atirar(s, w, wi, { dano, proj, tam }) {
    for (let p = 0; p < proj; p++) { const o = p - (proj - 1) / 2; bala(s, B.galinha, s.x + o * 0.9, -0.8, o * 2.5, -11, dano, 2.1 * tam, 0, 4, wi); }
    s.fx.disparo(8, s.x);
  },
};
