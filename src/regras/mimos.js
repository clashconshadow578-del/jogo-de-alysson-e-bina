// Cai do monstro, vem pelo corredor e some se ninguém pegar.
import { MIMOS, CHANCE_MIMO, ESPERA_MIMO } from '../conteudo/mimos.js';
import { PISTA } from '../conteudo/fases.js';
import { clamp } from './util.js';

const TOTAL = Object.values(MIMOS).reduce((t, m) => t + m.peso, 0);

export function talvezMimo(s, x, z) {
  if (s.mimoCd > 0 || z > -6 || s.rng() >= CHANCE_MIMO) return;
  let k = s.rng() * TOTAL, g = 'frango';
  for (const id in MIMOS) if ((k -= MIMOS[id].peso) < 0) { g = id; break; }
  soltarMimo(s, g, x, z);
}
export function soltarMimo(s, g, x, z) {
  s.mimoCd = ESPERA_MIMO;
  s.objetos.push({ id: s.prox++, t: 'mimo', g, x: clamp(x, -PISTA + 0.8, PISTA - 0.8), z, w: 0.7, hp: 0, flash: 0 });
}
export function pegarMimo(s, p) { p.fora = true; s.fx.mimo(p); MIMOS[p.g].usar(s, p); }
