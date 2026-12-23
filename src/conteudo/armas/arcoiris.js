import { RITMO } from '../ritmo.js';
import { ferir, CHEFE } from '../../regras/dano.js';
import { baterObjeto } from '../../regras/objetos.js';

// um feixe que varre de um lado para o outro; ang = para onde ele aponta agora
export default {
  id: 'arcoiris', nome: 'Canhão de Arco-Íris', desc: 'Sete cores varrendo o corredor de ponta a ponta.', secreta: true,
  base: { dano: 4.5, cad: 0.34, proj: 1, perf: 0, tam: 1 }, up: ['dano', 'cad', 'tam'],
  evolui: { com: 'sorte', nome: 'Arco-Íris Duplo', desc: 'Dois arco-íris se cruzando, quase sem parar.', muda: { dano: 1.6, cad: 1.9, tam: 1.3 } },
  atirar(s, w) { w.ativo = 1.6; w.tick = 0; s.fx.disparo(9, s.x); },
  sempre(s, dt, w, wi, { dano, tam, proj }) {
    if (!(w.ativo > 0)) return;
    w.ativo -= dt; w.larg = 0.55 * tam * (1 + 0.3 * (proj - 1)); w.gira = (w.gira || 0) + dt * 3.4; w.ang = Math.sin(w.gira) * 0.16;
    if ((w.tick -= dt) > 0) return;
    w.tick += 0.1;
    for (const l of w.evo ? [1, -1] : [1]) {
      const inc = Math.tan(w.ang * l), dentro = (x, z, r) => z < 0 && z > -RITMO.vista && Math.abs(x - (s.x - z * inc)) < w.larg + r;
      for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && dentro(s.ex[i], s.ez[i], s.er[i])) ferir(s, i, dano, wi);
      if (s.chefe && dentro(s.chefe.x, s.chefe.z, s.chefe.r)) ferir(s, CHEFE, dano, wi);
      for (const o of s.objetos) if (o.hp > 0 && dentro(o.x, o.z, o.w)) baterObjeto(s, o, dano);
    }
  },
};
