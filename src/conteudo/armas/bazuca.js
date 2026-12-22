import { bala, B } from '../../regras/balas.js';

export default {
  id: 'bazuca', nome: 'Bazuca', desc: 'Foguete lento que explode em área.',
  base: { dano: 13, cad: 0.42, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'tam'],
  evolui: { com: 'tam', nome: 'Bombona', desc: 'Cada foguete espalha mais 4 bombas.', muda: { dano: 1.6, cad: 1.3, tam: 1.3 } },
  atirar(s, w, wi, { dano, proj, tam }) {
    for (let p = 0; p < proj; p++) {
      const o = p - (proj - 1) / 2;
      bala(s, B.foguete, s.x + o * 0.7, -0.8, o * 1.6, -15 - (p % 2) * 2, dano, 1.9 * tam, 0, 3, wi);
    }
    s.fx.disparo(2, s.x);
  },
};
