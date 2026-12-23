// O perigo da partida (s.perigo, um número que sobe e desce). Os valores ficam em conteudo/pressao.js.
import { PRESSAO as P } from '../conteudo/pressao.js';
import { multCad, multHeroi } from './atributos.js';
import { RITMO } from '../conteudo/ritmo.js';

// save que nunca mediu o perigo (-1): estima pela força que a Prilili já traz da loja, dos itens e das estrelas
const estimar = (s) => Math.max(0, Math.log(multHeroi(s) * multCad(s) * (1 + s.S.crit * s.S.critD)) / Math.log(P.hp(1)) - P.folgaForca);
export const perigoInicial = (s) => (s.save.perigo >= 0 ? s.save.perigo : estimar(s)) * P.comeca;
export const nivelPerigo = (s) => Math.floor(s.perigo);
export const respiro = (s, dano) => { s.perigo = Math.max(0, s.perigo - P.tombo * Math.min(1, dano / s.S.vida)); };

export function medirPerigo(s, dt) {
  if (s.ft < P.calma) return;
  let z = -RITMO.vista, vivos = 0; // ninguém à vista = a horda está morrendo na porta
  for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] < 0 && s.ez[i] > -RITMO.vista) { vivos++; if (s.ez[i] > z) z = s.ez[i]; }
  s.folga += (-z - s.folga) * Math.min(1, dt * 0.6);
  const antes = Math.floor(s.perigo / P.aviso);
  const matando = s.t - s.ultMorte < 2 && vivos < P.cheia; // horda só travada (gelo, empurrão) não conta
  s.perigo = Math.max(0, s.perigo + dt * (1 + s.perigo / P.embala) * (s.folga < P.perto ? -P.desce : !matando ? 0 : s.folga > P.porta ? P.sobeJa : s.folga > P.longe ? P.sobe : 0));
  const agora = Math.floor(s.perigo / P.aviso);
  if (agora > antes && agora > s.perigoVisto) { s.perigoVisto = agora; s.fx.perigoSubiu(agora * P.aviso); }
}
