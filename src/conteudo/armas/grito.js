import { ferir, CHEFE } from '../../regras/dano.js';

export default {
  id: 'grito', nome: 'Grito da Prilili', desc: 'ÑACA! A voz dela empurra e machuca tudo na frente.', secreta: true,
  base: { dano: 9, cad: 0.5, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'tam'],
  evolui: { com: 'vida', nome: 'Karaokê do Caos', desc: 'O grito faz eco e pega o corredor inteiro.', muda: { dano: 2.2, cad: 1.5, tam: 1.5 } },
  atirar(s, w, wi, { dano, tam }) {
    const longe = 17 * tam, abre = w.evo ? 0.9 : 0.42;
    s.fx.grito(s.x, longe, abre, w.evo);
    for (let i = 0, n = s.n; i < n; i++) {
      if (s.ehp[i] <= 0 || s.ez[i] > 0.5 || s.ez[i] < -longe || Math.abs(s.ex[i] - s.x) > 1.5 - s.ez[i] * abre) continue;
      s.ekz[i] -= s.eelite[i] ? 3 : 9; ferir(s, i, dano, wi);
    }
    const c = s.chefe; if (c && c.z > -longe - 12) ferir(s, CHEFE, dano * 1.5, wi);
  },
};
