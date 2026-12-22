export default {
  id: 'fogo', chefe: 'dragao',
  mod: {
    nome: 'Brasa', desc: (f) => `Tiros têm ${5 * f}% de chance de explodir`,
    // 254 = dano que já veio de explosão: não explode de novo
    acertar(s, i, dano, w, f) { if (w !== 254 && s.bombas.length < 40 && s.rng() < 0.05 * f) s.bombas.push({ x: s.ex[i], z: s.ez[i], r: 1.8, d: dano * 0.7, t: 0.05, w: 254 }); return dano; },
  },
  itens: {
    cabeca: { nome: 'Chifres do Dragão', stats: [['dano', 0.08], ['crit', 0.02], ['ouro', 0.06]] },
    corpo: { nome: 'Couraça de Escamas', stats: [['vida', 16], ['dano', 0.05], ['arm', 0.6]] },
    asas: { nome: 'Asas do Dragão', stats: [['cad', 0.07], ['dano', 0.06], ['tam', 0.04]] },
    mao: { nome: 'Bafo Portátil', stats: [['dano', 0.13], ['cad', 0.04], ['crit', 0.02]] },
  },
};
