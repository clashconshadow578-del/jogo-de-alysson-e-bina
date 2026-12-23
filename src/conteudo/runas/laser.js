import { RITMO } from '../ritmo.js';
import { ferir, CHEFE } from '../../regras/dano.js';
import { baterObjeto } from '../../regras/objetos.js';

export default {
  id: 'laser', nome: 'Laser', desc: 'A cada 9 tiros, um feixe que atravessa a fila inteira. No especial ele não desliga.', estrela: true, cada: 9, forca: 0.5,
  joia: { nome: 'Raio da Morte', desc: 'O feixe nunca mais desliga.', forca: 0.7, tam: 1.5 },
  tiro(s, r) { r.ativo = 0.9; s.fx.disparo(5, s.x); },
  // roda todo quadro, mesmo sem disparar
  sempre(s, dt, r, { dano, tam, w }) {
    if (r.joia || s.ultAtivo > 0) r.ativo = Math.max(r.ativo || 0, 0.3);
    if (!(r.ativo > 0)) return;
    r.ativo -= dt; r.larg = 0.5 * tam * (1 + 0.15 * (r.n - 1));
    if ((r.tick = (r.tick || 0) - dt) > 0) return;
    r.tick += 0.1;
    for (let i = 0, n = s.n; i < n; i++)
      if (s.ehp[i] > 0 && s.ez[i] < 0 && s.ez[i] > -RITMO.vista && Math.abs(s.ex[i] - s.x) < r.larg + s.er[i]) ferir(s, i, dano, w);
    if (s.chefe && Math.abs(s.chefe.x - s.x) < r.larg + s.chefe.r) ferir(s, CHEFE, dano, w);
    for (const o of s.objetos) if (o.hp > 0 && o.z < 0 && o.z > -RITMO.vista && Math.abs(o.x - s.x) < o.w + r.larg) baterObjeto(s, o, dano);
  },
};
