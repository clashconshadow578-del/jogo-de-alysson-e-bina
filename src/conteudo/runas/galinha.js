import { bala, B } from '../../regras/balas.js';

export default {
  id: 'galinha', nome: 'Galinha Explosiva', desc: 'A cada 7 tiros sai uma galinha que corre atrás de um monstro e... bum.', cada: 7, forca: 2.8, proj: 1,
  joia: { nome: 'Galinheiro Nuclear', desc: 'Cada galinha solta 3 pintinhos que também explodem.', forca: 1.4, tam: 1.2 },
  tiro(s, r, { dano, proj, tam, w }) {
    for (let p = 0; p < proj; p++) { const o = p - (proj - 1) / 2; bala(s, B.galinha, s.x + o * 0.9, -0.8, o * 2.5, -11, dano, 2.1 * tam, 0, 4, w); }
    s.fx.disparo(8, s.x);
  },
};
