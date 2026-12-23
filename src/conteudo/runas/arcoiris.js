import { RITMO } from '../ritmo.js';
import { ferir, CHEFE } from '../../regras/dano.js';
import { baterObjeto } from '../../regras/objetos.js';

// um feixe que varre de um lado para o outro; ang = para onde ele aponta agora
export default {
  id: 'arcoiris', nome: 'Canhão de Arco-Íris', desc: 'A cada 11 tiros, sete cores varrendo o corredor de ponta a ponta.', secreta: true, cada: 11, forca: 0.55,
  joia: { nome: 'Arco-Íris Duplo', desc: 'Dois arco-íris se cruzando, bem mais largos.', forca: 1, tam: 1.3 },
  tiro(s, r) { r.ativo = 1.6; s.fx.disparo(9, s.x); },
  sempre(s, dt, r, { dano, tam, w }) {
    if (!(r.ativo > 0)) return;
    r.ativo -= dt; r.larg = 0.55 * tam * (1 + 0.15 * (r.n - 1)); r.gira = (r.gira || 0) + dt * 3.4; r.ang = Math.sin(r.gira) * 0.16;
    if ((r.tick = (r.tick || 0) - dt) > 0) return;
    r.tick += 0.1;
    for (const l of r.joia ? [1, -1] : [1]) {
      const inc = Math.tan(r.ang * l), dentro = (x, z, q) => z < 0 && z > -RITMO.vista && Math.abs(x - (s.x - z * inc)) < r.larg + q;
      for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && dentro(s.ex[i], s.ez[i], s.er[i])) ferir(s, i, dano, w);
      if (s.chefe && dentro(s.chefe.x, s.chefe.z, s.chefe.r)) ferir(s, CHEFE, dano, w);
      for (const o of s.objetos) if (o.hp > 0 && dentro(o.x, o.z, o.w)) baterObjeto(s, o, dano);
    }
  },
};
