// O que fica grudado no monstro depois do tiro: fogo, catapora, eco e a conta do cutucão.
// Cada estado é um pote de dano que vai esvaziando aos poucos; o chefão usa a última vaga da lista.
import { MAX_INI } from './memoria.js';
import { ferir, CHEFE } from './dano.js';
import { perto } from './grade.js';
import { golpe, danoTiro } from './arma.js';
import { curar } from './atributos.js';

export const SEC = 128; // dano de efeito: conta para a runa (número - 128), mas não dispara outro efeito
export const lugarDe = (i) => (i === CHEFE ? MAX_INI : i);
export const limparEstados = (s, q) => { s.efogo[q] = 0; s.epraga[q] = 0; s.eveneno[q] = 0; s.eeco[q] = 0; s.eecoT[q] = 0; s.emarca[q] = 0; };

function todos(s, pote, fn) {
  for (let i = 0, n = s.n; i < n; i++) if (pote[i] > 0 && s.ehp[i] > 0) fn(i, i, s.ehp[i]);
  if (pote[MAX_INI] > 0 && s.chefe) fn(CHEFE, MAX_INI, s.chefe.hp);
}

export function moverEstados(s, dt) {
  const { brasa: b, catapora: c, eco: e } = s.runas;
  if (b && (s.tFogo -= dt) <= 0) {
    s.tFogo += 0.44; const piso = golpe(s, 0.6);
    todos(s, s.efogo, (i, q, hp) => {
      const pote = s.efogo[q]; let d = Math.min(pote, Math.max(piso, pote * 0.3)); s.efogo[q] -= d;
      if (b.joia && i !== CHEFE && pote >= hp) { d = hp * 1.01; s.fx.churrasco(s.ex[i], s.ez[i]); }
      ferir(s, i, d, b.idx + SEC, false);
    });
  }
  if (c && (s.tPraga -= dt) <= 0) {
    s.tPraga += 0.8; const piso = golpe(s, 0.6);
    todos(s, s.epraga, (i, q) => { const pote = s.epraga[q], d = Math.min(pote, Math.max(piso, pote * 0.26)); s.epraga[q] -= d; if (c.joia) curar(s, 0.04 * s.S.vida / 100); ferir(s, i, d, c.idx + SEC, false); });
  }
  if (e) todos(s, s.eeco, (i, q) => { if ((s.eecoT[q] -= dt) > 0) return; const d = s.eeco[q]; s.eeco[q] = 0; s.fx.eco(i === CHEFE ? s.chefe.x : s.ex[i], i === CHEFE ? s.chefe.z + s.chefe.r : s.ez[i]); ferir(s, i, d, e.idx + SEC, false); });
  if (s.vaza && (s.tVeneno = (s.tVeneno || 0) - dt) <= 0) { // veneno da arma ou da personagem
    s.tVeneno += 0.5; const piso = 0.15 * danoTiro(s); todos(s, s.eveneno, (i, q) => { const d = Math.min(s.eveneno[q], Math.max(piso, s.eveneno[q] * 0.22)); s.eveneno[q] -= d; ferir(s, i, d, s.vaza + SEC, false); });
  }
  if (s.raivaT > 0 && (s.raivaT -= dt) <= 0) s.raiva = 0;
}

// o monstro caiu: a catapora que sobrou pula para quem está perto
export function espalhar(s, i) {
  const r = s.runas.catapora, pote = s.epraga[i]; if (!r || pote <= 0) return;
  let q = 0; perto(s, s.ex[i], s.ez[i], r.joia ? 2 : 1.6, (j) => { if (j === i) return false; s.epraga[j] += pote * 0.5; return ++q >= 5; });
  if (q) s.fx.catapora(s.ex[i], s.ez[i]);
}
