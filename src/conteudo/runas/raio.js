import { ferir, CHEFE } from '../../regras/dano.js';
import { maisPerto } from '../../regras/grade.js';

export default {
  id: 'raio', nome: 'Raio', desc: 'A cada 4 tiros, um raio que pula de monstro em monstro.', estrela: true, cada: 4, forca: 1.2, proj: 4,
  joia: { nome: 'Fúria do Trovão', desc: 'Três raios de uma vez, cada um pulando para um lado.', forca: 1 },
  tiro(s, r, { dano, proj, w }) {
    const ja = [];
    for (let v = r.joia ? 3 : 1, x, z, alcance; v > 0; v--) for (let p = 0; p < proj; p++) {
      if (p === 0) { x = s.x; z = -0.5; alcance = 26; }
      const k = maisPerto(s, x, z, alcance, ja);
      if (k === -2) break;
      const nx = k === CHEFE ? s.chefe.x : s.ex[k], nz = k === CHEFE ? s.chefe.z + 1 : s.ez[k];
      s.fx.raio(x, z, nx, nz, r.joia ? '#ffd23c' : '#9e80ff');
      ja.push(k); x = nx; z = nz; alcance = 7;
      ferir(s, k, dano, w);
    }
  },
};
