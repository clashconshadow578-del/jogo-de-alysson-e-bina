import { abrirBuraco } from '../../regras/buracos.js';
import { proximos, forca, MAGIA, pct } from '../../regras/magias.js';

export default {
  id: 'estrela', chefe: 'olhao',
  itens: {
    cabeca: {
      nome: 'Capacete de Astronauta', stats: [['arm', 1], ['xp', 0.08], ['critD', 0.12]],
      mod: { nome: 'Mira Travada', desc: (f) => `O radar marca o monstro mais perto, que leva +${20 * f}% de dano`,
        sempre(s) { const [i] = proximos(s, 1, 40); s.radar = i >= 0 ? s.eid[i] : 0; },
        acertar(s, i, dano, w, f) { if (s.eid[i] !== s.radar) return dano; s.fx.magia('estrela_cabeca', s.ex[i], s.ez[i]); return dano * (1 + 0.2 * f); } },
    },
    corpo: {
      nome: 'Macacão Espacial', stats: [['vida', 0.20], ['arm', 1], ['dano', 0.05]],
      mod: { nome: 'Campo de Força', desc: (f) => `Desmancha magia inimiga que chega perto, uma a cada ${pct(2.4 - 0.4 * f)} segundos`,
        sempre(s, dt, f) {
          if ((s.relogio.campo = (s.relogio.campo || 0) - dt) > 0) return;
          for (let i = 0; i < s.tn; i++) if (Math.hypot(s.tx[i] - s.x, s.tz[i]) < 2.6) { s.fx.magia('estrela_corpo', s.tx[i], s.tz[i]); s.tx[i] = 99; s.relogio.campo = 2.4 - 0.4 * f; return; }
        } },
    },
    asas: {
      nome: 'Asas de Cometa', stats: [['cad', 0.08], ['dano', 0.07], ['critD', 0.1]],
      mod: { nome: 'Cometa', desc: (f) => `Monstro morto tem ${2 * f}% de chance de chamar um cometa`,
        matar(s, x, z, f) { if (s.bombas.length < 60 && s.rng() < 0.02 * f) { s.fx.magia('estrela_asas', x, z); s.bombas.push({ x, z, r: 2.4, d: 26 * forca(s), t: 0.5, w: MAGIA }); } } },
    },
    mao: {
      nome: 'Pistola Laser do Zorg', stats: [['dano', 0.14], ['critD', 0.12], ['crit', 0.025]],
      mod: { nome: 'Gravidade', desc: (f) => `Tiros têm ${f}% de chance de abrir um mini buraco negro`,
        acertar(s, i, dano, w, f) { if (s.buracos.length < 2 && s.rng() < 0.01 * f && abrirBuraco(s, { x: s.ex[i], z: s.ez[i], r: 2.8, dura: 1.2, d: dano * 0.35, w: MAGIA })) s.fx.magia('estrela_mao', s.ex[i], s.ez[i]); return dano; } },
    },
  },
};
