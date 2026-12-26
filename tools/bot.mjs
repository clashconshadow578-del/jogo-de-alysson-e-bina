// Robô que joga sozinho: serve para medir a progressão sem precisar jogar 3 horas.
// Uso: npm run bot -- [partidas] [semente] [segundos]   (sem semente ou 0: roda 3 em paralelo; para sozinho em 50 segundos)
import { execFile } from 'node:child_process';
import { novaPartida, passo } from '../src/regras/partida.js';
import { proximaReliquia, pegarReliquia } from '../src/regras/premios.js';
import { centroDa, trocarRunas, totalRunas } from '../src/regras/runas.js';
import { abrirLojinha, comprarNaLojinha, curarNaLojinha, precoCura, precoTroca, trocarPrateleira } from '../src/regras/lojinha.js';
import { usarPoder } from '../src/regras/ataque.js';
import { semente } from '../src/regras/util.js';
import { novoSave, comprar, custo, ganharMoedas, podeRebirth, estrelasDoRebirth, rebirth, guardarReliquias } from '../src/progresso/progresso.js';
import { receberItem, equipar } from '../src/progresso/itens.js';
import { receberArma, escolherArma, comprarArma, nivelDaArma, heroinaLivre, escolherHeroina } from '../src/progresso/arsenal.js';
import { trocarArma } from '../src/regras/armas.js';
import { ARMAS } from '../src/conteudo/armas/index.js';
import { abrirBau } from '../src/regras/bau.js';
import { fecharPartida, bonusMetas, totalMetas } from '../src/progresso/metas.js';
import { recalcular } from '../src/regras/atributos.js';
import { defesa } from '../src/regras/dano.js';
import { capangaDe } from '../src/regras/diretor.js';
import { RITMO } from '../src/conteudo/ritmo.js';
import { PRESSAO } from '../src/conteudo/pressao.js';
import { CORPO } from '../src/conteudo/runas/index.js';
import { ITENS } from '../src/conteudo/itens/index.js';
import { elementoDaArma, elementoDaRuna, vantagem } from '../src/conteudo/elementos.js';
import { LOJA } from '../src/conteudo/loja.js';
import { NOS, RAMOS } from '../src/conteudo/arvore/index.js';
import { aprender, aprenderCaminho, pontosLivres, impede } from '../src/progresso/arvore.js';
import { ARVORE } from '../src/conteudo/rebirth.js';

// falta vida? compara a dela com a de um monstro comum no fim deste mapa: 0 = está sobrando, 2 = encostou, morreu
export const medo = (s) => Math.max(0, Math.min(2, 1 + Math.log(10 * RITMO.hp(s.fase, s.ato / 5) * PRESSAO.hp(s.perigo) * defesa(s) / s.S.vida) / 2));
const GOSTO = { ricochete: 1.3, gemeo: 1.8, pipoca: 1, tomada: 2.4, frio: 1, grandao: 0.8, cara: 0.9, teimosia: 0.5, embalo: 9, disparada: 1.2, fome: 11, coracao: 7, vampira: 12, medalha: 2.6, empurrao: 0.6, rasteira: 0.15, cofre: 1.5 }; // quanto vale 1 ponto de cada portal
// decide para onde andar: foge de perigo, escolhe o melhor portão e mira em alguém
export function pensar(s) {
  if (s.olhar === 2) return s.x; // o Olhão está olhando: ninguém se mexe
  const m0 = medo(s), m = s.tarefa, nota = (x) => {
    let v = -Math.abs(x - s.x) * 0.15;
    for (const p of s.perigos) if (Math.abs(x - p.x) < p.w + 0.6) v -= 40;
    for (let i = 0; i < s.tn; i++) {
      const falta = -s.tz[i] / s.tvz[i];
      if (falta > -0.05 && falta < 0.9) { const px = s.tx[i] + s.tvx[i] * falta; if (Math.abs(px - x) < 0.6 + s.tr[i] + 0.25) v -= 18; }
    }
    for (const q of s.zonas) if (q.d > 0 && Math.abs(q.z) < q.r + 1 && Math.abs(q.x - x) < q.r + 0.5) v -= 14;
    for (const p of s.objetos) {
      if (p.z < -30) continue;
      const dentro = Math.abs(p.x - x) < p.w + (p.t === 'portal' ? -0.1 : 0.4);
      if (p.t === 'alvo') { if (p.dano && p.z > -7) { if (dentro) v -= 30; } else v += 9 - Math.min(9, Math.max(0, Math.abs(p.x - x) - p.w * 0.6) * 4); continue; } // pedaço do chefão: atira, e sai da frente se vier rolando
      if (p.t === 'portal') { if (dentro) v += (GOSTO[p.g] * p.v) * (p.g === 'coracao' || p.g === 'teimosia' || p.g === 'vampira' ? 0.4 + m0 : 1) * (p.preco ? 0.45 : 1) * (p.z > -12 ? 2 : 0.6); }
      else if (p.t === 'selo') { if (dentro) v += 10; else v += 5 - Math.min(5, Math.abs(p.x - x)); }
      else if (p.t === 'alma') { v += (p.z > -14 ? 11 : 4) - Math.min(p.z > -14 ? 11 : 4, Math.abs(p.x - x) * 2); }
      else if (p.t === 'mimo') { if (dentro) v += 12; }
      else if (dentro) v += p.z > -5 && p.t !== 'idolo' ? -25 : p.t === 'bau' ? 9 : 3;
    }
    let perto = 0; const escala = 1 / defesa(s);
    for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] > -5.5 && s.ez[i] < 0.8 && s.evolta[i] <= 0 && Math.abs(s.ex[i] - x) < 0.8 + s.er[i]) v -= Math.min(45, 5 + 60 * s.ehp[i] / escala / s.vida); // vai encostar: quanto mais vida ele tem perto da dela, mais ela foge
    for (let i = 0; i < s.n; i++) if (s.ez[i] > -30 && s.ez[i] < 0 && Math.abs(s.ex[i] - x) < 0.6) perto += 1 + (30 + s.ez[i]) * 0.05;
    if (m && !m.feito && s.modo === 'corrida') { // a tarefa do trecho
      if (m.id === 'luz') v += Math.abs(m.x - x) < m.raio - 0.3 ? 12 : 6 - Math.abs(m.x - x) * 1.5;
      else if (m.id === 'ovo' && m.max) { let z = -14, q = m.x; for (let i = 0; i < s.n; i++) if (s.ehp[i] > 0 && s.ez[i] < -3 && s.ez[i] > z && Math.abs(s.ex[i] - m.x) < 1.4) { z = s.ez[i]; q = s.ex[i]; } v += 9 - Math.min(9, Math.abs(q - x) * 4); }
      else if (m.id === 'chaves') for (let i = 0; i < s.n; i++) if (s.emissao[i] && s.ehp[i] > 0 && s.ez[i] < -2 && s.ez[i] > -27) v += 9 - Math.min(9, Math.abs(s.ex[i] - x) * 4);
    }
    if (s.chefe) v += 6 - Math.abs(s.chefe.x - x);
    const cp = capangaDe(s); if (cp >= 0) { const c = s.cap, vem = c.modo === 'mira' || c.modo === 'investe', d = Math.abs((c.modo === 'mira' && c.relogio > 0.5 ? s.ex[cp] : c.alvoX) - x); if (vem) { if (d < 1.4 + s.er[cp]) v -= 50; } else v += 5 - Math.min(5, Math.abs(s.ex[cp] - x)); } // vai investir: sai da frente
    return v + Math.min(perto, 6);
  };
  let melhor = -1e9, k = s.x;
  for (let x = -4.2; x <= 4.21; x += 0.6) { if (x < s.limE - 0.3 || x > s.limD + 0.3) continue; const n = nota(x); if (n > melhor) { melhor = n; k = x; } }
  return k;
}

// limite = segundos de jogo; prazo = relógio de verdade: passou dele, a partida para onde estiver (s.cortada); espia = recebe a partida a cada passo
export function partida(save, rng, limite = 4500, prazo = Infinity, espia = null) {
  const s = novaPartida({ save, rng, bonus: bonusMetas(save) });
  let reacao = 0, passos = 0;
  while (s.modo !== 'fim' && s.t < limite) {
    if (++passos % 200 === 0 && performance.now() > prazo) { s.cortada = true; break; }
    if (s.lojaPend) compras(s);
    while (s.bausPend > 0) abrirBau(s);
    while (s.segredosPend.length) { const id = s.segredosPend.pop(); save.segredos[id] = 1; (s.achou ||= []).push(`${id} na fase ${s.fase}`); }
    while (s.reliquiasPend > 0) { const r = proximaReliquia(s); pegarReliquia(s, r.ids[0], r.doChefe); }
    while (s.armasPend.length) { const id = s.armasPend.pop(), r = receberArma(save, id); (s.achou ||= []).push(`${ARMAS[id].nome} no mapa ${s.fase}`); if (gostaDaArma(id) > gostaDaArma(s.arma)) { escolherArma(save, id); trocarArma(s, id); } else if (r.nivel > 1 && s.arma === id) recalcular(s); }
    while (s.itensPend.length) { // veste sempre o mais raro
      const it = s.itensPend.pop(), r = receberItem(save, it), agora = save.equip[ITENS[it.id].espaco];
      if (r.tipo !== 'repetido' && (!agora || it.rar >= save.itens[agora])) equipar(save, it.id);
      recalcular(s);
    }
    if ((reacao -= 1 / 40) <= 0) { reacao = 0.18; s.alvo = s.escolha ? escolherRuna(s) : pensar(s); } // reflexo de gente
    if (s.ult >= 1 && (s.chefe || s.n > 12)) usarPoder(s);
    passo(s, 1 / 40); espia?.(s);
  }
  ganharMoedas(save, s.moedas); save.saber += s.saber; guardarReliquias(save, s.doChefe, rng);
  fecharPartida(save, s);
  return s;
}
// que runa o robô prefere: um jogador comum, que gosta de repetir o que já tem e evita ficar pesado demais
const NOTA = { porrada: 6, pressa: 6, escopeta: 7, rajada: 6, furar: 5, boca: 5, brasa: 6, catapora: 5, eco: 6, coquinho: 5, cutucao: 5, raio: 6, bazuca: 6, estrelas: 6, bolhas: 5, drone: 4, trambolho: 6, soluco: 5, onda: 5, cotovelo: 5, chilique: 5, laser: 5, arcoiris: 5 };
const notaRuna = (s, o) => ((NOTA[o.id] || 3.5) + (s.runas[o.id] ? 1.5 : 0) + ((o.id === 'trambolho' && s.A.peso > 60) || ((o.id === 'chilique' || o.id === 'cotovelo') && s.S.vida < 80) ? -4 : 0)) * (1 + (o.q - 1) * 0.6);
function escolherRuna(s) {
  const e = s.escolha, m0 = medo(s), notas = e.ops.map((o) => CORPO.includes(o.id) ? 3 + m0 * 3.5 : notaRuna(s, o) * vantagem(s.fase, elementoDaRuna(o.id)) ** 0.7); let m = notas.indexOf(Math.max(...notas));
  if (notas[m] < 6 && trocarRunas(s)) return escolherRuna(s);
  e.pressa = e.z > -14; return centroDa(e, m);
}
function compras(s) {
  const l = abrirLojinha(s); if (!SEM) { const nota = (id) => (10 + gostaDaArma(id)) * vantagem(s.fase, elementoDaArma(id)), boa = Object.keys(ARMAS).filter((id) => nivelDaArma(s.save, id)).sort((a, b) => nota(b) - nota(a))[0]; if (boa !== s.arma) trocarArma(s, boa); } if (s.vida < s.S.vida * 0.5 && s.cristais > precoCura(s) * 2) curarNaLojinha(s);
  for (let volta = 0; volta < 6; volta++) {
    for (const t of ['unica', 'reliquia', 'runa', 'livro', 'treco']) l.itens.forEach((p, i) => { if (p.tipo === t) comprarNaLojinha(s, i); });
    if (s.cristais < precoTroca(s) + 60 || !trocarPrateleira(s)) break;
  }
}

// ordem de força medida em test/armas.test.js (TABELA=1). SEM_ARMAS=1 joga só de Pistolinha, para comparar
const FORCA = ['pistolinha', 'cajado', 'estilingue', 'varinha', 'sapo', 'pipoqueira', 'guardachuva', 'pinca', 'regador', 'nuvem', 'olho', 'femur', 'ferrao', 'teia', 'tentaculo', 'colher', 'secador', 'microfone', 'bafo', 'punho'];
const SEM = process.env.SEM_ARMAS, gostaDaArma = (id) => (SEM ? 0 : FORCA.indexOf(id));
// árvore de habilidades: escolhe um galho (GALHO=bruxa troca, GALHO=nenhum joga sem) e vai até a coroa; depois só o broto sem fim e o galho vizinho
const GALHO = process.env.GALHO || 'atiradora';
export function crescer(save, galho = GALHO) {
  if (!RAMOS[galho]) return; const outro = galho === 'muralha' ? 'atiradora' : 'muralha', rota = (g) => ['marco', '1.a', '1.b', '1.c', '0.a', '0.b', '0.c', '2.a', '2.b', '2.c'].map((k) => `${g}.${k}`);
  for (const id of [...rota(galho), ...Object.keys(NOS).filter((id) => NOS[id].ramo === galho && NOS[id].tipo === 'folha'), `${galho}.coroa`, ...rota(outro)]) { if (!pontosLivres(save)) return; if (id.endsWith('coroa') && !impede(save, id)) aprender(save, id); else if (!save.talentos[id] && !id.endsWith('coroa')) aprenderCaminho(save, id); }
  while (pontosLivres(save) && aprender(save, `${galho}.broto`));
}
export function gastar(save) {
  crescer(save);
  if (!SEM) { for (const id of ['microfone', 'secador', 'regador', 'estilingue']) if (!nivelDaArma(save, id) && save.estrelas >= ARMAS[id].preco) { comprarArma(save, id); if (gostaDaArma(id) > gostaDaArma(save.arma)) escolherArma(save, id); break; } for (const h of ['tempestade', 'belladonna']) if (heroinaLivre(save, h)) { escolherHeroina(save, h); break; } }
  const peso = { dano: 1, cad: 1.1, vida: 1.3, joia: 1.6, ouro: 1.3, crit: 1.5, arm: 1.6, regen: 1.8, xp: 1.4, sorte: 1.9, troca: 5, ult: 2 };
  for (;;) {
    const l = Object.keys(LOJA).filter((k) => (save.loja[k] || 0) < LOJA[k].max).map((k) => [custo(LOJA[k], save.loja[k] || 0) * peso[k], k]).sort((a, b) => a[0] - b[0]);
    if (!l.length || !comprar(save, 'loja', l[0][1])) break;
  }
  for (const k of ['forca', 'raio', 'tesouro', 'comeco', 'bumerangue', 'laser', 'slotArma', 'heranca', 'constelacao']) while (save.estrelas >= custo(ARVORE[k], save.arvore[k] || 0) && comprar(save, 'arvore', k) && k !== 'forca');
}

function relatorio(sd, runs, segundos) {
  const save = novoSave(), rng = semente(sd * 7919), ini = performance.now(), out = { push: (l) => console.log(l) };
  out.push([`\n=== semente ${sd} ===`, 'part mapa.ato tempo abates  moedas runas nivel    dps | total  loja'].join('\n'));
  let min = 0;
  for (let r = 1; r <= runs && performance.now() - ini < segundos * 1000; r++) {
    const s = partida(save, rng, 4500, ini + segundos * 1000);
    min += s.t / 60 + 0.4;
    out.push(`${String(r).padStart(3)}  ${String(s.fase).padStart(2)}.${s.ato}${s.chefe ? 'C' : ' '} ${s.t.toFixed(0).padStart(5)}s ${String(s.abates).padStart(5)} ${String(s.moedas).padStart(7)} ${String(totalRunas(s)).padStart(5)} ${String(s.nivel).padStart(5)} ${s.dps.toFixed(0).padStart(7)} | ${min.toFixed(0).padStart(3)}min dano${save.loja.dano || 0} cad${save.loja.cad || 0} vida${save.loja.vida || 0}` + (s.achou ? `, achou ${s.achou.join(' e ')}` : ''));
    if (podeRebirth(save) && save.chefeNaVida >= 3 + Math.floor(save.rebirths / 2)) {
      out.push(`     *** REBIRTH ${save.rebirths + 1}: +${estrelasDoRebirth(save)} estrelas aos ${min.toFixed(0)} min (venceu chefão ${save.chefeNaVida})`);
      rebirth(save);
    }
    gastar(save);
  }
}

if (process.argv[1]?.endsWith('bot.mjs')) {
  const runs = +process.argv[2] || 25, segundos = +process.argv[4] || 50;
  if (+process.argv[3]) relatorio(+process.argv[3], runs, segundos);
  else for (const sd of [1, 2, 3]) execFile(process.execPath, [process.argv[1], runs, sd, segundos], { maxBuffer: 1e7 }, (e, o, err) => console.log(o || err));
}
