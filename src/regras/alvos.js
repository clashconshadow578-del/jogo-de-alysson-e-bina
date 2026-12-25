// Alvos quebráveis das lutas de chefão: pinça, ovo, tentáculo, pedregulho, doce, cristal... Moram em s.objetos com t = 'alvo'.
import { apanhar } from './dano.js';

// g = qual é (visual/chefao.js desenha)   hp = parte da vida do chefão   vx e vz = velocidade   dura = segundos que fica
// dano = machuca se chegar nela   quebrou = os tiros acabaram com ele   venceu = o tempo acabou ou ele chegou aonde queria (ate)
const CASCA_ALVO = 1 / 6; // o chefão tem dez vezes a vida de antes; o que se quebra na luta não subiu tanto, senão o tempo acaba antes
export function alvo(s, { g, x, z, w, hp, vx = 0, vz = 0, dura = Infinity, dano = 0, ate = null, quebrou = null, venceu = null }) {
  const v = Math.max(1, s.chefe.max * hp * CASCA_ALVO), p = { id: s.prox++, t: 'alvo', g, x, z, w, hp: v, max: v, flash: 0, vx, vz, dura, T: dura, dano, ate, quebrou, venceu, idade: 0 };
  s.objetos.push(p); return p;
}
export const alvosDe = (s) => s.objetos.filter((p) => p.t === 'alvo' && !p.fora);

export function moverAlvo(s, p, dt) {
  const antes = p.z; p.idade += dt; p.x += p.vx * dt; p.z += p.vz * dt;
  if (p.dano && antes < -0.3 && p.z >= -0.3 && Math.abs(s.x - p.x) < p.w + 0.4) { p.fora = true; s.fx.quebrou(p); apanhar(s, p.dano); return; }
  if ((p.dura -= dt) <= 0 || (p.ate !== null && p.z <= p.ate)) { p.fora = true; p.venceu?.(p); } else if (p.z > 7) p.fora = true;
}
export const limparAlvos = (s) => { s.objetos = s.objetos.filter((p) => p.t !== 'alvo'); };
