// Faz cada arma do grupo trabalhar. O comportamento de cada uma está em conteudo/armas/.
import { FORCA_FUSAO } from '../conteudo/fadas.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { PISTA } from '../conteudo/fases.js';
import { danoArma, multCad, multHeroi } from './atributos.js';
import { bala, B } from './balas.js';
import { clamp } from './util.js';

const ctx = { dano: 0, proj: 0, perf: 0, tam: 1, cad: 1 };

export function atacar(s, dt) {
  const S = s.S, cad = multCad(s);
  for (let wi = 0; wi < s.armas.length; wi++) {
    const w = s.armas[wi], def = ARMAS[w.id];
    ctx.dano = danoArma(s, w); ctx.proj = w.proj + S.proj; ctx.perf = w.perf + S.perf; ctx.tam = w.tam * S.tam; ctx.cad = cad;
    if (def.sempre) def.sempre(s, dt, w, wi, ctx);
    if (!def.atirar) continue;
    w.cd -= dt * def.base.cad * w.cad * cad;
    for (let salvas = 0; w.cd <= 0 && salvas < 4; salvas++) { w.cd += 1; def.atirar(s, w, wi, ctx); }
    if (w.cd < 0) w.cd = 0;
  }
  fadinhas(s, dt, cad);
  if (s.ultAtivo > 0) BENCAOS[s.bencao].durante?.(s, dt);
}

// Uma bala por fadinha; cada fusão deixa todas mais fortes.
function fadinhas(s, dt, cad) {
  if (s.soldados <= 0 || (s.soldCd -= dt * 0.8 * cad) > 0) return;
  s.soldCd = Math.max(0, s.soldCd + 1);
  const q = s.soldados, larg = 0.6 + Math.sqrt(q) * 0.3;
  const dano = 1.1 * multHeroi(s) * s.S.soldDano * FORCA_FUSAO(s.fadaNivel);
  for (let i = 0; i < q; i++) {
    const x = s.x + (q === 1 ? 0.9 : (i / (q - 1) * 2 - 1) * larg);
    bala(s, B.soldado, clamp(x, -PISTA, PISTA), -0.2 - s.rng() * 1.2, 0, -28, dano, 0.2, s.S.perf, 1.6, 255);
  }
  s.fx.disparo(6, s.x);
}

export function usarPoder(s) {
  if (s.ult < 1 || s.modo === 'fim') return false;
  s.ult = 0; s.ultAtivo = BENCAOS[s.bencao].dura;
  s.fx.poder(s.bencao);
  return true;
}
