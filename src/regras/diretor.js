// Decide o que aparece e quando: hordas, objetos, elite, capanga, chefão e troca de ato e de mapa.
import { mapaDe, voltaDe } from '../conteudo/fases.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { T, LADRAO, ESCORPIAO } from '../conteudo/inimigos/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { LONGE } from './memoria.js';
import { sortearObjeto } from './objetos.js';
import { entrarChefe } from './chefe.js';
import { inimigo, onda } from './hordas.js';
import { curar } from './atributos.js';
import { ATOS, CAPANGA } from '../conteudo/atos.js';
import { atoDe, andamento } from './ato.js';
import { medirPerigo } from './pressao.js';
import { moverPortao } from './runas.js';
import { PRESSAO } from '../conteudo/pressao.js';

export function diretor(s, dt) {
  const dur = RITMO.duracao(s.fase);
  if (s.modo === 'runas') { if (!moverPortao(s, dt)) s.modo = 'corrida'; } else if (s.modo === 'corrida') {
    s.ft += dt; medirPerigo(s, dt);
    const t = s.ft / dur, u = andamento(s);
    if ((s.proxOnda -= dt) <= 0) {
      s.proxOnda = RITMO.intervalo(s.fase, u);
      onda(s, RITMO.onda(s.fase, u) * PRESSAO.onda(s.perigo) * (0.7 + s.rng() * 0.6));
    }
    if ((s.proxObjeto -= dt) <= 0) { s.proxObjeto = RITMO.objeto; sortearObjeto(s); }
    if (s.eliteEm === 0 && atoDe(s).elite && t > 0.55) { s.eliteEm = 1; inimigo(s, tipoElite(s), (s.rng() * 2 - 1) * 3, LONGE, 1); }
    if (s.ladraoEm > 0 && t > s.ladraoEm) { s.ladraoEm = 0; inimigo(s, T.ladrao, 0, LONGE, 0, 0); s.fx.ladrao(); }
    if (s.escorpiaoEm > 0 && t > s.escorpiaoEm) { s.escorpiaoEm = 0; inimigo(s, T.escorpiao, (s.rng() * 2 - 1) * 3, LONGE, 1); s.fx.escorpiao(); }
    if (t >= 1) { s.modo = 'limpando'; if (atoDe(s).chefe) { s.pausaFase = 9; s.fx.alerta(dadosChefe(s)); } else entrarCapanga(s); }
  } else if (s.modo === 'limpando') {
    s.pausaFase -= dt;
    if (atoDe(s).chefe) { if (s.pausaFase <= 0 || (s.n === 0 && s.pausaFase < 7)) entrarChefe(s); }
    else if (s.n === 0 || (s.pausaFase <= 0 && !temElite(s))) { s.modo = 'vitoria'; s.pausaFase = 1.5; s.tn = 0; if (s.perigoAto1 < 0) s.perigoAto1 = s.perigo; curar(s, s.S.vida * 0.25); s.fx.atoVencido(s.ato); }
  } else if (s.modo === 'vitoria') {
    if ((s.pausaFase -= dt) <= 0) {
      const mudou = s.ato >= ATOS.length; if (atoDe(s).loja) s.lojaPend = true; if (mudou) { s.fase++; s.ato = 1; } else s.ato++;
      s.ft = 0; s.modo = 'runas'; s.portoes = 1; s.proxOnda = 0.5; s.proxObjeto = 4; s.nObjeto = 0; s.eliteEm = 0; s.ladraoEm = s.fase >= LADRAO.desde && s.rng() < LADRAO.chance / 3 ? 0.15 + s.rng() * 0.5 : 0; s.escorpiaoEm = s.fase >= ESCORPIAO.desde && s.rng() < ESCORPIAO.chance ? 0.2 + s.rng() * 0.3 : 0;
      if (mudou) s.fx.novaFase(s.fase); else s.fx.novoAto(s.ato);
    }
  }
}

const tipoElite = (s) => { const l = mapaDe(s.fase).elite; return T[l[Math.floor(s.rng() * l.length)]]; };
// eelite = 2: em vez de relíquia, deixa um baú (ver matar em dano.js)
function entrarCapanga(s) {
  s.pausaFase = CAPANGA.espera; const t = tipoElite(s), i = inimigo(s, t, 0, LONGE, 2); if (i < 0) return;
  s.ehp[i] = s.emax[i] *= CAPANGA.hp(s.ato); s.er[i] *= CAPANGA.escala; s.eesc[i] *= CAPANGA.escala; s.fx.capanga(t);
}

// o ato só acaba com o capanga (e qualquer outro elite) no chão
const temElite = (s) => { for (let i = 0; i < s.n; i++) if (s.eelite[i] && s.ehp[i] > 0) return true; return false; };
// o capanga que está barrando o fim do ato (índice dele), ou -1
export const capangaDe = (s) => { if (s.modo === 'limpando' && !atoDe(s).chefe) for (let i = 0; i < s.n; i++) if (s.eelite[i] === 2 && s.ehp[i] > 0) return i; return -1; };

export function dadosChefe(s) {
  return CHEFES[(s.fase - 1) % CHEFES.length];
}

// Depois da última fase a masmorra recomeça mais funda: Catacumba Mofada 2, 3, 4...
export function dadosFase(s) {
  const f = mapaDe(s.fase), volta = voltaDe(s.fase);
  return { ...f, nome: volta > 1 ? `${f.nome} ${volta}` : f.nome, ato: f.atos[s.ato - 1] };
}
