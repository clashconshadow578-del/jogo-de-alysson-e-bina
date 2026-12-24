// Progresso permanente: moedas, loja, rebirth, recordes. Não depende do navegador.
import { LOJA } from '../conteudo/loja.js';
import { ARVORE, REBIRTH } from '../conteudo/rebirth.js';
import { limparItens } from './itens.js';
import { limparArsenal } from './arsenal.js';
import { limparArvore } from './arvore.js';
import { RELIQUIAS, CHANCE_GUARDAR } from '../conteudo/reliquias.js';
import { SEGREDOS } from '../conteudo/segredos.js';

export const novoSave = () => ({
  v: 1, moedas: 0, loja: {}, arvore: {}, estrelas: 0, rebirths: 0,
  ganhasNaVida: 0, chefeNaVida: 0,            // zeram a cada rebirth
  melhorFase: 0, melhorAto: 0, perigo: -1, // perigo no fim do ato 1 da última partida (-1 = nunca medido): ver conteudo/pressao.js
  partidas: 0, abates: 0, moedasTotal: 0,
  reliquias: [], // ficaram da última partida e valem na próxima
  conta: { chefes: 0, mutantes: 0, evolucoes: 0, baus: 0, tarefas: 0, fusao: 0, minutos: 0 }, // para as metas
  itens: {}, itemNivel: {}, equip: {}, // itens de chefão: ficam para sempre, até no rebirth
  armas: {}, arma: 'pistolinha', azar: {}, heroinas: {}, heroina: 'prilili', // armas iniciais e personagens: ver arsenal.js
  montarias: {}, montaria: '', // { caramelo: 3 } = cópias que já caíram; montaria = a escolhida ('' = a pé)
  saber: 0, talentos: {}, // árvore de habilidades: ver arvore.js. (arvore, ali em cima, é a loja de estrelas)
  segredos: {}, // runas secretas já descobertas: { chinelo: 1 }
  bencao: 'alysson', caos: 0, som: true, musica: true, voz: true, vibrar: true, luz: true,
});

export function carregarSave(txt) {
  const base = novoSave();
  try {
    const s = JSON.parse(txt);
    if (!s || typeof s !== 'object') return base;
    for (const k in base) if (typeof s[k] === typeof base[k] && s[k] !== null) base[k] = s[k];
    for (const k of ['moedas', 'estrelas', 'rebirths', 'ganhasNaVida', 'chefeNaVida', 'caos'])
      if (!Number.isFinite(base[k]) || base[k] < 0) base[k] = 0;
    if (!Number.isFinite(base.perigo) || base.perigo < 0) base.perigo = -1;
    if (base.loja.sold) { base.loja.joia = Math.max(base.loja.joia || 0, base.loja.sold); } delete base.loja.sold; // as Recrutas viraram Porta-joias, mesmo preço e mesmo nível
    base.reliquias = Array.isArray(base.reliquias) ? [...new Set(base.reliquias)].filter((id) => Object.hasOwn(RELIQUIAS, id)) : [];
  } catch { /* save estragado: começa do zero */ }
  const novo = novoSave().conta;
  for (const k in novo) if (Number.isFinite(base.conta[k]) && base.conta[k] > 0) novo[k] = base.conta[k];
  base.conta = novo;
  base.segredos = Object.fromEntries(Object.keys(SEGREDOS).filter((id) => base.segredos[id]).map((id) => [id, 1]));
  limparItens(base); limparArsenal(base); limparArvore(base);
  return base;
}

export const custo = (def, nivel) => def.preco ? def.preco(nivel) : Math.round(def.custo * Math.pow(def.cresce || 1, nivel));

export function comprar(save, loja, id) {
  const defs = loja === 'loja' ? LOJA : ARVORE;
  const bolso = loja === 'loja' ? 'moedas' : 'estrelas';
  const d = defs[id], n = save[loja][id] || 0;
  if (!d || n >= d.max) return false;
  const c = custo(d, n);
  if (save[bolso] < c) return false;
  save[bolso] -= c;
  save[loja][id] = n + 1;
  return true;
}

export const podeRebirth = (s) => s.chefeNaVida >= REBIRTH.faseMin;

export function estrelasDoRebirth(s) {
  if (!podeRebirth(s)) return 0;
  return Math.floor(Math.pow(s.chefeNaVida - REBIRTH.faseMin + 1, 1.45) * 2 + Math.sqrt(s.ganhasNaVida / 400));
}

export function rebirth(s) {
  const g = estrelasDoRebirth(s);
  if (!g) return 0;
  s.estrelas += g;
  s.rebirths++;
  s.moedas = 0; s.ganhasNaVida = 0; s.chefeNaVida = 0; if (s.perigo > 0) s.perigo *= 0.5; // a loja zerou, a horda dá uma colher de chá
  const guarda = 0.08 * (s.arvore.heranca || 0);
  for (const k in s.loja) s.loja[k] = Math.floor(s.loja[k] * guarda);
  return g;
}

// Fim da partida: cada relíquia de chefão tem a sua chance. As trazidas da partida anterior já foram usadas.
export function guardarReliquias(save, doChefe, rng = Math.random) {
  save.reliquias = doChefe.filter(() => rng() < CHANCE_GUARDAR);
  return save.reliquias;
}

export function ganharMoedas(s, n) {
  s.moedas += n; s.ganhasNaVida += n; s.moedasTotal += n;
}
