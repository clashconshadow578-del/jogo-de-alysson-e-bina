// Junta loja + bênção + livros + relíquias + joias + rebirth nos atributos finais (s.S) e monta a arma (s.A).
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { LIVROS } from '../conteudo/livros.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { LOJA } from '../conteudo/loja.js';
import { REBIRTH, CAOS } from '../conteudo/rebirth.js';
import { ITENS, statsDoItem, forcaDoItem, conjuntoCompleto } from '../conteudo/itens/index.js';
import { JOIAS } from '../conteudo/joias.js';
import { somarRunas, montarArma } from './arma.js';
import { HEROINAS } from '../conteudo/heroinas.js';
import { MONTARIAS, forcaDaMontaria } from '../conteudo/montarias.js';
import { ARMAS, forcaDaSkill } from '../conteudo/armas/index.js';
import { ARMA_W, HEROI_W } from './armas.js';
import { DONS } from '../conteudo/dons.js';
import { elementoDaArma, elementoDaRuna, vantagem } from '../conteudo/elementos.js';
import { leis } from '../conteudo/leis.js';

export function recalcular(s) {
  const S = { dano: 0, cad: 0, crit: 0.03, critD: 1, proj: 0, tam: 0, perf: 0, vida: 1, regen: 0, arm: 0, sorte: 0, ouro: 0, xp: 0, joiaIni: 0, trocas: 1, ult: 0 };
  let loja = 1, lojaOuro = 1, lojaCad = 1, corpo = 100; // loja multiplica por fora: cada compra sempre se sente
  for (const id in s.save.loja) {
    const d = LOJA[id], n = s.save.loja[id];
    if (!d) continue;
    if (d.stat === 'dano') loja += d.v * n;
    else if (d.stat === 'vida') corpo *= (1 + d.v) ** n; // a vida da loja multiplica em cima dela mesma: tem que alcançar a vida dos monstros
    else if (d.stat === 'cad') lojaCad += d.v * n;
    else if (d.stat === 'ouro') lojaOuro += d.v * n;
    else S[d.stat] += d.v * n;
  }
  const soma = (b) => { if (b) for (const k in b) S[k] += b[k]; };
  soma(BENCAOS[s.bencao].bonus);
  let gemas = 1; for (const id in s.livros) S[LIVROS[id].stat] += s.livros[id].v;
  for (const id in s.reliquias) soma(RELIQUIAS[id].bonus);
  for (const id in s.joias) if (id === 'vida') gemas += s.joias.vida.v / 100; else S[id] += JOIAS[id].pct ? s.joias[id].v / 100 : s.joias[id].v;
  const item = { dano: 1, cad: 1, ouro: 1 }, lista = [], extra = conjuntoCompleto(s.save.equip) ? 1 : 0; // itens vestidos multiplicam por fora, igual à loja
  for (const espaco in s.save.equip) {
    const id = s.save.equip[espaco], rar = s.save.itens[id];
    for (const [k, v] of statsDoItem(id, rar, s.save.itemNivel[id])) if (k in item) item[k] += v; else S[k] += v;
    lista.push({ mod: ITENS[id].mod, f: forcaDoItem(rar) + extra });
  }
  const hero = HEROINAS[s.heroina], arma = ARMAS[s.arma].skill, fa = forcaDaSkill(s.arma === 'pistolinha' ? 1 : s.save.armas[s.arma]); soma(hero.bonus); lista.push({ mod: hero.skill, f: 1 }); if (arma) lista.push({ mod: arma, f: fa }); // a personagem e a arma escolhida
  if (s.montaria) lista.push({ mod: MONTARIAS[s.montaria].skill, f: forcaDaMontaria(s.save.montarias[s.montaria]) * (1 + s.T.monta) });
  const T = s.T; for (const mod of T.mods) lista.push({ mod, f: 1 }); // a árvore de habilidades
  for (const id in s.dons) lista.push({ mod: DONS[id], f: s.dons[id].v / 100 }); // o que os portais deram
  s.vaza = s.arma === 'ferrao' ? ARMA_W : s.heroina === 'belladonna' ? HEROI_W : 0;
  s.modAcertar = lista.filter((m) => m.mod.acertar); s.modMatar = lista.filter((m) => m.mod.matar); s.modSempre = lista.filter((m) => m.mod.sempre); s.modApanhar = lista.filter((m) => m.mod.apanhar); s.modTiro = lista.filter((m) => m.mod.tiro && (m.mod.id in s.dons || T.mods.includes(m.mod))); s.modForca = T.mods.filter((m) => m.forca); s.modRitmo = T.mods.filter((m) => m.ritmo); s.modTarefa = lista.filter((m) => m.mod.tarefa);
  const a = s.save.arvore, rb = s.save.rebirths, eterno = s.bonusMetas * 1.1 ** (a.constelacao || 0);
  for (const k of ['crit', 'critD', 'arm', 'regen', 'sorte', 'xp', 'ult', 'tam', 'perf']) S[k] += T[k];
  S.dano = (1 + T.dano) * Math.max(0.2, 1 + S.dano) * loja * (1 + REBIRTH.bonusDano * rb) * (1 + 0.35 * (a.forca || 0)) * item.dano * eterno;
  S.cad = (1 + T.cad) * Math.max(0.2, 1 + S.cad) * lojaCad * item.cad;
  S.ouro = (1 + T.ouro) * (1 + S.ouro) * lojaOuro * (1 + REBIRTH.bonusOuro * rb) * (1 + 0.4 * (a.tesouro || 0)) * (1 + CAOS.ouro * s.caos) * item.ouro * eterno;
  S.tam = 1 + S.tam; S.xp = 1 + S.xp;
  s.rTiro = s.lista.filter((r) => r.def.tiro); s.rSempre = s.lista.filter((r) => r.def.sempre); s.rAcertar = s.lista.filter((r) => r.def.acertar); s.rMatar = s.lista.filter((r) => r.def.matar); s.rApanhar = s.lista.filter((r) => r.def.apanhar);
  const R = somarRunas(s); S.arm = Math.max(0, S.arm + R.arm); S.regen = Math.max(0, S.regen + R.regen); S.ult += R.ult; S.vida = Math.max(20, corpo * (1 + T.vida) * S.vida * Math.max(0.2, gemas) * R.xvida * (1 + s.cresce.vida)); // itens e livros x portais x loja x runas
  const antes = s.S.vida || S.vida;
  s.S = S;
  if (S.vida > antes) s.vida = Math.min(S.vida, s.vida + S.vida - antes); else if (s.vida > S.vida) s.vida = S.vida;
  montarArma(s, R); contarElementos(s);
}

// s.vale = quanto cada origem de dano vale neste mapa (0 e 125 são a arma; 1 em diante, as runas; ver ferir em dano.js)
function contarElementos(s) {
  s.vale.fill(1); s.vale[0] = s.vale[ARMA_W] = vantagem(s.fase, elementoDaArma(s.arma)); for (const r of s.lista) s.vale[r.idx] = vantagem(s.fase, elementoDaRuna(r.id));
  const m = s.manjado, k = leis(s.fase).memoria; if (m && k < 1 && (m.w || m.arma === s.arma)) s.vale[m.w] *= k; // Lei da Memória. Trocou de arma, a masmorra se perde
}
// saiu do mapa: a masmorra decora o que mais bateu nele
export function decorar(s) { let w = 0; for (let k = 0; k < s.danos.length; k++) if (s.danos[k] - s.danosAntes[k] > s.danos[w] - s.danosAntes[w]) w = k; s.manjado = { w, arma: s.arma }; s.danosAntes.set(s.danos); }

export function curar(s, n) {
  s.vida = Math.min(s.S.vida, s.vida + n * leis(s.fase).cura);
}
