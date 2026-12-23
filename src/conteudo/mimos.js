// Presentes que às vezes caem de um monstro. Passe por cima para pegar.
import { curar } from '../regras/atributos.js';
import { RITMO } from './ritmo.js';
import { ferir, CHEFE } from '../regras/dano.js';
import { pegarSegredo } from '../regras/segredos.js';

export const CHANCE_MIMO = 0.012, ESPERA_MIMO = 12; // chance por monstro e segundos entre um e outro
export const MIMOS = {
  frango: { nome: 'Frango assado', aviso: 'NHAM! +VIDA', cor: '#7dff8a', peso: 5, usar(s) { curar(s, s.S.vida * 0.3); } },
  relogio: { nome: 'Relógio parado', aviso: 'CONGELOU!', cor: '#7cdcff', peso: 3, usar(s) { s.congela = 4; } },
  rosario: { nome: 'Rosário', aviso: 'TÁ AMARRADO!', cor: '#ffe27a', peso: 2,
    usar(s) { // some com tudo na tela; elite e chefão só se machucam
      for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && s.ez[i] > -RITMO.vista) { s.ecasca[i] = 0; if (!s.eelite[i]) s.ecd[i] = 99; /* nem o esqueleto levanta */ ferir(s, i, s.eelite[i] ? s.emax[i] * 0.4 : s.ehp[i] * 2, 254, false); }
      if (s.chefe) ferir(s, CHEFE, s.chefe.max * 0.08, 254, false);
      s.tn = 0;
    } },
  // peso 0: nunca cai de monstro, só quando uma arma secreta é descoberta (ver segredos.js)
  embrulho: { nome: 'Embrulho misterioso', aviso: 'O QUE É ISSO?!', cor: '#ff7ae0', peso: 0, usar(s, p) { pegarSegredo(s, p.seg); } },
};
