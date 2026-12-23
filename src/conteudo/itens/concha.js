import { moeda } from '../../regras/dano.js';
import { cada, maisForte, bater, forca, pct } from '../../regras/magias.js';

export default {
  id: 'concha', chefe: 'siri',
  itens: {
    cabeca: {
      nome: 'Chapéu de Siri', stats: [['arm', 0.7], ['ouro', 0.07], ['vida', 0.10]],
      mod: { nome: 'Beliscão', desc: (f) => `A cada 4 segundos uma pinça arranca ${10 * f}% da vida do monstro mais forte (elite perde menos)`,
        sempre(s, dt, f) { if (!cada(s, 'concha_cabeca', dt, 4)) return; const i = maisForte(s); if (i < 0) return; s.fx.magia('concha_cabeca', s.ex[i], s.ez[i]); bater(s, i, 8 * f + s.emax[i] * (s.eelite[i] ? 0.02 : 0.1) * f / forca(s)); } },
    },
    corpo: {
      nome: 'Boia de Patinho', stats: [['vida', 0.15], ['regen', 0.2], ['arm', 0.6]],
      mod: { nome: 'Quá!', desc: (f) => `${7 * f}% de chance do golpe quicar na boia sem machucar`,
        apanhar(s, d, f) { if (s.rng() >= 0.07 * f) return d; s.fx.magia('concha_corpo', s.x, 0); return 0; } },
    },
    asas: {
      nome: 'Asas de Concha', stats: [['ouro', 0.08], ['cad', 0.05], ['vida', 0.10]],
      mod: { nome: 'Pérola', desc: (f) => `Monstro morto tem ${pct(1.5 * f)}% de chance de deixar uma pérola que vale 5 moedas`,
        matar(s, x, z, f) { if (s.rng() < 0.015 * f) { s.fx.magia('concha_asas', x, z); moeda(s, x, z, 5); } } },
    },
    mao: {
      nome: 'Pinça Mecânica', stats: [['dano', 0.09], ['crit', 0.02], ['ouro', 0.05]],
      mod: { nome: 'Maré', desc: (f) => `A cada 7 segundos uma onda de força ${f} empurra todo mundo para trás`,
        sempre(s, dt, f) { if (!s.n || !cada(s, 'concha_mao', dt, 7)) return; s.fx.magia('concha_mao', s.x, 0); for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] > -24) { s.ekz[i] -= (s.eelite[i] ? 8 : 18) * (1 + 0.12 * f); s.elento[i] = Math.max(s.elento[i], 0.6 + 0.2 * f); } } },
    },
  },
};
