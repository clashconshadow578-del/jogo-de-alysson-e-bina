import { bala, B } from '../../regras/balas.js';
import { cada, temAlvo, emVolta, bater, forca, MAGIA } from '../../regras/magias.js';

export default {
  id: 'fogo', chefe: 'dragao',
  itens: {
    cabeca: {
      nome: 'Chifres do Dragão', stats: [['dano', 0.08], ['crit', 0.02], ['ouro', 0.06]],
      mod: { nome: 'Chifrada', desc: (f) => `Monstro chegou perto? Uma chifrada de fogo de força ${f} joga ele longe (a cada 4 segundos)`,
        sempre(s, dt, f) {
          if ((s.relogio.chifre = (s.relogio.chifre || 0) - dt) > 0) return;
          let tem = false; emVolta(s, s.x, -1, 3.2, () => { tem = true; }); if (!tem) return;
          s.relogio.chifre = 4; s.fx.magia('fogo_cabeca', s.x, -1.5); emVolta(s, s.x, -2, 5, (i) => { s.ekz[i] -= s.eelite[i] ? 9 : 24; bater(s, i, 20 * f); });
        } },
    },
    corpo: {
      nome: 'Couraça de Escamas', stats: [['vida', 0.16], ['dano', 0.05], ['arm', 0.6]],
      mod: { nome: 'Pele de Brasa', desc: (f) => `Quem encosta queima: ${6 * f} de dano por segundo em volta dela`,
        sempre(s, dt, f) { if (!cada(s, 'fogo_corpo', dt, 0.5)) return; let q = 0; emVolta(s, s.x, -0.5, 3.4, (i) => { q++; bater(s, i, 3 * f); }); if (q) s.fx.magia('fogo_corpo', s.x, 0); } },
    },
    asas: {
      nome: 'Asas do Dragão', stats: [['cad', 0.07], ['dano', 0.06], ['tam', 0.04]],
      mod: { nome: 'Sopro das Asas', desc: (f) => `A cada 3 segundos as asas cospem ${1 + Math.ceil(f / 2)} bolas de fogo que explodem`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'fogo_asas', dt, 3)) return; const q = 1 + Math.ceil(f / 2); s.fx.magia('fogo_asas', s.x, 0); for (let k = 0; k < q; k++) { const o = k - (q - 1) / 2; bala(s, B.fogo, s.x + o * 1.4, -0.2, o * 2.6, -15, (8 + 3 * f) * forca(s), 1.7, 0, 3, MAGIA); } } },
    },
    mao: {
      nome: 'Bafo Portátil', stats: [['dano', 0.13], ['cad', 0.04], ['crit', 0.02]],
      mod: { nome: 'Brasa', desc: (f) => `Tiros têm ${4 * f}% de chance de explodir`,
        acertar(s, i, dano, w, f) { if (s.bombas.length < 40 && s.rng() < 0.04 * f) { s.fx.magia('fogo_mao', s.ex[i], s.ez[i]); s.bombas.push({ x: s.ex[i], z: s.ez[i], r: 1.8, d: dano * 0.7, t: 0.05, w: MAGIA }); } return dano; } },
    },
  },
};
