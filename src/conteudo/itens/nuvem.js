import { RITMO } from '../ritmo.js';
import { bala, B } from '../../regras/balas.js';
import { cada, temAlvo, proximos, lugar, bater, forca, MAGIA } from '../../regras/magias.js';

export default {
  id: 'nuvem', chefe: 'trovoada',
  itens: {
    cabeca: {
      nome: 'Bobes da Trovoada', stats: [['critD', 0.12], ['cad', 0.04], ['ult', 0.06]],
      mod: { nome: 'Tempestade Particular', desc: (f) => `A cada 3 segundos cai raio do céu em ${f} ${f > 1 ? 'monstros' : 'monstro'}`,
        sempre(s, dt, f) { if (!s.n || !cada(s, 'nuvem_cabeca', dt, 3)) return; for (let k = 0; k < f; k++) { const i = Math.floor(s.rng() * s.n); if (s.ehp[i] <= 0 || s.ez[i] < -RITMO.vista) continue; s.fx.magia('nuvem_cabeca', s.ex[i], s.ez[i]); bater(s, i, 24); } } },
    },
    corpo: {
      nome: 'Robe de Nuvem', stats: [['vida', 0.14], ['ult', 0.07], ['regen', 0.2]],
      mod: { nome: 'Choque de Volta', desc: (f) => `Levou um golpe? O choque volta em ${2 + f} monstros`,
        apanhar(s, d, f) { s.fx.magia('nuvem_corpo', s.x, 0, s.x, 0); for (const i of proximos(s, 2 + f, 16)) { const [x, z] = lugar(s, i); s.fx.magia('nuvem_corpo', s.x, 0, x, z); bater(s, i, 20); } return d; } },
    },
    asas: {
      nome: 'Asas de Anjo', stats: [['cad', 0.07], ['critD', 0.1], ['ult', 0.05]],
      mod: { nome: 'Chuva de Penas', desc: (f) => `As asas soltam ${1 + f} penas cortantes a cada 2 segundos`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'nuvem_asas', dt, 2)) return; s.fx.magia('nuvem_asas', s.x, 0); for (let k = 0; k <= f; k++) { const o = k - f / 2; bala(s, B.pena, s.x + o * 0.5, 0, o * 2.4, -19, 7 * forca(s), 0.4, 2, 2.4, MAGIA); } } },
    },
    mao: {
      nome: 'Harpa Elétrica', stats: [['dano', 0.09], ['critD', 0.12], ['cad', 0.04]],
      mod: { nome: 'Acorde Elétrico', desc: (f) => `Tiros têm ${3 * f}% de chance de triplicar o dano com um acorde`,
        acertar(s, i, dano, w, f) { if (s.rng() >= 0.03 * f) return dano; s.fx.magia('nuvem_mao', s.ex[i], s.ez[i]); return dano * 3; } },
    },
  },
};
