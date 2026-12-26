// Decide o que aparece e quando: o rio de monstros, tarefas, objetos, elite, capanga, chefão e troca de ato e de mapa.
import { mapaDe, voltaDe } from '../conteudo/fases.js';
import { CHEFES } from '../conteudo/chefes/index.js';
import { T, LADRAO, ESCORPIAO } from '../conteudo/inimigos/index.js';
import { RITMO } from '../conteudo/ritmo.js';
import { LONGE } from './memoria.js';
import { sortearObjeto } from './objetos.js';
import { entrarChefe } from './chefe.js';
import { inimigo, brotar, povoar } from './hordas.js';
import { curar, recalcular, decorar } from './atributos.js';
import { ATOS, CAPANGA } from '../conteudo/atos.js';
import { comecarCapanga } from './capanga.js';
import { atoDe } from './ato.js';
import { medirPerigo, subirVida, perigoDaVida } from './pressao.js';
import { moverPortao } from './runas.js';
import { TRECHOS } from '../conteudo/tarefas.js';
import { novaTarefa, moverTarefa } from './tarefas.js';
import { semPreco } from './dons.js';

// quantos monstros vêm enquanto não é a corrida normal: nunca para de vir gente, só diminui
const CALMA = { portao: 0.35, capanga: 0.45 };

export function diretor(s, dt) {
  const dur = RITMO.duracao(s.fase), entrada = s.ato === 1 && s.trecho === 1; // só na porta de um mapa novo o corredor fica vazio
  if (s.modo === 'runas') { if (!entrada) brotar(s, dt, CALMA.portao); if (!moverPortao(s, dt)) { s.modo = 'corrida'; if (entrada) povoar(s); } } else if (s.modo === 'corrida') {
    medirPerigo(s, dt); moverTarefa(s, dt);
    const fim = dur * s.trecho / TRECHOS, t = s.ft / dur, passou = dt * s.marcha; // correndo mais, o caminho anda mais e vem mais gente
    if (s.ft + passou < fim) { s.ft += passou; s.tranca = 0; }
    else if (s.tarefa.feito) return fimDoTrecho(s);
    else { if (!s.tranca) s.fx.trancou(s.tarefa); s.tranca += dt; if (s.ft < fim) s.ft = fim - 1e-4; } // portão trancado: o caminho não anda, e a horda só cresce
    brotar(s, passou, 1 + Math.min(2, s.tranca * 0.035));
    if ((s.proxObjeto -= passou) <= 0) { s.proxObjeto = RITMO.objeto; sortearObjeto(s); }
    if (s.eliteEm === 0 && atoDe(s).elite && t > 0.55) { s.eliteEm = 1; inimigo(s, tipoElite(s), (s.rng() * 2 - 1) * 3, LONGE, 1); }
    if (s.ladraoEm > 0 && t > s.ladraoEm) { s.ladraoEm = 0; inimigo(s, T.ladrao, 0, LONGE, 0, 0); s.fx.ladrao(); }
    if (s.escorpiaoEm > 0 && t > s.escorpiaoEm) { s.escorpiaoEm = 0; inimigo(s, T.escorpiao, (s.rng() * 2 - 1) * 3, LONGE, 1); s.fx.escorpiao(); }
  } else if (s.modo === 'limpando') {
    s.pausaFase -= dt;
    if (atoDe(s).chefe) { if (s.pausaFase <= 0 || (s.n === 0 && s.pausaFase < 7)) entrarChefe(s); }
    else { brotar(s, dt, CALMA.capanga); if (!temElite(s)) { s.modo = 'vitoria'; s.pausaFase = 1.5; s.tn = 0; if (s.perigoAto1 < 0) s.perigoAto1 = perigoDaVida(s); curar(s, s.S.vida * 0.25); s.saber += s.fase; s.fx.atoVencido(s.ato); } }
  } else if (s.modo === 'vitoria') {
    if ((s.pausaFase -= dt) <= 0) {
      const mudou = s.ato >= ATOS.length; if (atoDe(s).loja) s.lojaPend = true; if (mudou) { decorar(s); s.fase++; s.ato = 1; s.fugas = s.nascidos = 0; s.pacto = semPreco(); recalcular(s); } else s.ato++;
      s.ft = 0; s.trecho = 1; s.modo = 'runas'; s.portoes = 1; s.proxMonstro = 0.5; s.proxObjeto = 4; s.nObjeto = 0; s.eliteEm = 0; s.ladraoEm = s.fase >= LADRAO.desde && s.rng() < LADRAO.chance / 2 ? 0.15 + s.rng() * 0.6 : 0; s.escorpiaoEm = s.fase >= ESCORPIAO.desde && s.rng() < ESCORPIAO.chance ? 0.2 + s.rng() * 0.5 : 0;
      novaTarefa(s); if (mudou) s.fx.novaFase(s.fase); else s.fx.novoAto(s.ato);
    }
  }
}

// a tarefa saiu e o trecho acabou: ela toma um fôlego e segue com a tarefa nova, ou chega o capanga (ou o chefão) se era o último do ato.
// A runa é uma por ato: com uma por trecho a força dela dispara e nenhuma curva de dificuldade segura
function fimDoTrecho(s) {
  s.tranca = 0; const mais = subirVida(s);
  if (s.trecho < TRECHOS) { s.trecho++; curar(s, s.S.vida * 0.12); novaTarefa(s); s.fx.trecho(s.trecho, mais); return; }
  s.modo = 'limpando'; if (atoDe(s).chefe) { s.pausaFase = 9; s.fx.alerta(dadosChefe(s)); } else entrarCapanga(s);
}
// metros até a porta do chefão deste mapa
export const metrosAteChefe = (s) => Math.max(0, (ATOS.length - s.ato + 1) * RITMO.duracao(s.fase) - s.ft) * RITMO.corrida;

const tipoElite = (s) => { const l = mapaDe(s.fase).elite; return T[l[Math.floor(s.rng() * l.length)]]; };
// eelite = 2: em vez de relíquia, deixa um baú (ver matar em dano.js)
function entrarCapanga(s) {
  const t = tipoElite(s), i = inimigo(s, t, 0, LONGE, 2); if (i < 0) return;
  s.ehp[i] = s.emax[i] *= CAPANGA.hp(s.ato); s.er[i] *= CAPANGA.escala; s.eesc[i] *= CAPANGA.escala; comecarCapanga(s, i); s.fx.capanga(t);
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
