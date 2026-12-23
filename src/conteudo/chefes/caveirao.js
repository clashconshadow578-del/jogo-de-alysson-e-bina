import { aviso } from '../../regras/perigos.js';
import { expor, saltar, danoPesado } from '../../regras/chefe.js';
import { clamp } from '../../regras/util.js';

export default {
  id: 'caveirao', nome: 'Caveirão', titulo: 'O Devorador',
  r: 3.1, tam: 1.82,
  ataques: ['garra', 'leque', 'parede', 'chamar'],
  furia: 'pancada', // ataque extra da última etapa
  // DEVORADA: apaga as velas, mira nela de boca aberta e morde o corredor. Errou? Engasga, e a garganta fica à mostra
  unica: {
    nome: 'Devorada', dica: 'Saia da frente e atire na boca aberta!', escuro: 1,
    comecar(s, b, u) { b.solto = true; u.vezes = b.etapa >= 3 ? 2 : 1; b.abre = 1.9; },
    mover(s, b, u, dt) {
      if (u.t < 0.95) b.x += clamp(clamp(s.x, -2.9, 2.9) - b.x, -9 * dt, 9 * dt);
      else if (!u.mordeu) { u.mordeu = true; b.abre = 0.95; expor(s, 0.9); saltar(b, 0.95, -5.5); aviso(s, b.x, 1.8, danoPesado(s), 0.95); }
      if (u.t < 2.5) return false;
      expor(s, 2.6); if (--u.vezes <= 0) return true;
      u.t = 0; u.mordeu = false; b.abre = 1.9; return false;
    },
  },
  falas: {
    entra: 'EU COMI O ÚLTIMO PORTEIRO.', furia: 'AGORA EU MASTIGO!', dor: 'MEUS DENTES!', cai: 'Outro... vai guardar... a porta...', mata: 'Mais um osso para a coleção.',
    provoca: ['Ouço os seus ossos batendo.', 'Corre. O corredor é a minha garganta.', 'Cada vela apagada já foi alguém.', 'Sobrou lugar no meio dos meus dentes.'],
  },
  canto: ['Apaga a vela, fecha o portão', 'Ouve os dentes na escuridão', 'Quem bate à porta não volta mais', 'Dorme no osso, descansa em paz'],
};
