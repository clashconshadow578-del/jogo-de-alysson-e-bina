// Ferramentas para os efeitos dos itens (conteudo/itens/*.js). Cada peça tem o seu, e todo efeito
// avisa a tela com s.fx.magia('<id da peça>', x, z, ...): o desenho fica em visual/magias.js.
import { multHeroi } from './atributos.js';
import { maisPerto } from './grade.js';
import { ferir } from './dano.js';

export const MAGIA = 254; // dano que veio de efeito: não dispara outro efeito de acerto
export const forca = (s) => multHeroi(s) * (1 + 0.08 * s.nivel); // cresce com o nível, para o item não ficar fraco no fim da partida

// relógio de cada efeito: devolve true a cada t segundos (o primeiro vem na metade do tempo)
export function cada(s, k, dt, t) {
  s.relogio[k] = (s.relogio[k] ?? t * 0.5) - dt;
  if (s.relogio[k] > 0) return false;
  s.relogio[k] = t; return true;
}
export const temAlvo = (s) => s.n > 0 || (s.chefe && !s.chefe.entrando);
export function proximos(s, q, alcance = 22, x = s.x, z = 0) {
  const l = []; for (let k = 0; k < q; k++) { const i = maisPerto(s, x, z, alcance, l); if (i === -2) break; l.push(i); }
  return l;
}
export function emVolta(s, x, z, r, fn) {
  for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && Math.hypot(s.ex[i] - x, s.ez[i] - z) < r + s.er[i]) fn(i);
}
export function maisForte(s, alcance = 30) {
  let m = -2, v = 0; for (let i = 0; i < s.n; i++) if (s.ehp[i] > v && s.ez[i] > -alcance) { v = s.ehp[i]; m = i; }
  return m;
}
export const lugar = (s, i) => (i < 0 ? [s.chefe.x, s.chefe.z + s.chefe.r] : [s.ex[i], s.ez[i]]);
export const bater = (s, i, dano) => ferir(s, i, dano * forca(s), MAGIA);
export const pct = (v) => String(+v.toFixed(1)).replace('.', ',');
