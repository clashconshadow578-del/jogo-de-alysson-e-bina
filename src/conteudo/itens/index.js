// Itens que os chefões dropam e a Prilili veste. Ficam para sempre.
// Cada chefão tem um conjunto (um arquivo) com 4 peças. Para criar outro: copie um arquivo,
// coloque na lista abaixo e desenhe as peças em src/visual/modelos/itens.js.
import { RARIDADES } from '../raridades.js';
import osso from './osso.js';
import teia from './teia.js';
import pedra from './pedra.js';
import gelo from './gelo.js';
import fogo from './fogo.js';

export const CONJUNTOS = [osso, teia, pedra, gelo, fogo];
export const ESPACOS = { cabeca: 'Cabeça', corpo: 'Corpo', asas: 'Asas', mao: 'Mão' };
export const ITENS = Object.fromEntries(CONJUNTOS.flatMap((c) =>
  Object.entries(c.itens).map(([espaco, it]) => [`${c.id}_${espaco}`, { ...it, id: `${c.id}_${espaco}`, espaco, conjunto: c }])));

// nome de cada atributo e se é porcentagem
export const ATRIBUTO = {
  dano: ['Dano', 1], cad: ['Cadência', 1], crit: ['Chance de crítico', 1], critD: ['Dano crítico', 1], tam: ['Tamanho', 1], vida: ['Vida'], regen: ['Vida por segundo'],
  arm: ['Armadura'], sorte: ['Sorte', 1], ouro: ['Moedas', 1], xp: ['Experiência', 1], ult: ['Carga do especial', 1], soldDano: ['Dano das fadinhas', 1], soldIni: ['Fadinhas no começo'],
};
const INTEIRO = { soldIni: 1 };

// A raridade manda em tudo: comum tem 1 atributo, incomum 2, raro 3; épico ganha a
// modificação do conjunto e no lendário ela vem em dobro. O valor também cresce (campo m).
// Item repetido sobe o nível dele (+10% nos atributos por nível, sem limite).
export function statsDoItem(id, rar, nivel = 0) {
  const m = RARIDADES[rar].m * (1 + 0.1 * nivel);
  return ITENS[id].stats.slice(0, Math.min(3, rar + 1)).map(([k, v]) => [k, INTEIRO[k] ? Math.max(1, Math.round(v * m)) : v * m]);
}
export const forcaMod = (rar) => Math.max(0, rar - 2);

// Quanto mais fundo na masmorra, melhor o item. A sorte do jogador ajuda só um pouco: lendário é conquista.
export const SORTE_ITEM = (fase, caos, sorte) => (fase - 1) * 0.06 + caos * 0.05 + Math.min(1, sorte) * 0.15;
export const RAR_MINIMA = (fase) => Math.min(2, Math.floor(fase / 5));
