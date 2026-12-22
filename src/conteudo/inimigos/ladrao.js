import { PISTA } from '../fases.js';
import { sortearSecreto } from '../../regras/itens.js';

export default {
  id: 'ladrao', nome: 'Ladrão de Tesouro', hp: 70, vel: 3, dano: 1, r: 0.6, cor: '#ffc93c', xp: 12, moedas: 25, pesado: true, reto: true, sozinho: true,
  // Raro. Corre de um lado para o outro e foge com o item secreto se você demorar.
  mover(s, i, dt, v, lento) {
    if (s.ecd[i] > 50 && (s.ecd[i] -= dt) <= 100) { if (s.ez[i] < -58) { s.ehp[i] = 0; s.fx.ladraoFugiu(); } return -24; }
    if (s.ez[i] < -20) return v + 4;
    if (s.ecd[i] < 50) s.ecd[i] = 100 + 13; // 13 segundos para pegar
    s.ex[i] = Math.sin(s.efase[i] * 0.16) * (PISTA - 0.9) * (0.75 + 0.25 * Math.sin(s.efase[i] * 0.07)); return 0;
  },
  morrer(s, x, z) { s.fx.ladraoCaiu(x, z); s.itensPend.push(sortearSecreto(s)); },
};
