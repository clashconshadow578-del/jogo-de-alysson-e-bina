import { RITMO } from '../ritmo.js';
import { ferir, CHEFE } from '../../regras/dano.js';
import { baterObjeto } from '../../regras/objetos.js';

export default {
  id: 'laser', nome: 'Laser', desc: 'Feixe que atravessa a fila inteira.', estrela: true,
  base: { dano: 4, cad: 0.32, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'tam'],
  evolui: { com: 'crit', nome: 'Raio da Morte', desc: 'O feixe nunca mais desliga.', muda: { dano: 1.6, tam: 1.5 } },
  atirar(s, w) { w.ativo = 0.9; w.tick = 0; s.fx.disparo(5, s.x); },
  // roda todo quadro, mesmo sem disparar
  sempre(s, dt, w, wi, { dano, tam, proj }) {
    if (w.evo) w.ativo = 0.9;
    if (w.ativo <= 0) return;
    w.ativo -= dt; w.larg = 0.5 * tam * (1 + 0.35 * (proj - 1));
    if ((w.tick -= dt) > 0) return;
    w.tick += 0.1;
    for (let i = 0, n = s.n; i < n; i++)
      if (s.ehp[i] > 0 && s.ez[i] < 0 && s.ez[i] > -RITMO.vista && Math.abs(s.ex[i] - s.x) < w.larg + s.er[i]) ferir(s, i, dano, wi);
    if (s.chefe && Math.abs(s.chefe.x - s.x) < w.larg + s.chefe.r) ferir(s, CHEFE, dano, wi);
    for (const o of s.objetos) if (o.hp > 0 && o.z < 0 && o.z > -RITMO.vista && Math.abs(o.x - s.x) < o.w + w.larg) baterObjeto(s, o, dano);
  },
};
