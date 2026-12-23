import { ferir } from '../../regras/dano.js';
import { perto } from '../../regras/grade.js';
import { baterObjeto } from '../../regras/objetos.js';

export default {
  id: 'serras', nome: 'Serras', desc: 'Lâminas girando em volta de você. Quanto mais cadência, mais rápido giram.', forca: 0.8, proj: 2,
  joia: { nome: 'Moedor de Ossos', desc: 'Ganha uma segunda roda de lâminas, bem maior.', forca: 1.3, proj: 2, tam: 1.2 },
  sempre(s, dt, r, { dano, proj, tam, cad, w }) {
    const rapidez = Math.max(1, Math.sqrt(cad));
    s.girar += dt * 3.2 * Math.min(3, rapidez);
    const R = 2.1 + tam * 0.5, q = 0.55 * tam;
    r.raio = R; r.r = q; r.qtd = Math.min(10, proj);
    r.tick = (r.tick || 0) - dt * Math.min(4, rapidez);
    if (r.tick > 0) return;
    r.tick += 0.22;
    for (let p = 0; p < r.qtd * (r.joia ? 2 : 1); p++) { // com a joia: a segunda roda é maior e gira ao contrário
      const fora = p >= r.qtd, a = (fora ? -s.girar : s.girar) + p / r.qtd * 6.283, Q = fora ? R * 1.9 : R, x = s.x + Math.cos(a) * Q, z = Math.sin(a) * Q;
      perto(s, x, z, q, (i) => { if (s.ekz[i] > -4) s.ekz[i] -= 1.5; ferir(s, i, dano, w); });
      for (const o of s.objetos) if (o.hp > 0 && Math.abs(o.z - z) < 1 && Math.abs(o.x - x) < o.w + q) baterObjeto(s, o, dano);
    }
  },
};
