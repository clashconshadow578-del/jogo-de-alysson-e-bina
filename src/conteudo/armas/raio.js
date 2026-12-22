import { ferir, CHEFE } from '../../regras/dano.js';
import { maisPerto } from '../../regras/grade.js';

export default {
  id: 'raio', nome: 'Raio', desc: 'Pula de inimigo em inimigo.', estrela: true,
  base: { dano: 8, cad: 0.7, proj: 4, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj'],
  evolui: { com: 'critD', nome: 'Fúria do Trovão', desc: 'Três raios de uma vez, cada um pulando para um lado.', muda: { dano: 1.7, cad: 1.5, proj: 4 } },
  atirar(s, w, wi, { dano, proj }) {
    const ja = [];
    for (let v = w.evo ? 3 : 1, x, z, alcance; v > 0; v--) for (let p = 0; p < proj; p++) {
      if (p === 0) { x = s.x; z = -0.5; alcance = 26; }
      const k = maisPerto(s, x, z, alcance, ja);
      if (k === -2) break;
      const nx = k === CHEFE ? s.chefe.x : s.ex[k], nz = k === CHEFE ? s.chefe.z + 1 : s.ez[k];
      s.fx.raio(x, z, nx, nz, w.evo ? '#ffd23c' : '#9e80ff');
      ja.push(k); x = nx; z = nz; alcance = 7;
      ferir(s, k, dano, wi);
    }
  },
};
