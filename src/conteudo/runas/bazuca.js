import { bala, B } from '../../regras/balas.js';

export default {
  id: 'bazuca', nome: 'Bazuca', desc: 'A cada 6 tiros sai um foguete que explode em área.', peso: 16, cada: 6, forca: 2.4, proj: 1,
  joia: { nome: 'Bombona', desc: 'Foguete maior, que espalha mais 4 bombas.', forca: 1.5, tam: 1.3 },
  tiro(s, r, { dano, proj, tam, w }) {
    for (let p = 0; p < proj; p++) { const o = p - (proj - 1) / 2; bala(s, B.foguete, s.x + o * 0.7, -0.8, o * 1.6, -15 - (p % 2) * 2, dano, 1.9 * tam, 0, 3, w); }
    s.fx.disparo(2, s.x);
  },
};
