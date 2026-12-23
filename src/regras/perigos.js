// Golpes que caem do alto: primeiro o chão avisa, depois machuca. Usado por chefões e por alguns monstros.
import { apanhar } from './dano.js';

// x = onde, w = meia largura, d = dano, t = segundos de aviso, fim = o que mais acontece quando cai
export const aviso = (s, x, w, d, t, fim = null) => { s.perigos.push({ x, w, d, t, T: t, fim }); };

export function moverPerigos(s, dt) {
  for (let i = s.perigos.length - 1; i >= 0; i--) {
    const p = s.perigos[i];
    if ((p.t -= dt) > 0) continue;
    s.perigos.splice(i, 1);
    s.fx.perigo(p); p.fim?.(p);
    if (Math.abs(s.x - p.x) < p.w + 0.35) { apanhar(s, p.d); if (s.modo === 'fim') return; }
  }
}
