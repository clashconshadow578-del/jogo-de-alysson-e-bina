import { tiro, TK } from '../../regras/tiros.js';

export default {
  id: 'baiacu', nome: 'Baiacu', hp: 14, vel: 1.6, dano: 12, r: 0.55, cor: '#ffd84a', voa: true, xp: 2,
  horda: (q) => q * 0.45,
  // estourou: solta espinhos em leque
  morrer(s, x, z, hp, dano) {
    if (z < -32 || z > -5 || s.tn > 90) return;
    for (let k = -2; k <= 2; k++) tiro(s, x, z, Math.sin(k * 0.42) * 8, Math.cos(k * 0.42) * 8, dano * 0.7, 0.26, TK.espinho);
  },
};
