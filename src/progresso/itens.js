// Coleção de itens de chefão. Guarda um de cada, sempre na melhor raridade encontrada.
//   save.itens = { osso_cabeca: 3, ... } (raridade de 0 a 4)   save.itemNivel = { osso_cabeca: 2, ... }
//   save.equip = { cabeca: 'osso_cabeca', ... }
import { ITENS, ESPACOS } from '../conteudo/itens/index.js';
import { RARIDADES } from '../conteudo/raridades.js';

// novo = não tinha   melhor = tinha mais fraco   repetido = sobe o nível
export function receberItem(save, { id, rar }) {
  const antes = save.itens[id];
  if (antes !== undefined && rar <= antes) return { tipo: 'repetido', nivel: (save.itemNivel[id] = (save.itemNivel[id] || 0) + 1) };
  save.itens[id] = rar;
  return { tipo: antes === undefined ? 'novo' : 'melhor', antes };
}
export const vestido = (save, id) => save.equip[ITENS[id].espaco] === id;
export function equipar(save, id) {
  if (save.itens[id] === undefined) return false;
  save.equip[ITENS[id].espaco] = id; return true;
}
export function tirar(save, espaco) { delete save.equip[espaco]; }

export function limparItens(save) { // save antigo ou estragado
  const itens = {}, equip = {}, itemNivel = {};
  for (const id in ITENS) { const r = save.itens?.[id]; const n = save.itemNivel?.[id]; if (!Number.isInteger(r) || r < 0 || r >= RARIDADES.length) continue; itens[id] = r; if (Number.isInteger(n) && n > 0) itemNivel[id] = n; }
  for (const e in ESPACOS) { const id = save.equip?.[e]; if (typeof id === 'string' && itens[id] !== undefined && ITENS[id].espaco === e) equip[e] = id; }
  save.itens = itens; save.itemNivel = itemNivel; save.equip = equip;
}
