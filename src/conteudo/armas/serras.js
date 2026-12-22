import { ferir } from '../../regras/dano.js';
import { perto } from '../../regras/grade.js';
import { baterObjeto } from '../../regras/objetos.js';

export default {
  id: 'serras', nome: 'Serras', desc: 'Lâminas girando em volta do grupo.',
  base: { dano: 5, cad: 1, proj: 2, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'tam'],
  sempre(s, dt, w, wi, { dano, proj, tam, cad }) {
    const rapidez = w.cad * cad;
    s.girar += dt * 3.2 * Math.min(3, rapidez);
    const R = 2.1 + tam * 0.5, r = 0.55 * tam;
    w.raio = R; w.r = r; w.qtd = Math.min(10, proj);
    w.tick = (w.tick || 0) - dt * Math.min(4, rapidez);
    if (w.tick > 0) return;
    w.tick += 0.22;
    const extra = proj > 10 ? proj / 10 : 1; // passou de 10 lâminas: vira dano
    for (let p = 0; p < w.qtd; p++) {
      const a = s.girar + p / w.qtd * 6.283, x = s.x + Math.cos(a) * R, z = Math.sin(a) * R;
      perto(s, x, z, r, (i) => { s.ekz[i] -= 1.5; ferir(s, i, dano * extra, wi); });
      for (const o of s.objetos) if (o.hp > 0 && Math.abs(o.z - z) < 1 && Math.abs(o.x - x) < o.w + r) baterObjeto(s, o, dano);
    }
  },
};
