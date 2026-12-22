import { inimigo } from '../../regras/hordas.js';
import { T } from './index.js';

export default {
  id: 'esqueleto', nome: 'Esqueleto', cor: '#e8dcc0', hp: 8, vel: 2, dano: 7, r: 0.45,
  // às vezes os ossos se juntam e ele levanta mais uma vez (ecd 99 = já levantou)
  morrer(s, x, z, hp, dano, escala, i) {
    if (escala !== 1 || s.ecd[i] >= 99 || z > -6 || s.rng() > 0.18) return;
    const k = inimigo(s, T.esqueleto, x, z - 1.2, 0, 0); if (k < 0) return;
    s.ehp[k] = s.emax[k] = hp * 0.4; s.ecd[k] = 99; s.fx.levantou(x, z);
  },
};
