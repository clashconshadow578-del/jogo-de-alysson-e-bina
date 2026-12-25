// A luta com o chefão: entrada, três etapas, fúria, segunda forma (alguns) e morte. Os golpes comuns ficam em conteudo/chefes/ataques.js;
// a mecânica única, as falas e o canto de cada um, no arquivo dele em conteudo/chefes/.
import { ATAQUES } from '../conteudo/chefes/ataques.js';
import { PISTA, FASES } from '../conteudo/fases.js';
import { RITMO } from '../conteudo/ritmo.js';
import { PRESSAO } from '../conteudo/pressao.js';
import { CAOS } from '../conteudo/rebirth.js';
import { LONGE, MAX_INI } from './memoria.js';
import { clamp } from './util.js';
import { ganharXp, matar, moeda } from './dano.js';
import { curar } from './atributos.js';
import { leis } from '../conteudo/leis.js';
import { dadosChefe } from './diretor.js';
import { sortearItem } from './itens.js';
import { sortearArma } from './armas.js';
import { cristal } from './lojinha.js';
import { limparEstados } from './estados.js';
import { limparAlvos } from './alvos.js';
import { baterVida, racharEscudo } from './trombada.js';
import { alerta } from './tarefas.js';
import { aviso, sobra } from './perigos.js';
import { brotar } from './hordas.js';
import { couro } from './couro.js';

// casa = onde ele para   piso = vida em que cada etapa acaba   cena = segundos de rugido, sem levar dano   verso = segundos de cada verso do canto
export const LUTA = { casa: -22, piso: [2 / 3, 1 / 3, 0], anda: 13, passo: 0.55, chega: 2.2, cena: 1.7, verso: 2.6, exposto: 2, casca: 0.25, unica: [6, 0.4, 0.4], cada: [13, 11, 8.5], fala: 10,
  // pressa dos golpes em cada etapa   dano = parte da vida máxima dela que cada golpe tira, no mínimo   pesado = quando é o corpo dele que acerta   gente = quanto da horda continua descendo em cada etapa   extra = na fúria, segundos entre os golpes de graça, no intervalo dos outros
  pressa: [1.1, 1.25, 1.55], dano: 0.09, pesado: 0.36, gente: [0, 0.14, 0.2], extra: 2.4,
  couro: 90, // segundos (ver couro.js)
  // ele vem descendo: segundos até alcançar a Prilili em cada etapa. Trocar de etapa manda ele de volta para o fundo; vencer a mecânica empurra (empurra = parte do caminho), cada vez menos: depois de "firme" segundos nada mais segura ele
  desce: [80, 72, 62], desce2: 85, empurra: 0.3, firme: 140, volta: 0.6, perto: -13.5, chegando: 0.8, toca: -3.2 };
export const LIM = PISTA - 0.7; // até onde a Prilili anda para cada lado

export function entrarChefe(s) {
  const d = dadosChefe(s);
  const hp = RITMO.hpChefe(s.fase) * (d.vida || 1) * (1 + CAOS.vida * s.caos) * PRESSAO.hpChefe(s.perigo) * leis(s.fase).nobre * (1 + alerta(s)); // quem fugiu contou tudo para ele
  limparEstados(s, MAX_INI); s.modo = 'chefe'; s.cs.antes = s.recebido; soltar(s);
  s.chefe = {
    d, nome: d.nome, forma: 1, x: 0, y: 0, z: LONGE, r: d.r, hp, max: hp, flash: 0, entrando: true, t: 0, cd: 1.6, ataque: 0, alvoX: 0, furia: false, seq: null, anim: 0,
    etapa: 1, vira: false, cena: 0, depois: null,      // vira = a etapa acabou; cena = está rugindo; depois = o que fazer quando a cena acaba
    exposto: 0, casca: false, escudo: false, some: false, // ponto fraco à mostra (leva o dobro), armadura, intocável, fora de alcance
    boca: 0, braco: 0, abre: 0, ergue: 0, salto: null, solto: false, // pose: boca e braco vão de 0 a 1; abre e ergue = por quantos segundos
    uni: null, proxUni: LUTA.unica[0], canto: 0, falaT: LUTA.fala, nf: 0, passoT: 0, ding: 0,
    voltas: 0, extra: 0, desce: 0, // 0 = no fundo do corredor   1 = encostou nela
  };
  s.fx.chefe(d);
}

// devolve a Prilili para o corredor inteiro
export function soltar(s) { s.limE = -LIM; s.limD = LIM; s.vento = 0; s.olhar = 0; s.tinta = 0; limparAlvos(s); }
export function expor(s, seg) { const b = s.chefe; b.exposto = Math.max(b.exposto, seg); b.desce = Math.max(0, b.desce - LUTA.empurra * Math.max(0, 1 - b.t / LUTA.firme)); s.fx.exposto(s.chefe); }
export function falar(s, tipo) { const b = s.chefe, l = [].concat(b.d.falas[tipo] || []); if (!l.length) return; b.falaT = LUTA.fala; s.fx.falaChefe(b.d, l[(tipo === 'provoca' ? b.nf++ : 0) % l.length], tipo); }
export const danoChefe = (s) => Math.max(13 * RITMO.dano(s.fase) * (1 + CAOS.dano * s.caos), s.S.vida * LUTA.dano);
export const danoPesado = (s) => Math.max(danoChefe(s) * 1.8, s.S.vida * LUTA.pesado); // quando o corpo dele acerta ela

// quanto do golpe passa. 0 = nada
export function defender(s, dano) {
  const b = s.chefe; if (b.vira || b.some) return 0;
  if (b.cena > 0 || b.escudo) { if (s.t - b.ding > 0.18) { b.ding = s.t; s.fx.escudoChefe(b); } return 0; }
  dano *= (b.exposto > 0 ? LUTA.exposto : 1) * (b.casca ? LUTA.casca : 1);
  return dano * couro(b, s.t, dano / b.max, LUTA.couro * (b.f?.vida || 1));
}
export function perderVida(s, dano) {
  const b = s.chefe, piso = b.max * LUTA.piso[b.etapa - 1]; b.hp -= dano; b.flash = 1;
  if (b.hp > piso) return;
  if (b.etapa < 3) { b.hp = Math.max(1, piso); b.vira = true; return; } // nenhum golpe pula etapa: todo mundo vê o chefão inteiro
  if (b.forma === 1 && formaDe(s)) return mudarForma(s);
  matarChefe(s);
}

// SEGUNDA FORMA: a barra acaba, ele cai... e se levanta outro, com a barra cheia. Cinco têm a deles (forma2 no arquivo do chefão);
// da segunda volta em diante os outros cinco também não param na primeira
const SOLTO = { vida: 0.45, dica: 'Nada segura mais ele!' };
export const formaDe = (s) => { const d = s.chefe.d; return d.forma2 || (s.fase > FASES.length ? { ...SOLTO, nome: `${d.nome} Sem Coleira`, titulo: 'Agora é Pessoal', ataques: [...d.ataques, 'raios'], furia: d.furia } : null); };
function mudarForma(s) {
  const b = s.chefe, f = formaDe(s); parar(s); b.forma = 1.5; b.fingindo = !!f.finge; b.canto = 0; b.vira = false; b.hp = 1; b.cena = 2.8; if (!f.finge) b.abre = 2.6; s.fx.caiu(b, f);
  b.depois = () => {
    b.forma = 2; b.f = f; b.nome = f.nome; b.fingindo = false; b.hp = b.max *= f.vida; b.etapa = 3; b.furia = true; b.t = 0; b.desce = 0; b.ataque = 0; b.cena = 1.8; b.abre = 1.6; b.cd = 1; b.proxUni = 6; b.falaT = LUTA.fala;
    s.fx.novaForma(b, f); falar(s, 'volta');
  };
}

export function matarChefe(s) {
  const b = s.chefe; falar(s, 'cai');
  b.hp = 0; s.chefe = null; s.tn = 0; s.perigos.length = 0; soltar(s);
  s.modo = 'vitoria'; s.pausaFase = 3;
  for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0) { s.ehp[i] = 0; matar(s, i); }
  const premio = 20 + s.fase * 15;
  for (let k = 0; k < 10; k++) moeda(s, b.x + (s.rng() - 0.5) * 5, b.z + (s.rng() - 0.5) * 5, premio / 10);
  ganharXp(s, 6 + s.fase * 5); cristal(s, 'chefe');
  curar(s, s.S.vida * 0.35);
  s.reliquiasPend++; s.reliquiasChefe++;
  s.conta.chefes++;
  s.itensPend.push(sortearItem(s, b.d.id)); sortearArma(s, b.d.id);
  s.save.chefeNaVida = Math.max(s.save.chefeNaVida, s.fase);
  if (s.recebido === s.cs.antes) s.cs.perfeitos.push(b.d.id); // sem tomar nenhum golpe
  if (s.fase === FASES.length) s.venceu = true;
  s.saber += 2 * s.fase; s.fx.chefeMorto(b, s.fase);
}

// para tudo o que ele estava fazendo
export function parar(s) { const b = s.chefe; b.seq = b.uni = b.salto = null; b.solto = b.casca = b.escudo = b.some = false; b.exposto = b.abre = b.ergue = 0; s.perigos.length = 0; s.tn = 0; soltar(s); }

function mudarEtapa(s) {
  const b = s.chefe; parar(s); b.vira = false; b.etapa++; b.desce = 0; b.cena = LUTA.cena; b.abre = LUTA.cena - 0.2; b.proxUni = LUTA.unica[b.etapa - 1]; b.cd = 1.2;
  if (b.etapa === 2) b.canto = b.d.canto.length * LUTA.verso; // na segunda etapa ele canta
  else { b.canto = 0; b.furia = true; s.fx.furia(b.d); falar(s, 'furia'); }
  s.fx.etapaChefe(b);
}

// anda até alguém e volta: usado pelo bote e pela mordida. em = segundos até bater; ate = até onde vem
export const saltar = (b, em, ate) => { b.salto = { t: 0, em, ate, bateu: false }; };
function mover(s, b, dt) {
  const q = b.salto;
  if (q) {
    q.t += dt; if (q.t > q.em - 0.26) b.z += (q.ate - b.z) * Math.min(1, dt * 18);
    if (!q.bateu && q.t >= q.em) { q.bateu = true; b.abre = 0; s.fx.bote(b); } if (q.t > q.em + 0.4) b.salto = null;
  } else { const a = aonde(b) - b.z; b.z += clamp(a, -15 * dt, 6 * dt); }
  const alto = b.some ? 15 : 0; b.y += clamp(alto - b.y, -34 * dt, 20 * dt);
  if (b.solto) return;
  if (Math.abs(b.alvoX - b.x) < 0.1) b.alvoX = (s.rng() * 2 - 1) * 1.9;
  b.x += clamp(b.alvoX - b.x, -1.7 * dt, 1.7 * dt);
}

// onde ele deveria estar agora: vem devagar até "perto" e no fim investe de vez
const aonde = (b) => (b.uni || b.cena > 0 ? LUTA.casa : b.desce < LUTA.chegando ? LUTA.casa + (LUTA.perto - LUTA.casa) * b.desce / LUTA.chegando : LUTA.perto + (LUTA.toca - LUTA.perto) * (b.desce - LUTA.chegando) / (1 - LUTA.chegando));
// Encostou: a vida que falta nele sai da dela. Se ela aguentar, ele cai; se foi um escudo que salvou, ele perde o que ela tinha e volta para o fundo
function encostar(s) {
  const b = s.chefe; s.fx.trombada(s.x, -0.6, 1); s.fx.bote(b); b.desce = 0; b.abre = 0; const perde = baterVida(s, b.hp, b.nome); if (s.modo === 'fim') return; racharEscudo(s, 'chefe'); b.voltas++; // se algo salvou a Prilili, ele volta mais depressa
  if (b.hp <= perde + 1) { b.etapa = 3; b.uni = b.seq = null; } perderVida(s, Math.min(perde, b.hp));
}

export function moverChefe(s, dt) {
  const b = s.chefe, puxa = (k, alvo, v) => { b[k] += clamp(alvo - b[k], -v * dt, v * dt); };
  b.anim += dt; if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 9);
  if (b.abre > 0) b.abre -= dt; if (b.ergue > 0) b.ergue -= dt; puxa('boca', b.abre > 0 ? 1 : 0, b.abre > 0 ? 4 : 11); puxa('braco', b.ergue > 0 ? 1 : 0, b.ergue > 0 ? 3 : 14);
  if (b.entrando) { // vem andando no escuro, passo por passo
    b.z += LUTA.anda * dt; if ((b.passoT -= dt) <= 0) { b.passoT = LUTA.passo; s.fx.passoChefe(b); }
    if (b.z >= LUTA.casa) { b.z = LUTA.casa; b.entrando = false; b.cena = LUTA.chega; b.abre = LUTA.chega - 0.4; s.fx.chefeChegou(b); falar(s, 'entra'); }
    return;
  }
  if (b.canto > 0) { const n = b.d.canto.length, i = n - Math.ceil(b.canto / LUTA.verso - 1e-6); if (b.verso !== i) { b.verso = i; s.fx.versoChefe(b.d, i, b.d.canto[i]); } b.canto -= dt; b.falaT = LUTA.fala * 0.6; if (b.canto <= 0) b.verso = -1; }
  mover(s, b, dt);
  if (b.cena > 0) { if ((b.cena -= dt) <= 0 && b.depois) { const f = b.depois; b.depois = null; f(s, b); } return; }
  if (b.vira || (b.etapa < 3 && b.hp <= b.max * LUTA.piso[b.etapa - 1])) return mudarEtapa(s);
  b.t += dt; if (b.exposto > 0) b.exposto -= dt;
  if (!b.uni && b.canto <= 0) { // descendo o corredor, passo a passo
    const era = b.desce; b.desce += dt / (b.forma === 2 ? LUTA.desce2 : LUTA.desce[b.etapa - 1]) * (1 + b.voltas * LUTA.volta); if ((b.passoT -= dt) <= 0) { b.passoT = b.desce > LUTA.chegando ? 0.5 : 1.5; s.fx.passoChefe(b); }
    if (era < LUTA.chegando && b.desce >= LUTA.chegando) { b.seq = null; b.abre = 9; s.fx.chegando(b); }
    if (b.desce >= 1) return encostar(s); if (b.desce >= LUTA.chegando) return; // na investida ele não ataca nem usa a mecânica: só vem
  }
  if ((b.falaT -= dt) <= 0) falar(s, 'provoca');
  const dano = danoChefe(s), ritmo = LUTA.pressa[b.etapa - 1] * (1 + Math.max(0, b.t - 75) / 60), U = b.d.unica, lista = b.f?.ataques || b.d.ataques;
  if (LUTA.gente[b.etapa - 1] > 0) brotar(s, dt, LUTA.gente[b.etapa - 1]);
  if (b.f?.sempre && !b.uni) b.f.sempre(s, b, dt, dano);
  if (b.uni) { b.uni.t += dt; if (U.mover(s, b, b.uni, dt, dano)) { b.uni = null; b.solto = false; b.proxUni = LUTA.cada[b.etapa - 1]; b.cd = 1; } return; }
  if (b.seq) {
    const q = b.seq; q.t -= dt * ritmo;
    if (q.t <= 0 && q.n > 0) { q.t += q.cada; q.n--; q.fn(q.n); }
    if (q.n <= 0) b.seq = null;
    return;
  }
  if ((b.proxUni -= dt) <= 0) { if (!s.perigos.length && !b.salto) { b.uni = { t: 0 }; s.fx.unica(b.d); U.comecar(s, b, b.uni, dano); } return; }
  if (b.furia && (b.extra -= dt) <= 0 && b.cd > 0.6 && !s.perigos.length && sobra(s, s.x, 1)) { b.extra = LUTA.extra; aviso(s, s.x, 1, dano, 0.95); } // na fúria nem o intervalo é descanso
  if ((b.cd -= dt * ritmo) <= 0) {
    const l = lista, id = b.furia && b.ataque % 3 === 2 ? b.f?.furia || b.d.furia : l[b.ataque % l.length];
    b.ataque++;
    b.cd = ATAQUES[id](s, b, dano, b.z + b.r);
    s.fx.ataqueChefe(id);
  }
}
