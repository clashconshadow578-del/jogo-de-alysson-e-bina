import { ferir, CHEFE } from '../../regras/dano.js';

export default {
  id: 'grito', nome: 'Grito da Prilili', desc: 'A cada 7 tiros, ÑACA! A voz dela empurra e machuca tudo na frente.', secreta: true, cada: 7, forca: 1.8,
  joia: { nome: 'Karaokê do Caos', desc: 'O grito faz eco e pega o corredor inteiro.', forca: 1.5, tam: 1.5 },
  tiro(s, r, { dano, tam, w }) {
    const longe = 17 * tam, abre = r.joia ? 0.9 : 0.42;
    s.fx.grito(s.x, longe, abre, r.joia);
    for (let i = 0, n = s.n; i < n; i++) {
      if (s.ehp[i] <= 0 || s.ez[i] > 0.5 || s.ez[i] < -longe || Math.abs(s.ex[i] - s.x) > 1.5 - s.ez[i] * abre) continue;
      s.ekz[i] -= s.eelite[i] ? 3 : 9; ferir(s, i, dano, w);
    }
    const c = s.chefe; if (c && c.z > -longe - 12) ferir(s, CHEFE, dano * 1.5, w);
  },
};
