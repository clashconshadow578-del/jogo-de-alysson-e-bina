import { inimigo } from '../../regras/hordas.js';
import { T } from './index.js';

export default {
  id: 'jujuba', nome: 'Jujuba', hp: 11, vel: 2.4, dano: 8, r: 0.5, cor: '#ff5aa8',
  // divide em duas pequenas; as pequenas não dividem mais
  morrer(s, x, z, hp, dano, escala) {
    if (escala < 0.8) return;
    for (const l of [-0.5, 0.5]) {
      const k = inimigo(s, T.jujuba, x + l, z - 0.3, 0, 0); if (k < 0) return;
      s.ehp[k] = s.emax[k] = hp * 0.3; s.er[k] *= 0.62; s.eesc[k] *= 0.6; s.ev[k] += 1.4;
    }
  },
};
