// Entrada, perda e fusão das fadinhas. s.soldados = em campo, s.fadaCarga = guardadas para a
// próxima fusão, s.fadaNivel = fusões feitas (não volta atrás até a partida acabar).
import { MAX_FADAS, PRECO_FUSAO } from '../conteudo/fadas.js';

export function ganharFadas(s, q) {
  if (q <= 0) return;
  const cabe = Math.min(q, MAX_FADAS - s.soldados), antes = s.fadaNivel;
  s.soldados += cabe; s.fadaCarga += q - cabe;
  for (let c; s.fadaCarga >= (c = PRECO_FUSAO(s.fadaNivel));) { s.fadaCarga -= c; s.fadaNivel++; }
  s.fx.soldado(q);
  if (s.fadaNivel > antes) s.fx.fusao(s.fadaNivel);
}

// A carga vai embora primeiro; só depois as fadinhas em campo. Devolve quantas saíram.
export function perderFadas(s, q) {
  const c = Math.min(q, s.fadaCarga), f = Math.min(q - c, s.soldados);
  s.fadaCarga -= c; s.soldados -= f;
  if (c + f) s.fx.soldado(-(c + f));
  return c + f;
}
