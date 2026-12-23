import { bala, B } from '../../regras/balas.js';
import { cada, temAlvo, emVolta, proximos, lugar, bater, forca, MAGIA, pct } from '../../regras/magias.js';

export default {
  id: 'coral', chefe: 'polvo',
  itens: {
    cabeca: {
      nome: 'Polvo de Estimação', stats: [['tam', 0.05], ['xp', 0.07], ['sorte', 0.08]],
      mod: { nome: 'Jato de Tinta', desc: (f) => `A cada 6 segundos ele cospe tinta, e quem é pego anda para trás por ${pct(0.6 + 0.2 * f)} segundos`,
        sempre(s, dt, f) { if (!s.n || !cada(s, 'coral_cabeca', dt, 6)) return; s.fx.magia('coral_cabeca', s.x, -7); emVolta(s, s.x, -8, 7, (i) => { s.ekz[i] -= (s.eelite[i] ? 6 : 14) + 3 * f; s.elento[i] = Math.max(s.elento[i], 0.6 + 0.2 * f); }); } },
    },
    corpo: {
      nome: 'Escafandro', stats: [['vida', 0.18], ['arm', 0.9], ['regen', 0.2]],
      mod: { nome: 'Bolha de Ar', desc: (f) => `Uma bolha segura um golpe inteiro e volta em ${16 - 2 * f} segundos`,
        sempre(s, dt) { if (s.bolhaCd > 0) s.bolhaCd -= dt; s.bolha = !(s.bolhaCd > 0); },
        apanhar(s, d, f) { if (s.bolhaCd > 0) return d; s.bolhaCd = 16 - 2 * f; s.bolha = false; s.fx.magia('coral_corpo', s.x, 0); return 0; } },
    },
    asas: {
      nome: 'Barbatanas', stats: [['cad', 0.06], ['tam', 0.05], ['dano', 0.05]],
      mod: { nome: 'Cardume', desc: (f) => `A cada 4 segundos ${2 + f} peixinhos atravessam a horda`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'coral_asas', dt, 4)) return; s.fx.magia('coral_asas', s.x, 0); for (let k = 0; k < 2 + f; k++) bala(s, B.peixinho, s.x + (k - (1 + f) / 2) * 0.9, (k % 2) * 0.8, 0, -13, 8 * forca(s), 0.45, 5, 4, MAGIA); } },
    },
    mao: {
      nome: 'Tridente de Coral', stats: [['dano', 0.11], ['tam', 0.05], ['crit', 0.02]],
      mod: { nome: 'Abraço do Polvo', desc: (f) => `A cada 3 segundos tentáculos agarram os ${1 + f} monstros mais perto`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'coral_mao', dt, 3)) return; for (const i of proximos(s, 1 + f)) { const [x, z] = lugar(s, i); s.fx.magia('coral_mao', x, z); if (i >= 0) s.elento[i] = 1.5; bater(s, i, 18); } } },
    },
  },
};
