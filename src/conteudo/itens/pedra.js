import { explodir } from '../../regras/dano.js';
import { multHeroi } from '../../regras/atributos.js';

export default {
  id: 'pedra', chefe: 'golem',
  mod: {
    nome: 'Tremor', desc: (f) => `A cada 6 segundos um tremor de força ${f} fere e empurra quem chegou perto`,
    sempre(s, dt, f) { if ((s.tremorCd = (s.tremorCd ?? 6) - dt) <= 0 && (s.n || s.chefe)) { s.tremorCd = 6; explodir(s, s.x, -4, 6.5, 14 * f * multHeroi(s), 254); } },
  },
  itens: {
    cabeca: { nome: 'Elmo de Pedra', stats: [['arm', 0.8], ['vida', 10], ['ouro', 0.06]] },
    corpo: { nome: 'Peitoral de Pedra', stats: [['arm', 1.2], ['vida', 14], ['tam', 0.04]] },
    asas: { nome: 'Asas de Rocha', stats: [['tam', 0.06], ['dano', 0.05], ['arm', 0.6]] },
    mao: { nome: 'Canhão de Pedra', stats: [['dano', 0.1], ['tam', 0.04], ['critD', 0.08]] },
  },
};
