// Junta loja + bênção + livros + relíquias + rebirth nos atributos finais (s.S).
import { BENCAOS } from '../conteudo/bencaos/index.js';
import { ARMAS } from '../conteudo/armas/index.js';
import { LIVROS } from '../conteudo/livros.js';
import { RELIQUIAS } from '../conteudo/reliquias.js';
import { LOJA } from '../conteudo/loja.js';
import { REBIRTH, CAOS } from '../conteudo/rebirth.js';
import { ITENS, statsDoItem, forcaDoItem, conjuntoCompleto } from '../conteudo/itens/index.js';
import { clamp } from './util.js';

export function recalcular(s) {
  const S = { dano: 0, cad: 0, crit: 0.03, critD: 1, proj: 0, tam: 0, perf: 0, vida: 100, regen: 0, arm: 0, sorte: 0, ouro: 0, xp: 0, soldDano: 0, soldIni: 0, trocas: 1, ult: 0 };
  let loja = 1, lojaOuro = 1, lojaCad = 1; // loja multiplica por fora: cada compra sempre se sente
  for (const id in s.save.loja) {
    const d = LOJA[id], n = s.save.loja[id];
    if (!d) continue;
    if (d.stat === 'dano') loja += d.v * n;
    else if (d.stat === 'cad') lojaCad += d.v * n;
    else if (d.stat === 'ouro') lojaOuro += d.v * n;
    else S[d.stat] += d.v * n;
  }
  const soma = (b) => { if (b) for (const k in b) S[k] += b[k]; };
  soma(BENCAOS[s.bencao].bonus);
  for (const id in s.livros) S[LIVROS[id].stat] += s.livros[id].v;
  for (const id in s.reliquias) soma(RELIQUIAS[id].bonus);
  const item = { dano: 1, cad: 1, ouro: 1 }, lista = [], extra = conjuntoCompleto(s.save.equip) ? 1 : 0; // itens vestidos multiplicam por fora, igual à loja
  for (const espaco in s.save.equip) {
    const id = s.save.equip[espaco], rar = s.save.itens[id];
    for (const [k, v] of statsDoItem(id, rar, s.save.itemNivel[id])) if (k in item) item[k] += v; else S[k] += v;
    lista.push({ mod: ITENS[id].mod, f: forcaDoItem(rar) + extra });
  }
  s.modAcertar = lista.filter((m) => m.mod.acertar); s.modMatar = lista.filter((m) => m.mod.matar); s.modSempre = lista.filter((m) => m.mod.sempre); s.modApanhar = lista.filter((m) => m.mod.apanhar);
  const a = s.save.arvore, rb = s.save.rebirths, eterno = s.bonusMetas * 1.1 ** (a.constelacao || 0);
  S.dano = (1 + S.dano + s.gate.dano) * loja * (1 + REBIRTH.bonusDano * rb) * (1 + 0.35 * (a.forca || 0)) * item.dano * eterno;
  S.cad = (1 + S.cad + s.gate.cad) * lojaCad * item.cad;
  S.ouro = (1 + S.ouro + s.gate.ouro) * lojaOuro * (1 + REBIRTH.bonusOuro * rb) * (1 + 0.4 * (a.tesouro || 0)) * (1 + CAOS.ouro * s.caos) * item.ouro * eterno;
  S.tam = 1 + S.tam; S.xp = 1 + S.xp; S.soldDano = 1 + S.soldDano;
  const antes = s.S.vida || S.vida;
  s.S = S;
  if (S.vida > antes) s.vida = Math.min(S.vida, s.vida + S.vida - antes);
}

export function multHeroi(s) {
  const falta = 1 - clamp(s.vida / s.S.vida, 0, 1);
  return s.S.dano * (s.reliquias.pimenta ? 1 + 0.9 * falta : 1);
}

export function multCad(s) {
  return s.S.cad * (s.ultAtivo > 0 ? BENCAOS[s.bencao].cadencia || 1 : 1) * (1 + (s.acucar || 0) * (s.acucarF || 0));
}

export function danoArma(s, w) {
  return ARMAS[w.id].base.dano * w.dano * multHeroi(s);
}

export function curar(s, n) {
  s.vida = Math.min(s.S.vida, s.vida + n);
}
