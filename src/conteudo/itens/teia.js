import { bala, B } from '../../regras/balas.js';
import { forca, emVolta, MAGIA, pct } from '../../regras/magias.js';

export default {
  id: 'teia', chefe: 'aranha',
  itens: {
    cabeca: {
      nome: 'Tiara de Oito Olhos', stats: [['crit', 0.025], ['sorte', 0.08], ['xp', 0.06]],
      mod: { nome: 'Oito Olhares', desc: (f) => `Monstro com a vida cheia leva +${25 * f}% de dano no primeiro tiro`,
        acertar(s, i, dano, w, f) { if (s.ehp[i] < s.emax[i]) return dano; s.fx.magia('teia_cabeca', s.ex[i], s.ez[i]); return dano * (1 + 0.25 * f); } },
    },
    corpo: {
      nome: 'Colete de Teia', stats: [['regen', 0.25], ['vida', 0.10], ['crit', 0.015]],
      mod: { nome: 'Casulo', desc: (f) => `Levou um golpe? Uma teia gigante gruda quem está perto por ${pct(1 + 0.5 * f)} segundos`,
        apanhar(s, d, f) { s.fx.magia('teia_corpo', s.x, -4); emVolta(s, s.x, -4, 9, (i) => { s.elento[i] = Math.max(s.elento[i], 1 + 0.5 * f); s.ekz[i] -= 5; }); return d; } },
    },
    asas: {
      nome: 'Patas de Aranha', stats: [['cad', 0.06], ['tam', 0.04], ['sorte', 0.06]],
      mod: { nome: 'Filhotes', desc: (f) => `Monstro morto tem ${4 * f}% de chance de soltar uma aranhinha que corre atrás de outro`,
        matar(s, x, z, f) { if (s.rng() < 0.04 * f) { s.fx.magia('teia_asas', x, z); bala(s, B.aranhinha, x, z, (s.rng() - 0.5) * 8, -6, 14 * forca(s), 0.4, 2, 4, MAGIA); } } },
    },
    mao: {
      nome: 'Cospe-Teia', stats: [['cad', 0.06], ['dano', 0.05], ['crit', 0.02]],
      mod: { nome: 'Teia', desc: (f) => `Tiros têm ${4 * f}% de chance de prender o monstro. Preso, ele leva +25% de dano`,
        acertar(s, i, dano, w, f) { if (s.elento[i] > 0) dano *= 1.25; if (s.rng() < 0.04 * f) { s.elento[i] = 2; s.fx.magia('teia_mao', s.ex[i], s.ez[i]); } return dano; } },
    },
  },
};
