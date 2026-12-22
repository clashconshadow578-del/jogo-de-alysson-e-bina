// Magias e tiros dos inimigos.
import { PISTA } from '../conteudo/fases.js';
import { MAX_TIRO } from './memoria.js';
import { apanhar } from './dano.js';

export function tiro(s, x, z, vx, vz, dano, r = 0.3) {
  if (s.tn >= MAX_TIRO) return;
  const i = s.tn++;
  s.tx[i] = x; s.tz[i] = z; s.tvx[i] = vx; s.tvz[i] = vz; s.td[i] = dano; s.tr[i] = r;
}

export function moverTiros(s, dt) {
  for (let i = 0; i < s.tn; i++) {
    s.tx[i] += s.tvx[i] * dt; s.tz[i] += s.tvz[i] * dt;
    if (s.tz[i] > -0.5 && s.tz[i] < 0.5 && Math.abs(s.tx[i] - s.x) < 0.6 + s.tr[i]) {
      s.tr[i] = 0; apanhar(s, s.td[i]);
      if (s.modo === 'fim') return;
    } else if (s.tz[i] > 5 || Math.abs(s.tx[i]) > PISTA + 4) s.tr[i] = 0;
  }
}
