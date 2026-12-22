// Itens que os chefões dropam e a Prilili veste. Ficam para sempre.
// Cada chefão tem um conjunto (um arquivo) com 4 peças. Para criar outro: copie um arquivo, coloque na lista
// abaixo, desenhe as peças em src/visual/modelos/, o efeito em src/visual/magias.js e a aura em src/visual/auras.js.
//   mod = o efeito da peça: sempre(s, dt, f), acertar(s, i, dano, w, f), matar(s, x, z, f) ou apanhar(s, dano, f). f = força
import { RARIDADES } from '../raridades.js';
import osso from './osso.js';
import teia from './teia.js';
import pedra from './pedra.js';
import gelo from './gelo.js';
import fogo from './fogo.js';
import concha from './concha.js';
import nuvem from './nuvem.js';
import coral from './coral.js';
import doce from './doce.js';
import estrela from './estrela.js';
import segredo from './segredo.js';

export const CONJUNTOS = [osso, concha, teia, nuvem, fogo, coral, pedra, doce, gelo, estrela]; // na ordem dos mapas
export const SECRETO = segredo; // não cai de chefão: ver inimigos/ladrao.js
export const ESPACOS = { cabeca: 'Cabeça', corpo: 'Corpo', asas: 'Asas', mao: 'Mão' };
export const ITENS = Object.fromEntries([...CONJUNTOS, SECRETO].flatMap((c) =>
  Object.entries(c.itens).map(([espaco, it]) => [`${c.id}_${espaco}`, { ...it, id: `${c.id}_${espaco}`, espaco, conjunto: c }])));

// nome de cada atributo e se é porcentagem
export const ATRIBUTO = {
  dano: ['Dano', 1], cad: ['Cadência', 1], crit: ['Chance de crítico', 1], critD: ['Dano crítico', 1], tam: ['Tamanho', 1], vida: ['Vida'], regen: ['Vida por segundo'],
  arm: ['Armadura'], sorte: ['Sorte', 1], ouro: ['Moedas', 1], xp: ['Experiência', 1], ult: ['Carga do especial', 1], soldDano: ['Dano das fadinhas', 1], soldIni: ['Fadinhas no começo'],
};
const INTEIRO = { soldIni: 1 };

// Toda peça tem um efeito só dela (campo mod), ligado desde o comum. A raridade aumenta a força do efeito,
// o valor dos atributos (campo m) e quantos atributos vêm: comum 1, incomum 2, raro para cima 3.
// Item repetido sobe o nível dele (+10% nos atributos por nível, sem limite).
export function statsDoItem(id, rar, nivel = 0) {
  const m = RARIDADES[rar].m * (1 + 0.1 * nivel);
  return ITENS[id].stats.slice(0, Math.min(3, rar + 1)).map(([k, v]) => [k, INTEIRO[k] ? Math.max(1, Math.round(v * m)) : v * m]);
}
// Força do efeito da peça: 1 no comum, 5 no lendário. Vestir as 4 peças do mesmo conjunto soma mais 1 em cada.
export const forcaDoItem = (rar) => rar + 1;
export const conjuntoCompleto = (equip) => { const l = Object.keys(ESPACOS).map((e) => equip[e] && ITENS[equip[e]].conjunto.id); return l[0] && l.every((c) => c === l[0]) ? l[0] : null; };

// Quanto mais fundo na masmorra, melhor o item. A sorte do jogador ajuda só um pouco: lendário é conquista.
export const SORTE_ITEM = (fase, caos, sorte) => (fase - 1) * 0.06 + caos * 0.05 + Math.min(1, sorte) * 0.15;
export const RAR_MINIMA = (fase) => Math.min(2, Math.floor(fase / 5));
