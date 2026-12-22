import { bala, B } from '../../regras/balas.js';
import { multHeroi } from '../../regras/atributos.js';

export default {
  id: 'osso', chefe: 'caveirao',
  mod: {
    nome: 'Estilhaço', desc: (f) => `Monstro morto tem ${12 * f}% de chance de soltar 3 ossos`,
    matar(s, x, z, f) { if (s.rng() < 0.12 * f) for (let k = -1; k <= 1; k++) bala(s, B.osso, x, z - 0.3, k * 5, -17, 6 * multHeroi(s), 0.35, 1, 1.4, 254); },
  },
  itens: {
    cabeca: { nome: 'Coroa do Caveirão', stats: [['critD', 0.12], ['xp', 0.06], ['sorte', 0.08]] },
    corpo: { nome: 'Costelinha', stats: [['vida', 12], ['arm', 0.8], ['regen', 0.15]] },
    asas: { nome: 'Asas de Osso', stats: [['cad', 0.05], ['ult', 0.06], ['critD', 0.1]] },
    mao: { nome: 'Fêmur Atirador', stats: [['dano', 0.08], ['critD', 0.1], ['crit', 0.02]] },
  },
};
