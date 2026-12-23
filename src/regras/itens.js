// O item que cada chefão dropa, e o item secreto do Ladrão de Tesouro.
import { CONJUNTOS, SECRETO, ESPACOS, SORTE_ITEM, RAR_MINIMA } from '../conteudo/itens/index.js';
import { sortearRaridade } from './premios.js';

const sortear = (s, c, min) => { const l = Object.keys(ESPACOS); return { id: `${c.id}_${l[Math.floor(s.rng() * l.length)]}`, rar: sortearRaridade(s, min, SORTE_ITEM(s.fase, s.caos, s.S.sorte), 0), fase: s.fase }; };
export const sortearItem = (s, chefe) => sortear(s, CONJUNTOS.find((k) => k.chefe === chefe), RAR_MINIMA(s.fase));
export const sortearSecreto = (s) => sortear(s, SECRETO, 2); // de raro para cima
