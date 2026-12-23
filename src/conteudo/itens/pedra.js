import { bala, B } from '../../regras/balas.js';
import { cada, temAlvo, emVolta, bater, forca, MAGIA } from '../../regras/magias.js';
import { explodir } from '../../regras/dano.js';

export default {
  id: 'pedra', chefe: 'golem',
  itens: {
    cabeca: {
      nome: 'Elmo de Pedra', stats: [['arm', 0.8], ['vida', 0.10], ['ouro', 0.06]],
      mod: { nome: 'Cabeça Dura', desc: (f) => `Nenhum golpe tira mais de ${30 - 4 * f}% da vida de uma vez`,
        apanhar(s, d, f) { const max = s.S.vida * (0.3 - 0.04 * f); if (d <= max) return d; s.fx.magia('pedra_cabeca', s.x, 0); return max; } },
    },
    corpo: {
      nome: 'Peitoral de Pedra', stats: [['arm', 1.2], ['vida', 0.14], ['tam', 0.04]],
      mod: { nome: 'Espinhos de Rocha', desc: (f) => `Levou um golpe? Pedras de força ${f} brotam do chão na frente dela`,
        apanhar(s, d, f) { s.fx.magia('pedra_corpo', s.x, -4); emVolta(s, s.x, -4.5, 5.5, (i) => { s.ekz[i] -= s.eelite[i] ? 4 : 11; bater(s, i, 22 * f); }); return d; } },
    },
    asas: {
      nome: 'Asas de Rocha', stats: [['tam', 0.06], ['dano', 0.05], ['arm', 0.6]],
      mod: { nome: 'Pedregulho', desc: (f) => `A cada 5 segundos uma pedra de força ${f} rola atropelando a fila inteira`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'pedra_asas', dt, 5)) return; s.fx.magia('pedra_asas', s.x, 0); bala(s, B.pedregulho, s.x, -0.6, 0, -12, 14 * f * forca(s), 1, 99, 5, MAGIA); } },
    },
    mao: {
      nome: 'Canhão de Pedra', stats: [['dano', 0.1], ['tam', 0.04], ['critD', 0.08]],
      mod: { nome: 'Tremor', desc: (f) => `A cada 6 segundos um tremor de força ${f} fere e empurra quem chegou perto`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'pedra_mao', dt, 6)) return; s.fx.magia('pedra_mao', s.x, -4); explodir(s, s.x, -4, 6.5, 12 * f * forca(s), MAGIA); } },
    },
  },
};
