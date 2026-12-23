// Itens secretos: só o Ladrão de Tesouro carrega, e já nascem raros.
import { bala, B } from '../../regras/balas.js';
import { curar } from '../../regras/atributos.js';
import { cada, forca, MAGIA, pct } from '../../regras/magias.js';

export default {
  id: 'segredo', secreto: true,
  itens: {
    cabeca: {
      nome: 'Tiara do Cochicho', stats: [['sorte', 0.14], ['xp', 0.1], ['crit', 0.03]],
      mod: { nome: 'Cochicho', desc: (f) => `A cada 9 segundos a Prilili cochicha uma fofoca e os monstros param ${pct(0.6 * f)} segundos para ouvir`,
        sempre(s, dt, f) { if (!s.n || !cada(s, 'segredo_cabeca', dt, 9)) return; s.congela = Math.max(s.congela, 0.6 * f); s.fx.magia('segredo_cabeca', s.x, 0); } },
    },
    corpo: {
      nome: 'Pijama da Soneca', stats: [['vida', 0.24], ['regen', 0.3], ['arm', 1]],
      mod: { nome: 'Soneca Boa', desc: (f) => `4 segundos sem apanhar e ela recupera ${f}% da vida por segundo`,
        sempre(s, dt, f) {
          if (s.sonecaR !== s.recebido) { s.sonecaR = s.recebido; s.sonecaT = 0; }
          if ((s.sonecaT += dt) > 4 && s.vida < s.S.vida) { curar(s, s.S.vida * 0.01 * f * dt); if (cada(s, 'segredo_corpo', dt, 0.7)) s.fx.magia('segredo_corpo', s.x, 0); }
        } },
    },
    asas: {
      nome: 'Asas de Vaga-lume Rei', stats: [['cad', 0.09], ['ult', 0.1], ['dano', 0.07]],
      mod: { nome: 'Alma Penada', desc: (f) => `Monstro morto tem ${6 * f}% de chance de soltar uma alminha que persegue outro`,
        matar(s, x, z, f) { if (s.rng() < 0.06 * f) { s.fx.magia('segredo_asas', x, z); bala(s, B.alma, x, z, 0, -10, 16 * forca(s), 0.4, 1, 2.8, MAGIA); } } },
    },
    mao: {
      nome: 'Varinha do Puf', stats: [['dano', 0.15], ['critD', 0.16], ['tam', 0.06]],
      mod: { nome: 'Puf!', desc: (f) => `Tiros têm ${pct(0.8 * f)}% de chance de fazer o monstro sumir na hora`,
        acertar(s, i, dano, w, f) { if (s.eelite[i] || s.t < (s.relogio.adeus || 0) || s.rng() >= 0.008 * f) return dano; s.relogio.adeus = s.t + 0.5; s.fx.magia('segredo_mao', s.ex[i], s.ez[i]); return Math.max(dano, s.ehp[i] * 1.01); } },
    },
  },
};
