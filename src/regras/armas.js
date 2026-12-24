// Ferramentas das skills das armas (conteudo/armas/), das personagens (conteudo/heroinas.js) e das montarias (conteudo/montarias.js), e a queda das armas de chefão e das montarias.
import { ARMA_DE, chanceDaArma } from '../conteudo/armas/index.js';
import { MONTARIAS } from '../conteudo/montarias.js';
import { RITMO } from '../conteudo/ritmo.js';
import { danoTiro } from './arma.js';
import { ferir, CHEFE } from './dano.js';
import { lugarDe } from './estados.js';
import { recalcular } from './atributos.js';

export const ARMA_W = 125, HEROI_W = 124, MONTA_W = 122, TAL_W = 121; // de quem é o dano, na conta do fim da partida (ver ferir em dano.js)
export const baterArma = (s, i, tiros) => ferir(s, i, tiros * danoTiro(s), ARMA_W + 128, false);
export const baterHeroi = (s, i, tiros) => ferir(s, i, tiros * danoTiro(s), HEROI_W + 128, false);
export const baterMontaria = (s, i, tiros) => ferir(s, i, tiros * danoTiro(s), MONTA_W + 128, false);
export const baterTalento = (s, i, tiros) => ferir(s, i, tiros * danoTiro(s), TAL_W + 128, false);
export const atordoar = (s, i, t) => { if (i !== CHEFE) s.elento[i] = Math.max(s.elento[i], t); };

// freio das skills que saem a cada acerto: com a arma a mil, não deixa virar mil balas
export function livre(s, espera) { if (s.t < (s.livreEm || 0) || s.bn > 1500) return false; s.livreEm = s.t + espera; return true; }

// todo mundo na frente dela, numa faixa de meia largura w e até tantos metros. O chefão também conta
export function naFaixa(s, w, longe, fn) {
  for (let i = 0, n = s.n; i < n; i++) if (s.ehp[i] > 0 && s.ez[i] < 1 && s.ez[i] > -Math.min(longe, RITMO.vista) && Math.abs(s.ex[i] - s.x) < w + s.er[i]) fn(i);
  const b = s.chefe; if (b && !b.entrando && Math.abs(b.x - s.x) < w + b.r && b.z + b.r > -longe) fn(CHEFE);
}

// veneno: um pote de dano que vaza aos poucos (ver estados.js)
export function envenenar(s, i, d) { const q = lugarDe(i); s.eveneno[q] = Math.min(s.eveneno[q] + d, 40 * danoTiro(s)); }

// acabou de cair e ela já quer usar
export function trocarArma(s, id) { s.arma = id; s.skillN = 0; recalcular(s); }
export function montar(s, id) { s.montaria = id; s.casco = s.relincho = s.olhos = s.voo = s.botes = s.reinado = 0; recalcular(s); }

// Todo monstro morto pode deixar uma montaria: um sorteio só, e cada uma ocupa o pedacinho dela
export function sortearMontaria(s, x, z) {
  let k = s.rng(); for (const id in MONTARIAS) if ((k -= MONTARIAS[id].chance * (1 + s.T.isca)) < 0) { s.montariasPend.push(id); s.fx.montariaCaiu(id, x, z); return id; }
  return null;
}

// O dono caiu: será que deixou um pedaço? De quem = id do chefão (ou escorpiao)
export function sortearArma(s, deQuem) {
  const id = ARMA_DE[deQuem]; if (!id) return null; const azar = s.save.azar[id] || 0;
  if (s.rng() >= chanceDaArma(azar, s.S.sorte) * (1 + s.T.isca)) { s.save.azar[id] = azar + 1; return null; }
  s.save.azar[id] = 0; s.armasPend.push(id); return id;
}
