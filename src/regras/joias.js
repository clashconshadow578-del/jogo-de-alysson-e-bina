// Joias comuns: do portal pequeno ou de subir de nível. Entram na conta em atributos.js
import { JOIAS } from '../conteudo/joias.js';
import { recalcular } from './atributos.js';

const TOTAL = Object.values(JOIAS).reduce((t, j) => t + j.peso, 0);

export function ganharJoia(s, id, v) {
  const j = (s.joias[id] ||= { q: 0, v: 0 }); j.v += v; if (v > 0) j.q++;
  recalcular(s);
}
export function joiaDoNivel(s) {
  let k = s.rng() * TOTAL, id = 'dano'; for (const j in JOIAS) if ((k -= JOIAS[j].peso) < 0) { id = j; break; }
  const q = 1 + (s.rng() < 0.08 * (1 + s.S.sorte) ? 1 : 0), v = JOIAS[id].v * q; // às vezes vem lapidada: vale o dobro
  ganharJoia(s, id, v); s.fx.joia(id, v);
}
