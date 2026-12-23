import { bala, B } from '../../regras/balas.js';
import { cada, temAlvo, forca, bater, MAGIA } from '../../regras/magias.js';

export default {
  id: 'gelo', chefe: 'lich',
  itens: {
    cabeca: {
      nome: 'Coroa do Lich', stats: [['xp', 0.08], ['ult', 0.06], ['critD', 0.1]],
      mod: { nome: 'Lascas da Coroa', desc: (f) => `${1 + f} lascas de gelo saem da coroa a cada 3 segundos, caçando e deixando lento`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'gelo_cabeca', dt, 3)) return; s.fx.magia('gelo_cabeca', s.x, 0); for (let k = 0; k <= f; k++) { const a = (k / f - 0.5) * 2.6; bala(s, B.lasca, s.x + Math.sin(a), -0.3, Math.sin(a) * 9, -Math.cos(a) * 9, 9 * forca(s), 0.4, 0, 3, MAGIA); } } },
    },
    corpo: {
      nome: 'Cachecol do Resfriado', stats: [['vida', 0.14], ['regen', 0.2], ['arm', 0.6]],
      mod: { nome: 'Atchim!', desc: (f) => `A cada 7 segundos ela espirra uma nevasca de força ${f}`,
        sempre(s, dt, f) { if (!s.n || !cada(s, 'gelo_corpo', dt, 7)) return; s.fx.magia('gelo_corpo', s.x, 0); for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && s.ez[i] > -15 && s.ez[i] < 1 && Math.abs(s.ex[i] - s.x) < 1.2 - s.ez[i] * 0.4) { s.elento[i] = 2.2; s.ekz[i] -= s.eelite[i] ? 4 : 12; bater(s, i, 14 * f); } } },
    },
    asas: {
      nome: 'Asas de Gelo', stats: [['cad', 0.07], ['ult', 0.06], ['dano', 0.05]],
      mod: { nome: 'Chuva de Lascas', desc: (f) => `Monstro morto tem ${4 * f}% de chance de estourar em 3 lascas de gelo que caçam os outros`,
        matar(s, x, z, f) { if (s.rng() >= 0.04 * f || z > 0) return; s.fx.magia('gelo_asas', x, z); for (let k = -1; k < 2; k++) bala(s, B.lasca, x, z, k * 8, -7, 7 * forca(s), 0.4, 0, 2.4, MAGIA); } },
    },
    mao: {
      nome: 'Cajado Gelado', stats: [['dano', 0.12], ['crit', 0.02], ['cad', 0.04]],
      mod: { nome: 'Estátua', desc: (f) => `Monstro comum com menos de ${8 * f}% da vida congela e quebra na hora`,
        acertar(s, i, dano, w, f) { if (s.eelite[i] || s.ehp[i] - dano <= 0 || s.ehp[i] - dano > s.emax[i] * 0.08 * f) return dano; s.fx.magia('gelo_mao', s.ex[i], s.ez[i]); return s.ehp[i] * 1.01; } },
    },
  },
};
