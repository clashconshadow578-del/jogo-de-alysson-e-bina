// O perigo da partida (s.perigo, um número que sobe e desce). Os valores ficam em conteudo/pressao.js.
import { PRESSAO as P } from '../conteudo/pressao.js';
import { multCad, multHeroi, danoTiro } from './arma.js';
import { andamento, vidaComum } from './ato.js';
import { defesa } from './dano.js';
import { RITMO } from '../conteudo/ritmo.js';

// save que nunca mediu o perigo (-1): estima pela força que a Prilili já traz da loja, dos itens e das estrelas
const estimar = (s) => Math.max(0, Math.log(multHeroi(s) * multCad(s) * (1 + s.S.crit * s.S.critD)) / Math.log(P.hp(1)) - P.folgaForca);
// até onde o perigo pode ir sem que um monstro comum tire mais do que esta parte da vida dela
const limite = (s, parte) => Math.max(0, Math.log(parte * s.S.vida / defesa(s) / (8 * RITMO.hp(s.fase, andamento(s)))) / Math.log(P.hp(1)));
export const perigoInicial = (s) => Math.min(limite(s, P.corpoIni), (s.save.perigo >= 0 ? s.save.perigo : estimar(s)) * P.comeca);
export const nivelPerigo = (s) => Math.floor(s.perigo);
// a escada segura a vida dos monstros mesmo quando o perigo cai: este é o perigo que daria a vida que eles têm agora. É ele que a próxima partida lembra
export const perigoDaVida = (s) => Math.max(0, Math.log(vidaComum(s) / RITMO.hp(s.fase, andamento(s))) / Math.log(P.hp(1)));
export const respiro = (s, dano) => { s.perigo = Math.max(0, s.perigo - P.tombo * Math.min(1, dano / s.S.vida)); };

// acabou o trecho: o próximo começa acima da média deste. Devolve quantos % a mais de vida os monstros ganharam
export function subirVida(s) {
  const antes = s.vidaT > 0 ? s.vidaSoma / s.vidaT : vidaComum(s); s.vidaPiso = Math.max(s.vidaPiso, antes) * P.subida; s.vidaSoma = s.vidaT = 0; s.perigoTeto = s.perigo + P.porTrecho;
  return Math.round((vidaComum(s) / antes - 1) * 100);
}

export function medirPerigo(s, dt) {
  if (s.ft < P.calma) return;
  let z = -RITMO.vista, vivos = 0; // ninguém à vista = a horda está morrendo na porta
  for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] < 0 && s.ez[i] > -RITMO.vista) { vivos++; if (s.ez[i] > z) z = s.ez[i]; }
  s.folga += (-z - s.folga) * Math.min(1, dt * 0.6);
  const antes = Math.floor(s.perigo / P.aviso);
  // horda só travada (gelo, empurrão) não conta, e nem a que só cai por golpe que mata na hora: a arma tem que dar conta dela
  const vida = vidaComum(s), aguenta = danoTiro(s) * (1 + s.A.rajada) * Math.max(1, s.cadAgora) * P.folego > 8 * vida; s.vidaSoma += vida * dt; s.vidaT += dt;
  const matando = s.t - s.ultMorte < 2 && vivos < P.cheia && aguenta && s.perigo < s.perigoTeto && s.perigo < limite(s, s.folga > P.porta ? P.corpoPorta : P.corpo);
  s.perigo = Math.max(0, s.perigo + dt * (1 + s.perigo / P.embala) * (s.folga < P.perto ? -P.desce : !matando ? 0 : s.folga > P.porta ? P.sobeJa : s.folga > P.longe ? P.sobe : 0));
  const agora = Math.floor(s.perigo / P.aviso);
  if (agora > antes && agora > s.perigoVisto) { s.perigoVisto = agora; s.fx.perigoSubiu(agora * P.aviso); }
}
