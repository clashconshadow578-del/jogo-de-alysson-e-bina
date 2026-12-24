// O cartão de escolher coisas (personagem, arma, montaria): foto, nome, textos e o estado à direita.
import { h } from './dom.js';

export function cartao({ id, classe, usa, trava, medalha, titulo, textos, estado, da, clique }) {
  return h('button', { class: `item peca ${classe} ${usa ? 'usa' : ''} ${trava ? 'falta' : ''} ${da ? 'da' : ''}`, 'data-id': id, disabled: !clique, 'aria-pressed': trava ? null : String(!!usa), onclick: clique }, medalha, h('span', { class: 'txt' }, h('strong', {}, titulo), textos), estado);
}
export const usar = (usa, sim = 'Usando', nao = 'Usar') => h('span', { class: 'estado' }, usa ? sim : nao);
export const br = (v, casas = 2) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
export const pct = (v) => `${br(v * 100, 0)}%`;
