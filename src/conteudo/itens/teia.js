export default {
  id: 'teia', chefe: 'aranha',
  mod: {
    nome: 'Teia', desc: (f) => `Tiros têm ${5 * f}% de chance de prender o monstro. Preso, ele leva +25% de dano`,
    acertar(s, i, dano, w, f) { if (s.elento[i] > 0) dano *= 1.25; if (s.rng() < 0.05 * f) s.elento[i] = 2; return dano; },
  },
  itens: {
    cabeca: { nome: 'Tiara de Oito Olhos', stats: [['crit', 0.025], ['sorte', 0.08], ['xp', 0.06]] },
    corpo: { nome: 'Colete de Teia', stats: [['regen', 0.25], ['vida', 10], ['crit', 0.015]] },
    asas: { nome: 'Patas de Aranha', stats: [['cad', 0.06], ['tam', 0.04], ['sorte', 0.06]] },
    mao: { nome: 'Cospe-Teia', stats: [['cad', 0.06], ['dano', 0.05], ['crit', 0.02]] },
  },
};
