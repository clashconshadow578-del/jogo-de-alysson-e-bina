// Faz a arma atirar e cada runa soltar o golpe dela. As contas ficam em arma.js; o golpe, em conteudo/runas/.
import { ARMA } from '../conteudo/arma.js';
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { cadencia, danoTiro, disparar } from './arma.js';

const c = { dano: 0, proj: 0, perf: 0, tam: 1, cad: 1, w: 0 };
function contexto(s, r, cad) { // o que a runa precisa saber para bater: cada cópia bate mais, a cada duas sai um a mais
  const { def, n } = r, j = r.joia ? def.joia : {};
  c.dano = danoTiro(s) * (def.forca || 1) * (1 + 0.45 * (n - 1)) * (j.forca || 1); c.proj = (def.proj || 1) + Math.floor((n - 1) / 2) + (j.proj || 0);
  c.perf = (def.perf || 0) + s.A.perf + (j.perf || 0); c.tam = s.S.tam * (1 + 0.06 * (n - 1)) * (j.tam || 1); c.cad = cad; c.w = r.idx;
  return c;
}

export function atacar(s, dt) {
  const cad = cadencia(s), pac = Math.max(1, cad / ARMA.maxCad); s.cadAgora = cad;
  for (const r of s.rSempre) r.def.sempre(s, dt, r, contexto(s, r, cad));
  s.cd -= dt * Math.min(cad, ARMA.maxCad);
  for (let salvas = 0; s.cd <= 0 && salvas < 3; salvas++) {
    s.cd += 1; disparar(s, pac); for (const { mod, f } of s.modTiro) mod.tiro(s, pac, f);
    for (const r of s.rTiro) { if ((r.conta += pac) < r.def.cada) continue; r.conta = r.conta >= 2 * r.def.cada ? 0 : r.conta - r.def.cada; r.def.tiro(s, r, contexto(s, r, cad)); }
    const k = s.A.skill; if (k?.tiro && (s.skillN += pac) >= k.cada) { s.skillN = s.skillN >= 2 * k.cada ? 0 : s.skillN - k.cada; k.tiro(s, s.A.f); }
  }
  if (s.cd < 0) s.cd = 0;
  if (s.ultAtivo > 0) BENCAOS[s.bencao].durante?.(s, dt);
}

export function usarPoder(s) {
  if (s.ult < 1 || s.modo === 'fim') return false;
  s.ult = 0; s.ultAtivo = BENCAOS[s.bencao].dura * (s.runas.surto?.joia ? 1.6 : 1);
  s.fx.poder(s.bencao);
  return true;
}
