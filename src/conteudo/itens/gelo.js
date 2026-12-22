import { ganharFadas } from '../../regras/fadas.js';

const pct = (v) => String(v).replace('.', ',');

export default {
  id: 'gelo', chefe: 'lich',
  mod: {
    nome: 'Necromancia', desc: (f) => `Monstro morto tem ${pct(1.5 * f)}% de chance de virar uma fadinha sua`,
    matar(s, x, z, f) { if (s.rng() < 0.015 * f) ganharFadas(s, 1); },
  },
  itens: {
    cabeca: { nome: 'Coroa do Lich', stats: [['xp', 0.08], ['ult', 0.06], ['soldDano', 0.08]] },
    corpo: { nome: 'Cachecol do Resfriado', stats: [['vida', 14], ['regen', 0.2], ['soldDano', 0.08]] },
    asas: { nome: 'Asas de Gelo', stats: [['soldDano', 0.1], ['soldIni', 1], ['cad', 0.04]] },
    mao: { nome: 'Cajado Gelado', stats: [['soldDano', 0.12], ['dano', 0.05], ['soldIni', 1]] },
  },
};
