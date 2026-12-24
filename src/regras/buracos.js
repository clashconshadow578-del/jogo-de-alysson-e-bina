// Buracos negros: puxam os monstros para o meio e vão machucando.
// Usados pela arma secreta e pela modificação dos itens de estrela.
import { ferir, explodir, reparte, CHEFE } from './dano.js';
import { INIMIGOS } from '../conteudo/inimigos/index.js';

export const MAX_BURACOS = 5;

// d = dano a cada 0,2 segundo   fim = dano da explosão quando fecha (0 = só some)
export function abrirBuraco(s, { x, z, r, dura, d, w, fim = 0 }) {
  if (s.buracos.length >= MAX_BURACOS) return false;
  s.buracos.push({ x, z, r, t: dura, T: dura, d, w, fim, tick: 0 }); s.fx.buraco(x, z, r); return true;
}

export function moverBuracos(s, dt) {
  for (let k = s.buracos.length - 1; k >= 0; k--) {
    const b = s.buracos[k], bate = (b.tick -= dt) <= 0; let q = 0;
    if (bate) b.tick += 0.2;
    for (let i = 0, n = s.n; i < n; i++) {
      if (s.ehp[i] <= 0) continue;
      const dx = b.x - s.ex[i], dz = b.z - s.ez[i], d = Math.hypot(dx, dz);
      if (d > b.r) continue;
      const f = (s.eelite[i] || INIMIGOS[s.etipo[i]].pesado ? 3 : 9) * dt / Math.max(0.6, d);
      s.ex[i] += dx * f; s.ez[i] += dz * f - 3 * dt;
      if (bate) ferir(s, i, b.d * reparte(q++), b.w);
    }
    const c = s.chefe;
    if (bate && c && Math.hypot(b.x - c.x, b.z - c.z) < b.r + c.r) ferir(s, CHEFE, b.d, b.w);
    if ((b.t -= dt) <= 0) { s.buracos.splice(k, 1); if (b.fim) explodir(s, b.x, b.z, b.r, b.fim, b.w); }
  }
}
