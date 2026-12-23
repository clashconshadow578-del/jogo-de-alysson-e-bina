import { bala, B } from '../../regras/balas.js';
import { forca, cada, maisForte, bater, MAGIA, pct } from '../../regras/magias.js';

export default {
  id: 'osso', chefe: 'caveirao',
  itens: {
    cabeca: {
      nome: 'Coroa do Caveirão', stats: [['critD', 0.12], ['xp', 0.06], ['sorte', 0.08]],
      mod: { nome: 'Mordida Fantasma', desc: (f) => `A cada 5 segundos uma caveira gigante morde o monstro mais forte, com força ${f}`,
        sempre(s, dt, f) { if (!cada(s, 'osso_cabeca', dt, 5)) return; const i = maisForte(s); if (i < 0) return; s.fx.magia('osso_cabeca', s.ex[i], s.ez[i]); bater(s, i, 26 * f); } },
    },
    corpo: {
      nome: 'Costelinha', stats: [['vida', 0.12], ['arm', 0.8], ['regen', 0.15]],
      mod: { nome: 'Osso Duro', desc: (f) => `Levou um golpe? ${5 + f} costelas saem voando em volta`,
        apanhar(s, d, f) { s.fx.magia('osso_corpo', s.x, 0); for (let k = 0; k < 5 + f; k++) { const a = (k / (4 + f) - 0.5) * 2.4; bala(s, B.osso, s.x, -0.4, Math.sin(a) * 17, -Math.cos(a) * 17, 9 * forca(s), 0.4, 2, 1.5, MAGIA); } return d; } },
    },
    asas: {
      nome: 'Asas de Osso', stats: [['cad', 0.05], ['ult', 0.06], ['critD', 0.1]],
      mod: { nome: 'Mãos do Além', desc: (f) => `A cada 30 abates, mãos saem do chão e seguram a horda por ${pct(0.8 + 0.4 * f)} segundos`,
        matar(s, x, z, f) { if ((s.relogio.maos = (s.relogio.maos || 0) + 1) < 30) return; s.relogio.maos = 0; for (let i = 0, q = 0; i < s.n; i++) if (s.ez[i] > -32) { s.elento[i] = Math.max(s.elento[i], 0.8 + 0.4 * f); s.ekz[i] -= 4; if (q++ < 12) s.fx.magia('osso_asas', s.ex[i], s.ez[i]); } if (!s.n) s.fx.magia('osso_asas', x, z); } },
    },
    mao: {
      nome: 'Fêmur Atirador', stats: [['dano', 0.08], ['critD', 0.1], ['crit', 0.02]],
      mod: { nome: 'Estilhaço', desc: (f) => `Monstro morto tem ${8 * f}% de chance de soltar 3 ossos`,
        matar(s, x, z, f) { if (s.rng() < 0.08 * f) { s.fx.magia('osso_mao', x, z); for (let k = -1; k <= 1; k++) bala(s, B.osso, x, z - 0.3, k * 5, -17, 6 * forca(s), 0.35, 1, 1.4, MAGIA); } } },
    },
  },
};
