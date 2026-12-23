import { curar } from '../../regras/atributos.js';
import { cada, temAlvo, proximos, lugar, emVolta, forca, MAGIA, pct } from '../../regras/magias.js';

export default {
  id: 'doce', chefe: 'pudim',
  itens: {
    cabeca: {
      nome: 'Chapéu de Cereja', stats: [['regen', 0.25], ['sorte', 0.1], ['xp', 0.06]],
      mod: { nome: 'Cereja do Bolo', desc: (f) => `A cada 5 segundos uma cereja gigante de força ${f} cai e explode`,
        sempre(s, dt, f) { if (!temAlvo(s) || !cada(s, 'doce_cabeca', dt, 5)) return; const l = proximos(s, 4, 26); if (!l.length) return; const [x, z] = lugar(s, l[l.length - 1]); s.fx.magia('doce_cabeca', x, z); s.bombas.push({ x, z, r: 2.6, d: 22 * f * forca(s), t: 0.45, w: MAGIA }); } },
    },
    corpo: {
      nome: 'Vestido de Glacê', stats: [['vida', 0.18], ['regen', 0.25], ['sorte', 0.08]],
      mod: { nome: 'Chão de Glacê', desc: (f) => `Uma poça de glacê de ${pct(3 + 0.6 * f)} metros deixa todo mundo lento em volta dela`,
        sempre(s, dt, f) { s.glace = 3 + 0.6 * f; if (!cada(s, 'doce_corpo', dt, 0.3)) return; let q = 0; emVolta(s, s.x, 0, s.glace, (i) => { q++; s.elento[i] = Math.max(s.elento[i], 0.5); }); if (q) s.fx.magia('doce_corpo', s.x, 0); } },
    },
    asas: {
      nome: 'Asas de Algodão-Doce', stats: [['cad', 0.07], ['regen', 0.15], ['xp', 0.06]],
      mod: { nome: 'Docinho', desc: (f) => `Monstro morto tem ${f}% de chance de virar doce e curar 2% da vida`,
        matar(s, x, z, f) { if (s.rng() < 0.01 * f) { curar(s, s.S.vida * 0.02); s.fx.magia('doce_asas', x, z); } } },
    },
    mao: {
      nome: 'Pirulito Giratório', stats: [['dano', 0.11], ['cad', 0.05], ['sorte', 0.08]],
      mod: { nome: 'Pico de Açúcar', desc: (f) => `Cada abate acelera os tiros, até +${10 * f}%. Parou de derrubar, passa`,
        sempre(s, dt, f) { s.acucar = Math.max(0, (s.acucar || 0) - dt * 0.12); s.acucarF = 0.1 * f; if (s.acucar > 0.4 && cada(s, 'doce_mao', dt, 0.8)) s.fx.magia('doce_mao', s.x, 0, s.acucar); },
        matar(s) { s.acucar = Math.min(1, (s.acucar || 0) + 0.05); } },
    },
  },
};
