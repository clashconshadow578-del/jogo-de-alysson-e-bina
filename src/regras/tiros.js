// Magias e tiros dos inimigos.
import { PISTA } from '../conteudo/fases.js';
import { MAX_TIRO } from './memoria.js';
import { apanhar } from './dano.js';
import { leis } from '../conteudo/leis.js';
import { RITMO } from '../conteudo/ritmo.js';

// Tipos: mudam a aparência (visual/cena.js), e os de PRENDE deixam a Prilili lenta por um instante.
export const TK = { magia: 0, faixa: 1, esporo: 2, flecha: 3, espinho: 4, raio: 5, pedra: 6, neve: 7, cabeca: 8 };
const PRENDE = { [TK.faixa]: 1.1, [TK.neve]: 0.8, [TK.cabeca]: 0.8 };

export function tiro(s, x, z, vx, vz, dano, r = 0.3, k = TK.magia) {
  if (s.tn >= MAX_TIRO) return;
  const i = s.tn++, lei = leis(s.fase); // a mira continua a mesma: as duas direções aceleram juntas
  s.tx[i] = x; s.tz[i] = z; s.tvx[i] = vx * lei.tiroVel; s.tvz[i] = vz * lei.tiroVel; s.td[i] = Math.max(dano, s.S.vida * RITMO.piso.tiro) * lei.tiroDano; s.tr[i] = r; s.tk[i] = k;
}

export function moverTiros(s, dt) {
  for (let i = 0; i < s.tn; i++) {
    s.tx[i] += s.tvx[i] * dt; s.tz[i] += s.tvz[i] * dt;
    if (s.tz[i] > -0.5 && s.tz[i] < 0.5 && Math.abs(s.tx[i] - s.x) < 0.6 + s.tr[i]) {
      s.tr[i] = 0; apanhar(s, s.td[i]); if (PRENDE[s.tk[i]]) { s.preso = PRENDE[s.tk[i]]; s.fx.prendeu(s.tk[i]); }
      if (s.modo === 'fim') return;
    } else if (s.tz[i] > 5 || Math.abs(s.tx[i]) > PISTA + 4) s.tr[i] = 0;
  }
}
