// Sorteia as mutações de um monstro. emut guarda quais ele tem (um bit para cada).
import { MUTACOES, CHANCE_MUTANTE, CHANCE_DUPLA, PREMIO_MUTANTE } from '../conteudo/mutacoes.js';
import { leis } from '../conteudo/leis.js';
import { andamento } from './ato.js';
import { RITMO } from '../conteudo/ritmo.js';

export function sortearMutacoes(s) {
  if (s.rng() >= CHANCE_MUTANTE(s.fase + andamento(s), s.caos, s.pacto.raro + leis(s.fase).mutante)) return 0;
  let bits = 0, tot = 0;
  for (const m of MUTACOES) if (m.desde <= s.fase + (s.caos > 0)) tot += m.peso;
  if (!tot) return 0;
  for (let v = s.rng() < CHANCE_DUPLA(s.fase) ? 2 : 1; v > 0; v--) {
    let k = s.rng() * tot;
    for (let i = 0; i < MUTACOES.length; i++) if (MUTACOES[i].desde <= s.fase + (s.caos > 0) && (k -= MUTACOES[i].peso) < 0) { bits |= 1 << i; break; }
  }
  return bits;
}

export function mutar(s, i, bits) {
  s.emut[i] = bits; s.ecasca[i] = 0;
  for (let k = 0; bits >> k; k++) {
    if (!(bits >> k & 1)) continue;
    const m = MUTACOES[k];
    if (m.hp) s.ehp[i] = s.emax[i] *= m.hp;
    if (m.vel) s.ev[i] *= m.vel;
    if (m.passo) s.ev[i] = (RITMO.corrida + s.ev[i]) * m.passo - RITMO.corrida; // conta com o passo do corredor: 2 é o dobro do que se vê na tela
    if (m.golpe) s.egolpe[i] *= m.golpe;
    if (m.dano) s.ed[i] *= m.dano;
    if (m.escala) { s.er[i] *= m.escala; s.eesc[i] *= m.escala; }
    if (m.casca) s.ecasca[i] = m.casca;
  }
}

// chama morrer(...) ou sempre(...) de cada mutação que o monstro tem
export function cadaMutacao(s, i, fn, a, b) {
  for (let bits = s.emut[i], k = 0; bits >> k; k++) if (bits >> k & 1) MUTACOES[k][fn]?.(s, i, a, b);
}

// quantas moedas ele deixa: o Dourado paga bem mais
export const premioMutante = (bits) => { let v = PREMIO_MUTANTE; for (let k = 0; bits >> k; k++) if (bits >> k & 1 && MUTACOES[k].moedas) v = MUTACOES[k].moedas; return v; };
