import { ferir } from '../../regras/dano.js';
import { perto } from '../../regras/grade.js';
import { baterObjeto } from '../../regras/objetos.js';

export default {
  id: 'serras', nome: 'Serras', desc: 'Lâminas girando em volta do grupo.',
  base: { dano: 5, cad: 1, proj: 2, perf: 0, tam: 1 }, up: ['dano', 'cad', 'proj', 'tam'],
  evolui: { com: 'arm', nome: 'Moedor de Ossos', desc: 'Ganha uma segunda roda de lâminas, bem maior.', muda: { dano: 1.8, proj: 3, tam: 1.2 } },
  sempre(s, dt, w, wi, { dano, proj, tam, cad }) {
    const rapidez = w.cad * cad;
    s.girar += dt * 3.2 * Math.min(3, rapidez);
    const R = 2.1 + tam * 0.5, r = 0.55 * tam;
    w.raio = R; w.r = r; w.qtd = Math.min(10, proj);
    w.tick = (w.tick || 0) - dt * Math.min(4, rapidez);
    if (w.tick > 0) return;
    w.tick += 0.22;
    const extra = proj > 10 ? proj / 10 : 1; // passou de 10 lâminas: vira dano
    for (let p = 0; p < w.qtd * (w.evo ? 2 : 1); p++) { // evoluída: a segunda roda é maior e gira ao contrário
      const fora = p >= w.qtd, a = (fora ? -s.girar : s.girar) + p / w.qtd * 6.283, Q = fora ? R * 1.9 : R, x = s.x + Math.cos(a) * Q, z = Math.sin(a) * Q;
      perto(s, x, z, r, (i) => { if (s.ekz[i] > -4) s.ekz[i] -= 1.5; ferir(s, i, dano * extra, wi); });
      for (const o of s.objetos) if (o.hp > 0 && Math.abs(o.z - z) < 1 && Math.abs(o.x - x) < o.w + r) baterObjeto(s, o, dano);
    }
  },
};
