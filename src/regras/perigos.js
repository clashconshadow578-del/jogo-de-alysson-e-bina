// Golpes que caem do alto: primeiro o chão avisa, depois machuca. Usado por chefões e por alguns monstros.
import { apanhar } from './dano.js';
import { RITMO } from '../conteudo/ritmo.js';

// x = onde, w = meia largura, d = dano, t = segundos de aviso, fim = o que mais acontece quando cai
export const aviso = (s, x, w, d, t, fim = null) => { s.perigos.push({ x, w, d: d > 0 ? Math.max(d, s.S.vida * RITMO.piso.golpe) : 0, t, T: t, fim }); };

// Sobra lugar para ela se mais este golpe cair em (x, w)? Os ataques de graça só saem se sobrar: difícil sim, impossível não
export function sobra(s, x = 99, w = 0) {
  const l = [...s.perigos.map((p) => [p.x, p.w]), ...s.zonas.filter((a) => a.d > 0 && a.fixa && Math.abs(a.z) < a.r + 0.6).map((a) => [a.x, a.r]), [x, w]];
  let livre = 0; for (let p = s.limE; p <= s.limD; p += 0.1) { livre = l.some(([a, b]) => Math.abs(p - a) < b + 0.4) ? 0 : livre + 0.1; if (livre >= 0.3) return true; }
  return false;
}

export function moverPerigos(s, dt) {
  for (let i = s.perigos.length - 1; i >= 0; i--) {
    const p = s.perigos[i]; if (!p) break; // o golpe anterior acertou, o troco dela derrubou o chefão e a lista esvaziou no meio do caminho
    if ((p.t -= dt) > 0) continue;
    s.perigos.splice(i, 1);
    s.fx.perigo(p); p.fim?.(p);
    if (Math.abs(s.x - p.x) < p.w + 0.35) { apanhar(s, p.d); if (s.modo === 'fim') return; }
  }
}
