// O item que cada chefão dropa.
import { CONJUNTOS, ESPACOS, SORTE_ITEM, RAR_MINIMA } from '../conteudo/itens/index.js';
import { sortearRaridade } from './cartas.js';

export function sortearItem(s, chefe) {
  const c = CONJUNTOS.find((k) => k.chefe === chefe), l = Object.keys(ESPACOS);
  return { id: `${c.id}_${l[Math.floor(s.rng() * l.length)]}`, rar: sortearRaridade(s, RAR_MINIMA(s.fase), SORTE_ITEM(s.fase, s.caos, s.S.sorte), 0), fase: s.fase };
}
